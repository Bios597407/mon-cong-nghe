// Bộ tổng hợp âm thanh cơ học WebAudio 0 KB & Quản lí Phòng Giám Định Mù 8 mẫu chuẩn SGK (Bài 4–6).
import {BY_ID} from './materials_db.js';
import {probeMystery} from './physics.js';

let ctx = null;
function getCtx() {
  if (ctx) return ctx;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  try { ctx = new AC(); } catch { return null; }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.14, freqEnd = null, delay = 0) {
  const c = getCtx(); if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const t0 = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (freqEnd) o.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

export const audio = {
  enabled: true,
  snap(isBrittle) {
    if (!this.enabled) return;
    if (isBrittle) { tone(1450, 0.09, 'sawtooth', 0.22, 180); tone(620, 0.12, 'square', 0.12, 110, 0.015); }
    else { tone(240, 0.22, 'triangle', 0.18, 72); }
  },
  hammer(mat) {
    if (!this.enabled || !mat) return;
    if (mat.soundTone === 'ring') { tone(920, 0.40, 'sine', 0.13); tone(1840, 0.32, 'sine', 0.07); }
    else if (mat.soundTone === 'soft') { tone(125, 0.12, 'sine', 0.15, 65); }
    else { tone(240, 0.11, 'triangle', 0.17, 95); }
  },
  recover() {
    if (!this.enabled) return;
    tone(523, 0.13, 'sine', 0.12, null, 0);
    tone(659, 0.15, 'sine', 0.12, null, 0.08);
    tone(784, 0.22, 'sine', 0.14, null, 0.16);
  },
  probe(positive) {
    if (!this.enabled) return;
    tone(positive ? 880 : 320, 0.10, 'sine', 0.10);
  },
  alarm() {
    if (!this.enabled) return;
    tone(620, 0.11, 'sawtooth', 0.12); tone(440, 0.14, 'sawtooth', 0.12, null, 0.12);
  },
};

export const MYSTERY_POOL = ['gang_xam', 'thep_c45', 'hop_kim_nhom', 'hop_kim_dong', 'nhua_nhiet_deo', 'nhua_nhiet_ran', 'cao_su', 'fgm', 'nitinol'];

export function createMysteryCase(idx = 0) {
  const secretId = MYSTERY_POOL[((idx % MYSTERY_POOL.length) + MYSTERY_POOL.length) % MYSTERY_POOL.length];
  return {idx, secretId, clues: {}, guessId: null, solved: false};
}

export function runMysteryProbe(mCase, tool) {
  const mat = BY_ID[mCase.secretId];
  const res = probeMystery(mat, tool);
  mCase.clues[tool] = res;
  audio.probe(res.positive);
  return res;
}

export function checkMysteryGuess(mCase, guessId) {
  mCase.guessId = guessId;
  mCase.solved = guessId === mCase.secretId;
  const real = BY_ID[mCase.secretId], pick = BY_ID[guessId];
  if (mCase.solved) {
    audio.recover();
    return {ok: true, msg: `🎉 PHÁ ÁN CHÍNH XÁC! Mẫu ẩn danh #${mCase.idx + 1} chính là ${real.name} (${real.formula}) — đã mở khóa hồ sơ thật!`};
  }
  return {ok: false, msg: `CHƯA ĐÚNG (${pick ? pick.short : ''}): Đối chiếu lại manh mối Từ tính, Dẫn điện LED, Khối lượng riêng ρ & Phản ứng búa/nhiệt!`};
}
