// Trạm 3 (3D Cutaway CAD): Hộp số sàn 3 trục (4 số tiến + Số lùi, Đồng tốc G1–G3 · H22.4 / H24.3) vs 2 trục FF (H22.5).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeGearboxState} from './kinematics_sim.js';
import {Y0, makeGearX, makePipe, makeFlowStream} from './cad_drv.js';

export function buildGearboxStation() {
  const g = new THREE.Group();
  const yTop = Y0 + 0.162, yBot = Y0 + 0.092, yRev = Y0 + 0.070;

  // ================= 1. HỘP SỐ SÀN 3 TRỤC 4 CẤP + SỐ LÙI (H22.4 KNTT & H24.3–24.8 Cánh Diều) =================
  const g3 = new THREE.Group();
  const base3 = new THREE.Mesh(rbox(0.54, 0.016, 0.20, 0.004), MAT.dark()); base3.position.set(0, Y0 + 0.008, 0); g3.add(base3);
  const gbCase = makeCutHousing(0.46, 0.185, 0.17, 0.006, MAT.anod('#475569'), {top: false});
  gbCase.position.set(0, Y0 + 0.114, -0.004); tagCut(gbCase, 'output_shaft_3'); g3.add(gbCase);

  const shI = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.145, 16), MAT.steel());
  shI.rotation.z = Math.PI / 2; shI.position.set(-0.22, yTop, 0.004); tagCut(shI, 'input_shaft_1', null, true);
  const shIII = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.37, 16), MAT.steel());
  shIII.rotation.z = Math.PI / 2; shIII.position.set(0.045, yTop, 0.004); tagCut(shIII, 'output_shaft_3', null, true);
  const shII = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.36, 16), MAT.steel());
  shII.rotation.z = Math.PI / 2; shII.position.set(0.0, yBot, 0.004); tagCut(shII, 'layshaft_2', null, true);
  const shIV = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.10, 12), MAT.anod('#64748b'));
  shIV.rotation.z = Math.PI / 2; shIV.position.set(0.155, yRev, -0.026); tagCut(shIV, 'reverse_idler_11', null, true);
  g3.add(shI, shIII, shII, shIV);

  // Dãy bánh răng trên Trục sơ cấp (I) & Thứ cấp (III): BR 4 (-0.155), BR 3 (-0.075), BR 2 (-0.012), BR 1 (0.068), BR lùi 10 (0.145)
  const g4 = makeGearX(0.024, 0.016, 14, MAT.gold(), 0.009); g4.position.set(-0.155, yTop, 0.004); tagCut(g4, 'input_shaft_1', null, true);
  const g3Top = makeGearX(0.029, 0.016, 16, MAT.anod('#0284c7'), 0.010); g3Top.position.set(-0.072, yTop, 0.004);
  const g2Top = makeGearX(0.036, 0.016, 20, MAT.anod('#0284c7'), 0.010); g2Top.position.set(-0.005, yTop, 0.004);
  const g1Top = makeGearX(0.044, 0.016, 24, MAT.anod('#0284c7'), 0.010); g1Top.position.set(0.074, yTop, 0.004);
  const g10Top = makeGearX(0.042, 0.016, 22, MAT.anod('#0284c7'), 0.010); g10Top.position.set(0.148, yTop, 0.004);
  [g3Top, g2Top, g1Top, g10Top].forEach((m) => tagCut(m, 'output_shaft_3', null, true));

  // Dãy bánh răng Trục trung gian (II): BR 5 (0.042), BR 6 (0.037), BR 7 (0.030), BR 8 (0.022), BR 9 (0.018)
  const g5 = makeGearX(0.042, 0.016, 24, MAT.steel(), 0.010); g5.position.set(-0.155, yBot, 0.004);
  const g6 = makeGearX(0.037, 0.016, 20, MAT.steel(), 0.010); g6.position.set(-0.072, yBot, 0.004);
  const g7 = makeGearX(0.030, 0.016, 17, MAT.steel(), 0.010); g7.position.set(-0.005, yBot, 0.004);
  const g8 = makeGearX(0.022, 0.016, 13, MAT.steel(), 0.010); g8.position.set(0.074, yBot, 0.004);
  const g9 = makeGearX(0.018, 0.016, 11, MAT.steel(), 0.010); g9.position.set(0.148, yBot, 0.004);
  const gLay = [g5, g6, g7, g8, g9]; gLay.forEach((m) => tagCut(m, 'layshaft_2', null, true));
  const g11Rev = makeGearX(0.022, 0.016, 13, MAT.accent(), 0.008); g11Rev.position.set(0.165, yRev, -0.026);
  tagCut(g11Rev, 'reverse_idler_11', null, true);

  // 3 Bộ đồng tốc G2 (giữa 4 & 3), G1 (giữa 2 & 1), G3 (lùi) & Cần số chữ H
  const makeSync = (x) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.022, 18), MAT.gold());
    m.rotation.z = Math.PI / 2; m.position.set(x, yTop, 0.004); m.userData.keepXray = true;
    tagCut(m, 'synchro_g12', null, true); return m;
  };
  const synG2 = makeSync(-0.114), synG1 = makeSync(0.035), synG3 = makeSync(0.114);
  const stickPivot = new THREE.Group(); stickPivot.position.set(0.02, Y0 + 0.215, 0.004);
  const stickBar = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.075, 12), MAT.steel()); stickBar.position.y = 0.036;
  const stickKnob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 12), MAT.plastic('#1e293b')); stickKnob.position.y = 0.078;
  stickPivot.add(stickBar, stickKnob); markKeepXray(stickPivot); tagCut(stickPivot, 'synchro_g12');
  g3.add(g4, g3Top, g2Top, g1Top, g10Top, ...gLay, g11Rev, synG2, synG1, synG3, stickPivot);

  // Luồng mô-men trực quan cho Số 1-3 (qua II), Số 4 (Truyền thẳng I->III), Số R (qua II->11->III)
  const pViaLay = makePipe([[-0.25, yTop, 0.025], [-0.155, yTop, 0.025], [-0.155, yBot, 0.025], [0.06, yBot, 0.025], [0.06, yTop, 0.025], [0.22, yTop, 0.025]], 0.003, MAT.glass('#f97316'), 24);
  const pDirect = makePipe([[-0.25, yTop, 0.025], [-0.11, yTop, 0.025], [0.22, yTop, 0.025]], 0.003, MAT.glass('#22c55e'), 16);
  const pRev = makePipe([[-0.25, yTop, 0.025], [-0.155, yTop, 0.025], [-0.155, yBot, 0.025], [0.148, yBot, 0.025], [0.165, yRev, -0.010], [0.148, yTop, 0.025], [0.22, yTop, 0.025]], 0.003, MAT.glass('#ef4444'), 24);
  const sLay = makeFlowStream(pViaLay.curve, 14, 0.0046, '#f97316');
  const sDir = makeFlowStream(pDirect.curve, 10, 0.0046, '#22c55e');
  const sRev = makeFlowStream(pRev.curve, 14, 0.0046, '#ef4444');
  g3.add(sLay.mesh, sDir.mesh, sRev.mesh);

  // ================= 2. HỘP SỐ HAI TRỤC LIỀN VI SAI CẦU TRƯỚC FF (Hình 22.5 KNTT) =================
  const g2 = new THREE.Group();
  const base2 = new THREE.Mesh(rbox(0.52, 0.016, 0.22, 0.004), MAT.dark()); base2.position.set(0, Y0 + 0.008, 0); g2.add(base2);
  const ffCase = makeCutHousing(0.42, 0.168, 0.16, 0.006, MAT.anod('#0369a1'), {top: false}); ffCase.position.set(0, Y0 + 0.105, 0);
  const s2In = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.32, 16), MAT.steel()); s2In.rotation.z = Math.PI / 2; s2In.position.set(-0.04, yTop - 0.008, 0);
  const s2Out = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.28, 16), MAT.steel()); s2Out.rotation.z = Math.PI / 2; s2Out.position.set(0.02, yBot + 0.005, 0);
  const ffPairs = [-0.11, -0.04, 0.03, 0.10].map((x, i) => {
    const a = makeGearX(0.018 + i * 0.004, 0.014, 12 + i * 2, MAT.gold(), 0.009); a.position.set(x, yTop - 0.008, 0);
    const b = makeGearX(0.040 - i * 0.004, 0.014, 24 - i * 2, MAT.alu(), 0.009); b.position.set(x, yBot + 0.005, 0);
    g2.add(a, b); return [a, b];
  });
  const ffCrown = makeGearX(0.046, 0.014, 24, MAT.anod('#1d4ed8'), 0.012); ffCrown.position.set(0.145, Y0 + 0.068, 0);
  const ffAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.24, 14), MAT.steel()); ffAxle.rotation.x = Math.PI / 2; ffAxle.position.set(0.145, Y0 + 0.068, 0);
  const ffSyn = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.022, 16), MAT.gold()); ffSyn.rotation.z = Math.PI / 2; ffSyn.position.set(-0.005, yBot + 0.005, 0);
  const ffDiff1 = makeGearX(0.016, 0.012, 12, MAT.anod('#ea580c'), 0.005); ffDiff1.position.set(0.145, Y0 + 0.068, -0.024);
  const ffDiff2 = makeGearX(0.016, 0.012, 12, MAT.anod('#16a34a'), 0.005); ffDiff2.position.set(0.145, Y0 + 0.068, 0.024);
  const ffSealL = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.012, 16), MAT.alu()); ffSealL.rotation.x = Math.PI / 2; ffSealL.position.set(0.145, Y0 + 0.068, -0.082);
  const ffSealR = ffSealL.clone(); ffSealR.position.z = 0.082;
  g2.add(ffCase, s2In, s2Out, ffCrown, ffAxle, ffSyn, ffDiff1, ffDiff2, ffSealL, ffSealR); tagCut(g2, 'transaxle_ff'); markKeepXray(s2In); markKeepXray(s2Out); markKeepXray(ffAxle);
  g2.visible = false;
  g.add(g3, g2);

  function update(S, T) {
    const gb = computeGearboxState(S), sp = S.speed || 0.5, ph = (T * 0.75 * sp) % 1;
    const is2 = gb.mode2; g3.visible = !is2; g2.visible = is2;
    const wIn = T * (gb.inRpm / 340) * sp;
    const wLay = T * (gb.layRpm / 340) * sp;
    const wOut = T * (gb.outRpm / 340) * sp;
    if (is2) {
      ffPairs.forEach(([a, b]) => { a.rotation.x = wIn; b.rotation.x = wOut * (gb.isReverse ? -1 : 1); });
      ffCrown.rotation.x = wOut * 0.45; return;
    }
    shI.rotation.x = wIn; g4.rotation.x = wIn;
    shII.rotation.x = wLay; gLay.forEach((m) => { m.rotation.x = wLay; });
    g3Top.rotation.x = gb.gear === '3' ? wOut : -wLay * (20 / 16);
    g2Top.rotation.x = gb.gear === '2' ? wOut : -wLay * (17 / 20);
    g1Top.rotation.x = gb.gear === '1' ? wOut : -wLay * (13 / 24);
    g10Top.rotation.x = gb.gear === 'R' ? wOut : -wOut;
    g11Rev.rotation.x = gb.gear === 'R' ? wLay * 1.1 : 0;
    shIII.rotation.x = wOut;
    // Vị trí các bộ đồng tốc G2 (4<->3), G1 (2<->1), G3 (R) theo H24.3–24.8
    synG2.position.x = gb.gear === '4' ? -0.135 : gb.gear === '3' ? -0.092 : -0.114;
    synG1.position.x = gb.gear === '2' ? 0.015 : gb.gear === '1' ? 0.056 : 0.035;
    synG3.position.x = gb.gear === 'R' ? 0.132 : 0.114;
    g11Rev.position.x = gb.gear === 'R' ? 0.148 : 0.172;
    const stMap = {N: [0, 0], '1': [0.28, -0.22], '2': [-0.28, -0.22], '3': [0.28, 0], '4': [-0.28, 0], R: [-0.28, 0.24]};
    const [sz, sx] = stMap[gb.gear] || [0, 0];
    stickPivot.rotation.z = sz; stickPivot.rotation.x = sx;
    const act = gb.inRpm > 40 && gb.gear !== 'N';
    sLay.update(ph, act && !gb.isDirect && !gb.isReverse, '#f97316', 1);
    sDir.update(ph, act && gb.isDirect, '#22c55e', 1);
    sRev.update(ph, act && gb.isReverse, '#ef4444', 1);
  }
  return {group: g, update};
}
