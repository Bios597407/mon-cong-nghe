// Trạm 3: Hộp số 3 trục (Cánh Diều H24.3) và hộp số 2 trục cầu trước (KNTT H22.5).
// Mọi bánh răng một mô-đun, răng thân khai lọt đúng rãnh. Cần số đẩy thanh trượt, thanh trượt mang càng gạt, càng gạt đẩy ống gài: vị trí ống gài tính thẳng từ góc cần số.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeGearboxState, computeClutchState, buocTruc} from './kinematics_sim.js';
import {Y0, latY, cylX, flangeX, makeGearX, makeBevelGear, makePipe, makeFlowStream} from './cad_drv.js';
import {rangX, vongChia, gocKhop, huongTu} from '../kit/banh_rang.js';

/* Kích thước dọc trục của một bộ đồng tốc, tính từ mặt phẳng giữa (mét) */
export const DT = {moayo: 0.011, ong: 0.010, vau: 0.021, truot: 0.0165}; // nửa moay-ơ, nửa ống gài, mép trong vành vấu bánh răng, quãng trượt
export const CAN = {duoi: 0.040, ngang: 0.36, lui: 0.0185, x: 0.02}; // tay đòn dưới của cần số, góc nghiêng ngang, quãng trượt bánh răng lùi, vị trí cần
/** Vị trí cần số: x trái (−1) giữa (0) phải (1); y về trước (−1) hoặc kéo ra sau (1). Khe chữ H: 1 và 3 ở trước, 2, 4 và R ở sau. */
export const KHE = {N: [0, 0], 1: [-1, -1], 2: [-1, 1], 3: [0, -1], 4: [0, 1], R: [1, 1]};
const TRUC = 0.0145;
// Tỉ số truyền tính thẳng từ số răng (bảng hiện số đã làm tròn hai chữ số)
export const TI3 = {N: 0, 1: (24 / 14) * (26 / 12), 2: (24 / 14) * (22 / 16), 3: (24 / 14) * (18 / 20), 4: 1, R: -(24 / 14) * (18 / 10)}, TI2 = {N: 0, 1: 27 / 9, 2: 24 / 12, 3: 21 / 15, 4: 1, R: -28 / 9};

function vanhVau(tuMat, huong) { // vành vấu (răng gài) liền với bánh răng số, hướng về ống gài
  const dai = Math.abs(tuMat), v = makeGearX(TRUC + 0.0012, dai, 24, MAT.steel(), 0.010); v.position.x = huong * (0.008 + dai / 2); return v;
}
function vanhTron(x, r0, r1, w, mat) { const o = latY([[r0, -w / 2], [r1, -w / 2], [r1, w / 2], [r0, w / 2], [r0, -w / 2]], 28, 0, Math.PI * 2, mat); o.geometry.rotateZ(-Math.PI / 2); o.position.x = x; return o; }
function boDongToc(x, y, z) {
  const quay = new THREE.Group(), ong = new THREE.Group(); quay.position.set(x, y, z); ong.position.set(x, y, z);
  quay.add(makeGearX(TRUC, DT.moayo * 2, 24, MAT.anod('#475569'), 0.0095), vanhTron(-0.0140, 0.0125, 0.0162, 0.005, MAT.anod('#b45309')), vanhTron(0.0140, 0.0125, 0.0162, 0.005, MAT.anod('#b45309')));
  const w = DT.ong, o = latY([[0.0168, -w], [0.0215, -w], [0.0215, -0.0038], [0.0183, -0.0038], [0.0183, 0.0038], [0.0215, 0.0038], [0.0215, w], [0.0168, w], [0.0168, -w]], 32, 0, Math.PI * 2, MAT.gold()); o.geometry.rotateZ(-Math.PI / 2); ong.add(o);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2, d = new THREE.Mesh(rbox(0.0052, 0.0012, 0.004, 0.0004), MAT.dark()); for (const s of [-1, 1]) { const e = d.clone(); e.position.set(s * 0.0069, 0.0215 * Math.cos(a), 0.0215 * Math.sin(a)); e.rotation.x = a; ong.add(e); } } // vạch đánh dấu để thấy ống quay
  markKeepXray(quay); markKeepXray(ong); tagCut(quay, 'synchro_g12', null, true); tagCut(ong, 'synchro_g12', null, true); return {quay, ong};
}
function vongCang(r, mat = MAT.alu()) { const g = new THREE.TorusGeometry(r, 0.0021, 8, 24, Math.PI * 1.15); g.rotateZ(-Math.PI * 0.075); g.rotateY(Math.PI / 2); return new THREE.Mesh(g, mat); }
const hop = (w, h, d, x, y, z, mat) => { const m = new THREE.Mesh(rbox(w, h, d, Math.min(w, h, d) * 0.18), mat); m.position.set(x, y, z); m.castShadow = true; return m; };

export function buildGearboxStation() {
  const g = new THREE.Group(), m = (0.070 * 2) / 38; // mô-đun chung: Z trên + Z dưới = 38, khoảng cách trục 70 mm
  const yBot = Y0 + 0.092, yTop = yBot + 0.070, z0 = 0.004, yRay = Y0 + 0.222, yChot = yRay + CAN.duoi;
  const d9 = vongChia(20, m), d10 = vongChia(28, m), dyR = (d9 * d9 - d10 * d10 + 0.0049) / 0.14, yRev = yBot + dyR, zRev = z0 + Math.sqrt(d9 * d9 - dyR * dyR); // tâm BR (11) chạm vòng chia cả (9) lẫn (10), đặt phía trước cho dễ thấy

  const g3 = new THREE.Group();
  const base3 = new THREE.Mesh(rbox(0.56, 0.016, 0.22, 0.004), MAT.dark()); base3.position.set(0, Y0 + 0.008, 0);
  const sump = new THREE.Mesh(rbox(0.42, 0.014, 0.14, 0.003), MAT.anod('#1e293b')); sump.position.set(0, Y0 + 0.020, 0);
  const gbCase = makeCutHousing(0.46, 0.186, 0.175, 0.006, MAT.anod('#475569'), {top: false}); gbCase.position.set(0, Y0 + 0.118, -0.004); tagCut(gbCase, 'output_shaft_3');
  const nap = makeCutHousing(0.36, 0.036, 0.075, 0.005, MAT.anod('#334155'), {top: false, bottom: false}); nap.position.set(0.03, Y0 + 0.229, z0);
  g3.add(base3, sump, gbCase, nap, hop(0.145, 0.005, 0.075, -0.0775, Y0 + 0.2445, z0, MAT.anod('#334155')), hop(0.165, 0.005, 0.075, 0.1275, Y0 + 0.2445, z0, MAT.anod('#334155')));
  for (const [bx, by] of [[-0.228, yTop], [0.228, yTop], [-0.228, yBot], [0.228, yBot]]) { const bw = flangeX(0.017, 0.010, 4, MAT.anod('#94a3b8')); bw.position.set(bx, by, z0); g3.add(bw); }

  // Trục sơ cấp (I) hết ngay sau BR 4; trục thứ cấp (III) tách riêng, đầu trái tựa ổ bi trong lòng trục (I)
  const shI = cylX(0.010, 0.010, 0.154, 16, MAT.steel()); shI.position.set(-0.220, yTop, z0); tagCut(shI, 'input_shaft_1', null, true);
  const pilotB = cylX(0.0118, 0.0118, 0.006, 14, MAT.anod('#dc2626')); pilotB.position.set(-0.1395, yTop, z0);
  const shIII = new THREE.Group(); shIII.position.set(0, yTop, z0); { const c = cylX(0.0095, 0.0095, 0.370, 16, MAT.steel()); c.position.x = 0.0475; shIII.add(c); for (const s of [1, -1]) for (const [x, l] of [[-0.03, 0.05], [0.111, 0.030], [0.200, 0.055]]) shIII.add(hop(l, 0.0016, 0.0024, x, s * 0.0098, 0, MAT.dark())); } tagCut(shIII, 'output_shaft_3', null, true);
  const shII = cylX(0.010, 0.010, 0.45, 16, MAT.steel()); shII.position.set(0, yBot, z0); tagCut(shII, 'layshaft_2', null, true);
  const shIV = cylX(0.0062, 0.0062, 0.104, 14, MAT.steel()); shIV.position.set(0.174, yRev, zRev); tagCut(shIV, 'reverse_idler_11', null, true);
  const chanIV = hop(0.008, yRev - Y0 - 0.020, 0.014, 0.127, (yRev + Y0 + 0.020) / 2, zRev, MAT.anod('#334155'));
  g3.add(shI, pilotB, shIII, shII, shIV, chanIV);

  const dat = (z, x, y, zz, mat, lo) => { const o = rangX(z, m, 0.016, mat, lo); o.position.set(x, y, zz); return o; };
  const X = {4: -0.155, 3: -0.072, 2: -0.005, 1: 0.074, R: 0.148}, xG2 = (X[4] + X[3]) / 2, xG1 = (X[2] + X[1]) / 2;
  const g4 = dat(14, X[4], yTop, z0, MAT.gold(), 0.009), g3Top = dat(18, X[3], yTop, z0, MAT.alu(), 0.010), g2Top = dat(22, X[2], yTop, z0, MAT.alu(), 0.010), g1Top = dat(26, X[1], yTop, z0, MAT.alu(), 0.010), g10Top = dat(18, X.R, yTop, z0, MAT.alu(), 0.009);
  g4.add(vanhVau(xG2 - DT.vau - (X[4] + 0.008), 1)); g3Top.add(vanhVau(X[3] - 0.008 - (xG2 + DT.vau), -1)); g2Top.add(vanhVau(xG1 - DT.vau - (X[2] + 0.008), 1)); g1Top.add(vanhVau(X[1] - 0.008 - (xG1 + DT.vau), -1));
  tagCut(g4, 'input_shaft_1', null, true); [g3Top, g2Top, g1Top, g10Top].forEach((o) => tagCut(o, 'output_shaft_3', null, true));
  const duoi = [[24, X[4]], [20, X[3]], [16, X[2]], [12, X[1]], [10, X.R]].map(([z, x]) => dat(z, x, yBot, z0, MAT.steel(), 0.0098)), [g5, g6, g7, g8, g9] = duoi; duoi.forEach((o) => tagCut(o, 'layshaft_2', null, true));
  const g11Rev = new THREE.Group(); g11Rev.position.set(X.R + CAN.lui, yRev, zRev); g11Rev.add(rangX(10, m, 0.016, MAT.accent(), 0.0066), vanhTron(0.0105, 0.0066, 0.0125, 0.005, MAT.accent()), vanhTron(0.0155, 0.0066, 0.0092, 0.005, MAT.accent()), vanhTron(0.0205, 0.0066, 0.0125, 0.005, MAT.accent())); tagCut(g11Rev, 'reverse_idler_11', null, true);

  const G2 = boDongToc(xG2, yTop, z0), G1 = boDongToc(xG1, yTop, z0);
  // Ba thanh trượt song song trong nắp: 1–2 (sau), 3–4 (giữa), lùi (trước). Mỗi thanh mang một càng gạt và một ngàm nhận đầu cần số.
  const thanh = [-0.014, 0, 0.014].map((dz, i) => { const t = new THREE.Group(), zz = z0 + dz; t.add(...[(() => { const c = cylX(0.004, 0.004, 0.40, 10, MAT.steel()); c.position.set(0.03, yRay, zz); return c; })(), hop(0.004, 0.015, 0.010, CAN.x - 0.0062, yRay + 0.004, zz, MAT.alu()), hop(0.004, 0.015, 0.010, CAN.x + 0.0062, yRay + 0.004, zz, MAT.alu())]); g3.add(t); return t; });
  const cang = (t, x, dz) => { const v = vongCang(0.0209); v.position.set(x, yTop, z0); t.add(v, hop(0.006, 0.0262, 0.009, x, yTop + 0.0362, z0, MAT.alu()), hop(0.006, 0.007, Math.abs(dz) + 0.009, x, Y0 + 0.2115, z0 + dz / 2, MAT.alu()), hop(0.006, 0.014, 0.008, x, Y0 + 0.217, z0 + dz, MAT.alu())); };
  cang(thanh[0], xG1, -0.014); cang(thanh[1], xG2, 0);
  { const x = X.R + CAN.lui + 0.0155, v = vongCang(0.0116); v.position.set(x, yRev, zRev); const y1 = yRev + 0.0125, z1 = z0 + 0.0185; thanh[2].add(v, hop(0.0045, yRay - y1, 0.005, x, (yRay + y1) / 2, z1, MAT.alu()), hop(0.0045, 0.006, zRev - z1 + 0.006, x, y1 + 0.002, (zRev + z1) / 2, MAT.alu()), hop(0.0045, 0.008, 0.012, x, yRay, z0 + 0.0165, MAT.alu())); }
  thanh.forEach((t, i) => { markKeepXray(t); tagCut(t, i === 2 ? 'reverse_idler_11' : 'synchro_g12', null, true); });
  const stickTurret = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.023, 0.016, 18, 1, true), MAT.anod('#475569')); stickTurret.material.side = THREE.DoubleSide; stickTurret.position.set(CAN.x, yChot - 0.008, z0);
  const stickPivot = new THREE.Group(); stickPivot.position.set(CAN.x, yChot, z0);
  const que = (r, l, y) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 12), MAT.steel()); c.position.y = y; return c; }, stickKnob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 12), MAT.dark()); stickKnob.position.y = 0.078;
  stickPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.0115, 14, 12), MAT.steel()), que(0.0048, 0.078, 0.039), stickKnob, que(0.0038, CAN.duoi + 0.004, -(CAN.duoi + 0.004) / 2)); markKeepXray(stickPivot); tagCut(stickPivot, 'synchro_g12');
  g3.add(g4, g3Top, g2Top, g1Top, g10Top, ...duoi, g11Rev, G2.quay, G2.ong, G1.quay, G1.ong, stickTurret, stickPivot);

  const mkPath = (xUp, col) => makeFlowStream(makePipe([[-0.25, yTop, 0.030], [-0.155, yTop, 0.030], [-0.155, yBot, 0.030], [xUp, yBot, 0.030], [xUp, yTop, 0.030], [0.22, yTop, 0.030]], 0.003, MAT.glass(col), 24).curve, 14, 0.0046, col);
  const sG1 = mkPath(X[1], '#f97316'), sG2 = mkPath(X[2], '#f97316'), sG3 = mkPath(X[3], '#f97316');
  const sDir = makeFlowStream(makePipe([[-0.25, yTop, 0.030], [-0.11, yTop, 0.030], [0.22, yTop, 0.030]], 0.003, MAT.glass('#22c55e'), 16).curve, 10, 0.0046, '#22c55e');
  const sRev = makeFlowStream(makePipe([[-0.25, yTop, 0.030], [-0.155, yTop, 0.030], [-0.155, yBot, 0.030], [0.118, yBot, 0.030], [X.R, yBot, 0.044], [X.R, yRev, zRev + 0.026], [X.R, yTop, 0.044], [0.22, yTop, 0.030]], 0.003, MAT.glass('#ef4444'), 28).curve, 14, 0.0046, '#ef4444');
  g3.add(sG1.mesh, sG2.mesh, sG3.mesh, sDir.mesh, sRev.mesh);

  // ================= 2. HỘP SỐ 2 TRỤC CẦU TRƯỚC (KNTT H22.5): bộ đồng tốc trên trục thứ cấp, có cặp bánh răng lùi =================
  const g2 = new THREE.Group(), y2In = Y0 + 0.168, y2Out = Y0 + 0.110, y2Diff = Y0 + 0.062, z2Diff = 0.032, m2 = 0.058 / 18, mR = 0.0026, mC = (Math.hypot(y2Out - y2Diff, z2Diff) * 2) / 42;
  const base2 = new THREE.Mesh(rbox(0.56, 0.016, 0.24, 0.004), MAT.dark()); base2.position.set(0, Y0 + 0.008, 0);
  const ffCase = makeCutHousing(0.46, 0.194, 0.19, 0.006, MAT.anod('#334155'), {top: false}); ffCase.position.set(0, Y0 + 0.114, 0);
  const ffWallTop = new THREE.Mesh(rbox(0.46, 0.010, 0.18, 0.003), MAT.alu()); ffWallTop.position.set(0, Y0 + 0.214, 0);
  const s2In = cylX(0.0095, 0.0095, 0.37, 16, MAT.steel()); s2In.position.set(-0.045, y2In, 0);
  const s2Out = new THREE.Group(); s2Out.position.set(0, y2Out, 0); s2Out.add(cylX(0.0095, 0.0095, 0.45, 16, MAT.steel())); for (const s of [1, -1]) for (const [x, l] of [[-0.02, 0.04], [0.12, 0.03], [0.185, 0.05]]) s2Out.add(hop(l, 0.0016, 0.0024, x, s * 0.0098, 0, MAT.dark()));
  const d2 = (z, mm, x, y, zz, mat, lo = 0.0092) => { const o = rangX(z, mm, 0.014, mat, lo); o.position.set(x, y, zz); return o; };
  const ffPairs = [[-0.125, 9, 27, 1], [-0.055, 12, 24, -1], [0.015, 15, 21, 1], [0.085, 18, 18, -1]].map(([x, zA, zB, h]) => { const a = d2(zA, m2, x, y2In, 0, MAT.gold()), b = d2(zB, m2, x, y2Out, 0, MAT.alu(), 0.010), v = makeGearX(TRUC + 0.0012, 0.007, 24, MAT.steel(), 0.010); v.position.x = h * 0.0105; b.add(v); g2.add(a, b); return {a, b, zA, zB, x, pha: gocKhop(0, zA, zB, Math.PI, 0)}; });
  const F12 = boDongToc(-0.090, y2Out, 0), F34 = boDongToc(0.050, y2Out, 0);
  const thanh2 = [-0.090, 0.050].map((x) => { const t = new THREE.Group(), v = vongCang(0.0209); v.rotation.x = -Math.PI / 2; v.position.set(x, y2Out, 0); const r = cylX(0.0035, 0.0035, 0.10, 10, MAT.steel()); r.position.set(x, y2Out, -0.052); t.add(v, hop(0.006, 0.009, 0.030, x, y2Out, -0.038, MAT.alu()), r); g2.add(t); return t; });
  const a1 = vongChia(23, mR), a2 = vongChia(42, mR), dyF = (a1 * a1 - a2 * a2 + 0.058 * 0.058) / 0.116, yRv = y2In - dyF, zRv = Math.sqrt(a1 * a1 - dyF * dyF), xRv = -0.181;
  const ffRa = d2(9, mR, xRv, y2In, 0, MAT.gold()), ffRb = d2(28, mR, xRv, y2Out, 0, MAT.alu()), ffRi = new THREE.Group(); ffRi.position.set(xRv + 0.0165, yRv, zRv); ffRi.add(rangX(14, mR, 0.014, MAT.accent(), 0.0062)); const ffRs = cylX(0.0058, 0.0058, 0.075, 12, MAT.steel()); ffRs.position.set(-0.188, yRv, zRv);
  const ffPinion4 = rangX(12, mC, 0.015, MAT.gold(), 0.009); ffPinion4.position.set(0.148, y2Out, 0);
  const ffCrown5 = rangX(30, mC, 0.015, MAT.anod('#1d4ed8'), 0.012); ffCrown5.position.set(0.148, y2Diff, z2Diff);
  const ffCage6 = cylX(0.024, 0.024, 0.054, 18, MAT.anod('#b91c1c')); ffCage6.position.set(0.105, y2Diff, z2Diff);
  const ffDiffL = makeBevelGear(0.015, 0.008, 0.010, 12, MAT.anod('#ea580c'), '+x', 0.005); ffDiffL.position.set(0.084, y2Diff, z2Diff);
  const ffDiffR = makeBevelGear(0.015, 0.008, 0.010, 12, MAT.anod('#16a34a'), '-x', 0.005); ffDiffR.position.set(0.126, y2Diff, z2Diff);
  const ffAxle7 = cylX(0.0085, 0.0085, 0.34, 14, MAT.steel()); ffAxle7.position.set(0.095, y2Diff, z2Diff);
  const duoiFF = [[0.148, y2Out, 0.026], [0.148, y2Diff, z2Diff + 0.022], [-0.04, y2Diff, z2Diff + 0.022]], dongFF = (x, giua, col) => { const f = makeFlowStream(makePipe([[-0.22, y2In, 0.026], [x, y2In, 0.026], ...giua, [x, y2Out, 0.026], ...duoiFF], 0.003, MAT.glass(col), 28).curve, 14, 0.0044, col); g2.add(f.mesh); return f; };
  const ffFlows = Object.fromEntries([...ffPairs.map((p, i) => [String(i + 1), dongFF(p.x, [], '#0284c7')]), ['R', dongFF(xRv, [[xRv, yRv, zRv + 0.026]], '#ef4444')]]);
  g2.add(base2, ffCase, ffWallTop, s2In, s2Out, F12.quay, F12.ong, F34.quay, F34.ong, ffRa, ffRb, ffRi, ffRs, ffPinion4, ffCrown5, ffCage6, ffDiffL, ffDiffR, ffAxle7);
  for (const [bx, by] of [[-0.228, y2In], [-0.228, y2Out], [0.228, y2Out]]) { const bw = flangeX(0.016, 0.010, 4, MAT.anod('#94a3b8')); bw.position.set(bx, by, 0); g2.add(bw); }
  tagCut(g2, 'transaxle_ff'); markKeepXray(s2In); markKeepXray(s2Out); markKeepXray(ffAxle7); g2.visible = false;
  g.add(g3, g2);

  const q = {vao: 0, ra: 0}, U = g.userData = {yTop, yBot, yRev, zRev, z0, m, m2, mR, mC, X, xG1, xG2, g3, g2, g4, g3Top, g2Top, g1Top, g10Top, g5, g6, g7, g8, g9, g11Rev, shI, shII, shIII, synG1: G1.ong, synG2: G2.ong, hubG1: G1.quay, hubG2: G2.quay, ffSyn12: F12.ong, ffSyn34: F34.ong, ffPairs, ffRa, ffRb, ffRi, xRv, yRv, zRv, y2In, y2Out, y2Diff, z2Diff, ffPinion4, ffCrown5, ffAxle7, s2In, s2Out, stickPivot, stickKnob, thanh, thanh2, q, muot: false};
  const h9 = huongTu(yBot, z0, yRev, zRev), h10 = huongTu(yRev, zRev, yTop, z0), hA = huongTu(y2In, 0, yRv, zRv), hB = huongTu(yRv, zRv, y2Out, 0), hC = huongTu(y2Out, 0, y2Diff, z2Diff);
  let aIn = 0, aOut = 0, aRev = 0, cx = 0, cy = 0;
  // Đưa góc `co` về góc ăn khớp gần nhất: cảnh tĩnh thì khớp ngay, cảnh động thì trôi êm vào khớp
  const vaoKhop = (co, dich, dt) => (U.muot && dt > 0 ? dich + (co - dich) * Math.exp(-dt * 25) : dich);
  function update(S, T, dt = 0.016) {
    const gb = computeGearboxState(S), k = computeClutchState(S).engageK, sp = S.speed || 0.5, ph = (T * 0.75 * sp) % 1, kdt = S.auto ? dt : 0, is2 = gb.mode2; g3.visible = !is2; g2.visible = is2;
    // 1. Cần số: trang gạt số đưa vị trí tay thật (S.can); phòng Lab tự đi theo khe: về giữa, sang ngang, rồi vào số
    const [tx, ty] = KHE[gb.gear] || [0, 0]; if (S.can) { cx = S.can.x; cy = S.can.y; } else if (!U.muot) { cx = tx; cy = ty; } else { const b = dt * 7, ve = (v, d) => v + Math.max(-b, Math.min(b, d - v)); if (Math.abs(cx - tx) > 0.01) { if (Math.abs(cy) > 0.02) cy = ve(cy, 0); else cx = ve(cx, tx); } else { cx = tx; cy = ve(cy, ty); } } U.dangGat = !S.can && (Math.abs(cx - tx) > 1e-3 || Math.abs(cy - ty) > 1e-3);
    const cot = cx < -0.5 ? 0 : cx > 0.5 ? 2 : 1, gz = -cy * Math.asin((cot === 2 ? CAN.lui : DT.truot) / CAN.duoi), dx = CAN.duoi * Math.sin(gz); stickPivot.rotation.z = gz; stickPivot.rotation.x = -cx * CAN.ngang;
    thanh.forEach((t, i) => { t.position.x = i === cot ? dx : 0; }); G1.ong.position.x = xG1 + thanh[0].position.x; G2.ong.position.x = xG2 + thanh[1].position.x; g11Rev.position.x = X.R + CAN.lui + thanh[2].position.x;
    // 2. Tốc độ trục: li hợp cắt thì trục ra vẫn quay theo đà xe
    buocTruc(q, {rpm: S.rpm || 2200, k, i: gb.ratio && (is2 ? TI2 : TI3)[gb.gear], phanh: !!S.phanh}, kdt); aIn += (q.vao / 140) * sp * kdt;
    const act = Math.abs(gb.inRpm) > 40 && gb.gear !== 'N';
    if (is2) {
      aOut += (-q.ra / 140) * sp * kdt; const ti = Math.abs(cy); ffPairs.forEach((p) => { p.a.rotation.x = aIn; p.b.rotation.x = -aIn * (p.zA / p.zB) + p.pha; });
      const dy = -cy * DT.truot, o1 = cot === 0 ? -dy : 0, o2 = cot === 1 ? -dy : 0; F12.ong.position.x = -0.090 + o1; F34.ong.position.x = 0.050 + o2; thanh2[0].position.x = o1; thanh2[1].position.x = o2;
      const truotR = cot === 2 ? ti : 0; ffRi.position.x = xRv + 0.0165 * (1 - truotR); ffRa.rotation.x = s2In.rotation.x = aIn;
      if (truotR > 0.05) { aRev -= (q.vao / 140) * sp * kdt * (9 / 14); aRev = vaoKhop(aRev, gocKhop(aIn, 9, 14, hA, aRev), dt); aOut = vaoKhop(aOut, gocKhop(aRev, 14, 28, hB, aOut), dt); } ffRi.rotation.x = aRev;
      [s2Out, ffRb, F12.quay, F12.ong, F34.quay, F34.ong, ffPinion4].forEach((o) => { o.rotation.x = aOut; });
      const aDiff = -aOut * (12 / 30) + gocKhop(0, 12, 30, hC, 0); ffCrown5.rotation.x = ffCage6.rotation.x = ffAxle7.rotation.x = aDiff;
      for (const [so, f] of Object.entries(ffFlows)) f.update(ph, act && gb.gear === so, so === 'R' ? '#ef4444' : '#0284c7', 1); return;
    }
    // 3. Các bánh răng luôn ăn khớp: góc suy thẳng từ trục (I), không cộng dồn riêng nên không bao giờ lệch răng
    const aLay = -aIn * (14 / 24); aOut += (q.ra / 140) * sp * kdt;
    shI.rotation.x = g4.rotation.x = aIn; shII.rotation.x = aLay; duoi.forEach((o, i) => { o.rotation.x = aLay + (i < 4 ? Math.PI / [24, 20, 16, 12][i] : 0); });
    g3Top.rotation.x = -aLay * (20 / 18); g2Top.rotation.x = -aLay * (16 / 22); g1Top.rotation.x = -aLay * (12 / 26);
    const truotR = cot === 2 ? Math.abs(cy) : 0;
    if (truotR > 0.05) { aRev += (q.vao / 140) * sp * kdt * (14 / 24); aRev = vaoKhop(aRev, gocKhop(aLay, 10, 10, h9, aRev), dt); aOut = vaoKhop(aOut, gocKhop(aRev, 10, 18, h10, aOut), dt); } g11Rev.rotation.x = aRev;
    [shIII, g10Top, G1.quay, G1.ong, G2.quay, G2.ong].forEach((o) => { o.rotation.x = aOut; });
    sG1.update(ph, act && gb.gear === '1', '#f97316', 1); sG2.update(ph, act && gb.gear === '2', '#f97316', 1); sG3.update(ph, act && gb.gear === '3', '#f97316', 1); sDir.update(ph, act && gb.isDirect, '#22c55e', 1); sRev.update(ph, act && gb.isReverse, '#ef4444', 1);
  }
  return {group: g, update};
}
