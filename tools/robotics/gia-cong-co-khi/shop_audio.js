// Bộ tổng hợp âm thanh xưởng cơ khí WebAudio (0 KB file ngoài, an toàn tuyệt đối trong Node test).
let ctx = null;
function getCtx() {
  if (ctx) return ctx;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  try { ctx = new AC(); } catch { return null; }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, freqEnd = null, delay = 0) {
  const c = getCtx(); if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const t0 = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (freqEnd) o.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

export const shopAudio = {
  enabled: true,
  cutTick(rpm = 750, overload = false) {
    if (!this.enabled) return;
    if (overload) { tone(165, 0.12, 'sawtooth', 0.14, 110); tone(310, 0.10, 'square', 0.07, 190, 0.02); }
    else { tone(280 + Math.min(480, rpm * 0.25), 0.06, 'triangle', 0.06); }
  },
  weldArc() {
    if (!this.enabled) return;
    tone(1200 + Math.random() * 500, 0.05, 'sawtooth', 0.05, 420);
  },
  stepDone() {
    if (!this.enabled) return;
    tone(520, 0.08, 'sine', 0.10);
    tone(780, 0.11, 'sine', 0.09, null, 0.05);
  },
  alarm() {
    if (!this.enabled) return;
    tone(290, 0.14, 'sawtooth', 0.14, 220);
    tone(220, 0.18, 'sawtooth', 0.14, 160, 0.12);
  },
};
