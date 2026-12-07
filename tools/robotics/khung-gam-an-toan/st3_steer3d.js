// Trạm 3 CAD 3D: Hệ thống Lái Trợ lực Thủy lực cắt bổ (KNTT H24.5) & Cơ cấu Đòn quay đứng + Hình thang Ackermann 11 CT (CD H25.3).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylX, cylZ, makeGearZ, makeRoadbed, makeChassisWheel, makeLinkRod, orientLink, makePipe, makeFlowStream} from './cad_chs.js';
import {computeSteerState} from './kinematics_sim.js';

export function buildSteerStation() {
  const g = new THREE.Group();
  const hRoad = 0.044, yTop = Y0 + hRoad, R = 0.070, trackX = 0.255, zAx = 0.02, zRear = -0.15;
  g.add(makeRoadbed(0.86, 0.40, hRoad, true));
  const rearRef = cylX(0.004, 0.004, 0.68, 10, MAT.satin('#64748b')); rearRef.position.set(0, yTop + 0.006, zRear);
  const centerO = new THREE.Mesh(new THREE.SphereGeometry(0.011, 12, 10), MAT.plastic('#eab308')); centerO.visible = false;
  g.add(rearRef, centerO);

  // Hai bánh dẫn hướng đặt trên ngỗng trục đứng kingpin (xoay quanh Y, con bên trong xoay quanh Z)
  const knL = new THREE.Group(), knR = new THREE.Group();
  knL.position.set(-trackX, yTop + R, zAx); knR.position.set(trackX, yTop + R, zAx);
  const wL = makeChassisWheel(R, 0.038, 'z', '#cbd5e1'), wR = makeChassisWheel(R, 0.038, 'z', '#cbd5e1');
  const armKL = new THREE.Mesh(rbox(0.014, 0.010, 0.064, 0.002), MAT.gold()); armKL.position.set(0.024, -0.014, 0.032);
  const armKR = new THREE.Mesh(rbox(0.014, 0.010, 0.064, 0.002), MAT.gold()); armKR.position.set(-0.024, -0.014, 0.032);
  const kpL = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.055, 12), MAT.accent()); kpL.position.set(0.024, 0, 0);
  const kpR = kpL.clone(); kpR.position.set(-0.024, 0, 0);
  knL.add(wL, armKL, kpL); knR.add(wR, armKR, kpR);
  tagCut(knL, 'ackermann_trap_89', null, true); tagCut(knR, 'ackermann_trap_89', null, true);

  // Vành tay lái & Trục lái có khớp các-đăng hấp thụ va chạm (KNTT H24.4a)
  const steerCol = new THREE.Group(); steerCol.position.set(-0.04, yTop + 0.168, 0.145); steerCol.rotation.x = -0.58;
  const colShaft = cylZ(0.006, 0.006, 0.15, 12, MAT.steel());
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.0065, 12, 32), MAT.dark()); rimRing.position.z = 0.075;
  const spoke1 = new THREE.Mesh(rbox(0.105, 0.009, 0.007, 0.002), MAT.alu()); spoke1.position.z = 0.072;
  const spoke2 = new THREE.Mesh(rbox(0.010, 0.052, 0.007, 0.002), MAT.alu()); spoke2.position.set(0, -0.025, 0.072);
  const hubPad = cylZ(0.016, 0.016, 0.014, 14, MAT.anod('#334155')); hubPad.position.z = 0.075;
  const wheelSpin = new THREE.Group(); wheelSpin.add(rimRing, spoke1, spoke2, hubPad, colShaft);
  steerCol.add(wheelSpin); tagCut(steerCol, 'rack_pinion_67', null, true);

  // Chế độ 1: Bánh răng - Thanh răng + Xi lanh trợ lực thủy lực cắt bổ (KNTT H24.5 Đỏ/Xanh)
  const hpsGrp = new THREE.Group();
  const rackBox = makeCutHousing(0.32, 0.038, 0.036, 0.0035, MAT.anod('#475569'), {top: true});
  rackBox.position.set(0, yTop + 0.056, 0.012);
  const rackBar = new THREE.Mesh(rbox(0.30, 0.013, 0.014, 0.002), MAT.steel());
  rackBar.position.set(0, yTop + 0.056, 0.012);
  const hpsPiston = cylX(0.015, 0.015, 0.016, 16, MAT.gold());
  hpsPiston.position.set(0.06, yTop + 0.056, 0.012);
  const chLeft = cylX(0.014, 0.014, 0.072, 16, MAT.plastic('#ef4444')); chLeft.position.set(0.015, yTop + 0.056, 0.012);
  const chRight = cylX(0.014, 0.014, 0.072, 16, MAT.plastic('#0ea5e9')); chRight.position.set(0.105, yTop + 0.056, 0.012);
  const pinion = makeGearZ(0.016, 0.014, 12, MAT.gold(), 0.005); pinion.position.set(-0.04, yTop + 0.072, 0.014);
  const pump = cylZ(0.022, 0.022, 0.034, 16, MAT.anod('#64748b')); pump.position.set(-0.145, yTop + 0.048, 0.115);
  const pumpPulley = cylZ(0.026, 0.026, 0.007, 18, MAT.dark()); pumpPulley.position.set(-0.145, yTop + 0.048, 0.136);
  const pumpCap = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.016, 12), MAT.gold()); pumpCap.position.set(-0.145, yTop + 0.074, 0.112);
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.034, 14), MAT.anod('#0284c7'));
  valve.position.set(-0.04, yTop + 0.095, 0.042);
  const trL = makeLinkRod(MAT.steel(), 0.006), trR = makeLinkRod(MAT.steel(), 0.006);
  const pipeA = makePipe([[-0.145, yTop + 0.062, 0.10], [-0.09, yTop + 0.088, 0.06], [-0.04, yTop + 0.095, 0.042]], 0.003, MAT.accent());
  const pipeL = makePipe([[-0.04, yTop + 0.090, 0.042], [-0.01, yTop + 0.078, 0.035], [0.01, yTop + 0.068, 0.024]], 0.0024, MAT.accent());
  const pipeR = makePipe([[-0.03, yTop + 0.088, 0.042], [0.05, yTop + 0.082, 0.035], [0.11, yTop + 0.068, 0.024]], 0.0024, MAT.satin('#0284c7'));
  const flowA = makeFlowStream(pipeA.curve, 6, 0.0035, '#dc2626');
  tagCut(rackBar, 'rack_pinion_67', null, true); tagCut(pinion, 'rack_pinion_67', null, true);
  tagCut(hpsPiston, 'hps_valve_piston_35', null, true); tagCut(pump, 'hps_valve_piston_35', null, true);
  hpsGrp.add(rackBox, rackBar, hpsPiston, chLeft, chRight, pinion, pump, pumpPulley, pumpCap, valve, trL, trR, pipeA.mesh, pipeL.mesh, pipeR.mesh, flowA.mesh);

  // Chế độ 2: Cơ cấu Đòn quay đứng & Hình thang lái Ackermann 11 CT (CD H25.3)
  const pitGrp = new THREE.Group();
  const axleBeam = cylX(0.010, 0.010, 0.46, 12, MAT.anod('#475569')); axleBeam.position.set(0, yTop + 0.056, zAx);
  const gearBox = new THREE.Mesh(rbox(0.048, 0.046, 0.048, 0.005), MAT.anod('#334155'));
  gearBox.position.set(-0.04, yTop + 0.098, 0.055);
  const pitman = makeLinkRod(MAT.accent(), 0.006), dragLink = makeLinkRod(MAT.gold(), 0.0055), tieRod = makeLinkRod(MAT.plastic('#0284c7'), 0.0055);
  tagCut(pitman, 'ackermann_trap_89', null, true); tagCut(tieRod, 'ackermann_trap_89', null, true);
  pitGrp.add(axleBeam, gearBox, pitman, dragLink, tieRod);

  // 2 Tia hình học Ackermann chiếu tâm quay tức thời O trên đường tâm cầu sau
  const rayL = makeLinkRod(MAT.plastic('#16a34a'), 0.003), rayR = makeLinkRod(MAT.plastic('#16a34a'), 0.003);
  g.add(knL, knR, steerCol, hpsGrp, pitGrp, rayL, rayR); markKeepXray(g);

  function update(S, T) {
    const st = computeSteerState(S), pit = S.steerMode === 'pitman_11';
    hpsGrp.visible = !pit; pitGrp.visible = pit;
    const dL = (st.leftDeg * Math.PI) / 180, dR = (st.rightDeg * Math.PI) / 180;
    knL.rotation.y = -dL; knR.rotation.y = -dR;
    wL.userData.spin.rotation.z = -T * 2.0; wR.userData.spin.rotation.z = -T * 2.0;
    wheelSpin.rotation.z = -st.raw * 0.08;
    const pKL = [-trackX + 0.024 + Math.sin(dL) * 0.056, yTop + R - 0.014, zAx + Math.cos(dL) * 0.056];
    const pKR = [trackX - 0.024 + Math.sin(dR) * 0.056, yTop + R - 0.014, zAx + Math.cos(dR) * 0.056];

    if (!pit) {
      const shift = (st.rackShiftMm / 1000) * 0.8;
      rackBar.position.x = shift; hpsPiston.position.x = 0.06 + shift;
      pinion.rotation.z = -st.raw * 0.12;
      chLeft.material.color.set(st.raw < -1 && !st.hpsOff ? '#ef4444' : st.raw > 1 && !st.hpsOff ? '#0ea5e9' : '#94a3b8');
      chRight.material.color.set(st.raw > 1 && !st.hpsOff ? '#ef4444' : st.raw < -1 && !st.hpsOff ? '#0ea5e9' : '#94a3b8');
      chLeft.position.x = 0.015 + shift * 0.5; chLeft.scale.x = Math.max(0.25, 1 + shift * 8);
      chRight.position.x = 0.105 + shift * 0.5; chRight.scale.x = Math.max(0.25, 1 - shift * 8);
      orientLink(trL, [-0.14 + shift, yTop + 0.056, 0.012], pKL, 0.004);
      orientLink(trR, [0.14 + shift, yTop + 0.056, 0.012], pKR, 0.004);
      flowA.update(T * 1.4, !st.hpsOff && Math.abs(st.raw) > 1, '#ef4444', 1);
    } else {
      const pitAng = (st.raw / 35) * 0.45, pTip = [-0.04, yTop + 0.055, 0.055 + Math.sin(pitAng) * 0.045];
      orientLink(pitman, [-0.04, yTop + 0.098, 0.055], pTip, 0.005);
      orientLink(dragLink, pTip, pKL, 0.0042);
      orientLink(tieRod, pKL, pKR, 0.0048);
    }
    const showRays = Math.abs(st.raw) > 2;
    rayL.visible = showRays; rayR.visible = showRays; centerO.visible = showRays;
    if (showRays) {
      const sgn = st.raw < 0 ? -1 : 1, oX = sgn * 0.38, oZ = zRear;
      centerO.position.set(oX, yTop + 0.012, oZ);
      orientLink(rayL, [-trackX, yTop + 0.012, zAx], [oX, yTop + 0.012, oZ], 0.0018);
      orientLink(rayR, [trackX, yTop + 0.012, zAx], [oX, yTop + 0.012, oZ], 0.0018);
    }
  }
  return {group: g, update};
}
