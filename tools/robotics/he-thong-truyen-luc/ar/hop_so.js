// Luật của li hợp, cần số và hai bàn tay. Toàn phép tính thuần (không đụng giao diện) nên kiểm thử được bằng node.
import {dist, palmOf} from '../../dong-co/ar/cu_chi.js';

// Khe chữ H nhìn từ ghế lái, đúng như hình khắc trên núm cần số: trên là đẩy về trước, dưới là kéo về sau.
// Rãnh ngang ở giữa là số N. Ba cột: 1–2 bên trái, 3–4 ở giữa, R bên phải (chỉ kéo về sau). Một nguồn với cảnh 3D: KHE trong st3_gearbox3d.js.
export const COT = [['1', '2'], ['3', '4'], [null, 'R']];
export const VITRI = {N: [0, 0], 1: [-1, -1], 2: [-1, 1], 3: [0, -1], 4: [0, 1], R: [1, 1]};
export const KHUNG = {rx: 1.5, ry: 0.78}; // nửa bề ngang bảng khe (theo L) và phần dư trên dưới (theo L)
const kep = (v, a, b) => Math.max(a, Math.min(b, v));
export const CAT = 0.78; // đạp quá mức này thì li hợp cắt hẳn, khớp computeClutchState của phòng Lab

export class HopSo {
  constructor(tin = () => {}) { this.tin = tin; this.so = 'N'; this.con = 0; this.giu = new Set(); this.x = 0; this.y = 0; this.dx = 0; this.dy = 0; this.cam = null; this.cot = 1; this.kepLuc = -1e9; this.ra = 0; this.phanh = false; this.cho = null; this.auto = null; this.t = 0; }
  dap(ai, on = true) { if (on) this.giu.add(ai); else this.giu.delete(ai); }
  get catHet() { return this.con >= CAT; }
  dat(so) { if (so === this.so) return; const cu = this.so; this.so = so; if (so !== 'N') this.tin('vao', so); else this.tin('ra', cu); }
  // Gài thẳng một tay số (nút bấm, phím): vẫn phải đạp li hợp trước
  den(so) { if (so === this.so) return true; if (!this.catHet) { this.bao(); return false; } if (!this.duoc(so)) { this.cho = so; return false; } this.cho = null; this.dat(so); this.cot = VITRI[so][0] + 1; return true; }
  // Tiến sang lùi (hoặc lùi sang tiến): xe phải dừng hẳn. ra = tốc độ trục ra do cảnh 3D báo về, vòng/phút, dương là tiến.
  duoc(so) { const nguoc = so === 'R' ? this.ra > 25 : so !== 'N' && this.ra < -25; if (nguoc && !this.phanh) { this.phanh = true; this.tin('phanh', so); } return !nguoc; }
  bao() { if (this.t - this.kepLuc > 1.2) { this.kepLuc = this.t; this.tin('kep'); } }
  // Máy tự làm đủ ba bước: đạp, gạt, nhả (hiện đáp án, ra lệnh bằng giọng nói)
  tuDong(so) { this.cam = null; if (so === this.so) return; this.auto = {so, b: 0, t: 0}; this.dap('auto'); }
  /* Bảng khe số đứng yên trên màn hình: khe = {x, y, L, Ly} do trang đặt, không bao giờ chạy theo tay; chỉ núm vàng chạy trong khe.
     Chụm trúng núm: núm bám đúng dưới ngón tay. Chụm ở xa: núm đi theo quãng tay kéo (xa = true). */
  khung() { return this.khe || this.cam?.k; }
  num() { const k = this.khung(); return k && {x: k.x + this.x * k.L, y: k.y + this.y * k.Ly}; }
  bat(p, L = 80) {
    const [x, y] = VITRI[this.so], k = this.khe || {x: p.x - x * L, y: p.y - y * L * 0.85, L, Ly: L * 0.85}, ox = k.x + x * k.L - p.x, oy = k.y + y * k.Ly - p.y;
    this.auto = null; this.dap('auto', false); this.cam = {k, ox, oy, xa: Math.hypot(ox, oy) > k.L * 0.6}; this.cot = x + 1;
  }
  keo(p) {
    const c = this.cam; if (!c) return; const k = this.khung(), L = k.L, Ly = k.Ly, vt = VITRI[this.so];
    if (!c.xa) { c.ox *= 0.75; c.oy *= 0.75; }
    let u = (p.x + c.ox - k.x) / L, v = (p.y + c.oy - k.y) / Ly;
    if (!this.catHet) { // răng còn chịu lực: cần chỉ nhúc nhích
      const du = u - vt[0], dv = v - vt[1]; this.dx = vt[0] + 0.12 * Math.tanh(du); this.dy = vt[1] + 0.12 * Math.tanh(dv);
      if (Math.hypot(du, dv) > 0.5) this.bao(); return;
    }
    // kéo từ xa mà tay đi quá đà: bù phần thừa vào khoảng cách tay tới núm, để kéo ngược lại là núm đi ngay. Bảng vẫn đứng yên.
    if (c.xa) { const a = kep(u, -1.15, 1.15), b = kep(v, -1.2, 1.2); c.ox += (a - u) * L; c.oy += (b - v) * Ly; u = a; v = b; }
    if (this.so !== 'N' && Math.abs(v) > 0.5 && Math.sign(v) === vt[1]) { if (c.xa) c.ox += (vt[0] - u) * L; this.cot = vt[0] + 1; this.dx = vt[0]; this.dy = kep(v, -1, 1); return; } // đang trong số: chỉ đi dọc khe
    const h = this.cot; this.cot = u < (h === 0 ? -0.4 : -0.55) ? 0 : u > (h === 2 ? 0.4 : 0.55) ? 2 : 1;
    const so = COT[this.cot][v < 0 ? 0 : 1]; if (!so) v = Math.max(v, -0.3); let vao = so && Math.abs(v) > 0.72; if (vao && !this.duoc(so)) { vao = false; v = Math.sign(v) * 0.5; } // xe chưa dừng: cần bị giữ lại trước cửa khe
    if (vao) this.dat(so); else this.dat('N');
    this.dx = Math.abs(v) > 0.35 ? this.cot - 1 : kep(u, -1, 1); this.dy = kep(v, -1, 1);
  }
  nha() { this.cam = null; }
  buoc(dt) {
    this.t += dt; if (this.phanh && Math.abs(this.ra) < 5) this.phanh = false; if (this.cho && (!this.catHet || this.cam || this.auto)) this.cho = null; else if (this.cho && this.duoc(this.cho)) this.den(this.cho); const di = this.giu.size > 0; this.con = kep(this.con + (di ? dt / 0.22 : -dt / 0.55), 0, 1); // đạp nhanh, nhả từ từ
    const a = this.auto; if (a) { a.t += dt; if (a.b === 0 && this.catHet && a.t > 0.35 && this.duoc(a.so)) { this.dat(a.so); a.b = 1; a.t = 0; } else if (a.b === 1 && a.t > 0.45) { this.dap('auto', false); this.auto = null; } }
    if (!this.cam) [this.dx, this.dy] = VITRI[this.so]; const k = 1 - Math.exp(-dt * 18), lech = Math.abs(this.dx - this.x) > 0.04; // cần chỉ sang ngang được ở rãnh giữa
    if (lech && Math.abs(this.y) > 0.06) this.y += (0 - this.y) * k; else { this.x += (this.dx - this.x) * k; this.y += ((lech ? 0 : this.dy) - this.y) * k; }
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
    const n = this.m.num(), r = Math.max(this.m.rNum(), t.p ? palmOf(t.p) * 0.9 : 0), k = this.hop.khe, trong = k && t.dang === 'chum' && this.m.hienKhe?.() !== false && Math.abs(p.x - k.x) < k.L * KHUNG.rx && Math.abs(p.y - k.y) < k.Ly + k.L * KHUNG.ry, con = this.co('con') !== null, can = this.co('can') !== null;
    if (!can && (trong || dist(n, p) < r)) return 'can'; if (t.chuot) return this.co('xoay') === null ? 'xoay' : null;
    if (t.dang === 'nam' && !con && !can) return 'xoay';
    if (con) return can ? null : 'can'; if (can) return 'con';
    return p.x < (this.m.giua?.() ?? n.x - r * 0.3) ? 'con' : 'can';
  }
}
