// Âm thanh động cơ 4 kì thực tế — Web Audio API tổng hợp theo tốc độ quay & trạng thái đánh lửa

export function createWaveAudio() {
  let ctx = null;
  let on = false;
  let noiseBuf = null;

  function ensureCtx() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const len = Math.floor(ctx.sampleRate * 0.14);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    return ctx;
  }

  function tone(freq, dur, type = 'triangle', gain = 0.06, endFreq = freq) {
    if (!on) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), now + dur);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(g).connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  return {
    get on() { return on; },
    setOn(v) {
      on = !!v;
      if (on) ensureCtx();
    },
    fire(rpm, knock = false) {
      if (!on) return;
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime;
      const base = 52 + Math.min(88, (rpm / 120) * 65);
      tone(base * 1.4, 0.13, 'sawtooth', 0.075, base * 0.52);
      if (noiseBuf) {
        const src = c.createBufferSource();
        src.buffer = noiseBuf;
        const filt = c.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = knock ? 2400 : 340;
        filt.Q.value = knock ? 3.5 : 1.1;
        const g = c.createGain();
        g.gain.setValueAtTime(knock ? 0.11 : 0.055, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        src.connect(filt).connect(g).connect(c.destination);
        src.start(now);
      }
      if (knock) tone(2950, 0.08, 'square', 0.05, 1850);
    },
    coastTick(rpm) {
      if (!on) return;
      tone(105 + Math.min(80, rpm * 0.7), 0.045, 'sine', 0.025, 68);
    },
    click() { tone(660, 0.035, 'triangle', 0.03, 520); },
    stepDone() {
      tone(523.25, 0.09, 'triangle', 0.045, 587.33);
      setTimeout(() => tone(783.99, 0.14, 'triangle', 0.05, 880), 75);
    },
    alarm() { tone(240, 0.14, 'sawtooth', 0.045, 190); },
  };
}
