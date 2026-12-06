// Trạm 5: Bộ Vi sai Bánh răng Côn Mở & Cầu Chủ động 2 Bánh xe Lớn Chạm Mặt Đường — Chuẩn 100% ảnh mẫu & SGK:
// Vành chậu (Crown wheel) lưng phẳng bên TRÁI (-X), 36 răng côn hướng sang PHẢI (+X) đồng đỉnh nón với Quả dứa (Pinion) ăn khớp phía trước-phải; Trục các-đăng chỉa trái-dưới; 2 bánh xe Ø228mm chạm đất!
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, merge} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeDiffState} from './kinematics_sim.js';
import {Y0, cylX, cylZ, makeBevelGear, makeWheelAssy, makePipe} from './cad_drv.js';

function makeCrownRingPosX(rOut, rIn, xBack, xOut, xIn, teeth, mat) {
  const V2 = THREE.Vector2, dx = xOut - xIn, dr = rOut - rIn, L = Math.hypot(dx, dr), nx = dr / L, nr = -dx / L;
  const body = new THREE.LatheGeometry([
    new V2(0.017, xBack), new V2(rOut, xBack), new V2(rOut, xOut),
    new V2(rIn, xIn), new V2(rIn * 0.96, xBack + 0.008), new V2(0.017, xBack + 0.008), new V2(0.017, xBack),
  ], 44).toNonIndexed();
  body.deleteAttribute('uv'); body.rotateZ(-Math.PI / 2);
  const kTap = rIn / rOut, hO = 0.0072, hI = hO * kTap, sk = 0.0014;
  const wOB = ((Math.PI * 2 * rOut) / teeth) * 0.31, wOT = wOB * 0.44, wIB = wOB * kTap, wIT = wOT * kTap;
  const P = [
    [xOut - nx * sk, -wOB, rOut - nr * sk], [xOut - nx * sk, wOB, rOut - nr * sk], [xOut + nx * hO, wOT, rOut + nr * hO], [xOut + nx * hO, -wOT, rOut + nr * hO],
    [xIn - nx * sk, -wIB, rIn - nr * sk], [xIn - nx * sk, wIB, rIn - nr * sk], [xIn + nx * hI, wIT, rIn + nr * hI], [xIn + nx * hI, -wIT, rIn + nr * hI],
  ];
  const idx = [0, 3, 2, 0, 2, 1, 4, 5, 6, 4, 6, 7, 3, 6, 2, 3, 7, 6, 0, 4, 7, 0, 7, 3, 1, 2, 6, 1, 6, 5, 0, 1, 5, 0, 5, 4];
  const pos = new Float32Array(idx.length * 3);
  idx.forEach((vi, k) => { pos[k * 3] = P[vi][0]; pos[k * 3 + 1] = P[vi][1]; pos[k * 3 + 2] = P[vi][2]; });
  const oneT = new THREE.BufferGeometry(); oneT.setAttribute('position', new THREE.BufferAttribute(pos, 3)); oneT.computeVertexNormals();
  const parts = [body];
  for (let i = 0; i < teeth; i++) { const tg = oneT.clone(); tg.rotateX((i / teeth) * Math.PI * 2); parts.push(tg); }
  const m = new THREE.Mesh(merge(parts), mat); m.castShadow = true; m.receiveShadow = true; m.userData.keepXray = true; return m;
}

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
  cone.rotation.z = endA + (flipHead ? Math.PI : 0);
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
  const g = new THREE.Group(), roadH = 0.044, yRoad = Y0 + roadH, rTire = 0.114, yc = yRoad + rTire;
  const xDiff = 0.022, xPin = -0.020, xWheelL = -0.310, xWheelR = 0.340;
  const roadBase = new THREE.Mesh(rbox(0.84, roadH - 0.006, 0.38, 0.004), MAT.anod('#334155')); roadBase.position.set(0.015, Y0 + (roadH - 0.006) * 0.5, 0);
  const roadTop = new THREE.Mesh(rbox(0.86, 0.008, 0.40, 0.003), MAT.dark()); roadTop.position.set(0.015, yRoad - 0.004, 0);
  const laneL = new THREE.Mesh(rbox(0.010, 0.0015, 0.34, 0.0005), MAT.alu()); laneL.position.set(-0.380, yRoad + 0.0008, 0);
  const laneR = laneL.clone(); laneR.position.x = 0.410;
  const icePatch = new THREE.Mesh(rbox(0.135, 0.003, 0.22, 0.001), MAT.glass('#38bdf8')); icePatch.position.set(xWheelR, yRoad + 0.0015, 0); icePatch.visible = false;
  const pinPost = new THREE.Mesh(rbox(0.016, yc - 0.016 - yRoad, 0.018, 0.003), MAT.anod('#334155')); pinPost.position.set(xPin, yRoad + (yc - 0.016 - yRoad) * 0.5, 0.165);
  const pinCradle = new THREE.Mesh(rbox(0.024, 0.008, 0.022, 0.002), MAT.anod('#475569')); pinCradle.position.set(xPin, yc - 0.015, 0.165);
  g.add(roadBase, roadTop, laneL, laneR, icePatch, pinPost, pinCradle);
  for (const sx of [-0.195, 0.225]) {
    const post = new THREE.Mesh(rbox(0.018, yc - yRoad, 0.026, 0.003), MAT.anod('#334155')); post.position.set(sx, yRoad + (yc - yRoad) * 0.5, 0);
    const brg = cylX(0.0175, 0.0175, 0.022, 20, MAT.anod('#475569')); brg.position.set(sx, yc, 0);
    g.add(post, brg);
  }
  // 1. Cụm BR Chủ động (Pinion 12 răng ăn khớp vào MẶT PHẢI +X của Vành chậu) + U-joint + Trục các-đăng hướng Trái-Dưới!
  const matPinDark = MAT.anod('#15803d'), matPinMid = MAT.anod('#16a34a'), matPinLight = MAT.anod('#4ade80');
  const pinionMount = new THREE.Group(); pinionMount.position.set(xPin, yc - 0.006, 0);
  const pinionGrp = new THREE.Group(); pinionMount.add(pinionGrp);
  const pinion1 = makeBevelGear(0.025, 0.015, 0.032, 12, matPinMid, '-z', 0.006, true); pinion1.position.z = 0.064; pinion1.rotation.z = Math.PI / 12;
  const pinNeck = cylZ(0.0110, 0.0110, 0.038, 18, matPinLight); pinNeck.position.z = 0.096;
  const uForkIn = makeUJointForkZ(0.023, 0, true, matPinDark); uForkIn.position.z = 0.125;
  const crossY = new THREE.Mesh(new THREE.CylinderGeometry(0.0046, 0.0046, 0.028, 14), matPinLight); crossY.position.z = 0.127;
  const crossX = cylX(0.0046, 0.0046, 0.028, 14, matPinLight); crossX.position.z = 0.127;
  pinionGrp.add(pinion1, pinNeck, uForkIn, crossY, crossX);
  const propAngleGrp = new THREE.Group(); propAngleGrp.position.set(0, 0, 0.127);
  const propSpinGrp = new THREE.Group(); propAngleGrp.add(propSpinGrp);
  const uForkOut = makeUJointForkZ(0.023, Math.PI / 2, false, matPinMid); uForkOut.position.z = 0.003;
  const propShaft = cylZ(0.0138, 0.0138, 0.056, 20, matPinLight); propShaft.position.z = 0.045;
  const propCutEnd = cylZ(0.0108, 0.0108, 0.004, 18, MAT.anod('#14532d')); propCutEnd.position.z = 0.073;
  propSpinGrp.add(uForkOut, propShaft, propCutEnd);
  const arrProp = makeCurvedArrow(0.023, 0.0023, Math.PI * 0.52, '#16a34a', 'z', false);
  arrProp.position.set(0, 0, 0.075); arrProp.rotation.z = Math.PI * 0.78;
  propAngleGrp.add(arrProp); pinionMount.add(propAngleGrp);
  tagCut(pinionGrp, 'final_pinion_1', null, true); tagCut(propSpinGrp, 'final_pinion_1', null, true);
  // 2. Vỏ bộ vi sai đỏ cam cắt bổ 180° + Vành chậu 36 răng mặt răng HƯỚNG PHẢI (+X) + 2 BR hành tinh
  const cageProf = [[-0.044, 0.036], [-0.044, 0.056], [-0.034, 0.056], [-0.034, 0.048], [0.056, 0.048], [0.098, 0.020], [0.112, 0.020], [0.112, 0.013], [0.092, 0.013], [0.054, 0.039], [-0.034, 0.039], [-0.034, 0.036]];
  const matCageCut = new THREE.MeshStandardMaterial({color: '#ea580c', roughness: 0.30, metalness: 0.08, side: THREE.DoubleSide});
  const cageStaticCut = makeHalfCutCageX(cageProf, 30, MAT.anod('#7f1d1d'), matCageCut);
  cageStaticCut.position.set(0, yc, 0); tagCut(cageStaticCut, 'crown_wheel_2');
  const darkCore = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), new THREE.MeshBasicMaterial({color: '#0f172a'}));
  darkCore.position.set(xDiff, yc, -0.014);
  const carrierGrp = new THREE.Group(); carrierGrp.position.set(0, yc, 0);
  const crown2 = makeCrownRingPosX(0.082, 0.050, -0.052, -0.042, -0.032, 36, new THREE.MeshStandardMaterial({color: '#f59e0b', roughness: 0.32, metalness: 0.22}));
  const pTopGrp = new THREE.Group(); pTopGrp.position.set(xDiff, 0.026, 0);
  const pTop = makeBevelGear(0.023, 0.013, 0.014, 11, matPinMid, '-y', 0.005, true);
  const pinTop = new THREE.Mesh(new THREE.CylinderGeometry(0.0074, 0.0074, 0.028, 16), matPinLight); pinTop.position.y = 0.016;
  pTopGrp.add(pTop, pinTop);
  const pBotGrp = new THREE.Group(); pBotGrp.position.set(xDiff, -0.026, 0);
  const pBot = makeBevelGear(0.023, 0.013, 0.014, 11, matPinMid, '+y', 0.005, true);
  const pinBot = new THREE.Mesh(new THREE.CylinderGeometry(0.0074, 0.0074, 0.028, 16), matPinLight); pinBot.position.y = -0.016;
  pBotGrp.add(pBot, pinBot);
  carrierGrp.add(crown2, pTopGrp, pBotGrp);
  markKeepXray(crown2); markKeepXray(pTopGrp); markKeepXray(pBotGrp);
  tagCut(crown2, 'crown_wheel_2', null, true); tagCut(pTopGrp, 'planet_spider_3', null, true); tagCut(pBotGrp, 'planet_spider_3', null, true);

  // 3. Hai BR bán trục (Large gear 16 răng — lưng trụ tròn phẳng dày + lòng chén khoét sâu) + Bán trục + 2 Bánh xe Ø228 mm chạm đất!
  const matLargeG = new THREE.MeshStandardMaterial({color: '#60a5fa', roughness: 0.32, metalness: 0.22}), matShaft = MAT.anod('#93c5fd');
  const makeHalfShaftWithWheel = (sideSign, wx) => {
    const hGrp = new THREE.Group(); hGrp.position.set(0, yc, 0);
    const gx = xDiff + sideSign * 0.025;
    const largeG = makeBevelGear(0.030, 0.017, 0.017, 16, matLargeG, sideSign < 0 ? '+x' : '-x', 0.0095, true);
    largeG.position.x = gx; largeG.rotation.x = Math.PI / 16;
    const innerX = gx + sideSign * 0.009, shLen = Math.abs(wx - innerX);
    const shaft = cylX(0.0118, 0.0118, shLen, 22, matShaft); shaft.position.x = (wx + innerX) * 0.5;
    const keyStripe = new THREE.Mesh(rbox(shLen * 0.66, 0.0030, 0.0030, 0.0008), MAT.anod('#2563eb'));
    keyStripe.position.set((wx + innerX) * 0.5, 0.0119, 0);
    const wheel = makeWheelAssy(rTire, 0.062, 'x', -sideSign); wheel.position.x = wx;
    hGrp.add(largeG, shaft, keyStripe, wheel); markKeepXray(hGrp); tagCut(hGrp, 'half_shafts_58'); return hGrp;
  };
  const leftGrp = makeHalfShaftWithWheel(-1, xWheelL), rightGrp = makeHalfShaftWithWheel(1, xWheelR);
  const lockCollar = cylX(0.020, 0.020, 0.018, 18, MAT.plastic('#22c55e')); lockCollar.position.set(0.130, yc, 0);
  tagCut(lockCollar, 'half_shafts_58', null, true);

  // 4. Sáu Mũi tên cong 3D chỉ chiều quay ĐỒNG BỘ 100% VẬT LÝ (Mặt trước +Z đi xuống khi xe tiến về +Z!)
  const matGoldArr = new THREE.MeshStandardMaterial({color: '#eab308', roughness: 0.28, metalness: 0.12});
  const crvPts = [1.05, 0.72, 0.38, 0.08].map((a) => [-0.070, yc + Math.sin(a) * 0.092, Math.cos(a) * 0.092]);
  const arrCrownTube = makePipe(crvPts, 0.0034, matGoldArr, 20).mesh;
  const arrCrownHead = new THREE.Mesh(new THREE.ConeGeometry(0.0085, 0.018, 14), matGoldArr);
  arrCrownHead.position.set(-0.070, yc + 0.002, 0.092); arrCrownHead.rotation.x = Math.PI * 0.96;
  const arrCrown = new THREE.Group(); arrCrown.add(arrCrownTube, arrCrownHead); markKeepXray(arrCrown);

  const arrHalfL = makeCurvedArrow(0.023, 0.0022, Math.PI * 1.25, '#3b82f6', 'x', true); arrHalfL.position.set(-0.145, yc, 0); arrHalfL.rotation.x = Math.PI * 0.92;
  const arrHalfR = makeCurvedArrow(0.023, 0.0022, Math.PI * 1.32, '#3b82f6', 'x', true); arrHalfR.position.set(0.180, yc, 0); arrHalfR.rotation.x = Math.PI * 0.92;
  const arrSmallT = makeCurvedArrow(0.014, 0.0019, Math.PI * 1.38, '#16a34a', 'y', false); arrSmallT.position.set(xDiff, 0.056, 0);
  const arrSmallB = makeCurvedArrow(0.014, 0.0019, Math.PI * 1.38, '#16a34a', 'y', true); arrSmallB.position.set(xDiff, -0.056, 0);
  carrierGrp.add(arrSmallT, arrSmallB);
  g.add(cageStaticCut, darkCore, pinionMount, carrierGrp, leftGrp, rightGrp, lockCollar, arrCrown, arrHalfL, arrHalfR);

  let aPin = 0, aCase = 0, aL = 0, aR = 0, aPlan = 0;
  function update(S, T, dt = 0.016) {
    const df = computeDiffState(S), sp = S.speed || 0.5, kdt = S.auto ? dt : 0;
    const wCase = (df.caseRpm / 150) * sp, wL = (df.leftRpm / 150) * sp, wR = (df.rightRpm / 150) * sp;
    aCase += wCase * kdt; aPin += wCase * (36 / 12) * kdt;
    aL += wL * kdt; aR += wR * kdt; aPlan += ((wR - wL) * (16 / 11) * 0.5) * kdt;
    pinionGrp.rotation.z = aPin; propSpinGrp.rotation.z = aPin; carrierGrp.rotation.x = aCase;
    pTopGrp.rotation.y = -aPlan; pBotGrp.rotation.y = aPlan;
    leftGrp.rotation.x = aL; rightGrp.rotation.x = aR;
    const spinning = Math.abs(df.planetSpinRpm) > 1;
    arrSmallT.visible = spinning; arrSmallB.visible = spinning;
    arrHalfL.visible = Math.abs(df.leftRpm) > 1; arrHalfR.visible = Math.abs(df.rightRpm) > 1;
    lockCollar.position.x = df.lock ? 0.112 : 0.136;
    lockCollar.material.color.set(df.lock ? '#22c55e' : '#64748b');
    icePatch.visible = df.mode === 'slip';
  }
  return {group: g, update};
}
