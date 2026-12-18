// The duel itself: decks, hands, the table, mana, combat and spellwork.
// This module knows nothing about pixels; it reports what happened as
// events so the renderer can dress each moment up.

import {
  SUITS, cardDef, buildPlayerDeck, OPPONENTS, PLAYER,
  HAND_LIMIT, BOARD_LIMIT, MANA_CAP, ADVANTAGE_BONUS,
} from "./cards.js";

let uid = 1;

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffled(ids, rng) {
  const deck = ids.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function freshSide(person, recipe, rng) {
  return {
    name: person.name, title: person.title, portrait: person.portrait,
    hp: person.hp, maxHp: person.hp,
    deck: shuffled(recipe, rng), hand: [], board: [],
    mana: 0, manaMax: 0, fatigue: 0,
  };
}

export function newMatch(roundIndex, rng) {
  const foe = OPPONENTS[roundIndex];
  const state = {
    round: roundIndex,
    foe,
    you: freshSide(PLAYER, buildPlayerDeck(), rng),
    them: freshSide(foe, foe.deck, rng),
    turn: "you",
    turnCount: 1,
    phase: "play", // play | over
    winner: null,
    log: [`${foe.name}, ${foe.title}, bars the sky road.`],
    events: [],
  };
  for (let i = 0; i < 4; i++) { drawCard(state, state.you, true); drawCard(state, state.them, true); }
  drawCard(state, state.you, true); // the keeper opens with five
  beginTurn(state, state.you, true);
  state.events.length = 0;
  return state;
}

export function other(state, side) { return side === state.you ? state.them : state.you; }
export function sideKey(state, side) { return side === state.you ? "you" : "them"; }

export function drawCard(state, side, quiet = false) {
  if (side.deck.length === 0) {
    side.fatigue += 1;
    hurtHero(state, side, side.fatigue, "The empty deck bites");
    return null;
  }
  const id = side.deck.pop();
  if (side.hand.length >= HAND_LIMIT) {
    if (!quiet) say(state, `${side.name}'s hand is full — a card drifts away.`);
    return null;
  }
  const card = { uid: uid++, id, bornAt: performance.now() };
  side.hand.push(card);
  if (!quiet) state.events.push({ type: "draw", side: sideKey(state, side), uid: card.uid });
  return card;
}

export function beginTurn(state, side, first = false) {
  side.manaMax = Math.min(MANA_CAP, side.manaMax + 1);
  side.mana = side.manaMax;
  for (const spirit of side.board) {
    spirit.ready = !spirit.frozen;
    spirit.frozen = false;
    spirit.summoned = false;
  }
  if (!first) drawCard(state, side);
}

export function endTurn(state) {
  if (state.phase !== "play") return;
  const next = state.turn === "you" ? state.them : state.you;
  state.turn = sideKey(state, next);
  if (state.turn === "you") state.turnCount += 1;
  beginTurn(state, next);
  state.events.push({ type: "turn", side: state.turn });
  say(state, state.turn === "you" ? "Your turn, keeper." : `${state.them.name} considers the sky…`);
}

function say(state, line) {
  state.log.push(line);
  if (state.log.length > 40) state.log.shift();
}

export function canPlay(state, side, card) {
  const def = cardDef(card.id);
  if (state.phase !== "play") return "The duel is over.";
  if (sideKey(state, side) !== state.turn) return "Not your turn.";
  if (def.cost > side.mana) return `Needs ${def.cost} mana — you have ${side.mana}.`;
  if (def.kind === "spirit" && side.board.length >= BOARD_LIMIT) return "The table is full (4 spirits).";
  return null;
}

export function playCard(state, side, cardUid) {
  const index = side.hand.findIndex((c) => c.uid === cardUid);
  if (index < 0) return false;
  const card = side.hand[index];
  const def = cardDef(card.id);
  if (canPlay(state, side, card)) return false;
  side.hand.splice(index, 1);
  side.mana -= def.cost;
  const foe = other(state, side);
  state.events.push({ type: "play", side: sideKey(state, side), card, def });

  if (def.kind === "spirit") {
    const spirit = {
      uid: uid++, id: def.id, def, atk: def.atk, hp: def.hp, maxHp: def.hp,
      ready: !!def.rush, summoned: !def.rush, frozen: false, bornAt: performance.now(),
    };
    side.board.push(spirit);
    say(state, `${side.name} summons ${def.name} (${def.atk}/${def.hp}).`);
    if (def.arrival === "burn2") hurtHero(state, foe, 2, def.name);
    if (def.arrival === "draw1") drawCard(state, side);
  } else {
    castSpell(state, side, foe, def);
  }
  checkEnd(state);
  return true;
}

function castSpell(state, side, foe, def) {
  say(state, `${side.name} casts ${def.name}.`);
  state.events.push({ type: "spell", side: sideKey(state, side), def });
  switch (def.spell) {
    case "draw2": drawCard(state, side); drawCard(state, side); break;
    case "gust": hurtHero(state, foe, 1, def.name); drawCard(state, side); break;
    case "rain":
      side.hp = Math.min(side.maxHp, side.hp + 6);
      state.events.push({ type: "heal", side: sideKey(state, side), amount: 6 });
      drawCard(state, side);
      break;
    case "meteor":
      for (const spirit of [...foe.board]) damageSpirit(state, foe, spirit, 2, def);
      break;
    case "frost": {
      const target = [...foe.board].sort((a, b) => b.atk - a.atk || b.hp - a.hp)[0];
      if (target) {
        target.frozen = true;
        target.ready = false;
        say(state, `${target.def.name} is frozen solid.`);
        state.events.push({ type: "freeze", uid: target.uid });
      } else say(state, "The frost finds nothing to hold.");
      break;
    }
    case "wind":
      for (const spirit of side.board) { spirit.atk += 1; spirit.hp += 1; spirit.maxHp += 1; }
      state.events.push({ type: "buff", side: sideKey(state, side) });
      break;
  }
}

// Damage a spirit pays for the wheel: striking a suit yours beats lands
// ADVANTAGE_BONUS harder. Star spirits stand outside the wheel.
export function strikeDamage(attackerDef, defenderDef) {
  const suit = SUITS[attackerDef.suit];
  return suit && suit.beats === defenderDef.suit ? ADVANTAGE_BONUS : 0;
}

export function legalTargets(state, side) {
  const foe = other(state, side);
  const guards = foe.board.filter((s) => s.def.guard);
  return { spirits: guards.length ? guards : foe.board, hero: guards.length === 0 };
}

export function attack(state, side, attackerUid, targetUid) {
  // targetUid null means the enemy hero.
  if (state.phase !== "play" || sideKey(state, side) !== state.turn) return false;
  const foe = other(state, side);
  const attacker = side.board.find((s) => s.uid === attackerUid);
  if (!attacker || !attacker.ready) return false;
  const legal = legalTargets(state, side);

  if (targetUid === null) {
    if (!legal.hero) return false;
    attacker.ready = false;
    state.events.push({ type: "attack", from: attackerUid, to: null, side: sideKey(state, side) });
    say(state, `${attacker.def.name} strikes ${foe.name} for ${attacker.atk}.`);
    hurtHero(state, foe, attacker.atk, attacker.def.name);
  } else {
    const defender = foe.board.find((s) => s.uid === targetUid);
    if (!defender || !legal.spirits.includes(defender)) return false;
    attacker.ready = false;
    const bonus = strikeDamage(attacker.def, defender.def);
    const backBonus = strikeDamage(defender.def, attacker.def);
    state.events.push({
      type: "attack", from: attackerUid, to: targetUid, side: sideKey(state, side), bonus,
    });
    say(state, bonus
      ? `${attacker.def.name} exploits the wheel: ${attacker.atk + bonus} into ${defender.def.name}!`
      : `${attacker.def.name} clashes with ${defender.def.name}.`);
    damageSpirit(state, foe, defender, attacker.atk + bonus, attacker.def);
    if (side.board.includes(attacker)) {
      damageSpirit(state, side, attacker, defender.atk + backBonus, defender.def);
    }
  }
  checkEnd(state);
  return true;
}

function damageSpirit(state, owner, spirit, amount, sourceDef) {
  spirit.hp -= amount;
  state.events.push({ type: "damage", uid: spirit.uid, amount, suit: sourceDef?.suit });
  if (spirit.hp <= 0) {
    owner.board = owner.board.filter((s) => s !== spirit);
    say(state, `${spirit.def.name} scatters into petals.`);
    state.events.push({ type: "death", uid: spirit.uid, suit: spirit.def.suit });
  }
}

function hurtHero(state, side, amount, source) {
  side.hp -= amount;
  state.events.push({ type: "heroDamage", side: sideKey(state, side), amount, source });
}

function checkEnd(state) {
  if (state.phase !== "play") return;
  if (state.them.hp <= 0 && state.you.hp > 0) finish(state, "you");
  else if (state.you.hp <= 0) finish(state, "them");
}

function finish(state, winner) {
  state.phase = "over";
  state.winner = winner;
  say(state, winner === "you" ? "The sky road opens!" : "The lanterns gutter and dim…");
  state.events.push({ type: "end", winner });
}
