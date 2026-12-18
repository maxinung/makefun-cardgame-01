// Staged scenes for the entry screenshots (?shot=title|battle|win|lose).
// Each one is the real game arranged into a readable moment: same state,
// same renderer, just dealt a photogenic hand.

import { cardDef } from "./cards.js";
import { newMatch, makeRng } from "./state.js";

let uid = 90000;

function spirit(id, hpDelta = 0, ready = true) {
  const def = cardDef(id);
  return {
    uid: uid++, id, def, atk: def.atk, hp: def.hp + hpDelta, maxHp: def.hp,
    ready, summoned: false, frozen: false, bornAt: performance.now() - 2000,
  };
}

function handCard(id) {
  return { uid: uid++, id, bornAt: performance.now() - 2000 };
}

export function stagedBattle() {
  const state = newMatch(1, makeRng(20261218));
  state.turnCount = 6;
  state.turn = "you";
  state.you.hp = 19;
  state.them.hp = 14;
  state.you.mana = 5;
  state.you.manaMax = 6;
  state.them.mana = 2;
  state.them.manaMax = 6;
  state.you.board = [
    spirit("flame-dancer"),
    spirit("coral-guardian", -2),
    spirit("wind-archer"),
  ];
  state.them.board = [
    spirit("magma-golem", -1, false),
    spirit("tide-serpent", 0, false),
    spirit("breeze-sparrow", 0, false),
  ];
  state.you.hand = [
    handCard("phoenix-herald"), handCard("frostbind"), handCard("cinder-cub"),
    handCard("second-wind"), handCard("lantern-keeper"),
  ];
  state.them.hand = [handCard("kindle"), handCard("gust"), handCard("mist-sprite"), handCard("storm-roc")];
  state.log = [
    "Marisol summons Magma Golem (4/6).",
    "You summon Wind Archer (4/3).",
    "Flame Dancer exploits the wheel!",
    "Coral Guardian holds the road.",
    "Your move, keeper.",
  ];
  return state;
}

export function stagedEnd(victory) {
  const state = newMatch(victory ? 2 : 1, makeRng(777));
  state.turnCount = victory ? 11 : 9;
  state.phase = "over";
  state.winner = victory ? "you" : "them";
  if (victory) { state.you.hp = 12; state.them.hp = 0; }
  else { state.you.hp = 0; state.them.hp = 9; }
  return state;
}
