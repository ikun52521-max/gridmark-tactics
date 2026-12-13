// audio.js — tiny WebAudio bleeps for move, hit, miss, heal and victory.
// Guarded so a headless screenshot run (no audio device) never complains.

let ctx = null;
function audio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function blip(freq, dur = 0.08, type = 'square', vol = 0.04) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(); osc.stop(ac.currentTime + dur);
  } catch { /* silence is fine */ }
}

export const sfx = {
  move: () => blip(420, 0.07, 'triangle', 0.03),
  select: () => blip(660, 0.05, 'triangle', 0.03),
  hit: () => { blip(180, 0.12, 'sawtooth', 0.05); blip(90, 0.15, 'square', 0.04); },
  miss: () => blip(240, 0.1, 'sine', 0.03),
  heal: () => { blip(520, 0.1, 'sine', 0.04); setTimeout(() => blip(780, 0.12, 'sine', 0.04), 90); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.18, 'triangle', 0.05), i * 120)); },
  lose: () => { [392, 330, 262].forEach((f, i) => setTimeout(() => blip(f, 0.2, 'sawtooth', 0.04), i * 140)); },
};
