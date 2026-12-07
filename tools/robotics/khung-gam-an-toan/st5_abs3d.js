// Trạm 5B CAD 3D: Sa bàn Phanh gấp Đường ướt Có ABS vs Tắt ABS (KNTT tr.132, 136) — Hộp ABS gắn trong thân xe, bánh trước đánh lái thật & vệt trượt bám đúng quỹ đạo văng.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {makeChassisWheel} from './cad_chs.js';

function makeAbsCar(col, zLane, hasAbsMod = false) {
  const cg = new THREE.Group(); cg.position.set(-0.30, 0, zLane);
  const body = new THREE.Mesh(rbox(0.148, 0.024, 0.066, 0.006), MAT.glossy(col)); body.position.y = 0.025;
  const cab = new THREE.Mesh(rbox(0.072, 0.022, 0.056, 0.006), MAT.glass('#0f172a')); cab.position.set(-0.012, 0.046, 0);
  // Đèn pha phía đầu xe (+X) & Đèn phanh đỏ rực phía đuôi xe (-X)
  const fLMat = new THREE.MeshStandardMaterial({color: '#fef08a', emissive: '#fef08a', emissiveIntensity: 0.9});
  const bLMat = new THREE.MeshStandardMaterial({color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 1.2});
  for (const sz of [-0.022, 0.022]) {
    const hl = new THREE.Mesh(rbox(0.006, 0.009, 0.012, 0.002), fLMat); hl.position.set(0.074, 0.027, sz);
    const bl = new THREE.Mesh(rbox(0.006, 0.009, 0.012, 0.002), bLMat); bl.position.set(-0.074, 0.027, sz);
    cg.add(hl, bl);
  }
  // 4 bánh xe: 2 bánh trước (x = +0.045) đặt trong pivot xoay quanh Y để ĐÁNH LÁI THẬT khi lách vật cản!
  const whs = [], frontPivots = [];
  for (const [wx, wz, isFront] of [[-0.045, -0.034, false], [-0.045, 0.034, false], [0.045, -0.034, true], [0.045, 0.034, true]]) {
    const w = makeChassisWheel(0.019, 0.011, 'z', '#e2e8f0');
    if (isFront) {
      const pv = new THREE.Group(); pv.position.set(wx, 0.019, wz); pv.add(w); cg.add(pv); frontPivots.push(pv);
    } else {
      w.position.set(wx, 0.019, wz); cg.add(w);
    }
    whs.push(w);
  }
  // Bộ điều biến ABS gắn CỨNG NGAY TRONG KHOANG MÁY XE XANH (không bao giờ rơi bay lơ lửng!)
  let modBox = null;
  if (hasAbsMod) {
    modBox = new THREE.Mesh(rbox(0.026, 0.016, 0.026, 0.003), MAT.plastic('#22c55e'));
    modBox.position.set(0.038, 0.042, 0);
    cg.add(modBox);
  }
  cg.add(body, cab);
  return {cg, whs, frontPivots, modBox};
}

export function buildAbsWetGroup(yTop) {
  const grp = new THREE.Group();
  const wetGloss = new THREE.Mesh(rbox(0.84, 0.003, 0.36, 0.001), new THREE.MeshPhysicalMaterial({color: '#1e293b', roughness: 0.14, clearcoat: 0.9, metalness: 0.1}));
  wetGloss.position.set(0, yTop + 0.0015, 0);

  const carNoAbs = makeAbsCar('#dc2626', -0.092, false);
  const carAbs = makeAbsCar('#0284c7', 0.068, true);
  carNoAbs.cg.position.y = yTop; carAbs.cg.position.y = yTop;

  // Vệt lốp trượt đen đa đoạn bám ĐÚNG quỹ đạo văng của 2 bánh xe Đỏ khi khóa cứng (0 trượt lệch!)
  const N_SEG = 14;
  const skidsL = [], skidsR = [];
  for (let i = 0; i < N_SEG; i++) {
    const sL = new THREE.Mesh(rbox(0.032, 0.002, 0.008, 0.0005), MAT.dark());
    const sR = sL.clone();
    sL.visible = false; sR.visible = false;
    grp.add(sL, sR); skidsL.push(sL); skidsR.push(sR);
  }
  // Hàng cọc tiêu chướng ngại vật đặt ngay trên làn chạy thẳng của cả 2 xe (x = +0.11)
  const cones = [-0.115, -0.072, 0.048, 0.088].map((cz) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.036, 12), MAT.accent());
    c.position.set(0.11, yTop + 0.018, cz); return c;
  });
  tagCut(carAbs.cg, 'abs_modulator', null, true);
  grp.add(wetGloss, carNoAbs.cg, carAbs.cg, ...cones);
  markKeepXray(grp);
  grp.userData = {carNoAbs, carAbs, modBox: carAbs.modBox, frontPivots: carAbs.frontPivots};

  function update(ab, S, T) {
    const u = Math.max(0.18, Math.min(1.0, S.prog ?? 0.62));
    // Tỷ lệ quãng dừng thực theo stopDistLock vs stopDistAbs (xe đỏ trượt xa hơn & đâm qua cọc, xe xanh dừng ngắn & lách tránh!)
    const ratio = Math.min(1.5, ab.stopDistLock / Math.max(15, ab.stopDistAbs));
    const maxAbsSpan = 0.34, maxLockSpan = Math.min(0.54, maxAbsSpan * ratio * 0.88);
    const progEase = (t) => Math.sin(Math.min(1, t) * Math.PI * 0.5);

    // 1) Xe Đỏ (TẮT ABS): bó cứng 4 bánh (spin = 0), trượt dài & văng đuôi góc yawLossNoAbs (28° đường ướt)
    const xNo = -0.32 + progEase(u * 1.05) * maxLockSpan;
    const yawMax = (ab.yawLossNoAbs * Math.PI) / 180;
    const yawNo = u > 0.22 ? ((u - 0.22) / 0.78) * yawMax : 0;
    const zNo = -0.092 - Math.pow(Math.max(0, u - 0.22), 1.6) * 0.028;
    carNoAbs.cg.position.set(xNo, yTop, zNo);
    carNoAbs.cg.rotation.y = yawNo;
    // Dựng dải vệt trượt đa đoạn dọc đúng quỹ đạo (x(t), z(t), yaw(t)) của xe đỏ
    for (let i = 0; i < N_SEG; i++) {
      const t = (i + 0.5) / N_SEG;
      const show = t <= u;
      skidsL[i].visible = show; skidsR[i].visible = show;
      if (!show) continue;
      const xt = -0.32 + progEase(t * 1.05) * maxLockSpan;
      const yt = t > 0.22 ? ((t - 0.22) / 0.78) * yawMax : 0;
      const zt = -0.092 - Math.pow(Math.max(0, t - 0.22), 1.6) * 0.028;
      const dx = Math.sin(yt) * 0.032, dz = Math.cos(yt) * 0.032;
      skidsL[i].position.set(xt - dx, yTop + 0.0032, zt - dz); skidsL[i].rotation.y = yt;
      skidsR[i].position.set(xt + dx, yTop + 0.0032, zt + dz); skidsR[i].rotation.y = yt;
    }

    // 2) Xe Xanh (BẬT ABS): nhấp nhả 15 Hz, bánh VẪN QUAY + 2 BÁNH TRƯỚC ĐÁNH LÁI THẬT né gọn hàng cọc tiêu!
    const xAb = -0.32 + progEase(u * 1.18) * maxAbsSpan;
    const swerve = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.072;
    const zAb = 0.068 + swerve;
    const dSwerve = Math.cos(Math.min(1, u * 1.15) * Math.PI) * 0.34;
    carAbs.cg.position.set(xAb, yTop, zAb);
    carAbs.cg.rotation.y = -dSwerve * 0.65;
    // Xoay 2 bánh trước xe xanh vào đúng góc đánh lái lách vật cản!
    const steerWh = -dSwerve * 0.85;
    carAbs.frontPivots.forEach((pv) => { pv.rotation.y = steerWh; });
    const absPulseSpin = (Math.sin(T * 38) > -0.3 ? 1 : 0.25); // Nhấp-nhả 15 Hz
    carAbs.whs.forEach((w) => { w.userData.spin.rotation.z -= 0.14 * absPulseSpin; });
    carAbs.modBox.material.color.set(Math.sin(T * 38) > 0 ? '#22c55e' : '#f97316');
  }
  return {group: grp, update};
}
