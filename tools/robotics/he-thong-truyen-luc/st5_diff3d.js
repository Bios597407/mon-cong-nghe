// Trạm 5 (3D Cutaway CAD): Truyền lực chính côn 90° & Bộ Vi sai (KNTT H22.6, Cánh Diều H24.10 đỏ-xanh-cam, Sách cũ H33.6).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutCylChamber, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeDiffState} from './kinematics_sim.js';
import {Y0, makeBevelGear, makeWheelAssy} from './cad_drv.js';

export function buildDiffStation() {
  const g = new THREE.Group();
  const yc = Y0 + 0.122;

  // Khung đế thử cầu sau + giá đỡ bán trục trái/phải + Tấm nền băng trơn (ẩn khi không chọn slip)
  const bed = new THREE.Mesh(rbox(0.68, 0.016, 0.28, 0.004), MAT.dark()); bed.position.set(0, Y0 + 0.008, 0); g.add(bed);
  const icePatch = new THREE.Mesh(rbox(0.20, 0.006, 0.16, 0.002), MAT.glass('#38bdf8')); icePatch.position.set(0.25, Y0 + 0.019, 0); icePatch.visible = false; g.add(icePatch);
  for (const sx of [-0.175, 0.175]) {
    const st = new THREE.Mesh(rbox(0.036, 0.095, 0.068, 0.004), MAT.anod('#475569'));
    st.position.set(sx, Y0 + 0.064, 0); g.add(st);
  }

  // Vỏ cầu sau cắt mở nửa trước (viền đỏ kỹ thuật)
  const axleShell = makeCutCylChamber(0.088, 0.080, 0.13, MAT.anod('#334155'), Math.PI * 0.28, Math.PI * 1.44);
  axleShell.rotation.z = Math.PI / 2; axleShell.position.set(0, yc, 0); tagCut(axleShell, 'crown_wheel_2'); g.add(axleShell);

  // 1. Bánh răng côn chủ động quả dứa (1) theo trục Z -> ăn khớp 90° với Vành chậu (2)
  const pinionShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.135, 16), MAT.steel());
  pinionShaft.rotation.x = Math.PI / 2; pinionShaft.position.set(-0.025, yc, 0.105);
  const pinion1 = makeBevelGear(0.024, 0.013, 0.026, 12, MAT.gold(), 'z');
  pinion1.position.set(-0.025, yc, 0.052); pinion1.rotation.z = 0; // quay quanh Z
  tagCut(pinion1, 'final_pinion_1', null, true); tagCut(pinionShaft, 'final_pinion_1', null, true);

  // 2. Nhóm quay Vành chậu (2) + Vỏ vi sai (7) + Trục vi sai (6) + 2 Bánh răng hành tinh cam (3)
  const carrierGrp = new THREE.Group(); carrierGrp.position.set(0, yc, 0);
  const crown2 = makeBevelGear(0.062, 0.044, 0.018, 28, MAT.anod('#1d4ed8'), 'x'); crown2.position.x = -0.044;
  // Vỏ khung lồng vi sai đỏ/cam cắt thoáng 2 bên để lộ ruột bánh răng bên trong
  const cageBack = new THREE.Mesh(rbox(0.072, 0.076, 0.010, 0.003), MAT.anod('#b91c1c')); cageBack.position.z = -0.036;
  const cageTop = new THREE.Mesh(rbox(0.072, 0.010, 0.072, 0.003), MAT.anod('#b91c1c')); cageTop.position.y = 0.038;
  const cageBot = new THREE.Mesh(rbox(0.072, 0.010, 0.072, 0.003), MAT.anod('#b91c1c')); cageBot.position.y = -0.038;
  const spider6 = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.074, 12), MAT.steel());
  const pTop = makeBevelGear(0.017, 0.009, 0.014, 12, MAT.anod('#ea580c'), 'y'); pTop.position.y = 0.022; pTop.rotation.z = Math.PI;
  const pBot = makeBevelGear(0.017, 0.009, 0.014, 12, MAT.anod('#ea580c'), 'y'); pBot.position.y = -0.022;
  carrierGrp.add(crown2, cageBack, cageTop, cageBot, spider6, pTop, pBot);
  markKeepXray(carrierGrp); tagCut(crown2, 'crown_wheel_2', null, true);
  tagCut(pTop, 'planet_spider_3', null, true); tagCut(pBot, 'planet_spider_3', null, true); tagCut(spider6, 'planet_spider_3', null, true);

  // 3. Hai Bán trục Trái (8) & Phải (5) + 2 Bánh răng bán trục xanh lá (4) + 2 Bánh xe đánh dấu góc
  const makeHalf = (sideSign, xWheel) => {
    const hGrp = new THREE.Group(); hGrp.position.set(0, yc, 0);
    const sideG = makeBevelGear(0.020, 0.011, 0.015, 14, MAT.anod('#16a34a'), 'x');
    if (sideSign > 0) sideG.geometry.rotateY(Math.PI);
    sideG.position.x = sideSign * 0.024;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, Math.abs(xWheel) - 0.024, 14), MAT.steel());
    shaft.rotation.z = Math.PI / 2; shaft.position.x = sideSign * (0.024 + (Math.abs(xWheel) - 0.024) / 2);
    const wheel = makeWheelAssy(0.066, 0.032, 'x'); wheel.position.x = xWheel;
    hGrp.add(sideG, shaft, wheel); markKeepXray(hGrp); tagCut(hGrp, 'half_shafts_58');
    return hGrp;
  };
  const leftGrp = makeHalf(-1, -0.255), rightGrp = makeHalf(1, 0.255);
  // Ống trượt Khóa vi sai / TCS bên phải
  const lockSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.024, 14), MAT.plastic('#22c55e'));
  lockSleeve.rotation.z = Math.PI / 2; lockSleeve.position.set(0.062, yc, 0); lockSleeve.userData.keepXray = true;
  tagCut(lockSleeve, 'half_shafts_58');

  g.add(pinionShaft, pinion1, carrierGrp, leftGrp, rightGrp, lockSleeve);

  function update(S, T) {
    const df = computeDiffState(S), sp = S.speed || 0.5;
    const wPin = T * (df.propRpm / 220) * sp;
    const wCase = T * (df.caseRpm / 160) * sp;
    const wL = T * (df.leftRpm / 160) * sp;
    const wR = T * (df.rightRpm / 160) * sp;
    const wPlan = T * (df.planetSpinRpm / 140) * sp;

    pinionShaft.rotation.z = -wPin; pinion1.rotation.z = -wPin;
    carrierGrp.rotation.x = wCase;
    // Quay hành tinh độc lập quanh trục Y riêng (nằm trong carrierGrp đã quay quanh X) -> 0 lỗi Euler!
    pTop.rotation.y = wPlan; pBot.rotation.y = -wPlan;
    leftGrp.rotation.x = wL; rightGrp.rotation.x = wR;
    lockSleeve.position.x = df.lock ? 0.042 : 0.072;
    lockSleeve.material.color.set(df.lock ? '#22c55e' : '#94a3b8');
    icePatch.visible = df.mode === 'slip';
  }
  return {group: g, update};
}
