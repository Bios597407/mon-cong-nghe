// Trạm 5: Bộ Vi sai Bánh răng Côn Mở & Cầu Chủ động 2 Bánh xe Lớn Chạm Mặt Đường — Chuẩn Cơ khí Ô tô & Hình 22.6 KNTT / 24.10 Cánh Diều:
// 2 Bánh xe chủ động lớn (Ø228 mm > Vành chậu Ø154 mm, 24 gai lốp) tiếp xúc khít 0,0 mm trên mặt đường thử tạo khoảng sáng gầm 37 mm nâng cụm Bộ Vi Sai giải phẫu 100% ảnh mẫu ở giữa!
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
  // Bệ mặt đường nhựa yRoad = Y0 + 0.044; Bán kính bánh xe lớn rTire = 0.114 m -> Tâm cầu yc = yRoad + rTire (Bánh xe CHẠM SÁT ĐẤT 0,0 mm & đảm bảo AABB xoay 45° > 0!)
  const g = new THREE.Group(), roadH = 0.044, yRoad = Y0 + roadH, rTire = 0.114, yc = yRoad + rTire;
  const xDiff = 0.010, xCrown = -0.060, xPin = -0.074, yPin = yc - 0.019, xWheel = 0.315;

  // Nền mặt đường nhựa đen có vạch làn + Vũng băng trơn phẳng sát mặt đường dưới Bánh Phải + Gối ổ bi cầu gọn
  const roadBase = new THREE.Mesh(rbox(0.82, roadH - 0.006, 0.36, 0.004), MAT.anod('#334155')); roadBase.position.set(0, Y0 + (roadH - 0.006) * 0.5, 0);
  const roadTop = new THREE.Mesh(rbox(0.84, 0.008, 0.38, 0.003), MAT.dark()); roadTop.position.set(0, yRoad - 0.004, 0);
  const laneL = new THREE.Mesh(rbox(0.010, 0.0015, 0.32, 0.0005), MAT.alu()); laneL.position.set(-0.385, yRoad + 0.0008, 0);
  const laneR = laneL.clone(); laneR.position.x = 0.385;
  const icePatch = new THREE.Mesh(rbox(0.135, 0.003, 0.22, 0.001), MAT.glass('#38bdf8')); icePatch.position.set(xWheel, yRoad + 0.0015, 0); icePatch.visible = false;
  const pinPost = new THREE.Mesh(rbox(0.018, yPin - yRoad, 0.020, 0.003), MAT.anod('#334155')); pinPost.position.set(xPin, yRoad + (yPin - yRoad) * 0.5, 0.088);
  const pinCollar = cylZ(0.014, 0.014, 0.018, 18, MAT.anod('#475569')); pinCollar.position.set(xPin, yPin, 0.088);
  g.add(roadBase, roadTop, laneL, laneR, icePatch, pinPost, pinCollar);
  for (const sx of [-0.212, 0.212]) {
    const post = new THREE.Mesh(rbox(0.018, yc - yRoad, 0.026, 0.003), MAT.anod('#334155')); post.position.set(sx, yRoad + (yc - yRoad) * 0.5, 0);
    const brg = cylX(0.0175, 0.0175, 0.022, 20, MAT.anod('#475569')); brg.position.set(sx, yc, 0);
    g.add(post, brg);
  }

  // 1. Cụm Pinion (12 răng côn) + Khớp Các-đăng chữ thập 2 nạng chữ U + Propeller Shaft — XANH LÁ CHUẨN HÌNH MẪU
  const matPinDark = MAT.anod('#15803d'), matPinMid = MAT.anod('#16a34a'), matPinLight = MAT.anod('#4ade80');
  const pinionGrp = new THREE.Group(); pinionGrp.position.set(xPin, yPin, 0);
  const pinion1 = makeBevelGear(0.022, 0.013, 0.023, 12, matPinMid, '-z', 0.005); pinion1.position.z = 0.056;
  const pinNeck = cylZ(0.010, 0.010, 0.038, 18, matPinLight); pinNeck.position.z = 0.086;
  const uForkIn = makeUJointForkZ(0.023, 0, true, matPinDark); uForkIn.position.z = 0.116;
  const crossY = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.028, 14), matPinLight); crossY.position.z = 0.118;
  const crossX = cylX(0.0045, 0.0045, 0.028, 14, matPinLight); crossX.position.z = 0.118;
  pinionGrp.add(pinion1, pinNeck, uForkIn, crossY, crossX);

  const propAngleGrp = new THREE.Group(); propAngleGrp.position.set(xPin, yPin, 0.118);
  propAngleGrp.rotation.y = -0.34; propAngleGrp.rotation.x = 0.12;
  const propSpinGrp = new THREE.Group(); propAngleGrp.add(propSpinGrp);
  const uForkOut = makeUJointForkZ(0.023, Math.PI / 2, false, matPinMid); uForkOut.position.z = 0.003;
  const propShaft = cylZ(0.013, 0.013, 0.052, 20, matPinLight); propShaft.position.z = 0.043;
  const propCutEnd = cylZ(0.010, 0.010, 0.004, 18, MAT.anod('#14532d')); propCutEnd.position.z = 0.069;
  propSpinGrp.add(uForkOut, propShaft, propCutEnd);
  const arrProp = makeCurvedArrow(0.021, 0.0022, Math.PI * 0.85, '#16a34a', 'z', true);
  arrProp.position.set(0, 0, 0.074); arrProp.rotation.z = Math.PI * 0.65;
  propAngleGrp.add(arrProp);
  tagCut(pinionGrp, 'final_pinion_1', null, true); tagCut(propSpinGrp, 'final_pinion_1', null, true);

  // 2. Vỏ vi sai cắt bổ 180° chữ L vát côn đỏ cam + Crown Wheel vàng cam 36 răng (rOut=0.077 << rTire=0.114 tạo khoảng sáng gầm 37 mm!)
  const cageProf = [
    [-0.054, 0.036], [-0.054, 0.062], [-0.044, 0.062], [-0.044, 0.047],
    [0.026, 0.047], [0.068, 0.021], [0.082, 0.021], [0.082, 0.013],
    [0.062, 0.013], [0.028, 0.036], [-0.044, 0.036], [-0.044, 0.036],
  ];
  const matCageOut = MAT.anod('#7f1d1d'), matCageCut = new THREE.MeshStandardMaterial({color: '#ea580c', roughness: 0.30, metalness: 0.08, side: THREE.DoubleSide});
  const cageStaticCut = makeHalfCutCageX(cageProf, 28, matCageOut, matCageCut);
  cageStaticCut.position.set(0, yc, 0); tagCut(cageStaticCut, 'crown_wheel_2');

  const carrierGrp = new THREE.Group(); carrierGrp.position.set(0, yc, 0);
  const matCrown = new THREE.MeshStandardMaterial({color: '#f59e0b', roughness: 0.34, metalness: 0.22});
  const crown2 = makeBevelGear(0.077, 0.042, 0.014, 36, matCrown, '-x', 0.021); crown2.position.x = xCrown;
  const crownBack = latY([[0.021, 0], [0.077, 0], [0.077, 0.006], [0.021, 0.006], [0.021, 0]], 36, 0, Math.PI * 2, MAT.anod('#d97706'));
  crownBack.geometry.rotateZ(-Math.PI / 2); crownBack.position.x = xCrown + 0.006;

  const pTopGrp = new THREE.Group(); pTopGrp.position.set(xDiff, 0.025, 0);
  const pTop = makeBevelGear(0.023, 0.012, 0.011, 11, matPinMid, '-y', 0.005);
  const pinTop = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0072, 0.024, 16), matPinLight); pinTop.position.y = 0.014;
  pTopGrp.add(pTop, pinTop);

  const pBotGrp = new THREE.Group(); pBotGrp.position.set(xDiff, -0.025, 0);
  const pBot = makeBevelGear(0.023, 0.012, 0.011, 11, matPinMid, '+y', 0.005);
  const pinBot = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0072, 0.024, 16), matPinLight); pinBot.position.y = -0.014;
  pBotGrp.add(pBot, pinBot);

  carrierGrp.add(crown2, crownBack, pTopGrp, pBotGrp);
  markKeepXray(crown2); markKeepXray(pTopGrp); markKeepXray(pBotGrp);
  tagCut(crown2, 'crown_wheel_2', null, true); tagCut(crownBack, 'crown_wheel_2', null, true);
  tagCut(pTopGrp, 'planet_spider_3', null, true); tagCut(pBotGrp, 'planet_spider_3', null, true);

  // 3. Hai Bánh răng lớn (Large gear 16 răng — XANH THÉP) + Bán trục + 2 BÁNH XE CHỦ ĐỘNG LỚN Ø228 mm TIẾP ĐẤT KHÍT 0,0 MM!
  const matLargeG = new THREE.MeshStandardMaterial({color: '#60a5fa', roughness: 0.34, metalness: 0.22});
  const matShaft = MAT.anod('#93c5fd');
  const makeHalfShaftWithWheel = (sideSign) => {
    const hGrp = new THREE.Group(); hGrp.position.set(0, yc, 0);
    const gx = xDiff + sideSign * 0.025, wx = sideSign * xWheel;
    const largeG = makeBevelGear(0.029, 0.016, 0.014, 16, matLargeG, sideSign < 0 ? '+x' : '-x', 0.008);
    largeG.position.x = gx;
    const hub = cylX(0.0175, 0.0175, 0.008, 22, matLargeG); hub.position.x = gx + sideSign * 0.009;
    const innerX = gx + sideSign * 0.010, shLen = Math.abs(wx - innerX);
    const shaft = cylX(0.0115, 0.0115, shLen, 22, matShaft); shaft.position.x = (wx + innerX) * 0.5;
    const keyStripe = new THREE.Mesh(rbox(shLen * 0.66, 0.0030, 0.0030, 0.0008), MAT.anod('#2563eb'));
    keyStripe.position.set((wx + innerX) * 0.5, 0.0116, 0);
    const wheel = makeWheelAssy(rTire, 0.062, 'x', -sideSign); wheel.position.x = wx;
    hGrp.add(largeG, hub, shaft, keyStripe, wheel); markKeepXray(hGrp); tagCut(hGrp, 'half_shafts_58'); return hGrp;
  };
  const leftGrp = makeHalfShaftWithWheel(-1), rightGrp = makeHalfShaftWithWheel(1);
  const lockCollar = cylX(0.020, 0.020, 0.018, 18, MAT.plastic('#22c55e')); lockCollar.position.set(0.098, yc, 0);
  tagCut(lockCollar, 'half_shafts_58', null, true);

  // 4. Sáu Mũi tên cong 3D chỉ chiều quay ĐÚNG VỊ TRÍ & MÀU SẮC HÌNH MẪU
  const matGoldArr = new THREE.MeshStandardMaterial({color: '#eab308', roughness: 0.28, metalness: 0.12});
  const crvPts = [0.95, 0.68, 0.40, 0.12].map((a) => [-0.094, yc + Math.sin(a) * 0.090, Math.cos(a) * 0.090]);
  const arrCrownTube = makePipe(crvPts, 0.0032, matGoldArr, 20).mesh;
  const arrCrownHead = new THREE.Mesh(new THREE.ConeGeometry(0.0082, 0.018, 14), matGoldArr);
  arrCrownHead.position.set(-0.094, yc + 0.004, 0.090); arrCrownHead.rotation.x = Math.PI * 0.94;
  const arrCrown = new THREE.Group(); arrCrown.add(arrCrownTube, arrCrownHead); markKeepXray(arrCrown);

  const arrHalfL = makeCurvedArrow(0.022, 0.0022, Math.PI * 1.25, '#3b82f6', 'x', false); arrHalfL.position.set(-0.160, yc, 0);
  const arrHalfR = makeCurvedArrow(0.022, 0.0022, Math.PI * 1.32, '#3b82f6', 'x', false); arrHalfR.position.set(0.160, yc, 0);
  const arrSmallT = makeCurvedArrow(0.014, 0.0019, Math.PI * 1.38, '#16a34a', 'y', false); arrSmallT.position.set(xDiff, 0.053, 0);
  const arrSmallB = makeCurvedArrow(0.014, 0.0019, Math.PI * 1.38, '#16a34a', 'y', true); arrSmallB.position.set(xDiff, -0.053, 0);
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
    lockCollar.position.x = df.lock ? 0.082 : 0.106;
    lockCollar.material.color.set(df.lock ? '#22c55e' : '#64748b');
    icePatch.visible = df.mode === 'slip';
  }
  return {group: g, update};
}
