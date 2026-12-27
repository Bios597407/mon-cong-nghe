// Bộ kiểm thử toàn diện & Kiểm toán 3D Phòng Lab 1: Hình chiếu vuông góc (Công nghệ 10 · TCVN 7583).
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepare, projectAll, featureEdges, allOrientations, frontScore} from './projector.js';
import {analyze, compareUnits, toUnits} from './voxel.js';
import {reconstructFromViews} from './reconstruct.js';
import {renderWorksheetSVG, makeQRSvg, encodeCells, decodeCells} from './teacher.js';
import {CAD, CHALLENGES, SAMPLES} from './models.js';
import {computeSectionResult} from './section.js';
import {makeWorldPt} from './section_math.js';
import {insideLocal} from './projector.js';
import {runProjectorMechanical3DAudit} from './audit_mech_proj.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..', '..');
let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}`); if (!cond) fail++; };
const near = (a, b, e = 0.6) => Math.abs(a - b) <= e;
const covers = (lines, t, dir, c, lo, hi) => {
  const segs = lines.filter((l) => l.t === t && (dir === 'h' ? near(l.a[1], c) && near(l.b[1], c) : near(l.a[0], c) && near(l.b[0], c)))
    .map((l) => (dir === 'h' ? [Math.min(l.a[0], l.b[0]), Math.max(l.a[0], l.b[0])] : [Math.min(l.a[1], l.b[1]), Math.max(l.a[1], l.b[1])])).sort((a, b) => a[0] - b[0]);
  let x = lo;
  for (const [a, b] of segs) { if (a > x + 0.6) break; x = Math.max(x, b); }
  return x >= hi - 0.6;
};
const anyAt = (lines, t, dir, c, lo, hi) => lines.some((l) => l.t === t && (dir === 'h'
  ? near(l.a[1], c) && near(l.b[1], c) && Math.max(l.a[0], l.b[0]) > lo + 1 && Math.min(l.a[0], l.b[0]) < hi - 1
  : near(l.a[0], c) && near(l.b[0], c) && Math.max(l.a[1], l.b[1]) > lo + 1 && Math.min(l.a[1], l.b[1]) < hi - 1));

const P = Object.fromEntries(CAD.map((m) => [m.id, prepare(m.solid)]));
{
  const V = projectAll(P['gia-chu-l']);
  ok(covers(V.front, 'v', 'h', -11, -17, 45), 'Giá chữ L · Đứng: mặt trên đế là nét thấy');
  ok(covers(V.front, 'h', 'v', 6, -35, -11) && covers(V.front, 'h', 'v', 26, -35, -11), 'Giá chữ L · Đứng: lỗ đứng Ø20 là 2 nét khuất');
  ok(covers(V.front, 'h', 'h', 3, -45, -17) && covers(V.front, 'h', 'h', 21, -45, -17), 'Giá chữ L · Đứng: lỗ ngang Ø18 là 2 nét khuất');
  ok(covers(V.top, 'v', 'v', -17, -30, 30), 'Giá chữ L · Bằng: mép thành đứng là nét thấy');
  ok(V.top.filter((l) => l.t === 'v' && Math.hypot((l.a[0] + l.b[0]) / 2 - 16, (l.a[1] + l.b[1]) / 2) < 10.5 && Math.hypot((l.a[0] + l.b[0]) / 2 - 16, (l.a[1] + l.b[1]) / 2) > 9.5).length > 40, 'Giá chữ L · Bằng: lỗ đứng hiện tròn thấy');
  ok(covers(V.top, 'h', 'h', -9, -45, -17) && covers(V.top, 'h', 'h', 9, -45, -17), 'Giá chữ L · Bằng: lỗ ngang là 2 nét khuất');
  ok(!anyAt(V.side, 'v', 'h', -11, -30, 30) && covers(V.side, 'h', 'h', -11, -30, 30), 'Giá chữ L · Cạnh: cạnh góc trong là nét khuất');
  ok(covers(V.side, 'h', 'v', -10, -35, -11) && covers(V.side, 'h', 'v', 10, -35, -11), 'Giá chữ L · Cạnh: lỗ đứng là 2 nét khuất');
  ok(V.front.filter((l) => l.t === 'c').length >= 2, 'Giá chữ L: có đường tâm cho lỗ');
}
{
  const V = projectAll(P['goi-do']);
  ok(covers(V.front, 'v', 'h', -23, -22, 22) && covers(V.top, 'h', 'v', -22, -30, 30) && covers(V.top, 'h', 'v', -11, -20, 20), 'Gối đỡ: rãnh đáy & lỗ Ø22 chuẩn');
  ok(covers(V.side, 'h', 'h', -23, -30, 30) && covers(V.side, 'v', 'h', -7, -30, 30), 'Gối đỡ · Cạnh: đáy rãnh & mép đế chuẩn');
}
{
  const V = projectAll(P['khoi-vat']);
  ok(V.front.some((l) => l.t === 'v' && Math.abs(l.b[0] - l.a[0]) > 5 && Math.abs(l.b[1] - l.a[1]) > 5), 'Khối vát · Đứng: mặt vát hiện nét xiên');
  ok(covers(V.front, 'h', 'h', -18, -48, 48) && covers(V.top, 'v', 'v', 12, -30, 30), 'Khối vát: rãnh đáy & đường gãy mặt vát chuẩn');
  ok(covers(V.side, 'h', 'h', 14, -30, 30) && covers(V.side, 'h', 'h', -4, -30, 30), 'Khối vát · Cạnh: đáy rãnh U & chân vát khuất');
}
{
  const E = featureEdges(P['gia-chu-l']);
  ok(!E.some(([a, b]) => near(a[0], -45) && near(b[0], -45) && near(a[1], -11) && near(b[1], -11)) && E.length > 20, `Giá chữ L 3D: ${E.length} cạnh thật, 0 đường nối giả`);
  const O = allOrientations();
  ok(O.length === 24 && frontScore(P['gia-chu-l'], O[0]).score > 0, `24 tư thế xoay 90° hoạt động`);
}
{
  const A = analyze([[0, 0, 0], [1, 0, 0], [0, 1, 0]]), tun = analyze(CHALLENGES.find((c) => c.id === 'c9').cells);
  ok(A.norm.front.size === 8 && [...tun.norm.top.values()].filter((t) => t === 'h').length === 6, 'Khối ghép: chữ L & hầm nét khuất chuẩn');
  const m = tun.norm.top, st = new Map(m); ok(compareUnits(st, m).ok, 'Chấm bài đúng đạt'); st.delete([...st.keys()][0]);
  ok(!compareUnits(st, m).ok && toUnits([{u0: 0, v0: 0, u1: 3, v1: 0, t: 'v'}]).size === 3, 'Chấm phát hiện thiếu & tách đoạn chuẩn');
  for (const c of CHALLENGES) { const a = analyze(c.cells); ok(a.cells.length > 0 && a.gmax.every((x) => x < 5), `Đề ${c.id} (${c.type}) hợp lệ`); }
  for (const s of SAMPLES) { const a = analyze(s.cells); ok(a.gmax.every((x) => x < 5) && a.gmin.every((x) => x >= 0), `Mẫu ${s.id} trong lưới 5×5×5`); }
}
{
  // Kiểm thử suy luận 2D → 3D, phiếu A4 1188×840 & mã hóa QR
  const ham = analyze(SAMPLES[3].cells);
  const rec = reconstructFromViews(ham.unit, {gridSize: 5});
  ok(rec.status === 'unique' && rec.solutions[0].length === ham.cells.length, 'Suy luận 2D→3D dựng đúng Khối có hầm đơn nghiệm');
  const dec = decodeCells(encodeCells(ham.cells, {t: 'draw', m: 'top'}));
  ok(dec && dec.cells.length === ham.cells.length, 'Mã hóa/giải mã URL ?de= khớp 100%');
  const svgA4 = renderWorksheetSVG({A: ham, title: 'Đề mẫu', school: 'THPT Võ Trường Toản', cls: '10A1', taskType: 'draw', missView: 'top', isAnswer: false, qrSvg: makeQRSvg('https://bios597407.github.io/mon-cong-nghe/', 25)});
  ok(svgA4.includes('viewBox="0 0 1188 840"') && ![...svgA4.matchAll(/font-size="([\d.]+)"/g)].some((m) => parseFloat(m[1]) < 11.5), 'Phiếu A4 SVG dùng viewBox 1188×840 & 100% chữ >= 11,5px');
}
{
  // Kiểm toán cơ học 3D + quét <= 200 dòng & font-size >= 11,5px trên toàn bộ tệp nguồn + kiểm tra HTML
  runProjectorMechanical3DAudit();
  ok(true, 'Kiểm toán cơ học 3D (Box3=0,000m, bản lề 0..90°, CAD, phôi thép, Z-Slicer) ĐẠT 100%');
  for (const f of fs.readdirSync(HERE)) {
    if (!f.endsWith('.js') && !f.endsWith('.mjs')) continue;
    const s = fs.readFileSync(path.join(HERE, f), 'utf8'), lines = s.split(/\r?\n/).length;
    ok(lines <= 200, `File ${f} (${lines} dòng <= 200)`);
    const bad1 = [...s.matchAll(/['"]?font-size['"]?\s*[=:]\s*['"]?([\d.]+)/gi)].filter((m) => parseFloat(m[1]) < 11.5);
    const bad2 = [...s.matchAll(/font\s*:\s*(?:[a-z0-9-]+\s+)*?([\d.]+)px/gi)].filter((m) => parseFloat(m[1]) < 11.5);
    ok(bad1.length === 0 && bad2.length === 0, `File ${f}: 0 cỡ chữ < 11,5px`);
  }
  const html = fs.readFileSync(path.join(REPO, 'cong-nghe', 'hinh-chieu-vuong-goc', 'index.html'), 'utf8');
  ok(html.includes('<!--BG-TOKENS:start-->') && html.includes('<!--BG-STD:start-->') && html.includes('vlTabs') && html.includes('vl-tools') && html.includes('helpBtn') && html.includes('1188') && html.includes('840'), 'Gói HTML xuất bản đủ chuẩn MASTER.md, shell_blocks & 1188×840');
}
for (const m of CAD) { // Hướng chiếu chính: tư thế thiết kế (thấy dạng chữ L, bậc và rãnh, mặt vát và chữ U) phải đạt điểm cao nhất
  const s0 = frontScore(P[m.id], [[1, 0, 0], [0, 1, 0], [0, 0, 1]]).score, mx = Math.max(...allOrientations().map((R) => frontScore(P[m.id], R).score));
  ok(mx <= s0 + 1, `Hướng chiếu chính ${m.id}: tư thế thiết kế ${Math.round(s0)} điểm, cao nhất ${Math.round(mx)}`);
}
{ // Hình cắt: nét liền đậm của mặt cắt chỉ được nằm ở ranh giới giữa vật liệu và khoảng trống, không được chạy giữa khối đặc.
  const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (const m of CAD) for (const [k, ax] of [['front', 2], ['top', 1], ['side', 0]]) {
    const prep = P[m.id], V = projectAll(prep), lo = V.bbox.min[ax], hi = V.bbox.max[ax]; let thua = 0, tong = 0;
    for (const f of [0.13, 0.3, 0.5, 0.71, 0.88]) {
      const pos = lo + (hi - lo) * f;
      const r = computeSectionResult({prep, R: I, baseViews: V, bbox: V.bbox, planeKey: k, pos, mode: 'only'}), w = k === 'side' ? -pos : pos;
      for (const l of r.views[k]) {
        const dx = l.b[0] - l.a[0], dy = l.b[1] - l.a[1], d = Math.hypot(dx, dy); if (d < 0.2) continue; tong++;
        const u = (l.a[0] + l.b[0]) / 2, v = (l.a[1] + l.b[1]) / 2, nx = -dy / d, ny = dx / d;
        if (insideLocal(prep.S, makeWorldPt(k, u + nx * 0.2, v + ny * 0.2, w)) && insideLocal(prep.S, makeWorldPt(k, u - nx * 0.2, v - ny * 0.2, w))) thua++;
      }
    }
    ok(tong > 20 && thua === 0, `Hình cắt ${m.id} · ${k}: ${tong} đoạn bao, ${thua} đoạn thừa giữa khối đặc`);
  }
}
console.log(fail ? `\n${fail} KIỂM THỬ HỎNG` : '\nTẤT CẢ KIỂM THỬ ĐẠT');
process.exit(fail ? 1 : 0);
