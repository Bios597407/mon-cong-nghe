// Trạm 4 (3D Cutaway CAD chuẩn kỹ thuật): Các-đăng 2 khớp chữ thập (0% lỗi Euler, 0 khe hở) + Khớp trượt then hoa (7) + Cầu sau nhíp lá cong.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, makeCutCylChamber, makeHelix, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeCardanState, computeDiffState} from './kinematics_sim.js';
import {Y0, cylX, cylZ, flangeX, makeGearX, makeWheelAssy, makeUJointFork, makeSpiderCross, makePipe, makeFlowStream} from './cad_drv.js';

export function buildCardanStation() {
  const g = new THREE.Group(), x1 = -0.180, x2 = 0.175, y1 = Y0 + 0.188;

  // 1. Cụm cố định bên trái: Đuôi hộp số + Mặt bích (1) + Nạng & Chữ thập đầu (2) tại tâm P1(x1, y1, 0)
  const benchL = new THREE.Mesh(rbox(0.17, 0.016, 0.20, 0.004), MAT.dark()); benchL.position.set(-0.275, Y0 + 0.008, 0);
  const gbTail = makeCutHousing(0.105, 0.115, 0.115, 0.005, MAT.anod('#475569'), {top: true}); gbTail.position.set(-0.275, y1 - 0.018, 0);
  const frameL = new THREE.Mesh(rbox(0.095, y1 - Y0 - 0.075, 0.105, 0.004), MAT.anod('#334155')); frameL.position.set(-0.275, Y0 + 0.064, 0);
  const tailGear = makeGearX(0.026, 0.016, 16, MAT.gold(), 0.009); tailGear.position.set(-0.275, y1, 0);
  const outStub = cylX(0.012, 0.012, 0.092, 16, MAT.steel()); outStub.position.set(-0.238, y1, 0);
  const flg1 = flangeX(0.025, 0.008, 6, MAT.steel()); flg1.position.set(-0.202, y1, 0);
  const u1In = makeUJointFork(0.018, 0, false, MAT.anod('#475569')); u1In.position.set(x1 - 0.004, y1, 0);
  const u1Cross = makeSpiderCross(0.018); u1Cross.position.set(x1, y1, 0);
  tagCut(flg1, 'cardan_cross_2'); tagCut(u1In, 'cardan_cross_2'); tagCut(u1Cross, 'cardan_cross_2');
  g.add(benchL, gbTail, frameL, tailGear, outStub, flg1, u1In, u1Cross);

  // 2. Nhóm Trục Các-đăng neo từ P1 -> P2: Nạng ra (u1Out), Ống trượt cắt dọc (7), Trục then hoa, Ống nối & Nạng vào (u2In)
  const shaftPivot = new THREE.Group(); shaftPivot.position.set(x1, y1, 0);
  const shaftSpin = new THREE.Group(); shaftPivot.add(shaftSpin);
  const u1Out = makeUJointFork(0.018, Math.PI / 2, true, MAT.anod('#475569')); u1Out.position.x = 0.004;
  const outerSleeve = makeCutCylChamber(0.021, 0.0155, 0.175, MAT.anod('#0369a1'), Math.PI * 0.26, Math.PI * 1.46);
  outerSleeve.rotation.z = -Math.PI / 2; outerSleeve.position.x = 0.104;
  const splineCore = makeGearX(0.014, 0.165, 10, MAT.gold(), 0.004); splineCore.position.x = 0.145;
  const innerTube = cylX(0.0125, 0.0125, 1.0, 16, MAT.steel());
  const u2In = makeUJointFork(0.018, 0, false, MAT.anod('#475569')); u2In.position.x = 0.36;
  shaftSpin.add(u1Out, outerSleeve, splineCore, innerTube, u2In);
  tagCut(splineCore, 'slip_spline_7', 'cardan', true); tagCut(outerSleeve, 'slip_spline_7'); tagCut(u1Out, 'cardan_cross_2'); tagCut(u2In, 'cardan_cross_2');

  // 3. Cụm Cầu sau bên phải: Khớp cuối (5–6), Mặt bích cầu sau, Bầu vi sai cắt nửa, Nhíp lá cong & Lò xo giảm chấn
  const benchR = new THREE.Mesh(rbox(0.24, 0.016, 0.28, 0.004), MAT.dark()); benchR.position.set(0.235, Y0 + 0.008, 0); g.add(benchR);
  const sprL = makeHelix(0.013, 0.0024, 5, 0.072, MAT.gold()); sprL.position.set(0.245, Y0 + 0.016, -0.075);
  const sprR = makeHelix(0.013, 0.0024, 5, 0.072, MAT.gold()); sprR.position.set(0.245, Y0 + 0.016, 0.075);
  const leaf = makePipe([[-0.075, 0.008, 0], [0, -0.006, 0], [0.075, 0.008, 0]], 0.0055, MAT.anod('#475569'), 16).mesh;
  const rearGrp = new THREE.Group(); rearGrp.position.set(x2, Y0 + 0.125, 0);
  const u2Cross = makeSpiderCross(0.018);
  const u2Out = makeUJointFork(0.018, Math.PI / 2, true, MAT.anod('#475569')); u2Out.position.x = 0.005;
  const flg6 = flangeX(0.024, 0.008, 6, MAT.steel()); flg6.position.x = 0.020;
  const pinNose = cylX(0.013, 0.015, 0.036, 16, MAT.anod('#334155')); pinNose.position.x = 0.036;
  const diffBowl = makeCutCylChamber(0.042, 0.034, 0.068, MAT.anod('#334155'), Math.PI * 0.28, Math.PI * 1.44);
  diffBowl.rotation.z = Math.PI / 2; diffBowl.position.x = 0.070;
  const crownMini = makeGearX(0.030, 0.012, 20, MAT.anod('#1d4ed8'), 0.008); crownMini.position.x = 0.064;
  const axleTube = cylZ(0.011, 0.011, 0.24, 16, MAT.anod('#334155')); axleTube.position.x = 0.070;
  const whL = makeWheelAssy(0.048, 0.026, 'z', 1); whL.position.set(0.070, 0, -0.120);
  const whR = makeWheelAssy(0.048, 0.026, 'z', -1); whR.position.set(0.070, 0, 0.120);
  rearGrp.add(u2Cross, u2Out, flg6, pinNose, diffBowl, crownMini, axleTube, whL, whR);
  markKeepXray(rearGrp); tagCut(rearGrp, 'cardan_cross_2');

  const pFlow = makePipe([[x1 - 0.05, y1 + 0.018, 0.028], [0, y1 - 0.025, 0.028], [x2 + 0.04, Y0 + 0.135, 0.028]], 0.003, MAT.glass('#f97316'), 20);
  const fCardan = makeFlowStream(pFlow.curve, 12, 0.0044, '#f97316');
  g.add(shaftPivot, sprL, sprR, leaf, rearGrp, fCardan.mesh);

  let aIn = 0;
  function update(S, T, dt = 0.016) {
    const cd = computeCardanState(S, T * 5), df = computeDiffState(S), sp = S.speed || 0.5, bRad = (cd.betaDeg * Math.PI) / 180;
    const dx = x2 - x1, y2 = Math.max(Y0 + 0.088, y1 - dx * Math.sin(bRad) * 0.65);
    rearGrp.position.y = y2;
    const dy = y2 - y1, dist = Math.hypot(dx, dy);
    shaftPivot.rotation.z = Math.atan2(dy, dx);
    u2In.position.x = dist - 0.004;
    const tubeLen = Math.max(0.06, dist - 0.145);
    // innerTube là cylX (trục X trên geometry) -> kéo dài bằng scale.x!
    innerTube.scale.x = tubeLen; innerTube.position.x = 0.140 + tubeLen * 0.5;
    splineCore.position.x = 0.130 + (dist - dx) * 0.45;
    const sprH = Math.max(0.45, (y2 - Y0 - 0.022) / 0.072);
    sprL.scale.y = sprH; sprR.scale.y = sprH; leaf.position.set(x2 + 0.070, y2 - 0.016, 0);

    const wIn = (df.propRpm / 130) * sp;
    if (S.auto) aIn += wIn * dt;
    const midFluct = Math.sin(aIn * 2) * (bRad * 0.22);
    const outWobble = cd.badPhase ? Math.sin(aIn * 2) * (bRad * 0.48) : 0;
    tailGear.rotation.x = aIn; outStub.rotation.x = aIn; flg1.rotation.x = aIn; u1In.rotation.x = aIn; u1Cross.rotation.x = aIn;
    shaftSpin.rotation.x = aIn + midFluct;
    u2Cross.rotation.x = aIn + outWobble; u2Out.rotation.x = aIn + outWobble + (cd.badPhase ? Math.PI / 2 : 0);
    flg6.rotation.x = aIn + outWobble; crownMini.rotation.x = (aIn + outWobble) * 0.45;
    // Xe tiến về -X (đầu xe bên trái) -> bánh xe lăn thuận quanh +Z!
    whL.rotation.z = (aIn + outWobble) * 0.45; whR.rotation.z = (aIn + outWobble) * 0.45;
    fCardan.update((T * 0.78 * sp) % 1, Math.abs(df.propRpm) > 20, cd.badPhase ? '#ef4444' : '#f97316', 1);
  }
  return {group: g, update};
}