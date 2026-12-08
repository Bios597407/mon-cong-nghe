// Trạm 3 (3D Cutaway CAD chuẩn kỹ thuật): Hộp số 3 trục (R_top+R_bot=70 mm chuẩn 0 mm, BR 11 giao điểm tròn 0 mm) & Hộp số 2 trục FF (đồng tốc trượt thật, Vi sai đồng trục H22.5).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeGearboxState} from './kinematics_sim.js';
import {Y0, cylX, flangeX, makeGearX, makeBevelGear, makePipe, makeFlowStream} from './cad_drv.js';

function makeSynchroAssy(x, y, z) {
  const grp = new THREE.Group(); grp.position.set(x, y, z);
  const sleeve = cylX(0.017, 0.017, 0.019, 18, MAT.gold());
  const ringL = cylX(0.020, 0.020, 0.004, 18, MAT.anod('#b45309')); ringL.position.x = -0.0075;
  const ringR = ringL.clone(); ringR.position.x = 0.0075;
  const forkNeck = new THREE.Mesh(rbox(0.006, 0.042, 0.009, 0.002), MAT.alu()); forkNeck.position.set(0, 0.026, 0);
  const forkC = new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.0028, 8, 16, Math.PI * 1.2), MAT.alu());
  forkC.rotation.y = Math.PI / 2; forkC.rotation.x = Math.PI * 0.4;
  grp.add(sleeve, ringL, ringR, forkNeck, forkC);
  markKeepXray(grp); tagCut(grp, 'synchro_g12', null, true); return grp;
}

export function buildGearboxStation() {
  const g = new THREE.Group();
  // Khoảng cách tâm trục chuẩn d(I, II) = 0.0700 m; giao điểm tròn chuẩn cho BR số lùi (11): dist(9,11)=0.036, dist(10,11)=0.050!
  const yBot = Y0 + 0.092, yTop = yBot + 0.070, z0 = 0.004, yRev = yBot + 0.0264, zRev = z0 - 0.0245;

  const g3 = new THREE.Group();
  const base3 = new THREE.Mesh(rbox(0.56, 0.016, 0.22, 0.004), MAT.dark()); base3.position.set(0, Y0 + 0.008, 0);
  const sump = new THREE.Mesh(rbox(0.42, 0.014, 0.14, 0.003), MAT.anod('#1e293b')); sump.position.set(0, Y0 + 0.020, 0);
  const gbCase = makeCutHousing(0.46, 0.186, 0.175, 0.006, MAT.anod('#475569'), {top: false}); gbCase.position.set(0, Y0 + 0.118, -0.004); tagCut(gbCase, 'output_shaft_3');
  const topCap = new THREE.Mesh(rbox(0.32, 0.012, 0.090, 0.003), MAT.anod('#334155')); topCap.position.set(0, Y0 + 0.215, -0.004);
  const shiftRail = cylX(0.004, 0.004, 0.34, 10, MAT.steel()); shiftRail.position.set(0.01, Y0 + 0.200, z0);
  g3.add(base3, sump, gbCase, topCap, shiftRail);
  for (const [bx, by] of [[-0.228, yTop], [0.228, yTop], [-0.228, yBot], [0.228, yBot]]) {
    const bw = flangeX(0.017, 0.010, 4, MAT.anod('#94a3b8')); bw.position.set(bx, by, z0); g3.add(bw);
  }

  // Trục sơ cấp (I) kết thúc ngay sau BR 4; khe bi kim; Trục thứ cấp (III) tách độc lập!
  const shI = cylX(0.010, 0.010, 0.154, 16, MAT.steel()); shI.position.set(-0.220, yTop, z0); tagCut(shI, 'input_shaft_1', null, true);
  const pilotB = cylX(0.0125, 0.0125, 0.007, 14, MAT.anod('#dc2626')); pilotB.position.set(-0.138, yTop, z0);
  const shIII = cylX(0.010, 0.010, 0.365, 16, MAT.steel()); shIII.position.set(0.050, yTop, z0); tagCut(shIII, 'output_shaft_3', null, true);
  const shII = cylX(0.010, 0.010, 0.45, 16, MAT.steel()); shII.position.set(0.0, yBot, z0); tagCut(shII, 'layshaft_2', null, true);
  const revBkt = new THREE.Mesh(rbox(0.095, 0.022, 0.032, 0.003), MAT.anod('#334155')); revBkt.position.set(0.165, yRev, -0.046);
  const shIV = cylX(0.007, 0.007, 0.095, 12, MAT.steel()); shIV.position.set(0.165, yRev, zRev); tagCut(shIV, 'reverse_idler_11', null, true);
  g3.add(shI, pilotB, shIII, shII, revBkt, shIV);

  // Số răng & bán kính vòng chia khớp 100% GEAR_SPECS (Z_top + Z_bot = 38 -> R_top + R_bot = 0.0700 m chính xác!)
  const g4 = makeGearX(0.0258, 0.016, 14, MAT.gold(), 0.009); g4.position.set(-0.155, yTop, z0); tagCut(g4, 'input_shaft_1', null, true);
  const g3Top = makeGearX(0.0332, 0.016, 18, MAT.alu(), 0.010); g3Top.position.set(-0.072, yTop, z0);
  const g2Top = makeGearX(0.0405, 0.016, 22, MAT.alu(), 0.010); g2Top.position.set(-0.005, yTop, z0);
  const g1Top = makeGearX(0.0479, 0.016, 26, MAT.alu(), 0.010); g1Top.position.set(0.074, yTop, z0);
  const g10Top = makeGearX(0.0320, 0.016, 18, MAT.alu(), 0.010); g10Top.position.set(0.148, yTop, z0);
  [g3Top, g2Top, g1Top, g10Top].forEach((m) => tagCut(m, 'output_shaft_3', null, true));

  const g5 = makeGearX(0.0442, 0.016, 24, MAT.steel(), 0.010); g5.position.set(-0.155, yBot, z0);
  const g6 = makeGearX(0.0368, 0.016, 20, MAT.steel(), 0.010); g6.position.set(-0.072, yBot, z0);
  const g7 = makeGearX(0.0295, 0.016, 16, MAT.steel(), 0.010); g7.position.set(-0.005, yBot, z0);
  const g8 = makeGearX(0.0221, 0.016, 12, MAT.steel(), 0.010); g8.position.set(0.074, yBot, z0);
  const g9 = makeGearX(0.0180, 0.016, 10, MAT.steel(), 0.010); g9.position.set(0.148, yBot, z0);
  const gLay = [g5, g6, g7, g8, g9]; gLay.forEach((m) => tagCut(m, 'layshaft_2', null, true));
  const g11Rev = makeGearX(0.0180, 0.016, 10, MAT.accent(), 0.007); g11Rev.position.set(0.176, yRev, zRev); tagCut(g11Rev, 'reverse_idler_11', null, true);

  const synG2 = makeSynchroAssy(-0.114, yTop, z0), synG1 = makeSynchroAssy(0.035, yTop, z0), synG3 = makeSynchroAssy(0.114, yTop, z0);
  const stickTurret = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.024, 16), MAT.anod('#475569')); stickTurret.position.set(0.02, Y0 + 0.226, z0);
  const stickPivot = new THREE.Group(); stickPivot.position.set(0.02, Y0 + 0.222, z0);
  const stickBall = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), MAT.steel());
  const stickBar = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.088, 12), MAT.steel()); stickBar.position.y = 0.024;
  const stickKnob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 12), MAT.dark()); stickKnob.position.y = 0.070;
  stickPivot.add(stickBall, stickBar, stickKnob); markKeepXray(stickPivot); tagCut(stickPivot, 'synchro_g12');
  g3.add(g4, g3Top, g2Top, g1Top, g10Top, ...gLay, g11Rev, synG2, synG1, synG3, stickTurret, stickPivot);

  const mkPath = (xUp, col) => makeFlowStream(makePipe([[-0.25, yTop, 0.026], [-0.155, yTop, 0.026], [-0.155, yBot, 0.026], [xUp, yBot, 0.026], [xUp, yTop, 0.026], [0.22, yTop, 0.026]], 0.003, MAT.glass(col), 24).curve, 14, 0.0046, col);
  const sG1 = mkPath(0.074, '#f97316'), sG2 = mkPath(-0.005, '#f97316'), sG3 = mkPath(-0.072, '#f97316');
  const sDir = makeFlowStream(makePipe([[-0.25, yTop, 0.026], [-0.11, yTop, 0.026], [0.22, yTop, 0.026]], 0.003, MAT.glass('#22c55e'), 16).curve, 10, 0.0046, '#22c55e');
  const sRev = makeFlowStream(makePipe([[-0.25, yTop, 0.026], [-0.155, yTop, 0.026], [-0.155, yBot, 0.026], [0.148, yBot, 0.026], [0.148, yRev, -0.006], [0.148, yTop, 0.026], [0.22, yTop, 0.026]], 0.003, MAT.glass('#ef4444'), 24).curve, 14, 0.0046, '#ef4444');
  g3.add(sG1.mesh, sG2.mesh, sG3.mesh, sDir.mesh, sRev.mesh);

  // ================= 2. HỘP SỐ 2 TRỤC CẦU TRƯỚC FF (KNTT H22.5): ĐỒNG TỐC TRƯỢT THẬT & VI SAI SONG SONG ĐỒNG TRỤC X! =================
  const g2 = new THREE.Group(), y2In = Y0 + 0.168, y2Out = Y0 + 0.110, y2Diff = Y0 + 0.062, z2Diff = 0.032;
  const base2 = new THREE.Mesh(rbox(0.56, 0.016, 0.24, 0.004), MAT.dark()); base2.position.set(0, Y0 + 0.008, 0);
  const ffCase = makeCutHousing(0.46, 0.194, 0.19, 0.006, MAT.anod('#334155'), {top: false}); ffCase.position.set(0, Y0 + 0.114, 0);
  const ffWallTop = new THREE.Mesh(rbox(0.46, 0.010, 0.18, 0.003), MAT.alu()); ffWallTop.position.set(0, Y0 + 0.214, 0);
  const s2In = cylX(0.0095, 0.0095, 0.37, 16, MAT.steel()); s2In.position.set(-0.045, y2In, 0);
  const s2Out = cylX(0.0095, 0.0095, 0.36, 16, MAT.steel()); s2Out.position.set(0.015, y2Out, 0);
  const ffSpecs = [[-0.125, 0.0145, 0.0435, 9, 27], [-0.055, 0.0193, 0.0387, 12, 24], [0.015, 0.0242, 0.0338, 15, 21], [0.085, 0.0290, 0.0290, 18, 18]];
  const ffPairs = ffSpecs.map(([x, rA, rB, zA, zB]) => {
    const a = makeGearX(rA, 0.014, zA, MAT.gold(), 0.009); a.position.set(x, y2In, 0);
    const b = makeGearX(rB, 0.014, zB, MAT.alu(), 0.009); b.position.set(x, y2Out, 0);
    g2.add(a, b); return {a, b, zA, zB, x};
  });
  const ffSyn12 = makeSynchroAssy(-0.090, y2Out, 0), ffSyn34 = makeSynchroAssy(0.050, y2Out, 0);
  // Cặp truyền lực chính bánh răng trụ song song (4–5) + Vỏ vi sai (6) + Hai bán trục (7) CÙNG TRỤC X chuẩn KNTT H22.5!
  const ffPinion4 = makeGearX(0.016, 0.015, 12, MAT.gold(), 0.008); ffPinion4.position.set(0.148, y2Out, 0);
  const ffCrown5 = makeGearX(0.042, 0.015, 30, MAT.anod('#1d4ed8'), 0.012); ffCrown5.position.set(0.148, y2Diff, z2Diff);
  const ffCage6 = cylX(0.024, 0.024, 0.054, 18, MAT.anod('#b91c1c')); ffCage6.position.set(0.105, y2Diff, z2Diff);
  const ffDiffL = makeBevelGear(0.015, 0.008, 0.010, 12, MAT.anod('#ea580c'), '+x', 0.005); ffDiffL.position.set(0.084, y2Diff, z2Diff);
  const ffDiffR = makeBevelGear(0.015, 0.008, 0.010, 12, MAT.anod('#16a34a'), '-x', 0.005); ffDiffR.position.set(0.126, y2Diff, z2Diff);
  const ffAxle7 = cylX(0.0085, 0.0085, 0.34, 14, MAT.steel()); ffAxle7.position.set(0.095, y2Diff, z2Diff);
  const ffFlow = makeFlowStream(makePipe([[-0.22, y2In, 0.024], [-0.055, y2In, 0.024], [-0.055, y2Out, 0.024], [0.148, y2Out, 0.024], [0.148, y2Diff, z2Diff + 0.022], [-0.04, y2Diff, z2Diff + 0.022]], 0.003, MAT.glass('#0284c7'), 24).curve, 14, 0.0044, '#0284c7');
  g2.add(base2, ffCase, ffWallTop, s2In, s2Out, ffSyn12, ffSyn34, ffPinion4, ffCrown5, ffCage6, ffDiffL, ffDiffR, ffAxle7, ffFlow.mesh);
  for (const [bx, by] of [[-0.228, y2In], [-0.228, y2Out], [0.228, y2Out]]) {
    const bw = flangeX(0.016, 0.010, 4, MAT.anod('#94a3b8')); bw.position.set(bx, by, 0); g2.add(bw);
  }
  tagCut(g2, 'transaxle_ff'); markKeepXray(s2In); markKeepXray(s2Out); markKeepXray(ffAxle7); g2.visible = false;
  g.add(g3, g2);
  g.userData = {yTop, yBot, yRev, zRev, z0, g3, g2, g4, g5, g9, g10Top, g11Rev, synG1, synG2, synG3, ffSyn12, ffSyn34, ffPinion4, ffCrown5, ffAxle7};

  let aIn = 0, aLay = 0, aOut = 0, aRev = 0;
  function update(S, T, dt = 0.016) {
    const gb = computeGearboxState(S), sp = S.speed || 0.5, ph = (T * 0.75 * sp) % 1, kdt = S.auto ? dt : 0;
    const is2 = gb.mode2; g3.visible = !is2; g2.visible = is2;
    const wIn = (gb.inRpm / 140) * sp, wLay = (gb.layRpm / 140) * sp, wOut = (gb.outRpm / 140) * sp;
    aIn += wIn * kdt; aLay += wLay * kdt; aOut += wOut * kdt;
    if (gb.isReverse) aRev += -wLay * kdt;
    if (is2) {
      s2In.rotation.x = aIn; s2Out.rotation.x = -aOut; ffPinion4.rotation.x = -aOut;
      ffPairs.forEach(({a, b, zA, zB}) => { a.rotation.x = aIn; b.rotation.x = -aIn * (zA / zB); });
      ffSyn12.position.x = gb.gear === '1' ? -0.106 : gb.gear === '2' ? -0.074 : -0.090;
      ffSyn34.position.x = gb.gear === '3' ? 0.034 : gb.gear === '4' ? 0.066 : 0.050;
      const aDiff = aOut * (12 / 30);
      ffCrown5.rotation.x = aDiff; ffCage6.rotation.x = aDiff; ffAxle7.rotation.x = aDiff;
      ffFlow.update(ph, gb.inRpm > 40 && gb.gear !== 'N', gb.isReverse ? '#ef4444' : '#0284c7', 1);
      return;
    }
    shI.rotation.x = aIn; g4.rotation.x = aIn; shII.rotation.x = aLay; gLay.forEach((m) => { m.rotation.x = aLay; });
    g3Top.rotation.x = -aLay * (20 / 18); g2Top.rotation.x = -aLay * (16 / 22); g1Top.rotation.x = -aLay * (12 / 26);
    g11Rev.rotation.x = aRev; g10Top.rotation.x = gb.isReverse ? aOut : 0; shIII.rotation.x = aOut;
    synG2.position.x = gb.gear === '4' ? -0.132 : gb.gear === '3' ? -0.092 : -0.114;
    synG1.position.x = gb.gear === '2' ? 0.015 : gb.gear === '1' ? 0.056 : 0.035;
    synG3.position.x = gb.gear === 'R' ? 0.130 : 0.114; g11Rev.position.x = gb.gear === 'R' ? 0.148 : 0.176;
    const stMap = {N: [0, 0], '1': [0.26, -0.20], '2': [-0.26, -0.20], '3': [0.26, 0], '4': [-0.26, 0], R: [-0.26, 0.22]};
    const [sz, sx] = stMap[gb.gear] || [0, 0]; stickPivot.rotation.z = sz; stickPivot.rotation.x = sx;
    const act = gb.inRpm > 40 && gb.gear !== 'N';
    sG1.update(ph, act && gb.gear === '1', '#f97316', 1); sG2.update(ph, act && gb.gear === '2', '#f97316', 1);
    sG3.update(ph, act && gb.gear === '3', '#f97316', 1); sDir.update(ph, act && gb.isDirect, '#22c55e', 1);
    sRev.update(ph, act && gb.isReverse, '#ef4444', 1);
  }
  return {group: g, update};
}
