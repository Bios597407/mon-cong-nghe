// Luật của li hợp, cần số và hai bàn tay. Toàn phép tính thuần (không đụng giao diện) nên kiểm thử được bằng node.
import {dist, palmOf} from '../../dong-co/ar/cu_chi.js';

// Đường đi của cần số, nhìn từ mặt trước: ba hàng, trái và phải. Hàng trên 1–2, hàng giữa 3–4, hàng dưới chỉ có R.
export const HANG = [['1', '2'], ['3', '4'], [null, 'R']];
export const VITRI = {N: [0, 0], 1: [-1, -1], 2: [1, -1], 3: [-1, 0], 4: [1, 0], R: [1, 1]};
const kep = (v, a, b) => Math.max(a, Math.min(b, v));
export const CAT = 0.78; // đạp quá mức này thì li hợp cắt hẳn, khớp computeClutchState của phòng Lab

export class HopSo {
  constructor(tin = () => {}) { this.tin = tin; this.so = 'N'; this.con = 0; this.giu = new Set(); this.x = 0; this.y = 0; this.dx = 0; this.dy = 0; this.cam = null; this.hang = 1; this.kepLuc = -1e9; this.auto = null; this.t = 0; }
  dap(ai, on = true) { if (on) this.giu.add(ai); else this.giu.delete(ai); }
  get catHet() { return this.con >= CAT; }
  dat(so) { if (so === this.so) return; const cu = this.so; this.so = so; if (so !== 'N') this.tin('vao', so); else this.tin('ra', cu); }
  // Gài thẳng một tay số (nút bấm, phím): vẫn phải đạp li hợp trước
  den(so) { if (so === this.so) return true; if (!this.catHet) { this.bao(); return false; } this.dat(so); this.hang = VITRI[so][1] + 1; return true; }
  bao() { if (this.t - this.kepLuc > 1.2) { this.kepLuc = this.t; this.tin('kep'); } }
  // Máy tự làm đủ ba bước: đạp, gạt, nhả (hiện đáp án, ra lệnh bằng giọng nói)
  tuDong(so) { this.cam = null; if (so === this.so) return; this.auto = {so, b: 0, t: 0}; this.dap('auto'); }
  // L: quãng tay đi từ giữa tới hết một số (px)
  bat(p, L) { const [x, y] = VITRI[this.so]; this.auto = null; this.dap('auto', false); this.cam = {L, ax: p.x - x * L, ay: p.y - y * L * 0.85}; this.hang = y + 1; }
  keo(p) {
    const c = this.cam; if (!c) return; const L = c.L, Ly = L * 0.85, vt = VITRI[this.so];
    let u = (p.x - c.ax) / L, v = (p.y - c.ay) / Ly;
    if (!this.catHet) { // răng còn chịu lực: cần chỉ nhúc nhích
      const du = u - vt[0], dv = v - vt[1]; this.dx = vt[0] + 0.12 * Math.tanh(du); this.dy = vt[1] + 0.12 * Math.tanh(dv);
      if (Math.hypot(du, dv) > 0.5) this.bao(); return;
    }
    // tay đi quá đà thì dời gốc theo, để kéo ngược lại là cần đi ngay
    if (Math.abs(u) > 1.15) { const s = Math.sign(u) * 1.15; c.ax = p.x - s * L; u = s; } if (Math.abs(v) > 1.2) { const s = Math.sign(v) * 1.2; c.ay = p.y - s * Ly; v = s; }
    if (this.so !== 'N' && Math.abs(u) > 0.5 && Math.sign(u) === vt[0]) { c.ay = p.y - vt[1] * Ly; this.hang = vt[1] + 1; this.dx = kep(u, -1, 1); this.dy = vt[1]; return; } // đang trong số: chỉ đi dọc khe
    const h = this.hang; this.hang = v < (h === 0 ? -0.4 : -0.55) ? 0 : v > (h === 2 ? 0.4 : 0.55) ? 2 : 1;
    const ben = u < 0 ? 0 : 1, so = HANG[this.hang][ben]; if (!so) u = Math.max(u, -0.3);
    if (so && Math.abs(u) > 0.72) this.dat(so); else this.dat('N');
    this.dx = kep(u, -1, 1); this.dy = Math.abs(u) > 0.35 ? this.hang - 1 : kep(v, -1, 1);
  }
  nha() { this.cam = null; }
  buoc(dt) {
    this.t += dt; const di = this.giu.size > 0; this.con = kep(this.con + (di ? dt / 0.22 : -dt / 0.55), 0, 1); // đạp nhanh, nhả từ từ
    const a = this.auto; if (a) { a.t += dt; if (a.b === 0 && this.catHet && a.t > 0.35) { this.dat(a.so); a.b = 1; a.t = 0; } else if (a.b === 1 && a.t > 0.45) { this.dap('auto', false); this.auto = null; } }
    if (!this.cam) [this.dx, this.dy] = VITRI[this.so]; const k = 1 - Math.exp(-dt * 18); this.x += (this.dx - this.x) * k; this.y += (this.dy - this.y) * k;
  }
}

/* Hai bàn tay làm hai việc cùng lúc. Người đứng xa camera không với tới mép ảnh, nên không bắt chụm trúng bàn đạp:
   tay ở nửa trái chụm lại là đạp li hợp; tay kia, hoặc tay ở gần núm, là cầm cần số. Đã có một tay giữ việc này thì tay thứ hai nhận việc còn lại. */
const TRE = {con: 1200, can: 700}; // máy mất dấu tay chớp nhoáng: giữ nguyên thêm chừng này (ms)
export class HaiTay {
  constructor(hop, m) { this.hop = hop; this.m = m; this.viec = new Map(); }
  co(k) { for (const [id, v] of this.viec) if (v.k === k) return id; return null; }
  bo(id) { const v = this.viec.get(id); if (!v) return; this.viec.delete(id); if (v.k === 'con') this.hop.dap('tay', false); else if (v.k === 'can') this.hop.nha(); }
  boHet() { for (const id of [...this.viec.keys()]) this.bo(id); }
  nhan(tay, now) {
    const thay = new Set(tay.map((t) => t.id));
    for (const [id, v] of [...this.viec]) if (!thay.has(id) && (v.chuot || now - v.luc > (TRE[v.k] || 0))) this.bo(id);
    for (const t of tay) {
      const p = t.dang === 'nam' ? t.long : t.chum; let v = this.viec.get(t.id);
      if (t.dang === 'xoe') { if (v) this.bo(t.id); continue; }
      if (!v) { // bàn tay vừa mất dấu hiện lại với số hiệu khác: nhận lại việc cũ
        const co = t.p ? palmOf(t.p) : 0; for (const [id, w] of this.viec) if (!thay.has(id) && dist(w, p) < co * 2.2) { this.viec.delete(id); this.viec.set(t.id, w); v = w; v.dang = ''; break; }
      }
      if (!v) { if (!t.sanSang) continue; const k = this.chon(t, p); if (!k) continue; v = {k, ox: 0, oy: 0, dang: t.dang, chuot: !!t.chuot, x: p.x, y: p.y}; this.viec.set(t.id, v); if (k === 'con') this.hop.dap('tay'); else if (k === 'can') this.hop.bat(p, t.p ? kep(palmOf(t.p) * 1.5, 42, 170) : 52); }
      if (v.dang !== t.dang) { v.ox = v.x - p.x; v.oy = v.y - p.y; v.dang = t.dang; } // đang chụm mà máy đọc ra nắm, hoặc ngược lại: không giật cần
      const x = p.x + v.ox, y = p.y + v.oy; if (v.k === 'can') this.hop.keo({x, y}); else if (v.k === 'xoay') this.m.xoay(x - v.x, y - v.y);
      v.x = x; v.y = y; v.luc = now;
    }
  }
  chon(t, p) {
    const n = this.m.num(), r = Math.max(this.m.rNum(), t.p ? palmOf(t.p) * 0.9 : 0), con = this.co('con') !== null, can = this.co('can') !== null;
    if (!can && dist(n, p) < r) return 'can'; if (t.chuot) return this.co('xoay') === null ? 'xoay' : null;
    if (t.dang === 'nam' && !con && !can) return 'xoay';
    if (con) return can ? null : 'can'; if (can) return 'con';
    return p.x < n.x - r * 0.3 ? 'con' : 'can';
  }
}
