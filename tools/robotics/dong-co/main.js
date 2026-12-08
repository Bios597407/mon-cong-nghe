// Động cơ xăng 4 kì (Công nghệ 11 · Cơ khí động lực · Honda Wave Alpha 110) — Điều phối HUD 01–07, Lắp ráp 15 cụm & Đồ thị p–V sống.
import * as THREE from 'three';
import {createStage} from '../kit/stage.js';
import {C, createUI, fx} from '../kit/ui.js';
import {runLive} from '../kit/live.js';
import {createAssembly} from '../kit/lap.js';
import {E, VCT, cm3, vbc, vol, fromTDC, pressure, liftIn, liftEx, strokeIdx, STROKES, cycleWork, otto, pistonSpeed} from './kin.js';
import {buildEngine, YC, DECK, CROWN_TDC, CROWN_BDC, CAMY, VX} from './engine.js';
import {UNITS, ORDER} from './cum.js';
import {createStrokeWheel, createPVIndicator} from './charts_hud.js';
import {SYSMAP, makeLiveRows, makeEngineViews, CAP, buildLectureEvents, runEngineSelfCheck} from './lecture_data.js';

const app = document.getElementById('app'), canvas = document.createElement('canvas');
canvas.id = 'gl'; canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', 'Mô phỏng 3D cắt dọc động cơ xăng 4 kì Honda Wave Alpha 110. Kéo chuột hoặc chạm để xoay góc nhìn, cuộn để thu phóng, bấm trực tiếp vào chi tiết máy để xem thông số.');
app.appendChild(canvas);
const st = createStage({canvas, extent: 0.32, grid: 0.01, fade: 1.6, fov: 26}), ui = createUI(app), eng = buildEngine();
st.scene.add(eng.root);
const vn = (v, n = 1) => fx(v, n).replace('.', ','), vnInt = (v) => Math.round(v).toLocaleString('vi-VN');
const S = {hold: null, paused: false, psi: 0, rpm: 1500, rpmT: 1500, slow: 1 / 100, eps: E.eps, spark: true, real: false, mode: 'cut', sys: null, labels: true, asm: false, knock: false, stalled: false, gasK: 1, pvPath: '', W: 0, imep: 0};
const PV = {w: 272, h: 112}; let pvPeak = 0;
function buildPV() {
  const Vmax = S.eps, pts = []; let pk = 0;
  for (let a = 0; a <= 720; a += 2) { const pr = pressure(a, {eps: S.eps, spark: S.spark}); if (pr > pk) pk = pr; pts.push([vol(a, S.eps) / Vmax, pr]); }
  S.pvPts = pts; pvPeak = pk; S.pvPath = pts.map(([v, p], i) => `${i ? 'L' : 'M'}${(8 + v * (PV.w - 16)).toFixed(1)} ${(PV.h - 6 - (Math.min(p, 80) / 80) * (PV.h - 12)).toFixed(1)}`).join('');
}
const recompute = () => { const c = cycleWork({eps: S.eps, spark: S.spark}); S.W = c.W; S.imep = c.imep; S.knock = S.eps > 11.5 && S.spark; buildPV(); };

ui.header({code: '4 kì', kicker: 'CÔNG NGHỆ 11 · CƠ KHÍ ĐỘNG LỰC · ĐỘNG CƠ ĐỐT TRONG', title: 'Động cơ xăng 4 kì', sub: 'Một xi lanh · làm mát bằng không khí · thông số Honda Wave Alpha 110', hub: HUB_URL, hubLabel: '← THƯ VIỆN BÀI GIẢNG',
  right: [['109,2 cm³', 'DUNG TÍCH'], ['9,0 : 1', 'TỈ SỐ NÉN'], ['6,12 kW', 'CÔNG SUẤT']]});
ui.panel(28, 112, 300, 292, 'CHU TRÌNH 4 KÌ · 720° TRỤC KHUỶU', '01');
const wheel = ui.svg(42, 146, 130, 130);
const kKicker = ui.text(184, 148, '', 'sm', 'font-size:12px;font-weight:600;color:#475569');
const kTitle = ui.text(184, 166, '', 'v', 'font-size:15.5px;font-weight:700;white-space:normal;width:132px;line-height:1.22;font-family:var(--bg-font,system-ui,sans-serif)');
const bigAng = ui.text(184, 202, '', 'mo', 'position:absolute;font-size:28px;font-weight:700;letter-spacing:-.8px;font-variant-numeric:tabular-nums');
ui.text(184, 238, 'Bấm ô 1–4 để khóa kì giảng', 'sm', 'font-size:11.5px;white-space:normal;width:132px;line-height:1.3;color:#475569');
const kRows = [['Góc trục cam', 'cam'], ['Vòng quay thứ', 'rev'], ['Pít-tông cách ĐCT', 'pos'], ['Xupap nạp', 'in'], ['Xupap thải', 'ex'], ['Bugi', 'sp']].map(([t], i) => {
  ui.text(42, 290 + i * 18, t, 'sm', 'font-size:11.8px;color:#475569');
  return ui.text(154, 290 + i * 18, '', 'v', 'width:160px;text-align:right;font-size:12px');
});
const xRows = kRows.slice(3);

ui.panel(28, 416, 300, 122, 'ĐỘ NÂNG XUPAP THEO GÓC (mm)', '02');
const valveChart = ui.chart(42, 448, 272, 58, {min: 0, max: E.lift * 1000 * 1.1, colors: ['#3c79a8', '#8b8278'], zero: false});
ui.text(42, 513, 'Nạp xanh · thải xám · độ nâng tối đa 5,5 mm', 'sm', 'font-size:11.5px;color:#475569');
ui.panel(28, 550, 300, 216, 'THÔNG SỐ KĨ THUẬT', '03');
const spec = Array.from({length: 9}, (_, i) => [ui.text(42, 582 + i * 19, '', 'sm', 'font-size:11.8px;color:#475569'), ui.text(168, 582 + i * 19, '', 'v', 'width:146px;text-align:right;font-size:12px')]);
ui.panel(1272, 112, 300, 152, 'ÁP SUẤT TRONG XI LANH (bar)', '04');
const pChart = ui.chart(1286, 146, 272, 84, {min: 0, max: 80, colors: [C.or], zero: false});
const pNow = ui.text(1286, 236, '', 'v', 'width:272px;text-align:right;font-size:12.5px');
ui.text(1286, 236, '0 → 720° · Chu trình nhiệt', 'sm', 'font-size:11.5px;color:#475569');
ui.panel(1272, 274, 300, 222, 'ĐỒ THỊ p–V · CÔNG CHỈ THỊ', '05');
const pv = ui.svg(1286, 306, 272, 112);
const pvRows = [0, 1, 2, 3].map((i) => [ui.text(1286, 426 + i * 17, '', 'sm', 'font-size:11.8px;color:#475569'), ui.text(1420, 426 + i * 17, '', 'v', 'width:138px;text-align:right;font-size:12px')]);
ui.panel(1272, 506, 300, 152, 'CƠ CẤU VÀ HỆ THỐNG', '06');
ui.buttons([['sys_crank', 'TRỤC KHUỶU – THANH TRUYỀN'], ['sys_valve', 'PHÂN PHỐI KHÍ'], ['sys_fuel', 'NHIÊN LIỆU, KHÔNG KHÍ'], ['sys_ign', 'ĐÁNH LỬA'], ['sys_cool', 'LÀM MÁT'], ['sys_lube', 'BÔI TRƠN'], ['sys_start', 'KHỞI ĐỘNG']], 1286, 540, 272);
ui.panel(1272, 668, 300, 122, 'ĐIỀU KHIỂN · QUAY TAY 720°', '07');
const sRpm = ui.slider('rpm', 1286, 702, 272, 'TAY GA', {lw: 78, vw: 90}), sEps = ui.slider('eps', 1286, 724, 272, 'TỈ SỐ NÉN', {lw: 78, vw: 90});
const sSlow = ui.slider('slow', 1286, 746, 272, 'TUA CHẬM', {lw: 78, vw: 90}), sPsi = ui.slider('psi', 1286, 768, 272, 'QUAY TAY ψ', {lw: 78, vw: 90});
ui.buttons([['v_hero', 'TOÀN CẢNH'], ['v_front', 'CHÍNH DIỆN'], ['v_head', 'NẮP MÁY'], ['v_crank', 'TRỤC KHUỶU'], ['v_inside', 'TRONG XI LANH'], ['k_0', '1 · NẠP'], ['k_1', '2 · NÉN'], ['k_2', '3 · CHÁY'], ['k_3', '4 · THẢI']], 352, 120, 896);
ui.buttons([['pause', 'DỪNG'], ['cut', 'CẮT DỌC'], ['glass', 'NHÌN XUYÊN'], ['solid', 'NGUYÊN KHỐI'], ['spark', 'BUGI'], ['real', 'PHA THỰC TẾ'], ['labels', 'NHÃN'], ['asm', 'LẮP RÁP']], 352, 740, 900);
ui.cap = ui.caption(348, 772, 904, 126);
const alert = ui.alert(400, 712);
ui.callouts([
  {key: 'pis', title: 'PÍT-TÔNG', sub: 'Ø 50,0 mm'}, {key: 'rod', title: 'THANH TRUYỀN', sub: 'l = 100 mm · THÌA DẦU'}, {key: 'crk', title: 'TRỤC KHUỶU', sub: 'BÁN KÍNH r = 27,8 mm'},
  {key: 'fw', title: 'MÁ KHUỶU, ĐỐI TRỌNG', sub: 'CÂN BẰNG LỰC QUÁN TÍNH'}, {key: 'vin', title: 'XUPAP NẠP', sub: ''}, {key: 'vex', title: 'XUPAP THẢI', sub: ''},
  {key: 'plug', title: 'BUGI', sub: 'TIA LỬA CUỐI KÌ NÉN'}, {key: 'cam', title: 'TRỤC CAM & CÒ MỔ', sub: 'QUAY ½ TRỤC KHUỶU'}, {key: 'fin', title: 'CÁNH TẢN NHIỆT', sub: 'LÀM MÁT BẰNG KHÔNG KHÍ'},
  {key: 'tdc', title: 'ĐCT', sub: 'ĐIỂM CHẾT TRÊN'}, {key: 'bdc', title: 'ĐCD', sub: 'ĐIỂM CHẾT DƯỚI · S = 55,6 mm'},
]);

const mk = (y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.0008, 0.0008), new THREE.MeshBasicMaterial({color: C.or})); m.position.set(-0.052, y, 0.012); eng.root.add(m); return m; };
const dim = new THREE.Mesh(new THREE.BoxGeometry(0.0008, CROWN_TDC - CROWN_BDC, 0.0008), new THREE.MeshBasicMaterial({color: C.ink})); dim.position.set(-0.06, (CROWN_TDC + CROWN_BDC) / 2, 0.012); eng.root.add(dim);
const marks = [mk(CROWN_TDC), mk(CROWN_BDC), dim]; marks.forEach((m) => { m.userData.noPick = true; });

const toggleStrokeHold = (idx) => { if (S.asm) return; const a0 = idx * 180; if (S.hold?.[0] === a0) { S.hold = null; return; } S.psi = a0 + 2; S.hold = [a0, a0 + 180]; if (S.slow > 1 / 120) S.slow = 1 / 150; };
const wheelHud = createStrokeWheel(wheel, C.ink, toggleStrokeHold), pvHud = createPVIndicator(pv, PV.w, PV.h, C);
const U = Object.fromEntries(UNITS.map((u) => [u.id, u])), PARK = {}, LIVE_ROWS = makeLiveRows(S, vn, vnInt);
const parkAll = () => ORDER.slice().sort((a, b) => U[a].name.localeCompare(U[b].name, 'vi')).forEach((id, i) => {
  const {c, s} = eng.box(id); PARK[id] = [0.3 + (i % 3) * 0.17 - c.x, s.y / 2 + 0.003 - c.y, 0.2 - Math.floor(i / 3) * 0.15 - c.z];
});
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lap = createAssembly({units: UNITS, order: ORDER, title: 'Lắp ráp động cơ', kicker: 'Thứ tự · lối vào · va vướng',
  exit: () => sim.act('asm'),
  io: {
    pose(id, k, from) { const g = eng.UNIT[id]; if (!g) return; if (k >= 0.999 || !PARK[id]) { g.position.set(0, 0, 0); return; } const o = k < 0.55 ? lerp3(PARK[id], from, k / 0.55) : lerp3(from, [0, 0, 0], (k - 0.55) / 0.45); g.position.set(o[0], o[1], o[2]); },
    ghost(id, on) { if (on !== eng.look.ghost.has(id)) { on ? eng.look.ghost.add(id) : eng.look.ghost.delete(id); eng.look(); } },
    flash: (id, col) => eng.flash(id, col),
  }});
let labels0 = true, LIVE = null;
const partOf = (o) => { for (let x = o; x; x = x.parent) if (x.userData?.part !== undefined) return x.userData.part; return null; };
const inspect = (id) => {
  const u = U[id], need = (u.needs || []).map((n) => U[n].name), after = UNITS.filter((x) => (x.needs || []).includes(id)).map((x) => x.name);
  const rows = [...(LIVE_ROWS[id] || []), need.length ? ['Lắp sau', need.join(', ')] : ['Lắp sau', 'là chi tiết nền'], ...(after.length ? [['Đỡ cho', after.join(', ')]] : [])];
  const sysKey = Object.keys(SYSMAP).find((k) => SYSMAP[k] === u.sys);
  return {k: u.k, t: u.name, b: u.b, rows, src: 'Số đo: thông số Honda Việt Nam (Wave Alpha 110); chỗ ghi giả định, minh hoạ là giá trị của bài.',
    actions: [...(sysKey ? [{label: 'Chỉ hiện hệ này', on: () => S.sys === u.sys, fn: () => sim.act(sysKey)}] : []), {label: 'Tập lắp ráp', fn: () => { LIVE?.closeInspect(); sim.act('asm'); }}],
    pos: () => { const c = eng.box(id).c; return [c.x, c.y, c.z]; },
    d: Math.min(0.95, Math.max(0.42, Math.max(...eng.box(id).s.toArray()) * 4.6))};
};

const sim = {
  reset() { if (S.asm) sim.act('asm'); Object.assign(S, {hold: null, paused: false, psi: 0, rpm: 1500, rpmT: 1500, slow: 1 / 100, eps: E.eps, spark: true, real: false, mode: 'cut', sys: null, labels: true, stalled: false}); eng.look('cut', null); recompute(); },
  act(k) {
    if (k === 'asm' || k === 'asm_demo') {
      if (k === 'asm_demo' && S.asm) { lap.demo(); return; }
      S.asm = !S.asm; S.hold = null; marks.forEach((m) => { m.visible = !S.asm; });
      if (S.asm) { labels0 = S.labels; S.labels = false; S.sys = null; S.psi = 0; eng.look(S.mode, null); eng.hideFx(true); parkAll(); lap.start(); if (k === 'asm_demo') lap.demo(); }
      else { lap.stop(); eng.hideFx(false); S.labels = labels0; eng.look(S.mode, S.sys); }
      LIVE?.setView(S.asm ? 'asm' : 'hero'); return;
    }
    if (S.asm && (SYSMAP[k] || k === 'spark' || k === 'real' || k === 'pause' || k.startsWith('k_'))) return;
    if (k === 'pause') { S.paused = !S.paused; return; }
    if (k.startsWith('k_')) { S.paused = false; toggleStrokeHold(+k.slice(2)); return; }
    if (k !== 'labels') S.hold = null;
    if (SYSMAP[k]) { S.sys = S.sys === SYSMAP[k] ? null : SYSMAP[k]; eng.look(S.mode, S.sys); return; }
    if (k === 'cut' || k === 'glass' || k === 'solid') { S.mode = k; eng.look(S.mode, S.sys); return; }
    if (k === 'spark') { S.spark = !S.spark; if (S.spark && S.stalled) { S.stalled = false; S.rpm = 900; } recompute(); return; }
    if (k === 'real') { S.real = !S.real; return; }
    if (k === 'labels') S.labels = !S.labels;
  },
  slide(k, t) {
    if (k === 'psi') { S.paused = true; S.hold = null; S.psi = Math.min(719.9, Math.max(0, t * 720)); return; }
    if (k !== 'slow') S.hold = null;
    if (k === 'rpm') { S.paused = false; S.rpmT = 1500 + t * 7500; if (S.stalled && S.spark) { S.stalled = false; S.rpm = 900; } }
    if (k === 'eps') { S.eps = 6 + t * 8; recompute(); }
    if (k === 'slow') { S.paused = false; S.slow = Math.exp(Math.log(1 / 400) + t * (Math.log(1 / 20) - Math.log(1 / 400))); }
  },
  step(dt) {
    lap.step(dt); if (S.film || S.asm || S.paused) return;
    if (S.spark && !S.stalled) S.rpm += (S.rpmT - S.rpm) * Math.min(1, dt * 1.6);
    else { S.rpm *= Math.exp(-dt / 1.4); if (S.rpm < 320) { S.rpm = 0; S.stalled = true; } }
    S.psi = (S.psi + 6 * S.rpm * dt * S.slow) % 720;
    if (S.hold) { const [a, b] = S.hold; if (S.psi < a || S.psi >= b) S.psi = a + ((((S.psi - a) % (b - a)) + (b - a)) % (b - a)); }
  },
  shadowAt: () => new THREE.Vector3(0, 0.15, 0), busy: () => S.asm, isOn: (k) => k === 'asm' && S.asm,
  pick(hits) {
    for (const h of hits) {
      const id = partOf(h.object); if (!id || !U[id]) continue;
      if (S.asm) { lap.click(id); return true; }
      const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material;
      if (m?.transparent && m.opacity < 0.3) continue;
      return inspect(id);
    }
    return null;
  },
  draw() {
    const ps = S.psi, k = strokeIdx(ps), heldIdx = S.hold ? Math.round(S.hold[0] / 180) : -1;
    eng.update(S); lap.draw(); wheelHud.update(ps, heldIdx);
    const [stCode, stLabel] = STROKES[k].t.split(' · ');
    kKicker.textContent = S.hold ? `${stCode} · ĐANG KHÓA GIẢNG` : stCode; kTitle.textContent = stLabel || ''; kTitle.style.color = STROKES[k].c;
    bigAng.textContent = `${vnInt(ps)}° / 720°`; kRows[0].textContent = `${vnInt(ps / 2)}° / 360°`; kRows[1].textContent = ps < 360 ? '1 / 2' : '2 / 2'; kRows[2].textContent = `${vn(fromTDC(ps) * 1000, 1)} mm`;
    const li = liftIn(ps, S.real), le = liftEx(ps, S.real), sparkOn = S.spark && ps % 720 >= 350 && ps % 720 < 364;
    xRows[0].textContent = li > 0.01 ? `MỞ · ${vn(li * E.lift * 1000, 1)} mm` : 'ĐÓNG'; xRows[0].style.color = li > 0.01 ? '#3c79a8' : C.ink;
    xRows[1].textContent = le > 0.01 ? `MỞ · ${vn(le * E.lift * 1000, 1)} mm` : 'ĐÓNG'; xRows[1].style.color = le > 0.01 ? '#8b8278' : C.ink;
    xRows[2].textContent = !S.spark ? 'ĐÃ TẮT' : sparkOn ? 'BẬT TIA LỬA' : 'CHỜ'; xRows[2].style.color = sparkOn ? C.or : C.ink;
    const A = [], B = [], P = [];
    for (let a = 0; a <= 720; a += 6) { A.push(liftIn(a, S.real) * E.lift * 1000); B.push(liftEx(a, S.real) * E.lift * 1000); }
    for (let a = 0; a <= 720; a += 4) P.push(pressure(a, {eps: S.eps, spark: S.spark}));
    valveChart.set([A, B], {cursor: ps / 720}); pChart.set([P], {cursor: ps / 720}); pNow.textContent = `${vn(pressure(ps, {eps: S.eps, spark: S.spark}), 1)} bar`;
    const Vbc = cm3(vbc(S.eps)), Vct = cm3(VCT);
    [['D × S (Honda)', '50,0 × 55,6 mm'], ['Vct = π·D²·S / 4', `${vn(Vct, 1)} cm³`], ['Vbc = Vct / (ε − 1)', `${vn(Vbc, 1)} cm³`], ['Vtp = Vct + Vbc', `${vn(Vct + Vbc, 1)} cm³`],
      ['ε = Vtp / Vbc', `${vn(S.eps, 1)} : 1`], ['n (tay ga)', S.stalled ? 'MÁY ĐÃ DỪNG' : `${vnInt(S.rpm)} vòng/phút`], ['Tốc độ TB pít-tông', `${vn(pistonSpeed(S.rpm), 1)} m/s`],
      ['Honda công bố', '6,12 kW · 7.500 v/ph'], ['', '8,44 N·m · 5.500 v/ph']].forEach(([a, b], i) => { spec[i][0].textContent = a; spec[i][1].textContent = b; });
    spec[4][1].style.color = S.eps !== E.eps ? C.or : C.ink;
    const v = vol(ps, S.eps) / S.eps, p = pressure(ps, {eps: S.eps, spark: S.spark});
    pvHud.update(S.pvPath, 8 + v * (PV.w - 16), PV.h - 6 - (Math.min(p, 80) / 80) * (PV.h - 12), STROKES[k].c, `p max: ${vn(pvPeak, 0)} bar`);
    [['W = ∮ p·dV (một chu trình)', `${vn(S.W, 0)} J`], ['p TB chỉ thị = W / Vct', `${vn(S.imep, 1)} bar`], ['Công suất chỉ thị W·n / 120', S.stalled ? '0 kW' : `${vn((S.W * S.rpm) / 120 / 1000, 2)} kW`], ['Hiệu suất lí thuyết (Otto)', `${vn(otto(S.eps) * 100, 1)} %`]].forEach(([a, b], i) => { pvRows[i][0].textContent = a; pvRows[i][1].textContent = b; });
    for (const [b, sys] of Object.entries(SYSMAP)) ui.setOn(b, S.sys === sys);
    for (const m of ['cut', 'glass', 'solid']) ui.setOn(m, S.mode === m);
    for (let i = 0; i < 4; i++) ui.setOn(`k_${i}`, heldIdx === i);
    ui.setOn('pause', S.paused); ui.setOn('spark', S.spark); ui.setOn('real', S.real); ui.setOn('labels', S.labels); ui.setOn('asm', S.asm);
    if (ui.btn.pause) ui.btn.pause.textContent = S.paused ? '▶ CHẠY' : '⏸ DỪNG';
    sRpm.set((S.rpmT - 1500) / 7500, `${vnInt(S.rpmT)} v/ph`); sEps.set((S.eps - 6) / 8, `ε = ${vn(S.eps, 1)}`);
    sSlow.set((Math.log(S.slow) - Math.log(1 / 400)) / (Math.log(1 / 20) - Math.log(1 / 400)), `chậm ${vnInt(1 / S.slow)} lần`); sPsi.set(S.psi / 720, `${vnInt(S.psi)}°`);
    alert.set(S.stalled ? 'KHÔNG CÓ TIA LỬA · KHÔNG CÓ KÌ SINH CÔNG · MÁY DỪNG' : S.knock ? `ε = ${vn(S.eps, 1)} · NGUY CƠ KÍCH NỔ: HOÀ KHÍ TỰ BỐC CHÁY` : !S.spark ? 'BUGI TẮT · MÁY CHẠY THEO ĐÀ, CHẬM DẦN' : '');
    const pr = (x, y, z) => st.project(x, y, z), th = ((ps % 360) * Math.PI) / 180, crownY = CROWN_TDC - fromTDC(ps);
    ui.drawCallouts([
      {key: 'pis', p: pr(-0.02, crownY - 0.01, 0.012), dx: -155, dy: -12}, {key: 'rod', p: pr(0.004 * Math.sin(th), (crownY - E.ch + YC + 0.0278 * Math.cos(th)) / 2, 0.006), dx: 120, dy: -10},
      {key: 'crk', p: pr(0.03, YC - 0.03, 0.02), dx: 120, dy: 40}, {key: 'fw', p: pr(-0.025, YC - 0.02, 0.023), dx: -150, dy: 40},
      {key: 'vin', p: pr(-VX, DECK + 0.03, 0), dx: -150, dy: -45}, {key: 'vex', p: pr(VX, DECK + 0.03, 0), dx: 120, dy: -50},
      {key: 'plug', p: pr(0, DECK + 0.03, -0.03), dx: -200, dy: -100}, {key: 'cam', p: pr(0.01, CAMY, 0.005), dx: 110, dy: -40},
      {key: 'fin', p: pr(0.045, DECK - 0.05, 0), dx: 120, dy: 0}, {key: 'tdc', p: pr(-0.067, CROWN_TDC, 0.012), dx: -95, dy: -26}, {key: 'bdc', p: pr(-0.067, CROWN_BDC, 0.012), dx: -95, dy: 24},
    ], S.labels ? 1 : 0);
  },
};

recompute(); window.ENGINE = S; window.ENGINE_CAP = (i) => ui.cap.set(CAP[i], i, CAP.length);
const views = makeEngineViews(YC, DECK); window.ENGINE_VIEWS = views;
LIVE = runLive({stage: st, ui, sim, views, captions: CAP, script: {events: buildLectureEvents(S, sim), duration: 142}, firstView: 'hero', extra: [{key: 'asm', label: 'Lắp ráp'}],
  keys: {1: 'v_hero', 2: 'v_front', 3: 'v_head', 4: 'v_crank', 5: 'v_inside', p: 'pause', ' ': 'pause', c: 'cut', g: 'glass', o: 'solid', l: 'spark', r: 'real', n: 'labels'},
  shell: {subject: 'Công nghệ 11', variant: 'pho-thong',
    objectives: ['Trình bày được khái niệm, phân loại động cơ đốt trong.', 'Mô tả được cấu tạo, giải thích được nguyên lí làm việc của động cơ đốt trong.', 'Giải thích được ý nghĩa một số thông số kĩ thuật cơ bản của động cơ đốt trong.'],
    credit: 'Bộ môn Công nghệ 11 · Cơ khí động lực (GDPT 2018). Thông số tham chiếu: Honda Việt Nam (Wave Alpha 110: D = 50,0 mm, S = 55,6 mm, Vct = 109,2 cm³, ε = 9,0 : 1).'}});
if (new URLSearchParams(location.search).has('kiemthu')) window.__KIEMTHU = runEngineSelfCheck();
