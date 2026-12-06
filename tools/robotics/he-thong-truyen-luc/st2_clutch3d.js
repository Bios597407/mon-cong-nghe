// Trạm 2 (3D Cutaway CAD): Ly hợp ma sát khô 1 đĩa thường đóng (KNTT H22.3, Cánh Diều H24.2 12 chi tiết, Sách cũ H33.3).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutCylChamber, makeFlange, makeHelix, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeClutchState} from './kinematics_sim.js';
import {Y0, makeGearX, makePipe, makeFlowStream} from './cad_drv.js';

export function buildClutchStation() {
  const g = new THREE.Group();
  const yc = Y0 + 0.126;

  // Bệ gá đỡ thân trục khuỷu, vỏ chuông ly hợp và bàn đạp thủy lực
  const bed = new THREE.Mesh(rbox(0.70, 0.016, 0.22, 0.004), MAT.dark()); bed.position.set(0, Y0 + 0.008, 0); g.add(bed);
  const rearStand = new THREE.Mesh(rbox(0.068, 0.088, 0.095, 0.004), MAT.anod('#334155')); rearStand.position.set(-0.27, Y0 + 0.056, 0); g.add(rearStand);
  const outStand = new THREE.Mesh(rbox(0.044, 0.088, 0.080, 0.004), MAT.anod('#334155')); outStand.position.set(0.14, Y0 + 0.056, 0); g.add(outStand);

  // 1. Phần chủ động: Trục khuỷu, Bánh đà (1), Vỏ chuông cắt 250° (11), Đĩa ép (3), Lò xo ép (4)
  const crankTail = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.12, 18), MAT.steel());
  crankTail.rotation.z = Math.PI / 2; crankTail.position.set(-0.24, yc, 0);
  const flywheel = makeGearX(0.072, 0.020, 34, MAT.anod('#334155'), 0.014);
  flywheel.position.set(-0.175, yc, 0); tagCut(flywheel, 'flywheel_1', null, true);
  const fwFace = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.004, 28), MAT.alu());
  fwFace.rotation.z = Math.PI / 2; fwFace.position.set(-0.163, yc, 0); fwFace.userData.keepXray = true;

  // Vỏ chuông ly hợp (11) cắt dọc để thấy trọn cụm bên trong
  const bellShell = makeCutCylChamber(0.084, 0.076, 0.14, MAT.anod('#475569'), Math.PI * 0.28, Math.PI * 1.44);
  bellShell.rotation.z = -Math.PI / 2; bellShell.position.set(-0.095, yc, 0); tagCut(bellShell, 'pressure_plate_3');

  // Cụm quay chủ động (Bánh đà + Vỏ ép + Đĩa ép trượt dọc + Lò xo màng/trụ)
  const driveGrp = new THREE.Group(); driveGrp.position.set(0, yc, 0);
  const plateMat = MAT.anod('#94a3b8');
  const pPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.012, 26), plateMat);
  pPlate.rotation.z = Math.PI / 2; pPlate.position.x = -0.130; pPlate.userData.keepXray = true;
  tagCut(pPlate, 'pressure_plate_3', null, true);

  const springGrp = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const sp = makeHelix(0.0085, 0.0018, 4, 0.044, MAT.gold());
    sp.rotation.z = -Math.PI / 2;
    sp.position.set(-0.122, Math.cos(a) * 0.045, Math.sin(a) * 0.045);
    springGrp.add(sp);
  }
  const coverPlate = makeFlange(0.068, 0.006, 6, MAT.anod('#64748b')); coverPlate.rotation.z = Math.PI / 2; coverPlate.position.x = -0.072;
  // 3 Đòn mở (12) gạt đĩa ép
  const levers = [0, 1, 2].map((i) => {
    const a = (i * Math.PI * 2) / 3, lv = new THREE.Mesh(rbox(0.042, 0.008, 0.007, 0.001), MAT.gold());
    lv.position.set(-0.070, Math.cos(a) * 0.034, Math.sin(a) * 0.034); lv.rotation.x = a;
    lv.userData.keepXray = true; driveGrp.add(lv); return lv;
  });
  driveGrp.add(pPlate, springGrp, coverPlate); tagCut(springGrp, 'pressure_plate_3', null, true);

  // 2. Phần bị động: Đĩa ma sát (2) lắp then hoa + Trục ly hợp (5/9)
  const drivenGrp = new THREE.Group(); drivenGrp.position.set(0, yc, 0);
  const discCore = makeGearX(0.060, 0.008, 20, MAT.anod('#b45309'), 0.015);
  const dampRing = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.005, 8, 18), MAT.gold());
  dampRing.rotation.y = Math.PI / 2; dampRing.position.x = 0.006;
  const hubSpline = makeGearX(0.018, 0.024, 10, MAT.steel(), 0.009); hubSpline.position.x = 0.005;
  drivenGrp.add(discCore, dampRing, hubSpline); markKeepXray(drivenGrp);
  tagCut(drivenGrp, 'clutch_disc_2', 'clutch', true);

  const clutchShaft = makeGearX(0.013, 0.28, 10, MAT.steel(), 0.004);
  clutchShaft.position.set(-0.02, yc, 0); tagCut(clutchShaft, 'clutch_disc_2', null, true);

  // 3. Cơ cấu điều khiển: Ổ bi tì (5/6), Càng mở (10), Xilanh Pascal & Bàn đạp (6)
  const bearing5 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.018, 22), MAT.anod('#0284c7'));
  bearing5.rotation.z = Math.PI / 2; bearing5.position.set(-0.025, yc, 0); tagCut(bearing5, 'release_bearing_5', 'clutch', true);
  const fork10 = new THREE.Group(); fork10.position.set(-0.012, yc - 0.045, 0.032);
  const fArm = new THREE.Mesh(rbox(0.012, 0.092, 0.012, 0.003), MAT.alu()); fArm.position.y = 0.025;
  fork10.add(fArm); tagCut(fork10, 'release_bearing_5', 'clutch', true);

  const slaveCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.056, 14), MAT.anod('#0369a1'));
  slaveCyl.rotation.z = Math.PI / 2; slaveCyl.position.set(0.045, yc - 0.058, 0.052);
  const masterCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.062, 14), MAT.anod('#0369a1'));
  masterCyl.rotation.z = Math.PI / 2; masterCyl.position.set(0.22, yc - 0.040, 0.065);
  const pedalPivot = new THREE.Group(); pedalPivot.position.set(0.29, yc + 0.025, 0.065);
  const pedStem = new THREE.Mesh(rbox(0.010, 0.115, 0.010, 0.002), MAT.steel()); pedStem.position.set(0.012, -0.052, 0);
  const pedPad = new THREE.Mesh(rbox(0.032, 0.010, 0.042, 0.003), MAT.plastic('#dc2626')); pedPad.position.set(0.025, -0.105, 0);
  const retSpr = makeHelix(0.008, 0.0016, 4, 0.034, MAT.gold()); retSpr.rotation.z = Math.PI / 2; retSpr.position.set(-0.01, -0.02, 0);
  pedalPivot.add(pedStem, pedPad, retSpr); tagCut(pedalPivot, 'clutch_pedal_6', 'clutch', true);
  tagCut(masterCyl, 'clutch_pedal_6', null, true); tagCut(slaveCyl, 'clutch_pedal_6', null, true);

  const hydPipe = makePipe([[0.20, yc - 0.040, 0.065], [0.12, yc - 0.060, 0.065], [0.065, yc - 0.058, 0.052]], 0.004, MAT.gold(), 14);
  const hydFlow = makeFlowStream(hydPipe.curve, 8, 0.0042, '#38bdf8');
  g.add(crankTail, flywheel, fwFace, bellShell, driveGrp, drivenGrp, clutchShaft, bearing5, fork10, slaveCyl, masterCyl, pedalPivot, hydPipe.mesh, hydFlow.mesh);

  function update(S, T) {
    const cl = computeClutchState(S), sp = S.speed || 0.5;
    const wIn = T * ((S.rpm || 2200) / 340) * sp;
    const wOut = T * (cl.outRpm / 340) * sp;
    const k = cl.pct / 100;
    crankTail.rotation.x = wIn; flywheel.rotation.x = wIn; fwFace.rotation.x = wIn;
    driveGrp.rotation.x = wIn;
    drivenGrp.rotation.x = wOut; clutchShaft.rotation.x = wOut;
    // Khi đạp bàn đạp (k -> 1): Ổ bi tì (5) đẩy sang trái, đĩa ép (3) & đĩa ma sát (2) tách khe hở về phải
    const gapShift = cl.gapMm * 0.0065;
    pPlate.position.x = -0.130 + gapShift;
    drivenGrp.position.x = -0.150 + gapShift * 0.45;
    springGrp.scale.x = 1 - k * 0.25;
    bearing5.position.x = -0.018 - k * 0.022;
    fork10.rotation.z = k * 0.36;
    pedalPivot.rotation.z = k * 0.48;
    retSpr.scale.x = 1 + k * 0.35;
    // Nhiệt độ đĩa ép / đĩa ma sát khi rà côn hoặc mòn
    const hot = cl.discTempC > 130 ? Math.min(1, (cl.discTempC - 130) / 140) : 0;
    plateMat.color.setRGB(0.58 + hot * 0.38, 0.64 - hot * 0.36, 0.72 - hot * 0.52);
    hydFlow.update((T * 1.4 * sp) % 1, k > 0.08, '#38bdf8', 1);
  }
  return {group: g, update};
}
