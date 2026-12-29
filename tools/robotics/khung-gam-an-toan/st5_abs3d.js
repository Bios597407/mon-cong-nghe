// Trạm 5B CAD 3D: Sa bàn Phanh gấp Đường ướt Có ABS vs Tắt ABS (KNTT tr.132, 136 & CD tr.116) — Vạch phanh 0 m, chạy đà lăn bánh, cả 2 xe cùng bẻ góc bánh trước tránh cọc (Xe Đỏ khóa cứng ω=0 trượt đâm đổ cọc + văng 28°; Xe Xanh ω(t)∝v(t) dừng quay hoàn toàn khi v=0), phản hồi nút Bật/Tắt ABS!
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {makeChassisWheel} from './cad_chs.js';

const R_WH = 0.019, X_START = -0.34, X_BRAKE = -0.19, X_CONE = 0.018, U_BRAKE = 0.22;

export const viTriAbs = {do: [X_START, -0.092], xanh: [X_START, 0.056]}; // chỗ hai xe đang đứng, cho nhãn bám theo
function makeAbsCar(col, zLane, hasAbsMod = false) {
  const cg = new THREE.Group(); cg.position.set(X_START, 0, zLane);
  const body = new THREE.Mesh(rbox(0.136, 0.023, 0.062, 0.006), MAT.glossy(col)); body.position.y = 0.024;
  const cab = new THREE.Mesh(rbox(0.066, 0.020, 0.052, 0.006), MAT.glass('#0f172a')); cab.position.set(-0.010, 0.044, 0);
  const fLMat = new THREE.MeshStandardMaterial({color: '#fef08a', emissive: '#fef08a', emissiveIntensity: 0.9});
  const bLMat = new THREE.MeshStandardMaterial({color: '#991b1b', emissive: '#ef4444', emissiveIntensity: 0.15});
  for (const sz of [-0.020, 0.020]) {
    const hl = new THREE.Mesh(rbox(0.006, 0.008, 0.011, 0.002), fLMat); hl.position.set(0.068, 0.026, sz);
    const bl = new THREE.Mesh(rbox(0.006, 0.008, 0.011, 0.002), bLMat); bl.position.set(-0.068, 0.026, sz);
    cg.add(hl, bl);
  }
  const whs = [], frontPivots = [];
  for (const [wx, wz, isFront] of [[-0.042, -0.032, false], [-0.042, 0.032, false], [0.042, -0.032, true], [0.042, 0.032, true]]) {
    const w = makeChassisWheel(R_WH, 0.011, 'z', '#e2e8f0');
    if (isFront) {
      const pv = new THREE.Group(); pv.position.set(wx, R_WH, wz); pv.add(w); cg.add(pv); frontPivots.push(pv);
    } else {
      w.position.set(wx, R_WH, wz); cg.add(w);
    }
    whs.push(w);
  }
  let modBox = null;
  if (hasAbsMod) {
    modBox = new THREE.Mesh(rbox(0.024, 0.015, 0.024, 0.003), MAT.plastic('#22c55e'));
    modBox.position.set(0.035, 0.040, 0); cg.add(modBox);
  }
  cg.add(body, cab);
  return {cg, whs, frontPivots, modBox, bLMat};
}

export function buildAbsWetGroup(yTop) {
  const grp = new THREE.Group();
  const wetMat = new THREE.MeshPhysicalMaterial({color: '#1e293b', roughness: 0.14, clearcoat: 0.9, metalness: 0.1});
  const wetGloss = new THREE.Mesh(rbox(0.84, 0.003, 0.36, 0.001), wetMat);
  wetGloss.position.set(0, yTop + 0.0015, 0);

  // Vạch bắt đầu phanh (0 m) màu vàng ngang cả 2 làn + 2 Vạch mốc dừng cuối của Xe Xanh (ABS) và Xe Đỏ (Không ABS)
  const brakeLine = new THREE.Mesh(rbox(0.008, 0.0035, 0.33, 0.001), MAT.plastic('#eab308'));
  brakeLine.position.set(X_BRAKE, yTop + 0.0025, 0);
  const stopMarkAbs = new THREE.Mesh(rbox(0.007, 0.0035, 0.14, 0.001), MAT.plastic('#22c55e'));
  const stopMarkLock = new THREE.Mesh(rbox(0.007, 0.0035, 0.14, 0.001), MAT.plastic('#ef4444'));
  // Khung viền làn đang chọn theo nút [ABS: ĐANG BẬT / ĐANG TẮT]
  const focusMat = new THREE.MeshStandardMaterial({color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 0.55, transparent: true, opacity: 0.30});
  const focusBand = new THREE.Mesh(rbox(0.80, 0.0025, 0.145, 0.001), focusMat);

  const carNoAbs = makeAbsCar('#dc2626', -0.092, false);
  const carAbs = makeAbsCar('#0284c7', 0.056, true);
  carNoAbs.cg.position.y = yTop; carAbs.cg.position.y = yTop;

  const N_SEG = 14, skidsL = [], skidsR = [];
  for (let i = 0; i < N_SEG; i++) {
    const sL = new THREE.Mesh(rbox(0.026, 0.002, 0.007, 0.0005), MAT.dark()), sR = sL.clone();
    sL.visible = false; sR.visible = false; grp.add(sL, sR); skidsL.push(sL); skidsR.push(sR);
  }

  // Chướng ngại vật đặt ĐỒNG ĐỀU TRÊN CẢ 2 LÀN tại X_CONE: cọc làn đỏ có khớp đổ ngã khi Xe Đỏ mất lái đâm trúng!
  const mkConePivot = (x, z) => {
    const pv = new THREE.Group(); pv.position.set(x, yTop + 0.002, z);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.034, 12), MAT.accent()); c.position.y = 0.017;
    pv.add(c); return pv;
  };
  const coneRed = mkConePivot(X_CONE, -0.092);
  const coneBlue1 = mkConePivot(X_CONE + 0.012, 0.042), coneBlue2 = mkConePivot(X_CONE + 0.048, 0.036);

  tagCut(carAbs.cg, 'abs_modulator', null, true); tagCut(carNoAbs.cg, 'abs_modulator', null, true);
  grp.add(wetGloss, brakeLine, stopMarkAbs, stopMarkLock, focusBand, carNoAbs.cg, carAbs.cg, coneRed, coneBlue1, coneBlue2);
  markKeepXray(grp);
  grp.userData = {carNoAbs, carAbs, modBox: carAbs.modBox, frontPivots: carAbs.frontPivots, redFrontPivots: carNoAbs.frontPivots, coneRed, X_BRAKE, U_BRAKE};

  function update(ab, S, T) {
    // Mở toàn dải tiến trình u ∈ [0..1] (0..0.22: chạy đà lăn bánh đều tới Vạch phanh; 0.22..0.90: phanh giảm tốc; 0.90..1.0: dừng hẳn v=0!)
    const u = Math.max(0, Math.min(1, S.prog ?? 0.60));
    wetMat.color.set(ab.wet ? '#1e293b' : '#475569'); wetMat.roughness = ab.wet ? 0.14 : 0.65;
    // Phản hồi trực tiếp nút [Bật / Tắt ABS] trên sa bàn 3D
    focusBand.position.set(0, yTop + 0.0022, ab.absOn ? 0.088 : -0.098);
    focusMat.color.set(ab.absOn ? '#22c55e' : '#ef4444'); focusMat.emissive.set(ab.absOn ? '#22c55e' : '#ef4444');

    const scaleM = 0.0046;
    const dLock = Math.min(0.49, ab.stopDistLock * scaleM);
    const dAbs = Math.min(0.36, dLock * (ab.stopDistAbs / Math.max(10, ab.stopDistLock)));
    stopMarkAbs.position.set(X_BRAKE + dAbs + 0.068, yTop + 0.0025, 0.118);
    stopMarkLock.position.set(X_BRAKE + dLock + 0.068, yTop + 0.0025, -0.105);

    const runLen = X_BRAKE - X_START;
    const isBraking = u >= U_BRAKE;
    const tauLock = isBraking ? Math.min(1, (u - U_BRAKE) / 0.68) : 0;
    const ratioT = Math.max(0.45, dAbs / Math.max(0.05, dLock));
    const tauAbs = isBraking ? Math.min(1, tauLock / ratioT) : 0;

    // 1) Giai đoạn trước vạch phanh vs sau vạch phanh cho XE ĐỎ (TẮT ABS)
    const sLock = isBraking ? (2 * tauLock - tauLock * tauLock) * dLock : 0;
    const xNo = isBraking ? X_BRAKE + sLock : X_START + (u / U_BRAKE) * runLen;
    const vRed = isBraking ? (1 - tauLock) : 1;
    const yawMax = (ab.yawLossNoAbs * Math.PI) / 180;
    const yawNo = isBraking ? Math.pow(tauLock, 1.15) * yawMax : 0;
    const zNo = -0.092 - (isBraking ? Math.pow(tauLock, 1.5) * 0.026 : 0);
    carNoAbs.cg.position.set(xNo, yTop, zNo);
    carNoAbs.cg.rotation.y = yawNo; viTriAbs.do = [xNo, zNo];
    carNoAbs.bLMat.emissiveIntensity = isBraking && vRed > 0 ? 1.5 : 0.15;
    // QUAN TRỌNG: Tài xế Xe Đỏ CŨNG ĐÁNH LÁI BÁNH TRƯỚC (-18°) để tránh cọc, nhưng do 4 bánh BÓ CỨNG (Δspin = 0) nên mất sạch lực bám ngang, xe trượt thẳng đâm đổ cọc!
    const redSteer = isBraking ? -0.31 : 0;
    carNoAbs.frontPivots.forEach((pv) => { pv.rotation.y = redSteer; });
    const spinRed = -((isBraking ? runLen : (xNo - X_START)) / R_WH);
    carNoAbs.whs.forEach((w) => { w.userData.spin.rotation.z = spinRed; });

    // Cọc tiêu làn đỏ bị đâm ngã khi mũi Xe Đỏ trượt qua X_CONE
    const hitCone = xNo + 0.066 >= X_CONE;
    coneRed.rotation.z = -1.35 * Math.max(0, Math.min(1, (xNo + 0.066 - X_CONE) / 0.022)); // xe chạm tới đâu cọc đổ tới đó
    coneRed.position.x = hitCone ? Math.min(xNo + 0.066, X_CONE + 0.055) : X_CONE;

    for (let i = 0; i < N_SEG; i++) {
      const ti = (i + 0.5) / N_SEG;
      const show = isBraking && ti <= tauLock;
      skidsL[i].visible = show; skidsR[i].visible = show;
      if (!show) continue;
      const xt = X_BRAKE + (2 * ti - ti * ti) * dLock;
      const yt = Math.pow(ti, 1.15) * yawMax, zt = -0.092 - Math.pow(ti, 1.5) * 0.026;
      const dx = Math.sin(yt) * 0.030, dz = Math.cos(yt) * 0.030;
      skidsL[i].position.set(xt - dx, yTop + 0.0032, zt - dz); skidsL[i].rotation.y = yt;
      skidsR[i].position.set(xt + dx, yTop + 0.0032, zt + dz); skidsR[i].rotation.y = yt;
    }

    // 2) XE XANH (CÓ ABS 15 Hz): Bánh quay chậm dần đúng theo vBlue = 1 - tauAbs & DỪNG QUAY HOÀN TOÀN (Δspin = 0) ngay khi vBlue === 0!
    const sAbs = isBraking ? (2 * tauAbs - tauAbs * tauAbs) * dAbs : 0;
    const xAb = isBraking ? X_BRAKE + sAbs : X_START + (u / U_BRAKE) * runLen;
    const vBlue = isBraking ? (1 - tauAbs) : 1;
    // Quỹ đạo chuyển làn mượt tránh cọc sang phải (+Z, theo chiều xe chạy +X) rồi trả thẳng lái trước khi dừng
    const laneShift = isBraking ? 0.064 * (0.5 - 0.5 * Math.cos(Math.min(1, tauAbs * 1.25) * Math.PI)) : 0;
    const dShift = isBraking && tauAbs < 0.80 ? Math.sin(tauAbs * 1.25 * Math.PI) * 0.36 : 0;
    const lai = isBraking && tauAbs < 0.80 ? Math.sin(tauAbs * 2.5 * Math.PI) * 0.34 : 0; // đánh lái sang phải rồi trả ngược lại để xe về song song mặt đường
    carAbs.cg.position.set(xAb, yTop, 0.056 + laneShift); viTriAbs.xanh = [xAb, 0.056 + laneShift];
    carAbs.cg.rotation.y = -dShift * 0.62;
    carAbs.bLMat.emissiveIntensity = isBraking && vBlue > 0 ? 1.5 : 0.15;
    carAbs.frontPivots.forEach((pv) => { pv.rotation.y = -lai; });

    const pulseOsc = (isBraking && vBlue > 0.001) ? Math.sin(T * 45) * 0.0016 * vBlue : 0;
    const spinBlue = -(((isBraking ? runLen + sAbs * 0.82 : (xAb - X_START)) + pulseOsc) / R_WH);
    carAbs.whs.forEach((w) => { w.userData.spin.rotation.z = spinBlue; });
    carAbs.modBox.material.color.set(isBraking && vBlue > 0.001 && Math.sin(T * 45) > 0 ? '#f97316' : '#22c55e');
  }
  return {group: grp, update};
}
