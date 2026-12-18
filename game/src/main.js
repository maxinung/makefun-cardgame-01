// Lanternfall's conductor: screens, input (mouse and keyboard), the
// opponent's turn played out step by step, and turning rule events into
// light, motion and sound.

import { SUITS, cardDef, OPPONENTS } from "./cards.js";
import {
  newMatch, makeRng, playCard, attack, endTurn, canPlay, legalTargets,
} from "./state.js";
import { chooseCardToPlay, chooseAttack } from "./ai.js";
import {
  ui, drawBattle, drawTitle, drawIntro, drawEnd, drawHowTo, spiritPos,
} from "./render.js";
import { burst, petals, floatText, kick, shakeOffset, updateFx, drawFx } from "./fx.js";
import { ensureAudio, toggleMute, isMuted, sfx } from "./audio.js";
import { stagedBattle, stagedEnd } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const game = {
  screen: "title", // title | intro | battle | end
  round: 0,
  state: null,
  rng: makeRng((Date.now() % 2147483647) || 12345),
  hover: null,
  mouse: { x: 0, y: 0 },
  selected: null,
  targetIndex: 0,
  showHowTo: false,
  aiBusy: false,
  aiTimer: 0,
  aiStage: "idle",
  banner: null,
  message: null,
  messageUntil: 0,
  anims: new Map(),
  ghosts: [],
  lastBoard: new Map(), // uid -> {x, y, spirit, side}
  endAt: 0,
  victory: false,
  time: 0,
};

function banner(title, sub = "", ttl = 1.7) {
  game.banner = { title, sub, age: 0, ttl };
}

function toast(message) {
  game.message = message;
  game.messageUntil = performance.now() + 2100;
}

function startRound(round) {
  game.round = round;
  game.state = newMatch(round, game.rng);
  game.selected = null;
  game.aiBusy = false;
  game.aiStage = "idle";
  game.anims.clear();
  game.ghosts = [];
  game.screen = "intro";
}

function beginBattle() {
  game.screen = "battle";
  banner(`DUEL ${game.round + 1}`, `${game.state.foe.name}, ${game.state.foe.title}`, 1.8);
  sfx.turn();
}

// ------------------------------------------------------------ fx bridge

function rememberBoard() {
  if (!game.state) return;
  for (const sideName of ["you", "them"]) {
    for (const spirit of game.state[sideName].board) {
      const pos = spiritPos(game.state, sideName, spirit.uid);
      if (pos) game.lastBoard.set(spirit.uid, { ...pos, spirit, side: sideName });
    }
  }
}

function drainEvents() {
  const state = game.state;
  if (!state) return;
  for (const event of state.events.splice(0)) {
    const at = (uid) => game.lastBoard.get(uid) || { x: 640, y: 360 };
    switch (event.type) {
      case "draw": sfx.draw(); break;
      case "play": {
        sfx.play();
        const pos = event.side === "you" ? { x: 640, y: 430 } : { x: 640, y: 230 };
        burst(pos.x, pos.y, SUITS[event.def.suit].bright, 16, 150);
        break;
      }
      case "spell": {
        sfx.spell();
        const pos = event.side === "you" ? { x: 640, y: 300 } : { x: 640, y: 420 };
        burst(pos.x, pos.y, SUITS[event.def.suit].bright, 30, 240);
        floatText(pos.x, pos.y - 40, event.def.name, "#fff3d0", 27);
        break;
      }
      case "attack": {
        sfx.attack();
        const from = at(event.from);
        const to = event.to === null
          ? (event.side === "you" ? { x: 84, y: 84 } : { x: 84, y: 622 })
          : at(event.to);
        game.anims.set(event.from, {
          dx: (to.x - from.x) * 0.42, dy: (to.y - from.y) * 0.42, scale: 1.12, until: performance.now() + 240,
        });
        if (event.bonus) floatText(to.x, to.y - 92, "WHEEL +2!", "#ffd23e", 25);
        break;
      }
      case "damage": {
        sfx.hit();
        const pos = at(event.uid);
        floatText(pos.x, pos.y - 66, `-${event.amount}`, "#ff6a4d", 32);
        burst(pos.x, pos.y, event.suit ? SUITS[event.suit].bright : "#ffffff", 14, 190);
        kick(4);
        break;
      }
      case "death": {
        const pos = at(event.uid);
        game.ghosts.push({ x: pos.x, y: pos.y, spirit: pos.spirit, age: 0 });
        burst(pos.x, pos.y, SUITS[event.suit].pale, 30, 220);
        game.lastBoard.delete(event.uid);
        break;
      }
      case "heroDamage": {
        sfx.hit();
        const pos = event.side === "them" ? { x: 84, y: 84 } : { x: 84, y: 622 };
        floatText(pos.x + 30, pos.y - 58, `-${event.amount}`, "#ff5432", 36);
        burst(pos.x, pos.y, "#ffb347", 20, 210);
        kick(7);
        break;
      }
      case "heal": {
        sfx.heal();
        const pos = event.side === "you" ? { x: 84, y: 622 } : { x: 84, y: 84 };
        floatText(pos.x + 30, pos.y - 58, `+${event.amount}`, "#7de89a", 32);
        burst(pos.x, pos.y, "#bdeecb", 22, 130);
        break;
      }
      case "freeze": {
        sfx.freeze();
        const pos = at(event.uid);
        floatText(pos.x, pos.y - 80, "FROZEN", "#a5f2ee", 24);
        burst(pos.x, pos.y, "#a5f2ee", 18, 140);
        break;
      }
      case "buff": {
        sfx.heal();
        floatText(640, 330, "+1/+1 to your spirits", "#b8e986", 24);
        break;
      }
      case "turn":
        if (event.side === "you") { banner("YOUR TURN", "", 1.05); sfx.turn(); }
        break;
      case "end": {
        game.victory = event.winner === "you";
        game.endAt = performance.now() + 1500;
        if (game.victory) {
          sfx.win();
          petals(640, 240, 60);
          banner("VICTORY!", "", 1.6);
        } else {
          sfx.lose();
          banner("DEFEAT", "", 1.6);
        }
        break;
      }
    }
  }
  rememberBoard();
}

// ------------------------------------------------------------- actions

function tryPlayCard(uid) {
  const state = game.state;
  const card = state.you.hand.find((c) => c.uid === uid);
  if (!card) return;
  const problem = canPlay(state, state.you, card);
  if (problem) { toast(problem); sfx.error(); return; }
  game.selected = null;
  playCard(state, state.you, uid);
  drainEvents();
}

function tryAttack(targetUid) {
  const state = game.state;
  if (!game.selected) return;
  const ok = attack(state, state.you, game.selected, targetUid);
  if (!ok) { toast("That strike isn't allowed — answer the Guard first."); sfx.error(); return; }
  game.selected = null;
  drainEvents();
}

function playerEndTurn() {
  const state = game.state;
  if (state.turn !== "you" || state.phase !== "play" || game.aiBusy) return;
  game.selected = null;
  endTurn(state);
  drainEvents();
  if (state.phase === "play") {
    game.aiBusy = true;
    game.aiStage = "play";
    game.aiTimer = 0.85;
  }
}

// The opponent acts one visible step at a time so their plan can be read.
function stepAi(dt) {
  if (!game.aiBusy || !game.state || game.state.phase !== "play") {
    if (game.state?.phase !== "play") game.aiBusy = false;
    return;
  }
  game.aiTimer -= dt;
  if (game.aiTimer > 0) return;
  const state = game.state;
  if (game.aiStage === "play") {
    const uid = chooseCardToPlay(state, game.rng);
    if (uid !== null) {
      playCard(state, state.them, uid);
      drainEvents();
      game.aiTimer = 0.95;
      return;
    }
    game.aiStage = "attack";
    game.aiTimer = 0.55;
    return;
  }
  if (game.aiStage === "attack") {
    const swing = chooseAttack(state, game.rng);
    if (swing) {
      attack(state, state.them, swing.attackerUid, swing.targetUid);
      drainEvents();
      game.aiTimer = 1.0;
      return;
    }
    game.aiStage = "done";
    game.aiTimer = 0.6;
    return;
  }
  game.aiBusy = false;
  game.aiStage = "idle";
  endTurn(state);
  drainEvents();
}

// --------------------------------------------------------------- input

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function hitTest(x, y) {
  for (const b of ui.buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return { kind: "button", id: b.id, disabled: b.disabled };
  }
  for (let i = ui.hand.length - 1; i >= 0; i--) {
    const c = ui.hand[i];
    if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) return { kind: "hand", uid: c.uid };
  }
  for (const s of ui.spirits) {
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return { kind: "spirit", uid: s.uid, side: s.side };
  }
  if (ui.hero && Math.hypot(x - ui.hero.x, y - ui.hero.y) <= ui.hero.r + 14) return { kind: "hero" };
  return null;
}

canvas.addEventListener("pointermove", (event) => {
  game.mouse = toGameCoords(event);
  game.hover = hitTest(game.mouse.x, game.mouse.y);
  canvas.style.cursor = game.hover ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (event) => {
  ensureAudio();
  const { x, y } = toGameCoords(event);
  const hit = hitTest(x, y);
  if (!hit) { game.selected = null; return; }
  if (hit.kind === "button") { pressButton(hit.id); return; }
  if (game.screen !== "battle" || game.showHowTo) return;
  const state = game.state;
  if (state.turn !== "you" || game.aiBusy || state.phase !== "play") return;
  if (hit.kind === "hand") { tryPlayCard(hit.uid); return; }
  if (hit.kind === "spirit" && hit.side === "you") {
    const spirit = state.you.board.find((s) => s.uid === hit.uid);
    if (spirit?.ready) {
      game.selected = game.selected === hit.uid ? null : hit.uid;
      game.targetIndex = 0;
      sfx.draw();
    } else if (spirit) {
      toast(spirit.frozen ? "Frozen solid — it misses its next swing."
        : "That spirit is resting. Rush spirits strike at once; others wait a turn.");
    }
    return;
  }
  if (hit.kind === "spirit" && hit.side === "them" && game.selected) { tryAttack(hit.uid); return; }
  if (hit.kind === "hero" && game.selected) { tryAttack(null); }
});

function pressButton(id) {
  ensureAudio();
  switch (id) {
    case "begin": startRound(game.round); break;
    case "fight": beginBattle(); break;
    case "howto": game.showHowTo = true; break;
    case "close-howto": game.showHowTo = false; break;
    case "mute": toggleMute(); break;
    case "end-turn": playerEndTurn(); break;
    case "concede":
      game.round = 0;
      game.screen = "title";
      game.state = null;
      game.aiBusy = false;
      break;
    case "next":
      if (game.round >= 2) { game.round = 0; game.screen = "title"; }
      else startRound(game.round + 1);
      break;
    case "retry": startRound(game.round); break;
    case "title": game.round = 0; game.screen = "title"; break;
  }
}

window.addEventListener("keydown", (event) => {
  ensureAudio();
  const key = event.key;
  if (key === "m" || key === "M") { toggleMute(); return; }
  if (game.showHowTo) {
    if (key === "Escape" || key === "Enter" || key === " ") game.showHowTo = false;
    return;
  }
  if (game.screen === "title" && (key === "Enter" || key === " ")) { pressButton("begin"); return; }
  if (game.screen === "intro" && (key === "Enter" || key === " ")) { pressButton("fight"); return; }
  if (game.screen === "end" && key === "Enter") {
    pressButton(game.victory ? "next" : "retry");
    return;
  }
  if (game.screen !== "battle" || !game.state) return;
  const state = game.state;
  if (state.turn !== "you" || game.aiBusy || state.phase !== "play") return;

  if (/^[1-6]$/.test(key)) {
    const card = state.you.hand[Number(key) - 1];
    if (card) tryPlayCard(card.uid);
    return;
  }
  if (key === " " || key === "e" || key === "E") { event.preventDefault(); playerEndTurn(); return; }
  if (key === "Escape") { game.selected = null; return; }
  if (key === "Tab") {
    event.preventDefault();
    const ready = state.you.board.filter((s) => s.ready);
    if (!ready.length) { toast("No spirit is ready to strike."); return; }
    const at = ready.findIndex((s) => s.uid === game.selected);
    game.selected = ready[(at + 1) % ready.length].uid;
    game.targetIndex = 0;
    return;
  }
  if ((key === "ArrowLeft" || key === "ArrowRight") && game.selected) {
    const legal = legalTargets(state, state.you);
    const count = legal.spirits.length + (legal.hero ? 1 : 0);
    if (count) {
      game.targetIndex = (game.targetIndex + (key === "ArrowRight" ? 1 : count - 1)) % count;
    }
    return;
  }
  if (key === "Enter" && game.selected) {
    const legal = legalTargets(state, state.you);
    const targets = [...legal.spirits.map((s) => s.uid), ...(legal.hero ? [null] : [])];
    if (targets.length) tryAttack(targets[Math.min(game.targetIndex, targets.length - 1)]);
  }
});

// ---------------------------------------------------------------- loop

function targetCursorPos() {
  if (!game.selected || !game.state) return null;
  const legal = legalTargets(game.state, game.state.you);
  const targets = [...legal.spirits.map((s) => s.uid), ...(legal.hero ? [null] : [])];
  const pick = targets[Math.min(game.targetIndex, targets.length - 1)];
  if (pick === undefined) return null;
  return pick === null ? { x: 84, y: 84 } : spiritPos(game.state, "them", pick);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.time += dt;
  updateFx(dt);
  if (game.banner) {
    game.banner.age += dt;
    if (game.banner.age >= game.banner.ttl) game.banner = null;
  }
  for (const [uid, anim] of game.anims) {
    if (now > anim.until) game.anims.delete(uid);
  }
  for (let i = game.ghosts.length - 1; i >= 0; i--) {
    game.ghosts[i].age += dt;
    if (game.ghosts[i].age > 0.75) game.ghosts.splice(i, 1);
  }
  if (game.screen === "battle") {
    stepAi(dt);
    if (game.state?.phase === "over" && now >= game.endAt) {
      game.screen = "end";
      if (game.victory) petals(640, 200, 50);
    }
  }

  const shake = shakeOffset();
  ctx.save();
  ctx.translate(shake.x, shake.y);
  const view = {
    time: game.time,
    hover: game.hover,
    state: game.state,
    round: game.round,
    muted: isMuted(),
    selected: game.selected,
    legal: game.state && game.selected ? legalTargets(game.state, game.state.you) : null,
    anims: game.anims,
    ghosts: game.ghosts,
    banner: game.banner,
    message: now < game.messageUntil ? game.message : null,
    aiBusy: game.aiBusy,
    targetCursor: targetCursorPos(),
    victory: game.victory,
  };
  if (game.screen === "title") drawTitle(ctx, view);
  else if (game.screen === "intro") drawIntro(ctx, view);
  else if (game.screen === "battle") drawBattle(ctx, view);
  else drawEnd(ctx, view);
  drawFx(ctx);
  if (game.showHowTo) drawHowTo(ctx, view);
  ctx.restore();
  requestAnimationFrame(frame);
}

// Staged screenshot scenes render the same game in a chosen moment.
if (shot === "battle") {
  game.state = stagedBattle();
  game.round = 1;
  game.screen = "battle";
  const attacker = game.state.you.board[0];
  game.selected = attacker.uid;
  game.hover = { kind: "spirit", uid: game.state.them.board[0].uid, side: "them" };
  rememberBoard();
} else if (shot === "win" || shot === "lose") {
  game.state = stagedEnd(shot === "win");
  game.round = game.state.round;
  game.victory = shot === "win";
  game.screen = "end";
} else if (shot === "intro") {
  startRound(1);
} else if (shot === "howto") {
  game.showHowTo = true;
}

requestAnimationFrame(frame);
