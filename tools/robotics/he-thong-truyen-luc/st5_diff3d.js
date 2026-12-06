// Trạm 5 (3D Cutaway CAD): Truyền lực chính (cổ cầu có mặt bích các-đăng) & Lồng vi sai trụ cắt cửa sổ lộ 4 bánh răng côn ăn khớp 90° (H22.6 / H24.10).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutCylChamber, makeFlange, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeDiffState} from './kinematics_sim.js';
import {Y0, makeBevelGear, makeWheelAssy} from './cad_drv.js';

export function buildDiffStation() {
  const g = new THREE.Group(), yc = Y0 + 0.122;

  // Khung đế thử cầu sau, gối ổ đỡ 2 bán trục, cổ đỡ trục quả dứa & tấm mô phỏng bùn/băng trơn
  const bed = new THREE.Mesh(rbox(0.68, 0.016, 0.30, 0.004), MAT.dark()); bed.position.set(0, Y0 + 0.008, 0);
  const icePatch = new THREE.Mesh(rbox(0.20, 0.006, 0.16, 0.002), MAT.glass('#38bdf8')); icePatch.position.set(0.24, Y0 + 0.019, 0); icePatch.visible = false;
  const pinStand = new THREE.Mesh(rbox(0.052, yc - Y0 - 0.008, 0.065, 0.004), MAT.anod('#334155'));
  pinStand.position.set(-0.025, Y0 + (yc - Y0 + 0.004) / 2, 0.105);
  g.add(bed, icePatch, pinStand);
  for (const sx of [-0.165, 0.165]) {
    const st = new THREE.Mesh(rbox(0.036, yc - Y0, 0.068, 0.004), MAT.anod('#475569'));
    st.position.set(sx, Y0 + (yc - Y0) / 2 + 0.004, 0); g.add(st);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.080, 18), MAT.anod('#334155'));
    tube.rotation.z = Math.PI / 2; tube.position.set(sx * 0.72, yc, 0); g.add(tube);
  }

  // Vỏ bầu cầu sau cắt mở nửa trước (viền đỏ kỹ thuật) + Cổ ổ bi trục quả dứa (1) có mặt bích nối các-đăng
  const axleShell = makeCutCylChamber(0.092, 0.084, 0.145, MAT.anod('#334155'), Math.PI * 0.28, Math.PI * 1.44);
  axleShell.rotation.z = Math.PI / 2; axleShell.position.set(0, yc, 0); tagCut(axleShell, 'crown_wheel_2'); g.add(axleShell);
  const pinNeck = makeCutCylChamber(0.024, 0.017, 0.072, MAT.anod('#475569'), Math.PI * 0.30, Math.PI * 1.40);
  pinNeck.rotation.x = Math.PI / 2; pinNeck.position.set(-0.025, yc, 0.105); tagCut(pinNeck, 'final_pinion_1'); g.add(pinNeck);

  // 1. Bánh răng côn chủ động quả dứa (1) + Trục + Mặt bích nối Các-đăng ở đầu +Z
  const pinionShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.105, 16), MAT.steel());
  pinionShaft.rotation.x = Math.PI / 2; pinionShaft.position.set(-0.025, yc, 0.102);
  const pinFlg = makeFlange(0.024, 0.008, 6, MAT.steel()); pinFlg.rotation.x = Math.PI / 2; pinFlg.position.set(-0.025, yc, 0.152);
  const pinion1 = makeBevelGear(0.025, 0.013, 0.026, 12, MAT.gold(), 'z');
  pinion1.position.set(-0.025, yc, 0.056);
  tagCut(pinion1, 'final_pinion_1', null, true); tagCut(pinionShaft, 'final_pinion_1', null, true); tagCut(pinFlg, 'final_pinion_1', null, true);

  // 2. Nhóm quay Vành chậu (2) + Lồng vi sai hình trống cắt cửa sổ tròn (7) + Trục (6) + 2 Hành tinh cam (3)
  const carrierGrp = new THREE.Group(); carrierGrp.position.set(0, yc, 0);
  const crown2 = makeBevelGear(0.064, 0.045, 0.018, 28, MAT.anod('#1d4ed8'), 'x'); crown2.position.x = -0.042;
  const cageDrum = makeCutCylChamber(0.044, 0.036, 0.068, MAT.anod('#b91c1c'), Math.PI * 0.32, Math.PI * 1.36);
  cageDrum.rotation.z = Math.PI / 2; cageDrum.position.x = 0.002;
  const cageHubL = makeFlange(0.026, 0.008, 6, MAT.anod('#b91c1c')); cageHubL.rotation.z = Math.PI / 2; cageHubL.position.x = -0.032;
  const cageHubR = cageHubL.clone(); cageHubR.position.x = 0.036;
  const spider6 = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.082, 12), MAT.steel());
  const pTop = makeBevelGear(0.017, 0.009, 0.014, 12, MAT.anod('#ea580c'), 'y'); pTop.position.y = 0.022; pTop.rotation.z = Math.PI;
  const pBot = makeBevelGear(0.017, 0.009, 0.014, 12, MAT.anod('#ea580c'), 'y'); pBot.position.y = -0.022;
  carrierGrp.add(crown2, cageDrum, cageHubL, cageHubR, spider6, pTop, pBot);
  markKeepXray(carrierGrp); tagCut(crown2, 'crown_wheel_2', null, true); tagCut(cageDrum, 'crown_wheel_2');
  tagCut(pTop, 'planet_spider_3', null, true); tagCut(pBot, 'planet_spider_3', null, true); tagCut(spider6, 'planet_spider_3', null, true);

  // 3. Hai Bán trục Trái (8) & Phải (5) + Bánh răng bán trục xanh lá (4) + Bánh xe có lốp gai & đĩa phanh
  const makeHalf = (sideSign, xWheel) => {
    const hGrp = new THREE.Group(); hGrp.position.set(0, yc, 0);
    const sideG = makeBevelGear(0.020, 0.011, 0.015, 14, MAT.anod('#16a34a'), 'x');
    if (sideSign > 0) sideG.geometry.rotateY(Math.PI);
    sideG.position.x = sideSign * 0.024;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, Math.abs(xWheel) - 0.024, 14), MAT.steel());
    shaft.rotation.z = Math.PI / 2; shaft.position.x = sideSign * (0.024 + (Math.abs(xWheel) - 0.024) / 2);
    const wheel = makeWheelAssy(0.064, 0.032, 'x', -sideSign); wheel.position.x = xWheel;
    hGrp.add(sideG, shaft, wheel); markKeepXray(hGrp); tagCut(hGrp, 'half_shafts_58');
    return hGrp;
  };
  const leftGrp = makeHalf(-1, -0.245), rightGrp = makeHalf(1, 0.245);
  const lockSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.022, 14), MAT.plastic('#22c55e'));
  lockSleeve.rotation.z = Math.PI / 2; lockSleeve.position.set(0.056, yc, 0); lockSleeve.userData.keepXray = true;
  tagCut(lockSleeve, 'half_shafts_58');

  g.add(pinionShaft, pinFlg, pinion1, carrierGrp, leftGrp, rightGrp, lockSleeve);

  function update(S, T) {
    const df = computeDiffState(S), sp = S.speed || 0.5;
    const wPin = T * (df.propRpm / 220) * sp, wCase = T * (df.caseRpm / 160) * sp;
    const wL = T * (df.leftRpm / 160) * sp, wR = T * (df.rightRpm / 160) * sp, wPlan = T * (df.planetSpinRpm / 140) * sp;
    pinionShaft.rotation.z = -wPin; pinFlg.rotation.z = -wPin; pinion1.rotation.z = -wPin;
    carrierGrp.rotation.x = wCase; pTop.rotation.y = wPlan; pBot.rotation.y = -wPlan;
    leftGrp.rotation.x = wL; rightGrp.rotation.x = wR;
    lockSleeve.position.x = df.lock ? 0.044 : 0.068; lockSleeve.material.color.set(df.lock ? '#22c55e' : '#94a3b8');
    icePatch.visible = df.mode === 'slip';
  }
  return {group: g, update};
}