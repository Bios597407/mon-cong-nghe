// Trạm 5: Bộ Vi sai Bánh răng Côn Mở — Dựng chuẩn 100% theo Sơ đồ Giải phẫu Cơ khí Ô tô & Hình 22.6 KNTT / 24.10 Cánh Diều:
// Crown wheel vàng 36 răng · Pinion + U-joint 2 nạng chữ U rõ nét + Propeller shaft xanh lá · Rotating cage đỏ cắt bổ 180° chữ L vát côn · 2 Small gear xanh lá · 2 Large gear (lộ rõ cả trái & phải) & Half shafts xanh thép + 6 mũi tên.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, merge} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeDiffState} from './kinematics_sim.js';
import {Y0, latY, cylX, cylZ, makeBevelGear, makePipe} from './cad_drv.js';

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

/** Dựng vỏ tròn xoay bổ dọc 180° (phi0=-π đáy 6h qua -π/2 lưng sau tới phi1=0 đỉnh 12h) kèm 2 mặt cắt phẳng chữ L đỏ cam sắc nét tại z=0. */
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
  const contour = profXR.map(([x, r]) => new THREE.Vector2(x, r));
  const tris = THREE.ShapeUtils.triangulateShape(contour, []);
  for (const ang of [phi0, phi1]) {
    const cPos = [];
    for (const [a, b, c] of tris) {
      cPos.push(...pt(profXR[a][0], profXR[a][1], ang), ...pt(profXR[b][0], profXR[b][1], ang), ...pt(profXR[c][0], profXR[c][1], ang));
    }
    const cGeo = new THREE.BufferGeometry();
    cGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3)); cGeo.computeVertexNormals();
    const cap = new THREE.Mesh(cGeo, matCut); cap.position.z = 0.0005;
    grp.add(cap);
  }
  grp.add(shell); return grp;
}

export function buildDiffStation() {
  // Tâm 4 bánh răng vi sai đặt tại xDiff = +0.012, Vành chậu ở xCrown = -0.072 -> LỘ RÕ ĐOẠN TRỤC GIỮA & TRỌN VẸN CẢ 2 LARGE GEAR TRÁI/PHẢI!
  const g = new THREE.Group(), yc = Y0 + 0.148, xDiff = 0.012, xCrown = -0.072, xPin = -0.088, yPin = yc - 0.024;

  // Giá đỡ mảnh màu xám sáng chạm sàn Y0 (0% che khuất trung tâm bộ vi sai)
  const railMat = MAT.anod('#e2e8f0'), collarMat = MAT.anod('#94a3b8');
  const baseBar = new THREE.Mesh(rbox(0.48, 0.007, 0.042, 0.003), railMat); baseBar.position.set(0, Y0 + 0.0035, 0);
  const pinArm = new THREE.Mesh(rbox(0.022, 0.007, 0.112, 0.003), railMat); pinArm.position.set(xPin, Y0 + 0.0035, 0.055);
  const pinPost = new THREE.Mesh(rbox(0.009, yPin - Y0 - 0.014, 0.011, 0.002), railMat); pinPost.position.set(xPin, Y0 + (yPin - Y0) * 0.5, 0.102);
  const pinCollar = cylZ(0.0135, 0.0135, 0.014, 18, collarMat); pinCollar.position.set(xPin, yPin, 0.102);
  g.add(baseBar, pinArm, pinPost, pinCollar);
  for (const sx of [-0.225, 0.225]) {
    const post = new THREE.Mesh(rbox(0.009, yc - Y0 - 0.010, 0.012, 0.002), railMat); post.position.set(sx, Y0 + (yc - Y0) * 0.5, 0);
    const brg = cylX(0.0155, 0.0155, 0.016, 18, collarMat); brg.position.set(sx, yc, 0);
    g.add(post, brg);
  }

  // 1. Cụm Pinion (12 răng côn) + Khớp Các-đăng chữ thập 2 nạng chữ U to rõ + Propeller Shaft — XANH LÁ CHUẨN HÌNH MẪU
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

  // 2. Vỏ vi sai cắt bổ 180° chữ L vát côn (bích trái ốp lưng Crown Wheel tại x=-0.065, vươn dài bao 4 bánh răng tại xDiff=+0.012)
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
  const crown2 = makeBevelGear(0.100, 0.054, 0.016, 36, matCrown, '-x', 0.026); crown2.position.x = xCrown;
  const crownBack = latY([[0.026, 0], [0.100, 0], [0.100, 0.007], [0.026, 0.007], [0.026, 0]], 36, 0, Math.PI * 2, MAT.anod('#d97706'));
  crownBack.geometry.rotateZ(-Math.PI / 2); crownBack.position.x = xCrown + 0.006;

  // 2 Bánh răng nhỏ hành tinh (Small gear — 11 răng côn xanh lá + chốt trụ xanh lá đặt đúng tại xDiff = +0.012)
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

  // 3. Hai Bánh răng bán trục lớn (Large gear 16 răng côn — XANH THÉP lộ rõ cả 2 bên xDiff ± 0.030!) + Bán trục trong/ngoài
  const matLargeG = new THREE.MeshStandardMaterial({color: '#60a5fa', roughness: 0.34, metalness: 0.22});
  const matShaft = MAT.anod('#93c5fd'), matShaftEnd = MAT.anod('#3b82f6');
  const makeHalfShaft = (sideSign) => {
    const hGrp = new THREE.Group(); hGrp.position.set(0, yc, 0);
    const gx = xDiff + sideSign * 0.030;
    const largeG = makeBevelGear(0.035, 0.019, 0.016, 16, matLargeG, sideSign < 0 ? '+x' : '-x', 0.009);
    largeG.position.x = gx;
    const hub = cylX(0.021, 0.021, 0.009, 22, matLargeG); hub.position.x = gx + sideSign * 0.010;
    const outerX = sideSign < 0 ? -0.275 : 0.275, innerX = gx + sideSign * 0.012;
    const shLen = Math.abs(outerX - innerX);
    const shaft = cylX(0.0125, 0.0125, shLen, 22, matShaft); shaft.position.x = (outerX + innerX) * 0.5;
    const endCap = cylX(0.010, 0.010, 0.004, 18, matShaftEnd); endCap.position.x = outerX;
    const keyStripe = new THREE.Mesh(rbox(shLen * 0.82, 0.0030, 0.0030, 0.0008), MAT.anod('#2563eb'));
    keyStripe.position.set((outerX + innerX) * 0.5, 0.0126, 0);
    hGrp.add(largeG, hub, shaft, endCap, keyStripe); markKeepXray(hGrp); tagCut(hGrp, 'half_shafts_58'); return hGrp;
  };
  const leftGrp = makeHalfShaft(-1), rightGrp = makeHalfShaft(1);
  const lockCollar = cylX(0.026, 0.026, 0.018, 18, MAT.plastic('#16a34a')); lockCollar.position.set(0.104, yc, 0); lockCollar.visible = false;

  // 4. Sáu Mũi tên cong 3D chỉ chiều quay ĐÚNG VỊ TRÍ & MÀU SẮC HÌNH MẪU (Mũi tên vàng dựng trực tiếp phía trước-trái Crown Wheel!)
  const matGoldArr = new THREE.MeshStandardMaterial({color: '#eab308', roughness: 0.28, metalness: 0.12});
  const crvPts = [0.95, 0.68, 0.40, 0.12].map((a) => [-0.114, yc + Math.sin(a) * 0.116, Math.cos(a) * 0.116]);
  const arrCrownTube = makePipe(crvPts, 0.0038, matGoldArr, 20).mesh;
  const arrCrownHead = new THREE.Mesh(new THREE.ConeGeometry(0.0095, 0.022, 14), matGoldArr);
  arrCrownHead.position.set(-0.114, yc + 0.004, 0.116); arrCrownHead.rotation.x = Math.PI * 0.94;
  const arrCrown = new THREE.Group(); arrCrown.add(arrCrownTube, arrCrownHead); markKeepXray(arrCrown);

  const arrHalfL = makeCurvedArrow(0.026, 0.0026, Math.PI * 1.28, '#3b82f6', 'x', false); arrHalfL.position.set(-0.284, yc, 0);
  const arrHalfR = makeCurvedArrow(0.026, 0.0026, Math.PI * 1.35, '#3b82f6', 'x', false); arrHalfR.position.set(0.284, yc, 0);
  const arrSmallT = makeCurvedArrow(0.016, 0.0022, Math.PI * 1.38, '#16a34a', 'y', false); arrSmallT.position.set(xDiff, 0.064, 0);
  const arrSmallB = makeCurvedArrow(0.016, 0.0022, Math.PI * 1.38, '#16a34a', 'y', true); arrSmallB.position.set(xDiff, -0.064, 0);
  carrierGrp.add(arrSmallT, arrSmallB);

  g.add(cageStaticCut, pinionGrp, propAngleGrp, carrierGrp, leftGrp, rightGrp, lockCollar, arrCrown, arrHalfL, arrHalfR);

  let aPin = 0, aCase = 0, aL = 0, aR = 0, aPlan = 0;
  function update(S, T, dt = 0.016) {
    const df = computeDiffState(S), sp = S.speed || 0.5, kdt = S.auto ? dt : 0;
    const wCase = (df.caseRpm / 160) * sp, wL = (df.leftRpm / 160) * sp, wR = (df.rightRpm / 160) * sp;
    aCase += wCase * kdt; aPin -= wCase * (36 / 12) * kdt;
    aL += wL * kdt; aR += wR * kdt; aPlan += ((wR - wL) * (16 / 11) * 0.5) * kdt;
    pinionGrp.rotation.z = aPin; propSpinGrp.rotation.z = aPin; carrierGrp.rotation.x = aCase;
    pTopGrp.rotation.y = -aPlan; pBotGrp.rotation.y = aPlan;
    leftGrp.rotation.x = aL; rightGrp.rotation.x = aR;
    const spinning = Math.abs(df.planetSpinRpm) > 1;
    arrSmallT.visible = spinning; arrSmallB.visible = spinning;
    arrHalfL.visible = Math.abs(df.leftRpm) > 1; arrHalfR.visible = Math.abs(df.rightRpm) > 1;
    lockCollar.visible = !!df.lock;
  }
  return {group: g, update};
}
