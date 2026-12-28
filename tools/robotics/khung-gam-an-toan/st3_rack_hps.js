// Trạm 3A CAD 3D: Cơ cấu Lái Bánh răng (6) – Thanh răng có răng (7) & Xi lanh Trợ lực Thủy lực ống trụ tròn cắt bổ (KNTT H24.3, H24.4a, H24.5).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {rangY, thanhRang} from '../kit/banh_rang.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {cylX, cylZ, makeLinkRod, orientLink, makePipe, makeFlowStream} from './cad_chs.js';

/** Ống xi lanh trợ lực thủy lực tròn dọc trục X cắt mở phía trên-trước kèm viền cắt đỏ #b91c1c. */
function makeCutCylX(rOut, rIn, len, mat) {
  const g = new THREE.Group(), cMat = MAT.plastic('#b91c1c');
  const a0 = Math.PI * 0.60, aLen = Math.PI * 1.15;
  const prof = [[rIn, -len / 2], [rOut, -len / 2], [rOut, len / 2], [rIn, len / 2], [rIn, -len / 2]].map(([r, y]) => new THREE.Vector2(r, y));
  const lat = new THREE.LatheGeometry(prof, 24, a0, aLen); lat.rotateZ(-Math.PI / 2);
  const lm = mat.clone(); lm.side = THREE.DoubleSide;
  const shell = new THREE.Mesh(lat, lm); shell.castShadow = true; shell.userData.keepXray = true;
  g.add(shell);
  const wT = rOut - rIn, rM = (rIn + rOut) * 0.5;
  for (const ang of [a0, a0 + aLen]) {
    const strip = new THREE.Mesh(rbox(len, wT, 0.0018, 0.0004), cMat);
    strip.position.set(0, Math.sin(ang) * rM, Math.cos(ang) * rM); strip.userData.keepXray = true; g.add(strip);
  }
  return g;
}

// Bánh răng 10 răng, mô-đun 1,3 mm; thanh răng cùng bước răng. Thanh đòn nối dài không đổi nên độ dịch thanh răng tính ngược từ góc hai bánh xe
const ZB = 10, MB = 0.0013, RB = (ZB * MB) / 2, XB = -0.030, LR = 0.070;
export function buildRackHpsGroup(yTop, zFront) {
  const grp = new THREE.Group();
  const zRack = zFront + 0.034, yRack = yTop + 0.054;
  // Thanh ngang khung phụ đỡ thước lái & giá bắt bơm trợ lực (0% bay lơ lửng!)
  const subBeam = new THREE.Mesh(rbox(0.20, 0.012, 0.026, 0.003), MAT.anod('#334155'));
  subBeam.position.set(0, yTop + 0.032, zRack);
  const brkL = new THREE.Mesh(rbox(0.014, 0.026, 0.024, 0.002), MAT.anod('#475569')); brkL.position.set(-0.046, yTop + 0.044, zRack);
  const brkR = brkL.clone(); brkR.position.x = 0.046;
  const pumpStand = new THREE.Mesh(rbox(0.024, 0.048, 0.028, 0.003), MAT.anod('#475569')); pumpStand.position.set(-0.112, yTop + 0.024, zFront + 0.125);
  grp.add(subBeam, brkL, brkR, pumpStand);

  // Vỏ hộp cơ cấu bánh răng–thanh răng bên trái + Ống xi lanh trợ lực tròn cắt bổ bên phải (KNTT H24.5)
  const gearCasing = makeCutCylX(0.0185, 0.0165, 0.052, MAT.anod('#475569')); gearCasing.rotation.x = -0.84; /* mở phía trên để thấy chỗ ăn khớp */ gearCasing.position.set(-0.026, yRack, zRack);
  const cylTube = makeCutCylX(0.0185, 0.0150, 0.044, MAT.alu()); cylTube.position.set(0.0295, yRack, zRack);
  const sealL = cylX(0.016, 0.016, 0.006, 18, MAT.dark()); sealL.position.set(0.0085, yRack, zRack);
  const sealR = sealL.clone(); sealR.position.x = 0.0505;
  const bootL = cylX(0.012, 0.008, 1, 14, MAT.tire()); bootL.position.set(-0.060, yRack, zRack);
  const bootR = cylX(0.008, 0.012, 1, 14, MAT.tire()); bootR.position.set(0.060, yRack, zRack);

  // (7) Thanh răng CÓ RĂNG THẬT (18 răng thép cắt khít bên trái) gắn liền (5) Pít-tông trợ lực bên phải
  const rackAssy = new THREE.Group(); rackAssy.position.set(0, yRack, zRack);
  const rackShaft = cylX(0.0045, 0.0045, LR * 2, 14, MAT.steel());
  const LECH = -0.0056, SR = 11, X0R = XB; // đường chia của thanh răng nằm trước tâm thanh 5,6 mm; 11 răng, răng giữa ngay tại bánh răng khi đi thẳng
  const rackTeeth = thanhRang(SR, MB, 0.011, 0.0045, MAT.gold()); rackTeeth.rotation.x = -Math.PI / 2; rackTeeth.position.set(X0R, 0, LECH); // răng hướng −Z, về phía bánh răng
  const hpsPiston = cylX(0.0144, 0.0144, 0.006, 18, MAT.gold()); hpsPiston.position.set(0.0295, 0, 0);
  const pSeal = cylX(0.0148, 0.0148, 0.002, 18, MAT.dark()); pSeal.position.set(0.0295, 0, 0);
  rackAssy.add(rackShaft, rackTeeth, hpsPiston, pSeal);
  tagCut(rackAssy, 'rack_pinion_67', null, true);

  // Hai khoang dầu trợ lực Trái (x=-0.001..piston) & Phải (piston..x=+0.085) đổi màu Đỏ/Xanh theo chiều đánh lái
  const chLeftMat = new THREE.MeshPhysicalMaterial({color: '#94a3b8', transparent: true, opacity: 0.62, roughness: 0.15});
  const chRightMat = chLeftMat.clone();
  const chLeft = cylX(0.0135, 0.0135, 1.0, 16, chLeftMat); chLeft.position.set(0.020, yRack, zRack);
  const chRight = cylX(0.0135, 0.0135, 1.0, 16, chRightMat); chRight.position.set(0.064, yRack, zRack);

  // (6) Bánh răng chủ động đặt phía trước-trên thanh răng (zRack - 0.014) ăn khớp răng thật: quay ngược KĐH (+Y) → đẩy thanh răng sang PHẢI (+X)!
  const pinionCol = new THREE.Group();
  pinionCol.position.set(XB, yRack, zRack + LECH - RB); // trục bánh răng thẳng đứng, song song đường răng của thanh răng; phần nghiêng do 2 khớp các-đăng lo
  const pinionGear = rangY(ZB, MB, 0.012, MAT.gold(), 0.002);
  const pinShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.074, 12), MAT.steel()); pinShaft.position.y = 0.033;
  const valveTower = new THREE.Mesh(new THREE.CylinderGeometry(0.0135, 0.0145, 0.032, 16), MAT.anod('#0284c7')); valveTower.position.y = 0.048;
  const valvePorts = new THREE.Mesh(rbox(0.032, 0.016, 0.018, 0.003), MAT.anod('#0369a1')); valvePorts.position.y = 0.048;
  pinionCol.add(pinionGear, pinShaft, valveTower, valvePorts);
  tagCut(pinionCol, 'hps_valve_piston_35', null, true);

  // (1) Bơm dầu trợ lực + Puly dẫn động + Bình dầu (đặt trên giá đỡ pumpStand, bên trái phía sau cầu trước)
  const pumpGrp = new THREE.Group(); pumpGrp.position.set(-0.112, yTop + 0.058, zFront + 0.125);
  const pumpBody = cylZ(0.018, 0.018, 0.032, 16, MAT.anod('#475569'));
  const pumpPulley = cylZ(0.022, 0.022, 0.006, 18, MAT.dark()); pumpPulley.position.z = -0.020;
  const pumpRes = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.020, 14), MAT.glass('#fef3c7')); pumpRes.position.y = 0.022;
  const pumpCap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.005, 14), MAT.dark()); pumpCap.position.y = 0.033;
  pumpGrp.add(pumpBody, pumpPulley, pumpRes, pumpCap); tagCut(pumpGrp, 'hps_valve_piston_35', null, true);

  // (2) Cặp ống dầu Cao áp (Bơm→Van) & Hồi dầu (Van→Bơm) + (4) Cặp ống dẫn dầu từ Van tới 2 khoang xi lanh
  const vPt = [XB, yRack + 0.054, zRack];
  const pFeed = makePipe([[-0.100, yTop + 0.068, zFront + 0.116], [-0.080, yRack + 0.042, zRack + 0.045], vPt], 0.0026, MAT.accent());
  const pRet = makePipe([vPt, [-0.072, yRack + 0.026, zRack + 0.056], [-0.102, yTop + 0.052, zFront + 0.128]], 0.0024, MAT.satin('#0284c7'));
  const pChL = makePipe([[XB + 0.010, yRack + 0.046, zRack - 0.006], [0.004, yRack + 0.036, zRack + 0.006], [0.013, yRack + 0.017, zRack + 0.004]], 0.0024, MAT.accent());
  const pChR = makePipe([[XB + 0.010, yRack + 0.054, zRack - 0.010], [0.026, yRack + 0.042, zRack + 0.006], [0.046, yRack + 0.017, zRack + 0.004]], 0.0024, MAT.satin('#0284c7'));
  const flFeed = makeFlowStream(pFeed.curve, 5, 0.0032, '#ef4444');
  const flRet = makeFlowStream(pRet.curve, 5, 0.0030, '#38bdf8');
  const flL = makeFlowStream(pChL.curve, 4, 0.0030, '#ef4444');
  const flR = makeFlowStream(pChR.curve, 4, 0.0030, '#38bdf8');

  // Hai thanh đòn nối ngang (tie rods) có khớp cầu H24.4b từ 2 đầu thanh răng tới đầu sau đòn bên ngỗng quay
  const kpX = 0.125, trapAng = Math.atan2(kpX, (kpX * 2) / (1.48 / 2.65)), LT = Math.hypot(kpX - Math.sin(trapAng) * 0.034 - LR, 0.002, 0.034 - Math.cos(trapAng) * 0.034); // chiều dài thanh đòn nối, đo lúc xe đi thẳng
  const trL = makeLinkRod(MAT.steel(), 0.0052), trR = makeLinkRod(MAT.steel(), 0.0052);
  tagCut(trL, 'rack_pinion_67', null, true); tagCut(trR, 'rack_pinion_67', null, true);

  grp.add(gearCasing, cylTube, sealL, sealR, bootL, bootR, rackAssy, chLeft, chRight, pinionCol, pumpGrp,
    pFeed.mesh, pRet.mesh, pChL.mesh, pChR.mesh, flFeed.mesh, flRet.mesh, flL.mesh, flR.mesh, trL, trR);
  markKeepXray(grp);
  grp.userData = {rackTeeth, pinionGear, pinionCol, rackAssy, hpsPiston, zRack, yRack, trL, trR, ZB, MB, RB, XB, LR, X0R};

  function update(st, T, pArmL, pArmR) {
    // Rẽ trái: thanh răng sang PHẢI (+X), đẩy đầu sau hai đòn bên sang phải, hai bánh rẽ trái
    const g2 = (a) => Math.sqrt(Math.max(1e-8, LT * LT - (a[1] - yRack) ** 2 - (a[2] - zRack) ** 2));
    const shift = (pArmL[0] + g2(pArmL) + pArmR[0] - g2(pArmR)) / 2;
    rackAssy.position.x = shift;
    const quay = shift / RB; pinionGear.rotation.y = quay + Math.PI / ZB; // lăn không trượt trên thanh răng; lúc đi thẳng, khe răng của bánh răng ôm răng giữa của thanh răng
    bootL.scale.x = LR - 0.052 - shift; bootL.position.x = -0.052 - bootL.scale.x / 2; bootR.scale.x = LR - 0.052 + shift; bootR.position.x = 0.052 + bootR.scale.x / 2; // chụp cao su xếp co giãn theo thanh răng
    pumpPulley.rotation.z = st.hpsOff ? 0 : T * 5.0;

    // Cập nhật chính xác chiều dài 2 khoang dầu theo vị trí pít-tông
    const xPist = 0.0295 + shift, xL0 = 0.0115, xR1 = 0.0475;
    const lenL = Math.max(0.001, (xPist - 0.003) - xL0), lenR = Math.max(0.001, xR1 - (xPist + 0.003));
    chLeft.scale.x = lenL; chLeft.position.x = xL0 + lenL * 0.5;
    chRight.scale.x = lenR; chRight.position.x = (xPist + 0.003) + lenR * 0.5;
    const isL = st.raw < -1 && !st.hpsOff, isR = st.raw > 1 && !st.hpsOff;
    chLeftMat.color.set(isL ? '#ef4444' : isR ? '#38bdf8' : '#94a3b8');
    chRightMat.color.set(isR ? '#ef4444' : isL ? '#38bdf8' : '#94a3b8');

    orientLink(trL, [-LR + shift, yRack, zRack], pArmL, 0.0038);
    orientLink(trR, [LR + shift, yRack, zRack], pArmR, 0.0038);
    flFeed.update(T * 1.4, !st.hpsOff, isL || isR ? '#ef4444' : '#f59e0b', 1);
    flRet.update(T * 1.4, !st.hpsOff, '#38bdf8', 1);
    flL.update(T * 1.5 * (isL ? 1 : -1), isL || isR, isL ? '#ef4444' : '#38bdf8', 1, isR);
    flR.update(T * 1.5 * (isR ? 1 : -1), isL || isR, isR ? '#ef4444' : '#38bdf8', 1, isL); return quay;
  }
  return {group: grp, update, valveTop: [XB, yRack + 0.070, zRack + LECH - RB]};
}
