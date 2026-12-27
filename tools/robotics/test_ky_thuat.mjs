#!/usr/bin/env node
// Phép thử KĨ THUẬT cho các bài Công nghệ: không kiểm giao diện mà kiểm sự kiện, phép tính và sự khớp nhau giữa chữ với mô hình.
// Mỗi phép thử ứng với một lỗi từng có thật (soát ngày 27/12/2026). Chạy: node tools/robotics/test_ky_thuat.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import {computeGearboxState, computeDiffState, computeClutchState} from './he-thong-truyen-luc/kinematics_sim.js';
import * as THREE from 'three'; import {KHE, TI2, TI3, buildGearboxStation} from './he-thong-truyen-luc/st3_gearbox3d.js'; import {VITRI} from './he-thong-truyen-luc/ar/hop_so.js'; import {vongChia} from './he-thong-truyen-luc/banh_rang.js'; import {viTriLiHop} from './he-thong-truyen-luc/li_hop_loi.js';
import * as DRV from './he-thong-truyen-luc/drivetrain_db.js';
import {MATERIALS, BY_ID} from './vat-lieu-co-khi/materials_db.js';
import {probeMystery} from './vat-lieu-co-khi/physics.js';
import {FLANGE_STEPS} from './gia-cong-co-khi/process_db.js';
import {GCODE_MILL, GCODE_LATHE} from './chuyen-de-co-khi/chuyende_db.js';
import {computeCncState, millArcPoint} from './chuyen-de-co-khi/kinematics_cd.js';
import {PRODUCTS, CAM_PROFILES, evalCamLift, computeFactoryMetrics, STATION_PHASES as AUTO_PH, flowStage} from './day-chuyen-tu-dong/automation_db.js';
import {computeTwoStrokeState, computeDiesel4State, computeStartIgnExhState} from './he-thong-dong-co/thermo_sim.js';
import {computeAirAbsState, computeElecSafetyState} from './khung-gam-an-toan/kinematics_sim.js';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '../..');
let n = 0; const thu = (ten, f) => { f(); n++; console.log('  ✓ ' + ten); };
const doc = (f) => fs.readFileSync(path.join(HERE, f), 'utf8');

thu('Truyền lực: lời giải số 1 ghi đúng tỉ số mà mô hình tính', () => {
  const i1 = computeGearboxState({station: 'gearbox', gear: '1', rpm: 2000}).ratio; assert.ok(i1 > 3.7);
  const src = doc('he-thong-truyen-luc/drivetrain_db.js');
  assert.ok(src.includes('i_hs ≈ 3,71') && !src.includes('3,81'));
  assert.ok(Math.abs(Math.abs(i1) - 3.71) < 0.02, `tỉ số số 1 = ${i1}`);
});
thu('Vi sai: rẽ trái thì bánh trái chậm, bánh phải nhanh, tổng bằng hai lần vỏ; nhãn 3D đặt đúng phía xe', () => {
  const d = computeDiffState({rpm: 2400, gear: '2', diffMode: 'left'});
  assert.ok(d.leftRpm < d.caseRpm && d.rightRpm > d.caseRpm && Math.abs(d.leftRpm + d.rightRpm - 2 * d.caseRpm) < 1e-6);
  const s = doc('he-thong-truyen-luc/st5_diff3d.js'), c = doc('he-thong-truyen-luc/callouts3d.js');
  // các-đăng nằm ở +Z là phía đầu xe, trục Y hướng lên, nên bên phải của xe là -X
  assert.match(s, /xWheelR = -0\.310, xWheelL = 0\.340/); assert.match(c, /L\(\[-0\.310[^\n]*Bánh Phải xe[^\n]*n_Phải/); assert.match(c, /L\(\[0\.340[^\n]*Bánh Trái xe[^\n]*n_Trái/);
});
thu('Hộp số: cảnh 3D và bảng khe số cùng một chữ H; cặp răng nào cũng đúng mô-đun, đúng khoảng cách trục; số lùi thêm đúng một lần ăn khớp', () => {
  assert.deepEqual(KHE, VITRI); const m = 0.14 / 38; for (const [a, b] of [[14, 24], [18, 20], [22, 16], [26, 12]]) assert.ok(Math.abs(vongChia(a, m) + vongChia(b, m) - 0.07) < 1e-12);
  assert.ok(TI3.R < 0 && ['1', '2', '3', '4'].every((s) => TI3[s] > 0) && TI3[1] > TI3[2] && TI3[2] > TI3[3] && TI3[3] > TI3[4]); for (const s of ['1', '2', '3', '4', 'R']) { assert.ok(Math.abs(computeGearboxState({station: 'gearbox', gbMode: '3shaft', gear: s}).ratio - TI3[s]) < 0.006); assert.ok(Math.abs(computeGearboxState({station: 'gearbox', gbMode: '2shaft', gear: s}).ratio - TI2[s]) < 0.006); }
});
thu('Hộp số: càng gạt và thanh trượt không xuyên vào bánh răng nào ở cả sáu tay số', () => {
  const st = buildGearboxStation(), U = st.group.userData, br = ['g4', 'g3Top', 'g2Top', 'g1Top', 'g10Top', 'g5', 'g6', 'g7', 'g8', 'g9', 'g11Rev'], v = new THREE.Vector3(), M4 = () => new THREE.Matrix4(); br.forEach((k) => assert.ok(U[k], k));
  const sau = () => { let max = 0; st.group.updateMatrixWorld(true); U.thanh.forEach((t, ti) => t.traverse((o) => { if (!o.isMesh) return; const P = o.geometry.attributes.position; for (const k of br) { if (k === 'g11Rev' && ti === 2) continue; const G = U[k], inv = M4().copy(G.matrixWorld).invert(), b = new THREE.Box3(); G.traverse((m) => { if (m.isMesh) b.union(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(M4().multiplyMatrices(inv, m.matrixWorld))); });
    const s = b.getSize(new THREE.Vector3()), [ax, a1, a2] = ['x', 'y', 'z'].sort((a, c) => s[a] - s[c]), R = Math.max(s[a1], s[a2]) / 2; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); max = Math.max(max, Math.min(R - Math.hypot(v[a1], v[a2]), v[ax] - b.min[ax], b.max[ax] - v[ax])); } } })); return max * 1000; };
  for (const gear of ['N', '1', '2', '3', '4', 'R']) { for (let i = 0; i < 90; i++) st.update({station: 'gearbox', gbMode: '3shaft', gear, rpm: 2000, clutchPct: 0}, i / 30, 1 / 30); const d = sau(); assert.ok(d < 0.1, `số ${gear}: càng gạt lún vào bánh răng ${d.toFixed(2)} mm`); }
  U.thanh[0].position.x += 0.026; assert.ok(sau() > 1, 'phép đo phải bắt được càng gạt bị đẩy lệch 26 mm');
});
thu('Li hợp: nhả bàn đạp thì ba mặt áp khít, đạp hết thì hở đều hai bên; đĩa ép lùi thật khoảng 2 mm', () => {
  const a = viTriLiHop(0), b = viTriLiHop(100); assert.ok(Math.abs(a.khe1) < 1e-9 && Math.abs(a.khe2) < 1e-9 && b.khe1 > 0.005 && Math.abs(b.khe1 - b.khe2) < 1e-9 && a.matVong - a.dauTrong > 0.0015); assert.equal(computeClutchState({clutchPct: 100}).gapMm, 2);
});
thu('Động cơ: có khe hở nhiệt xupap, công thức Otto dùng số mũ 0,4', () => {
  const l = doc('dong-co/lecture_data.js'), p = doc('dong-co/engine_panel.js');
  assert.ok(!l.includes('0,0 mm tiếp xúc') && l.includes('Khe hở nhiệt đuôi xupap') && p.includes('Math.pow(S.eps, 0.4)') && !p.includes('0.35))'));
});
thu('Vật liệu: composite sợi carbon dẫn điện, độ cứng phủ WC hợp lí, C45 khó hàn, nhựa PA chảy ở khoảng 220 °C, tên gang khớp độ bền', () => {
  assert.equal(BY_ID.composite.conductive, true); assert.match(probeMystery(BY_ID.composite, 'led').text, /YẾU/);
  assert.ok(MATERIALS.every((m) => !(m.hardness.match(/(\d+)\s*HV/) && +m.hardness.match(/(\d+)\s*HV/)[1] > 3000)), 'không vật liệu nào trong bài vượt 3000 HV');
  assert.ok(MATERIALS.every((m) => !(m.hardness.match(/(\d+)\s*HRC/) && +m.hardness.match(/(\d+)\s*HRC/)[1] > 70)));
  assert.ok(BY_ID.thep_c45.weldability <= 0.5 && BY_ID.nhua_nhiet_deo.Tmelt === 220);
  assert.equal(+BY_ID.gang_xam.name.match(/GX(\d+)-/)[1] * 10, BY_ID.gang_xam.sigmaU);
});
thu('Mặt bích: Bước 3 vát mép đầu phải, chưa vát đầu thô bên trái; lỗi lệch tâm chỉ sinh ra từ lần gá thứ hai', () => {
  assert.equal(FLANGE_STEPS[3].chamfLeft, false); assert.match(doc('gia-cong-co-khi/flange3d.js'), /unclamp_early' && st\.step >= 4 \? LECH/);
});
thu('Phay CNC: cung N70 đúng mã lệnh, đúng bán kính, dao không chạm ê-tô', () => {
  const i = GCODE_MILL.findIndex((g) => g.arc), a = GCODE_MILL[i - 1], b = GCODE_MILL[i], R = +b.cmd.match(/R([\d.]+)/)[1];
  const [mx, my] = millArcPoint(0.5), p0 = millArcPoint(0), p1 = millArcPoint(1);
  assert.ok(Math.hypot(p0[0] - a.x, p0[1] - a.y) < 1e-9 && Math.hypot(p1[0] - b.x, p1[1] - b.y) < 1e-9, 'cung không nối đúng hai đầu');
  const A = Math.hypot(a.x - mx, a.y - my), B = Math.hypot(b.x - mx, b.y - my), C = Math.hypot(a.x - b.x, a.y - b.y);
  const cross = (mx - a.x) * (b.y - a.y) - (my - a.y) * (b.x - a.x), r3 = (A * B * C) / (2 * Math.abs(cross));
  assert.ok(Math.abs(r3 - R) < 0.05, `bán kính thật ${r3} khác R${R}`);
  assert.equal(cross > 0 ? 'G03' : 'G02', b.cmd.slice(0, 3), 'sai chiều cung'); // từ điểm đầu, đi vòng qua đỉnh rồi rẽ trái là ngược chiều kim đồng hồ
  for (let k = 0; k <= 700; k++) { const s = computeCncState({cncMode: 'mill_3axis', prog: k / 700}); if (s.zMm < 0) assert.ok(Math.abs(s.yMm) + 6 <= 32.2, 'dao phay ăn ra ngoài phôi, chạm má ê-tô'); assert.equal(s.toolD, 12); }
  for (const g of GCODE_MILL) { const m = g.cmd.match(/([XYZ])(-?\d+)/g) || []; for (const t of m) assert.equal(+t.slice(1), g[t[0].toLowerCase()], `${g.n} toạ độ chữ khác toạ độ chạy`); }
});
thu('Phay CNC: trong cảnh 3D trục Y hướng ra xa người đứng máy (hệ thuận tay phải), gốc W đặt tại X0 Y0', () => {
  const s = doc('chuyen-de-co-khi/st2a_cnc_mill3d.js');
  assert.ok(s.includes('saddleY.position.z = st.yMm * K') && s.includes('axY.position.z = -0.011') && s.includes('wOrigin.position.set(0, 0.037, 0)'));
});
thu('Tiện CNC: chỉ đổi dao ở điểm an toàn, rút dao khỏi rãnh theo X trước khi chạy Z, toạ độ chữ khớp mô phỏng', () => {
  let slot = GCODE_LATHE[0].slot;
  GCODE_LATHE.forEach((g, i) => {
    const t = g.cmd.match(/T0(\d)0\d/); if (t && i) { const pr = GCODE_LATHE[i - 1]; assert.ok(pr.xDia >= 60 && pr.z >= 20, `${g.n} đổi dao khi còn gần phôi (X${pr.xDia} Z${pr.z})`); slot = +t[1]; }
    assert.equal(g.slot, slot, `${g.n} sai số dao`);
    const x = g.cmd.match(/X(-?\d+)/), z = g.cmd.match(/Z(-?\d+)/); if (x) assert.equal(+x[1], g.xDia); if (z) assert.equal(+z[1], g.z);
    if (i && !x) assert.equal(g.xDia, GCODE_LATHE[i - 1].xDia, `${g.n} X đổi mà không có lệnh`); if (i && !z) assert.equal(g.z, GCODE_LATHE[i - 1].z, `${g.n} Z đổi mà không có lệnh`);
  });
  // Lệnh chạy nhanh G00 không được đi xuyên phôi còn lại
  const N = GCODE_LATHE.length - 1;
  for (let k = 0; k <= 4400; k++) {
    const f = (k / 4400) * N, s = computeCncState({cncMode: 'lathe_revolve', prog: k / 4400}), g = GCODE_LATHE[Math.min(N, Math.floor(f) + 1)];
    if (!g.rapid) continue; const i = Math.round((s.latheZmm + 72) / 1.8 - 0.5);
    if (s.latheZmm < -0.9 && i >= 0 && i < 40 && f % 1 > 0.02) assert.ok(s.latheRmm >= s.sliceRadiiMm[i] - 0.6, `${g.n} chạy nhanh xuyên phôi tại Z${s.latheZmm.toFixed(1)}`);
  }
  const cuoi = computeCncState({cncMode: 'lathe_revolve', prog: 1}).sliceRadiiMm, z = (i) => -72 + (i + 0.5) * 1.8;
  cuoi.forEach((r, i) => assert.equal(r, z(i) > -34 && z(i) < -30 ? 10 : z(i) >= -34 ? 12 : z(i) >= -68 ? 18 : 24));
});
thu('Dây chuyền: tôi trước, mài tinh sau; vị trí trạm 3D, nhãn và sơ đồ khớp nhau', () => {
  const ph = AUTO_PH.prod_flow.map((x) => x[1]).join('|'); assert.ok(ph.indexOf('Tôi') < ph.indexOf('Mài'));
  const s = doc('day-chuyen-tu-dong/flow_line3d.js'), xM = +s.match(/grinder\.position\.set\((-?[\d.]+)/)[1], xT = +s.match(/furnace\.position\.set\((-?[\d.]+)/)[1];
  assert.ok(xT < xM); const pTai = (x) => (x + 0.24) / 0.5, [a, b] = s.match(/grindSpark\.visible = p > ([\d.]+) && p < ([\d.]+)/).slice(1).map(Number);
  assert.ok(pTai(xM) > a && pTai(xM) < b, 'tia mài không loé đúng lúc chi tiết ở dưới đá'); assert.equal(flowStage(pTai(xT)), 2); assert.equal(flowStage(pTai(xM)), 1);
});
thu('Kinh tế: cả ba mã đều có điểm hoà vốn trong khoảng thanh trượt, hai bên điểm đó kết luận đảo chiều', () => {
  PRODUCTS.forEach((_, prodIdx) => { const N = computeFactoryMetrics({prodIdx}).breakEvenLot; assert.ok(N > 200 && N < 20000);
    const lo = computeFactoryMetrics({prodIdx, lotSize: N * 0.9}), hi = computeFactoryMetrics({prodIdx, lotSize: N * 1.1}); assert.ok(lo.softCostM < lo.hardCostM && hi.softCostM > hi.hardCostM); });
});
thu('Cam: độ nâng ghi trên bảng bằng độ nâng lớn nhất mà cần đạt được', () => {
  for (const c of CAM_PROFILES) { let m = 0; for (let i = 0; i < 3600; i++) m = Math.max(m, evalCamLift(c.id, (i / 3600) * 2 * Math.PI, c.spanDeg)); assert.ok(Math.abs(m - 1) < 1e-3, `${c.id}: ${m}`); }
});
thu('Rèm quang: không nói Robot dừng hẳn trong 0,02 giây', () => { for (const f of ['automation_db', 'curriculum', 'callouts3d', 'diagrams_svg']) assert.doesNotMatch(doc(`day-chuyen-tu-dong/${f}.js`), /dừng Robot trong 0,02|KHẨN CẤP 0,02/); });
thu('Nhiệt động: áp suất và nhiệt độ liền mạch theo góc, đỉnh ở quanh ĐCT, cửa hai kì khớp mốc nút bấm', () => {
  for (const eps of [16, 18, 22]) { let mx = 0, at = 0; for (let d = 200; d < 539; d += 0.25) { const a = computeDiesel4State(d, eps).pBar, b = computeDiesel4State(d + 0.25, eps).pBar; assert.ok(Math.abs(a - b) < 2.2, `Diesel nhảy áp suất tại ${d}°: ${a} → ${b}`); if (a > mx) { mx = a; at = d; } } assert.ok(at >= 355 && at <= 383 && mx > 60); }
  for (let d = 0; d < 359.75; d += 0.25) assert.ok(Math.abs(computeTwoStrokeState(d).pBar - computeTwoStrokeState(d + 0.25).pBar) < 0.9, `2 kì nhảy áp suất tại ${d}°`);
  assert.ok(Math.abs(computeTwoStrokeState(359.9).pBar - computeTwoStrokeState(0).pBar) < 0.4);
  assert.ok(!computeTwoStrokeState(111).exhOpen && computeTwoStrokeState(113).exhOpen && computeTwoStrokeState(129).trfOpen);
});
thu('Khí thải: DPF nghẹt vẫn lọc bụi, tác hại là áp cản tăng', () => { const a = computeStartIgnExhState({sootPct: 20}), b = computeStartIgnExhState({sootPct: 90}); assert.ok(b.dpfClogged && b.pmCutPct >= a.pmCutPct && b.backPressKpa > a.backPressKpa * 1.8); });
thu('Phanh: đạp nhẹ bánh chưa hãm cứng; đường ướt hãm cứng sớm hơn đường khô; ABS giữ độ trượt nhỏ', () => {
  assert.ok(computeAirAbsState({brakePct: 20, absOn: false, wetRoad: true}).slipPct < 10); assert.equal(computeAirAbsState({brakePct: 50, absOn: false, wetRoad: true}).slipPct, 100);
  assert.ok(computeAirAbsState({brakePct: 50, absOn: false, wetRoad: false}).slipPct < 12); assert.equal(computeAirAbsState({brakePct: 90, absOn: true, wetRoad: true}).slipPct, 18);
});
thu('Đèn: dải sáng cốt từ 50 m, pha từ 100 m như QCVN 09', () => { assert.equal(computeElecSafetyState({lightBeam: 'low'}).beamRangeM, 50); assert.equal(computeElecSafetyState({lightBeam: 'high'}).beamRangeM, 100); });
thu('Bản đóng gói cho học sinh không còn các câu, số đã biết là sai', () => {
  const SAI = ['3,81', '0,0 mm tiếp xúc', '15000 HV', '85 HRC', 'GX15-32', 'TCVN 5705', 'Tháo gá giữa Bước 1', 'G02 X-30 Y18', 'thắng tuyệt đối', 'dừng Robot trong 0,02 giây', 'gần như bằng 0', 'CỐT (~35', 'Cốt 35 m', 'Giả đàn hồi Martensite', 'Vào cua trái (Vỏ 60'];
  for (const b of fs.readdirSync(path.join(REPO, 'cong-nghe'))) { const f = path.join(REPO, 'cong-nghe', b, 'index.html'); if (!fs.existsSync(f)) continue; const h = fs.readFileSync(f, 'utf8'); for (const s of SAI) assert.ok(!h.includes(s), `${b}: còn "${s}"`); }
});
console.log(`${n} phép thử kĩ thuật đều đạt`);
