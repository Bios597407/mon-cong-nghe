// Bộ tổng hợp âm thanh WebAudio Phòng Lab số 9: Bơm thủy lực, Lò xo bàn đạp, Trục chính CNC & Laser In 3D.
class CdAudio {
  constructor() { this.ctx = null; this.enabled = true; }
  _ac() {
    if (!this.enabled || typeof window === 'undefined') return null;
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    if (!this.ctx) this.ctx = new C();
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }
  tone(f0, f1, dur = 0.09, type = 'sine', gain = 0.05) {
    const ac = this._ac(); if (!ac) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur);
  }
  click() { this.tone(620, 880, 0.045, 'triangle', 0.04); }
  stepDone() { this.tone(520, 780, 0.08, 'sine', 0.05); setTimeout(() => this.tone(780, 1040, 0.09, 'sine', 0.045), 65); }
  hydPush() { this.tone(190, 290, 0.14, 'sine', 0.045); }
  pedalSpray() { this.tone(920, 420, 0.12, 'triangle', 0.04); }
  cncCut(rpm = 2400) { this.tone(140 + rpm * 0.04, 155 + rpm * 0.04, 0.08, 'sawtooth', 0.025); }
  laserPulse() { this.tone(1180, 840, 0.05, 'sine', 0.03); }
  alarm() { this.tone(440, 280, 0.14, 'sawtooth', 0.06); }
}
export const cdAudio = new CdAudio();
