// Nhận dáng tay từ 21 điểm bàn tay. Toàn phép tính thuần (không đụng giao diện) nên kiểm thử được bằng node.
// Mọi ngưỡng là TỈ LỆ so với chính bàn tay, vì vậy đứng gần hay xa camera đều dùng chung một bộ số.
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const palmOf = (p) => Math.max(dist(p[0], p[9]), dist(p[5], p[17]) * 1.35, 1e-6);

export const NGUONG = {chumVao: 0.30, chumRa: 0.48, namVoi: 1.14, namRa: 1.28, giuVao: 90, giuRa: 120, moTruoc: 220, matDau: 380};

// was: dáng đang dùng của chính bàn tay này; ngưỡng ra rộng hơn ngưỡng vào để không nhấp nháy ở ranh giới
export function dang(p, was) {
  const palm = palmOf(p), voi = dist(p[8], p[0]) / palm, khe = dist(p[4], p[8]) / palm;
  const co = [12, 16, 20].filter((t) => dist(p[t], p[0]) < dist(p[t - 2], p[0]) * (was === 'nam' ? 1.1 : 1.02)).length;
  const troCo = dist(p[8], p[0]) < dist(p[6], p[0]) * (was === 'nam' ? 1.12 : 1.04);
  // Nắm tay: cả ngón trỏ cũng gập về lòng bàn tay. Chụm ngón: đầu ngón trỏ vẫn vươn ra xa cổ tay.
  if (co >= 2 && troCo && voi < (was === 'nam' ? NGUONG.namRa : NGUONG.namVoi)) return 'nam';
  if (khe < (was === 'chum' ? NGUONG.chumRa : NGUONG.chumVao)) return 'chum';
  return 'xoe';
}

// Lọc rung One Euro (Casiez 2012): tay đứng yên thì lọc mạnh, tay đi nhanh thì bám sát
export class MotEuro {
  constructor(min = 1.5, beta = 0.012) { this.min = min; this.beta = beta; this.v = null; this.d = 0; }
  a(fc, dt) { const r = 2 * Math.PI * fc * dt; return r / (r + 1); }
  loc(x, dt) {
    if (this.v === null) { this.v = x; return x; }
    const dx = (x - this.v) / dt; this.d += this.a(1, dt) * (dx - this.d);
    this.v += this.a(this.min + this.beta * Math.abs(this.d), dt) * (x - this.v); return this.v;
  }
}
class Diem { constructor() { this.x = new MotEuro(); this.y = new MotEuro(); } loc(p, dt) { return {x: this.x.loc(p.x, dt), y: this.y.loc(p.y, dt)}; } }

// Theo dõi tối đa hai bàn tay qua các khung hình
export class TheoTay {
  constructor() { this.ds = []; this.truoc = 0; this.so = 0; }
  xoa() { this.ds = []; }
  nhan(list, now, rong = 1280) {
    const dt = Math.min(0.2, Math.max(0.008, (now - this.truoc) / 1000)); this.truoc = now;
    // Bộ nhận diện đôi khi báo một bàn tay thành hai: bỏ bản trùng
    list = list.filter((p, i) => !list.slice(0, i).some((o) => dist(o[9], p[9]) < Math.max(palmOf(p), palmOf(o)) * 0.6));
    if (list.length > 2) { // lớp đông: theo hai bàn tay lớn nhất, ưu tiên tay đang theo
      const lon = (p) => palmOf(p) * (this.ds.some((t) => dist(t.p[9], p[9]) < palmOf(p)) ? 1.5 : 1);
      list = list.slice().sort((a, b) => lon(b) - lon(a)).slice(0, 2);
    }
    const cu = this.ds.slice(), moi = [];
    const cap = []; list.forEach((p, i) => cu.forEach((t, j) => cap.push([dist(t.p[9], p[9]), i, j])));
    cap.sort((a, b) => a[0] - b[0]);
    const tay = new Array(list.length).fill(null), dung = new Set();
    for (const [d, i, j] of cap) if (!tay[i] && !dung.has(j) && d < Math.max(rong * 0.16, palmOf(list[i]) * 1.6)) { tay[i] = cu[j]; dung.add(j); }
    list.forEach((p, i) => {
      const t = tay[i] || {id: ++this.so, dang: 'xoe', thu: 'xoe', tu: now, xoeMs: 0, sanSang: false, fChum: new Diem(), fLong: new Diem()};
      const d = dang(p, t.dang);
      if (d !== t.thu) { t.thu = d; t.tu = now; }
      if (t.thu !== t.dang && now - t.tu >= (t.dang === 'xoe' ? NGUONG.giuVao : NGUONG.giuRa)) t.dang = t.thu;
      // Chỉ nhận lệnh từ bàn tay ĐÃ mở ra trước đó: tay nắm sẵn, tay cầm phấn hay chắp lại lúc giảng thì bỏ qua
      if (t.dang === 'xoe' && d === 'xoe') { t.xoeMs += dt * 1000; if (t.xoeMs >= NGUONG.moTruoc) t.sanSang = true; }
      t.chum = t.fChum.loc({x: (p[4].x + p[8].x) / 2, y: (p[4].y + p[8].y) / 2}, dt);
      t.long = t.fLong.loc({x: (p[0].x + p[5].x + p[9].x + p[17].x) / 4, y: (p[0].y + p[5].y + p[9].y + p[17].y) / 4}, dt);
      t.khe = dist(p[4], p[8]) / palmOf(p); t.p = p; t.thay = now; moi.push(t);
    });
    cu.forEach((t, j) => { if (!dung.has(j) && now - t.thay < NGUONG.matDau) moi.push(t); }); // mất dấu chớp nhoáng thì giữ nguyên
    this.ds = moi; return moi;
  }
}

/* Tay ở xa: bộ nhận diện thu ảnh về 192 điểm nên bàn tay của người đứng cách 2–3 m chỉ còn vài điểm ảnh.
   Cách xử lí: chưa thấy tay thì lần lượt soi từng vùng phóng to; thấy ở vùng nào thì giữ vùng đó. */
const VUNG = [[0, 0, 1], [0.25, 0.1, 0.5], [0, 0.1, 0.5], [0.5, 0.1, 0.5], [0.25, 0.4, 0.5]];
export class SoiXa {
  constructor() { this.i = 0; this.v = VUNG[0]; this.trat = 0; this.khoa = false; }
  // tra: danh sách tay theo toạ độ 0..1 của vùng đang soi; trả về toạ độ 0..1 của cả ảnh
  doi(tra) {
    const [x, y, s] = this.v, ra = tra.map((p) => p.map((q) => ({x: x + q.x * s, y: y + q.y * s})));
    if (ra.length) {
      this.khoa = true; this.trat = 0;
      const lon = Math.max(...ra.map((p) => Math.max(...p.map((q) => q.y)) - Math.min(...p.map((q) => q.y))));
      if (s < 1 && lon > 0.36) this.dat([0, 0, 1]); // người dạy tiến lại gần: về cả ảnh
      else {
        const xs = ra.flat().map((q) => q.x), ys = ra.flat().map((q) => q.y), l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys);
        const cx = (l + r) / 2, cy = (t + b) / 2, c = (v) => Math.max(0, Math.min(0.5, v - 0.25));
        if (s === 1 && lon < 0.13 && r - l < 0.42) this.dat([c(cx), c(cy), 0.5]);
        else if (s < 1 && (l < x + 0.03 || r > x + s - 0.03 || t < y + 0.02 || b > y + s - 0.02)) this.dat(r - l > 0.42 ? [0, 0, 1] : [c(cx), c(cy), 0.5]);
      }
    } else if (++this.trat > (this.khoa ? 10 : 5)) { this.khoa = false; this.i = (this.i + 1) % VUNG.length; this.dat(VUNG[this.i]); }
    return ra;
  }
  dat(v) { this.v = v; this.trat = 0; }
}
