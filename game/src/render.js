// Drawing the duel: the sky table, card faces and backs, both hands,
// life and mana, banners, and the title / victory / defeat screens.
// It also reports where everything landed so input can hit-test it.

import { SUITS, cardDef, OPPONENTS } from "./cards.js";
import {
  W, H, roundRect, paintSky, suitSigil, paintPortrait, paintMedallion,
  drawLantern, island, cloud,
} from "./art.js";
import { clamp01, easeOutBack, lerp } from "./fx.js";

export const ui = { buttons: [], hand: [], spirits: [], hero: null, endTurn: null };

const SERIF = "Georgia, 'Times New Roman', serif";
const HAND_W = 146, HAND_H = 206;
const BOARD_W = 128, BOARD_H = 156;
const OPP_BOARD_Y = 136;
const YOU_BOARD_Y = 318;

function text(ctx, str, x, y, size, colour, align = "center", weight = 700, font = SERIF) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = colour;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function outlinedText(ctx, str, x, y, size, fill, stroke, weight = 900) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${SERIF}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = size * 0.16;
  ctx.strokeStyle = stroke;
  ctx.strokeText(str, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function wrapText(ctx, str, x, y, maxWidth, lineHeight, size, colour, weight = 600) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${SERIF}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = colour;
  const words = str.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, x, y + (i - (lines.length - 1) / 2) * lineHeight));
  ctx.restore();
  return lines.length;
}

// A gold-rimmed cream panel, the game's parchment furniture.
export function panel(ctx, x, y, w, h, r = 16, alpha = 0.94) {
  ctx.save();
  ctx.shadowColor = "rgba(20,40,60,0.35)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, `rgba(255,248,226,${alpha})`);
  g.addColorStop(1, `rgba(246,227,188,${alpha})`);
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'rgba(0,0,0,0)';
  ctx.strokeStyle = "#c9a24d";
  ctx.lineWidth = 2.6;
  roundRect(ctx, x + 1.5, y + 1.5, w - 3, h - 3, r - 1);
  ctx.stroke();
  ctx.strokeStyle = "rgba(201,162,77,0.45)";
  ctx.lineWidth = 1.2;
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, r - 4);
  ctx.stroke();
  ctx.restore();
}

export function button(ctx, id, x, y, w, h, label, opts = {}) {
  const { hover = false, primary = false, disabled = false, size = 21 } = opts;
  ctx.save();
  ctx.shadowColor = "rgba(20,40,60,0.4)";
  ctx.shadowBlur = hover && !disabled ? 22 : 12;
  ctx.shadowOffsetY = 5;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (disabled) { g.addColorStop(0, "#b9b3a4"); g.addColorStop(1, "#8f897b"); }
  else if (primary) { g.addColorStop(0, hover ? "#ffd76e" : "#f4bd45"); g.addColorStop(1, hover ? "#eda52e" : "#d98f1d"); }
  else { g.addColorStop(0, hover ? "#fffaf0" : "#fdf3da"); g.addColorStop(1, hover ? "#f7e3ba" : "#eed9ac"); }
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'rgba(0,0,0,0)';
  ctx.strokeStyle = primary ? "#8a5c10" : "#c9a24d";
  ctx.lineWidth = 2.6;
  roundRect(ctx, x + 1.5, y + 1.5, w - 3, h - 3, h / 2 - 1);
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, disabled ? "#f4efe2" : primary ? "#5c3d06" : "#6b4d0d", "center", 900);
  ctx.restore();
  ui.buttons.push({ id, x, y, w, h, disabled });
}

function heartBadge(ctx, x, y, value, max, r = 27) {
  ctx.save();
  ctx.shadowColor = "rgba(20,40,60,0.4)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 3, x, y, r);
  g.addColorStop(0, "#ff8f7a"); g.addColorStop(0.55, "#e8452e"); g.addColorStop(1, "#b32414");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.92);
  ctx.bezierCurveTo(x - r * 1.25, y + r * 0.1, x - r * 0.72, y - r * 0.95, x, y - r * 0.38);
  ctx.bezierCurveTo(x + r * 0.72, y - r * 0.95, x + r * 1.25, y + r * 0.1, x, y + r * 0.92);
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'rgba(0,0,0,0)';
  ctx.strokeStyle = "#7c1608";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.beginPath();
  ctx.ellipse(x - r * 0.42, y - r * 0.42, r * 0.2, r * 0.13, -0.6, 0, Math.PI * 2);
  ctx.fill();
  outlinedText(ctx, String(value), x, y + r * 0.08, r * 0.95, "#ffffff", "rgba(90,10,4,0.85)");
  ctx.restore();
  if (max !== undefined) text(ctx, `/ ${max}`, x + r * 1.05, y + 2, 15, "#fff7e0", "left", 800);
}

function manaCrystals(ctx, x, y, mana, manaMax, alignRight = false) {
  for (let i = 0; i < Math.max(manaMax, 1); i++) {
    const cx = alignRight ? x - i * 27 : x + i * 27;
    const lit = i < mana;
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate(Math.PI / 4);
    const g = ctx.createLinearGradient(-9, -9, 9, 9);
    if (lit) { g.addColorStop(0, "#b8f4ff"); g.addColorStop(0.55, "#38b6e8"); g.addColorStop(1, "#1668b8"); }
    else { g.addColorStop(0, "rgba(210,225,235,0.75)"); g.addColorStop(1, "rgba(120,145,165,0.75)"); }
    ctx.fillStyle = g;
    if (lit) { ctx.shadowColor = "rgba(90,200,255,0.9)"; ctx.shadowBlur = 11; }
    roundRect(ctx, -9.5, -9.5, 19, 19, 4);
    ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'rgba(0,0,0,0)';
    ctx.strokeStyle = lit ? "#0d4d8a" : "rgba(70,95,115,0.8)";
    ctx.lineWidth = 1.8;
    roundRect(ctx, -9.5, -9.5, 19, 19, 4);
    ctx.stroke();
    ctx.restore();
  }
  text(ctx, `${mana}/${manaMax}`, alignRight ? x + 24 : x + Math.max(manaMax, 1) * 27 + 4, y + 1, 17, "#eaf7ff", "left", 900);
}

// ---------------------------------------------------------------- cards

function costGem(ctx, x, y, cost, affordable = true) {
  ctx.save();
  ctx.shadowColor = "rgba(20,40,60,0.45)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  const g = ctx.createRadialGradient(x - 5, y - 6, 3, x, y, 19);
  if (affordable) { g.addColorStop(0, "#c9f6ff"); g.addColorStop(0.55, "#38b6e8"); g.addColorStop(1, "#1463ad"); }
  else { g.addColorStop(0, "#d8dde2"); g.addColorStop(1, "#7d8894"); }
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'rgba(0,0,0,0)';
  ctx.strokeStyle = "#e8c578"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 16.5, 0, Math.PI * 2); ctx.stroke();
  outlinedText(ctx, String(cost), x, y + 1, 22, "#ffffff", "rgba(8,50,90,0.8)");
  ctx.restore();
}

function statBadge(ctx, x, y, value, kind, hurt = false) {
  // kind: "atk" crossed swords on amber, "hp" heart on red
  ctx.save();
  ctx.shadowColor = "rgba(20,40,60,0.45)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  const g = ctx.createRadialGradient(x - 5, y - 6, 3, x, y, 19);
  if (kind === "atk") { g.addColorStop(0, "#ffe9a8"); g.addColorStop(0.55, "#f0a832"); g.addColorStop(1, "#c46a10"); }
  else if (hurt) { g.addColorStop(0, "#ffb3a0"); g.addColorStop(0.55, "#e8452e"); g.addColorStop(1, "#8f1a0c"); }
  else { g.addColorStop(0, "#ffc4b3"); g.addColorStop(0.55, "#ef5a3c"); g.addColorStop(1, "#b32414"); }
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'rgba(0,0,0,0)';
  ctx.strokeStyle = "#fff3d0"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(x, y, 16.8, 0, Math.PI * 2); ctx.stroke();
  outlinedText(ctx, String(value), x, y + 1, 22, "#ffffff", kind === "atk" ? "rgba(110,58,4,0.85)" : "rgba(90,10,4,0.85)");
  ctx.restore();
}

// The full card face used in hand and on the title fan.
export function drawCardFace(ctx, def, x, y, w, h, opts = {}) {
  const suit = SUITS[def.suit];
  const { affordable = true, glow = null, dim = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = glow || "rgba(15,35,55,0.5)";
  ctx.shadowBlur = glow ? 26 : 14;
  ctx.shadowOffsetY = 7;
  const frame = ctx.createLinearGradient(0, 0, 0, h);
  frame.addColorStop(0, suit.pale);
  frame.addColorStop(0.5, "#fff8e6");
  frame.addColorStop(1, suit.pale);
  ctx.fillStyle = frame;
  roundRect(ctx, 0, 0, w, h, 14);
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'rgba(0,0,0,0)';
  ctx.strokeStyle = suit.deep;
  ctx.lineWidth = 3.4;
  roundRect(ctx, 1.7, 1.7, w - 3.4, h - 3.4, 12.5);
  ctx.stroke();
  ctx.strokeStyle = "#e8c578";
  ctx.lineWidth = 1.6;
  roundRect(ctx, 6, 6, w - 12, h - 12, 10);
  ctx.stroke();

  // name banner
  const banner = ctx.createLinearGradient(0, 8, 0, 40);
  banner.addColorStop(0, suit.mid);
  banner.addColorStop(1, suit.deep);
  ctx.fillStyle = banner;
  roundRect(ctx, 9, 9, w - 18, 31, 9);
  ctx.fill();
  const nameSize = def.name.length > 13 ? 15 : 17.5;
  text(ctx, def.name, w / 2 + 2, 25.5, nameSize, "#ffffff", "center", 900);

  // portrait window, with a diagonal foil sheen over the painting
  paintPortrait(ctx, def, 11, 46, w - 22, h * 0.36);
  ctx.save();
  roundRect(ctx, 11, 46, w - 22, h * 0.36, 10);
  ctx.clip();
  const sheen = ctx.createLinearGradient(11, 46, w - 11, 46 + h * 0.36);
  sheen.addColorStop(0, "rgba(255,255,255,0.22)");
  sheen.addColorStop(0.38, "rgba(255,255,255,0.05)");
  sheen.addColorStop(0.55, "rgba(255,255,255,0)");
  sheen.addColorStop(1, "rgba(255,240,200,0.10)");
  ctx.fillStyle = sheen;
  ctx.fillRect(11, 46, w - 22, h * 0.36);
  ctx.restore();
  ctx.strokeStyle = suit.deep; ctx.lineWidth = 2;
  roundRect(ctx, 11, 46, w - 22, h * 0.36, 10);
  ctx.stroke();
  ctx.strokeStyle = "rgba(232,197,120,0.85)"; ctx.lineWidth = 1.2;
  roundRect(ctx, 13.5, 48.5, w - 27, h * 0.36 - 5, 8.5);
  ctx.stroke();

  // suit ribbon under the portrait
  const ry = 52 + h * 0.36;
  ctx.fillStyle = suit.mid;
  roundRect(ctx, w / 2 - 52, ry, 104, 21, 10.5);
  ctx.fill();
  suitSigil(ctx, def.suit, w / 2 - 34, ry + 10.5, 8.5);
  text(ctx, def.kind === "spell" ? `${suit.label} Spell` : suit.label, w / 2 + 9, ry + 11, 14.5, "#ffffff", "center", 900);

  // rules text, then flavour tucked beneath it
  const ty = ry + 42;
  if (def.text) wrapText(ctx, def.text, w / 2, ty, w - 30, 19, 15.5, suit.ink, 800);
  else wrapText(ctx, def.flavour, w / 2, ty - 6, w - 40, 14, 12, "rgba(90,70,45,0.9)", 600);

  costGem(ctx, 4, 4, def.cost, affordable);
  suitSigil(ctx, def.suit, w - 4, 4, 15);
  if (def.kind === "spirit") {
    statBadge(ctx, 16, h - 6, def.atk, "atk");
    statBadge(ctx, w - 16, h - 6, def.hp, "hp");
  }
  if (dim) {
    ctx.fillStyle = "rgba(30,45,60,0.42)";
    roundRect(ctx, 0, 0, w, h, 14);
    ctx.fill();
  }
  ctx.restore();
}

// A spirit standing on the table: portrait-forward, stats huge.
export function drawSpiritCard(ctx, spirit, x, y, w, h, opts = {}) {
  const def = spirit.def;
  const suit = SUITS[def.suit];
  const { ready = false, selected = false, targetable = false, time = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  if (selected) { ctx.shadowColor = "rgba(255,214,90,0.95)"; ctx.shadowBlur = 30; }
  else if (targetable) { ctx.shadowColor = `rgba(255,90,60,${0.65 + Math.sin(time * 6) * 0.3})`; ctx.shadowBlur = 26; }
  else if (ready) { ctx.shadowColor = "rgba(140,255,170,0.8)"; ctx.shadowBlur = 20; }
  else { ctx.shadowColor = "rgba(15,35,55,0.5)"; ctx.shadowBlur = 13; }
  ctx.shadowOffsetY = 6;
  const frame = ctx.createLinearGradient(0, 0, 0, h);
  frame.addColorStop(0, suit.pale);
  frame.addColorStop(1, "#fff8e6");
  ctx.fillStyle = frame;
  roundRect(ctx, 0, 0, w, h, 13);
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'rgba(0,0,0,0)';
  ctx.strokeStyle = selected ? "#ffd23e" : suit.deep;
  ctx.lineWidth = selected ? 4.4 : 3.2;
  roundRect(ctx, 1.7, 1.7, w - 3.4, h - 3.4, 11.5);
  ctx.stroke();

  paintPortrait(ctx, def, 8, 30, w - 16, h - 58);
  ctx.save();
  roundRect(ctx, 8, 30, w - 16, h - 58, 9);
  ctx.clip();
  const sheen = ctx.createLinearGradient(8, 30, w - 8, h - 28);
  sheen.addColorStop(0, "rgba(255,255,255,0.2)");
  sheen.addColorStop(0.4, "rgba(255,255,255,0.04)");
  sheen.addColorStop(0.58, "rgba(255,255,255,0)");
  sheen.addColorStop(1, "rgba(255,240,200,0.1)");
  ctx.fillStyle = sheen;
  ctx.fillRect(8, 30, w - 16, h - 58);
  ctx.restore();
  ctx.strokeStyle = suit.deep; ctx.lineWidth = 1.8;
  roundRect(ctx, 8, 30, w - 16, h - 58, 9);
  ctx.stroke();
  ctx.strokeStyle = "rgba(232,197,120,0.85)"; ctx.lineWidth = 1.1;
  roundRect(ctx, 10.5, 32.5, w - 21, h - 63, 7.5);
  ctx.stroke();

  const banner = ctx.createLinearGradient(0, 6, 0, 28);
  banner.addColorStop(0, suit.mid);
  banner.addColorStop(1, suit.deep);
  ctx.fillStyle = banner;
  roundRect(ctx, 8, 6, w - 16, 22, 8);
  ctx.fill();
  text(ctx, def.name, w / 2 + 6, 17.5, def.name.length > 14 ? 13 : 14.5, "#ffffff", "center", 900);
  suitSigil(ctx, def.suit, 17, 17, 9);

  if (def.guard) {
    ctx.fillStyle = "#6b4d0d";
    roundRect(ctx, w / 2 - 29, h - 26, 58, 19, 9.5);
    ctx.fill();
    text(ctx, "GUARD", w / 2, h - 16, 12.5, "#ffe9a8", "center", 900);
  } else if (spirit.frozen) {
    ctx.fillStyle = "#12749c";
    roundRect(ctx, w / 2 - 31, h - 26, 62, 19, 9.5);
    ctx.fill();
    text(ctx, "FROZEN", w / 2, h - 16, 12.5, "#eafffb", "center", 900);
  }

  statBadge(ctx, 18, h - 9, spirit.atk, "atk");
  statBadge(ctx, w - 18, h - 9, spirit.hp, "hp", spirit.hp < spirit.maxHp);

  if (!ready && !spirit.frozen) {
    ctx.fillStyle = "rgba(35,50,70,0.34)";
    roundRect(ctx, 0, 0, w, h, 13);
    ctx.fill();
    text(ctx, "resting", w / 2, h * 0.52, 15, "rgba(255,248,230,0.92)", "center", 800);
  }
  if (spirit.frozen) {
    ctx.fillStyle = "rgba(165,230,250,0.4)";
    roundRect(ctx, 0, 0, w, h, 13);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, 40); ctx.lineTo(w * 0.4, h * 0.5); ctx.lineTo(20, h - 34);
    ctx.moveTo(w - 16, 44); ctx.lineTo(w * 0.62, h * 0.46); ctx.lineTo(w - 22, h - 40);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, angle = 0) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(angle);
  ctx.shadowColor = "rgba(15,35,55,0.5)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, "#1b6f8e");
  g.addColorStop(0.55, "#14486b");
  g.addColorStop(1, "#0d2f4d");
  ctx.fillStyle = g;
  roundRect(ctx, -w / 2, -h / 2, w, h, 11);
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'rgba(0,0,0,0)';
  ctx.strokeStyle = "#e8c578";
  ctx.lineWidth = 2.6;
  roundRect(ctx, -w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 10);
  ctx.stroke();
  ctx.strokeStyle = "rgba(232,197,120,0.5)";
  ctx.lineWidth = 1.3;
  roundRect(ctx, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 8);
  ctx.stroke();
  drawLantern(ctx, 0, -h * 0.04, w * 0.3);
  suitSigil(ctx, "ember", -w * 0.3, h * 0.36, w * 0.1);
  suitSigil(ctx, "tide", 0, h * 0.4, w * 0.1);
  suitSigil(ctx, "gale", w * 0.3, h * 0.36, w * 0.1);
  ctx.restore();
}

// ---------------------------------------------------------------- table

function boardSlotX(count, index) {
  const spacing = BOARD_W + 26;
  return W / 2 + (index - (count - 1) / 2) * spacing - BOARD_W / 2;
}

export function spiritPos(state, sideKeyName, uid) {
  const side = state[sideKeyName];
  const index = side.board.findIndex((s) => s.uid === uid);
  if (index < 0) return null;
  const y = sideKeyName === "them" ? OPP_BOARD_Y : YOU_BOARD_Y;
  return { x: boardSlotX(side.board.length, index) + BOARD_W / 2, y: y + BOARD_H / 2 };
}

function heroPlate(ctx, side, x, y, isFoe, targetable, time) {
  const r = 52;
  if (targetable) {
    ctx.save();
    ctx.strokeStyle = `rgba(255,90,60,${0.75 + Math.sin(time * 6) * 0.25})`;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, r + 9 + Math.sin(time * 6) * 3, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  paintMedallion(ctx, side.portrait, x, y, r);
  heartBadge(ctx, x + r * 0.78, y + r * 0.72, side.hp, undefined, 25);
  const plateX = x + r + 16;
  panel(ctx, plateX, y - 40, 218, 58, 14, 0.9);
  text(ctx, side.name, plateX + 16, y - 24, 21, "#4d3606", "left", 900);
  text(ctx, `deck ${side.deck.length}`, plateX + 202, y - 24, 13.5, "#8a6a2f", "right", 800);
  text(ctx, side.title, plateX + 16, y - 2, 14.5, "#8a6a2f", "left", 700);
  manaCrystals(ctx, plateX + 22, y + 34, side.mana, side.manaMax);
  return { x, y, r };
}

function wheelLegend(ctx, x, y) {
  panel(ctx, x, y, 168, 132, 14, 0.88);
  text(ctx, "THE WHEEL  +2", x + 84, y + 20, 14.5, "#6b4d0d", "center", 900);
  const spots = { ember: [x + 84, y + 52], gale: [x + 42, y + 98], tide: [x + 126, y + 98] };
  ctx.save();
  ctx.strokeStyle = "rgba(138,106,47,0.85)";
  ctx.lineWidth = 2.6;
  const arrow = (from, to) => {
    const [x1, y1] = spots[from], [x2, y2] = spots[to];
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const sx = x1 + Math.cos(ang) * 21, sy = y1 + Math.sin(ang) * 21;
    const ex = x2 - Math.cos(ang) * 23, ey = y2 - Math.sin(ang) * 23;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = "rgba(138,106,47,0.95)";
    ctx.beginPath();
    ctx.moveTo(ex + Math.cos(ang) * 8, ey + Math.sin(ang) * 8);
    ctx.lineTo(ex + Math.cos(ang + 2.6) * 8, ey + Math.sin(ang + 2.6) * 8);
    ctx.lineTo(ex + Math.cos(ang - 2.6) * 8, ey + Math.sin(ang - 2.6) * 8);
    ctx.fill();
  };
  arrow("ember", "gale");
  arrow("gale", "tide");
  arrow("tide", "ember");
  ctx.restore();
  for (const [suit, [sx, sy]] of Object.entries(spots)) suitSigil(ctx, suit, sx, sy, 16);
}

function logPanel(ctx, state) {
  const x = 958, y = 176, w = 304, h = 150;
  panel(ctx, x, y, w, h, 14, 0.86);
  text(ctx, "DUEL LOG", x + 18, y + 22, 14, "#6b4d0d", "left", 900);
  const lines = state.log.slice(-5);
  lines.forEach((line, i) => {
    const fresh = i === lines.length - 1;
    ctx.save();
    ctx.font = `${fresh ? 800 : 600} 14.5px ${SERIF}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = fresh ? "#4d3606" : "rgba(90,70,45,0.78)";
    let shown = line;
    while (ctx.measureText(shown).width > w - 34 && shown.length > 4) shown = shown.slice(0, -2);
    if (shown !== line) shown += "…";
    ctx.fillText(shown, x + 18, y + 50 + i * 21);
    ctx.restore();
  });
}

export function drawBattle(ctx, view) {
  const { state, time, hover, selected, legal, anims, ghosts, banner, message, aiBusy } = view;
  ui.buttons = []; ui.hand = []; ui.spirits = []; ui.hero = null; ui.endTurn = null;
  paintSky(ctx, time, 0.34);

  // the table island the spirits stand on
  ctx.save();
  ctx.globalAlpha = 0.92;
  island(ctx, W / 2, 548, 900, {});
  ctx.restore();
  ctx.save();
  const felt = ctx.createRadialGradient(W / 2, 360, 60, W / 2, 360, 520);
  felt.addColorStop(0, "rgba(255,248,220,0.30)");
  felt.addColorStop(0.75, "rgba(120,200,190,0.16)");
  felt.addColorStop(1, "rgba(120,200,190,0)");
  ctx.fillStyle = felt;
  ctx.beginPath(); ctx.ellipse(W / 2, 360, 520, 222, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // round + turn banner, top centre-right
  panel(ctx, 1006, 16, 258, 56, 14, 0.9);
  text(ctx, `ROUND ${state.round + 1} OF 3`, 1135, 35, 17, "#6b4d0d", "center", 900);
  text(ctx, state.phase === "over" ? "duel decided"
    : state.turn === "you" ? "your move, keeper" : `${state.them.name} is thinking…`,
    1135, 58, 14.5, "#8a6a2f", "center", 700);

  // opponent hand: a fan of card backs
  const foeHand = state.them.hand.length;
  for (let i = 0; i < foeHand; i++) {
    const cx = W / 2 + (i - (foeHand - 1) / 2) * 58;
    drawCardBack(ctx, cx - 34, 12 + Math.abs(i - (foeHand - 1) / 2) * 5, 68, 96,
      (i - (foeHand - 1) / 2) * 0.07);
  }
  if (foeHand > 0) text(ctx, `${foeHand} in hand`, W / 2, 126, 13.5, "rgba(255,248,230,0.9)", "center", 800);

  const heroTargetable = !!selected && legal?.hero;
  const foeHero = heroPlate(ctx, state.them, 84, 84, true, heroTargetable, time);
  ui.hero = { ...foeHero, targetable: heroTargetable };
  heroPlate(ctx, state.you, 84, 622, false, false, time);

  wheelLegend(ctx, 22, 330);
  logPanel(ctx, state);

  // spirits, foe row then keeper row
  const drawRow = (side, sideName, y) => {
    side.board.forEach((spirit, i) => {
      const x = boardSlotX(side.board.length, i);
      const anim = anims.get(spirit.uid) || {};
      const born = clamp01((performance.now() - spirit.bornAt) / 380);
      const pop = 0.6 + 0.4 * easeOutBack(born);
      const bob = spirit.ready && sideName === "you" && state.turn === "you"
        ? Math.sin(time * 3.4 + i) * 3.5 : 0;
      ctx.save();
      ctx.translate(x + BOARD_W / 2 + (anim.dx || 0), y + BOARD_H / 2 + bob + (anim.dy || 0));
      ctx.scale(pop * (anim.scale || 1), pop * (anim.scale || 1));
      ctx.globalAlpha = anim.alpha ?? 1;
      drawSpiritCard(ctx, spirit, -BOARD_W / 2, -BOARD_H / 2, BOARD_W, BOARD_H, {
        ready: spirit.ready,
        selected: selected === spirit.uid,
        targetable: !!selected && sideName === "them" && (legal?.spirits || []).some((s) => s.uid === spirit.uid),
        time,
      });
      ctx.restore();
      ui.spirits.push({ uid: spirit.uid, side: sideName, x, y: y + bob, w: BOARD_W, h: BOARD_H });
    });
  };
  drawRow(state.them, "them", OPP_BOARD_Y);
  drawRow(state.you, "you", YOU_BOARD_Y);

  // ghosts of the fallen, fading where they stood
  for (const ghost of ghosts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - ghost.age / 0.7);
    ctx.translate(ghost.x, ghost.y - ghost.age * 46);
    ctx.rotate(ghost.age * 0.5);
    drawSpiritCard(ctx, ghost.spirit, -BOARD_W / 2, -BOARD_H / 2, BOARD_W, BOARD_H, {});
    ctx.restore();
  }

  // attack arrow from the chosen spirit to the hovered target
  if (selected) {
    const from = spiritPos(state, "you", selected);
    let to = null;
    if (hover?.kind === "spirit" && hover.side === "them") to = spiritPos(state, "them", hover.uid);
    else if (hover?.kind === "hero") to = { x: foeHero.x, y: foeHero.y };
    else if (view.targetCursor) to = view.targetCursor;
    if (from && to) {
      ctx.save();
      ctx.strokeStyle = "rgba(255,84,50,0.92)";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.setLineDash([14, 10]);
      ctx.lineDashOffset = -time * 60;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y - 86);
      ctx.quadraticCurveTo((from.x + to.x) / 2, Math.min(from.y, to.y) - 90, to.x, to.y + 26);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#ff5432";
      const ang = Math.atan2(to.y + 26 - (Math.min(from.y, to.y) - 90), to.x - (from.x + to.x) / 2);
      ctx.beginPath();
      ctx.moveTo(to.x + Math.cos(ang) * 20, to.y + 26 + Math.sin(ang) * 20);
      ctx.lineTo(to.x + Math.cos(ang + 2.65) * 17, to.y + 26 + Math.sin(ang + 2.65) * 17);
      ctx.lineTo(to.x + Math.cos(ang - 2.65) * 17, to.y + 26 + Math.sin(ang - 2.65) * 17);
      ctx.fill();
      ctx.restore();
    }
    panel(ctx, 958, 342, 304, 36, 18, 0.94);
    text(ctx, "Choose a target — Esc cancels", 1110, 361, 15.5, "#8f2d16", "center", 900);
  }

  // keeper's hand, fanned along the bottom
  const hand = state.you.hand;
  const spacing = hand.length > 5 ? 124 : 140;
  hand.forEach((card, i) => {
    const def = cardDef(card.id);
    const cx = (hand.length > 5 ? 700 : W / 2 + 72) + (i - (hand.length - 1) / 2) * spacing;
    const isHover = hover?.kind === "hand" && hover.uid === card.uid;
    const born = clamp01((performance.now() - card.bornAt) / 420);
    const rise = (1 - easeOutBack(born)) * 130;
    const lift = isHover ? 54 : Math.abs(i - (hand.length - 1) / 2) * 4;
    const scale = isHover ? 1.13 : 1;
    const affordable = def.cost <= state.you.mana && state.turn === "you" && !aiBusy;
    const x = cx - (HAND_W * scale) / 2;
    const y = H - 14 - HAND_H * scale - lift + rise;
    ctx.save();
    ctx.translate(cx, y + (HAND_H * scale) / 2);
    ctx.rotate(isHover ? 0 : (i - (hand.length - 1) / 2) * 0.028);
    ctx.scale(scale, scale);
    drawCardFace(ctx, def, -HAND_W / 2, -HAND_H / 2, HAND_W, HAND_H, {
      affordable,
      glow: isHover ? "rgba(255,214,90,0.95)" : affordable ? "rgba(140,255,170,0.55)" : null,
      dim: !affordable && state.turn === "you",
    });
    ctx.restore();
    ui.hand.push({ uid: card.uid, x, y, w: HAND_W * scale, h: HAND_H * scale });
  });

  // end turn + small controls
  const canEnd = state.turn === "you" && state.phase === "play" && !aiBusy;
  button(ctx, "end-turn", 1078, 596, 186, 62, canEnd ? "END TURN ▸" : "FOE'S TURN", {
    hover: hover?.kind === "button" && hover.id === "end-turn",
    primary: canEnd, disabled: !canEnd, size: 20,
  });
  ui.endTurn = { x: 1078, y: 596, w: 186, h: 62 };
  button(ctx, "howto", 1078, 436, 86, 40, "? Rules", {
    hover: hover?.kind === "button" && hover.id === "howto", size: 15,
  });
  button(ctx, "mute", 1178, 436, 86, 40, view.muted ? "🔇 Off" : "♪ On", {
    hover: hover?.kind === "button" && hover.id === "mute", size: 15,
  });
  button(ctx, "concede", 958, 16, 40, 40, "✕", {
    hover: hover?.kind === "button" && hover.id === "concede", size: 17,
  });

  if (message) {
    panel(ctx, W / 2 - 320, 300, 640, 52, 26, 0.94);
    text(ctx, message, W / 2, 327, 19, "#8f2d16", "center", 800);
  }
  if (banner) drawBanner(ctx, banner);
}

export function drawBanner(ctx, banner) {
  const t = clamp01(banner.age / 0.32);
  const out = banner.age > banner.ttl - 0.3 ? clamp01((banner.ttl - banner.age) / 0.3) : 1;
  ctx.save();
  ctx.globalAlpha = Math.min(t, out);
  const w = 620, h = 92;
  const x = W / 2 - w / 2, y = 268 - (1 - easeOutBack(t)) * 26;
  panel(ctx, x, y, w, h, 20, 0.96);
  suitSigil(ctx, "star", x + 52, y + h / 2, 26);
  suitSigil(ctx, "star", x + w - 52, y + h / 2, 26);
  outlinedText(ctx, banner.title, W / 2, y + 34, 34, "#6b4d0d", "rgba(255,248,220,0.9)");
  if (banner.sub) text(ctx, banner.sub, W / 2, y + 68, 17, "#8a6a2f", "center", 700);
  ctx.restore();
}

// --------------------------------------------------------------- screens

const SHOWCASE = ["phoenix-herald", "leviathan-pup", "comet-fox", "storm-roc", "lantern-keeper"];

export function drawTitle(ctx, view) {
  const { time, hover, round } = view;
  ui.buttons = []; ui.hand = []; ui.spirits = []; ui.hero = null;
  paintSky(ctx, time, 0);

  // a great island stage, lanterns lit along its rim
  island(ctx, W / 2, 632, 980, {});
  island(ctx, 170, 470, 190, { tree: true });
  island(ctx, 1128, 540, 170, { tree: true });
  drawLantern(ctx, 268, 520, 34);
  drawLantern(ctx, 1014, 520, 34);
  drawLantern(ctx, 372, 566, 24);
  drawLantern(ctx, 910, 566, 24);

  outlinedText(ctx, "LANTERNFALL", W / 2, 118, 92, "#fff6d8", "rgba(90,52,8,0.92)");
  outlinedText(ctx, "✦  S K Y   C A R D   D U E L S  ✦", W / 2, 182, 27, "#ffe9a8", "rgba(20,70,90,0.85)");
  wrapText(ctx, "Three duellists guard the sky road. Outplay them with Ember, Tide and Gale — "
    + "and keep your lanterns lit.", W / 2, 222, 760, 24, 18, "#173f5c", 700);

  // the wheel, front and centre under the title
  const wheelY = 286;
  const spots = { ember: [W / 2 - 120, wheelY], gale: [W / 2, wheelY + 6], tide: [W / 2 + 120, wheelY] };
  ctx.save();
  ctx.strokeStyle = "rgba(23,63,92,0.75)";
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  const arc = (x1, y1, x2, y2, bend) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) + bend, x2, y2);
    ctx.stroke();
    const ang = Math.atan2(y2 - (Math.min(y1, y2) + bend), x2 - (x1 + x2) / 2);
    ctx.fillStyle = "rgba(23,63,92,0.9)";
    ctx.beginPath();
    ctx.moveTo(x2 + Math.cos(ang) * 4, y2 + Math.sin(ang) * 4);
    ctx.lineTo(x2 + Math.cos(ang + 2.65) * 13, y2 + Math.sin(ang + 2.65) * 13);
    ctx.lineTo(x2 + Math.cos(ang - 2.65) * 13, y2 + Math.sin(ang - 2.65) * 13);
    ctx.fill();
  };
  arc(spots.ember[0] + 26, wheelY - 8, spots.gale[0] - 30, wheelY - 2, -34);
  arc(spots.gale[0] + 30, wheelY - 2, spots.tide[0] - 26, wheelY - 8, -34);
  arc(spots.tide[0] - 8, wheelY + 26, spots.ember[0] + 8, wheelY + 26, 84);
  ctx.restore();
  for (const [suit, [sx, sy]] of Object.entries(spots)) {
    ctx.save();
    ctx.shadowColor = "rgba(255,240,190,0.9)";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "rgba(255,248,226,0.92)";
    ctx.beginPath(); ctx.arc(sx, sy, 27, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    suitSigil(ctx, suit, sx, sy, 19);
    text(ctx, SUITS[suit].label, sx, sy + 44, 15, "#173f5c", "center", 900);
  }
  text(ctx, "each suit strikes the next for +2", W / 2, wheelY + 104, 14.5, "rgba(23,63,92,0.85)", "center", 700);

  // the three gatekeepers, waiting on the right
  panel(ctx, 1004, 238, 254, 252, 16, 0.9);
  text(ctx, "THE SKY ROAD", 1131, 264, 15, "#6b4d0d", "center", 900);
  OPPONENTS.forEach((foe, i) => {
    const y = 316 + i * 62;
    paintMedallion(ctx, foe.portrait, 1050, y, 26);
    text(ctx, `${i + 1}. ${foe.name}`, 1086, y - 9, 15.5, "#4d3606", "left", 900);
    text(ctx, `${foe.title} · ${foe.hp} ♥`, 1086, y + 13, 12.5, "#8a6a2f", "left", 700);
    if (i < round) text(ctx, "✓ lit", 1244, y - 9, 14, "#2f8f4e", "right", 900);
  });

  // a fan of showcase cards along the foot of the island
  SHOWCASE.forEach((id, i) => {
    const cx = W / 2 - 60 + (i - 2) * 146;
    const bob = Math.sin(time * 1.6 + i * 1.3) * 5;
    ctx.save();
    ctx.translate(cx, 574 + bob);
    ctx.rotate((i - 2) * 0.07);
    drawCardFace(ctx, cardDef(id), -66, -96, 132, 192, {
      glow: i === 2 ? "rgba(255,214,90,0.9)" : "rgba(15,35,55,0.45)",
    });
    ctx.restore();
  });

  button(ctx, "begin", 66, 286, 250, 62, round > 0 ? `▶  DUEL ${round + 1}` : "▶  BEGIN DUEL", {
    hover: hover?.kind === "button" && hover.id === "begin", primary: true, size: 23,
  });
  button(ctx, "howto", 66, 360, 250, 50, "How to play", {
    hover: hover?.kind === "button" && hover.id === "howto", size: 19,
  });
  button(ctx, "mute", 66, 422, 250, 42, view.muted ? "🔇  Sound off" : "♪  Sound on", {
    hover: hover?.kind === "button" && hover.id === "mute", size: 16,
  });
}

export function drawIntro(ctx, view) {
  const { time, hover, state } = view;
  ui.buttons = [];
  paintSky(ctx, time, 0.3);
  island(ctx, W / 2, 640, 900, { lantern: true });
  island(ctx, 168, 520, 200, { tree: true });
  island(ctx, 1112, 520, 200, { tree: true });
  const foe = state.foe;
  paintMedallion(ctx, foe.portrait, W / 2, 238, 104);
  outlinedText(ctx, `DUEL ${state.round + 1}`, W / 2, 92, 30, "#ffe9a8", "rgba(20,70,90,0.9)");
  outlinedText(ctx, foe.name, W / 2, 392, 54, "#fff6d8", "rgba(90,52,8,0.92)");
  text(ctx, foe.title, W / 2, 432, 21, "#ffe9a8", "center", 700);
  panel(ctx, W / 2 - 340, 458, 680, 74, 18, 0.94);
  wrapText(ctx, `“${foe.greeting}”`, W / 2, 495, 620, 26, 20, "#4d3606", 700);
  heartBadge(ctx, W / 2 - 150, 578, foe.hp, undefined, 24);
  text(ctx, `${foe.name.split(" ").pop()}'s life`, W / 2 - 112, 580, 16, "#fff7e0", "left", 800);
  text(ctx, `your life ${state.you.hp} ♥`, W / 2 + 46, 580, 16, "#fff7e0", "left", 800);
  button(ctx, "fight", W / 2 - 150, 616, 300, 62, "⚔  LIGHT THE LANTERNS", {
    hover: hover?.kind === "button" && hover.id === "fight", primary: true, size: 20,
  });
}

export function drawEnd(ctx, view) {
  const { time, hover, state, victory } = view;
  ui.buttons = []; ui.hand = []; ui.spirits = [];
  paintSky(ctx, time, victory ? 0.08 : 0.62);
  island(ctx, W / 2, 640, 940, { lantern: victory });
  island(ctx, 168, 520, 200, { tree: true });
  island(ctx, 1112, 520, 200, { tree: true });
  if (victory) {
    drawLantern(ctx, 300, 470, 40);
    drawLantern(ctx, 980, 470, 40);
    drawLantern(ctx, 430, 540, 28);
    drawLantern(ctx, 850, 540, 28);
    // the keeper, lantern raised
    paintMedallion(ctx, "you", W / 2, 252, 92);
    outlinedText(ctx, "VICTORY!", W / 2, 108, 84, "#fff6d8", "rgba(90,52,8,0.92)");
    wrapText(ctx, state.round >= 2
      ? "Every gate stands open and the whole sky road glows. The lanterns are lit, keeper."
      : `${state.foe.name} bows and steps aside. The road climbs on.`,
      W / 2, 402, 720, 27, 20, "#173f5c", 700);
    panel(ctx, W / 2 - 300, 448, 600, 84, 18, 0.92);
    text(ctx, `Life remaining  ${Math.max(0, state.you.hp)} ♥      Turns taken  ${state.turnCount}      Duel  ${state.round + 1} of 3`,
      W / 2, 478, 19, "#4d3606", "center", 900);
    text(ctx, state.round >= 2 ? "All three duellists bested — the sky is yours."
      : "Your life refills for the next duel.", W / 2, 508, 16, "#8a6a2f", "center", 700);
    button(ctx, "next", W / 2 - 170, 566, 340, 64,
      state.round >= 2 ? "▶  PLAY AGAIN" : `▶  NEXT DUEL — ${OPPONENTS[state.round + 1].name.toUpperCase()}`, {
        hover: hover?.kind === "button" && hover.id === "next", primary: true, size: 20,
      });
  } else {
    paintMedallion(ctx, state.foe.portrait, W / 2, 252, 92);
    outlinedText(ctx, "DEFEAT", W / 2, 108, 84, "#dfe9f2", "rgba(16,34,52,0.95)");
    wrapText(ctx, `${state.foe.name} dims your last lantern… but dawn is patient, and so is the road.`,
      W / 2, 402, 720, 27, 20, "#eaf2f8", 700);
    panel(ctx, W / 2 - 300, 448, 600, 84, 18, 0.92);
    text(ctx, `${state.foe.name} kept ${Math.max(0, state.them.hp)} ♥      Turns taken  ${state.turnCount}      Duel  ${state.round + 1} of 3`,
      W / 2, 478, 19, "#4d3606", "center", 900);
    wrapText(ctx, "Tip: strike with the wheel — Ember burns Gale, Gale scatters Tide, Tide quenches Ember.",
      W / 2, 510, 540, 19, 15, "#8a6a2f", 700);
    button(ctx, "retry", W / 2 - 320, 566, 300, 64, "↻  TRY AGAIN", {
      hover: hover?.kind === "button" && hover.id === "retry", primary: true, size: 21,
    });
    button(ctx, "title", W / 2 + 20, 566, 300, 64, "Back to title", {
      hover: hover?.kind === "button" && hover.id === "title", size: 20,
    });
  }
  if (victory && state.round < 2) {
    button(ctx, "title", W / 2 - 110, 646, 220, 44, "Back to title", {
      hover: hover?.kind === "button" && hover.id === "title", size: 16,
    });
  }
}

export function drawHowTo(ctx, view) {
  const { hover } = view;
  ctx.save();
  ctx.fillStyle = "rgba(8,32,50,0.55)";
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  const x = 290, y = 66, w = 700, h = 588;
  panel(ctx, x, y, w, h, 22, 0.98);
  outlinedText(ctx, "HOW TO DUEL", W / 2, y + 44, 36, "#6b4d0d", "rgba(255,248,220,0.9)");
  const lines = [
    ["Goal", "Reduce the duellist across the sky to 0 life before they do the same to you. Win all three duels to light the road."],
    ["Mana", "You gain one mana crystal each turn (up to 8) and they refill. A card's blue gem is its cost. Click a glowing card — or press 1–6 — to play it."],
    ["Spirits", "Spirits stand on the table with attack (amber) and life (red). They rest the turn they arrive unless they have Rush. Click a ready spirit, then a target."],
    ["The wheel", "Ember scorches Gale, Gale scatters Tide, Tide quenches Ember: striking a suit yours beats deals +2. Star spirits stand outside the wheel."],
    ["Guard", "While a Guard spirit stands, attackers must answer it before they may strike the duellist behind it."],
    ["Spells", "Spells resolve at once: draw, heal, freeze the strongest foe, scorch the whole enemy row, or swell your spirits with a Second Wind."],
    ["Keys", "1–6 play a card · Tab choose attacker · ←/→ aim · Enter strike · Space end turn · Esc cancel · M mute."],
  ];
  let ly = y + 96;
  for (const [head, body] of lines) {
    text(ctx, head, x + 44, ly + 11, 17, "#8f2d16", "left", 900);
    ctx.save();
    ctx.font = `600 15.5px ${SERIF}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#4d3d22";
    const words = body.split(" ");
    let line = "", row = 0;
    for (const word of words) {
      const trial = line ? `${line} ${word}` : word;
      if (ctx.measureText(trial).width > w - 196 && line) {
        ctx.fillText(line, x + 150, ly + row * 20);
        line = word; row++;
      } else line = trial;
    }
    if (line) ctx.fillText(line, x + 150, ly + row * 20);
    ctx.restore();
    ly += 34 + row * 20;
  }
  suitSigil(ctx, "ember", x + 120, y + h - 84, 17);
  suitSigil(ctx, "gale", x + 190, y + h - 84, 17);
  suitSigil(ctx, "tide", x + 260, y + h - 84, 17);
  suitSigil(ctx, "star", x + 330, y + h - 84, 17);
  text(ctx, "Ember → Gale → Tide → Ember", x + 225, y + h - 52, 14.5, "#8a6a2f", "center", 800);
  button(ctx, "close-howto", x + w - 252, y + h - 104, 200, 54, "Got it ✓", {
    hover: hover?.kind === "button" && hover.id === "close-howto", primary: true, size: 19,
  });
}

export { lerp };
