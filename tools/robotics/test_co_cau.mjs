#!/usr/bin/env node
// Phép thử CƠ CẤU: đo thẳng trên hình 3D của cả 8 bài có máy. Răng có đâm nhau không, tỉ số truyền có đúng số răng không, thanh cứng có co giãn không,
// chỗ tiếp xúc có hở không, bánh xe có trượt không, chi tiết có nhảy vị trí không. Mỗi loại đo đều có đối chứng: cố ý làm sai một chút thì máy đo phải báo.
// Chạy: node tools/robotics/test_co_cau.mjs
import assert from 'node:assert/strict'; import * as THREE from 'three'; import * as D from './kit/do_co_cau.js';
import {buildDrivetrainWorld} from './he-thong-truyen-luc/drivetrain3d.js'; import {buildEngineSystemsWorld} from './he-thong-dong-co/powertrain3d.js'; import {buildChassisWorld} from './khung-gam-an-toan/chassis3d.js';
import {buildShop} from './gia-cong-co-khi/shop3d.js'; import {buildFactory} from './day-chuyen-tu-dong/factory3d.js'; import {buildChuyenDeWorld} from './chuyen-de-co-khi/chuyende3d.js'; import {buildLab} from './vat-lieu-co-khi/lab3d.js'; import {buildEngine} from './dong-co/engine.js';
import {buildCamRig, banKinhCam, CAM} from './day-chuyen-tu-dong/cam_rig3d.js'; import {CAM_PROFILES} from './day-chuyen-tu-dong/automation_db.js'; import {buildRobotLineRig} from './day-chuyen-tu-dong/robot_cell3d.js'; import {buildFlowLineRig} from './day-chuyen-tu-dong/flow_line3d.js';
import {computeTwoStrokeState, nangXupap, VX4, computeStartIgnExhState} from './he-thong-dong-co/thermo_sim.js'; import {DINH_NAP} from './he-thong-dong-co/st2b_valvetrain3d.js'; import {computeProjectState} from './chuyen-de-co-khi/kinematics_cd.js';

let n = 0; const thu = (ten, f) => { f(); n++; console.log('  ✓ ' + ten); }, V3 = THREE.Vector3, mm = (x) => (x * 1000).toFixed(3) + ' mm';
const nen = {auto: true, rpm: 2200, speed: 0.5, loadPct: 60, clutchPct: 0, gear: '2', cardanDeg: 14, gradePct: 12, speedKmh: 60, cylRatio: 1.4, handForceN: 18, tempC: 20, depth: 2, sd: 0.2, sng: 0, tolMm: 0.02, camIdx: 0, prodIdx: 0, matId: 'c45', battNomV: 12.6, brakePct: 60, bumpMm: 45};
const TL = buildDrivetrainWorld(), DC = buildEngineSystemsWorld(), KG = buildChassisWorld(), GC = buildShop(), DC_AU = buildFactory(), CD = buildChuyenDeWorld(), VL = buildLab(), DCO = buildEngine();
const WDCO = {root: DCO.root, update: (S) => { DCO.look.sys = S.xem ?? 'start'; DCO.update({psi: S.prog * 720, rpm: 40, eps: 9, spark: true, real: false}); }};
const chay = (w, cau, i, N, them = {}) => { w.update({...nen, ...cau, prog: i / N, steerDeg: -35 + (70 * i) / N, ...them}, (i * 4) / N, 4 / N); w.root.updateMatrixWorld(true); };

/* ---------- 1. Răng ăn khớp: quét mọi cặp bánh răng trong mọi cảnh ---------- */
const CANH = [
  ['Truyền lực', TL, [...['fr', 'ff', 'rr', 'awd', 'moto'].map((l) => ({station: 'overview', layoutMode: l})), ...['N', '1', '2', '3', '4', 'R'].map((g) => ({station: 'gearbox', gear: g})), ...[0, 14, 24].map((c) => ({station: 'cardan', cardanDeg: c})), ...['straight', 'left', 'right', 'slip'].map((d) => ({station: 'differential', diffMode: d})), {station: 'dyno_ops', opsMode: 'manual'}], 13],
  ['Hệ thống động cơ', DC, [{station: 'power_sys', machIdx: 0}, {station: 'two_diesel', subCyc: 'valves'}, {station: 'lube'}, {station: 'ign_start', cranking: true}], 7],
  ['Khung gầm', KG, [{station: 'steering', steerMode: 'rack_hps'}, {station: 'elec_safety', elecMode: 'bendix_supply', ignState: 'START'}], 2],
  ['Gia công cơ khí', GC, [{station: 'turning'}, {station: 'milling'}, {station: 'drilling'}], 4], ['Dây chuyền tự động', DC_AU, [{station: 'cam'}], 1],
  ['Chuyên đề', CD, [{station: 'cd1_project', projMode: 'hyd_arm'}], 2], ['Vật liệu', VL, [{station: 'tensile'}], 4], ['Động cơ', WDCO, [{}], 2],
];
for (const [ten, w, cs, it] of CANH) thu(`${ten}: mọi cặp bánh răng, bánh côn, thanh răng ăn khớp suốt chu trình, không răng nào đâm vào nhau`, () => {
  const M = new Map(); for (const c of cs) for (let i = 0; i <= 60; i++) { chay(w, c, i, 60); for (const k of D.moiCap(w.root)) { const u = k.A.uuid + k.B.uuid, o = M.get(u) || {ten: `${JSON.stringify(c)} ${k.ten}`, dam: 0, lech: 0}; o.dam = Math.max(o.dam, k.dam); o.lech = Math.max(o.lech, k.lech); M.set(u, o); } }
  assert.ok(M.size >= it, `chỉ thấy ${M.size} cặp, phải có ít nhất ${it}`); for (const k of M.values()) assert.ok(k.dam < 1e-4 && k.lech < 1.5e-4, `${k.ten}: đâm ${mm(k.dam)}, sai khoảng cách trục ${mm(k.lech)}`);
  // đối chứng: xoay một bánh đi nửa bước răng
  const cuoi = D.moiCap(w.root)[0]; if (cuoi) { const g = cuoi.A.userData, t = {x: 'x', y: 'y', z: 'z'}[g.rang?.truc] || ['x', 'y', 'z'][(g.con?.truc || [0, 1, 0]).findIndex((v) => Math.abs(v) > 0.5)], z = (g.rang || g.con).z, r0 = cuoi.A.rotation[t]; cuoi.A.rotation[t] += Math.PI / z; const xau = D.moiCap(w.root).filter((k) => k.A === cuoi.A || k.B === cuoi.A).map((k) => k.dam); cuoi.A.rotation[t] = r0; assert.ok(Math.max(...xau) > 3e-4, 'máy đo không nhận ra răng đâm nhau'); }
});

/* ---------- 2. Tỉ số truyền đo từ góc quay ---------- */
const doTiSo = (w, c, vao, ra, trV, trR) => { chay(w, c, 0, 100); const a = vao.rotation[trV], b = ra.rotation[trR]; chay(w, c, 40, 100); return (ra.rotation[trR] - b) / (vao.rotation[trV] - a); };
const gan = (x, y, e = 1e-6) => assert.ok(Math.abs(x - y) < e, `đo được ${x}, phải là ${y}`);
thu('Hệ thống cơ khí động lực: trục ra chỉ quay theo trục vào qua hai cặp bánh răng 10/18 và 11/17; bánh xe chậm hơn trục truyền 4,1 lần và lăn về phía trước', () => {
  const U = DC.stations.pwr.group.userData, c = {station: 'power_sys', machIdx: 0}; gan(doTiSo(DC, c, U.inShaft, U.outShaft, 'x', 'x'), (10 / 18) * (11 / 17)); gan(doTiSo(DC, c, U.inShaft, U.propShaft, 'x', 'x'), (10 / 18) * (11 / 17)); gan(Math.abs(doTiSo(DC, c, U.propShaft, U.wheels[0], 'x', 'z')), 10 / 41);
  chay(DC, c, 0, 100); const z0 = U.wheels[0].rotation.z; chay(DC, c, 20, 100); assert.ok(U.wheels[0].rotation.z > z0, 'động cơ ở đầu xe phía −X nên xe chạy về −X, bánh phải quay +Z');
});
thu('Bơm nước: đai kéo hai puli cùng chiều, tốc độ tỉ lệ nghịch bán kính; pít-tông chạy cùng tốc độ trục khuỷu', () => {
  const U = DC.stations.clg.group.userData, c = {station: 'cool'}; gan(doTiSo(DC, c, U.pCrank, U.wPump, 'x', 'x'), U.R1 / U.R2);
  for (let i = 0; i < 40; i++) { chay(DC, c, i, 40); const o = U.pistons3[0], a = -o.khuyu.rotation.z, y = U.YK + U.RK * Math.cos(a) + Math.sqrt(U.LK ** 2 - (U.RK * Math.sin(a)) ** 2); assert.ok(Math.abs(o.p.position.y - y) < 1e-9 && Math.abs(Math.cos(-U.pCrank.rotation.x) - Math.cos(a)) < 1e-6); }
});
thu('Trục cam bơm dầu, trục cam dẫn động xích, trục cam dẫn động bánh răng: nửa tốc độ; xích thì cùng chiều, bánh răng thì ngược chiều trục khuỷu', () => {
  const V = DC.stations.vlv.group.userData, c = {station: 'two_diesel', subCyc: 'valves'}; gan(doTiSo(DC, c, V.crkG1, V.camG1, 'z', 'z'), 0.5); gan(doTiSo(DC, c, V.crkG2, V.camG2, 'z', 'z'), -0.5); gan(doTiSo(DC, c, V.camG2, V.lobe2, 'z', 'z'), 1); gan(doTiSo(DC, c, V.camG1, V.lobe1, 'z', 'z'), 1);
  const L = DC.stations.lub.group.userData; gan(Math.abs(doTiSo(DC, {station: 'lube'}, L.crankThrow, L.cam13, 'z', 'z')), 0.5); gan(doTiSo(DC, {station: 'lube'}, L.gp1, L.gp2, 'z', 'z'), -1);
});
thu('Máy công cụ: bánh răng trong hộp quay đúng bằng mâm cặp, dao phay, mũi khoan; mũi khoan xuống bao nhiêu thì tay quay lăn bấy nhiêu trên thanh răng', () => {
  chay(GC, {station: 'turning'}, 30, 100); const g = GC.root.children.flatMap((x) => [x, ...x.children]).filter((x) => x.userData.cc), T = g.find((x) => x.userData.cc.tSpd), P = g.find((x) => x.userData.cc.mSpd), K = g.find((x) => x.userData.cc.dPinion); assert.ok(T && P && K);
  gan(T.userData.cc.tSpd.rotation.x, T.children[3].rotation.x); chay(GC, {station: 'milling'}, 30, 100); gan(P.userData.cc.mSpd.rotation.y, P.children[3].rotation.y);
  const c = {station: 'drilling'}, k = K.userData.cc; chay(GC, c, 0, 100); const y0 = K.children[10].position.y, a0 = k.dPinion.rotation.x, w0 = K.children[3].rotation.x; chay(GC, c, 80, 100); const xuong = y0 - K.children[10].position.y; assert.ok(xuong > 0.05); gan((k.dPinion.rotation.x - a0) * 6 * k.mK, xuong, 1e-9); gan(K.children[3].rotation.x - w0, k.dPinion.rotation.x - a0); gan(k.dPulF.rotation.y, K.children[10].rotation.y); gan(k.dPulB.rotation.y / k.dPulF.rotation.y, 24 / 22);
});
thu('Máy thử kéo: hai vít me quay như nhau, dầm ngang lên đúng một bước ren sau mỗi vòng', () => {
  chay(VL, {station: 'tensile'}, 2, 100); const day = []; VL.root.traverse((o) => { if (o.userData.rang?.truc === 'y' && D.dangHien(o)) day.push(o); }); assert.equal(day.length, 5);
  day.sort((a, b) => a.position.x - b.position.x); let ngang = null; VL.root.traverse((o) => { if (o.userData.part === 'ngam_kep' && D.dangHien(o) && o.parent.position.y > 0.15) ngang = o.parent; }); const y0 = ngang.position.y, g0 = day[0].rotation.y; chay(VL, {station: 'tensile'}, 60, 100);
  gan((-(day[0].rotation.y - g0) / (2 * Math.PI)) * 0.006, ngang.position.y - y0, 1e-9); assert.ok(ngang.position.y > y0); gan(Math.cos(14 * (day[0].rotation.y - day[4].rotation.y)), 1, 1e-6);
});
thu('Động cơ xe máy: đề máy thì mô-tơ quay nhanh hơn trục khuỷu 2,4 lần; máy nổ rồi thì cả bộ bánh răng đề đứng yên', () => {
  const P = DCO.parts; WDCO.update({prog: 0}); const a = P.stRing.rotation.z, b = P.stPinion.rotation.z; for (let i = 1; i <= 20; i++) WDCO.update({prog: i / 40}); gan((P.stPinion.rotation.z - b) / (P.stRing.rotation.z - a), 2.4, 1e-9);
  const c = P.stPinion.rotation.z, k = P.crank.rotation.z; for (let i = 20; i <= 35; i++) WDCO.update({prog: i / 40, xem: 'crank'}); assert.equal(P.stPinion.rotation.z, c); assert.notEqual(P.crank.rotation.z, k);
});

/* ---------- 3. Thanh cứng dài không đổi ---------- */
const giay = (w, c) => { const M = new Map(); for (let i = 0; i <= 80; i++) { chay(w, c, i, 80, c.station === 'hyd_brake' || c.station === 'air_abs' ? {brakePct: (100 * i) / 80} : {}); for (const {o, dai} of D.thanhNoi(w.root)) { const k = M.get(o) || [9, 0]; M.set(o, [Math.min(k[0], dai), Math.max(k[1], dai)]); } } return M; };
thu('Khung gầm: càng chữ A, thanh ổn định, thanh giằng, đòn lái, ty đẩy phanh đều dài không đổi (sai số dưới 1%)', () => {
  let dem = 0; for (const c of [{station: 'suspension', suspMode: 'indep'}, {station: 'suspension', suspMode: 'dep_air'}, {station: 'steering', steerMode: 'rack_hps'}, {station: 'steering', steerMode: 'pitman_11'}, {station: 'hyd_brake', hydMode: 'disc_cut'}, {station: 'hyd_brake', hydMode: 'disc_cut', leakCircuitA: true}, {station: 'air_abs', airMode: 'pneumatic_12'}]) for (const [o, [a, b]] of giay(KG, c)) { dem++; assert.ok(b / a - 1 < 0.01, `${JSON.stringify(c)} thanh ${o.userData.part || ''} dài từ ${mm(a)} tới ${mm(b)}`); }
  assert.ok(dem >= 18, `chỉ đo được ${dem} thanh`); const [o] = D.thanhNoi(KG.root); o.o.userData.b2.position.x += 0.003; assert.ok(Math.abs(D.thanhNoi(KG.root)[0].dai - o.dai) > 1e-4, 'máy đo không nhận ra thanh bị kéo dài');
});
thu('Máy khởi động (hai bài): cần gạt, thanh kéo, vành gạt không rời nhau; lõi rơ-le và khớp một chiều đi đúng bằng hai đầu cần gạt; lúc nhả thì bánh răng ra hẳn khỏi vành răng', () => {
  const xet = (doc) => { const [n0, k0] = [doc(false), doc(true)]; assert.ok(Math.abs(n0.vanh - n0.chan) < 1e-6 && Math.abs(k0.vanh - k0.chan) < 1e-6, 'chân cần gạt rời rãnh vành gạt'); assert.ok(Math.abs(n0.keo - k0.keo) < 1e-6, 'thanh kéo co giãn'); assert.ok(k0.banh - n0.banh > 0.02 && n0.xFly - n0.banh > 0.0175, 'nhả rồi mà răng còn chạm'); assert.ok(Math.abs(k0.banh - k0.xFly) < 0.004); };
  const A = DC.stations.ign, a = (() => { let r; A.group.traverse((o) => { if (o.userData.bendix12) r = o.userData; }); return r; })(); xet((k) => { chay(DC, {station: 'ign_start', cranking: k}, 30, 100); const c = a.forkBot.getWorldPosition(new V3()), t = a.forkTop.getWorldPosition(new V3()); return {vanh: a.bendix12.position.x - 0.030, chan: c.x, keo: Math.hypot(t.x - a.plunger10.position.x - 0.025, t.y - a.ySol), banh: a.bendix12.position.x, xFly: a.xFly}; });
  let b; KG.stations.st6.group.traverse((o) => { if (o.userData.bendixAssy) b = o.userData; }); xet((k) => { chay(KG, {station: 'elec_safety', elecMode: 'bendix_supply', ignState: k ? 'START' : 'OFF'}, 30, 100); const c = b.forkBotPin.getWorldPosition(new V3()), t = b.forkTopPin.getWorldPosition(new V3()); return {vanh: b.bendixAssy.position.x - 0.028, chan: c.x, keo: Math.hypot(t.x - b.solCore.position.x - 0.023, t.y - b.ySol), banh: b.bendixAssy.position.x, xFly: b.xFly}; });
});

/* ---------- 4. Tiếp xúc và đúng pha ---------- */
const khoangCam = (vau, tam, r) => { const P = vau.geometry.attributes.position, v = new V3(), c = D.viTri(tam); let m = 9; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(vau.matrixWorld); m = Math.min(m, Math.hypot(v.x - c.x, v.y - c.y) - r); } return m; };
thu('Phối khí: con lăn luôn tì cam, đũa đẩy, cò mổ, xupap liền nhau; xupap nạp mở lớn nhất sau ĐCT 110°', () => {
  const U = DC.stations.vlv.group.userData; let to = [0, 0]; for (let i = 0; i < 240; i++) { chay(DC, {station: 'two_diesel', subCyc: 'valves'}, i, 240); for (const [c, t] of [[U.lobe1, U.tap1], [U.lobe2, U.tap2]]) { const k = khoangCam(c, t, U.LAN); assert.ok(Math.abs(k) < 1e-4, `khe cam ${mm(k)}`); }
    const e = U.rkr1.localToWorld(new V3(U.XV - U.XG, -0.006, 0)), d = U.v1.localToWorld(new V3(0, U.STV, 0)); assert.ok(Math.abs(e.y - d.y) < 1.5e-4, `cò mổ hở xupap ${mm(e.y - d.y)}`); if (U.lift > to[1]) to = [i * 3, U.lift]; }
  assert.ok(Math.abs(to[0] - DINH_NAP) <= 3, `mở lớn nhất ở ${to[0]}°`); U.tap1.position.y += 0.002; DC.root.updateMatrixWorld(true); assert.ok(khoangCam(U.lobe1, U.tap1, U.LAN) > 1e-3, 'máy đo không nhận ra khe hở');
});
thu('Động cơ hai kì: cửa thải, quét, nạp mở và đóng trên mô hình đúng góc ghi trong bài', () => {
  const U = DC.stations.cyc.group.userData, G = {thai: [112, 248, 'exhOpen'], quet: [128, 232, 'trfOpen'], nap: [305, 55, 'inlOpen']};
  for (const [k, [a, b, ten]] of Object.entries(G)) { const [y, r] = U.CUA[k], mo = (d) => { DC.stations.cyc.update({prog: d / 360}); const p = U.pist2.position.y - U.Y0; return k === 'nap' ? p - 0.026 > y - r : p + 0.030 < y + r; }; for (const [g, s] of [[a, 1], [b, -1]]) { assert.ok(mo(((g + s * 3) % 360 + 360) % 360) && !mo(((g - s * 3) % 360 + 360) % 360), `cửa ${k} sai ở ${g}°`); assert.ok(computeTwoStrokeState((g + s * 3 + 360) % 360)[ten] && !computeTwoStrokeState((g - s * 3 + 360) % 360)[ten]); } }
});
thu('Diesel bốn kì: vấu cam tì con lăn xupap suốt chu trình; xupap nạp và thải chỉ mở đúng kì', () => {
  const U = DC.stations.cyc.group.userData; for (let i = 0; i < 144; i++) { DC.stations.cyc.update({prog: i / 144, dieselEps: 18}); DC.stations.cyc.group.updateMatrixWorld(true); for (const [j, v] of [[0, U.vIn4], [1, U.vEx4]]) { const P = U.vau4[j].v.geometry.attributes.position, c = v.localToWorld(new V3(0, U.STEM + U.rLan4, 0)), q = new V3(); let m = 9; for (let k = 0; k < P.count; k++) { q.fromBufferAttribute(P, k).applyMatrix4(U.vau4[j].v.matrixWorld); m = Math.min(m, Math.hypot(q.y - c.y, q.z - c.z) - U.rLan4); } assert.ok(Math.abs(m) < 8e-5, `khe ${mm(m)} ở ${i * 5}°`); } }
  assert.equal(nangXupap(300, VX4.nap), 0); assert.equal(nangXupap(300, VX4.thai), 0); assert.ok(nangXupap(90, VX4.nap) > 0.8 && nangXupap(620, VX4.thai) > 0.8);
});
thu('Nhiên liệu: Diesel phun theo thứ tự 1–3–4–2, đúng lúc pít-tông ở ĐCT; xăng chỉ hút khi xupap nạp mở, xupap không chạm pít-tông', () => {
  const U = DC.stations.ful.group.userData, thuTu = []; for (let i = 0; i < 900; i++) { DC.stations.ful.update({fuelType: 'diesel', speed: 0.5, loadPct: 60}, i * 0.005); U.crSprays.forEach((c, k) => { if (c.sp.visible) { if (thuTu.at(-1) !== k + 1) thuTu.push(k + 1); assert.ok(c.ps.position.y - U.Y0 > 0.056 + 0.014 * 0.85, `XL${k + 1} phun khi pít-tông ở thấp`); } }); }
  const k = thuTu.indexOf(1); assert.deepEqual(thuTu.slice(k, k + 4), [1, 3, 4, 2]);
  for (const [f, pis, van] of [['carb', U.cPis, U.cValve], ['efi', U.efiPis, U.efiValve]]) for (let i = 0; i < 400; i++) { DC.stations.ful.update({fuelType: f, speed: 0.5, loadPct: 60}, i * 0.0126); assert.ok(van.position.y - 0.002 - (pis.position.y + 0.022) > 0.001, `${f}: xupap chạm pít-tông`); const d = DC.stations.ful.group.userData.deg; if (d > 200 && d < 700) assert.equal(DC.stations.ful.group.userData.nap, 0); }
});
thu('Đánh lửa: tia lửa bật đúng lúc cam bắt đầu mở tiếp điểm, mỏ quẹt đang đối diện cọc nối tới đúng bugi', () => {
  let u; DC.stations.ign.group.traverse((o) => { if (o.userData.cam7) u = o.userData; }); for (let i = 0; i < 400; i++) { const S = {station: 'ign_start', st6Mode: 'ignition', ignType: 'dist_4', prog: i / 400, rpm: 2400}, t = computeStartIgnExhState(S); DC.update({...nen, ...S}, 1); const mo = u.nang7(t.phan); if (t.dwellClosed) assert.equal(mo, 0); if (t.phan % 1 > 0.7 && t.phan % 1 < 0.95) assert.ok(mo > 2e-4);
    if (t.sparkFlash) { const cop = [1, 3, 4, 2].indexOf(t.firingCyl) * (Math.PI / 2), lech = Math.atan2(Math.sin(-u.distRotor.rotation.y - cop), Math.cos(-u.distRotor.rotation.y - cop)); assert.ok(Math.abs(lech) < 0.26, `mỏ quẹt lệch cọc ${lech}`); } }
});
thu('Cam và cần lắc: con lăn chạm mặt cam ở mọi dạng cam, đo trên biên dạng mịn gấp mười', () => {
  const c = buildCamRig(), U = c.group.userData; for (let k = 0; k < CAM_PROFILES.length; k++) { const pr = CAM_PROFILES[k], li = (k === 3 ? 19 : pr.liftMm) / 20, sp = k === 3 ? 200 : pr.spanDeg; for (let i = 0; i < 90; i++) { c.update({camIdx: k, prog: i / 90}); const g = -U.rocker.rotation.z, x = CAM.XC - CAM.TAY * Math.cos(g), y = CAM.YC + CAM.TAY * Math.sin(g) - CAM.Y; let m = 9; for (let j = 0; j < 2400; j++) { const p = (j / 2400) * 2 * Math.PI, r = banKinhCam(pr.id, li, sp, p), t = p - (i / 90) * 2 * Math.PI; m = Math.min(m, Math.hypot(x - Math.cos(t) * r, y - Math.sin(t) * r)); } assert.ok(Math.abs(m - CAM.R_ROL) < 5e-5, `${pr.id}: khe ${mm(m - CAM.R_ROL)}`); } }
});
thu('Phanh tang trống: pít-tông xi lanh con đi đúng bằng quãng đường đầu guốc đi', () => {
  const d = KG.stations.st4.group.userData.drumAssy.group.userData; let x0; for (const p of [0, 40, 80, 100]) { chay(KG, {station: 'hyd_brake', hydMode: 'drum_park'}, 1, 10, {brakePct: p}); const x = d.wcPistR.position.x - d.rC[0]; x0 ??= x; const di = 0.112 * Math.sin(-d.shoePivotR.rotation.z); gan(x - x0, di, 2e-5); }
});

/* ---------- 5. Bánh xe lăn không trượt ---------- */
thu('Xe chạy trên sa bàn, xe đổ đèo, bánh qua mô đất: quãng lăn bằng quãng đường', () => {
  let u; KG.stations.st6.group.traverse((o) => { if (o.userData.sedWhs) u = o.userData; }); const xet = (c, xe, bs, R, dau) => { chay(KG, c, 5, 100); const a = xe.position.x, g = bs[0].userData.spin.rotation.z; chay(KG, c, 45, 100); const q = xe.position.x - a; assert.ok(Math.abs(q) > 0.02); gan(-(bs[0].userData.spin.rotation.z - g) * R, q, 1e-6); assert.equal(Math.sign(q), dau); };
  xet({station: 'elec_safety', elecMode: 'safety_50m'}, u.sedan, u.sedWhs, 0.017, 1); xet({station: 'elec_safety', elecMode: 'safety_50m'}, u.truck, u.trkWhs, 0.020, -1); xet({station: 'elec_safety', elecMode: 'safety_50m', roadScene: 'downhill_gear'}, u.hillCar, u.hcWhs, 0.022, 1);
  const s = KG.stations.st2A.group.userData, c = {station: 'suspension', suspMode: 'indep'}; chay(KG, c, 10, 100); const z = s.bump.position.z, g = s.wL.userData.spin.rotation.x; chay(KG, c, 60, 100); gan(-(s.wL.userData.spin.rotation.x - g) * s.R, s.bump.position.z - z, 1e-6);
});

/* ---------- 6. Tay gắp, thay dao, rô-bốt, băng chuyền ---------- */
thu('Tay gắp thuỷ lực: số hành trình trên màn hình bằng quãng pít-tông đi trong mô hình; ngàm khép vừa chạm lon; hai bệ đúng cao độ lon; hết chu trình về đúng chỗ đầu', () => {
  const P = CD.machines.m1a.parts, c = {station: 'cd1_project', projMode: 'hyd_arm'}, st = (p) => computeProjectState({...nen, ...c, prog: p}); chay(CD, c, 0, 100); const x6 = P.cyl6Pist.position.x, x4 = P.cyl4Pist.position.x, r0 = P.rack7Grp.position.x;
  for (const p of [10, 25, 33, 50, 64, 80, 87, 95]) { chay(CD, c, p, 100); const s = st(p / 100); gan((P.cyl6Pist.position.x - x6) * 1000, s.s2RotMm, 1e-6); gan((P.cyl4Pist.position.x - x4) * 1000, s.s2GripMm, 1e-6); gan(P.rack7Grp.position.x - r0, P.cyl4Pist.position.x - x4, 1e-9); assert.ok(s.s2LiftMm < 20.1 && s.s1LiftMm / s.s2LiftMm - s.gain < 1e-9); gan(s.jawAngle, 0.5 - s.rackShiftM / P.RBR, 1e-12); }
  chay(CD, c, 40, 100); gan(st(0.4).jawOpenMm, 33, 0.3); const day = (o) => D.viTri(P.can).y - 0.031 - (D.viTri(o).y + 0.006); chay(CD, c, 32, 100); gan(day(P.padPick), 0, 2e-4); chay(CD, c, 85, 100); gan(day(P.padDrop), 0, 2e-4); const a = st(0), b = st(1); for (const k of ['armPitch', 'colYaw', 'jawAngle']) gan(a[k], b[k], 1e-9);
});
thu('Tay đôi thay dao: lúc kẹp, hai mỏ trùng trục dao chờ và trục chính; xoay đúng nửa vòng thì hai dao đổi chỗ', () => {
  const P = CD.machines.m2a.parts, c = {station: 'cd2_cnc', cncMode: 'mill_3axis'}, luc = (v) => chay(CD, c, (0.15 + 0.8 * v) / 7, 1), v = (o) => D.viTri(o); luc(0.195); const [a, b] = P.daoTay.map(v), tc = v(P.headZ), cho = v(P.daoCho); assert.ok(Math.hypot(a.x - cho.x, a.z - cho.z) < 5e-4 && Math.hypot(b.x - tc.x, b.z - tc.z) < 5e-4 && Math.abs(b.y - tc.y) < 1e-3); luc(0.785); const a2 = v(P.daoTay[0]); assert.ok(Math.hypot(a2.x - tc.x, a2.z - tc.z) < 5e-4 && Math.abs(a2.y - v(P.headZ).y) < 1e-3);
});
thu('Ô rô-bốt: phôi luôn nằm trong tay kẹp hoặc trên mâm; tay ra hẳn rồi cửa mới đóng và mới cắt', () => {
  const r = buildRobotLineRig(), R = r.group.userData, zCua = -0.110 + 0.046; for (let i = 0; i <= 800; i++) { const p = i / 800; r.update({prog: p, prodIdx: 0}, 1); r.group.updateMatrixWorld(true); const L = D.viTri(R.armSupport.tcp), Q = D.viTri(R.armFunc.tcp), kin = R.cncDoor.position.y < 0.184 + 0.09; for (const t of [L, Q]) if (t.z < zCua + 0.012) assert.ok(!kin, `p = ${p}: tay còn ở cửa mà cửa đã đóng`); if (R.cncHead.position.y < 0.20) assert.ok(L.z > zCua + 0.02 && Q.z > zCua + 0.02); if (p > 0.2 && p < 0.38) assert.ok(R.wp.position.distanceTo(L) < 2e-4); if (p > 0.675 && p < 0.82) assert.ok(R.wp.position.distanceTo(Q) < 2e-4); }
});
thu('Băng chuyền loại phế phẩm: tấm gạt chạm rồi mới đẩy, không xuyên phôi, cuối cùng phôi nằm trong thùng', () => {
  const f = buildFlowLineRig(), U = f.group.userData; for (let i = 670; i <= 1000; i++) { f.update({prog: i / 1000, tolMm: 0.08}, 1); const mat = U.pneuRod.position.z + 0.0235, sau = U.partItem.position.z - 0.0155; if (i < 760) assert.ok(sau - mat > -1e-5, `tấm gạt lấn phôi ${mm(mat - sau)}`); } gan(U.partItem.position.z, U.scrapBin.position.z, 0.003); assert.ok(U.partItem.position.y > 0.03 + 0.0145 && U.partItem.position.y < 0.05);
});

/* ---------- 7. Không chi tiết nào nhảy vị trí ---------- */
thu('Chuyển động liền mạch: chia chu trình làm 1200 mốc, giữa hai mốc liền nhau không chi tiết nào nhảy quá 16 mm, ở mọi cảnh có tay máy và cơ cấu chép hình', () => {
  const buoc = (w, c, N, a, b) => { let pv = null, to = [0, '']; for (let i = Math.ceil(a * N); i <= b * N; i++) { chay(w, c, i, N); const cur = new Map(); w.root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.geometry.type !== 'SphereGeometry' && D.dangHien(o)) cur.set(o, D.viTri(o)); }); if (pv) for (const [o, p] of cur) { const q = pv.get(o); if (q && p.distanceTo(q) > to[0]) to = [p.distanceTo(q), `${o.userData.part} ở ${(i / N).toFixed(3)}`]; } pv = cur; } return to; };
  for (const [w, c] of [[DC_AU, {station: 'robot_line'}], [DC_AU, {station: 'prod_flow'}], [DC_AU, {station: 'prod_flow', tolMm: 0.08}], [DC_AU, {station: 'cam'}], [CD, {station: 'cd1_project', projMode: 'hyd_arm'}], [CD, {station: 'cd2_cnc', cncMode: 'mill_3axis'}], [CD, {station: 'cd2_cnc', cncMode: 'lathe_revolve'}], [VL, {station: 'forge'}], [KG, {station: 'air_abs', airMode: 'abs_wet'}]]) { const [d, o] = buoc(w, c, 1200, 0, 0.999); assert.ok(d < 0.016, `${JSON.stringify(c)}: ${o} nhảy ${mm(d)}`); }
});
console.log(`${n} phép thử cơ cấu đều đạt`);
