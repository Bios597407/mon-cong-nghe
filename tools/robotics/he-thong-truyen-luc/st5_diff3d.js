// Trạm 5 (3D Cutaway CAD chuẩn kỹ thuật): Truyền lực chính 90° (Quả dứa 1 ăn khớp mặt trái Vành chậu 2) & Bộ Vi sai 4 bánh răng côn đồng đỉnh 45° (0% lỗi Euler).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutCylChamber, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeDiffState} from './kinematics_sim.js';
import {Y0, latY, cylX, cylZ, flangeX, flangeZ, makeBevelGear, makeWheelAssy} from './cad_drv.js';

export function buildDiffStation() {
  const g = new THREE.Group(), yc = Y0 + 0.120, xPin = -0.062;

  // Khung đế thử cầu sau, gối đỡ 2 ống bao bán trục, giá đỡ cổ quả dứa & tấm mô phỏng bùn/băng trơn
  const bed = new THREE.Mesh(rbox(0.68, 0.016, 0.30, 0.004), MAT.dark()); bed.position.set(0, Y0 + 0.008, 0);
  const icePatch = new THREE.Mesh(rbox(0.20, 0.006, 0.16, 0.002), MAT.glass('#38bdf8')); icePatch.position.set(0.24, Y0 + 0.019, 0); icePatch.visible = false;
  const pinStand = new THREE.Mesh(rbox(0.048, yc - Y0 - 0.008, 0.062, 0.004), MAT.anod('#334155'));
  pinStand.position.set(xPin, Y0 + (yc - Y0 + 0.004) / 2, 0.105);
  g.add(bed, icePatch, pinStand);
  for (const sx of [-0.165, 0.165]) {
    const st = new THREE.Mesh(rbox(0.036, yc - Y0, 0.064, 0.004), MAT.anod('#475569')); st.position.set(sx, Y0 + (yc - Y0) / 2 + 0.004, 0);
    const tube = cylX(0.018, 0.018, 0.105, 18, MAT.anod('#334155')); tube.position.set(sx * 0.78, yc, 0);
    g.add(st, tube);
  }

  // Vỏ bầu cầu sau thuôn kiểu "quả bí" cắt mở mặt trước (lộ trọn Vành chậu + Lồng vi sai) + Cổ đỡ quả dứa
  const pumpkin = latY([[0.018, -0.082], [0.030, -0.072], [0.078, -0.050], [0.080, 0.015], [0.062, 0.058], [0.024, 0.078], [0.018, 0.078]], 30, Math.PI * 0.28, Math.PI * 1.44, MAT.anod('#334155'));
  pumpkin.geometry.rotateZ(-Math.PI / 2); pumpkin.position.set(-0.005, yc, 0); tagCut(pumpkin, 'crown_wheel_2');
  const pinNeck = makeCutCylChamber(0.022, 0.015, 0.068, MAT.anod('#475569'), Math.PI * 0.30, Math.PI * 1.40);
  pinNeck.rotation.x = Math.PI / 2; pinNeck.position.set(xPin, yc, 0.105); tagCut(pinNeck, 'final_pinion_1');
  g.add(pumpkin, pinNeck);

  // 1. Cụm Quả dứa (1) lắp dọc trục Z ở bên trái vành chậu (đỉnh côn chĩa vào -Z ăn khớp 90° khít với Vành chậu 2)
  const pinionGrp = new THREE.Group(); pinionGrp.position.set(xPin, yc, 0);
  const pinionShaft = cylZ(0.010, 0.010, 0.100, 16, MAT.steel()); pinionShaft.position.z = 0.104;
  const pinFlg = flangeZ(0.022, 0.008, 6, MAT.steel()); pinFlg.position.z = 0.152;
  const pinion1 = makeBevelGear(0.024, 0.013, 0.024, 12, MAT.gold(), '-z', 0.008); pinion1.position.z = 0.054;
  pinionGrp.add(pinionShaft, pinFlg, pinion1);
  tagCut(pinionGrp, 'final_pinion_1', null, true);

  // 2. Cụm Vành chậu (2) hướng răng sang trái (-X) + Lồng vi sai trụ cắt cửa sổ (7) + Trục (6) + 2 Hành tinh cam (3)
  const carrierGrp = new THREE.Group(); carrierGrp.position.set(0, yc, 0);
  const crown2 = makeBevelGear(0.062, 0.042, 0.016, 28, MAT.anod('#1d4ed8'), '-x', 0.016); crown2.position.x = -0.044;
  // Lồng vi sai cân bằng động 2 cửa sổ đối xứng (2 cầu nối giữ đầu trên/dưới trục chữ thập 6) -> đúng cơ khí thật & luôn thấy rõ 4 BR côn!
  const cageArcT = makeCutCylChamber(0.043, 0.036, 0.068, MAT.anod('#b91c1c'), -Math.PI * 0.72, Math.PI * 0.44);
  cageArcT.rotation.z = Math.PI / 2;
  const cageArcB = makeCutCylChamber(0.043, 0.036, 0.068, MAT.anod('#b91c1c'), Math.PI * 0.28, Math.PI * 0.44);
  cageArcB.rotation.z = Math.PI / 2;
  const cageHubL = flangeX(0.028, 0.008, 6, MAT.anod('#b91c1c')); cageHubL.position.x = -0.034;
  const cageHubR = flangeX(0.026, 0.008, 6, MAT.anod('#b91c1c')); cageHubR.position.x = 0.034;
  const spider6 = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.080, 12), MAT.steel());
  const pTop = makeBevelGear(0.020, 0.0085, 0.0115, 12, MAT.anod('#ea580c'), '-y', 0.005); pTop.position.y = 0.020;
  const pBot = makeBevelGear(0.020, 0.0085, 0.0115, 12, MAT.anod('#ea580c'), '+y', 0.005); pBot.position.y = -0.020;
  carrierGrp.add(crown2, cageArcT, cageArcB, cageHubL, cageHubR, spider6, pTop, pBot);
  markKeepXray(carrierGrp); tagCut(crown2, 'crown_wheel_2', null, true); tagCut(cageArcT, 'crown_wheel_2'); tagCut(cageArcB, 'crown_wheel_2');
  tagCut(pTop, 'planet_spider_3', null, true); tagCut(pBot, 'planet_spider_3', null, true); tagCut(spider6, 'planet_spider_3', null, true);

  // 3. Hai Bán trục Trái (8) & Phải (5) + 2 Bánh răng bán trục đồng đỉnh 45° (4) + 2 Bánh xe gai đầy đặn
  const makeHalf = (sideSign, xWheel) => {
    const hGrp = new THREE.Group(); hGrp.position.set(0, yc, 0);
    const sideG = makeBevelGear(0.020, 0.0085, 0.0115, 12, MAT.anod('#16a34a'), sideSign < 0 ? '+x' : '-x', 0.007);
    sideG.position.x = sideSign * 0.020;
    const shLen = Math.abs(xWheel) - 0.024;
    const shaft = cylX(0.009, 0.009, shLen, 14, MAT.steel()); shaft.position.x = sideSign * (0.024 + shLen / 2);
    const wheel = makeWheelAssy(0.064, 0.042, 'x', -sideSign); wheel.position.x = xWheel;
    hGrp.add(sideG, shaft, wheel); markKeepXray(hGrp); tagCut(hGrp, 'half_shafts_58'); return hGrp;
  };
  const leftGrp = makeHalf(-1, -0.250), rightGrp = makeHalf(1, 0.250);
  const lockSleeve = cylX(0.017, 0.017, 0.022, 14, MAT.plastic('#22c55e')); lockSleeve.position.set(0.056, yc, 0);
  tagCut(lockSleeve, 'half_shafts_58', null, true);
  g.add(pinionGrp, carrierGrp, leftGrp, rightGrp, lockSleeve);

  let aPin = 0, aCase = 0, aL = 0, aR = 0, aPlan = 0;
  function update(S, T, dt = 0.016) {
    const df = computeDiffState(S), sp = S.speed || 0.5, kdt = S.auto ? dt : 0;
    const wCase = (df.caseRpm / 90) * sp, wL = (df.leftRpm / 90) * sp, wR = (df.rightRpm / 90) * sp;
    // Đồng bộ chính xác chiều quay quy tắc bàn tay phải: vành chậu +X <-> quả dứa -Z; hành tinh xoay theo (wR - wL)/2
    aCase += wCase * kdt; aPin -= wCase * (28 / 12) * kdt;
    aL += wL * kdt; aR += wR * kdt; aPlan += ((wR - wL) * 0.5) * kdt;
    pinionGrp.rotation.z = aPin; carrierGrp.rotation.x = aCase;
    pTop.rotation.y = -aPlan; pBot.rotation.y = aPlan;
    leftGrp.rotation.x = aL; rightGrp.rotation.x = aR;
    lockSleeve.position.x = df.lock ? 0.046 : 0.068; lockSleeve.material.color.set(df.lock ? '#22c55e' : '#94a3b8');
    icePatch.visible = df.mode === 'slip';
  }
  return {group: g, update};
}