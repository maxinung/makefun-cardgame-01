// A tiny synthesized soundscape: plucked pentatonic phrases over a soft
// pad, plus paper-and-chime effects for cards. No audio files anywhere.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let step = 0;

const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]; // C major pentatonic-ish
const BASS = [130.81, 174.61, 196.0, 146.83];

export function ensureAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startMusic();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, { type = "sine", dur = 0.4, vol = 0.2, slideTo = null, delay = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.18, vol = 0.16, freq = 1400, delay = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

function startMusic() {
  if (musicTimer) return;
  const tick = () => {
    if (!ctx) return;
    // A wandering pluck melody; every fourth bar the bass changes root.
    if (step % 2 === 0 && Math.random() < 0.82) {
      const note = SCALE[Math.floor(Math.random() * SCALE.length)];
      tone(note, { type: "triangle", dur: 1.1, vol: 0.07 });
      if (Math.random() < 0.3) tone(note * 2, { dur: 0.7, vol: 0.025, delay: 0.02 });
    }
    if (step % 16 === 0) {
      const root = BASS[(step / 16) % BASS.length];
      tone(root, { type: "sine", dur: 3.4, vol: 0.11 });
      tone(root * 1.5, { type: "sine", dur: 3.4, vol: 0.05 });
    }
    step++;
  };
  tick();
  musicTimer = setInterval(tick, 430);
}

export const sfx = {
  draw() { noiseBurst({ dur: 0.12, vol: 0.07, freq: 2400 }); },
  play() {
    noiseBurst({ dur: 0.16, vol: 0.12, freq: 1700 });
    tone(660, { type: "triangle", dur: 0.35, vol: 0.12, slideTo: 990 });
  },
  spell() {
    tone(880, { dur: 0.5, vol: 0.1, slideTo: 1760 });
    tone(1318, { dur: 0.6, vol: 0.07, delay: 0.09 });
    noiseBurst({ dur: 0.3, vol: 0.05, freq: 3200 });
  },
  attack() { noiseBurst({ dur: 0.14, vol: 0.14, freq: 900 }); tone(220, { type: "square", dur: 0.12, vol: 0.05, slideTo: 140 }); },
  hit() { tone(160, { type: "triangle", dur: 0.22, vol: 0.18, slideTo: 82 }); noiseBurst({ dur: 0.1, vol: 0.1, freq: 600 }); },
  heal() { [659, 784, 988].forEach((f, i) => tone(f, { dur: 0.55, vol: 0.08, delay: i * 0.09 })); },
  freeze() { tone(1568, { dur: 0.7, vol: 0.08, slideTo: 2093 }); noiseBurst({ dur: 0.35, vol: 0.05, freq: 5200 }); },
  turn() { tone(587, { type: "triangle", dur: 0.3, vol: 0.09 }); },
  error() { tone(196, { type: "square", dur: 0.16, vol: 0.06 }); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, { type: "triangle", dur: 0.9, vol: 0.13, delay: i * 0.13 })); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, { type: "triangle", dur: 0.95, vol: 0.12, delay: i * 0.17 })); },
};
