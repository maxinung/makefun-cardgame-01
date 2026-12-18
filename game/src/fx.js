// Particles, floating numbers and small tween helpers. Everything here is
// cosmetic: the rules in state.js never wait on an effect to finish.

export const particles = [];
export const floaters = [];
let shake = 0;

export function burst(x, y, colour, count = 18, speed = 190) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.25 + Math.random() * 0.85);
    particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0, ttl: 0.55 + Math.random() * 0.7,
      r: 2 + Math.random() * 4.5, colour,
    });
  }
}

export function petals(x, y, count = 26) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 720, y: y - Math.random() * 160,
      vx: (Math.random() - 0.5) * 46, vy: 34 + Math.random() * 52,
      life: 0, ttl: 2.4 + Math.random() * 1.6,
      r: 3.5 + Math.random() * 4, colour: ["#ffd9e8", "#fff3c9", "#bdeecb"][i % 3],
      sway: Math.random() * Math.PI * 2,
    });
  }
}

export function floatText(x, y, text, colour = "#ffffff", size = 30) {
  floaters.push({ x, y, text, colour, size, life: 0, ttl: 1.15 });
}

export function kick(amount = 6) { shake = Math.max(shake, amount); }
export function shakeOffset() {
  if (shake <= 0.1) return { x: 0, y: 0 };
  return { x: (Math.random() - 0.5) * shake, y: (Math.random() - 0.5) * shake };
}

export function updateFx(dt) {
  shake *= Math.pow(0.0018, dt);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += dt;
    if (p.life >= p.ttl) { particles.splice(i, 1); continue; }
    if (p.sway !== undefined) {
      p.x += (p.vx + Math.sin(p.sway + p.life * 3.2) * 34) * dt;
      p.y += p.vy * dt;
    } else {
      p.vy += 330 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.life += dt;
    f.y -= 44 * dt;
    if (f.life >= f.ttl) floaters.splice(i, 1);
  }
}

export function drawFx(ctx) {
  for (const p of particles) {
    const t = 1 - p.life / p.ttl;
    ctx.save();
    ctx.globalAlpha = Math.min(1, t * 1.6);
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r, p.r * 0.62, p.life * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const f of floaters) {
    const t = f.life / f.ttl;
    ctx.save();
    ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    ctx.font = `900 ${f.size}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(43,26,8,0.85)";
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.colour;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  }
}

// Easing curves the renderer leans on for card motion.
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const easeOutBack = (t) => {
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
export const clamp01 = (t) => Math.max(0, Math.min(1, t));
export const lerp = (a, b, t) => a + (b - a) * t;
