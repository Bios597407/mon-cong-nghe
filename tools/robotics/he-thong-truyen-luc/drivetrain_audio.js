// Bộ Tổng hợp Âm thanh Truyền lực Ô tô (Web Audio API): Tiếng gài đồng tốc, tiếng rẹt số R, gừ tải & khóa vi sai.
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

export const drvAudio = {
  enabled: true,
  shiftClick() { if (this.enabled) { tone(240, 0.04, 'triangle', 0.04); setTimeout(() => tone(380, 0.05, 'sine', 0.035), 40); } },
  gearGrind() { if (this.enabled) { tone(115, 0.16, 'sawtooth', 0.06); setTimeout(() => tone(95, 0.16, 'square', 0.05), 80); } },
  lockClick() { if (this.enabled) tone(620, 0.07, 'square', 0.04); },
  stepDone() { if (this.enabled) { tone(520, 0.07, 'sine', 0.04); setTimeout(() => tone(760, 0.09, 'sine', 0.04), 60); } },
  alarm() { if (this.enabled) { tone(640, 0.12, 'square', 0.05); setTimeout(() => tone(480, 0.16, 'square', 0.05), 130); } },
};
