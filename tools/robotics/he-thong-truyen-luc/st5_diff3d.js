// Trạm 5: Bộ Vi sai Bánh răng Côn Mở KẾT HỢP Bệ thử 2 Bánh xe — Chuẩn 100% Ảnh Giải phẫu Cơ khí Ô tô & Hình 22.6 KNTT / 24.10 Cánh Diều:
// Giữ trọn lõi giải phẫu 100% (Crown wheel vàng 36 răng · Pinion + U-joint 2 nạng chữ U + Propeller shaft xanh lá · Rotating cage đỏ cam bổ 180° chữ L · 2 Small gear xanh lá · 2 Large gear xanh thép + 6 mũi tên)
// VÀ kết hợp đầy đủ 2 Bánh xe lốp gai hai đầu bán trục, Bệ thử cơ khí, Gối ổ bi đỡ cầu, Tấm băng trơn sa lầy & Khớp gài khóa vi sai!
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, merge} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeDiffState} from './kinematics_sim.js';
import {Y0, latY, cylX, cylZ, makeBevelGear, makeWheelAssy, makePipe} from './cad_drv.js';

function makeUJointForkZ(sz, phaseZ, flipZ, mat) {
  const b1 = new THREE.CylinderGeometry(sz * 0.50, sz * 0.54, sz * 0.36, 18); b1.rotateX(Math.PI / 2); b1.translate(0, 0, -sz * 0.62);
  const bridge = rbox(sz * 0.38, sz * 1.24, sz * 0.24, 0.002); bridge.translate(0, 0, -sz * 0.38);
  const a1 = rbox(sz * 0.36, sz * 0.22, sz * 0.86, 0.002); a1.translate(0, sz * 0.54, 0);
  const a2 = rbox(sz * 0.36, sz * 0.22, sz * 0.86, 0.002); a2.translate(0, -sz * 0.54, 0);
  const geo = merge([b1, bridge, a1, a2]);
  if (flipZ) geo.rotateY(Math.PI);
  if (phaseZ) geo.rotateZ(phaseZ);
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.userData.keepXray = true; return m;
}

function makeCurvedArrow(r, tubeR, arcRad, color, axis = 'x', flipHead = false) {
  const grp = new THREE.Group(), mat = new THREE.MeshStandardMaterial({color, roughness: 0.28, metalness: 0.10});
  const torus = new THREE.Mesh(new THREE.TorusGeometry(r, tubeR, 10, 28, arcRad), mat);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(tubeR * 2.6, tubeR * 6.0, 12), mat);
  const endA = flipHead ? 0 : arcRad;
  cone.position.set(Math.cos(endA) * r, Math.sin(endA) * r, 0);
  cone.rotation.z = endA + (flipHead ? -Math.PI / 2 : Math.PI / 2);
  const inner = new THREE.Group(); inner.add(torus, cone);
  if (axis === 'x') inner.rotation.y = Math.PI / 2;
  else if (axis === 'y') inner.rotation.x = -Math.PI / 2;
  grp.add(inner); markKeepXray(grp); return grp;
}

/** Vỏ tròn xoay bổ dọc 180° (phi0=-π đáy 6h qua -π/2 lưng sau tới phi1=0 đỉnh 12h) kèm 2 mặt cắt phẳng chữ L đỏ cam sắc nét tại z=0. */
function makeHalfCutCageX(profXR, seg, matOuter, matCut) {
  const grp = new THREE.Group(), n = profXR.length, pos = [], phi0 = -Math.PI, phi1 = 0;
  const pt = (x, r, a) => [x, r * Math.cos(a), r * Math.sin(a)];
  for (let s = 0; s < seg; s++) {
    const a0 = phi0 + ((phi1 - phi0) * s) / seg, a1 = phi0 + ((phi1 - phi0) * (s + 1)) / seg;
    for (let i = 0; i < n; i++) {
      const [x0, r0] = profXR[i], [x1, r1] = profXR[(i + 1) % n];
      const p00 = pt(x0, r0, a0), p10 = pt(x1, r1, a0), p11 = pt(x1, r1, a1), p01 = pt(x0, r0, a1);
      pos.push(...p00, ...p10, ...p11, ...p00, ...p11, ...p01);
    }
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sGeo.computeVertexNormals();
  const shell = new THREE.Mesh(sGeo, matOuter); shell.castShadow = true; shell.receiveShadow = true;
  const tris = THREE.ShapeUtils.triangulateShape(profXR.map(([x, r]) => new THREE.Vector2(x, r)), []);
  for (const ang of [phi0, phi1]) {
    const cPos = [];
    for (const [a, b, c] of tris) cPos.push(...pt(profXR[a][0], profXR[a][1], ang), ...pt(profXR[b][0], profXR[b][1], ang), ...pt(profXR[c][0], profXR[c][1], ang));
    const cGeo = new THREE.BufferGeometry();
    cGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3)); cGeo.computeVertexNormals();
    const cap = new THREE.Mesh(cGeo, matCut); cap.position.z = 0.0005; grp.add(cap);
  }
  grp.add(shell); return grp;
}

export function buildDiffStation() {
  const g = new THREE.Group(), yc = Y0 + 0.146, xDiff = 0.012, xCrown = -0.072, xPin = -0.088, yPin = yc - 0.024;

  // Bệ thử cơ khí vững chãi + Tấm băng trơn dưới bánh phải (khi sa lầy) + 2 Gối ổ bi đỡ bán trục + Gối đỡ cổ quả dứa (thoáng 100% tầm nhìn trung tâm)
  const bed = new THREE.Mesh(rbox(0.76, 0.014, 0.34, 0.004), MAT.dark()); bed.position.set(0, Y0 + 0.007, 0);
  const iceStand = new THREE.Mesh(rbox(0.12, yc - 0.078 - Y0, 0.16, 0.003), MAT.anod('#334155'));
  iceStand.position.set(0.312, Y0 + 0.014 + (yc - 0.092 - Y0) * 0.5, 0);
  const iceTop = new THREE.Mesh(rbox(0.13, 0.007, 0.17, 0.002), MAT.glass('#38bdf8')); iceTop.position.set(0.312, yc - 0.079, 0);
  const icePatch = new THREE.Group(); icePatch.add(iceStand, iceTop); icePatch.visible = false;
  const pinPost = new THREE.Mesh(rbox(0.022, yPin - Y0 - 0.010, 0.024, 0.003), MAT.anod('#334155')); pinPost.position.set(xPin, Y0 + (yPin - Y0) * 0.5, 0.102);
  const pinCollar = cylZ(0.016, 0.016, 0.020, 18, MAT.anod('#475569')); pinCollar.position.set(xPin, yPin, 0.102);
  g.add(bed, icePatch, pinPost, pinCollar);
  for (const sx of [-0.228, 0.228]) {
    const post = new THREE.Mesh(rbox(0.024, yc - Y0 - 0.006, 0.036, 0.003), MAT.anod('#334155')); post.position.set(sx, Y0 + (yc - Y0) * 0.5 + 0.002, 0);
    const brg = cylX(0.0185, 0.0185, 0.028, 20, MAT.anod('#475569')); brg.position.set(sx, yc, 0);
    g.add(post, brg);
  }

  // 1. Cụm Pinion (12 răng côn) + Khớp Các-đăng chữ thập 2 nạng chữ U to rõ + Propeller Shaft — XANH LÁ CHUẨN 100% HÌNH MẪU
  const matPinDark = MAT.anod('#15803d'), matPinMid = MAT.anod('#16a34a'), matPinLight = MAT.anod('#4ade80');
  const pinionGrp = new THREE.Group(); pinionGrp.position.set(xPin, yPin, 0);
  const pinion1 = makeBevelGear(0.026, 0.015, 0.027, 12, matPinMid, '-z', 0.006); pinion1.position.z = 0.068;
  const pinNeck = cylZ(0.0115, 0.0115, 0.044, 18, matPinLight); pinNeck.position.z = 0.102;
  const uForkIn = makeUJointForkZ(0.028, 0, true, matPinDark); uForkIn.position.z = 0.138;
  const crossY = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0052, 0.033, 14), matPinLight); crossY.position.z = 0.140;
  const crossX = cylX(0.0052, 0.0052, 0.033, 14, matPinLight); crossX.position.z = 0.140;
  pinionGrp.add(pinion1, pinNeck, uForkIn, crossY, crossX);

  const propAngleGrp = new THREE.Group(); propAngleGrp.position.set(xPin, yPin, 0.140);
  propAngleGrp.rotation.y = -0.34; propAngleGrp.rotation.x = 0.14;
  const propSpinGrp = new THREE.Group(); propAngleGrp.add(propSpinGrp);
  const uForkOut = makeUJointForkZ(0.028, Math.PI / 2, false, matPinMid); uForkOut.position.z = 0.003;
  const propShaft = cylZ(0.0155, 0.0155, 0.062, 20, matPinLight); propShaft.position.z = 0.052;
  const propCutEnd = cylZ(0.0122, 0.0122, 0.004, 18, MAT.anod('#14532d')); propCutEnd.position.z = 0.083;
  propSpinGrp.add(uForkOut, propShaft, propCutEnd);
  const arrProp = makeCurvedArrow(0.026, 0.0026, Math.PI * 0.85, '#16a34a', 'z', true);
  arrProp.position.set(0, 0, 0.088); arrProp.rotation.z = Math.PI * 0.65;
  propAngleGrp.add(arrProp);
  tagCut(pinionGrp, 'final_pinion_1', null, true); tagCut(propSpinGrp, 'final_pinion_1', null, true);

  // 2. Vỏ vi sai cắt bổ 180° chữ L vát côn đỏ cam + Crown Wheel vàng cam 36 răng côn sắc nét + 2 Small gear xanh lá
  const cageProf = [
    [-0.066, 0.045], [-0.066, 0.076], [-0.054, 0.076], [-0.054, 0.056],
    [0.032, 0.056], [0.082, 0.025], [0.096, 0.025], [0.096, 0.015],
    [0.074, 0.015], [0.034, 0.043], [-0.054, 0.043], [-0.054, 0.045],
  ];
  const matCageOut = MAT.anod('#7f1d1d'), matCageCut = new THREE.MeshStandardMaterial({color: '#ea580c', roughness: 0.30, metalness: 0.08, side: THREE.DoubleSide});
  const cageStaticCut = makeHalfCutCageX(cageProf, 28, matCageOut, matCageCut);
  cageStaticCut.position.set(0, yc, 0); tagCut(cageStaticCut, 'crown_wheel_2');

  const carrierGrp = new THREE.Group(); carrierGrp.position.set(0, yc, 0);
  const matCrown = new THREE.MeshStandardMaterial({color: '#f59e0b', roughness: 0.34, metalness: 0.22});
  const crown2 = makeBevelGear(0.098, 0.053, 0.016, 36, matCrown, '-x', 0.025); crown2.position.x = xCrown;
  const crownBack = latY([[0.025, 0], [0.098, 0], [0.098, 0.007], [0.025, 0.007], [0.025, 0]], 36, 0, Math.PI * 2, MAT.anod('#d97706'));
  crownBack.geometry.rotateZ(-Math.PI / 2); crownBack.position.x = xCrown + 0.006;

  const pTopGrp = new THREE.Group(); pTopGrp.position.set(xDiff, 0.031, 0);
  const pTop = makeBevelGear(0.027, 0.014, 0.013, 11, matPinMid, '-y', 0.005);
  const pinTop = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.028, 16), matPinLight); pinTop.position.y = 0.016;
  pTopGrp.add(pTop, pinTop);

  const pBotGrp = new THREE.Group(); pBotGrp.position.set(xDiff, -0.031, 0);
  const pBot = makeBevelGear(0.027, 0.014, 0.013, 11, matPinMid, '+y', 0.005);
  const pinBot = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.028, 16), matPinLight); pinBot.position.y = -0.016;
  pBotGrp.add(pBot, pinBot);

  carrierGrp.add(crown2, crownBack, pTopGrp, pBotGrp);
  markKeepXray(crown2); markKeepXray(pTopGrp); markKeepXray(pBotGrp);
  tagCut(crown2, 'crown_wheel_2', null, true); tagCut(crownBack, 'crown_wheel_2', null, true);
  tagCut(pTopGrp, 'planet_spider_3', null, true); tagCut(pBotGrp, 'planet_spider_3', null, true);

  // 3. Hai Bánh răng lớn (Large gear 16 răng — XANH THÉP lộ rõ cả trái & phải) + Bán trục trong/ngoài + 2 BÁNH XE LỐP GAI ĐẦY ĐẶN Ở HAI ĐẦU!
  const matLargeG = new THREE.MeshStandardMaterial({color: '#60a5fa', roughness: 0.34, metalness: 0.22});
  const matShaft = MAT.anod('#93c5fd');
  const makeHalfShaftWithWheel = (sideSign, xWheel) => {
    const hGrp = new THREE.Group(); hGrp.position.set(0, yc, 0);
    const gx = xDiff + sideSign * 0.030;
    const largeG = makeBevelGear(0.035, 0.019, 0.016, 16, matLargeG, sideSign < 0 ? '+x' : '-x', 0.009);
    largeG.position.x = gx;
    const hub = cylX(0.021, 0.021, 0.009, 22, matLargeG); hub.position.x = gx + sideSign * 0.010;
    const innerX = gx + sideSign * 0.012, shLen = Math.abs(xWheel - innerX);
    const shaft = cylX(0.012, 0.012, shLen, 22, matShaft); shaft.position.x = (xWheel + innerX) * 0.5;
    const keyStripe = new THREE.Mesh(rbox(shLen * 0.72, 0.0030, 0.0030, 0.0008), MAT.anod('#2563eb'));
    keyStripe.position.set((xWheel + innerX) * 0.5, 0.0122, 0);
    const wheel = makeWheelAssy(0.076, 0.044, 'x', -sideSign); wheel.position.x = xWheel;
    hGrp.add(largeG, hub, shaft, keyStripe, wheel); markKeepXray(hGrp); tagCut(hGrp, 'half_shafts_58'); return hGrp;
  };
  const leftGrp = makeHalfShaftWithWheel(-1, -0.312), rightGrp = makeHalfShaftWithWheel(1, 0.312);
  const lockCollar = cylX(0.024, 0.024, 0.022, 18, MAT.plastic('#22c55e')); lockCollar.position.set(0.112, yc, 0);
  tagCut(lockCollar, 'half_shafts_58', null, true);

  // 4. Sáu Mũi tên cong 3D chỉ chiều quay ĐÚNG VỊ TRÍ & MÀU SẮC HÌNH MẪU
  const matGoldArr = new THREE.MeshStandardMaterial({color: '#eab308', roughness: 0.28, metalness: 0.12});
  const crvPts = [0.95, 0.68, 0.40, 0.12].map((a) => [-0.112, yc + Math.sin(a) * 0.114, Math.cos(a) * 0.114]);
  const arrCrownTube = makePipe(crvPts, 0.0038, matGoldArr, 20).mesh;
  const arrCrownHead = new THREE.Mesh(new THREE.ConeGeometry(0.0095, 0.022, 14), matGoldArr);
  arrCrownHead.position.set(-0.112, yc + 0.004, 0.114); arrCrownHead.rotation.x = Math.PI * 0.94;
  const arrCrown = new THREE.Group(); arrCrown.add(arrCrownTube, arrCrownHead); markKeepXray(arrCrown);

  const arrHalfL = makeCurvedArrow(0.024, 0.0024, Math.PI * 1.25, '#3b82f6', 'x', false); arrHalfL.position.set(-0.185, yc, 0);
  const arrHalfR = makeCurvedArrow(0.024, 0.0024, Math.PI * 1.32, '#3b82f6', 'x', false); arrHalfR.position.set(0.185, yc, 0);
  const arrSmallT = makeCurvedArrow(0.016, 0.0022, Math.PI * 1.38, '#16a34a', 'y', false); arrSmallT.position.set(xDiff, 0.064, 0);
  const arrSmallB = makeCurvedArrow(0.016, 0.0022, Math.PI * 1.38, '#16a34a', 'y', true); arrSmallB.position.set(xDiff, -0.064, 0);
  carrierGrp.add(arrSmallT, arrSmallB);

  g.add(cageStaticCut, pinionGrp, propAngleGrp, carrierGrp, leftGrp, rightGrp, lockCollar, arrCrown, arrHalfL, arrHalfR);

  let aPin = 0, aCase = 0, aL = 0, aR = 0, aPlan = 0;
  function update(S, T, dt = 0.016) {
    const df = computeDiffState(S), sp = S.speed || 0.5, kdt = S.auto ? dt : 0;
    const wCase = (df.caseRpm / 150) * sp, wL = (df.leftRpm / 150) * sp, wR = (df.rightRpm / 150) * sp;
    aCase += wCase * kdt; aPin -= wCase * (36 / 12) * kdt;
    aL += wL * kdt; aR += wR * kdt; aPlan += ((wR - wL) * (16 / 11) * 0.5) * kdt;
    pinionGrp.rotation.z = aPin; propSpinGrp.rotation.z = aPin; carrierGrp.rotation.x = aCase;
    pTopGrp.rotation.y = -aPlan; pBotGrp.rotation.y = aPlan;
    leftGrp.rotation.x = aL; rightGrp.rotation.x = aR;
    const spinning = Math.abs(df.planetSpinRpm) > 1;
    arrSmallT.visible = spinning; arrSmallB.visible = spinning;
    arrHalfL.visible = Math.abs(df.leftRpm) > 1; arrHalfR.visible = Math.abs(df.rightRpm) > 1;
    lockCollar.position.x = df.lock ? 0.096 : 0.122;
    lockCollar.material.color.set(df.lock ? '#22c55e' : '#64748b');
    icePatch.visible = df.mode === 'slip';
  }
  return {group: g, update};
}
