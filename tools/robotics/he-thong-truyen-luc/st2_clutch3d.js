// Trạm 2 (3D Cutaway CAD chuẩn kỹ thuật): Ly hợp ma sát 1 đĩa (0% lỗi Euler, đòn mở 12 xoay bản lề thật, tích phân góc dt không tua ngược).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutCylChamber, makeHelix, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeClutchState} from './kinematics_sim.js';
import {Y0, cylX, flangeX, makeGearX, makePipe, makeFlowStream} from './cad_drv.js';

export function buildClutchStation() {
  const g = new THREE.Group(), yc = Y0 + 0.128;

  const bed = new THREE.Mesh(rbox(0.74, 0.016, 0.24, 0.004), MAT.dark()); bed.position.set(0, Y0 + 0.008, 0);
  const rearStand = new THREE.Mesh(rbox(0.060, yc - Y0 + 0.012, 0.095, 0.004), MAT.anod('#334155'));
  rearStand.position.set(-0.27, Y0 + (yc - Y0 + 0.012) / 2, 0);
  const outStand = new THREE.Mesh(rbox(0.036, yc - Y0 + 0.020, 0.105, 0.004), MAT.anod('#334155'));
  outStand.position.set(0.068, Y0 + (yc - Y0 + 0.020) / 2, 0);
  const fwWall = new THREE.Mesh(rbox(0.020, 0.145, 0.10, 0.004), MAT.anod('#475569'));
  fwWall.position.set(0.275, Y0 + 0.088, 0.055);
  const cylBkt = new THREE.Mesh(rbox(0.052, 0.068, 0.044, 0.003), MAT.anod('#475569'));
  cylBkt.position.set(0.085, Y0 + 0.048, 0.052);
  g.add(bed, rearStand, outStand, fwWall, cylBkt);

  // 1. Phần chủ động: Trục khuỷu + Bánh đà (1) + Vỏ chuông cắt (11) + Đĩa ép (3) + 6 Lò xo (4) + 3 Đòn mở bản lề (12)
  const crankTail = cylX(0.015, 0.015, 0.11, 18, MAT.steel()); crankTail.position.set(-0.245, yc, 0);
  const flywheel = makeGearX(0.072, 0.020, 34, MAT.anod('#334155'), 0.014); flywheel.position.set(-0.180, yc, 0); tagCut(flywheel, 'flywheel_1', null, true);
  const fwFace = cylX(0.062, 0.062, 0.005, 28, MAT.alu()); fwFace.position.set(-0.168, yc, 0);
  const bellShell = makeCutCylChamber(0.084, 0.076, 0.17, MAT.anod('#475569'), Math.PI * 0.28, Math.PI * 1.44);
  bellShell.rotation.z = -Math.PI / 2; bellShell.position.set(-0.085, yc, 0); tagCut(bellShell, 'pressure_plate_3');

  const driveGrp = new THREE.Group(); driveGrp.position.set(0, yc, 0);
  const plateMat = MAT.anod('#94a3b8');
  const pPlate = cylX(0.060, 0.060, 0.012, 26, plateMat); pPlate.position.x = -0.132; tagCut(pPlate, 'pressure_plate_3', null, true);
  const springGrp = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, cy = Math.cos(a) * 0.044, cz = Math.sin(a) * 0.044;
    const sp = makeHelix(0.0082, 0.0018, 4, 0.042, MAT.gold()); sp.rotation.z = -Math.PI / 2; sp.position.set(-0.124, cy, cz);
    const cup = cylX(0.010, 0.010, 0.009, 12, MAT.anod('#475569')); cup.position.set(-0.121, cy, cz);
    springGrp.add(sp, cup);
  }
  const coverPlate = flangeX(0.068, 0.006, 6, MAT.anod('#64748b')); coverPlate.position.x = -0.074;
  const leverPivots = [0, 1, 2].map((i) => {
    const a = (i * Math.PI * 2) / 3, holder = new THREE.Group(); holder.rotation.x = a;
    const piv = new THREE.Group(); piv.position.set(-0.078, 0.044, 0);
    const bar = new THREE.Mesh(rbox(0.012, 0.036, 0.007, 0.001), MAT.gold()); bar.position.set(0.004, -0.014, 0);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.012, 8), MAT.steel());
    piv.add(bar, pin); holder.add(piv); driveGrp.add(holder); return piv;
  });
  driveGrp.add(pPlate, springGrp, coverPlate); markKeepXray(driveGrp); tagCut(springGrp, 'pressure_plate_3', null, true);

  // 2. Phần bị động: Đĩa ma sát then hoa (2) + Trục ly hợp luồn qua ống dẫn hướng + ổ bi
  const drivenGrp = new THREE.Group(); drivenGrp.position.set(0, yc, 0);
  const discCore = makeGearX(0.058, 0.008, 22, MAT.anod('#b45309'), 0.016);
  const dampRing = new THREE.Mesh(new THREE.TorusGeometry(0.030, 0.0045, 8, 18), MAT.gold()); dampRing.rotation.y = Math.PI / 2; dampRing.position.x = 0.005;
  const hubSpline = makeGearX(0.017, 0.022, 10, MAT.steel(), 0.009); hubSpline.position.x = 0.005;
  drivenGrp.add(discCore, dampRing, hubSpline); markKeepXray(drivenGrp); tagCut(drivenGrp, 'clutch_disc_2', 'clutch', true);

  const clutchShaft = makeGearX(0.012, 0.28, 10, MAT.steel(), 0.004); clutchShaft.position.set(-0.025, yc, 0);
  const guideTube = cylX(0.016, 0.016, 0.068, 16, MAT.anod('#94a3b8')); guideTube.position.set(0.035, yc, 0);
  const outBearing = cylX(0.024, 0.024, 0.016, 20, MAT.steel()); outBearing.position.set(0.068, yc, 0);
  tagCut(clutchShaft, 'clutch_disc_2', null, true);

  // 3. Cơ cấu điều khiển thủy lực Pascal: Bi tì (5) <-> Càng mở (10) <-> Xilanh con <-> Ống dầu <-> Xilanh chính <-> Bàn đạp (6)
  const bearing5 = cylX(0.024, 0.024, 0.018, 22, MAT.anod('#0284c7')); bearing5.position.set(-0.022, yc, 0); tagCut(bearing5, 'release_bearing_5', 'clutch', true);
  const forkPivot = new THREE.Mesh(new THREE.SphereGeometry(0.010, 12, 10), MAT.gold()); forkPivot.position.set(0.022, yc - 0.058, 0.042);
  const fork10 = new THREE.Group(); fork10.position.set(0.022, yc - 0.058, 0.042);
  const fArm = new THREE.Mesh(rbox(0.012, 0.082, 0.012, 0.003), MAT.alu()); fArm.position.set(-0.015, 0.040, -0.018); fArm.rotation.z = 0.22; fArm.rotation.x = 0.25;
  fork10.add(fArm); tagCut(fork10, 'release_bearing_5', 'clutch', true);

  const slaveCyl = cylX(0.013, 0.013, 0.062, 16, MAT.anod('#0369a1')); slaveCyl.position.set(0.085, Y0 + 0.088, 0.052);
  const slaveRod = cylX(0.0045, 0.0045, 0.058, 10, MAT.steel()); slaveRod.position.set(0.044, Y0 + 0.088, 0.048);
  const masterCyl = cylX(0.014, 0.014, 0.064, 16, MAT.anod('#0369a1')); masterCyl.position.set(0.245, Y0 + 0.118, 0.055);
  const masterRod = cylX(0.0045, 0.0045, 0.055, 10, MAT.steel()); masterRod.position.set(0.285, Y0 + 0.118, 0.055);

  const pedalPivot = new THREE.Group(); pedalPivot.position.set(0.295, Y0 + 0.145, 0.055);
  const pedStem = new THREE.Mesh(rbox(0.010, 0.118, 0.010, 0.002), MAT.steel()); pedStem.position.set(0.015, -0.054, 0);
  const pedPad = new THREE.Mesh(rbox(0.032, 0.011, 0.042, 0.003), MAT.plastic('#dc2626')); pedPad.position.set(0.026, -0.110, 0);
  const retSpr = makeHelix(0.007, 0.0015, 5, 0.038, MAT.gold()); retSpr.rotation.z = Math.PI / 2; retSpr.position.set(0.275, Y0 + 0.095, 0.055);
  pedalPivot.add(pedStem, pedPad); tagCut(pedalPivot, 'clutch_pedal_6', 'clutch', true);
  tagCut(masterCyl, 'clutch_pedal_6', null, true); tagCut(slaveCyl, 'clutch_pedal_6', null, true);

  const hydPipe = makePipe([[0.215, Y0 + 0.118, 0.055], [0.165, Y0 + 0.088, 0.055], [0.112, Y0 + 0.088, 0.052]], 0.004, MAT.gold(), 14);
  const hydFlow = makeFlowStream(hydPipe.curve, 8, 0.0042, '#38bdf8');
  g.add(crankTail, flywheel, fwFace, bellShell, driveGrp, drivenGrp, clutchShaft, guideTube, outBearing,
    bearing5, forkPivot, fork10, slaveCyl, slaveRod, masterCyl, masterRod, pedalPivot, retSpr, hydPipe.mesh, hydFlow.mesh);

  let aIn = 0, aOut = 0;
  function update(S, T, dt = 0.016) {
    const cl = computeClutchState(S), sp = S.speed || 0.5, k = cl.pct / 100, kdt = S.auto ? dt : 0;
    aIn += ((S.rpm || 2200) / 150) * sp * kdt; aOut += (cl.outRpm / 150) * sp * kdt;
    crankTail.rotation.x = aIn; flywheel.rotation.x = aIn; fwFace.rotation.x = aIn; driveGrp.rotation.x = aIn;
    drivenGrp.rotation.x = aOut; clutchShaft.rotation.x = aOut;
    const gapShift = cl.gapMm * 0.0065;
    pPlate.position.x = -0.132 + gapShift; drivenGrp.position.x = -0.152 + gapShift * 0.45;
    springGrp.scale.x = 1 - k * 0.22; bearing5.position.x = -0.018 - k * 0.022;
    leverPivots.forEach((p) => { p.rotation.z = k * 0.34; });
    fork10.rotation.z = k * 0.30; slaveRod.position.x = 0.044 - k * 0.018;
    pedalPivot.rotation.z = -k * 0.40; masterRod.position.x = 0.285 - k * 0.020;
    retSpr.scale.x = 1 + k * 0.38;
    const hot = cl.discTempC > 130 ? Math.min(1, (cl.discTempC - 130) / 140) : 0;
    plateMat.color.setRGB(0.58 + hot * 0.38, 0.64 - hot * 0.36, 0.72 - hot * 0.52);
    hydFlow.update((T * 1.4 * sp) % 1, k > 0.08, '#38bdf8', 1);
  }
  return {group: g, update};
}