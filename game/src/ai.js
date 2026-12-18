// The opposing duellists. Each turn they weigh every card they could play
// and every swing they could take, scoring lines by board presence, life
// totals and the elemental wheel. Wits (per opponent) decide how often
// they find the best line instead of a merely decent one — so Pip is a
// friendly spar and the Warden is a wall.

import { cardDef } from "./cards.js";
import { canPlay, legalTargets, strikeDamage } from "./state.js";

function spiritValue(spirit) {
  let v = spirit.atk * 1.35 + spirit.hp * 1.05;
  if (spirit.def.guard) v += 2.2;
  if (spirit.ready) v += spirit.atk * 0.35;
  if (spirit.frozen) v -= 2.4;
  return v;
}

function boardValue(side) {
  return side.board.reduce((sum, s) => sum + spiritValue(s), 0);
}

// Rough worth of a card in hand right now, given the table.
function cardValue(state, me, foe, def) {
  switch (def.kind) {
    case "spirit": {
      let v = def.atk * 1.35 + def.hp * 1.05 - def.cost * 0.55;
      if (def.guard) v += 2.2;
      if (def.rush) v += def.atk * 0.8;
      if (def.arrival === "burn2") v += 2.4;
      if (def.arrival === "draw1") v += 2.0;
      // A spirit whose suit beats something across the table is gold.
      if (foe.board.some((s) => strikeDamage(def, s.def) > 0)) v += 1.6;
      return v;
    }
    default:
      switch (def.spell) {
        case "draw2": return me.hand.length <= 4 ? 4.6 : 2.4;
        case "gust": return 2.6;
        case "rain": return me.hp <= me.maxHp - 6 ? 5.2 : 1.2;
        case "meteor": {
          const kills = foe.board.filter((s) => s.hp <= 2).length;
          return foe.board.length * 2.1 + kills * 2.6;
        }
        case "frost": {
          const best = Math.max(0, ...foe.board.map((s) => s.atk));
          return best >= 4 ? best * 1.15 : best * 0.4;
        }
        case "wind": return me.board.length * 2.3;
        default: return 1;
      }
  }
}

// Returns the uid of the next card to play, or null to stop playing.
export function chooseCardToPlay(state, rng) {
  const me = state.them;
  const foe = state.you;
  const options = me.hand
    .filter((card) => !canPlay(state, me, card))
    .map((card) => ({ card, score: cardValue(state, me, foe, cardDef(card.id)) + rng() * 0.7 }))
    .sort((a, b) => b.score - a.score);
  if (!options.length) return null;
  const best = options[0];
  // Hold weak spells back when they would fizzle; always develop spirits.
  if (cardDef(best.card.id).kind === "spell" && best.score < 1.6) return null;
  if (rng() > state.foe.wits && options.length > 1) {
    return options[Math.floor(rng() * options.length)].card.uid;
  }
  return best.card.uid;
}

// Scores one swing: trading up, removing threats, exploiting the wheel,
// and going for the throat when the keeper is low.
function swingScore(state, me, foe, attacker, target) {
  if (target === null) {
    let score = attacker.atk * 1.25;
    if (attacker.atk >= foe.hp) score += 100; // lethal
    else if (foe.hp <= 10) score += 4;
    // Don't throw a big body at the face while a monster stares back.
    const threat = Math.max(0, ...foe.board.map((s) => s.atk));
    if (threat >= 5 && me.hp <= 14) score -= 3;
    return score;
  }
  const bonus = strikeDamage(attacker.def, target.def);
  const dealt = attacker.atk + bonus;
  const taken = target.atk + strikeDamage(target.def, attacker.def);
  let score = 0;
  if (dealt >= target.hp) score += spiritValue(target) + 1.5; // clean removal
  else score += dealt * 0.55;
  if (taken >= attacker.hp) score -= spiritValue(attacker) * 0.92;
  else score -= taken * 0.5;
  if (bonus > 0) score += 1.8;
  if (target.def.guard) score += 1.2; // opening the road has value
  return score;
}

// Returns { attackerUid, targetUid } for the next swing, or null.
export function chooseAttack(state, rng) {
  const me = state.them;
  const foe = state.you;
  const legal = legalTargets(state, me);
  const swings = [];
  for (const attacker of me.board) {
    if (!attacker.ready || attacker.atk <= 0) continue;
    for (const target of legal.spirits) {
      swings.push({
        attackerUid: attacker.uid, targetUid: target.uid,
        score: swingScore(state, me, foe, attacker, target),
      });
    }
    if (legal.hero) {
      swings.push({
        attackerUid: attacker.uid, targetUid: null,
        score: swingScore(state, me, foe, attacker, null),
      });
    }
  }
  if (!swings.length) return null;
  swings.sort((a, b) => b.score - a.score);
  const best = swings[0];
  // A duellist who sees no profit keeps their spirits standing — unless
  // they are Pip, who swings happily at anything that sparkles.
  if (best.score < -1.2 && rng() < state.foe.wits) return null;
  if (rng() > state.foe.wits && swings.length > 1) {
    const decent = swings.filter((s) => s.score > -3);
    return decent[Math.floor(rng() * decent.length)] ?? best;
  }
  return best;
}

export { boardValue };
