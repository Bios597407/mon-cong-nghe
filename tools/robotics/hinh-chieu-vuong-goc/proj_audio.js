// Âm thanh tổng hợp Web Audio API offline cho Phòng Lab 1: đèn chiếu, bản lề 90°, đặt/gỡ khối, gia công và chấm bài.
export function createProjAudio() {
  let ctx = null, on = true;
  const ensure = () => {
    if (!on || typeof window === 'undefined') return null;
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext;
    return AC ? (ctx = new AC()) : null;
  };
  function tone(freq, dur, type = 'triangle', gain = 0.035, endFreq = freq) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime, osc = c.createOscillator(), g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(g).connect(c.destination);
    osc.start(now); osc.stop(now + dur + 0.015);
  }
  return {
    get enabled() { return on; },
    setOn(v) { on = !!v; if (on) ensure(); },
    click() { tone(620, 0.035, 'triangle', 0.025, 480); },
    shine(v) { tone(v === 'front' ? 520 : v === 'top' ? 620 : 720, 0.14, 'sine', 0.032, 880); },
    unfold(opening) { tone(opening ? 220 : 340, 0.16, 'triangle', 0.03, opening ? 360 : 210); },
    block(add) { tone(add ? 440 : 280, 0.055, 'triangle', 0.032, add ? 560 : 190); },
    mach() { tone(190, 0.09, 'sawtooth', 0.022, 130); },
    ok() { tone(523.25, 0.09, 'triangle', 0.04, 587.33); setTimeout(() => tone(783.99, 0.14, 'triangle', 0.045, 880), 75); },
    bad() { tone(240, 0.13, 'sawtooth', 0.03, 175); },
  };
}
