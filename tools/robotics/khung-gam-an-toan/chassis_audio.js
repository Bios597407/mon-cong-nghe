// Bộ Tổng hợp Âm thanh Chặng 6 (Web Audio API): Tiếng đề Bendix, xì khí nén, xung ABS & cảnh báo an toàn.
let ctx = null;
function ac() {
  if (!ctx && typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
function tone(freq, dur, type = 'triangle', gain = 0.04) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + dur);
  o.connect(g); g.connect(c.destination);
  o.start(); o.stop(c.currentTime + dur);
}

export const chsAudio = {
  enabled: true,
  click() { if (this.enabled) { tone(260, 0.04, 'triangle', 0.038); setTimeout(() => tone(420, 0.05, 'sine', 0.032), 35); } },
  airHiss() { if (this.enabled) { tone(880, 0.06, 'sawtooth', 0.025); setTimeout(() => tone(520, 0.14, 'triangle', 0.028), 55); } },
  absPulse() { if (this.enabled) { [0, 55, 110].forEach((d, i) => setTimeout(() => tone(310 + i * 35, 0.035, 'square', 0.026), d)); } },
  starter() { if (this.enabled) { tone(140, 0.18, 'sawtooth', 0.045); setTimeout(() => tone(210, 0.22, 'triangle', 0.04), 140); } },
  stepDone() { if (this.enabled) { tone(520, 0.06, 'sine', 0.035); setTimeout(() => tone(780, 0.08, 'sine', 0.035), 55); } },
  alarm() { if (this.enabled) { tone(660, 0.11, 'square', 0.045); setTimeout(() => tone(460, 0.16, 'square', 0.045), 120); } },
};
