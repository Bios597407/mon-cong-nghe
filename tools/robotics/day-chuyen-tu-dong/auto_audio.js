// Âm thanh công nghiệp WebAudio 0 KB: Cam cơ khí, Servo Robot, Xy-lanh khí nén QC, Ping IIoT & Còi cắt tia quang.
class AutoAudio {
  constructor() { this.ctx = null; this.enabled = true; }
  _ensure() {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) this.ctx = new C();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }
  tone(freq = 520, dur = 0.06, type = 'sine', gain = 0.04) {
    const c = this._ensure(); if (!c) return;
    const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur);
  }
  camTick(rpm = 60) { this.tone(175 + Math.min(180, rpm), 0.032, 'triangle', 0.035); }
  servoMove(step = 0) { this.tone(310 + (step % 5) * 48, 0.05, 'sine', 0.025); }
  pneumaticPush() { this.tone(145, 0.09, 'sawtooth', 0.045); }
  iotPing() { this.tone(880, 0.045, 'sine', 0.028); setTimeout(() => this.tone(1175, 0.055, 'sine', 0.024), 55); }
  alarm() { this.tone(640, 0.11, 'sawtooth', 0.055); setTimeout(() => this.tone(460, 0.14, 'sawtooth', 0.055), 115); }
  stepDone() { this.tone(587, 0.06, 'triangle', 0.04); setTimeout(() => this.tone(784, 0.09, 'triangle', 0.04), 65); }
}
export const autoAudio = new AutoAudio();
