// Trạm 5A CAD 3D: Phanh Khí nén Cam ép S-Cam 12 chi tiết (KNTT H25.4) — Đủ ống 2 bình khí, Tay đòn chỉnh khe R_arm = 38 mm tạo mô-men thật, 2 Con lăn & Guốc xoay quanh chốt (12).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, slab} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {cylX, cylZ, makeCoilSpring, makeLinkRod, orientLink, makePipe, makeFlowStream} from './cad_chs.js';

function cutCylX(rOut, rIn, len, mat) {
  const g = new THREE.Group(), cMat = MAT.plastic('#b91c1c');
  const a0 = Math.PI * 0.45, aLen = Math.PI * 1.15;
  const prof = [[rIn, -len / 2], [rOut, -len / 2], [rOut, len / 2], [rIn, len / 2], [rIn, -len / 2]].map(([r, y]) => new THREE.Vector2(r, y));
  const lat = new THREE.LatheGeometry(prof, 22, a0, aLen); lat.rotateZ(-Math.PI / 2);
  const lm = mat.clone(); lm.side = THREE.DoubleSide;
  g.add(new THREE.Mesh(lat, lm));
  const wT = rOut - rIn, rM = (rIn + rOut) * 0.5;
  for (const ang of [a0, a0 + aLen]) {
    const s = new THREE.Mesh(rbox(len, wT, 0.0018, 0.0004), cMat);
    s.position.set(0, Math.sin(ang) * rM, Math.cos(ang) * rM); g.add(s);
  }
  return g;
}

/** Guốc phanh khí nén đặt gốc địa phương (0,0,0) TẠI ĐÚNG CHỐT QUAY (12): tách lớp (9) Guốc thép, (10) Má phanh & Con lăn đầu guốc tì lên Cam S! */
function makePivotedSCamShoe(side, pinX, pinY) {
  const pivot = new THREE.Group(); pivot.position.set(pinX, pinY, 0);
  const cx = -pinX, cy = -pinY;
  const a0 = side < 0 ? Math.PI * 0.63 : -Math.PI * 0.34;
  const a1 = side < 0 ? Math.PI * 1.34 : Math.PI * 0.37;
  // (9) Guốc phanh thép
  const sh9 = new THREE.Shape(); sh9.absarc(cx, cy, 0.066, a0, a1, false); sh9.absarc(cx, cy, 0.054, a1, a0, true); sh9.closePath();
  const shoe9 = new THREE.Mesh(slab(sh9, 0.018, 0.001, 20), MAT.anod('#64748b'));
  // (10) Má phanh ma sát tách biệt dán mặt ngoài guốc
  const sh10 = new THREE.Shape(); sh10.absarc(cx, cy, 0.0735, a0 + 0.11, a1 - 0.11, false); sh10.absarc(cx, cy, 0.0665, a1 - 0.11, a0 + 0.11, true); sh10.closePath();
  const pad10 = new THREE.Mesh(slab(sh10, 0.022, 0.0008, 20), MAT.gold());
  // Con lăn thép ở đầu trên guốc tì trực tiếp lên 2 biên dạng cam chữ S (8)
  const roller = cylZ(0.0068, 0.0068, 0.022, 14, MAT.steel());
  roller.position.set(cx + side * 0.022, cy + 0.056, 0);
  const pinEye = cylZ(0.0085, 0.0085, 0.020, 14, MAT.anod('#475569'));
  pivot.add(shoe9, pad10, roller, pinEye);
  tagCut(pivot, 'brake_chamber_scam_78', null, true);
  return pivot;
}

export function buildPneumatic12Group(yTop) {
  const grp = new THREE.Group();
  const cDrum = [0.168, yTop + 0.096, 0.01];
  const cCam = [cDrum[0], cDrum[1] + 0.056, cDrum[2]];
  const R_ARM = 0.038, zRearArm = cDrum[2] - 0.044;
  const yChamber = cCam[1] + R_ARM; // Đúng tầm tay đòn R_arm tạo mô-men xoắn cực đại!

  // Khung giá đỡ thép cứng nâng toàn bộ cụm (1) Máy nén, (3) 2 Bình chứa, (4) Van phân phối, (7) Bầu phanh & (6) Mâm cầu (0% lơ lửng!)
  const rackL = new THREE.Mesh(rbox(0.016, 0.148, 0.064, 0.003), MAT.anod('#334155')); rackL.position.set(-0.225, yTop + 0.074, 0.035);
  const rackShelf = new THREE.Mesh(rbox(0.118, 0.010, 0.068, 0.002), MAT.anod('#475569')); rackShelf.position.set(-0.212, yTop + 0.134, 0.035);
  const valvePost = new THREE.Mesh(rbox(0.022, 0.124, 0.032, 0.003), MAT.anod('#334155')); valvePost.position.set(-0.088, yTop + 0.062, 0.020);
  const chPost = new THREE.Mesh(rbox(0.022, yChamber - yTop, 0.028, 0.003), MAT.anod('#334155')); chPost.position.set(0.052, (yTop + yChamber) * 0.5, zRearArm);
  const drumStand = new THREE.Mesh(rbox(0.032, cDrum[1] - yTop, 0.030, 0.003), MAT.anod('#334155')); drumStand.position.set(cDrum[0], (yTop + cDrum[1]) * 0.5, zRearArm - 0.016);
  grp.add(rackL, rackShelf, valvePost, chPost, drumStand);

  // (1) Máy nén khí có cánh tản nhiệt & (3) HAI BÌNH CHỨA KHÍ NÉN (8–10 bar) đặt trên giá đỡ
  const comp = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.023, 0.046, 16), MAT.anod('#475569')); comp.position.set(-0.212, yTop + 0.162, 0.035);
  const compHead = cylZ(0.022, 0.022, 0.012, 16, MAT.alu()); compHead.position.set(-0.212, yTop + 0.186, 0.035);
  const tank1 = cylX(0.021, 0.021, 0.106, 18, MAT.anod('#0284c7')); tank1.position.set(-0.212, yTop + 0.032, 0.042);
  const tank2 = tank1.clone(); tank2.position.set(-0.212, yTop + 0.086, 0.042);
  // (4) Van phân phối kép & (5) Bàn đạp bản lề trên đỉnh van
  const treadle = new THREE.Mesh(rbox(0.038, 0.034, 0.034, 0.004), MAT.gold()); treadle.position.set(-0.088, yTop + 0.130, 0.020);
  const pedalPivot = new THREE.Group(); pedalPivot.position.set(-0.102, yTop + 0.154, 0.020);
  const pedalPlate = new THREE.Mesh(rbox(0.042, 0.007, 0.028, 0.002), MAT.dark()); pedalPlate.position.set(0.018, 0.005, 0);
  pedalPivot.add(pedalPlate);
  tagCut(comp, 'air_comp_tank_13', null, true); tagCut(tank1, 'air_comp_tank_13', null, true); tagCut(tank2, 'air_comp_tank_13', null, true);
  tagCut(treadle, 'air_comp_tank_13', null, true);

  // (2) ĐỦ ĐƯỜNG ỐNG KHÍ NÉN: Máy nén → Van chia → CẢ HAI BÌNH (tank1 & tank2) → Van phân phối (4) → Cổng sau Bầu phanh (7)!
  const pCompT2 = makePipe([[-0.212, yTop + 0.140, 0.035], [-0.274, yTop + 0.125, 0.042], [-0.274, yTop + 0.086, 0.042], [-0.264, yTop + 0.086, 0.042]], 0.0032, MAT.satin('#64748b'));
  const pCompT1 = makePipe([[-0.274, yTop + 0.086, 0.042], [-0.274, yTop + 0.032, 0.042], [-0.264, yTop + 0.032, 0.042]], 0.0032, MAT.satin('#64748b'));
  const pT1Val = makePipe([[-0.158, yTop + 0.032, 0.042], [-0.124, yTop + 0.056, 0.032], [-0.102, yTop + 0.116, 0.024]], 0.0034, MAT.satin('#0284c7'));
  const pT2Val = makePipe([[-0.158, yTop + 0.086, 0.042], [-0.128, yTop + 0.102, 0.030], [-0.102, yTop + 0.128, 0.020]], 0.0034, MAT.satin('#0284c7'));
  const airPipe = makePipe([[-0.068, yTop + 0.130, 0.020], [-0.015, yTop + 0.168, -0.015], [0.010, yChamber, zRearArm], [0.026, yChamber, zRearArm]], 0.0038, MAT.satin('#0284c7'));
  const airFlow = makeFlowStream(airPipe.curve, 7, 0.0038, '#38bdf8');
  grp.add(pCompT2.mesh, pCompT1.mesh, pT1Val.mesh, pT2Val.mesh, airPipe.mesh, airFlow.mesh);

  // (7) Bầu phanh màng ngăn nằm NGANG cắt bổ tại y = yCam + R_ARM (có khoang khí, màng cao su & lò xo hồi bên trong!)
  const chBody = cutCylX(0.032, 0.028, 0.048, MAT.anod('#dc2626')); chBody.position.set(0.052, yChamber, zRearArm);
  const chBackCap = cylX(0.032, 0.032, 0.005, 18, MAT.anod('#991b1b')); chBackCap.position.set(0.028, yChamber, zRearArm);
  const chAirMat = new THREE.MeshPhysicalMaterial({color: '#38bdf8', transparent: true, opacity: 0.45});
  const chAirVol = cylX(0.026, 0.026, 1.0, 16, chAirMat);
  const diaphragm = cylX(0.027, 0.027, 0.006, 18, MAT.dark());
  const chSpring = makeCoilSpring(0.012, 0.0020, 4, MAT.steel()); chSpring.rotation.z = -Math.PI / 2;
  const pushRod = makeLinkRod(MAT.steel(), 0.0048);
  tagCut(chBody, 'brake_chamber_scam_78', null, true);

  // (8) Trục Cam ép chữ S + TAY ĐÒN ĐIỀU CHỈNH KHE HỞ (Slack Adjuster, R_arm = 38 mm) quay liền khối quanh trục cam!
  const sCamAssy = new THREE.Group(); sCamAssy.position.set(cCam[0], cCam[1], cCam[2]);
  const sSh = new THREE.Shape();
  sSh.moveTo(-0.006, -0.018); sSh.quadraticCurveTo(0.018, -0.012, 0.005, 0); sSh.quadraticCurveTo(-0.014, 0.012, 0.006, 0.018);
  sSh.lineTo(0.012, 0.014); sSh.quadraticCurveTo(-0.002, 0.006, 0.009, -0.002); sSh.quadraticCurveTo(0.022, -0.014, -0.002, -0.020); sSh.closePath();
  const sCam = new THREE.Mesh(slab(sSh, 0.020, 0.001, 14), MAT.gold());
  const camShaft = cylZ(0.0068, 0.0068, 0.056, 14, MAT.steel()); camShaft.position.z = -0.024;
  // Tay đòn điều chỉnh (Slack adjuster) vươn THẲNG ĐỨNG lên +R_ARM tại z = -0.044 → tạo cánh tay đòn vuông góc với cần đẩy!
  const slackAdjuster = new THREE.Mesh(rbox(0.013, R_ARM + 0.012, 0.010, 0.003), MAT.accent());
  slackAdjuster.position.set(0, R_ARM * 0.5, -0.044);
  const slackPin = cylZ(0.005, 0.005, 0.016, 12, MAT.gold()); slackPin.position.set(0, R_ARM, -0.044);
  sCamAssy.add(sCam, camShaft, slackAdjuster, slackPin);
  tagCut(sCamAssy, 'brake_chamber_scam_78', null, true);

  // (9–12) Mâm phanh, 2 Chốt quay cố định (12), 2 Guốc xoay bản lề + Con lăn, Lò xo hồi xoắn & Trống phanh (11)
  const backDisk = cylZ(0.082, 0.082, 0.006, 26, MAT.anod('#475569')); backDisk.position.set(cDrum[0], cDrum[1], cDrum[2] - 0.024);
  const pinOffX = 0.020, pinOffY = -0.054;
  const pinL = cylZ(0.006, 0.006, 0.030, 12, MAT.accent()); pinL.position.set(cDrum[0] - pinOffX, cDrum[1] + pinOffY, cDrum[2]);
  const pinR = cylZ(0.006, 0.006, 0.030, 12, MAT.accent()); pinR.position.set(cDrum[0] + pinOffX, cDrum[1] + pinOffY, cDrum[2]);
  const drumLocal = new THREE.Group(); drumLocal.position.set(cDrum[0], cDrum[1], cDrum[2]);
  const shoePivotL = makePivotedSCamShoe(-1, -pinOffX, pinOffY);
  const shoePivotR = makePivotedSCamShoe(1, pinOffX, pinOffY);
  const retSpring = makeCoilSpring(0.006, 0.0015, 8, MAT.steel());
  retSpring.rotation.z = -Math.PI / 2; retSpring.position.set(-0.044, 0.006, 0.006); retSpring.scale.y = 0.088;
  drumLocal.add(shoePivotL, shoePivotR, retSpring);
  const tDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.081, 0.081, 0.036, 28, 1, true, Math.PI * 0.55, Math.PI * 1.15), MAT.glass('#334155'));
  tDrum.geometry.rotateX(Math.PI / 2); tDrum.position.set(cDrum[0], cDrum[1], cDrum[2] + 0.004);

  grp.add(comp, compHead, tank1, tank2, treadle, pedalPivot, chBody, chBackCap, chAirVol, diaphragm, chSpring, pushRod, sCamAssy, backDisk, pinL, pinR, drumLocal, tDrum);
  markKeepXray(grp);
  grp.userData = {sCamAssy, slackPin, pushRod, shoePivotL, shoePivotR, pinL, pinR, R_ARM, cCam};

  function update(ab, T) {
    const k = ab.pct / 100, scRad = (ab.sCamDeg * Math.PI) / 180;
    pedalPivot.rotation.z = -k * 0.34;
    // Quay cụm trục Cam S + Tay đòn chỉnh khe góc -scRad → chốt đầu tay đòn dịch sang +X đoạn R_ARM * sin(scRad)!
    sCamAssy.rotation.z = -scRad;
    const xPin = cCam[0] + R_ARM * Math.sin(scRad);
    const yPin = cCam[1] + R_ARM * Math.cos(scRad);
    const diaphX = 0.038 + R_ARM * Math.sin(scRad) * 0.85;
    diaphragm.position.set(diaphX, yChamber, zRearArm);
    const airLen = Math.max(0.004, diaphX - 0.030);
    chAirVol.position.set(0.030 + airLen * 0.5, yChamber, zRearArm); chAirVol.scale.x = airLen;
    chAirMat.opacity = 0.14 + k * 0.52;
    const sprLen = Math.max(0.006, 0.074 - (diaphX + 0.003));
    chSpring.position.set(diaphX + 0.003, yChamber, zRearArm); chSpring.scale.y = sprLen;
    orientLink(pushRod, [diaphX + 0.004, yChamber, zRearArm], [xPin, yPin, zRearArm], 0.0042);

    // Hai guốc XOAY BẢN LỀ QUANH 2 CHỐT QUAY (12) khi cam S đẩy 2 con lăn đầu guốc bung ra!
    const pivRad = k * 0.068;
    shoePivotL.rotation.z = pivRad; shoePivotR.rotation.z = -pivRad;
    retSpring.scale.y = 0.088 + k * 0.012;
    tDrum.rotation.z -= (1 - Math.min(0.96, k)) * 0.10;
    airFlow.update(T * 1.6, k > 0.06, '#38bdf8', 1);
  }
  return {group: grp, update};
}
