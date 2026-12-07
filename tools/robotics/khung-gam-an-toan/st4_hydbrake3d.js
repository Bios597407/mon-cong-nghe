// Trạm 4 CAD 3D: Phanh Thủy lực 2 dòng — Xi lanh chính kép Khoang A/B (KNTT H25.3), Phanh Đĩa thông gió & Phanh Tang trống/Phanh đỗ (H25.2, CD H25.1).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, slab, hole, merge} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylX, cylZ, makeRoadbed, makeCoilSpring, makeLinkRod, orientLink, makePipe, makeFlowStream} from './cad_chs.js';
import {computeHydBrakeState} from './kinematics_sim.js';

function cutTubeX(rOut, rIn, len, mat, aStart = Math.PI * 0.45, aLen = Math.PI * 1.10) {
  const g = new THREE.Group(), cMat = MAT.plastic('#b91c1c');
  const prof = [[rIn, -len / 2], [rOut, -len / 2], [rOut, len / 2], [rIn, len / 2], [rIn, -len / 2]].map(([r, y]) => new THREE.Vector2(r, y));
  const lat = new THREE.LatheGeometry(prof, 24, aStart, aLen); lat.rotateZ(-Math.PI / 2);
  const lm = mat.clone(); lm.side = THREE.DoubleSide;
  const shell = new THREE.Mesh(lat, lm); shell.castShadow = true; shell.receiveShadow = true; shell.userData.keepXray = true;
  g.add(shell);
  const wT = rOut - rIn, rM = (rIn + rOut) * 0.5;
  for (const ang of [aStart, aStart + aLen]) {
    const strip = new THREE.Mesh(rbox(len, wT, 0.002, 0.0004), cMat);
    strip.position.set(0, Math.sin(ang) * rM, Math.cos(ang) * rM); strip.userData.keepXray = true; g.add(strip);
  }
  return g;
}

export function buildHydBrakeStation() {
  const g = new THREE.Group();
  const hRoad = 0.044, yTop = Y0 + hRoad;
  g.add(makeRoadbed(0.86, 0.36, hRoad, true));

  // CỤM TRÁI: (1) Bàn đạp + Bầu trợ lực chân không + (2) Xi lanh chính kép Khoang A & B (dịch phải +0.07m cho thoáng)
  const pedPivot = new THREE.Group(); pedPivot.position.set(-0.26, yTop + 0.165, 0.02);
  const pedArm = new THREE.Mesh(rbox(0.010, 0.110, 0.016, 0.003), MAT.steel()); pedArm.position.y = -0.052;
  const pedPad = new THREE.Mesh(rbox(0.028, 0.022, 0.036, 0.004), MAT.dark()); pedPad.position.set(-0.01, -0.106, 0);
  pedPivot.add(pedArm, pedPad); tagCut(pedPivot, 'tandem_mc_234', 'brake', true);

  const booster = cylX(0.044, 0.044, 0.034, 24, MAT.anod('#334155')); booster.position.set(-0.19, yTop + 0.120, 0.01);
  const mcBody = cutTubeX(0.022, 0.017, 0.145, MAT.alu(), Math.PI * 0.55, Math.PI * 1.15);
  mcBody.position.set(-0.09, yTop + 0.120, 0.01);
  const resTank = new THREE.Mesh(rbox(0.115, 0.036, 0.030, 0.006), MAT.glass('#fef3c7'));
  resTank.position.set(-0.09, yTop + 0.162, 0.01);
  const cap1 = cylZ(0.008, 0.008, 0.014, 12, MAT.dark()); cap1.rotation.x = Math.PI / 2; cap1.position.set(-0.125, yTop + 0.184, 0.01);
  const cap2 = cap1.clone(); cap2.position.x = -0.055;
  const p1 = cylX(0.016, 0.016, 0.024, 16, MAT.gold()); p1.position.set(-0.135, yTop + 0.120, 0.01);
  const p2 = cylX(0.016, 0.016, 0.024, 16, MAT.anod('#0284c7')); p2.position.set(-0.070, yTop + 0.120, 0.01);
  const oilA = cylX(0.014, 0.014, 0.042, 14, MAT.plastic('#f59e0b')); oilA.position.set(-0.103, yTop + 0.120, 0.01);
  const oilB = cylX(0.014, 0.014, 0.042, 14, MAT.plastic('#16a34a')); oilB.position.set(-0.040, yTop + 0.120, 0.01);
  const pushRod = makeLinkRod(MAT.steel(), 0.005);
  tagCut(mcBody, 'tandem_mc_234', null, true); tagCut(p1, 'tandem_mc_234', null, true); tagCut(p2, 'tandem_mc_234', null, true);

  const tubeA = makePipe([[-0.103, yTop + 0.100, 0.01], [0.0, yTop + 0.075, 0.03], [0.115, yTop + 0.095, 0.03]], 0.0035, MAT.accent());
  const tubeB = makePipe([[-0.040, yTop + 0.100, 0.01], [0.02, yTop + 0.055, -0.02], [0.115, yTop + 0.070, -0.02]], 0.0035, MAT.satin('#16a34a'));
  const flA = makeFlowStream(tubeA.curve, 8, 0.0038, '#ea580c'), flB = makeFlowStream(tubeB.curve, 8, 0.0038, '#16a34a');
  const leakDrop = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 10), MAT.plastic('#dc2626'));
  leakDrop.position.set(-0.04, yTop + 0.022, 0.03); leakDrop.visible = false;

  // CỤM PHẢI CHẾ ĐỘ 1: Phanh Đĩa thông gió (9) + Caliper chữ C cắt mở (6) thấy rõ Pít-tông (7) & Má phanh (8)
  const discGrp = new THREE.Group();
  const rC = [0.17, yTop + 0.096, 0.0];
  const rotorGrp = new THREE.Group(); rotorGrp.position.set(...rC);
  const rotMat = MAT.steel().clone();
  const sDisc = new THREE.Shape(); sDisc.absarc(0, 0, 0.092, 0, Math.PI * 2, false); sDisc.holes.push(hole(0, 0, 0.024, 18));
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; sDisc.holes.push(hole(Math.cos(a) * 0.038, Math.sin(a) * 0.038, 0.005, 10)); }
  const fPlate = new THREE.Mesh(slab(sDisc, 0.006, 0.0006, 24), rotMat); fPlate.position.z = 0.007;
  const bPlate = fPlate.clone(); bPlate.position.z = -0.007;
  const vanes = [];
  for (let i = 0; i < 16; i++) {
    const v = new THREE.BoxGeometry(0.005, 0.034, 0.010); v.translate(0, 0.072, 0); v.rotateZ((i / 16) * Math.PI * 2); vanes.push(v);
  }
  const vaneM = new THREE.Mesh(merge(vanes), MAT.anod('#475569'));
  const hubCyl = cylZ(0.028, 0.028, 0.028, 18, MAT.dark());
  rotorGrp.add(fPlate, bPlate, vaneM, hubCyl); tagCut(rotorGrp, 'disc_caliper_69', null, true);

  const calBack = new THREE.Mesh(rbox(0.056, 0.070, 0.014, 0.004), MAT.plastic('#dc2626')); calBack.position.set(rC[0] - 0.068, rC[1] + 0.024, -0.028);
  const calBridge = new THREE.Mesh(rbox(0.052, 0.014, 0.062, 0.004), MAT.plastic('#dc2626')); calBridge.position.set(rC[0] - 0.068, rC[1] + 0.056, 0);
  const padF = new THREE.Mesh(rbox(0.036, 0.042, 0.007, 0.001), MAT.gold()); padF.position.set(rC[0] - 0.064, rC[1] + 0.022, 0.015);
  const padB = padF.clone(); padB.position.z = -0.015;
  const calPistF = cylZ(0.015, 0.015, 0.018, 16, MAT.alu()); calPistF.position.set(rC[0] - 0.064, rC[1] + 0.022, 0.028);
  const calPistB = calPistF.clone(); calPistB.position.z = -0.026;
  tagCut(calBack, 'disc_caliper_69', null, true); tagCut(calBridge, 'disc_caliper_69', null, true); tagCut(padF, 'disc_caliper_69', null, true);
  discGrp.add(rotorGrp, calBack, calBridge, padF, padB, calPistF, calPistB);

  // CỤM PHẢI CHẾ ĐỘ 2: Phanh Tang trống (4) & Cáp Phanh đỗ (5)
  const drumGrp = new THREE.Group();
  const backing = cylZ(0.092, 0.092, 0.006, 26, MAT.anod('#475569')); backing.position.set(rC[0], rC[1], -0.024);
  const wCyl = cylX(0.014, 0.014, 0.046, 14, MAT.alu()); wCyl.position.set(rC[0], rC[1] + 0.056, -0.010);
  const mkShoe = (side) => {
    const sh = new THREE.Shape(); const a0 = side < 0 ? Math.PI * 0.65 : -Math.PI * 0.35;
    sh.absarc(0, 0, 0.078, a0, a0 + Math.PI * 0.70, false); sh.absarc(0, 0, 0.062, a0 + Math.PI * 0.70, a0, true); sh.closePath();
    const m = new THREE.Mesh(slab(sh, 0.024, 0.001, 18), MAT.gold()); m.position.set(rC[0], rC[1], -0.006); return m;
  };
  const shoeL = mkShoe(-1), shoeR = mkShoe(1);
  const drumShell = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.094, 0.044, 28, 1, true, Math.PI * 0.55, Math.PI * 1.15), MAT.glass('#334155'));
  drumShell.geometry.rotateX(Math.PI / 2); drumShell.position.set(rC[0], rC[1], 0.002);
  const parkLever = makeLinkRod(MAT.accent(), 0.005); orientLink(parkLever, [rC[0] + 0.04, rC[1] - 0.06, 0.035], [rC[0] - 0.02, rC[1] - 0.09, 0.04], 0.0035);
  tagCut(drumGrp, 'drum_wheelcyl_4', null, true);
  drumGrp.add(backing, wCyl, shoeL, shoeR, drumShell, parkLever);

  g.add(pedPivot, booster, mcBody, resTank, cap1, cap2, p1, p2, oilA, oilB, pushRod, tubeA.mesh, tubeB.mesh, flA.mesh, flB.mesh, leakDrop, discGrp, drumGrp);
  markKeepXray(g);

  function update(S, T) {
    const hb = computeHydBrakeState(S), drumMode = S.hydMode === 'drum_park';
    discGrp.visible = !drumMode; drumGrp.visible = drumMode;
    pedPivot.rotation.z = -(hb.pedalDeg * Math.PI) / 180;
    const dx1 = (hb.x1Mm / 1000) * 1.1, dx2 = (hb.x2Mm / 1000) * 1.1;
    p1.position.x = -0.135 + dx1; p2.position.x = -0.070 + dx2;
    oilA.position.x = -0.103 + (dx1 + dx2) * 0.5;
    oilA.material.color.set(hb.leakA ? '#94a3b8' : '#f59e0b');
    leakDrop.visible = hb.leakA; if (hb.leakA) leakDrop.position.y = yTop + 0.02 + Math.abs(Math.sin(T * 4)) * 0.03;
    orientLink(pushRod, [-0.26 + Math.sin((hb.pedalDeg * Math.PI) / 180) * 0.045, yTop + 0.120, 0.015], [-0.21, yTop + 0.120, 0.01], 0.004);
    flA.update(T * 1.4, !hb.leakA && hb.pct > 8, '#ea580c', 1);
    flB.update(T * 1.4, hb.pct > 8, '#16a34a', 1);

    const omega = (1 - Math.min(0.98, hb.pct / 100)) * 3.8 * (hb.parkOn && drumMode ? 0 : 1);
    if (!drumMode) {
      rotorGrp.rotation.z -= omega * 0.03;
      const pinch = (hb.pct / 100) * 0.0045;
      padF.position.z = 0.0145 - pinch; padB.position.z = -0.0145 + pinch;
      calPistF.position.z = 0.025 - pinch; calPistB.position.z = -0.025 + pinch;
      const hot = Math.max(0, (hb.rotorTempC - 110) / 180);
      rotMat.emissive.set('#ef4444'); rotMat.emissiveIntensity = Math.min(0.75, hot * 0.75);
    } else {
      drumShell.rotation.z -= omega * 0.03;
      const spread = ((hb.pct / 100) + (hb.parkOn ? 0.5 : 0)) * 0.005;
      shoeL.position.x = rC[0] - spread; shoeR.position.x = rC[0] + spread;
    }
  }
  return {group: g, update};
}
