// Từ dáng tay ra thao tác trên động cơ. Không vẽ gì ở đây: chỉ gọi các hàm của "may" (canh.js) nên chuột, cảm ứng và tay dùng chung một luật.
import {dist} from './cu_chi.js';

export class ThaoTac {
  constructor(may) { this.may = may; this.viec = null; this.tro = null; }
  nha(huy = false) {
    const v = this.viec; this.viec = null; if (!v) return;
    if (v.k === 'quay') this.may.nhaQuay(); else if (v.k === 'cam') this.may.nhaCum(v.ten, huy); else if (v.k === 'xoay') this.may.nhaXoay(); else if (v.k === 'bung') this.may.nhaBung(v.song);
  }
  // tay: [{id, dang:'xoe'|'chum'|'nam', chum:{x,y}, long:{x,y}, sanSang}]
  nhan(tay, now) {
    const m = this.may, chum = tay.filter((t) => t.dang === 'chum' && t.sanSang);
    let v = this.viec;
    if (v && v.k === 'cho') { if (!tay.some((t) => t.dang !== 'xoe')) this.viec = null; return; }
    if (chum.length >= 2 && (!v || v.k === 'bung' && !v.song || v.k === 'phong')) {
      const [a, b] = chum, g = {x: (a.chum.x + b.chum.x) / 2, y: (a.chum.y + b.chum.y) / 2}, d = Math.max(30, dist(a.chum, b.chum));
      if (!v || v.k !== 'phong') this.viec = {k: 'phong', d, g}; else { m.phong(d / v.d, g.x - v.g.x, g.y - v.g.y); v.d = d; v.g = g; }
      this.tro = null; m.tro(null); return;
    }
    if (v && v.k === 'phong') { this.viec = {k: 'cho'}; return; }
    if (v) {
      const t = tay.find((x) => x.id === v.id);
      if (!t || t.dang !== v.dang) { this.nha(); return; }
      const p = t.dang === 'nam' ? t.long : t.chum, dx = p.x - v.x, dy = p.y - v.y;
      if (v.k === 'xoay') m.xoay(dx, dy);
      else if (v.k === 'quay') m.quay(p, now);
      else if (v.k === 'cam') m.keoCum(v.ten, p);
      else if (v.k === 'bung') {
        const w = m.rong(), di = p.x - v.x0;
        if (!v.song && Math.abs(di) > w * 0.03) { v.song = true; v.x0 = p.x; v.k0 = m.mucBung(); m.batDauBung(); }
        else if (v.song) m.bung(v.k0 + di / (w * 0.32));
      }
      v.x = p.x; v.y = p.y; return;
    }
    const t = tay.find((x) => x.dang !== 'xoe' && x.sanSang);
    if (!t) { // chưa thao tác: báo trước sẽ cầm trúng cái gì
      let h = null; for (const x of tay) { h = m.trung(x.chum); if (h) break; } if (h !== this.tro) { this.tro = h; m.tro(h); } return;
    }
    const p = t.dang === 'nam' ? t.long : t.chum, chung = {id: t.id, dang: t.dang, x: p.x, y: p.y};
    if (t.dang === 'nam') { this.viec = {k: 'xoay', ...chung}; m.tro(null); this.tro = null; return; }
    const h = m.trung(p); this.tro = null;
    if (h === 'tayquay') { this.viec = {k: 'quay', ...chung}; m.batQuay(p); }
    else if (h) { this.viec = {k: 'cam', ten: h, ...chung}; m.batCum(h, p); }
    else { this.viec = {k: t.chuot ? 'xoay' : m.duoc && !m.duoc('bung') ? 'cho' : 'bung', x0: p.x, song: false, ...chung}; m.tro(null); }
  }
}
