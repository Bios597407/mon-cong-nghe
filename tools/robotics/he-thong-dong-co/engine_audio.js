// Bộ Tổng hợp Âm thanh Cơ khí Động lực (Web Audio API): Tiếng nổ 2 kì, Gõ Diesel, Bơm thủy lực, Mô-tơ đề & Cảnh báo sôi nước.
let ctx = null;
function ac() {
  if (!ctx && typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
function beep(freq, dur, type = 'triangle', gain = 0.045) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + dur);
  o.connect(g); g.connect(c.destination);
  o.start(); o.stop(c.currentTime + dur);
}

export const engAudio = {
  enabled: true,
  pulse2T() { if (this.enabled) beep(135, 0.06, 'sawtooth', 0.035); },
  dieselKnock() { if (this.enabled) beep(92, 0.075, 'square', 0.03); },
  starterCrank() { if (this.enabled) beep(210, 0.11, 'sawtooth', 0.04); },
  sparkSnap() { if (this.enabled) beep(1480, 0.03, 'triangle', 0.03); },
  stepDone() { if (this.enabled) { beep(520, 0.07, 'sine', 0.04); setTimeout(() => beep(760, 0.09, 'sine', 0.04), 60); } },
  alarm() { if (this.enabled) { beep(640, 0.12, 'square', 0.05); setTimeout(() => beep(480, 0.16, 'square', 0.05), 130); } },
};
