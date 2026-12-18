// Every picture in Lanternfall is painted here with canvas shapes:
// a bright painterly sky, drifting islands, suit sigils, the little
// portraits on each card, and the duellists' medallions. No image files.

import { SUITS } from "./cards.js";

export const W = 1280;
export const H = 720;

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function blob(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// A fluffy cloud: stacked ellipses, warm-lit top, teal shadow belly.
export function cloud(ctx, x, y, scale, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const puffs = [
    [0, 0, 74, 30], [-52, 8, 48, 22], [54, 9, 52, 23],
    [-24, -16, 44, 26], [26, -14, 40, 24], [0, 12, 66, 20],
  ];
  ctx.fillStyle = "rgba(120,180,205,0.55)";
  for (const [dx, dy, rx, ry] of puffs) blob(ctx, x + dx * scale, (y + 9) + dy * scale, rx * scale, ry * scale);
  const grad = ctx.createLinearGradient(x, y - 42 * scale, x, y + 30 * scale);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.65, "#fdf3dd");
  grad.addColorStop(1, "#f6d9b8");
  ctx.fillStyle = grad;
  for (const [dx, dy, rx, ry] of puffs) blob(ctx, x + dx * scale, y + dy * scale, rx * scale, ry * scale);
  ctx.restore();
}

// One floating island: grassy cap, tapered rock belly, a tree or lantern.
export function island(ctx, x, y, w, opts = {}) {
  const { tree = false, lantern = false, tone = 0 } = opts;
  const depth = w * 0.52;
  ctx.save();
  // rock belly with cel-shaded facets
  const rock = ctx.createLinearGradient(x - w / 2, y, x + w / 2, y + depth);
  rock.addColorStop(0, tone ? "#7d8fa8" : "#8a7a68");
  rock.addColorStop(0.55, tone ? "#5d708c" : "#6e5c4c");
  rock.addColorStop(1, tone ? "#42546e" : "#4c3d31");
  ctx.fillStyle = rock;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x - w * 0.34, y + depth * 0.55, x - w * 0.06, y + depth);
  ctx.quadraticCurveTo(x + w * 0.2, y + depth * 0.62, x + w / 2, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,235,200,0.20)";
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x - w * 0.34, y + depth * 0.55, x - w * 0.06, y + depth);
  ctx.quadraticCurveTo(x - w * 0.18, y + depth * 0.4, x - w * 0.12, y);
  ctx.closePath();
  ctx.fill();
  // grass cap
  const grass = ctx.createLinearGradient(x, y - w * 0.1, x, y + w * 0.06);
  grass.addColorStop(0, tone ? "#7fc98f" : "#8fd06a");
  grass.addColorStop(1, tone ? "#4c9464" : "#57a047");
  ctx.fillStyle = grass;
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, w * 0.085, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,220,0.35)";
  ctx.beginPath();
  ctx.ellipse(x - w * 0.12, y - w * 0.03, w * 0.3, w * 0.045, -0.08, 0, Math.PI * 2);
  ctx.fill();
  if (tree) {
    ctx.strokeStyle = "#5d4630";
    ctx.lineWidth = Math.max(3, w * 0.035);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + w * 0.18, y - 2);
    ctx.quadraticCurveTo(x + w * 0.22, y - w * 0.22, x + w * 0.3, y - w * 0.3);
    ctx.stroke();
    const leaf = ctx.createRadialGradient(x + w * 0.3, y - w * 0.42, 4, x + w * 0.3, y - w * 0.38, w * 0.3);
    leaf.addColorStop(0, "#b5e48c");
    leaf.addColorStop(0.6, "#6fbf5e");
    leaf.addColorStop(1, "#3f8f4c");
    ctx.fillStyle = leaf;
    blob(ctx, x + w * 0.3, y - w * 0.4, w * 0.21, w * 0.16);
    blob(ctx, x + w * 0.16, y - w * 0.32, w * 0.14, w * 0.11);
    blob(ctx, x + w * 0.43, y - w * 0.31, w * 0.13, w * 0.1);
    ctx.fillStyle = "#ffb7c9";
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4;
      blob(ctx, x + w * 0.3 + Math.cos(a) * w * 0.15, y - w * 0.4 + Math.sin(a) * w * 0.1, 3.2, 2.4);
    }
  }
  if (lantern) drawLantern(ctx, x - Math.min(w * 0.3, 300), y - Math.min(w * 0.2, 54), Math.min(w * 0.16, 30));
  ctx.restore();
}

export function drawLantern(ctx, x, y, size, glow = 0.85) {
  ctx.save();
  const halo = ctx.createRadialGradient(x, y, 2, x, y, size * 2.6);
  halo.addColorStop(0, `rgba(255,214,120,${0.55 * glow})`);
  halo.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = halo;
  blob(ctx, x, y, size * 2.6, size * 2.6);
  ctx.strokeStyle = "#4a3520";
  ctx.lineWidth = Math.max(2, size * 0.09);
  ctx.beginPath();
  ctx.moveTo(x, y - size * 1.5);
  ctx.lineTo(x, y - size * 0.72);
  ctx.stroke();
  const body = ctx.createLinearGradient(x, y - size * 0.7, x, y + size * 0.7);
  body.addColorStop(0, "#ffe9a8");
  body.addColorStop(0.55, "#ffb84d");
  body.addColorStop(1, "#f07f2e");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x, y, size * 0.62, size * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(146,64,20,0.65)";
  ctx.lineWidth = Math.max(1.4, size * 0.05);
  for (const k of [-0.36, 0, 0.36]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(k) * size + 1.5, size * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#6e4a22";
  roundRect(ctx, x - size * 0.34, y - size * 0.86, size * 0.68, size * 0.2, 3);
  ctx.fill();
  roundRect(ctx, x - size * 0.3, y + size * 0.68, size * 0.6, size * 0.16, 3);
  ctx.fill();
  ctx.restore();
}

// The full sky backdrop. `dim` deepens it so cards read on top.
export function paintSky(ctx, time, dim = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#3fa7c9");
  sky.addColorStop(0.38, "#79c9d8");
  sky.addColorStop(0.68, "#cdeac0");
  sky.addColorStop(1, "#f7ddae");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // sun with bloom and slow god rays
  const sx = 1052, sy = 108;
  const bloom = ctx.createRadialGradient(sx, sy, 8, sx, sy, 330);
  bloom.addColorStop(0, "rgba(255,246,200,0.95)");
  bloom.addColorStop(0.25, "rgba(255,226,150,0.5)");
  bloom.addColorStop(1, "rgba(255,226,150,0)");
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(time * 0.012);
  ctx.fillStyle = "rgba(255,240,190,0.10)";
  for (let i = 0; i < 7; i++) {
    ctx.rotate((Math.PI * 2) / 7);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(760, -46);
    ctx.lineTo(760, 46);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = "#fff7d6";
  blob(ctx, sx, sy, 44, 44);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  blob(ctx, sx - 8, sy - 8, 30, 30);

  // far islands, hazed blue
  ctx.save();
  ctx.globalAlpha = 0.75;
  island(ctx, 168, 196, 210, { tone: 1 });
  island(ctx, 1136, 300, 176, { tone: 1, tree: true });
  island(ctx, 470, 128, 128, { tone: 1 });
  ctx.restore();
  cloud(ctx, 250 + Math.sin(time * 0.05) * 14, 118, 0.95, 0.95);
  cloud(ctx, 760 + Math.cos(time * 0.04) * 18, 84, 0.7, 0.9);
  cloud(ctx, 1180, 470, 1.05, 0.85);
  cloud(ctx, 92, 520, 0.9, 0.8);

  // near islands framing the table
  island(ctx, 118, 356, 250, { tree: true, lantern: true });
  island(ctx, 1172, 176, 220, { lantern: true });
  cloud(ctx, 640 + Math.sin(time * 0.03 + 2) * 22, 668, 1.5, 0.9);
  cloud(ctx, 180, 700, 1.15, 0.85);
  cloud(ctx, 1120, 704, 1.2, 0.85);

  // hazed mountain ridge on the horizon + a skein of distant birds
  ctx.save();
  ctx.fillStyle = "rgba(74,130,150,0.35)";
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(220, 470, 430, 545);
  ctx.quadraticCurveTo(640, 610, 850, 530);
  ctx.quadraticCurveTo(1060, 455, 1280, 545);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(35,70,95,0.55)";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const bx = 300 + i * 74 + Math.sin(time * 0.22 + i) * 10;
    const by = 168 + (i % 3) * 30 + Math.cos(time * 0.5 + i * 1.4) * 5;
    const bw = 13 - (i % 3) * 2;
    ctx.beginPath();
    ctx.moveTo(bx - bw, by);
    ctx.quadraticCurveTo(bx - bw * 0.4, by - bw * 0.55, bx, by);
    ctx.quadraticCurveTo(bx + bw * 0.4, by - bw * 0.55, bx + bw, by);
    ctx.stroke();
  }
  ctx.restore();

  // drifting motes of light
  ctx.fillStyle = "rgba(255,244,190,0.75)";
  for (let i = 0; i < 34; i++) {
    const px = (i * 173 + time * (9 + (i % 5) * 3)) % (W + 40) - 20;
    const py = 60 + ((i * 97) % 560) + Math.sin(time * 0.7 + i) * 9;
    blob(ctx, px, py, 2 + (i % 3), 2 + (i % 3));
  }

  if (dim > 0) {
    const veil = ctx.createRadialGradient(W / 2, H / 2, 240, W / 2, H / 2, 820);
    veil.addColorStop(0, `rgba(10,44,64,${dim * 0.55})`);
    veil.addColorStop(1, `rgba(6,30,48,${dim})`);
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, W, H);
  }
}

// Suit sigils: flame, droplet, leaf-swirl and star — told apart by shape
// and colour, never by text alone.
export function suitSigil(ctx, suitId, x, y, r) {
  const suit = SUITS[suitId];
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = "round";
  if (suitId === "ember") {
    const g = ctx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, "#ffd23e"); g.addColorStop(0.55, "#f4762a"); g.addColorStop(1, "#c93a17");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.75, -r * 0.25, r * 0.58, r * 0.35);
    ctx.quadraticCurveTo(r * 0.42, r * 0.92, 0, r * 0.95);
    ctx.quadraticCurveTo(-r * 0.55, r * 0.88, -r * 0.6, r * 0.3);
    ctx.quadraticCurveTo(-r * 0.62, -r * 0.2, -r * 0.18, -r * 0.52);
    ctx.quadraticCurveTo(-r * 0.05, -r * 0.28, 0, -r);
    ctx.fill();
    ctx.fillStyle = "#ffeeb0";
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.28);
    ctx.quadraticCurveTo(r * 0.34, r * 0.2, r * 0.22, r * 0.58);
    ctx.quadraticCurveTo(r * 0.1, r * 0.85, 0, r * 0.85);
    ctx.quadraticCurveTo(-r * 0.3, r * 0.8, -r * 0.28, r * 0.42);
    ctx.quadraticCurveTo(-r * 0.26, r * 0.05, 0, -r * 0.28);
    ctx.fill();
  } else if (suitId === "tide") {
    const g = ctx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, "#a5f2ee"); g.addColorStop(0.55, "#2bb3cf"); g.addColorStop(1, "#12749c");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.72, -r * 0.08, r * 0.66, r * 0.38);
    ctx.quadraticCurveTo(r * 0.6, r * 0.92, 0, r * 0.95);
    ctx.quadraticCurveTo(-r * 0.6, r * 0.92, -r * 0.66, r * 0.38);
    ctx.quadraticCurveTo(-r * 0.72, -r * 0.08, 0, -r);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.26, r * 0.34, r * 0.16, r * 0.3, 0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (suitId === "gale") {
    const g = ctx.createLinearGradient(-r, r, r, -r);
    g.addColorStop(0, "#2f8f4e"); g.addColorStop(0.6, "#63c96b"); g.addColorStop(1, "#cde86a");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, r * 0.82);
    ctx.quadraticCurveTo(-r * 0.85, -r * 0.55, r * 0.72, -r * 0.88);
    ctx.quadraticCurveTo(r * 0.85, r * 0.5, -r * 0.78, r * 0.82);
    ctx.fill();
    ctx.strokeStyle = "rgba(20,80,38,0.8)";
    ctx.lineWidth = Math.max(1.6, r * 0.11);
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, r * 0.74);
    ctx.quadraticCurveTo(-r * 0.05, r * 0.05, r * 0.6, -r * 0.78);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = Math.max(1.2, r * 0.07);
    for (const t of [0.3, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.7 + r * 1.3 * t, r * 0.74 - r * 1.5 * t);
      ctx.quadraticCurveTo(r * 0.25, r * 0.1 - r * t, r * 0.52, -r * 0.28 - r * 0.5 * t);
      ctx.stroke();
    }
  } else {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
    g.addColorStop(0, "#fff6c9"); g.addColorStop(0.6, "#ffd23e"); g.addColorStop(1, "#e09a17");
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.46;
      const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(146,94,10,0.7)";
    ctx.lineWidth = Math.max(1.2, r * 0.07);
    ctx.stroke();
  }
  ctx.restore();
  return suit;
}

// ---------------------------------------------------------------------
// Card portraits. Every motif is a small original painterly scene in a
// bright anime style: a suit-tinted sky with sun or moon, hazed far
// islets and ridges for depth, a fully coloured layered creature with
// cel shading, rim light and a detailed face, then foreground particles
// (embers, bubbles, petals, sparks) drifting in front. No image files;
// everything is canvas shapes painted here.

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

function rad(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

// Run a path callback, then fill it (fill may be a colour or gradient).
function fillPath(ctx, draw, fill) {
  ctx.beginPath();
  draw();
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokePath(ctx, draw, style, width) {
  ctx.beginPath();
  draw();
  ctx.strokeStyle = style;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}

function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

// A detailed anime eye: white, coloured iris, pupil, twin highlights
// and a dark upper lash line.
function eye(ctx, x, y, r, iris) {
  ell(ctx, x, y, r * 0.66, r, "#ffffff");
  ell(ctx, x, y + r * 0.08, r * 0.5, r * 0.78,
    rad(ctx, x, y - r * 0.3, r * 0.1, r * 0.85, [[0, "#ffffff"], [0.35, iris], [1, "#1d1420"]]));
  ell(ctx, x, y + r * 0.1, r * 0.24, r * 0.4, "#160f18");
  ell(ctx, x - r * 0.18, y - r * 0.3, r * 0.17, r * 0.17, "#ffffff");
  ell(ctx, x + r * 0.22, y + r * 0.42, r * 0.1, r * 0.1, "rgba(255,255,255,0.9)");
  strokePath(ctx, () => ctx.arc(x, y - r * 0.08, r * 0.72, Math.PI * 1.12, Math.PI * 1.88),
    "rgba(46,26,24,0.92)", Math.max(1.4, r * 0.3));
}

// A four-point sparkle of light.
function spark(ctx, x, y, r, colour) {
  fillPath(ctx, () => {
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
  }, colour);
}

// Foreground motes drifting in front of the creature: the last depth
// layer. kind: "dot" | "spark" | "petal" | "bubble" | "leaf".
function particles(ctx, w, h, seed, n, colour, kind = "dot", size = 1) {
  const rnd = mulberry(seed * 7919 + n * 131);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h, r = (1.4 + rnd() * 2.6) * size;
    ctx.globalAlpha = 0.35 + rnd() * 0.6;
    if (kind === "spark") spark(ctx, x, y, r * 2.1, colour);
    else if (kind === "petal" || kind === "leaf") {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rnd() * Math.PI * 2);
      ell(ctx, 0, 0, r * 1.9, r * 0.95, colour);
      ctx.restore();
    } else if (kind === "bubble") {
      ctx.beginPath();
      ctx.arc(x, y, r * 1.5, 0, Math.PI * 2);
      ctx.strokeStyle = colour;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ell(ctx, x - r * 0.5, y - r * 0.5, r * 0.4, r * 0.4, "rgba(255,255,255,0.95)");
    } else ell(ctx, x, y, r, r, colour);
  }
  ctx.restore();
}

// One teardrop feather / petal / leaf, base at (x,y), tip along angle.
function feather(ctx, x, y, len, wid, angle, cBase, cTip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  fillPath(ctx, () => {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
  }, lin(ctx, 0, 0, len, 0, [[0, cBase], [1, cTip]]));
  strokePath(ctx, () => {
    ctx.moveTo(len * 0.08, 0);
    ctx.quadraticCurveTo(len * 0.55, wid * 0.08, len * 0.94, 0);
  }, "rgba(255,255,255,0.38)", Math.max(1, wid * 0.14));
  ctx.restore();
}

// A layered wing fanning from the shoulder: three rows of feathers,
// longest and darkest at the back, short and bright at the front.
function wing(ctx, x, y, dir, s, rows, lift = -0.5) {
  rows.forEach(([cBase, cTip], row) => {
    const count = 6 - row;
    const len = s * (0.62 - row * 0.13);
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : i / (count - 1);
      const angle = lift + dir * (t * 1.05 - 0.12) + (dir < 0 ? Math.PI : 0) * 0;
      const a = dir > 0 ? angle : Math.PI - angle;
      feather(ctx, x + dir * row * s * 0.03, y + row * s * 0.045,
        len * (0.78 + t * 0.34), s * 0.085, a, cBase, cTip);
    }
  });
}

// A small hazed floating islet for the far distance.
function islet(ctx, x, y, s, rock, grass) {
  fillPath(ctx, () => {
    ctx.moveTo(x - s, y);
    ctx.quadraticCurveTo(x - s * 0.4, y + s * 0.85, x, y + s * 1.05);
    ctx.quadraticCurveTo(x + s * 0.45, y + s * 0.8, x + s, y);
    ctx.closePath();
  }, rock);
  ell(ctx, x, y, s, s * 0.22, grass);
  ell(ctx, x - s * 0.25, y - s * 0.08, s * 0.55, s * 0.13, "rgba(255,255,235,0.4)");
}

const SCENES = {
  ember: { sky: [[0, "#ffe9b0"], [0.42, "#ffb066"], [0.78, "#f4763e"], [1, "#c94a2c"]],
    ridge: "rgba(146,74,96,0.5)", ridge2: "rgba(116,52,74,0.62)", rock: "rgba(122,72,84,0.75)",
    grass: "rgba(214,140,84,0.9)", sun: "#fff6d8", night: false },
  tide: { sky: [[0, "#c9f6ee"], [0.4, "#6fd3dd"], [0.78, "#2b9ec4"], [1, "#146b96"]],
    ridge: "rgba(38,110,140,0.45)", ridge2: "rgba(22,86,116,0.58)", rock: "rgba(40,102,130,0.72)",
    grass: "rgba(94,196,170,0.9)", sun: "#ffffff", night: false },
  gale: { sky: [[0, "#f2ffc9"], [0.42, "#b5e88e"], [0.78, "#63c96b"], [1, "#2f8f4e"]],
    ridge: "rgba(52,130,84,0.45)", ridge2: "rgba(34,104,64,0.58)", rock: "rgba(58,116,82,0.72)",
    grass: "rgba(140,220,110,0.92)", sun: "#fffbe0", night: false },
  star: { sky: [[0, "#23204e"], [0.45, "#4a3a7d"], [0.8, "#9a6a8f"], [1, "#e0a24e"]],
    ridge: "rgba(38,32,78,0.65)", ridge2: "rgba(28,24,62,0.78)", rock: "rgba(44,38,86,0.85)",
    grass: "rgba(122,96,140,0.9)", sun: "#fff3c9", night: true },
  dusk: { sky: [[0, "#4a2c66"], [0.45, "#9a4a72"], [0.8, "#e8764e"], [1, "#ffb066"]],
    ridge: "rgba(66,36,84,0.6)", ridge2: "rgba(48,26,66,0.72)", rock: "rgba(70,40,88,0.82)",
    grass: "rgba(150,90,110,0.9)", sun: "#ffe9a8", night: true },
  frost: { sky: [[0, "#122a4e"], [0.45, "#1d5c7d"], [0.8, "#2b9ec4"], [1, "#8fe3e0"]],
    ridge: "rgba(20,58,96,0.6)", ridge2: "rgba(14,44,78,0.72)", rock: "rgba(26,74,112,0.85)",
    grass: "rgba(190,240,248,0.92)", sun: "#eafffb", night: true },
  rain: { sky: [[0, "#d8f2ec"], [0.45, "#9fd8d2"], [0.8, "#5db3b0"], [1, "#2e7d8c"]],
    ridge: "rgba(52,120,124,0.45)", ridge2: "rgba(36,96,104,0.58)", rock: "rgba(50,110,116,0.72)",
    grass: "rgba(110,200,150,0.92)", sun: "#ffffff", night: false },
};

// The layered backdrop every portrait shares: sky gradient, sun or
// moon with bloom, two hazed ridges, far islets, tinted clouds, birds
// by day and stars by night.
function scene(ctx, w, h, variant, seed) {
  const p = SCENES[variant] || SCENES.ember;
  const rnd = mulberry(seed * 31 + 7);
  ctx.fillStyle = lin(ctx, 0, 0, 0, h, p.sky);
  ctx.fillRect(0, 0, w, h);

  const sunX = w * (seed % 2 ? 0.78 : 0.22);
  const sunY = h * (p.night ? 0.24 : 0.3);
  const sunR = Math.min(w, h) * (p.night ? 0.13 : 0.17);
  ctx.fillStyle = rad(ctx, sunX, sunY, 2, Math.min(w, h) * 0.85,
    [[0, "rgba(255,250,220,0.95)"], [0.35, "rgba(255,240,190,0.38)"], [1, "rgba(255,240,190,0)"]]);
  ctx.fillRect(0, 0, w, h);
  if (p.night) { // a true crescent moon + a field of stars
    fillPath(ctx, () => {
      ctx.arc(sunX, sunY, sunR, Math.PI * 0.42, Math.PI * 1.58);
      ctx.arc(sunX + sunR * 0.55, sunY - sunR * 0.12, sunR * 0.82,
        Math.PI * 1.5, Math.PI * 0.5, true);
      ctx.closePath();
    }, p.sun);
    for (let i = 0; i < 26; i++) {
      const x = rnd() * w, y = rnd() * h * 0.75, r = 0.8 + rnd() * 1.8;
      ctx.globalAlpha = 0.4 + rnd() * 0.6;
      if (i % 5 === 0) spark(ctx, x, y, r * 2.4, "#fff6d8");
      else ell(ctx, x, y, r, r, "#fff6d8");
    }
    ctx.globalAlpha = 1;
  }

  // two hazed ridges rolling across the middle distance
  for (const [tone, base, amp] of [[p.ridge, 0.66, 0.13], [p.ridge2, 0.8, 0.1]]) {
    fillPath(ctx, () => {
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * base);
      for (let i = 0; i <= 4; i++) {
        const x = (w / 4) * i;
        const y = h * (base - Math.abs(Math.sin(seed + i * 1.7)) * amp);
        ctx.quadraticCurveTo(x - w / 8, y - h * amp * 0.5, x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
    }, tone);
  }
  islet(ctx, w * 0.13, h * 0.52, w * 0.13, p.rock, p.grass);
  islet(ctx, w * 0.9, h * 0.42, w * 0.1, p.rock, p.grass);
  cloud(ctx, w * 0.86, h * 0.14, Math.min(w, h) / 330, p.night ? 0.5 : 0.85);
  cloud(ctx, w * 0.1, h * 0.2, Math.min(w, h) / 420, p.night ? 0.4 : 0.7);

  if (!p.night) { // distant birds, two strokes each
    ctx.strokeStyle = "rgba(40,60,80,0.55)";
    ctx.lineWidth = Math.max(1.2, h * 0.016);
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const bx = w * (0.3 + i * 0.17) + (seed % 5) * 3, by = h * (0.16 + (i % 2) * 0.09);
      const bw = Math.min(w, h) * 0.055;
      ctx.beginPath();
      ctx.moveTo(bx - bw, by);
      ctx.quadraticCurveTo(bx - bw * 0.4, by - bw * 0.55, bx, by);
      ctx.quadraticCurveTo(bx + bw * 0.4, by - bw * 0.55, bx + bw, by);
      ctx.stroke();
    }
  }
}

// The foreground strip the creature stands in / rises from.
function ground(ctx, w, h, kind) {
  const s = Math.min(w, h);
  if (kind === "none") return;
  if (kind === "clouds") {
    cloud(ctx, w * 0.16, h * 1.0, s / 190, 0.95);
    cloud(ctx, w * 0.55, h * 1.06, s / 160, 1);
    cloud(ctx, w * 0.92, h * 1.0, s / 200, 0.95);
    return;
  }
  if (kind === "waves") {
    for (let row = 0; row < 3; row++) {
      const y = h * (0.86 + row * 0.07);
      ctx.fillStyle = ["rgba(27,143,184,0.75)", "rgba(18,116,156,0.85)", "rgba(13,77,107,0.95)"][row];
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, y);
      for (let x = 0; x <= w; x += w / 6) {
        ctx.quadraticCurveTo(x + w / 12, y - s * 0.055, x + w / 6, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(234,255,251,0.8)";
      ctx.lineWidth = Math.max(1.4, s * 0.02);
      ctx.beginPath();
      for (let x = 0; x <= w; x += w / 6) {
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + w / 12, y - s * 0.055, x + w / 6, y);
      }
      ctx.stroke();
    }
    return;
  }
  // hill / rock / snow: a soft mound with tufts or shards on its crest
  const tones = {
    hill: ["#8fd06a", "#4c9464"], goldhill: ["#e8b45e", "#b87a34"],
    rock: ["#8a6a58", "#5d4638"], snow: ["#eafffb", "#a5d8e8"],
    meadow: ["#a8e063", "#57a047"],
  }[kind] || ["#8fd06a", "#4c9464"];
  fillPath(ctx, () => {
    ctx.moveTo(-w * 0.1, h);
    ctx.quadraticCurveTo(w * 0.5, h * 0.72, w * 1.1, h);
    ctx.closePath();
  }, lin(ctx, 0, h * 0.8, 0, h, [[0, tones[0]], [1, tones[1]]]));
  ell(ctx, w * 0.5, h * 0.9, w * 0.34, h * 0.07, "rgba(255,255,230,0.28)");
  if (kind === "hill" || kind === "meadow" || kind === "goldhill") {
    const rnd = mulberry(4242);
    for (let i = 0; i < 22; i++) {
      const x = rnd() * w;
      const y = h * (0.9 + rnd() * 0.09) - Math.abs(x - w / 2) * 0.06;
      strokePath(ctx, () => {
        ctx.moveTo(x, y + s * 0.05);
        ctx.quadraticCurveTo(x + s * 0.015, y - s * 0.03, x + s * 0.045, y - s * 0.055);
      }, tones[1], Math.max(1.3, s * 0.016));
      if (i % 5 === 0) ell(ctx, x, y - s * 0.02, s * 0.02, s * 0.02,
        ["#ffb7c9", "#fff3c9", "#ffffff"][i % 3]);
    }
  }
}

// A soft contact shadow so the creature sits in its scene.
function contactShadow(ctx, x, y, rx, ry) {
  ell(ctx, x, y, rx, ry, rad(ctx, x, y, 2, rx,
    [[0, "rgba(24,20,40,0.42)"], [1, "rgba(24,20,40,0)"]]));
}

// Anime girl face shared by dancer / archer / keeper.
function girlFace(ctx, x, y, r, iris, opts = {}) {
  ell(ctx, x, y, r * 0.82, r, lin(ctx, x, y - r, x, y + r,
    [[0, "#fff0dd"], [0.7, "#ffe3c2"], [1, "#f7c9a0"]]));
  // chin shade + nose tick
  ell(ctx, x, y + r * 0.78, r * 0.4, r * 0.22, "rgba(240,180,140,0.35)");
  eye(ctx, x - r * 0.36, y + r * 0.02, r * 0.3, iris);
  eye(ctx, x + r * 0.36, y + r * 0.02, r * 0.3, iris);
  strokePath(ctx, () => {
    ctx.moveTo(x - r * 0.58, y - r * 0.42);
    ctx.quadraticCurveTo(x - r * 0.36, y - r * 0.54, x - r * 0.15, y - r * 0.44);
    ctx.moveTo(x + r * 0.15, y - r * 0.44);
    ctx.quadraticCurveTo(x + r * 0.36, y - r * 0.54, x + r * 0.58, y - r * 0.42);
  }, "rgba(90,50,40,0.75)", Math.max(1.2, r * 0.07));
  ell(ctx, x - r * 0.58, y + r * 0.42, r * 0.2, r * 0.11, "rgba(255,150,160,0.65)");
  ell(ctx, x + r * 0.58, y + r * 0.42, r * 0.2, r * 0.11, "rgba(255,150,160,0.65)");
  if (opts.open) {
    ell(ctx, x, y + r * 0.58, r * 0.14, r * 0.17, "#a84a3c");
    ell(ctx, x, y + r * 0.66, r * 0.1, r * 0.08, "#ff9d9d");
  } else {
    strokePath(ctx, () => ctx.arc(x, y + r * 0.44, r * 0.16, 0.3, Math.PI - 0.3),
      "#b85b4a", Math.max(1.3, r * 0.08));
  }
}

const MOTIFS = {
  // Cinder Cub: a round ember fox sitting in warm grass, tail ablaze.
  fox(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.46, cy = h * 0.64;
    contactShadow(ctx, cx, h * 0.96, s * 0.42, s * 0.07);
    // great tail curling up behind, flame-tipped
    fillPath(ctx, () => {
      ctx.moveTo(cx + s * 0.18, cy + s * 0.34);
      ctx.bezierCurveTo(cx + s * 0.62, cy + s * 0.3, cx + s * 0.66, cy - s * 0.28, cx + s * 0.44, cy - s * 0.44);
      ctx.bezierCurveTo(cx + s * 0.34, cy - s * 0.14, cx + s * 0.3, cy + s * 0.12, cx + s * 0.06, cy + s * 0.3);
      ctx.closePath();
    }, lin(ctx, cx, cy + s * 0.4, cx + s * 0.5, cy - s * 0.45,
      [[0, "#c94a1e"], [0.55, "#f4762a"], [1, "#ffb347"]]));
    feather(ctx, cx + s * 0.44, cy - s * 0.4, s * 0.2, s * 0.07, -1.15, "#ffb347", "#fff3c9");
    feather(ctx, cx + s * 0.5, cy - s * 0.3, s * 0.16, s * 0.06, -0.7, "#ff9e4e", "#ffe9a8");
    // haunches + body
    ell(ctx, cx - s * 0.2, cy + s * 0.26, s * 0.17, s * 0.15, "#d95a24");
    ell(ctx, cx + s * 0.2, cy + s * 0.26, s * 0.17, s * 0.15, "#d95a24");
    fillPath(ctx, () => {
      ctx.moveTo(cx - s * 0.26, cy + s * 0.4);
      ctx.bezierCurveTo(cx - s * 0.3, cy - s * 0.05, cx - s * 0.16, cy - s * 0.22, cx, cy - s * 0.24);
      ctx.bezierCurveTo(cx + s * 0.16, cy - s * 0.22, cx + s * 0.3, cy - s * 0.05, cx + s * 0.26, cy + s * 0.4);
      ctx.quadraticCurveTo(cx, cy + s * 0.48, cx - s * 0.26, cy + s * 0.4);
    }, lin(ctx, cx - s * 0.3, cy - s * 0.25, cx + s * 0.3, cy + s * 0.45,
      [[0, "#ffb347"], [0.45, "#f4762a"], [1, "#c94a1e"]]));
    // cream chest ruff
    fillPath(ctx, () => {
      ctx.moveTo(cx - s * 0.15, cy - s * 0.12);
      ctx.quadraticCurveTo(cx, cy + s * 0.02, cx + s * 0.15, cy - s * 0.12);
      ctx.quadraticCurveTo(cx + s * 0.1, cy + s * 0.26, cx, cy + s * 0.38);
      ctx.quadraticCurveTo(cx - s * 0.1, cy + s * 0.26, cx - s * 0.15, cy - s * 0.12);
    }, lin(ctx, cx, cy - s * 0.12, cx, cy + s * 0.38, [[0, "#fff6e0"], [1, "#ffe3b3"]]));
    // front legs + paws
    for (const dir of [-1, 1]) {
      fillPath(ctx, () => {
        ctx.moveTo(cx + dir * s * 0.07, cy + s * 0.16);
        ctx.lineTo(cx + dir * s * 0.16, cy + s * 0.16);
        ctx.lineTo(cx + dir * s * 0.17, cy + s * 0.42);
        ctx.quadraticCurveTo(cx + dir * s * 0.11, cy + s * 0.47, cx + dir * s * 0.06, cy + s * 0.42);
        ctx.closePath();
      }, "#e86a28");
      ell(ctx, cx + dir * s * 0.115, cy + s * 0.435, s * 0.065, s * 0.035, "#8f2d16");
    }
    // ears with pink inners and dark tips
    for (const dir of [-1, 1]) {
      fillPath(ctx, () => {
        ctx.moveTo(cx + dir * s * 0.1, cy - s * 0.42);
        ctx.quadraticCurveTo(cx + dir * s * 0.2, cy - s * 0.64, cx + dir * s * 0.3, cy - s * 0.68);
        ctx.quadraticCurveTo(cx + dir * s * 0.34, cy - s * 0.52, cx + dir * s * 0.27, cy - s * 0.36);
        ctx.closePath();
      }, lin(ctx, cx, cy - s * 0.8, cx, cy - s * 0.35, [[0, "#8f2d16"], [0.45, "#e86a28"], [1, "#f4762a"]]));
      fillPath(ctx, () => {
        ctx.moveTo(cx + dir * s * 0.17, cy - s * 0.44);
        ctx.quadraticCurveTo(cx + dir * s * 0.24, cy - s * 0.56, cx + dir * s * 0.28, cy - s * 0.58);
        ctx.quadraticCurveTo(cx + dir * s * 0.29, cy - s * 0.5, cx + dir * s * 0.24, cy - s * 0.4);
        ctx.closePath();
      }, "#ffb7a8");
    }
    // head: cheek ruffs, cream muzzle, amber eyes
    fillPath(ctx, () => {
      ctx.moveTo(cx, cy - s * 0.58);
      ctx.bezierCurveTo(cx + s * 0.3, cy - s * 0.58, cx + s * 0.34, cy - s * 0.3, cx + s * 0.24, cy - s * 0.16);
      ctx.lineTo(cx + s * 0.31, cy - s * 0.12);
      ctx.quadraticCurveTo(cx + s * 0.16, cy - s * 0.02, cx, cy - s * 0.02);
      ctx.quadraticCurveTo(cx - s * 0.16, cy - s * 0.02, cx - s * 0.31, cy - s * 0.12);
      ctx.lineTo(cx - s * 0.24, cy - s * 0.16);
      ctx.bezierCurveTo(cx - s * 0.34, cy - s * 0.3, cx - s * 0.3, cy - s * 0.58, cx, cy - s * 0.58);
    }, lin(ctx, cx - s * 0.3, cy - s * 0.6, cx + s * 0.3, cy,
      [[0, "#ffc46b"], [0.5, "#f98a36"], [1, "#e05a20"]]));
    ell(ctx, cx, cy - s * 0.13, s * 0.17, s * 0.12, "#fff6e0");
    ell(ctx, cx, cy - s * 0.2, s * 0.045, s * 0.032, "#5c1a0c");
    strokePath(ctx, () => {
      ctx.moveTo(cx, cy - s * 0.17);
      ctx.quadraticCurveTo(cx, cy - s * 0.11, cx - s * 0.055, cy - s * 0.1);
      ctx.moveTo(cx, cy - s * 0.17);
      ctx.quadraticCurveTo(cx, cy - s * 0.11, cx + s * 0.055, cy - s * 0.1);
    }, "#8f4a2c", Math.max(1.2, s * 0.014));
    eye(ctx, cx - s * 0.145, cy - s * 0.33, s * 0.062, "#e88a1e");
    eye(ctx, cx + s * 0.145, cy - s * 0.33, s * 0.062, "#e88a1e");
    ell(ctx, cx - s * 0.24, cy - s * 0.2, s * 0.05, s * 0.028, "rgba(255,150,140,0.7)");
    ell(ctx, cx + s * 0.24, cy - s * 0.2, s * 0.05, s * 0.028, "rgba(255,150,140,0.7)");
    // forehead flame mark + rim light
    feather(ctx, cx, cy - s * 0.52, s * 0.13, s * 0.035, -Math.PI / 2, "#ffd23e", "#fff3c9");
    strokePath(ctx, () => ctx.arc(cx, cy - s * 0.3, s * 0.315, Math.PI * 1.15, Math.PI * 1.62),
      "rgba(255,240,200,0.9)", Math.max(1.6, s * 0.02));
  },

  // Flame Dancer: a festival dancer, hair and skirt made of fire.
  dancer(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.47, cy = h * 0.52;
    contactShadow(ctx, cx, h * 0.95, s * 0.36, s * 0.06);
    // streaming flame hair behind her
    const hairRows = [["#c93a17", "#f4762a"], ["#e86a28", "#ffb347"], ["#f98a36", "#ffd23e"]];
    hairRows.forEach(([a, b], row) => {
      for (let i = 0; i < 5; i++) {
        const t = i / 4;
        feather(ctx, cx + (t - 0.5) * s * 0.22, cy - s * (0.52 - row * 0.05),
          s * (0.52 - row * 0.09), s * 0.085,
          Math.PI / 2 + (t - 0.5) * 1.5 + (row - 1) * 0.14, a, b);
      }
    });
    // ribbon swirls
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.42, cy + s * 0.28);
      ctx.bezierCurveTo(cx - s * 0.1, cy + s * 0.02, cx + s * 0.3, cy + s * 0.42, cx + s * 0.48, cy + s * 0.16);
    }, "rgba(255,214,120,0.85)", s * 0.035);
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.46, cy + s * 0.44);
      ctx.bezierCurveTo(cx - s * 0.05, cy + s * 0.2, cx + s * 0.34, cy + s * 0.56, cx + s * 0.5, cy + s * 0.34);
    }, "rgba(255,150,90,0.7)", s * 0.028);
    // petal skirt, three layered fans
    const skirtRows = [["#b32414", "#e8452e"], ["#e85a24", "#f98a36"], ["#f4762a", "#ffc46b"]];
    skirtRows.forEach(([a, b], row) => {
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        feather(ctx, cx, cy + s * (0.08 + row * 0.05), s * (0.44 - row * 0.07), s * 0.1,
          Math.PI / 2 + (t - 0.5) * (1.9 - row * 0.25), a, b);
      }
    });
    // bodice with gold trim and a gem
    fillPath(ctx, () => {
      ctx.moveTo(cx - s * 0.13, cy - s * 0.24);
      ctx.quadraticCurveTo(cx, cy - s * 0.3, cx + s * 0.13, cy - s * 0.24);
      ctx.quadraticCurveTo(cx + s * 0.1, cy + s * 0.06, cx, cy + s * 0.12);
      ctx.quadraticCurveTo(cx - s * 0.1, cy + s * 0.06, cx - s * 0.13, cy - s * 0.24);
    }, lin(ctx, cx, cy - s * 0.3, cx, cy + s * 0.12, [[0, "#e8452e"], [1, "#9c2410"]]));
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.13, cy - s * 0.23);
      ctx.quadraticCurveTo(cx, cy - s * 0.15, cx + s * 0.13, cy - s * 0.23);
    }, "#ffd76e", s * 0.028);
    spark(ctx, cx, cy - s * 0.06, s * 0.055, "#ffe98a");
    // arms: one raised with a lantern, one sweeping low
    strokePath(ctx, () => {
      ctx.moveTo(cx + s * 0.11, cy - s * 0.2);
      ctx.quadraticCurveTo(cx + s * 0.34, cy - s * 0.34, cx + s * 0.42, cy - s * 0.52);
    }, "#ffd9b8", s * 0.062);
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.11, cy - s * 0.2);
      ctx.quadraticCurveTo(cx - s * 0.36, cy - s * 0.12, cx - s * 0.46, cy + s * 0.04);
    }, "#ffd9b8", s * 0.062);
    feather(ctx, cx + s * 0.13, cy - s * 0.22, s * 0.2, s * 0.07, -0.85, "#f4762a", "#ffd23e");
    feather(ctx, cx - s * 0.13, cy - s * 0.22, s * 0.2, s * 0.07, Math.PI + 0.5, "#f4762a", "#ffd23e");
    drawLantern(ctx, cx + s * 0.46, cy - s * 0.42, s * 0.13);
    // face framed by flame bangs
    girlFace(ctx, cx, cy - s * 0.42, s * 0.19, "#d95a1e", { open: true });
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      feather(ctx, cx + (t - 0.5) * s * 0.3, cy - s * 0.6, s * 0.17, s * 0.055,
        Math.PI / 2 + (t - 0.5) * 0.9, "#e86a28", "#ffd23e");
    }
    feather(ctx, cx - s * 0.17, cy - s * 0.55, s * 0.3, s * 0.06, Math.PI / 2 + 0.35, "#e86a28", "#ffb347");
    feather(ctx, cx + s * 0.17, cy - s * 0.55, s * 0.3, s * 0.06, Math.PI / 2 - 0.35, "#e86a28", "#ffb347");
    // hair flower
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ell(ctx, cx + s * 0.19 + Math.cos(a) * s * 0.045, cy - s * 0.58 + Math.sin(a) * s * 0.045,
        s * 0.04, s * 0.028, "#ffb7c9", a);
    }
    ell(ctx, cx + s * 0.19, cy - s * 0.58, s * 0.028, s * 0.028, "#ffd23e");
  },

  // Magma Golem: faceted rock plates over a glowing molten core.
  golem(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.5, cy = h * 0.54;
    contactShadow(ctx, cx, h * 0.96, s * 0.48, s * 0.07);
    const plate = (pts, tone) => {
      fillPath(ctx, () => {
        pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
        ctx.closePath();
      }, lin(ctx, cx - s * 0.4, cy - s * 0.5, cx + s * 0.4, cy + s * 0.5,
        [[0, tone[0]], [0.55, tone[1]], [1, tone[2]]]));
      // lit top edge = rim light on stone
      strokePath(ctx, () => {
        ctx.moveTo(pts[0][0], pts[0][1]);
        ctx.lineTo(pts[1][0], pts[1][1]);
      }, "rgba(255,226,180,0.85)", Math.max(1.6, s * 0.022));
    };
    const rock = ["#c09a7c", "#96755c", "#6b4c3a"];
    const rockDark = ["#a88468", "#7d5c46", "#503a2c"];
    // legs like broken pillars
    plate([[cx - s * 0.3, cy + s * 0.2], [cx - s * 0.08, cy + s * 0.2], [cx - s * 0.1, cy + s * 0.46], [cx - s * 0.34, cy + s * 0.46]], rockDark);
    plate([[cx + s * 0.08, cy + s * 0.2], [cx + s * 0.3, cy + s * 0.2], [cx + s * 0.34, cy + s * 0.46], [cx + s * 0.1, cy + s * 0.46]], rockDark);
    // huge arms ending in boulder fists
    for (const dir of [-1, 1]) {
      plate([[cx + dir * s * 0.3, cy - s * 0.3], [cx + dir * s * 0.52, cy - s * 0.24],
        [cx + dir * s * 0.5, cy + s * 0.08], [cx + dir * s * 0.32, cy + s * 0.06]], rock);
      plate([[cx + dir * s * 0.34, cy + s * 0.06], [cx + dir * s * 0.52, cy + s * 0.08],
        [cx + dir * s * 0.56, cy + s * 0.4], [cx + dir * s * 0.3, cy + s * 0.42]], rockDark);
      strokePath(ctx, () => {
        ctx.moveTo(cx + dir * s * 0.38, cy + s * 0.3);
        ctx.lineTo(cx + dir * s * 0.52, cy + s * 0.3);
      }, "rgba(30,18,12,0.7)", s * 0.02);
    }
    // torso plates around the core
    plate([[cx - s * 0.34, cy - s * 0.34], [cx - s * 0.05, cy - s * 0.4], [cx - s * 0.04, cy + s * 0.02], [cx - s * 0.32, cy + s * 0.08]], rock);
    plate([[cx + s * 0.05, cy - s * 0.4], [cx + s * 0.34, cy - s * 0.34], [cx + s * 0.32, cy + s * 0.08], [cx + s * 0.04, cy + s * 0.02]], rock);
    plate([[cx - s * 0.32, cy + s * 0.1], [cx + s * 0.32, cy + s * 0.1], [cx + s * 0.26, cy + s * 0.34], [cx - s * 0.26, cy + s * 0.34]], rockDark);
    // shoulder boulders with ember crystals
    for (const dir of [-1, 1]) {
      plate([[cx + dir * s * 0.24, cy - s * 0.42], [cx + dir * s * 0.48, cy - s * 0.5],
        [cx + dir * s * 0.56, cy - s * 0.28], [cx + dir * s * 0.34, cy - s * 0.24]], rock);
      feather(ctx, cx + dir * s * 0.42, cy - s * 0.46, s * 0.17, s * 0.045,
        -Math.PI / 2 + dir * 0.35, "#f4762a", "#ffd23e");
    }
    // molten core: layered glow, cracked crust over it
    ell(ctx, cx, cy - s * 0.12, s * 0.17, s * 0.2,
      rad(ctx, cx, cy - s * 0.12, 2, s * 0.2, [[0, "#fff6d8"], [0.4, "#ffd23e"], [0.75, "#f4762a"], [1, "#c93a17"]]));
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.3, cy - s * 0.3); ctx.lineTo(cx - s * 0.16, cy - s * 0.18); ctx.lineTo(cx - s * 0.2, cy - s * 0.02);
      ctx.moveTo(cx + s * 0.28, cy - s * 0.28); ctx.lineTo(cx + s * 0.15, cy - s * 0.14); ctx.lineTo(cx + s * 0.22, cy + s * 0.04);
      ctx.moveTo(cx - s * 0.12, cy + s * 0.24); ctx.lineTo(cx, cy + s * 0.14); ctx.lineTo(cx + s * 0.14, cy + s * 0.26);
    }, "#ffb347", s * 0.028);
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.3, cy - s * 0.3); ctx.lineTo(cx - s * 0.16, cy - s * 0.18);
      ctx.moveTo(cx + s * 0.28, cy - s * 0.28); ctx.lineTo(cx + s * 0.15, cy - s * 0.14);
    }, "#fff3c9", s * 0.012);
    // head sunk between shoulders: heavy brow, glowing eyes, jaw plate
    plate([[cx - s * 0.17, cy - s * 0.62], [cx + s * 0.17, cy - s * 0.62], [cx + s * 0.15, cy - s * 0.36], [cx - s * 0.15, cy - s * 0.36]], rock);
    plate([[cx - s * 0.19, cy - s * 0.64], [cx + s * 0.19, cy - s * 0.64], [cx + s * 0.17, cy - s * 0.54], [cx - s * 0.17, cy - s * 0.54]], rockDark);
    for (const dir of [-1, 1]) {
      ell(ctx, cx + dir * s * 0.08, cy - s * 0.47, s * 0.045, s * 0.045,
        rad(ctx, cx + dir * s * 0.08, cy - s * 0.47, 1, s * 0.05, [[0, "#fff6d8"], [0.6, "#ffb347"], [1, "#e85a24"]]));
    }
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.09, cy - s * 0.39);
      ctx.lineTo(cx - s * 0.03, cy - s * 0.36); ctx.lineTo(cx + s * 0.03, cy - s * 0.39);
      ctx.lineTo(cx + s * 0.09, cy - s * 0.36);
    }, "#ffb347", s * 0.02);
    feather(ctx, cx, cy - s * 0.64, s * 0.14, s * 0.04, -Math.PI / 2, "#f4762a", "#ffd23e");
  },

  // Phoenix Herald: layered gold-and-ember wings over a sea of cloud.
  phoenix(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.5, cy = h * 0.48;
    // halo of dawn behind the wings
    ell(ctx, cx, cy - s * 0.08, s * 0.46, s * 0.46,
      rad(ctx, cx, cy - s * 0.08, 4, s * 0.46, [[0, "rgba(255,246,200,0.95)"], [0.7, "rgba(255,200,110,0.45)"], [1, "rgba(255,200,110,0)"]]));
    // tail ribbons streaming below
    const ribbons = [["#c93a17", "#f4762a"], ["#e86a28", "#ffb347"], ["#f98a36", "#ffd23e"]];
    ribbons.forEach(([a, b], i) => {
      const dir = i - 1;
      strokePath(ctx, () => {
        ctx.moveTo(cx + dir * s * 0.05, cy + s * 0.24);
        ctx.bezierCurveTo(cx + dir * s * 0.3, cy + s * 0.42, cx + dir * s * 0.14, cy + s * 0.52,
          cx + dir * s * 0.34, cy + s * 0.62);
      }, lin(ctx, cx, cy + s * 0.2, cx, cy + s * 0.65, [[0, a], [1, b]]), s * 0.07);
      feather(ctx, cx + dir * s * 0.34, cy + s * 0.6, s * 0.16, s * 0.05,
        Math.PI / 2 + dir * 0.5, b, "#fff3c9");
    });
    // wings raised in a V, three feather rows each
    const rows = [["#b32414", "#e85a24"], ["#e86a28", "#ffb347"], ["#f98a36", "#ffd76e"]];
    wing(ctx, cx - s * 0.08, cy - s * 0.08, -1, s * 1.05, rows, -0.95);
    wing(ctx, cx + s * 0.08, cy - s * 0.08, 1, s * 1.05, rows, -0.95);
    // body with scaled breast feathers
    fillPath(ctx, () => {
      ctx.moveTo(cx, cy - s * 0.3);
      ctx.bezierCurveTo(cx + s * 0.17, cy - s * 0.18, cx + s * 0.15, cy + s * 0.16, cx, cy + s * 0.3);
      ctx.bezierCurveTo(cx - s * 0.15, cy + s * 0.16, cx - s * 0.17, cy - s * 0.18, cx, cy - s * 0.3);
    }, lin(ctx, cx - s * 0.16, cy - s * 0.3, cx + s * 0.16, cy + s * 0.3,
      [[0, "#ffc46b"], [0.5, "#f4762a"], [1, "#c93a17"]]));
    ctx.strokeStyle = "rgba(255,240,200,0.75)";
    ctx.lineWidth = Math.max(1.2, s * 0.014);
    for (let row = 0; row < 4; row++) {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(cx + i * s * 0.075, cy - s * 0.08 + row * s * 0.085, s * 0.05, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    }
    // head, crest plumes, golden beak, talons tucked
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      feather(ctx, cx, cy - s * 0.42, s * 0.24, s * 0.045,
        -Math.PI / 2 + (t - 0.5) * 1.3, "#e86a28", "#ffd23e");
    }
    ell(ctx, cx, cy - s * 0.36, s * 0.115, s * 0.13,
      lin(ctx, cx, cy - s * 0.5, cx, cy - s * 0.24, [[0, "#ffd76e"], [1, "#f4762a"]]));
    fillPath(ctx, () => {
      ctx.moveTo(cx - s * 0.04, cy - s * 0.33);
      ctx.lineTo(cx + s * 0.13, cy - s * 0.29);
      ctx.lineTo(cx - s * 0.02, cy - s * 0.24);
      ctx.closePath();
    }, lin(ctx, cx, cy - s * 0.34, cx, cy - s * 0.23, [[0, "#ffe98a"], [1, "#d98f1d"]]));
    eye(ctx, cx + s * 0.035, cy - s * 0.39, s * 0.042, "#c93a17");
    ell(ctx, cx - s * 0.07, cy - s * 0.3, s * 0.035, s * 0.02, "rgba(255,150,140,0.75)");
    for (const dir of [-1, 1]) {
      strokePath(ctx, () => {
        ctx.moveTo(cx + dir * s * 0.07, cy + s * 0.26);
        ctx.quadraticCurveTo(cx + dir * s * 0.13, cy + s * 0.34, cx + dir * s * 0.1, cy + s * 0.4);
      }, "#d98f1d", s * 0.03);
    }
  },

  // Meteor Bloom: a blossom falling out of a dusk sky, trailing fire.
  meteor(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.58, cy = h * 0.56;
    // burning trails of the main bloom and two smaller companions
    const trail = (x, y, len, wid) => {
      strokePath(ctx, () => {
        ctx.moveTo(x - len, y - len * 0.72);
        ctx.quadraticCurveTo(x - len * 0.45, y - len * 0.4, x, y);
      }, lin(ctx, x - len, y - len * 0.72, x, y,
        [[0, "rgba(255,214,120,0)"], [0.6, "rgba(255,170,80,0.75)"], [1, "rgba(255,240,200,0.98)"]]), wid);
    };
    trail(cx, cy, s * 0.85, s * 0.13);
    trail(w * 0.3, h * 0.42, s * 0.5, s * 0.07);
    trail(w * 0.82, h * 0.3, s * 0.42, s * 0.06);
    const bloom = (x, y, r) => {
      for (let layer = 0; layer < 2; layer++) {
        const n = 8 - layer * 2;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + layer * 0.4;
          feather(ctx, x, y, r * (1 - layer * 0.3), r * 0.34, a,
            layer ? "#ffb7c9" : "#e86a8a", layer ? "#fff0f4" : "#ffb7c9");
        }
      }
      ell(ctx, x, y, r * 0.34, r * 0.34,
        rad(ctx, x, y, 1, r * 0.34, [[0, "#fff6d8"], [0.6, "#ffd23e"], [1, "#f4762a"]]));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ell(ctx, x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2, r * 0.055, r * 0.055, "#fff3c9");
      }
    };
    bloom(w * 0.3, h * 0.42, s * 0.16);
    bloom(w * 0.82, h * 0.3, s * 0.13);
    ell(ctx, cx, cy, s * 0.42, s * 0.42,
      rad(ctx, cx, cy, 4, s * 0.42, [[0, "rgba(255,240,200,0.9)"], [1, "rgba(255,240,200,0)"]]));
    bloom(cx, cy, s * 0.34);
    spark(ctx, cx - s * 0.34, cy - s * 0.3, s * 0.07, "#fff3c9");
    spark(ctx, cx + s * 0.36, cy + s * 0.24, s * 0.055, "#ffe9a8");
  },

  // Kindle: one great lantern close up, friends bokeh-lit behind.
  lantern(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.5, cy = h * 0.52;
    // out-of-focus companion lanterns
    ctx.save();
    ctx.globalAlpha = 0.55;
    drawLantern(ctx, w * 0.14, h * 0.34, s * 0.14, 0.6);
    drawLantern(ctx, w * 0.88, h * 0.26, s * 0.11, 0.6);
    drawLantern(ctx, w * 0.84, h * 0.72, s * 0.16, 0.5);
    drawLantern(ctx, w * 0.16, h * 0.78, s * 0.1, 0.5);
    ctx.restore();
    // blossom branch the lantern hangs from
    strokePath(ctx, () => {
      ctx.moveTo(-w * 0.05, h * 0.02);
      ctx.quadraticCurveTo(w * 0.34, h * 0.1, cx, h * 0.13);
    }, "#4a2c22", s * 0.045);
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const x = w * (0.04 + t * 0.42), y = h * (0.03 + t * 0.09) + Math.sin(i * 2.3) * s * 0.03;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ell(ctx, x + Math.cos(a) * s * 0.035, y + Math.sin(a) * s * 0.035, s * 0.034, s * 0.024, "#ffb7c9", a);
      }
      ell(ctx, x, y, s * 0.02, s * 0.02, "#ffd23e");
    }
    strokePath(ctx, () => { ctx.moveTo(cx, h * 0.13); ctx.lineTo(cx, cy - s * 0.42); },
      "#4a3520", s * 0.025);
    // the great lantern: paper gradient, ribs, caps, tassel, flame heart
    ell(ctx, cx, cy, s * 0.55, s * 0.55,
      rad(ctx, cx, cy, 4, s * 0.55, [[0, "rgba(255,226,150,0.85)"], [1, "rgba(255,226,150,0)"]]));
    ell(ctx, cx, cy, s * 0.34, s * 0.4,
      lin(ctx, cx - s * 0.34, cy - s * 0.4, cx + s * 0.34, cy + s * 0.4,
        [[0, "#fff3c9"], [0.45, "#ffb84d"], [0.8, "#f07f2e"], [1, "#d95a1e"]]));
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, s * 0.34, s * 0.4, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = "rgba(160,72,20,0.55)";
    ctx.lineWidth = Math.max(1.3, s * 0.016);
    for (const k of [-0.72, -0.42, -0.14, 0.14, 0.42, 0.72]) {
      ctx.beginPath();
      ctx.ellipse(cx + k * s * 0.34, cy, s * 0.34 * (1 - Math.abs(k)) + 2, s * 0.4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ell(ctx, cx - s * 0.13, cy - s * 0.16, s * 0.13, s * 0.2, "rgba(255,255,240,0.55)", -0.3);
    ctx.restore();
    // flame heart visible through the paper
    feather(ctx, cx, cy + s * 0.16, s * 0.3, s * 0.085, -Math.PI / 2, "#f4762a", "#fff6d8");
    feather(ctx, cx, cy + s * 0.14, s * 0.19, s * 0.05, -Math.PI / 2, "#ffd23e", "#ffffff");
    suitSigil(ctx, "star", cx, cy - s * 0.2, s * 0.075);
    // caps + tassel
    ctx.fillStyle = lin(ctx, cx, cy - s * 0.5, cx, cy - s * 0.36, [[0, "#8a5c2a"], [1, "#5d3d18"]]);
    roundRect(ctx, cx - s * 0.17, cy - s * 0.47, s * 0.34, s * 0.1, s * 0.03); ctx.fill();
    roundRect(ctx, cx - s * 0.15, cy + s * 0.37, s * 0.3, s * 0.09, s * 0.03); ctx.fill();
    strokePath(ctx, () => { ctx.moveTo(cx, cy + s * 0.46); ctx.lineTo(cx, cy + s * 0.54); },
      "#c93a17", s * 0.03);
    for (let i = -2; i <= 2; i++) {
      strokePath(ctx, () => {
        ctx.moveTo(cx, cy + s * 0.54);
        ctx.quadraticCurveTo(cx + i * s * 0.03, cy + s * 0.66, cx + i * s * 0.045, cy + s * 0.76);
      }, i % 2 ? "#e8452e" : "#ffb347", s * 0.018);
    }
  },

  // Mist Sprite: a chibi water spirit with droplet hair and bubble wings.
  sprite(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.5, cy = h * 0.5;
    // translucent bubble wings
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        feather(ctx, cx + dir * s * 0.14, cy - s * 0.06, s * (0.34 - i * 0.05), s * 0.09,
          (dir > 0 ? 0 : Math.PI) + dir * (-0.55 + i * 0.42),
          "rgba(165,242,238,0.55)", "rgba(255,255,255,0.85)");
      }
    }
    // wispy tail of mist
    fillPath(ctx, () => {
      ctx.moveTo(cx - s * 0.2, cy + s * 0.24);
      ctx.bezierCurveTo(cx - s * 0.22, cy + s * 0.48, cx - s * 0.06, cy + s * 0.52, cx - s * 0.1, cy + s * 0.66);
      ctx.quadraticCurveTo(cx + s * 0.02, cy + s * 0.54, cx + s * 0.06, cy + s * 0.68);
      ctx.quadraticCurveTo(cx + s * 0.16, cy + s * 0.52, cx + s * 0.2, cy + s * 0.26);
      ctx.quadraticCurveTo(cx, cy + s * 0.36, cx - s * 0.2, cy + s * 0.24);
    }, lin(ctx, cx, cy + s * 0.2, cx, cy + s * 0.68,
      [[0, "rgba(111,227,224,0.95)"], [1, "rgba(210,246,242,0.25)"]]));
    // round translucent body
    ell(ctx, cx, cy, s * 0.3, s * 0.34,
      rad(ctx, cx - s * 0.1, cy - s * 0.16, 4, s * 0.42,
        [[0, "#eafffb"], [0.45, "#8fe8e4"], [0.8, "#2bb3cf"], [1, "#12749c"]]));
    ell(ctx, cx, cy + s * 0.14, s * 0.19, s * 0.18, "rgba(255,255,255,0.5)");
    // little arms raised
    for (const dir of [-1, 1]) {
      strokePath(ctx, () => {
        ctx.moveTo(cx + dir * s * 0.24, cy + s * 0.08);
        ctx.quadraticCurveTo(cx + dir * s * 0.4, cy - s * 0.02, cx + dir * s * 0.44, cy - s * 0.18);
      }, "#6fe3e0", s * 0.085);
      ell(ctx, cx + dir * s * 0.44, cy - s * 0.2, s * 0.05, s * 0.05, "#a5f2ee");
    }
    // droplet hair: a crest of water drops
    feather(ctx, cx, cy - s * 0.3, s * 0.3, s * 0.1, -Math.PI / 2 + 0.25, "#1b8fb8", "#a5f2ee");
    feather(ctx, cx - s * 0.14, cy - s * 0.28, s * 0.22, s * 0.08, -Math.PI / 2 - 0.5, "#2bb3cf", "#c9f6f2");
    feather(ctx, cx + s * 0.14, cy - s * 0.28, s * 0.22, s * 0.08, -Math.PI / 2 + 0.85, "#2bb3cf", "#c9f6f2");
    ell(ctx, cx + s * 0.1, cy - s * 0.52, s * 0.035, s * 0.05, "#a5f2ee");
    // face
    eye(ctx, cx - s * 0.12, cy - s * 0.04, s * 0.075, "#12749c");
    eye(ctx, cx + s * 0.12, cy - s * 0.04, s * 0.075, "#12749c");
    ell(ctx, cx - s * 0.2, cy + s * 0.08, s * 0.055, s * 0.032, "rgba(255,150,170,0.8)");
    ell(ctx, cx + s * 0.2, cy + s * 0.08, s * 0.055, s * 0.032, "rgba(255,150,170,0.8)");
    ell(ctx, cx, cy + s * 0.1, s * 0.045, s * 0.055, "#0d4d6b");
    ell(ctx, cx, cy + s * 0.125, s * 0.032, s * 0.028, "#ff9db0");
    // star hairpin + gloss
    suitSigil(ctx, "star", cx - s * 0.22, cy - s * 0.24, s * 0.055);
    ell(ctx, cx - s * 0.16, cy - s * 0.2, s * 0.07, s * 0.12, "rgba(255,255,255,0.75)", -0.4);
  },

  // Tide Serpent: a ribbon dragon swimming through cloud and spray.
  serpent(ctx, w, h) {
    const s = Math.min(w, h);
    const bodyGrad = lin(ctx, 0, h * 0.1, 0, h,
      [[0, "#6fe3e0"], [0.45, "#1b8fb8"], [1, "#0d4d6b"]]);
    // S-curved body, thick stroke with a cream belly line over it
    const spine = () => {
      ctx.moveTo(w * 0.12, h * 0.88);
      ctx.bezierCurveTo(w * 0.52, h * 1.0, w * 0.34, h * 0.6, w * 0.56, h * 0.52);
      ctx.bezierCurveTo(w * 0.76, h * 0.45, w * 0.8, h * 0.3, w * 0.68, h * 0.2);
    };
    strokePath(ctx, spine, bodyGrad, s * 0.21);
    ctx.save();
    ctx.translate(s * 0.035, s * 0.045);
    strokePath(ctx, spine, "rgba(210,246,242,0.85)", s * 0.085);
    ctx.restore();
    // scale arcs + dorsal fin frill along the back
    ctx.strokeStyle = "rgba(234,255,251,0.65)";
    ctx.lineWidth = Math.max(1.2, s * 0.016);
    const scalePts = [[0.24, 0.88], [0.38, 0.84], [0.44, 0.7], [0.52, 0.56], [0.66, 0.48], [0.74, 0.36]];
    for (const [px, py] of scalePts) {
      ctx.beginPath();
      ctx.arc(w * px, h * py, s * 0.075, Math.PI * 0.9, Math.PI * 1.9);
      ctx.stroke();
    }
    const finPts = [[0.2, 0.8, -2.2], [0.36, 0.74, -2.5], [0.44, 0.58, -2.7], [0.6, 0.44, -2.9], [0.72, 0.3, -3.0]];
    for (const [px, py, a] of finPts) {
      feather(ctx, w * px, h * py, s * 0.17, s * 0.06, a, "rgba(111,227,224,0.75)", "rgba(255,183,201,0.9)");
    }
    // tail fin fan
    for (let i = 0; i < 3; i++) {
      feather(ctx, w * 0.13, h * 0.87, s * 0.24, s * 0.075, Math.PI + 0.55 - i * 0.5,
        "#1b8fb8", "#a5f2ee");
    }
    // head: snout, horns, mane, whiskers, one bright eye
    const hx = w * 0.68, hy = h * 0.19;
    for (let i = 0; i < 4; i++) {
      feather(ctx, hx - s * 0.06, hy - s * 0.04, s * 0.24, s * 0.07,
        Math.PI + 0.7 - i * 0.42, "#2bb3cf", "#a5f2ee");
    }
    ell(ctx, hx, hy, s * 0.15, s * 0.125,
      lin(ctx, hx, hy - s * 0.13, hx, hy + s * 0.13, [[0, "#8fe8e4"], [0.55, "#2bb3cf"], [1, "#12749c"]]));
    fillPath(ctx, () => { // snout
      ctx.moveTo(hx + s * 0.05, hy - s * 0.05);
      ctx.quadraticCurveTo(hx + s * 0.24, hy - s * 0.03, hx + s * 0.25, hy + s * 0.04);
      ctx.quadraticCurveTo(hx + s * 0.16, hy + s * 0.1, hx + s * 0.05, hy + s * 0.08);
      ctx.closePath();
    }, "#6fe3e0");
    ell(ctx, hx + s * 0.21, hy + s * 0.01, s * 0.02, s * 0.02, "#0d4d6b");
    strokePath(ctx, () => { // smile + whiskers
      ctx.moveTo(hx + s * 0.1, hy + s * 0.07);
      ctx.quadraticCurveTo(hx + s * 0.19, hy + s * 0.09, hx + s * 0.24, hy + s * 0.05);
    }, "#0d4d6b", Math.max(1.3, s * 0.016));
    strokePath(ctx, () => {
      ctx.moveTo(hx + s * 0.2, hy + s * 0.03);
      ctx.bezierCurveTo(hx + s * 0.36, hy - s * 0.06, hx + s * 0.4, hy + s * 0.08, hx + s * 0.34, hy + s * 0.18);
      ctx.moveTo(hx + s * 0.18, hy + s * 0.07);
      ctx.bezierCurveTo(hx + s * 0.32, hy + s * 0.12, hx + s * 0.34, hy + s * 0.22, hx + s * 0.28, hy + s * 0.3);
    }, "rgba(234,255,251,0.95)", Math.max(1.4, s * 0.02));
    for (const dir of [-1, 1]) { // coral horns
      strokePath(ctx, () => {
        ctx.moveTo(hx + dir * s * 0.05, hy - s * 0.11);
        ctx.quadraticCurveTo(hx + dir * s * 0.1, hy - s * 0.26, hx + dir * s * 0.04, hy - s * 0.34);
        ctx.moveTo(hx + dir * s * 0.08, hy - s * 0.2);
        ctx.lineTo(hx + dir * s * 0.16, hy - s * 0.27);
      }, "#ff9db0", s * 0.035);
    }
    eye(ctx, hx + s * 0.045, hy - s * 0.035, s * 0.055, "#0d6b8c");
    ell(ctx, hx - s * 0.04, hy + s * 0.06, s * 0.045, s * 0.026, "rgba(255,150,170,0.75)");
    // pearl held in a foreclaw
    ell(ctx, w * 0.58, h * 0.66, s * 0.075, s * 0.075,
      rad(ctx, w * 0.58 - s * 0.02, h * 0.66 - s * 0.02, 1, s * 0.08,
        [[0, "#ffffff"], [0.6, "#ffd9ec"], [1, "#e8a8c8"]]));
    spark(ctx, w * 0.58, h * 0.66, s * 0.11, "rgba(255,255,255,0.85)");
  },

  // Coral Guardian: a reef turtle with a garden growing on its shell.
  turtle(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.44, cy = h * 0.6;
    // light rays through the water
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 3; i++) {
      fillPath(ctx, () => {
        ctx.moveTo(w * (0.14 + i * 0.3), 0);
        ctx.lineTo(w * (0.3 + i * 0.3), 0);
        ctx.lineTo(w * (0.12 + i * 0.3), h);
        ctx.lineTo(w * (-0.02 + i * 0.3), h);
        ctx.closePath();
      }, "#ffffff");
    }
    ctx.restore();
    contactShadow(ctx, cx, h * 0.95, s * 0.46, s * 0.06);
    // flippers behind the shell
    ell(ctx, cx - s * 0.34, cy + s * 0.24, s * 0.16, s * 0.07, "#1b8fb8", 0.5);
    ell(ctx, cx + s * 0.3, cy + s * 0.28, s * 0.17, s * 0.075, "#12749c", -0.4);
    // domed shell with patterned plates
    fillPath(ctx, () => {
      ctx.arc(cx, cy + s * 0.18, s * 0.42, Math.PI, 0);
      ctx.quadraticCurveTo(cx + s * 0.44, cy + s * 0.34, cx, cy + s * 0.36);
      ctx.quadraticCurveTo(cx - s * 0.44, cy + s * 0.34, cx - s * 0.42, cy + s * 0.18);
    }, lin(ctx, cx - s * 0.42, cy - s * 0.26, cx + s * 0.42, cy + s * 0.36,
      [[0, "#6fe3c8"], [0.45, "#1fa88c"], [0.8, "#12749c"], [1, "#0d4d6b"]]));
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.18, s * 0.42, Math.PI, 0);
    ctx.quadraticCurveTo(cx + s * 0.44, cy + s * 0.34, cx, cy + s * 0.36);
    ctx.quadraticCurveTo(cx - s * 0.44, cy + s * 0.34, cx - s * 0.42, cy + s * 0.18);
    ctx.clip();
    // hex-ish plate pattern
    ctx.strokeStyle = "rgba(8,60,70,0.55)";
    ctx.lineWidth = Math.max(1.4, s * 0.018);
    for (let row = 0; row < 3; row++) {
      for (let i = -2; i <= 2; i++) {
        const px = cx + i * s * 0.19 + (row % 2) * s * 0.09;
        const py = cy - s * 0.14 + row * s * 0.17;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + 0.5;
          const vx = px + Math.cos(a) * s * 0.1, vy = py + Math.sin(a) * s * 0.085;
          if (k === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.stroke();
        if ((i + row) % 2 === 0) ell(ctx, px, py, s * 0.045, s * 0.04, "rgba(255,233,138,0.5)");
      }
    }
    ell(ctx, cx - s * 0.18, cy - s * 0.16, s * 0.2, s * 0.09, "rgba(255,255,255,0.4)", -0.35);
    ctx.restore();
    // rim of the shell
    strokePath(ctx, () => ctx.arc(cx, cy + s * 0.18, s * 0.42, Math.PI * 1.04, Math.PI * 1.7),
      "rgba(234,255,251,0.9)", Math.max(1.8, s * 0.024));
    ell(ctx, cx, cy + s * 0.33, s * 0.4, s * 0.07, "#ffe9c9");
    // head with a gentle face
    const hx = cx + s * 0.5, hy = cy - s * 0.02;
    ell(ctx, hx, hy, s * 0.15, s * 0.13,
      lin(ctx, hx, hy - s * 0.13, hx, hy + s * 0.13, [[0, "#a5e8d8"], [1, "#2bb3a0"]]));
    eye(ctx, hx + s * 0.045, hy - s * 0.03, s * 0.05, "#0d6b5c");
    strokePath(ctx, () => ctx.arc(hx + s * 0.07, hy + s * 0.03, s * 0.05, 0.2, Math.PI * 0.75),
      "#0d5c4e", Math.max(1.3, s * 0.016));
    ell(ctx, hx - s * 0.02, hy + s * 0.05, s * 0.04, s * 0.024, "rgba(255,150,170,0.8)");
    feather(ctx, hx - s * 0.05, hy - s * 0.11, s * 0.14, s * 0.045, -Math.PI / 2 - 0.4, "#ff9db0", "#ffd9e4");
    // coral garden on the shell: branches, anemone, starfish, shells
    const coral = (x, y, len, colour) => {
      strokePath(ctx, () => {
        ctx.moveTo(x, y); ctx.lineTo(x - len * 0.15, y - len);
        ctx.moveTo(x - len * 0.08, y - len * 0.55); ctx.lineTo(x - len * 0.45, y - len * 0.85);
        ctx.moveTo(x - len * 0.11, y - len * 0.75); ctx.lineTo(x + len * 0.28, y - len * 1.05);
      }, colour, s * 0.045);
      ell(ctx, x - len * 0.15, y - len, s * 0.03, s * 0.03, "#fff0f4");
      ell(ctx, x - len * 0.45, y - len * 0.85, s * 0.026, s * 0.026, "#fff0f4");
      ell(ctx, x + len * 0.28, y - len * 1.05, s * 0.026, s * 0.026, "#fff0f4");
    };
    coral(cx - s * 0.2, cy - s * 0.2, s * 0.3, "#ff8fab");
    coral(cx + s * 0.14, cy - s * 0.24, s * 0.24, "#ffb347");
    for (let i = 0; i < 7; i++) { // anemone tentacles
      const a = -Math.PI / 2 + (i - 3) * 0.32;
      strokePath(ctx, () => {
        ctx.moveTo(cx - s * 0.02, cy - s * 0.26);
        ctx.quadraticCurveTo(cx - s * 0.02 + Math.cos(a) * s * 0.09, cy - s * 0.26 + Math.sin(a) * s * 0.09,
          cx - s * 0.02 + Math.cos(a) * s * 0.13, cy - s * 0.26 + Math.sin(a) * s * 0.13);
      }, "#c89bf0", s * 0.026);
    }
    suitSigil(ctx, "star", cx + s * 0.28, cy - s * 0.12, s * 0.07);
    // seaweed foreground
    for (let i = 0; i < 5; i++) {
      const x = w * (0.06 + i * 0.22);
      strokePath(ctx, () => {
        ctx.moveTo(x, h);
        ctx.bezierCurveTo(x + s * 0.06, h * 0.88, x - s * 0.06, h * 0.8, x + s * 0.03, h * 0.7);
      }, "rgba(31,168,140,0.85)", s * 0.04);
    }
  },

  // Leviathan Pup: a baby sky-whale with an island sprouting on its back.
  whale(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.52, cy = h * 0.52;
    // tail fluke behind
    fillPath(ctx, () => {
      ctx.moveTo(cx - s * 0.42, cy - s * 0.04);
      ctx.bezierCurveTo(cx - s * 0.62, cy - s * 0.34, cx - s * 0.52, cy - s * 0.42, cx - s * 0.4, cy - s * 0.3);
      ctx.quadraticCurveTo(cx - s * 0.34, cy - s * 0.16, cx - s * 0.3, cy - s * 0.1);
      ctx.quadraticCurveTo(cx - s * 0.44, cy + s * 0.02, cx - s * 0.52, cy + s * 0.16);
      ctx.bezierCurveTo(cx - s * 0.62, cy + s * 0.2, cx - s * 0.52, cy + s * 0.02, cx - s * 0.42, cy - s * 0.04);
    }, lin(ctx, cx - s * 0.6, cy - s * 0.4, cx - s * 0.3, cy + s * 0.15, [[0, "#2bb3cf"], [1, "#12749c"]]));
    // body
    fillPath(ctx, () => {
      ctx.moveTo(cx - s * 0.46, cy - s * 0.06);
      ctx.bezierCurveTo(cx - s * 0.3, cy - s * 0.34, cx + s * 0.18, cy - s * 0.4, cx + s * 0.4, cy - s * 0.22);
      ctx.bezierCurveTo(cx + s * 0.56, cy - s * 0.08, cx + s * 0.54, cy + s * 0.16, cx + s * 0.36, cy + s * 0.28);
      ctx.bezierCurveTo(cx + s * 0.08, cy + s * 0.42, cx - s * 0.34, cy + s * 0.3, cx - s * 0.46, cy - s * 0.06);
    }, lin(ctx, cx, cy - s * 0.42, cx, cy + s * 0.42,
      [[0, "#8fe8f4"], [0.4, "#2bb3cf"], [0.8, "#12749c"], [1, "#0d4d6b"]]));
    // cream belly with pleats
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.46, cy - s * 0.06);
    ctx.bezierCurveTo(cx - s * 0.3, cy - s * 0.34, cx + s * 0.18, cy - s * 0.4, cx + s * 0.4, cy - s * 0.22);
    ctx.bezierCurveTo(cx + s * 0.56, cy - s * 0.08, cx + s * 0.54, cy + s * 0.16, cx + s * 0.36, cy + s * 0.28);
    ctx.bezierCurveTo(cx + s * 0.08, cy + s * 0.42, cx - s * 0.34, cy + s * 0.3, cx - s * 0.46, cy - s * 0.06);
    ctx.clip();
    ell(ctx, cx + s * 0.12, cy + s * 0.34, s * 0.44, s * 0.24, "#eaf7f2");
    ctx.strokeStyle = "rgba(120,180,190,0.7)";
    ctx.lineWidth = Math.max(1.2, s * 0.014);
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(cx + s * (0.02 + i * 0.1), cy + s * 0.3, s * 0.16, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    ell(ctx, cx - s * 0.08, cy - s * 0.26, s * 0.3, s * 0.1, "rgba(255,255,255,0.45)", -0.15);
    // pale spots along the back
    const rnd = mulberry(99);
    for (let i = 0; i < 9; i++) {
      ell(ctx, cx - s * 0.34 + rnd() * s * 0.6, cy - s * 0.3 + rnd() * s * 0.2,
        s * (0.02 + rnd() * 0.025), s * 0.02, "rgba(234,255,251,0.75)");
    }
    ctx.restore();
    // pectoral fin
    feather(ctx, cx + s * 0.08, cy + s * 0.26, s * 0.3, s * 0.085, Math.PI * 0.72, "#12749c", "#6fe3e0");
    // face: big eye, smile, blush, tiny tooth
    eye(ctx, cx + s * 0.34, cy - s * 0.06, s * 0.06, "#0d4d6b");
    strokePath(ctx, () => ctx.arc(cx + s * 0.4, cy + s * 0.06, s * 0.09, 0.1, Math.PI * 0.7),
      "#0d4d6b", Math.max(1.5, s * 0.018));
    fillPath(ctx, () => {
      ctx.moveTo(cx + s * 0.44, cy + s * 0.13);
      ctx.lineTo(cx + s * 0.48, cy + s * 0.13);
      ctx.lineTo(cx + s * 0.46, cy + s * 0.19);
      ctx.closePath();
    }, "#ffffff");
    ell(ctx, cx + s * 0.26, cy + s * 0.06, s * 0.05, s * 0.03, "rgba(255,150,170,0.8)");
    // island sprouting on its back: grass, tree, lantern
    ell(ctx, cx - s * 0.12, cy - s * 0.36, s * 0.24, s * 0.07, "#63c96b");
    ell(ctx, cx - s * 0.16, cy - s * 0.4, s * 0.16, s * 0.05, "#a8e063");
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.2, cy - s * 0.38);
      ctx.quadraticCurveTo(cx - s * 0.18, cy - s * 0.52, cx - s * 0.12, cy - s * 0.58);
    }, "#5d4630", s * 0.035);
    ell(ctx, cx - s * 0.1, cy - s * 0.64, s * 0.14, s * 0.11,
      rad(ctx, cx - s * 0.14, cy - s * 0.68, 2, s * 0.16, [[0, "#ffb7c9"], [0.6, "#ff8fab"], [1, "#e86a8a"]]));
    ell(ctx, cx - s * 0.2, cy - s * 0.58, s * 0.09, s * 0.07, "#ffb7c9");
    drawLantern(ctx, cx + s * 0.06, cy - s * 0.46, s * 0.075);
    // waterspout arcs from the blowhole
    ctx.strokeStyle = "rgba(234,255,251,0.95)";
    ctx.lineCap = "round";
    for (const dir of [-1, 0, 1]) {
      ctx.lineWidth = s * (dir === 0 ? 0.035 : 0.026);
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.24, cy - s * 0.34);
      ctx.quadraticCurveTo(cx + s * (0.24 + dir * 0.16), cy - s * 0.62,
        cx + s * (0.24 + dir * 0.3), cy - s * 0.44);
      ctx.stroke();
      ell(ctx, cx + s * (0.24 + dir * 0.3), cy - s * 0.42, s * 0.028, s * 0.04, "#a5f2ee");
    }
  },

  // Healing Rain: plum blossom, warm rain, a sprout drinking it in.
  rain(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.5;
    // faint rainbow behind the shower
    ctx.save();
    ctx.globalAlpha = 0.4;
    const bands = ["#ff9d9d", "#ffd76e", "#a8e063", "#6fe3e0"];
    bands.forEach((c, i) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = s * 0.045;
      ctx.beginPath();
      ctx.arc(cx, h * 0.98, s * (0.72 - i * 0.05), Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    });
    ctx.restore();
    // plum branch across the top with blossom clusters
    strokePath(ctx, () => {
      ctx.moveTo(-w * 0.04, h * 0.1);
      ctx.bezierCurveTo(w * 0.3, h * 0.2, w * 0.62, h * 0.04, w * 1.04, h * 0.14);
    }, "#4a2c22", s * 0.05);
    strokePath(ctx, () => {
      ctx.moveTo(w * 0.34, h * 0.13);
      ctx.quadraticCurveTo(w * 0.42, h * 0.26, w * 0.4, h * 0.36);
      ctx.moveTo(w * 0.72, h * 0.08);
      ctx.quadraticCurveTo(w * 0.8, h * 0.2, w * 0.78, h * 0.3);
    }, "#4a2c22", s * 0.028);
    const rnd = mulberry(1234);
    for (let i = 0; i < 16; i++) {
      const x = rnd() * w, y = h * (0.02 + rnd() * 0.3);
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ell(ctx, x + Math.cos(a) * s * 0.032, y + Math.sin(a) * s * 0.032, s * 0.032, s * 0.022, "#ffb7c9", a);
      }
      ell(ctx, x, y, s * 0.018, s * 0.018, "#ffd23e");
    }
    // rain: two layers of slanted streaks + glowing drops
    for (const [n, alpha, len] of [[26, 0.5, 0.09], [18, 0.9, 0.13]]) {
      ctx.strokeStyle = `rgba(220,250,255,${alpha})`;
      ctx.lineWidth = Math.max(1.3, s * 0.016);
      ctx.lineCap = "round";
      const r2 = mulberry(n * 17);
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = r2() * w, y = h * 0.18 + r2() * h * 0.62;
        ctx.moveTo(x, y);
        ctx.lineTo(x - s * len * 0.3, y + s * len);
      }
      ctx.stroke();
    }
    // puddle with ripples at the foot
    ell(ctx, cx, h * 0.93, w * 0.36, h * 0.075,
      lin(ctx, cx, h * 0.86, cx, h, [[0, "#a5f2ee"], [1, "#2bb3cf"]]));
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = Math.max(1.3, s * 0.015);
    for (const [rx, ry, rr] of [[0.34, 0.93, 0.09], [0.62, 0.95, 0.12], [0.5, 0.9, 0.06]]) {
      ctx.beginPath();
      ctx.ellipse(w * rx, h * ry, s * rr, s * rr * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // the sprout at the centre, leaves lifted to the rain
    strokePath(ctx, () => {
      ctx.moveTo(cx, h * 0.94);
      ctx.quadraticCurveTo(cx - s * 0.02, h * 0.74, cx, h * 0.62);
    }, "#2f8f4e", s * 0.04);
    feather(ctx, cx, h * 0.66, s * 0.3, s * 0.1, -2.5, "#2f8f4e", "#a8e063");
    feather(ctx, cx, h * 0.66, s * 0.3, s * 0.1, -0.65, "#2f8f4e", "#a8e063");
    feather(ctx, cx, h * 0.6, s * 0.2, s * 0.07, -Math.PI / 2, "#57a047", "#cde86a");
    ell(ctx, cx, h * 0.6, s * 0.2, s * 0.2,
      rad(ctx, cx, h * 0.6, 2, s * 0.2, [[0, "rgba(255,246,200,0.8)"], [1, "rgba(255,246,200,0)"]]));
    suitSigil(ctx, "tide", cx, h * 0.44, s * 0.085);
    spark(ctx, cx - s * 0.3, h * 0.52, s * 0.05, "#eafffb");
    spark(ctx, cx + s * 0.32, h * 0.58, s * 0.04, "#eafffb");
  },

  // Frostbind: a great ice crystal chaining a frozen wave in place.
  frost(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.5, cy = h * 0.48;
    // aurora ribbons
    for (let i = 0; i < 2; i++) {
      strokePath(ctx, () => {
        ctx.moveTo(-w * 0.05, h * (0.16 + i * 0.12));
        ctx.bezierCurveTo(w * 0.3, h * (0.02 + i * 0.12), w * 0.66, h * (0.3 + i * 0.1), w * 1.05, h * (0.1 + i * 0.12));
      }, i ? "rgba(140,240,210,0.4)" : "rgba(111,227,224,0.5)", s * 0.09);
    }
    // frozen wave curling behind the crystal
    fillPath(ctx, () => {
      ctx.moveTo(-w * 0.05, h);
      ctx.bezierCurveTo(w * 0.1, h * 0.55, w * 0.3, h * 0.42, w * 0.44, h * 0.52);
      ctx.bezierCurveTo(w * 0.34, h * 0.6, w * 0.36, h * 0.72, w * 0.48, h * 0.74);
      ctx.bezierCurveTo(w * 0.7, h * 0.66, w * 0.92, h * 0.78, w * 1.05, h * 0.72);
      ctx.lineTo(w * 1.05, h);
      ctx.closePath();
    }, lin(ctx, 0, h * 0.4, 0, h, [[0, "rgba(165,242,238,0.9)"], [0.6, "rgba(43,179,207,0.9)"], [1, "rgba(18,116,156,0.95)"]]));
    strokePath(ctx, () => {
      ctx.moveTo(w * 0.08, h * 0.66);
      ctx.bezierCurveTo(w * 0.22, h * 0.52, w * 0.36, h * 0.5, w * 0.44, h * 0.56);
    }, "rgba(255,255,255,0.9)", s * 0.03);
    // ice chains sweeping in from both sides
    const chain = (x0, y0, x1, y1, sag) => {
      const n = 7;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        const x = x0 + (x1 - x0) * t;
        const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(y1 - y0, x1 - x0) + (i % 2 ? 0.5 : -0.1));
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.055, s * 0.034, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(210,246,252,0.95)";
        ctx.lineWidth = s * 0.026;
        ctx.stroke();
        ctx.restore();
      }
    };
    chain(-w * 0.02, h * 0.3, cx - s * 0.2, cy - s * 0.06, s * 0.1);
    chain(w * 1.02, h * 0.34, cx + s * 0.2, cy + s * 0.02, s * 0.12);
    chain(w * 0.06, h * 0.92, cx - s * 0.14, cy + s * 0.24, -s * 0.06);
    // the great snowflake crystal, layered arms with branchlets
    ell(ctx, cx, cy, s * 0.44, s * 0.44,
      rad(ctx, cx, cy, 4, s * 0.44, [[0, "rgba(234,255,251,0.95)"], [0.55, "rgba(165,242,238,0.45)"], [1, "rgba(165,242,238,0)"]]));
    const flake = (x, y, r, rot) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const dx = Math.cos(a), dy = Math.sin(a);
        strokePath(ctx, () => { ctx.moveTo(0, 0); ctx.lineTo(dx * r, dy * r); },
          lin(ctx, 0, 0, dx * r, dy * r, [[0, "#ffffff"], [1, "#8fe3f0"]]), r * 0.14);
        for (const t of [0.45, 0.72]) {
          for (const sd of [-0.75, 0.75]) {
            strokePath(ctx, () => {
              ctx.moveTo(dx * r * t, dy * r * t);
              ctx.lineTo(dx * r * t + Math.cos(a + sd) * r * 0.3,
                dy * r * t + Math.sin(a + sd) * r * 0.3);
            }, "#d2f6f8", r * 0.09);
          }
        }
        feather(ctx, dx * r * 0.82, dy * r * 0.82, r * 0.3, r * 0.09, a, "#a5f2ee", "#ffffff");
      }
      ell(ctx, 0, 0, r * 0.2, r * 0.2,
        rad(ctx, 0, 0, 1, r * 0.2, [[0, "#ffffff"], [1, "#6fe3e0"]]));
      ctx.restore();
    };
    flake(cx, cy, s * 0.34, 0.26);
    flake(w * 0.16, h * 0.24, s * 0.11, 0.7);
    flake(w * 0.86, h * 0.2, s * 0.09, 0.1);
    flake(w * 0.84, h * 0.78, s * 0.12, 0.5);
    // icicle shards along the foot
    const rnd = mulberry(777);
    for (let i = 0; i < 9; i++) {
      const x = (i / 8) * w + (rnd() - 0.5) * s * 0.06;
      const len = s * (0.14 + rnd() * 0.2);
      fillPath(ctx, () => {
        ctx.moveTo(x - s * 0.045, h);
        ctx.lineTo(x, h - len);
        ctx.lineTo(x + s * 0.045, h);
        ctx.closePath();
      }, lin(ctx, x, h - len, x, h, [[0, "#eafffb"], [1, "#6fc3dd"]]));
    }
  },

  // Breeze Sparrow: a plump songbird on a blossom branch, mid-chirp.
  sparrow(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.5, cy = h * 0.52;
    // blossom branch it perches on
    strokePath(ctx, () => {
      ctx.moveTo(-w * 0.05, h * 0.92);
      ctx.quadraticCurveTo(w * 0.45, h * 0.8, w * 1.05, h * 0.88);
    }, "#5d4630", s * 0.055);
    strokePath(ctx, () => {
      ctx.moveTo(w * 0.78, h * 0.85);
      ctx.quadraticCurveTo(w * 0.88, h * 0.68, w * 0.96, h * 0.6);
    }, "#5d4630", s * 0.032);
    const blossom = (x, y, r) => {
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ell(ctx, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.58, r * 0.4, "#ffb7c9", a);
      }
      ell(ctx, x, y, r * 0.34, r * 0.34, "#ffd23e");
    };
    blossom(w * 0.12, h * 0.82, s * 0.07);
    blossom(w * 0.94, h * 0.56, s * 0.08);
    blossom(w * 0.84, h * 0.72, s * 0.055);
    feather(ctx, w * 0.2, h * 0.88, s * 0.18, s * 0.06, -0.5, "#3da35d", "#b8e986");
    feather(ctx, w * 0.9, h * 0.84, s * 0.16, s * 0.055, -2.6, "#3da35d", "#b8e986");
    // tail feathers fanned behind
    for (let i = 0; i < 3; i++) {
      feather(ctx, cx - s * 0.2, cy + s * 0.16, s * 0.42, s * 0.075,
        Math.PI * 0.78 + (i - 1) * 0.24, "#1d5c33", "#63c96b");
    }
    // plump body, cream belly
    ell(ctx, cx, cy, s * 0.32, s * 0.3,
      lin(ctx, cx - s * 0.3, cy - s * 0.3, cx + s * 0.3, cy + s * 0.3,
        [[0, "#b8e986"], [0.45, "#63c96b"], [1, "#2f8f4e"]]));
    ell(ctx, cx + s * 0.1, cy + s * 0.13, s * 0.21, s * 0.19,
      lin(ctx, cx, cy, cx, cy + s * 0.32, [[0, "#fffbe8"], [1, "#f2e3b3"]]));
    // layered wing
    const rows = [["#1d5c33", "#3da35d"], ["#2f8f4e", "#63c96b"], ["#57b86b", "#b8e986"]];
    rows.forEach(([a, b], row) => {
      for (let i = 0; i < 4; i++) {
        feather(ctx, cx - s * 0.02 - row * s * 0.02, cy - s * 0.08 + row * s * 0.06,
          s * (0.4 - row * 0.07), s * 0.085, Math.PI * 0.72 + i * 0.17, a, b);
      }
    });
    // head with leaf crest, big eye, open singing beak
    ell(ctx, cx + s * 0.24, cy - s * 0.26, s * 0.2, s * 0.19,
      lin(ctx, cx + s * 0.1, cy - s * 0.45, cx + s * 0.4, cy - s * 0.08,
        [[0, "#cde86a"], [0.55, "#7fd06a"], [1, "#3da35d"]]));
    feather(ctx, cx + s * 0.18, cy - s * 0.42, s * 0.22, s * 0.06, -Math.PI / 2 - 0.45, "#3da35d", "#cde86a");
    feather(ctx, cx + s * 0.26, cy - s * 0.44, s * 0.19, s * 0.055, -Math.PI / 2 + 0.15, "#57b86b", "#eef7cf");
    ell(ctx, cx + s * 0.3, cy - s * 0.14, s * 0.11, s * 0.09, "#fffbe8");
    fillPath(ctx, () => { // upper beak
      ctx.moveTo(cx + s * 0.4, cy - s * 0.3);
      ctx.lineTo(cx + s * 0.58, cy - s * 0.24);
      ctx.lineTo(cx + s * 0.4, cy - s * 0.19);
      ctx.closePath();
    }, lin(ctx, cx, cy - s * 0.3, cx, cy - s * 0.18, [[0, "#ffb347"], [1, "#e8762a"]]));
    fillPath(ctx, () => { // lower beak, dropped open
      ctx.moveTo(cx + s * 0.4, cy - s * 0.17);
      ctx.lineTo(cx + s * 0.54, cy - s * 0.1);
      ctx.lineTo(cx + s * 0.38, cy - s * 0.09);
      ctx.closePath();
    }, "#f49a4e");
    eye(ctx, cx + s * 0.3, cy - s * 0.3, s * 0.062, "#1d5c33");
    ell(ctx, cx + s * 0.2, cy - s * 0.16, s * 0.05, s * 0.03, "rgba(255,150,160,0.75)");
    // song notes drifting from the beak
    ctx.fillStyle = "rgba(29,92,51,0.85)";
    for (const [nx, ny, nr] of [[0.68, -0.42, 0.035], [0.8, -0.3, 0.028]]) {
      ell(ctx, cx + s * nx, cy + s * ny, s * nr, s * nr * 0.78, "rgba(29,92,51,0.85)", -0.3);
      strokePath(ctx, () => {
        ctx.moveTo(cx + s * (nx + nr * 0.85), cy + s * ny);
        ctx.lineTo(cx + s * (nx + nr * 0.85), cy + s * (ny - 0.13));
        ctx.quadraticCurveTo(cx + s * (nx + nr * 0.85 + 0.06), cy + s * (ny - 0.1),
          cx + s * (nx + nr * 0.85 + 0.05), cy + s * (ny - 0.04));
      }, "rgba(29,92,51,0.85)", Math.max(1.4, s * 0.018));
    }
    // feet gripping the branch
    for (const dir of [-1, 1]) {
      strokePath(ctx, () => {
        ctx.moveTo(cx + dir * s * 0.1, cy + s * 0.28);
        ctx.lineTo(cx + dir * s * 0.1, h * 0.84 - cy + cy - s * 0.02);
        ctx.moveTo(cx + dir * s * 0.1, h * 0.845);
        ctx.lineTo(cx + dir * s * 0.1 - s * 0.05, h * 0.865);
        ctx.moveTo(cx + dir * s * 0.1, h * 0.845);
        ctx.lineTo(cx + dir * s * 0.1 + s * 0.055, h * 0.86);
      }, "#e8762a", s * 0.028);
    }
  },

  // Wind Archer: a sky-ranger drawing a bow of living wind.
  archer(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.44, cy = h * 0.52;
    contactShadow(ctx, cx, h * 0.96, s * 0.34, s * 0.06);
    // cape streaming behind her
    fillPath(ctx, () => {
      ctx.moveTo(cx - s * 0.08, cy - s * 0.3);
      ctx.bezierCurveTo(cx - s * 0.42, cy - s * 0.26, cx - s * 0.46, cy + s * 0.18, cx - s * 0.36, cy + s * 0.44);
      ctx.bezierCurveTo(cx - s * 0.3, cy + s * 0.3, cx - s * 0.24, cy + s * 0.34, cx - s * 0.18, cy + s * 0.48);
      ctx.quadraticCurveTo(cx - s * 0.1, cy + s * 0.1, cx - s * 0.02, cy - s * 0.24);
      ctx.closePath();
    }, lin(ctx, cx - s * 0.55, cy - s * 0.3, cx, cy + s * 0.45,
      [[0, "#2f8f6b"], [0.6, "#1d6b4e"], [1, "#123d33"]]));
    // long mint hair flowing with the cape
    for (let i = 0; i < 4; i++) {
      feather(ctx, cx - s * 0.06, cy - s * (0.5 - i * 0.04), s * (0.52 - i * 0.05), s * 0.075,
        Math.PI * 0.62 + i * 0.13, "#2f9e6b", "#b8f0c8");
    }
    // dress: bodice, layered leaf skirt, belt
    const skirtRows = [["#1d5c33", "#3da35d"], ["#2f8f4e", "#63c96b"], ["#57b86b", "#b8e986"]];
    skirtRows.forEach(([a, b], row) => {
      for (let i = 0; i < 6; i++) {
        const t = i / 5;
        feather(ctx, cx, cy + s * (0.1 + row * 0.045), s * (0.4 - row * 0.06), s * 0.095,
          Math.PI / 2 + (t - 0.5) * (1.7 - row * 0.2), a, b);
      }
    });
    fillPath(ctx, () => {
      ctx.moveTo(cx - s * 0.125, cy - s * 0.26);
      ctx.quadraticCurveTo(cx, cy - s * 0.32, cx + s * 0.125, cy - s * 0.26);
      ctx.quadraticCurveTo(cx + s * 0.1, cy + s * 0.08, cx, cy + s * 0.14);
      ctx.quadraticCurveTo(cx - s * 0.1, cy + s * 0.08, cx - s * 0.125, cy - s * 0.26);
    }, lin(ctx, cx, cy - s * 0.32, cx, cy + s * 0.14, [[0, "#eef7cf"], [0.55, "#b8e986"], [1, "#63c96b"]]));
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.11, cy + s * 0.06);
      ctx.quadraticCurveTo(cx, cy + s * 0.12, cx + s * 0.11, cy + s * 0.06);
    }, "#8a5c2a", s * 0.045);
    suitSigil(ctx, "gale", cx, cy - s * 0.1, s * 0.055);
    // bow arm extended, draw arm pulled to her cheek
    strokePath(ctx, () => {
      ctx.moveTo(cx + s * 0.1, cy - s * 0.22);
      ctx.quadraticCurveTo(cx + s * 0.3, cy - s * 0.24, cx + s * 0.42, cy - s * 0.2);
    }, "#ffe3c2", s * 0.07);
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.1, cy - s * 0.22);
      ctx.quadraticCurveTo(cx - s * 0.24, cy - s * 0.34, cx - s * 0.06, cy - s * 0.4);
    }, "#ffe3c2", s * 0.07);
    feather(ctx, cx + s * 0.12, cy - s * 0.24, s * 0.17, s * 0.06, -0.25, "#63c96b", "#cde86a");
    // the great bow: curved limbs, string, glowing arrow
    const bx = cx + s * 0.44, by = cy - s * 0.2, br = s * 0.42;
    strokePath(ctx, () => ctx.arc(bx - br * 0.55, by, br, -1.18, 1.18),
      lin(ctx, bx, by - br, bx, by + br, [[0, "#8a5c2a"], [0.5, "#c98a3e"], [1, "#8a5c2a"]]), s * 0.045);
    const tipTop = [bx - br * 0.55 + Math.cos(-1.18) * br, by + Math.sin(-1.18) * br];
    const tipBot = [bx - br * 0.55 + Math.cos(1.18) * br, by + Math.sin(1.18) * br];
    feather(ctx, tipTop[0], tipTop[1], s * 0.13, s * 0.04, -1.9, "#63c96b", "#cde86a");
    feather(ctx, tipBot[0], tipBot[1], s * 0.13, s * 0.04, 1.9, "#63c96b", "#cde86a");
    strokePath(ctx, () => {
      ctx.moveTo(tipTop[0], tipTop[1]);
      ctx.lineTo(cx - s * 0.05, cy - s * 0.4);
      ctx.lineTo(tipBot[0], tipBot[1]);
    }, "rgba(255,255,255,0.92)", Math.max(1.3, s * 0.016));
    // arrow of light nocked and ready
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.05, cy - s * 0.4);
      ctx.lineTo(bx + s * 0.3, cy - s * 0.2);
    }, "#fff3c9", s * 0.03);
    fillPath(ctx, () => {
      ctx.moveTo(bx + s * 0.3, cy - s * 0.2);
      ctx.lineTo(bx + s * 0.18, cy - s * 0.26);
      ctx.lineTo(bx + s * 0.2, cy - s * 0.17);
      ctx.lineTo(bx + s * 0.18, cy - s * 0.13);
      ctx.closePath();
    }, "#ffe98a");
    feather(ctx, cx - s * 0.03, cy - s * 0.4, s * 0.13, s * 0.04, Math.PI + 0.42, "#63c96b", "#eef7cf");
    spark(ctx, bx + s * 0.32, cy - s * 0.2, s * 0.06, "#fff6d8");
    // face + wind-swept bangs + leaf hairpin
    girlFace(ctx, cx, cy - s * 0.44, s * 0.185, "#2f8f4e");
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      feather(ctx, cx + (t - 0.5) * s * 0.28, cy - s * 0.62, s * 0.16, s * 0.052,
        Math.PI / 2 + (t - 0.5) * 0.85 - 0.25, "#2f9e6b", "#b8f0c8");
    }
    feather(ctx, cx + s * 0.16, cy - s * 0.56, s * 0.26, s * 0.055, Math.PI / 2 - 0.3, "#2f9e6b", "#b8f0c8");
    feather(ctx, cx - s * 0.17, cy - s * 0.58, s * 0.14, s * 0.045, -2.4, "#63c96b", "#cde86a");
    ell(ctx, cx - s * 0.2, cy - s * 0.62, s * 0.03, s * 0.03, "#ffd23e");
  },

  // Storm Roc: a thunder-eagle riding its own lightning.
  roc(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.5, cy = h * 0.5;
    // storm cloud bank below
    cloud(ctx, w * 0.2, h * 0.94, s / 210, 0.95);
    cloud(ctx, w * 0.78, h * 0.96, s / 190, 0.95);
    // tail fan
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      feather(ctx, cx, cy + s * 0.24, s * 0.36, s * 0.075,
        Math.PI / 2 + (t - 0.5) * 1.1, "#33506b", "#7fb3c9");
    }
    // vast wings, slate and storm-green rows
    const rows = [["#1f3648", "#33506b"], ["#2c4f63", "#4d7d94"], ["#3d7d6b", "#a8d88a"]];
    wing(ctx, cx - s * 0.07, cy - s * 0.1, -1, s * 1.12, rows, -0.8);
    wing(ctx, cx + s * 0.07, cy - s * 0.1, 1, s * 1.12, rows, -0.8);
    // body with pale breast
    fillPath(ctx, () => {
      ctx.moveTo(cx, cy - s * 0.3);
      ctx.bezierCurveTo(cx + s * 0.22, cy - s * 0.16, cx + s * 0.2, cy + s * 0.18, cx, cy + s * 0.32);
      ctx.bezierCurveTo(cx - s * 0.2, cy + s * 0.18, cx - s * 0.22, cy - s * 0.16, cx, cy - s * 0.3);
    }, lin(ctx, cx - s * 0.17, cy - s * 0.3, cx + s * 0.17, cy + s * 0.32,
      [[0, "#7fb3c9"], [0.5, "#3d6b7d"], [1, "#24404f"]]));
    ell(ctx, cx, cy + s * 0.04, s * 0.11, s * 0.19,
      lin(ctx, cx, cy - s * 0.16, cx, cy + s * 0.24, [[0, "#ffffff"], [1, "#d8ecf2"]]));
    ctx.strokeStyle = "rgba(61,107,125,0.6)";
    ctx.lineWidth = Math.max(1.1, s * 0.013);
    for (let row = 0; row < 4; row++) {
      ctx.beginPath();
      ctx.arc(cx, cy - s * 0.06 + row * s * 0.08, s * 0.07, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
    // white head, hooked gold beak, fierce brow
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      feather(ctx, cx - s * 0.04, cy - s * 0.44, s * 0.2, s * 0.045,
        -Math.PI / 2 + (t - 0.5) * 1.0 - 0.4, "#d8ecf2", "#ffffff");
    }
    ell(ctx, cx, cy - s * 0.38, s * 0.13, s * 0.14,
      lin(ctx, cx, cy - s * 0.52, cx, cy - s * 0.24, [[0, "#ffffff"], [1, "#c9e2ec"]]));
    fillPath(ctx, () => {
      ctx.moveTo(cx + s * 0.03, cy - s * 0.42);
      ctx.quadraticCurveTo(cx + s * 0.2, cy - s * 0.4, cx + s * 0.21, cy - s * 0.3);
      ctx.quadraticCurveTo(cx + s * 0.15, cy - s * 0.24, cx + s * 0.1, cy - s * 0.28);
      ctx.quadraticCurveTo(cx + s * 0.05, cy - s * 0.3, cx + s * 0.02, cy - s * 0.34);
      ctx.closePath();
    }, lin(ctx, cx, cy - s * 0.44, cx, cy - s * 0.24, [[0, "#ffd76e"], [1, "#d98f1d"]]));
    eye(ctx, cx + s * 0.045, cy - s * 0.42, s * 0.045, "#d98f1d");
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.02, cy - s * 0.5);
      ctx.lineTo(cx + s * 0.11, cy - s * 0.46);
    }, "#33506b", s * 0.028);
    // talons clutching a bolt of lightning
    const bolt = (x, y, len) => {
      fillPath(ctx, () => {
        ctx.moveTo(x, y);
        ctx.lineTo(x - len * 0.22, y + len * 0.42);
        ctx.lineTo(x - len * 0.02, y + len * 0.42);
        ctx.lineTo(x - len * 0.3, y + len);
        ctx.lineTo(x + len * 0.26, y + len * 0.34);
        ctx.lineTo(x + len * 0.04, y + len * 0.34);
        ctx.lineTo(x + len * 0.3, y);
        ctx.closePath();
      }, lin(ctx, x, y, x, y + len, [[0, "#fff6d8"], [0.55, "#ffd23e"], [1, "#f0a832"]]));
    };
    bolt(cx - s * 0.3, cy + s * 0.3, s * 0.42);
    bolt(cx + s * 0.34, cy + s * 0.22, s * 0.3);
    for (const dir of [-1, 1]) {
      strokePath(ctx, () => {
        ctx.moveTo(cx + dir * s * 0.08, cy + s * 0.28);
        ctx.quadraticCurveTo(cx + dir * s * 0.16, cy + s * 0.38, cx + dir * s * 0.13, cy + s * 0.46);
        ctx.moveTo(cx + dir * s * 0.13, cy + s * 0.46);
        ctx.lineTo(cx + dir * s * 0.2, cy + s * 0.5);
        ctx.moveTo(cx + dir * s * 0.13, cy + s * 0.46);
        ctx.lineTo(cx + dir * s * 0.06, cy + s * 0.52);
      }, "#d98f1d", s * 0.032);
    }
  },

  // Ancient Treant: a walking forest with lanterns in its branches.
  treant(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.5, cy = h * 0.56;
    contactShadow(ctx, cx, h * 0.97, s * 0.44, s * 0.06);
    // branch arms raised, fingers twiggy
    for (const dir of [-1, 1]) {
      strokePath(ctx, () => {
        ctx.moveTo(cx + dir * s * 0.14, cy - s * 0.08);
        ctx.bezierCurveTo(cx + dir * s * 0.38, cy - s * 0.2, cx + dir * s * 0.46, cy - s * 0.38,
          cx + dir * s * 0.48, cy - s * 0.52);
      }, "#5d4630", s * 0.085);
      strokePath(ctx, () => {
        ctx.moveTo(cx + dir * s * 0.48, cy - s * 0.52);
        ctx.lineTo(cx + dir * s * 0.58, cy - s * 0.66);
        ctx.moveTo(cx + dir * s * 0.48, cy - s * 0.52);
        ctx.lineTo(cx + dir * s * 0.44, cy - s * 0.7);
        ctx.moveTo(cx + dir * s * 0.44, cy - s * 0.42);
        ctx.lineTo(cx + dir * s * 0.58, cy - s * 0.48);
      }, "#5d4630", s * 0.04);
      drawLantern(ctx, cx + dir * s * 0.55, cy - s * 0.34, s * 0.085);
    }
    // trunk body with bark shading and root feet
    fillPath(ctx, () => {
      ctx.moveTo(cx - s * 0.2, cy - s * 0.3);
      ctx.bezierCurveTo(cx - s * 0.24, cy + s * 0.05, cx - s * 0.3, cy + s * 0.3, cx - s * 0.38, cy + s * 0.44);
      ctx.quadraticCurveTo(cx - s * 0.2, cy + s * 0.38, cx - s * 0.12, cy + s * 0.44);
      ctx.quadraticCurveTo(cx, cy + s * 0.36, cx + s * 0.12, cy + s * 0.44);
      ctx.quadraticCurveTo(cx + s * 0.2, cy + s * 0.38, cx + s * 0.38, cy + s * 0.44);
      ctx.bezierCurveTo(cx + s * 0.3, cy + s * 0.3, cx + s * 0.24, cy + s * 0.05, cx + s * 0.2, cy - s * 0.3);
      ctx.quadraticCurveTo(cx, cy - s * 0.38, cx - s * 0.2, cy - s * 0.3);
    }, lin(ctx, cx - s * 0.3, cy - s * 0.35, cx + s * 0.3, cy + s * 0.45,
      [[0, "#a87f5c"], [0.45, "#7d5a3e"], [1, "#4c3624"]]));
    ctx.strokeStyle = "rgba(52,34,20,0.65)";
    ctx.lineWidth = Math.max(1.3, s * 0.016);
    for (const off of [-0.14, -0.05, 0.06, 0.15]) {
      ctx.beginPath();
      ctx.moveTo(cx + off * s, cy - s * 0.26);
      ctx.bezierCurveTo(cx + (off - 0.03) * s, cy, cx + (off + 0.03) * s, cy + s * 0.2,
        cx + off * s * 1.5, cy + s * 0.42);
      ctx.stroke();
    }
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.2, cy - s * 0.28);
      ctx.bezierCurveTo(cx - s * 0.24, cy + s * 0.05, cx - s * 0.3, cy + s * 0.3, cx - s * 0.37, cy + s * 0.43);
    }, "rgba(255,240,200,0.8)", Math.max(1.6, s * 0.02));
    // moss beard + belly hollow with a glowing heart-seed
    for (let i = 0; i < 5; i++) {
      feather(ctx, cx + (i - 2) * s * 0.055, cy + s * 0.1, s * 0.2, s * 0.04,
        Math.PI / 2 + (i - 2) * 0.18, "#3da35d", "#a8e063");
    }
    ell(ctx, cx, cy + s * 0.26, s * 0.085, s * 0.1, "#33241a");
    ell(ctx, cx, cy + s * 0.26, s * 0.045, s * 0.055,
      rad(ctx, cx, cy + s * 0.26, 1, s * 0.06, [[0, "#fff6d8"], [0.6, "#ffd23e"], [1, "#e8a832"]]));
    // face in the bark: amber eyes under a brow ridge, knothole nose
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.16, cy - s * 0.16);
      ctx.quadraticCurveTo(cx, cy - s * 0.24, cx + s * 0.16, cy - s * 0.16);
    }, "#4c3624", s * 0.05);
    for (const dir of [-1, 1]) {
      ell(ctx, cx + dir * s * 0.085, cy - s * 0.08, s * 0.04, s * 0.05,
        rad(ctx, cx + dir * s * 0.085, cy - s * 0.08, 1, s * 0.055,
          [[0, "#fff6d8"], [0.55, "#ffb347"], [1, "#c96a1e"]]));
      ell(ctx, cx + dir * s * 0.085, cy - s * 0.08, s * 0.016, s * 0.026, "#33241a");
    }
    ell(ctx, cx, cy + s * 0.0, s * 0.032, s * 0.045, "#4c3624");
    strokePath(ctx, () => ctx.arc(cx, cy + s * 0.05, s * 0.07, 0.35, Math.PI - 0.35),
      "#33241a", Math.max(1.5, s * 0.02));
    // canopy: layered leaf clusters with blossom and fruit
    const clusters = [
      [0, -0.52, 0.34], [-0.3, -0.42, 0.24], [0.3, -0.42, 0.24],
      [-0.16, -0.64, 0.22], [0.18, -0.62, 0.2], [0, -0.36, 0.26],
    ];
    for (const [ox, oy, r] of clusters) {
      ell(ctx, cx + ox * s, cy + oy * s, r * s, r * s * 0.82,
        rad(ctx, cx + (ox - 0.08) * s, cy + (oy - 0.1) * s, 3, r * s * 1.15,
          [[0, "#cde86a"], [0.55, "#63c96b"], [1, "#2f8f4e"]]));
    }
    const rnd = mulberry(2024);
    for (let i = 0; i < 26; i++) {
      const a = rnd() * Math.PI * 2, rr = rnd() * s * 0.4;
      const x = cx + Math.cos(a) * rr, y = cy - s * 0.5 + Math.sin(a) * rr * 0.62;
      ell(ctx, x, y, s * 0.026, s * 0.02, i % 3 ? "#ffb7c9" : "#ffd23e");
    }
    for (const [ox, oy] of [[-0.24, -0.3], [0.26, -0.34], [0.05, -0.72]]) {
      ell(ctx, cx + ox * s, cy + oy * s, s * 0.035, s * 0.04, "#e8452e");
      ell(ctx, cx + ox * s - s * 0.012, cy + oy * s - s * 0.014, s * 0.012, s * 0.012, "#ffffff");
    }
    // mushrooms at its feet
    for (const [ox, sc] of [[-0.42, 1], [0.44, 0.8]]) {
      const mx = cx + ox * s, my = h * 0.96;
      ctx.fillStyle = "#fff3d8";
      roundRect(ctx, mx - s * 0.025 * sc, my - s * 0.07 * sc, s * 0.05 * sc, s * 0.07 * sc, s * 0.02);
      ctx.fill();
      fillPath(ctx, () => ctx.arc(mx, my - s * 0.06 * sc, s * 0.075 * sc, Math.PI, 0), "#e8452e");
      ell(ctx, mx - s * 0.03 * sc, my - s * 0.1 * sc, s * 0.016, s * 0.012, "#ffffff");
      ell(ctx, mx + s * 0.035 * sc, my - s * 0.085 * sc, s * 0.013, s * 0.01, "#ffffff");
    }
  },

  // Second Wind / Gust: ribbons of wind carrying leaves and seeds.
  gust(ctx, w, h) {
    const s = Math.min(w, h);
    // three sweeping wind ribbons with spiral curls
    const ribbon = (y0, amp, width, colour) => {
      strokePath(ctx, () => {
        ctx.moveTo(-w * 0.06, h * y0);
        ctx.bezierCurveTo(w * 0.3, h * (y0 - amp), w * 0.55, h * (y0 + amp), w * 0.82, h * (y0 - amp * 0.4));
        ctx.bezierCurveTo(w * 0.98, h * (y0 - amp * 0.9), w * 0.9, h * (y0 - amp * 1.7), w * 0.8, h * (y0 - amp * 1.45));
      }, colour, width);
    };
    ribbon(0.34, 0.13, s * 0.11, "rgba(255,255,255,0.92)");
    ribbon(0.52, 0.15, s * 0.085, "rgba(184,233,134,0.9)");
    ribbon(0.7, 0.12, s * 0.05, "rgba(255,255,255,0.8)");
    ribbon(0.2, 0.1, s * 0.04, "rgba(238,247,207,0.85)");
    // spiral curls
    for (const [px, py, r] of [[0.24, 0.62, 0.13], [0.66, 0.3, 0.1]]) {
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.lineWidth = s * 0.035;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 3.4; a += 0.25) {
        const rr = s * r * (1 - a / (Math.PI * 4.2));
        const x = w * px + Math.cos(a + 0.6) * rr;
        const y = h * py + Math.sin(a + 0.6) * rr * 0.8;
        if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // leaves and petals riding the wind
    const rnd = mulberry(555);
    for (let i = 0; i < 14; i++) {
      const x = rnd() * w, y = h * (0.14 + rnd() * 0.66);
      feather(ctx, x, y, s * (0.1 + rnd() * 0.09), s * 0.04, rnd() * Math.PI * 2,
        i % 3 ? "#3da35d" : "#ff9db0", i % 3 ? "#cde86a" : "#ffd9e4");
    }
    // dandelion seeds with parachute fluff
    for (let i = 0; i < 7; i++) {
      const x = w * (0.14 + rnd() * 0.74), y = h * (0.16 + rnd() * 0.55);
      strokePath(ctx, () => { ctx.moveTo(x, y); ctx.lineTo(x, y + s * 0.07); },
        "rgba(255,255,255,0.95)", Math.max(1.2, s * 0.012));
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + (k - 2.5) * 0.42;
        strokePath(ctx, () => {
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(a) * s * 0.045, y + Math.sin(a) * s * 0.045);
        }, "rgba(255,255,255,0.9)", Math.max(1, s * 0.01));
      }
      ell(ctx, x, y + s * 0.08, s * 0.014, s * 0.02, "#8a6a2f");
    }
    // two tiny sparrows surfing the gust
    const miniBird = (x, y, sc, flip) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(flip * sc, sc);
      ell(ctx, 0, 0, s * 0.09, s * 0.07, "#63c96b");
      ell(ctx, s * 0.07, -s * 0.05, s * 0.055, s * 0.05, "#a8e063");
      feather(ctx, -s * 0.02, -s * 0.03, s * 0.16, s * 0.045, -2.5, "#2f8f4e", "#b8e986");
      feather(ctx, -s * 0.08, s * 0.02, s * 0.13, s * 0.04, Math.PI - 0.4, "#2f8f4e", "#63c96b");
      fillPath(ctx, () => {
        ctx.moveTo(s * 0.115, -s * 0.055);
        ctx.lineTo(s * 0.17, -s * 0.035);
        ctx.lineTo(s * 0.11, -s * 0.02);
        ctx.closePath();
      }, "#ffb347");
      ell(ctx, s * 0.085, -s * 0.06, s * 0.016, s * 0.02, "#123d20");
      ctx.restore();
    };
    miniBird(w * 0.36, h * 0.36, 1, 1);
    miniBird(w * 0.68, h * 0.58, 0.75, 1);
    suitSigil(ctx, "gale", w * 0.5, h * 0.5, s * 0.09);
  },

  // Lantern Keeper: a hooded girl with a star-cloak and lantern staff.
  keeper(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.46, cy = h * 0.54;
    contactShadow(ctx, cx, h * 0.97, s * 0.36, s * 0.06);
    // cloak: deep indigo outside, gold lining, star field
    fillPath(ctx, () => {
      ctx.moveTo(cx, cy - s * 0.62);
      ctx.bezierCurveTo(cx + s * 0.34, cy - s * 0.56, cx + s * 0.4, cy - s * 0.1, cx + s * 0.44, cy + s * 0.44);
      ctx.quadraticCurveTo(cx, cy + s * 0.32, cx - s * 0.44, cy + s * 0.44);
      ctx.bezierCurveTo(cx - s * 0.4, cy - s * 0.1, cx - s * 0.34, cy - s * 0.56, cx, cy - s * 0.62);
    }, lin(ctx, cx - s * 0.4, cy - s * 0.6, cx + s * 0.4, cy + s * 0.45,
      [[0, "#6b4d9e"], [0.55, "#453a7d"], [1, "#2c2456"]]));
    fillPath(ctx, () => {
      ctx.moveTo(cx - s * 0.16, cy - s * 0.2);
      ctx.quadraticCurveTo(cx, cy - s * 0.26, cx + s * 0.16, cy - s * 0.2);
      ctx.quadraticCurveTo(cx + s * 0.2, cy + s * 0.2, cx + s * 0.24, cy + s * 0.42);
      ctx.quadraticCurveTo(cx, cy + s * 0.32, cx - s * 0.24, cy + s * 0.42);
      ctx.quadraticCurveTo(cx - s * 0.2, cy + s * 0.2, cx - s * 0.16, cy - s * 0.2);
    }, lin(ctx, cx, cy - s * 0.25, cx, cy + s * 0.42, [[0, "#fff3d8"], [0.6, "#ffe3ae"], [1, "#e8b45e"]]));
    const rnd = mulberry(31415);
    for (let i = 0; i < 14; i++) {
      const side = i % 2 ? 1 : -1;
      const x = cx + side * s * (0.2 + rnd() * 0.18);
      const y = cy - s * 0.3 + rnd() * s * 0.66;
      spark(ctx, x, y, s * (0.025 + rnd() * 0.03), "#ffe98a");
    }
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.42, cy + s * 0.42);
      ctx.quadraticCurveTo(cx, cy + s * 0.3, cx + s * 0.42, cy + s * 0.42);
    }, "#ffd76e", s * 0.028);
    // staff with the great lantern, held high
    strokePath(ctx, () => {
      ctx.moveTo(cx + s * 0.3, cy + s * 0.44);
      ctx.lineTo(cx + s * 0.44, cy - s * 0.52);
      ctx.quadraticCurveTo(cx + s * 0.46, cy - s * 0.62, cx + s * 0.56, cy - s * 0.6);
    }, "#5d4630", s * 0.04);
    drawLantern(ctx, cx + s * 0.58, cy - s * 0.42, s * 0.17);
    // arm reaching to the staff, sleeve bell
    strokePath(ctx, () => {
      ctx.moveTo(cx + s * 0.14, cy - s * 0.12);
      ctx.quadraticCurveTo(cx + s * 0.3, cy - s * 0.16, cx + s * 0.38, cy - s * 0.26);
    }, "#ffe3c2", s * 0.065);
    feather(ctx, cx + s * 0.15, cy - s * 0.14, s * 0.2, s * 0.08, -0.5, "#453a7d", "#d9a521");
    // hood framing the face, gold trim, star clasp
    girlFace(ctx, cx, cy - s * 0.34, s * 0.2, "#8a5c1e");
    fillPath(ctx, () => {
      ctx.moveTo(cx, cy - s * 0.64);
      ctx.bezierCurveTo(cx + s * 0.3, cy - s * 0.62, cx + s * 0.34, cy - s * 0.3, cx + s * 0.26, cy - s * 0.12);
      ctx.quadraticCurveTo(cx + s * 0.2, cy - s * 0.34, cx + s * 0.17, cy - s * 0.44);
      ctx.quadraticCurveTo(cx, cy - s * 0.56, cx - s * 0.17, cy - s * 0.44);
      ctx.quadraticCurveTo(cx - s * 0.2, cy - s * 0.34, cx - s * 0.26, cy - s * 0.12);
      ctx.bezierCurveTo(cx - s * 0.34, cy - s * 0.3, cx - s * 0.3, cy - s * 0.62, cx, cy - s * 0.64);
    }, lin(ctx, cx - s * 0.3, cy - s * 0.64, cx + s * 0.3, cy - s * 0.1,
      [[0, "#8a6ab8"], [0.55, "#5c4a96"], [1, "#3a2f6e"]]));
    strokePath(ctx, () => {
      ctx.moveTo(cx - s * 0.17, cy - s * 0.44);
      ctx.quadraticCurveTo(cx, cy - s * 0.58, cx + s * 0.17, cy - s * 0.44);
    }, "#ffd76e", s * 0.03);
    // hair strands escaping the hood
    feather(ctx, cx - s * 0.15, cy - s * 0.42, s * 0.34, s * 0.05, Math.PI / 2 + 0.22, "#7a4a26", "#c98a4e");
    feather(ctx, cx + s * 0.15, cy - s * 0.42, s * 0.34, s * 0.05, Math.PI / 2 - 0.22, "#7a4a26", "#c98a4e");
    suitSigil(ctx, "star", cx, cy - s * 0.08, s * 0.07);
    spark(ctx, cx - s * 0.34, cy - s * 0.5, s * 0.05, "#fff3c9");
  },

  // Comet Fox: a white-and-gold fox leaping, nine tails of starfire.
  comet(ctx, w, h) {
    const s = Math.min(w, h), cx = w * 0.58, cy = h * 0.5;
    // nine streaming tails, layered ribbons of starfire
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      const y0 = cy + (t - 0.5) * s * 0.34;
      strokePath(ctx, () => {
        ctx.moveTo(cx - s * 0.24, cy + (t - 0.5) * s * 0.12);
        ctx.bezierCurveTo(cx - s * 0.55, y0 - s * 0.12, w * 0.16, y0 + (t - 0.5) * s * 0.2,
          w * 0.02, y0 + (t - 0.5) * s * 0.42);
      }, lin(ctx, w * 0.02, y0, cx, cy,
        [[0, "rgba(255,214,90,0)"], [0.55, "rgba(255,190,90,0.65)"], [1, "rgba(255,243,201,0.98)"]]),
        s * (0.075 - Math.abs(t - 0.5) * 0.05));
    }
    // leaping body, arched
    fillPath(ctx, () => {
      ctx.moveTo(cx - s * 0.3, cy - s * 0.02);
      ctx.bezierCurveTo(cx - s * 0.12, cy - s * 0.24, cx + s * 0.18, cy - s * 0.26, cx + s * 0.34, cy - s * 0.12);
      ctx.bezierCurveTo(cx + s * 0.3, cy + s * 0.08, cx + s * 0.05, cy + s * 0.16, cx - s * 0.16, cy + s * 0.14);
      ctx.quadraticCurveTo(cx - s * 0.3, cy + s * 0.1, cx - s * 0.3, cy - s * 0.02);
    }, lin(ctx, cx - s * 0.3, cy - s * 0.26, cx + s * 0.34, cy + s * 0.16,
      [[0, "#ffffff"], [0.5, "#ffe9c9"], [1, "#f0c98a"]]));
    ell(ctx, cx + s * 0.02, cy + s * 0.1, s * 0.24, s * 0.09, "rgba(255,255,255,0.85)");
    // legs stretched in the leap, gold paws
    const leg = (x0, y0, x1, y1, bend) => {
      strokePath(ctx, () => {
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + bend, x1, y1);
      }, "#fff3d8", s * 0.085);
      ell(ctx, x1, y1, s * 0.05, s * 0.04, "#d9a521");
    };
    leg(cx + s * 0.24, cy + s * 0.08, cx + s * 0.48, cy + s * 0.3, s * 0.06);
    leg(cx + s * 0.14, cy + s * 0.12, cx + s * 0.34, cy + s * 0.38, s * 0.08);
    leg(cx - s * 0.22, cy + s * 0.1, cx - s * 0.46, cy + s * 0.3, s * 0.05);
    leg(cx - s * 0.12, cy + s * 0.13, cx - s * 0.3, cy + s * 0.4, s * 0.07);
    // head: pointed muzzle, tall ears with gold tips, star mark
    const hx = cx + s * 0.42, hy = cy - s * 0.16;
    for (const [ox, tilt] of [[-0.06, -0.35], [0.05, 0.2]]) {
      fillPath(ctx, () => {
        ctx.moveTo(hx + (ox - 0.07) * s, hy - s * 0.08);
        ctx.quadraticCurveTo(hx + (ox + tilt * 0.2) * s, hy - s * 0.34, hx + (ox + tilt * 0.34) * s, hy - s * 0.4);
        ctx.quadraticCurveTo(hx + (ox + 0.09) * s, hy - s * 0.2, hx + (ox + 0.08) * s, hy - s * 0.06);
        ctx.closePath();
      }, lin(ctx, hx, hy - s * 0.4, hx, hy, [[0, "#d9a521"], [0.5, "#ffe9c9"], [1, "#ffffff"]]));
      fillPath(ctx, () => {
        ctx.moveTo(hx + (ox - 0.02) * s, hy - s * 0.1);
        ctx.quadraticCurveTo(hx + (ox + tilt * 0.18) * s, hy - s * 0.26, hx + (ox + tilt * 0.28) * s, hy - s * 0.32);
        ctx.quadraticCurveTo(hx + (ox + 0.05) * s, hy - s * 0.18, hx + (ox + 0.04) * s, hy - s * 0.08);
        ctx.closePath();
      }, "#ffb7c9");
    }
    fillPath(ctx, () => {
      ctx.moveTo(hx - s * 0.16, hy - s * 0.1);
      ctx.bezierCurveTo(hx - s * 0.05, hy - s * 0.2, hx + s * 0.12, hy - s * 0.16, hx + s * 0.2, hy - s * 0.04);
      ctx.lineTo(hx + s * 0.32, hy + s * 0.05); // muzzle point
      ctx.quadraticCurveTo(hx + s * 0.18, hy + s * 0.13, hx + s * 0.05, hy + s * 0.14);
      ctx.quadraticCurveTo(hx - s * 0.12, hy + s * 0.13, hx - s * 0.18, hy + s * 0.02);
      ctx.closePath();
    }, lin(ctx, hx - s * 0.16, hy - s * 0.2, hx + s * 0.3, hy + s * 0.14,
      [[0, "#ffffff"], [0.6, "#fff3d8"], [1, "#f0d8a8"]]));
    ell(ctx, hx + s * 0.3, hy + s * 0.045, s * 0.032, s * 0.026, "#8a5c1e");
    strokePath(ctx, () => {
      ctx.moveTo(hx + s * 0.28, hy + s * 0.07);
      ctx.quadraticCurveTo(hx + s * 0.2, hy + s * 0.12, hx + s * 0.13, hy + s * 0.1);
    }, "#b88a4e", Math.max(1.2, s * 0.014));
    eye(ctx, hx + s * 0.06, hy - s * 0.04, s * 0.052, "#d9a521");
    ell(ctx, hx - s * 0.04, hy + s * 0.06, s * 0.045, s * 0.026, "rgba(255,170,170,0.75)");
    suitSigil(ctx, "star", hx - s * 0.02, hy - s * 0.13, s * 0.045);
    // chest ruff + back sparkles
    feather(ctx, hx - s * 0.14, hy + s * 0.1, s * 0.22, s * 0.06, Math.PI * 0.62, "#ffe9c9", "#ffffff");
    spark(ctx, cx - s * 0.05, cy - s * 0.2, s * 0.06, "#fff3c9");
    spark(ctx, cx + s * 0.18, cy - s * 0.3, s * 0.045, "#ffe98a");
  },
};

// Which backdrop, foreground strip and drifting particles each motif
// sits in. Spells get full scenes too, never a flat icon.
const MOTIF_SCENE = {
  fox: ["ember", "goldhill", ["#ffd76e", "dot", 16]],
  dancer: ["dusk", "goldhill", ["#ffb066", "dot", 18]],
  golem: ["ember", "rock", ["#ffb347", "dot", 16]],
  phoenix: ["ember", "clouds", ["#ffe9a8", "spark", 12]],
  meteor: ["dusk", "none", ["#ffb7c9", "petal", 14]],
  lantern: ["dusk", "none", ["#ffe9a8", "dot", 16]],
  sprite: ["tide", "waves", ["rgba(234,255,251,0.95)", "bubble", 12]],
  serpent: ["tide", "waves", ["rgba(234,255,251,0.95)", "bubble", 12]],
  turtle: ["tide", "none", ["rgba(234,255,251,0.95)", "bubble", 14]],
  whale: ["tide", "clouds", ["#ffffff", "dot", 12]],
  rain: ["rain", "meadow", ["#ffb7c9", "petal", 12]],
  frost: ["frost", "snow", ["#ffffff", "spark", 14]],
  sparrow: ["gale", "none", ["#ffb7c9", "petal", 12]],
  archer: ["gale", "meadow", ["#cde86a", "leaf", 14]],
  roc: ["gale", "none", ["#fff3c9", "spark", 10]],
  treant: ["gale", "meadow", ["#ffe9a8", "dot", 16]],
  gust: ["gale", "meadow", ["#ffffff", "dot", 10]],
  keeper: ["star", "clouds", ["#ffe98a", "spark", 14]],
  comet: ["star", "none", ["#fff3c9", "spark", 16]],
};

export function paintPortrait(ctx, def, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  roundRect(ctx, 0, 0, w, h, 10);
  ctx.clip();
  const seed = [...def.id].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const [variant, fg, [pColour, pKind, pCount]] =
    MOTIF_SCENE[def.motif] || MOTIF_SCENE.lantern;
  scene(ctx, w, h, variant, seed);
  const draw = MOTIFS[def.motif] || MOTIFS.lantern;
  draw(ctx, w, h, SUITS[def.suit], seed);
  ground(ctx, w, h, fg);
  particles(ctx, w, h, seed, pCount, pColour, pKind, Math.min(w, h) / 110);
  // painterly finish: warm light from the top, shade at the foot,
  // and a soft vignette so the creature pops from the frame
  ctx.fillStyle = lin(ctx, 0, 0, 0, h,
    [[0, "rgba(255,248,220,0.14)"], [0.5, "rgba(255,248,220,0)"], [1, "rgba(16,24,44,0.26)"]]);
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = rad(ctx, w / 2, h / 2, Math.min(w, h) * 0.34, Math.max(w, h) * 0.72,
    [[0, "rgba(0,0,0,0)"], [1, "rgba(12,20,40,0.3)"]]);
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}


// Duellist medallions: bust portraits in a gold ring.
export function paintMedallion(ctx, who, x, y, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  const skies = { pip: ["#a8e0c8", "#3da35d"], marisol: ["#8fd8e8", "#12749c"],
    warden: ["#ffe9a8", "#b87a17"], you: ["#ffd9a8", "#c96a2e"] };
  const [top, bottom] = skies[who] || skies.you;
  const g = ctx.createLinearGradient(x, y - r, x, y + r);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  // sunburst rays + drifting sparkles behind the bust
  ctx.save();
  ctx.translate(x, y - r * 0.1);
  ctx.fillStyle = "rgba(255,248,220,0.16)";
  for (let i = 0; i < 9; i++) {
    ctx.rotate((Math.PI * 2) / 9);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 1.5, -r * 0.16);
    ctx.lineTo(r * 1.5, r * 0.16);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  cloud(ctx, x - r * 0.55, y - r * 0.55, r / 190, 0.8);
  cloud(ctx, x + r * 0.62, y + r * 0.55, r / 240, 0.55);
  spark(ctx, x - r * 0.68, y - r * 0.1, r * 0.07, "rgba(255,246,216,0.9)");
  spark(ctx, x + r * 0.72, y - r * 0.42, r * 0.055, "rgba(255,246,216,0.9)");

  const skin = "#ffe3c2";
  const face = (hair, iris = "#5c4033") => {
    // shaded skin, detailed eyes with iris + highlights, brows, blush
    ell(ctx, x, y + r * 0.08, r * 0.42, r * 0.5,
      lin(ctx, x - r * 0.4, y - r * 0.4, x + r * 0.4, y + r * 0.55,
        [[0, "#fff0dd"], [0.65, skin], [1, "#f0bd94"]]));
    ell(ctx, x, y + r * 0.5, r * 0.2, r * 0.1, "rgba(240,180,140,0.4)");
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(x, y - r * 0.02, r * 0.46, Math.PI * 1.02, Math.PI * 1.98);
    ctx.quadraticCurveTo(x, y - r * 0.34, x - r * 0.46, y - r * 0.02);
    ctx.fill();
    ctx.save(); // hair shine
    ctx.globalAlpha = 0.35;
    ell(ctx, x - r * 0.16, y - r * 0.34, r * 0.2, r * 0.07, "#ffffff", -0.35);
    ctx.restore();
    eye(ctx, x - r * 0.17, y + r * 0.1, r * 0.085, iris);
    eye(ctx, x + r * 0.17, y + r * 0.1, r * 0.085, iris);
    strokePath(ctx, () => {
      ctx.moveTo(x - r * 0.27, y - r * 0.04);
      ctx.quadraticCurveTo(x - r * 0.17, y - r * 0.09, x - r * 0.07, y - r * 0.05);
      ctx.moveTo(x + r * 0.07, y - r * 0.05);
      ctx.quadraticCurveTo(x + r * 0.17, y - r * 0.09, x + r * 0.27, y - r * 0.04);
    }, "rgba(90,50,40,0.8)", Math.max(1.4, r * 0.032));
    ctx.fillStyle = "rgba(255,150,160,0.65)";
    blob(ctx, x - r * 0.28, y + r * 0.26, r * 0.09, r * 0.05);
    blob(ctx, x + r * 0.28, y + r * 0.26, r * 0.09, r * 0.05);
    ctx.strokeStyle = "#a85b4a"; ctx.lineWidth = Math.max(1.6, r * 0.035); ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(x, y + r * 0.26, r * 0.13, 0.35, Math.PI - 0.35); ctx.stroke();
  };
  const shoulders = (colour) => {
    ctx.fillStyle = lin(ctx, x - r * 0.7, y + r * 0.55, x + r * 0.7, y + r * 1.1,
      [[0, colour], [1, "rgba(20,24,44,0.55)"]]);
    ctx.beginPath();
    ctx.ellipse(x, y + r * 1.06, r * 0.78, r * 0.52, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    // gold-trimmed collar V
    strokePath(ctx, () => {
      ctx.moveTo(x - r * 0.3, y + r * 0.62);
      ctx.lineTo(x, y + r * 0.92);
      ctx.lineTo(x + r * 0.3, y + r * 0.62);
    }, "rgba(255,215,110,0.9)", Math.max(2, r * 0.045));
  };

  if (who === "pip") {
    shoulders("#3da35d");
    face("#7a4a26");
    ctx.fillStyle = "#f2d38a"; // shepherd's round straw hat
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.42, r * 0.72, r * 0.2, -0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.52, r * 0.4, r * 0.26, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e2602e";
    ctx.fillRect(x - r * 0.4, y - r * 0.5, r * 0.8, r * 0.11);
    suitSigil(ctx, "gale", x, y + r * 0.72, r * 0.16);
  } else if (who === "marisol") {
    shoulders("#0d4d6b");
    ctx.fillStyle = "#2e2a4a"; // long dark hair
    blob(ctx, x - r * 0.48, y + r * 0.34, r * 0.2, r * 0.62);
    blob(ctx, x + r * 0.48, y + r * 0.34, r * 0.2, r * 0.62);
    face("#2e2a4a");
    ctx.fillStyle = "#173f5c"; // corsair tricorn
    ctx.beginPath();
    ctx.moveTo(x - r * 0.66, y - r * 0.34);
    ctx.quadraticCurveTo(x, y - r * 0.94, x + r * 0.66, y - r * 0.34);
    ctx.quadraticCurveTo(x, y - r * 0.5, x - r * 0.66, y - r * 0.34);
    ctx.fill();
    ctx.strokeStyle = "#e8c578"; ctx.lineWidth = Math.max(2, r * 0.05);
    ctx.beginPath();
    ctx.moveTo(x - r * 0.66, y - r * 0.34);
    ctx.quadraticCurveTo(x, y - r * 0.94, x + r * 0.66, y - r * 0.34);
    ctx.stroke();
    suitSigil(ctx, "tide", x, y - r * 0.56, r * 0.15);
    ctx.fillStyle = "#ffd23e"; // earring
    blob(ctx, x + r * 0.44, y + r * 0.3, r * 0.06, r * 0.09);
  } else if (who === "warden") {
    shoulders("#6b4d0d");
    face("#3a2c14");
    ctx.fillStyle = "#d9a521"; // gilded horned helm
    ctx.beginPath();
    ctx.arc(x, y - r * 0.08, r * 0.5, Math.PI * 1.0, Math.PI * 2.0);
    ctx.quadraticCurveTo(x, y - r * 0.3, x - r * 0.5, y - r * 0.08);
    ctx.fill();
    ctx.strokeStyle = "#d9a521"; ctx.lineWidth = r * 0.13; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - r * 0.46, y - r * 0.34);
    ctx.quadraticCurveTo(x - r * 0.86, y - r * 0.5, x - r * 0.8, y - r * 0.92); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + r * 0.46, y - r * 0.34);
    ctx.quadraticCurveTo(x + r * 0.86, y - r * 0.5, x + r * 0.8, y - r * 0.92); ctx.stroke();
    suitSigil(ctx, "star", x, y - r * 0.42, r * 0.17);
    ctx.fillStyle = "#8f2d16";
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.78, r * 0.5, r * 0.3, 0, Math.PI, Math.PI * 2); ctx.fill();
  } else {
    shoulders("#8f2d16");
    ctx.fillStyle = "#c96a2e"; // keeper's hood
    ctx.beginPath();
    ctx.arc(x, y + r * 0.04, r * 0.56, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(x + r * 0.6, y + r * 0.62, x + r * 0.34, y + r * 0.66);
    ctx.lineTo(x - r * 0.34, y + r * 0.66);
    ctx.quadraticCurveTo(x - r * 0.6, y + r * 0.62, x - r * 0.56, y + r * 0.04);
    ctx.fill();
    face("#5c3317");
    drawLantern(ctx, x + r * 0.62, y + r * 0.52, r * 0.26);
  }
  ctx.restore();
  // gold ring + inner shade
  ctx.save();
  ctx.strokeStyle = "#e8c578";
  ctx.lineWidth = Math.max(3, r * 0.09);
  ctx.beginPath(); ctx.arc(x, y, r - ctx.lineWidth / 2, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(107,77,13,0.8)";
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, r - Math.max(3, r * 0.09) - 1, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
