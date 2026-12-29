// Trạm 4 (3D Cutaway CAD chuẩn kỹ thuật): Đuôi hộp số 2 cặp BR, Rãnh then hoa (7) lộ dài chuẩn H24.9a, Bệ đường dưới lốp & Lò xo treo PHÍA TRÊN cầu sau nối khung xe!
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, makeCutCylChamber, makeHelix, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {rangX, rangCon, theoRang, theoTru} from '../kit/banh_rang.js';
import {computeCardanState, computeCardanAngles, computeDiffState} from './kinematics_sim.js';
import {Y0, cylX, cylZ, flangeX, makeGearX, makeWheelAssy, makeUJointFork, makeSpiderCross, makePipe, makeFlowStream} from './cad_drv.js';

export function buildCardanStation() {
  const g = new THREE.Group(), x1 = -0.180, x2 = 0.175, y1 = Y0 + 0.240; // đủ cao để trục chúc xuống đúng góc β ghi trên bảng, tối đa 25°
  const DX = x2 - x1, LONG = 0.2055, DAU = 0.140, KH = 0.115; // ống ngoài dài tới LONG; đầu trục then hoa ở DAU khi β = 0

  // 1. Cụm cố định bên trái: Đuôi hộp số (có đủ 2 trục + cặp bánh răng ăn khớp) + Mặt bích (1) + Khớp chữ thập đầu (2)
  const benchL = new THREE.Mesh(rbox(0.18, 0.016, 0.20, 0.004), MAT.dark()); benchL.position.set(-0.275, Y0 + 0.008, 0);
  const gbTail = makeCutHousing(0.112, 0.128, 0.118, 0.005, MAT.anod('#475569'), {top: true}); gbTail.position.set(-0.275, y1 - 0.022, 0);
  const frameL = new THREE.Mesh(rbox(0.095, y1 - Y0 - 0.086, 0.105, 0.004), MAT.anod('#334155')); frameL.position.set(-0.275, Y0 + 0.058, 0);
  const mD = (2 * 0.057) / 36, tailGear = rangX(16, mD, 0.015, MAT.gold(), 0.008); tailGear.position.set(-0.275, y1, 0);
  const layGear = rangX(20, mD, 0.015, MAT.steel(), 0.008); layGear.position.set(-0.275, y1 - 0.057, 0);
  const layStub = cylX(0.009, 0.009, 0.088, 12, MAT.steel()); layStub.position.set(-0.275, y1 - 0.057, 0);
  const outStub = cylX(0.012, 0.012, 0.092, 16, MAT.steel()); outStub.position.set(-0.238, y1, 0);
  const outSeal = flangeX(0.020, 0.008, 4, MAT.anod('#94a3b8')); outSeal.position.set(-0.218, y1, 0);
  const flg1 = flangeX(0.025, 0.008, 6, MAT.steel()); flg1.position.set(-0.202, y1, 0);
  const u1In = makeUJointFork(0.018, 0, false, MAT.anod('#475569')); u1In.position.set(x1, y1, 0);
  const u1Cross = makeSpiderCross(0.018); u1Cross.position.set(x1, y1, 0);
  tagCut(flg1, 'cardan_cross_2'); tagCut(u1In, 'cardan_cross_2'); tagCut(u1Cross, 'cardan_cross_2');
  g.add(benchL, gbTail, frameL, tailGear, layGear, layStub, outStub, outSeal, flg1, u1In, u1Cross);

  // 2. Nhóm Trục Các-đăng (P1 -> P2): Ống ngoài xanh + Rãnh then hoa vàng (7) trượt lộ rõ + Trục trong + 2 Nạng chữ U khít 0 mm
  const shaftPivot = new THREE.Group(); shaftPivot.position.set(x1, y1, 0);
  const shaftSpin = new THREE.Group(); shaftPivot.add(shaftSpin);
  const u1Out = makeUJointFork(0.018, Math.PI / 2, true, MAT.anod('#475569')); 
  const outerSleeve = cylX(0.021, 0.021, LONG - 0.014, 20, MAT.anod('#0369a1')); outerSleeve.position.x = (LONG + 0.014) / 2;
  const sleeveCollar = cylX(0.024, 0.024, 0.016, 20, MAT.anod('#1e3a8a')); sleeveCollar.position.x = LONG - 0.008;
  const splineCore = makeGearX(0.0155, KH, 12, MAT.gold(), 0.004);
  const innerTube = cylX(0.0125, 0.0125, DX - 0.014 - DAU - KH, 16, MAT.steel()); // dài cố định: trục trong trượt cả khúc, không co giãn
  // Khi cùng pha (badPhase=false): nạng u2In CÙNG MẶT PHẲNG với u1Out (phase=π/2); khi lệch pha: xoay u2In +90° trên trục nối!
  const u2In = makeUJointFork(0.018, Math.PI / 2, false, MAT.anod('#475569')); u2In.position.x = DX;
  shaftSpin.add(u1Out, outerSleeve, sleeveCollar, splineCore, innerTube, u2In);
  tagCut(splineCore, 'slip_spline_7', 'cardan', true); for (const o of [outerSleeve, sleeveCollar, innerTube]) tagCut(o, 'slip_spline_7', 'cardan'); // nắm chỗ nào trên trục cũng kéo được tagCut(u1Out, 'cardan_cross_2'); tagCut(u2In, 'cardan_cross_2');

  // 3. Cụm Cầu sau & Hệ thống treo ĐÚNG KHOA HỌC: Bệ đường đẩy đáy 2 lốp bên dưới + Khung xe cố định & 2 Lò xo treo PHÍA TRÊN ống cầu!
  const benchR = new THREE.Mesh(rbox(0.24, 0.016, 0.30, 0.004), MAT.dark()); benchR.position.set(0.245, Y0 + 0.008, 0);
  const roadPlate = new THREE.Mesh(rbox(0.15, 0.014, 0.28, 0.003), MAT.anod('#475569')); roadPlate.position.set(0.245, Y0 + 0.025, 0);
  const kich = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 18), MAT.steel()); kich.position.set(0.245, Y0 + 0.02, 0); // kích thuỷ lực đỡ bệ đường
  // Khung sát-xi 2 dầm dọc phía trên giữ đầu trên 2 lò xo treo
  const yFrame = Y0 + 0.300, railMat = MAT.anod('#334155');
  const postArchL = new THREE.Mesh(rbox(0.016, yFrame - Y0, 0.016, 0.003), railMat); postArchL.position.set(0.338, Y0 + (yFrame - Y0) / 2, -0.068);
  const postArchR = postArchL.clone(); postArchR.position.z = 0.068;
  const railChL = new THREE.Mesh(rbox(0.195, 0.016, 0.020, 0.003), railMat); railChL.position.set(0.250, yFrame, -0.068);
  const railChR = railChL.clone(); railChR.position.z = 0.068;
  const crossCh = new THREE.Mesh(rbox(0.022, 0.014, 0.156, 0.003), MAT.dark()); crossCh.position.set(0.245, yFrame, 0);
  const sprL = makeHelix(0.013, 0.0024, 5, 0.10, MAT.gold()); sprL.position.set(0.245, Y0 + 0.140, -0.068);
  const sprR = makeHelix(0.013, 0.0024, 5, 0.10, MAT.gold()); sprR.position.set(0.245, Y0 + 0.140, 0.068);
  g.add(benchR, roadPlate, kich, postArchL, postArchR, railChL, railChR, crossCh, sprL, sprR);

  const rearGrp = new THREE.Group(); rearGrp.position.set(x2, Y0 + 0.125, 0);
  const u2Cross = makeSpiderCross(0.018);
  const u2Out = makeUJointFork(0.018, 0, true, MAT.anod('#475569')); 
  const flg6 = flangeX(0.024, 0.008, 6, MAT.steel()); flg6.position.x = 0.020;
  const pinNose = cylX(0.013, 0.015, 0.016, 16, MAT.anod('#334155')); pinNose.position.x = 0.029;
  const diffBowl = makeCutCylChamber(0.042, 0.034, 0.068, MAT.anod('#334155'), Math.PI * 0.28, Math.PI * 1.44);
  diffBowl.rotation.z = Math.PI / 2; diffBowl.position.x = 0.070;
  // Truyền lực chính 10–41: bánh chủ động theo trục X, vành chậu quay quanh trục bánh xe (trục Z)
  const mC = 0.060 / 41, pinMini = rangCon({z: 10, zDoi: 41, m: mC, b: 0.011, truc: [-1, 0, 0], goc: [0, 1, 0], lo: 0.002, lung: 0.008, mat: MAT.gold()}); pinMini.position.x = 0.070;
  const crownMini = rangCon({z: 41, zDoi: 10, m: mC, b: 0.011, truc: [0, 0, 1], goc: [0, 1, 0], lo: 0.0112, lung: 0.005, mat: MAT.anod('#1d4ed8')}); crownMini.position.x = 0.070;
  const axleTube = cylZ(0.011, 0.011, 0.24, 16, MAT.anod('#334155')); axleTube.position.x = 0.070;
  const perchL = new THREE.Mesh(rbox(0.032, 0.008, 0.032, 0.002), MAT.alu()); perchL.position.set(0.070, 0.014, -0.068);
  const perchR = perchL.clone(); perchR.position.z = 0.068;
  const whL = makeWheelAssy(0.048, 0.030, 'z', 1); whL.position.set(0.070, 0, -0.118);
  const whR = makeWheelAssy(0.048, 0.030, 'z', -1); whR.position.set(0.070, 0, 0.118);
  rearGrp.add(u2Cross, u2Out, flg6, pinNose, diffBowl, pinMini, crownMini, axleTube, perchL, perchR, whL, whR);
  markKeepXray(rearGrp); tagCut(rearGrp, 'cardan_cross_2');

  const pFlow = makePipe([[0.02, 0.018, 0.022], [0.18, 0.018, 0.022], [0.35, 0.018, 0.022]], 0.003, MAT.glass('#f97316'), 18);
  const fCardan = makeFlowStream(pFlow.curve, 12, 0.0044, '#f97316');
  shaftPivot.add(fCardan.mesh);
  g.add(shaftPivot, rearGrp);
  g.userData = {u1In, u1Out, u1Cross, u2In, u2Out, u2Cross, shaftPivot, shaftSpin, splineCore, innerTube, outerSleeve, rearGrp, sprL, tailGear, layGear, pinMini, crownMini, whL, DX, LONG, KH, goc: {}};
  const _m = new THREE.Matrix4(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), dirY = (o, pha) => _y.set(0, Math.cos(pha), Math.sin(pha)).clone().transformDirection(o.matrixWorld);
  // Chữ thập: một trục nằm theo tai nạng này, trục kia theo tai nạng kia; hai trục luôn vuông góc nhau
  const datChuThap = (c, a, b) => { _x.crossVectors(a, b).normalize(); _z.crossVectors(_x, a); c.quaternion.setFromRotationMatrix(_m.makeBasis(_x, a, _z)); };

  let aIn = 0;
  function update(S, T, dt = 0.016) {
    const cd = computeCardanState(S, T * 5), df = computeDiffState(S), sp = S.speed || 0.5, bRad = (cd.betaDeg * Math.PI) / 180;
    const y2 = y1 - DX * Math.tan(bRad), dist = DX / Math.cos(bRad), keo = dist - DX; // cầu sau hạ thẳng xuống nên hai khớp xa nhau hơn, khớp then hoa bù đúng phần này
    rearGrp.position.y = y2;
    roadPlate.position.y = y2 - 0.055; const hK = Math.max(0.002, y2 - 0.062 - (Y0 + 0.016)); kich.scale.y = hK; kich.position.y = Y0 + 0.016 + hK / 2;
    const sprTopY = yFrame - 0.008, sprBotY = y2 + 0.016, sprLen = Math.max(0.030, sprTopY - sprBotY);
    sprL.position.y = sprBotY; sprL.scale.y = sprLen / 0.10;
    sprR.position.y = sprBotY; sprR.scale.y = sprLen / 0.10;

    shaftPivot.rotation.z = -bRad; u2In.position.x = dist;
    fCardan.mesh.scale.x = dist / 0.355;
    splineCore.position.x = DAU + keo + KH / 2; innerTube.position.x = (DAU + KH + DX - 0.014) / 2 + keo;

    const wIn = (df.propRpm / 130) * sp;
    if (S.auto) aIn += wIn * dt;
    // Khớp chữ thập: đúng pha thì trục ra quay đều như trục vào; lệch pha 90° thì độ giật nhân đôi.
    const {mid, out} = computeCardanAngles(aIn, bRad, cd.badPhase), phaseMis = cd.badPhase ? Math.PI / 2 : 0, H = Math.PI / 2;
    const gLay = theoTru(aIn, 16, 20, Math.PI), gVanh = theoRang(out + phaseMis, 10, 1, H, 41, 1, H);
    tailGear.rotation.x = aIn; layGear.rotation.x = gLay; layStub.rotation.x = gLay;
    outStub.rotation.x = aIn; flg1.rotation.x = aIn; u1In.rotation.x = aIn;
    shaftSpin.rotation.x = mid; u2In.rotation.x = phaseMis;
    u2Out.rotation.x = out + phaseMis; flg6.rotation.x = out + phaseMis; pinMini.rotation.x = out + phaseMis;
    crownMini.rotation.z = gVanh; whL.rotation.z = gVanh; whR.rotation.z = gVanh;
    g.updateMatrixWorld(true); datChuThap(u1Cross, dirY(u1In, 0), dirY(u1Out, H)); datChuThap(u2Cross, dirY(u2Out, 0), dirY(u2In, H));
    Object.assign(g.userData.goc, {aIn, mid, out: out + phaseMis, gLay, gVanh, bRad, dist});
    fCardan.update((T * 0.78 * sp) % 1, Math.abs(df.propRpm) > 20, cd.badPhase ? '#ef4444' : '#f97316', 1);
  }
  return {group: g, update};
}