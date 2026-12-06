// Trạm 3 (3D Cutaway CAD): Hộp số sàn 3 trục có gối ổ bi thành vỏ, thanh trượt càng gài đồng tốc G1–G3 & Hộp số 2 trục FF (H22.4–22.5, H24.3).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, makeFlange, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeGearboxState} from './kinematics_sim.js';
import {Y0, makeGearX, makeBevelGear, makePipe, makeFlowStream} from './cad_drv.js';

function makeBearingWall(x, y, z, r = 0.017) {
  const m = makeFlange(r, 0.010, 4, MAT.anod('#94a3b8'));
  m.rotation.z = Math.PI / 2; m.position.set(x, y, z); m.userData.keepXray = true; return m;
}

function makeSynchroAssy(x, y, z) {
  const grp = new THREE.Group(); grp.position.set(x, y, z);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.020, 18), MAT.gold()); sleeve.rotation.z = Math.PI / 2;
  const ringL = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.004, 18), MAT.anod('#b45309'));
  ringL.rotation.z = Math.PI / 2; ringL.position.x = -0.008;
  const ringR = ringL.clone(); ringR.position.x = 0.008;
  const forkNeck = new THREE.Mesh(rbox(0.006, 0.044, 0.010, 0.002), MAT.alu()); forkNeck.position.set(0, 0.028, 0);
  const forkC = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.003, 8, 16, Math.PI * 1.2), MAT.alu());
  forkC.rotation.y = Math.PI / 2; forkC.rotation.x = Math.PI * 0.4;
  grp.add(sleeve, ringL, ringR, forkNeck, forkC);
  markKeepXray(grp); tagCut(grp, 'synchro_g12', null, true);
  return grp;
}

export function buildGearboxStation() {
  const g = new THREE.Group();
  const yTop = Y0 + 0.162, yBot = Y0 + 0.092, yRev = Y0 + 0.072;

  // ================= 1. HỘP SỐ SÀN 3 TRỤC 4 CẤP + SỐ LÙI =================
  const g3 = new THREE.Group();
  const base3 = new THREE.Mesh(rbox(0.56, 0.016, 0.22, 0.004), MAT.dark()); base3.position.set(0, Y0 + 0.008, 0);
  const sump = new THREE.Mesh(rbox(0.42, 0.014, 0.14, 0.003), MAT.anod('#1e293b')); sump.position.set(0, Y0 + 0.020, 0);
  const gbCase = makeCutHousing(0.46, 0.186, 0.175, 0.006, MAT.anod('#475569'), {top: false});
  gbCase.position.set(0, Y0 + 0.118, -0.004); tagCut(gbCase, 'output_shaft_3');
  const topCap = new THREE.Mesh(rbox(0.32, 0.012, 0.090, 0.003), MAT.anod('#334155')); topCap.position.set(0, Y0 + 0.215, -0.004);
  const shiftRail = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.34, 10), MAT.steel());
  shiftRail.rotation.z = Math.PI / 2; shiftRail.position.set(0.01, Y0 + 0.200, 0.004);
  g3.add(base3, sump, gbCase, topCap, shiftRail);
  g3.add(makeBearingWall(-0.228, yTop, 0.004), makeBearingWall(0.228, yTop, 0.004));
  g3.add(makeBearingWall(-0.228, yBot, 0.004), makeBearingWall(0.228, yBot, 0.004));

  const shI = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.155, 16), MAT.steel());
  shI.rotation.z = Math.PI / 2; shI.position.set(-0.22, yTop, 0.004); tagCut(shI, 'input_shaft_1', null, true);
  const shIII = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.375, 16), MAT.steel());
  shIII.rotation.z = Math.PI / 2; shIII.position.set(0.048, yTop, 0.004); tagCut(shIII, 'output_shaft_3', null, true);
  const shII = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.45, 16), MAT.steel());
  shII.rotation.z = Math.PI / 2; shII.position.set(0.0, yBot, 0.004); tagCut(shII, 'layshaft_2', null, true);
  const revBkt = new THREE.Mesh(rbox(0.095, 0.022, 0.032, 0.003), MAT.anod('#334155')); revBkt.position.set(0.165, yRev, -0.046);
  const shIV = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.095, 12), MAT.steel());
  shIV.rotation.z = Math.PI / 2; shIV.position.set(0.165, yRev, -0.026); tagCut(shIV, 'reverse_idler_11', null, true);
  g3.add(shI, shIII, shII, revBkt, shIV);

  const g4 = makeGearX(0.025, 0.016, 14, MAT.gold(), 0.009); g4.position.set(-0.155, yTop, 0.004); tagCut(g4, 'input_shaft_1', null, true);
  const g3Top = makeGearX(0.029, 0.016, 16, MAT.alu(), 0.010); g3Top.position.set(-0.072, yTop, 0.004);
  const g2Top = makeGearX(0.036, 0.016, 20, MAT.alu(), 0.010); g2Top.position.set(-0.005, yTop, 0.004);
  const g1Top = makeGearX(0.044, 0.016, 24, MAT.alu(), 0.010); g1Top.position.set(0.074, yTop, 0.004);
  const g10Top = makeGearX(0.042, 0.016, 22, MAT.alu(), 0.010); g10Top.position.set(0.148, yTop, 0.004);
  [g3Top, g2Top, g1Top, g10Top].forEach((m) => tagCut(m, 'output_shaft_3', null, true));

  const g5 = makeGearX(0.042, 0.016, 24, MAT.steel(), 0.010); g5.position.set(-0.155, yBot, 0.004);
  const g6 = makeGearX(0.037, 0.016, 20, MAT.steel(), 0.010); g6.position.set(-0.072, yBot, 0.004);
  const g7 = makeGearX(0.030, 0.016, 17, MAT.steel(), 0.010); g7.position.set(-0.005, yBot, 0.004);
  const g8 = makeGearX(0.022, 0.016, 13, MAT.steel(), 0.010); g8.position.set(0.074, yBot, 0.004);
  const g9 = makeGearX(0.018, 0.016, 11, MAT.steel(), 0.010); g9.position.set(0.148, yBot, 0.004);
  const gLay = [g5, g6, g7, g8, g9]; gLay.forEach((m) => tagCut(m, 'layshaft_2', null, true));
  const g11Rev = makeGearX(0.022, 0.016, 13, MAT.accent(), 0.007); g11Rev.position.set(0.165, yRev, -0.026);
  tagCut(g11Rev, 'reverse_idler_11', null, true);

  const synG2 = makeSynchroAssy(-0.114, yTop, 0.004), synG1 = makeSynchroAssy(0.035, yTop, 0.004), synG3 = makeSynchroAssy(0.114, yTop, 0.004);
  const stickTurret = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.024, 16), MAT.anod('#475569'));
  stickTurret.position.set(0.02, Y0 + 0.226, 0.004);
  const stickPivot = new THREE.Group(); stickPivot.position.set(0.02, Y0 + 0.225, 0.004);
  const stickBall = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), MAT.steel());
  const stickBar = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.068, 12), MAT.steel()); stickBar.position.y = 0.034;
  const stickKnob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 12), MAT.dark()); stickKnob.position.y = 0.070;
  stickPivot.add(stickBall, stickBar, stickKnob); markKeepXray(stickPivot); tagCut(stickPivot, 'synchro_g12');
  g3.add(g4, g3Top, g2Top, g1Top, g10Top, ...gLay, g11Rev, synG2, synG1, synG3, stickTurret, stickPivot);

  const pViaLay = makePipe([[-0.25, yTop, 0.025], [-0.155, yTop, 0.025], [-0.155, yBot, 0.025], [0.06, yBot, 0.025], [0.06, yTop, 0.025], [0.22, yTop, 0.025]], 0.003, MAT.glass('#f97316'), 24);
  const pDirect = makePipe([[-0.25, yTop, 0.025], [-0.11, yTop, 0.025], [0.22, yTop, 0.025]], 0.003, MAT.glass('#22c55e'), 16);
  const pRev = makePipe([[-0.25, yTop, 0.025], [-0.155, yTop, 0.025], [-0.155, yBot, 0.025], [0.148, yBot, 0.025], [0.165, yRev, -0.010], [0.148, yTop, 0.025], [0.22, yTop, 0.025]], 0.003, MAT.glass('#ef4444'), 24);
  const sLay = makeFlowStream(pViaLay.curve, 14, 0.0046, '#f97316'), sDir = makeFlowStream(pDirect.curve, 10, 0.0046, '#22c55e'), sRev = makeFlowStream(pRev.curve, 14, 0.0046, '#ef4444');
  g3.add(sLay.mesh, sDir.mesh, sRev.mesh);

  // ================= 2. HỘP SỐ 2 TRỤC CẦU TRƯỚC FF (Hình 22.5 KNTT) =================
  const g2 = new THREE.Group();
  const base2 = new THREE.Mesh(rbox(0.54, 0.016, 0.24, 0.004), MAT.dark()); base2.position.set(0, Y0 + 0.008, 0);
  const ffCase = makeCutHousing(0.44, 0.172, 0.17, 0.006, MAT.anod('#334155'), {top: false}); ffCase.position.set(0, Y0 + 0.110, 0);
  const ffWallTop = new THREE.Mesh(rbox(0.44, 0.010, 0.16, 0.003), MAT.alu()); ffWallTop.position.set(0, Y0 + 0.198, 0);
  const s2In = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.34, 16), MAT.steel()); s2In.rotation.z = Math.PI / 2; s2In.position.set(-0.04, yTop - 0.008, 0);
  const s2Out = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.30, 16), MAT.steel()); s2Out.rotation.z = Math.PI / 2; s2Out.position.set(0.02, yBot + 0.005, 0);
  const ffPairs = [-0.11, -0.04, 0.03, 0.10].map((x, i) => {
    const a = makeGearX(0.018 + i * 0.004, 0.014, 12 + i * 2, MAT.gold(), 0.009); a.position.set(x, yTop - 0.008, 0);
    const b = makeGearX(0.040 - i * 0.004, 0.014, 24 - i * 2, MAT.alu(), 0.009); b.position.set(x, yBot + 0.005, 0);
    g2.add(a, b); return [a, b];
  });
  const ffSyn = makeSynchroAssy(-0.005, yBot + 0.005, 0);
  const ffCrown = makeGearX(0.048, 0.015, 26, MAT.anod('#1d4ed8'), 0.012); ffCrown.position.set(0.145, Y0 + 0.070, 0);
  const ffCage = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.042, 16), MAT.anod('#b91c1c')); ffCage.rotation.x = Math.PI / 2; ffCage.position.set(0.145, Y0 + 0.070, 0);
  const ffAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.25, 14), MAT.steel()); ffAxle.rotation.x = Math.PI / 2; ffAxle.position.set(0.145, Y0 + 0.070, 0);
  const ffDiff1 = makeBevelGear(0.016, 0.009, 0.012, 12, MAT.anod('#ea580c'), 'x'); ffDiff1.position.set(0.145, Y0 + 0.070, -0.026);
  const ffDiff2 = makeBevelGear(0.016, 0.009, 0.012, 12, MAT.anod('#16a34a'), 'x'); ffDiff2.position.set(0.145, Y0 + 0.070, 0.026);
  const ffSealL = makeBearingWall(0.145, Y0 + 0.070, -0.084, 0.020); ffSealL.rotation.set(Math.PI / 2, 0, 0);
  const ffSealR = makeBearingWall(0.145, Y0 + 0.070, 0.084, 0.020); ffSealR.rotation.set(Math.PI / 2, 0, 0);
  g2.add(base2, ffCase, ffWallTop, s2In, s2Out, ffSyn, ffCrown, ffCage, ffAxle, ffDiff1, ffDiff2, ffSealL, ffSealR,
    makeBearingWall(-0.218, yTop - 0.008, 0), makeBearingWall(-0.218, yBot + 0.005, 0), makeBearingWall(0.218, yBot + 0.005, 0));
  tagCut(g2, 'transaxle_ff'); markKeepXray(s2In); markKeepXray(s2Out); markKeepXray(ffAxle); g2.visible = false;
  g.add(g3, g2);

  function update(S, T) {
    const gb = computeGearboxState(S), sp = S.speed || 0.5, ph = (T * 0.75 * sp) % 1;
    const is2 = gb.mode2; g3.visible = !is2; g2.visible = is2;
    const wIn = T * (gb.inRpm / 340) * sp, wLay = T * (gb.layRpm / 340) * sp, wOut = T * (gb.outRpm / 340) * sp;
    if (is2) {
      ffPairs.forEach(([a, b]) => { a.rotation.x = wIn; b.rotation.x = wOut * (gb.isReverse ? -1 : 1); });
      ffCrown.rotation.x = wOut * 0.45; return;
    }
    shI.rotation.x = wIn; g4.rotation.x = wIn; shII.rotation.x = wLay; gLay.forEach((m) => { m.rotation.x = wLay; });
    g3Top.rotation.x = gb.gear === '3' ? wOut : -wLay * (20 / 16); g2Top.rotation.x = gb.gear === '2' ? wOut : -wLay * (17 / 20);
    g1Top.rotation.x = gb.gear === '1' ? wOut : -wLay * (13 / 24); g10Top.rotation.x = gb.gear === 'R' ? wOut : -wOut;
    g11Rev.rotation.x = gb.gear === 'R' ? wLay * 1.1 : 0; shIII.rotation.x = wOut;
    synG2.position.x = gb.gear === '4' ? -0.135 : gb.gear === '3' ? -0.092 : -0.114;
    synG1.position.x = gb.gear === '2' ? 0.015 : gb.gear === '1' ? 0.056 : 0.035;
    synG3.position.x = gb.gear === 'R' ? 0.132 : 0.114; g11Rev.position.x = gb.gear === 'R' ? 0.148 : 0.172;
    const stMap = {N: [0, 0], '1': [0.26, -0.20], '2': [-0.26, -0.20], '3': [0.26, 0], '4': [-0.26, 0], R: [-0.26, 0.22]};
    const [sz, sx] = stMap[gb.gear] || [0, 0]; stickPivot.rotation.z = sz; stickPivot.rotation.x = sx;
    const act = gb.inRpm > 40 && gb.gear !== 'N';
    sLay.update(ph, act && !gb.isDirect && !gb.isReverse, '#f97316', 1);
    sDir.update(ph, act && gb.isDirect, '#22c55e', 1);
    sRev.update(ph, act && gb.isReverse, '#ef4444', 1);
  }
  return {group: g, update};
}