// Trạm 3 CAD 3D (Điều phối): Đúng hướng xe (Cầu trước -Z, Buồng lái & Cầu sau +Z), 2 khớp các-đăng H24.4a, Hình thang Ackermann & Tia vuông góc 90,0° cắt tâm O.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylX, cylZ, makeRoadbed, makeChassisWheel, makeLinkRod, orientLink} from './cad_chs.js';
import {computeSteerState} from './kinematics_sim.js';
import {buildRackHpsGroup} from './st3_rack_hps.js';
import {buildPitman11Group} from './st3_pitman3d.js';

const D2R = Math.PI / 180;

/** Khớp các-đăng chữ thập thực (KNTT H24.4a) đặt tại vị trí gập trục lái. */
function makeUJoint() {
  const g = new THREE.Group();
  const y1 = new THREE.Mesh(rbox(0.011, 0.013, 0.011, 0.002), MAT.anod('#334155'));
  const pin = cylX(0.0032, 0.0032, 0.015, 10, MAT.gold());
  g.add(y1, pin); tagCut(g, 'rack_pinion_67', null, true);
  return g;
}

export function buildSteerStation() {
  const g = new THREE.Group();
  // Tỉ lệ đồng dạng chuẩn 1:7,0 so với xe thật (B=1,48 m, L=2,65 m → kBL=0,55849): B_sim=0,250 m, L_sim=0,4476 m!
  const hRoad = 0.036, yTop = Y0 + hRoad, R = 0.056;
  const kpX = 0.125, B_sim = kpX * 2, L_sim = B_sim / (1.48 / 2.65); // 0.44764 m
  const zFront = -0.205, zRear = zFront + L_sim; // +0.2426 m (cầu trước ở -Z, cầu sau ở +Z!)
  const trapAng = Math.atan2(kpX, L_sim); // 15,6° hội tụ đúng về tâm cầu sau (hình thang lái chuẩn Jeantaud!)
  const armLen = 0.034, RA = 0.022; // bánh đặt lệch ra ngoài trụ đứng RA để đòn bên không chạm lốp

  g.add(makeRoadbed(0.88, 0.56, hRoad, false));
  // Vạch tim đường dọc theo hướng xe chạy (-Z) để đồng nhất trực quan chiều tiến của xe
  for (const lz of [-0.18, -0.04, 0.10, 0.22]) {
    const dash = new THREE.Mesh(rbox(0.010, 0.002, 0.075, 0.0005), MAT.shell('#e2e8f0'));
    dash.position.set(0, yTop + 0.0006, lz); g.add(dash);
  }

  // Cầu sau cố định & 2 bánh sau không dẫn hướng tại z = zRear (đường tâm cầu sau thực sự chứa tâm quay tức thời O!)
  const rearAxle = cylX(0.009, 0.009, B_sim + 0.044, 14, MAT.anod('#475569'));
  rearAxle.position.set(0, yTop + R, zRear);
  const rearLine = cylX(0.0024, 0.0024, 0.84, 8, MAT.satin('#64748b'));
  rearLine.position.set(0, yTop + 0.005, zRear);
  const wRearL = makeChassisWheel(R, 0.030, 'x', '#94a3b8'); wRearL.position.set(-kpX - RA, yTop + R, zRear);
  const wRearR = makeChassisWheel(R, 0.030, 'x', '#94a3b8'); wRearR.position.set(kpX + RA, yTop + R, zRear);
  tagCut(rearAxle, 'ackermann_trap_89', null, true);
  g.add(rearAxle, rearLine, wRearL, wRearR);

  // Cụm 2 bánh dẫn hướng cầu trước đặt trên chốt đứng kingpin (7) tại (±kpX, zFront) — LẮP ĐÚNG TRỤC X!
  const mkFrontKnuckle = (side) => {
    const kn = new THREE.Group(); kn.position.set(side * kpX, yTop + R, zFront);
    const wheel = makeChassisWheel(R, 0.032, 'x', '#cbd5e1'); wheel.position.x = side * RA;
    const ngong = cylX(0.0075, 0.0075, RA, 14, MAT.steel()); ngong.position.x = (side * RA) / 2; kn.add(ngong);
    const kingpin = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.052, 12), MAT.accent());
    // (8) Đòn bên hình thang lái hướng VỀ PHÍA SAU (+Z) và NGHIÊNG HỘI TỤ vào tâm cầu sau góc trapAng (15,6°)!
    const tipLocal = [-side * Math.sin(trapAng) * armLen, -0.004, Math.cos(trapAng) * armLen];
    const arm8 = makeLinkRod(MAT.gold(), 0.0048); orientLink(arm8, [0, -0.004, 0], tipLocal, 0.0042);
    // (6) Đòn quay ngang riêng trên ngỗng trái hướng VÀO TRONG (+X) như CD H25.3b: khi kéo tiến (-Z) → ngỗng trái xoay ngược KĐH (rẽ TRÁI)!
    const arm6Local = [0.034, 0.022, 0];
    let arm6 = null;
    if (side < 0) {
      arm6 = makeLinkRod(MAT.accent(), 0.0045); orientLink(arm6, [0, 0.022, 0], arm6Local, 0.0040);
      kn.add(arm6);
    }
    kn.add(wheel, kingpin, arm8);
    tagCut(kn, 'ackermann_trap_89', null, true);
    kn.userData = {wheel, tipLocal, arm6Local, arm6};
    return kn;
  };
  const knL = mkFrontKnuckle(-1), knR = mkFrontKnuckle(1);

  // (1) Vành tay lái & (2) Trục lái đặt ĐÚNG PHÍA SAU CẦU TRƯỚC (trong buồng lái) + Giá đỡ cột lái + 2 Khớp các-đăng H24.4a
  const colSupport = new THREE.Mesh(rbox(0.022, 0.135, 0.022, 0.003), MAT.anod('#475569'));
  colSupport.position.set(-0.062, yTop + 0.068, zFront + 0.285);
  const steerCol = new THREE.Group(); steerCol.position.set(-0.062, yTop + 0.160, zFront + 0.305); steerCol.rotation.x = -0.52;
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.0058, 12, 32), MAT.dark()); rimRing.position.z = 0.042;
  const spoke1 = new THREE.Mesh(rbox(0.092, 0.008, 0.006, 0.002), MAT.alu()); spoke1.position.z = 0.040;
  const spoke2 = new THREE.Mesh(rbox(0.009, 0.045, 0.006, 0.002), MAT.alu()); spoke2.position.set(0, -0.022, 0.040);
  const hubPad = cylZ(0.014, 0.014, 0.014, 14, MAT.anod('#334155')); hubPad.position.z = 0.042;
  const upperShaft = cylZ(0.0052, 0.0052, 0.072, 12, MAT.steel()); upperShaft.position.z = 0.006;
  const wheelSpin = new THREE.Group(); wheelSpin.add(rimRing, spoke1, spoke2, hubPad, upperShaft);
  steerCol.add(wheelSpin); tagCut(steerCol, 'rack_pinion_67', null, true);
  // 2 Khớp các-đăng & trục trung gian (KNTT H24.4a) nối trục lái vào van phân phối (rack_hps) hoặc hộp lái (pitman_11)
  const uJoint1 = makeUJoint(), uJoint2 = makeUJoint();
  const midShaft = makeLinkRod(MAT.steel(), 0.0046);
  const lowShaft = makeLinkRod(MAT.steel(), 0.0044);
  tagCut(midShaft, 'rack_pinion_67', null, true); tagCut(lowShaft, 'rack_pinion_67', null, true);

  const rackHps = buildRackHpsGroup(yTop, zFront);
  const pitman11 = buildPitman11Group(yTop, zFront, kpX);

  // 2 Tia hình học Ackermann THẬT (tính từ phương vuông góc bánh xe cắt đúng tâm O trên đường cầu sau!) + Quả cầu tâm O
  const rayL = makeLinkRod(MAT.plastic('#16a34a'), 0.0025), rayR = makeLinkRod(MAT.plastic('#16a34a'), 0.0025);
  const rayRearExt = makeLinkRod(MAT.plastic('#16a34a'), 0.0022);
  for (const t of [rayL, rayR, rayRearExt]) t.userData.tia = true; // đường dựng hình, không phải chi tiết cứng
  const centerO = new THREE.Mesh(new THREE.SphereGeometry(0.011, 14, 12), MAT.plastic('#eab308')); centerO.visible = false;

  g.add(knL, knR, colSupport, steerCol, uJoint1, uJoint2, midShaft, lowShaft, rackHps.group, pitman11.group, rayL, rayR, rayRearExt, centerO);
  markKeepXray(g);
  g.userData = {knL, knR, rayL, rayR, centerO, rackHps, pitman11, kpX, L_sim, zFront, zRear, trapAng};

  const _v = new THREE.Vector3();
  const toWorldPt = (parent, loc) => { _v.set(loc[0], loc[1], loc[2]).applyMatrix4(parent.matrixWorld); return [_v.x, _v.y, _v.z]; };

  function update(S, T) {
    const st = computeSteerState(S), pit = S.steerMode === 'pitman_11';
    rackHps.group.visible = !pit; pitman11.group.visible = pit;
    if (knL.userData.arm6) knL.userData.arm6.visible = pit;

    // ĐÚNG DẤU QUY TẮC BÀN TAY PHẢI (xe tiến về -Z): rẽ TRÁI (leftDeg < 0) → rotation.y = -leftDeg > 0 (xoay mũi bánh sang -X!)
    const dL = (st.leftDeg * D2R), dR = (st.rightDeg * D2R);
    knL.rotation.y = -dL; knR.rotation.y = -dR;
    // Bánh quay tiến về -Z → rotation.x giảm (top tiến về -Z)
    knL.userData.wheel.userData.spin.rotation.x = -T * 2.2;
    knR.userData.wheel.userData.spin.rotation.x = -T * 2.2;
    wRearL.userData.spin.rotation.x = -T * 2.2; wRearR.userData.spin.rotation.x = -T * 2.2;
    // Vô-lăng quay ngược chiều kim đồng hồ (+Z) khi rẽ trái (raw < 0)
    wheelSpin.rotation.z = -st.raw * 0.075; // với thanh răng, góc này được thay bằng đúng góc bánh răng ở cuối trục lái

    knL.updateMatrixWorld(true); knR.updateMatrixWorld(true);
    const pTrapL = toWorldPt(knL, knL.userData.tipLocal);
    const pTrapR = toWorldPt(knR, knR.userData.tipLocal);
    const pArm6 = toWorldPt(knL, knL.userData.arm6Local);

    // Nối 2 khớp các-đăng H24.4a từ cuối trục lái trên qua khớp trung gian tới đúng đầu vào van phân phối / hộp lái
    const pColEnd = [-0.062, yTop + 0.145, zFront + 0.278];
    const pTarget = pit ? pitman11.boxInTop : rackHps.valveTop;
    const pMidJ = [(pColEnd[0] + pTarget[0]) * 0.5, (pColEnd[1] + pTarget[1]) * 0.5 + 0.010, (pColEnd[2] + pTarget[2]) * 0.5];
    uJoint1.position.set(...pColEnd); uJoint2.position.set(...pMidJ);
    orientLink(midShaft, pColEnd, pMidJ, 0.0044);
    orientLink(lowShaft, pMidJ, pTarget, 0.0042);

    if (!pit) wheelSpin.rotation.z = rackHps.update(st, T, pTrapL, pTrapR);
    else pitman11.update(st, pArm6, pTrapL, pTrapR);

    // TÍNH TÂM QUAY TỨC THỜI O THẬT 100% TỪ ĐỘNG HỌC ACKERMANN: x_O = sgn * (kpX + L_sim / tan(|δ_in|))
    const showRays = Math.abs(st.raw) > 2;
    rayL.visible = showRays; rayR.visible = showRays; rayRearExt.visible = showRays; centerO.visible = showRays;
    if (showRays) {
      const sgn = st.raw < 0 ? -1 : 1; // Rẽ trái → tâm O nằm bên TRÁI (-X) trên đường tâm cầu sau zRear
      const oX = sgn * (kpX + L_sim / Math.tan(st.degIn * D2R));
      const yRay = yTop + 0.008;
      // Chiếu đoạn tia theo đúng hướng vector tới tâm O thật (cắt gọn tại bán kính hiển thị 0,68 m nếu O ở xa hơn)
      const clipTo = (x0, z0) => {
        const dx = oX - x0, dz = zRear - z0, lim = 0.66;
        if (Math.abs(oX) <= lim) return [oX, yRay, zRear];
        const t = (Math.sign(oX) * lim - x0) / dx;
        return [x0 + dx * t, yRay, z0 + dz * t];
      };
      const endL = clipTo(-kpX, zFront), endR = clipTo(kpX, zFront);
      orientLink(rayL, [-kpX, yRay, zFront], endL, 0.0018);
      orientLink(rayR, [kpX, yRay, zFront], endR, 0.0018);
      orientLink(rayRearExt, [sgn * kpX, yRay, zRear], [Math.max(-0.66, Math.min(0.66, oX)), yRay, zRear], 0.0016);
      centerO.visible = Math.abs(oX) <= 0.72;
      centerO.position.set(oX, yRay, zRear);
      g.userData.lastO = [oX, yRay, zRear];
    }
  }
  return {group: g, update};
}
