// Kiểm thử phần tính toán: node tools/robotics/dong-co/ar/test_cam_tay.mjs
import assert from 'node:assert'; import {dang, TheoTay, SoiXa, NGUONG} from './cu_chi.js'; import {hieu} from './loi_noi.js'; import {PHA, BANG} from './kich_ban.js';
// Bàn tay giả: cỡ s (cổ tay tới gốc ngón giữa), nghiêng a độ
export function tay(kieu, cx, cy, s = 90, a = 0, khe = 0.15) {
  const goc = [[-0.45, 0.72], [-0.32, 1], [0, 1.02], [0.28, 0.95], [0.5, 0.82]], P = Array(21); P[0] = [0, 0];
  const cong = {xoe: [1.25, 1.5, 1.72], nam: [1.12, 0.92, 0.72]}; const ngon = (i, k) => { const [x, y] = goc[i], l = Math.hypot(x, y); return cong[k].map((q) => [x * q / l * (k === 'xoe' ? 1.08 : 0.9), y * q / l * 1]); };
  P[1] = [-0.3, 0.25]; P[2] = [-0.5, 0.5];
  for (let i = 1; i < 5; i++) { P[1 + i * 4] = goc[i]; const n = ngon(i, kieu === 'nam' ? 'nam' : 'xoe'); n.forEach((q, j) => { P[2 + i * 4 + j] = q; }); }
  if (kieu === 'chum') { P[6] = [-0.42, 1.3]; P[7] = [-0.55, 1.36]; P[8] = [-0.66, 1.3]; P[3] = [-0.64, 0.85]; P[4] = [-0.66 - khe, 1.27]; }
  else if (kieu === 'nam') { P[3] = [-0.35, 0.75]; P[4] = [-0.1, 0.82]; } else { P[3] = [-0.75, 0.75]; P[4] = [-0.98, 0.95]; }
  const r = a * Math.PI / 180, m = kieu === 'nam' ? [0.02, 0.72] : [(P[4][0] + P[8][0]) / 2, (P[4][1] + P[8][1]) / 2];
  return P.map(([x, y]) => { x -= m[0]; y -= m[1]; return {x: cx + (x * Math.cos(r) - y * Math.sin(r)) * s, y: cy - (x * Math.sin(r) + y * Math.cos(r)) * s}; });
}
if (process.argv[1]?.endsWith('test_cam_tay.mjs')) {
  let n = 0; const T = (ten, f) => { f(); n++; console.log('đạt:', ten); };
  T('nhận đúng ba dáng ở mọi cỡ và góc nghiêng', () => { for (const s of [18, 40, 90, 220]) for (const a of [-60, -30, 0, 30, 60]) for (const k of ['xoe', 'chum', 'nam']) assert.equal(dang(tay(k, 500, 300, s, a), 'xoe'), k, `${k} cỡ ${s} nghiêng ${a}`); });
  const chay = (tt, ds, ms, t0) => { let t = t0; for (; t < t0 + ms; t += 33) tt.nhan(ds(t), t); return t; };
  T('tay nắm sẵn từ đầu thì không được nhận lệnh', () => { const tt = new TheoTay(); chay(tt, () => [tay('nam', 400, 300)], 1500, 1000); assert.equal(tt.ds[0].dang, 'nam'); assert.equal(tt.ds[0].sanSang, false); });
  T('xoè tay trước rồi nắm thì nhận', () => { const tt = new TheoTay(); let t = chay(tt, () => [tay('xoe', 400, 300)], 400, 1000); chay(tt, () => [tay('nam', 400, 300)], 300, t); assert.ok(tt.ds[0].sanSang && tt.ds[0].dang === 'nam'); });
  T('một khung nhận sai không làm rơi vật đang cầm', () => { const tt = new TheoTay(); let t = chay(tt, () => [tay('xoe', 400, 300)], 400, 1000); t = chay(tt, () => [tay('chum', 400, 300)], 300, t); tt.nhan([tay('xoe', 400, 300)], t); assert.equal(tt.ds[0].dang, 'chum'); tt.nhan([tay('chum', 400, 300)], t + 33); assert.equal(tt.ds[0].dang, 'chum'); });
  T('mất dấu ngắn thì giữ, mất lâu thì bỏ', () => { const tt = new TheoTay(); let t = chay(tt, () => [tay('xoe', 400, 300)], 400, 1000); const id = tt.ds[0].id; tt.nhan([], t); tt.nhan([], t + 200); assert.equal(tt.ds.length, 1); tt.nhan([tay('xoe', 410, 300)], t + 250); assert.equal(tt.ds[0].id, id); tt.nhan([], t + 250 + NGUONG.matDau + 50); assert.equal(tt.ds.length, 0); });
  T('hai tay đi ngang qua nhau vẫn đúng người đúng tay', () => { const tt = new TheoTay(); let t = 1000, a, b; for (let i = 0; i <= 40; i++, t += 33) { tt.nhan([tay('xoe', 300 + i * 15, 200), tay('xoe', 900 - i * 15, 460)].sort(() => (i % 2 ? 1 : -1)), t); if (!i) { a = tt.ds.find((x) => x.long.y < 350).id; b = tt.ds.find((x) => x.long.y > 350).id; } } assert.equal(tt.ds.find((x) => x.long.y < 350).id, a); assert.equal(tt.ds.find((x) => x.long.y > 350).id, b); });
  T('một bàn tay bị báo hai lần thì chỉ tính một', () => { const tt = new TheoTay(); tt.nhan([tay('chum', 400, 300), tay('chum', 412, 304)], 1000); assert.equal(tt.ds.length, 1); });
  T('tay rung nhẹ được lọc, tay đi nhanh thì bám sát', () => { const tt = new TheoTay(); let t = 1000, mx = 0; for (let i = 0; i < 60; i++, t += 33) { tt.nhan([tay('xoe', 400 + (i % 2 ? 3 : -3), 300)], t); if (i > 20) mx = Math.max(mx, Math.abs(tt.ds[0].chum.x - 400)); } assert.ok(mx < 1.6, 'rung còn ' + mx); for (let i = 0; i < 20; i++, t += 33) tt.nhan([tay('xoe', 400 + i * 25, 300)], t); assert.ok(875 - tt.ds[0].chum.x < 45, 'trễ ' + (875 - tt.ds[0].chum.x)); });
  T('không thấy tay thì lần lượt soi vùng phóng to, thấy thì giữ vùng', () => { const s = new SoiXa(); const v0 = s.v; for (let i = 0; i < 8; i++) s.doi([]); assert.notEqual(s.v, v0); assert.equal(s.v[2], 0.5); const v = s.v, r = s.doi([Array(21).fill({x: 0.5, y: 0.5}).map((p, i) => ({x: 0.45 + i * 0.004, y: 0.45 + i * 0.005}))]); assert.equal(s.v, v); assert.ok(Math.abs(r[0][0].x - (v[0] + 0.225)) < 1e-9); });
  T('hiểu lệnh nói', () => {
    const C = {'nổ máy': 'no', 'cho máy chạy đi': 'no', 'dừng lại': 'dung', 'tắt máy': 'dung', 'cắt đôi động cơ': 'vo,cat', 'nhìn xuyên': 'vo,trong', 'bung ra': 'bung,1', 'tháo rời động cơ': 'bung,1', 'ráp lại': 'bung,0', 'lắp ráp': 'bung,0', 'rút bugi': 'rutbugi', 'tháo bu gi ra': 'rutbugi', 'lắp bugi vào': 'lapbugi', 'kì 3': 'ki,3', 'kỳ hai': 'ki,2', 'kì nổ': 'ki,3', 'kì cháy': 'ki,3', 'xoay sang trái': 'xoay,trai', 'xoay qua bên phải': 'xoay,phai', 'pít tông': 'cum,pitong', 'thanh truyền': 'cum,truyen', 'trục khuỷu': 'cum,khuyu', 'làm lại': 'lai', 'pha 3': 'pha,3', 'sang pha hai': 'pha,2', 'pha năm': 'pha,5', 'hiện đáp án': 'dapan', 'câu tiếp theo': 'tiep', 'câu trước': 'lui'};
    for (const k in C) assert.equal(String(hieu(k)), C[k], k);
    for (const k of ['đúng rồi', 'em dùng tay phải', 'các em nhìn lên bảng', 'hôm nay chúng ta học bài mới', 'khi pít tông đi xuống thì xupap nạp mở ra để hút hoà khí', '']) assert.equal(hieu(k), null, k);
  });
  T('kịch bản đúng bản đã duyệt: 5 pha, 45 phút, 21 câu', () => { assert.deepEqual(PHA.map((p) => p.phut), [5, 7, 15, 10, 8]); assert.deepEqual(PHA.map((p) => p.cau.filter((c) => !c.chot).length), [3, 3, 8, 3, 4]); assert.equal(BANG.filter((r) => r[4] === 'Có').length, 1); });
  console.log(`XONG: ${n} phép thử đều đạt`);
}
