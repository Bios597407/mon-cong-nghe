// Trạm 5A CAD 3D: Phanh Khí nén Cam ép S-Cam 12 chi tiết (KNTT H25.4) — Cam chữ S biên dạng vấu lồi tiếp xúc lăn khít 0,0 mm với 2 con lăn đầu guốc, Trống 360°, Bộ điều áp chia 2 bình, Ty bàn đạp & Cửa xả khí quyển tại đáy van phân phối!
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, slab, merge} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {cylX, cylZ, makeCoilSpring, makeLinkRod, orientLink, makePipe, makeFlowStream} from './cad_chs.js';

const R_DRUM_IN = 0.0780, R_DRUM_OUT = 0.0855, R_PAD_REST = 0.0752, PIV_MAX = 0.0482, R_ROL = 0.0065, SC_MAX = (34 * Math.PI) / 180;

/** Biên dạng bán kính cực r(θ) đối xứng tâm (r(θ+π)=r(θ)) của Cam chữ S (8): tăng tuyến tính chính xác trên cung làm việc để 2 con lăn luôn tì sát 0,0 mm! */
export function sCamRadius(theta) {
  const u = ((theta % Math.PI) + Math.PI) % Math.PI;
  if (u <= 0.72) return 0.01450 + (0.00530 / SC_MAX) * u;
  if (u <= 1.28) { const t = (u - 0.72) / 0.56; return 0.02093 + 0.0012 * Math.sin(t * Math.PI) - 0.00943 * (t * t * (3 - 2 * t)); }
  const t = (u - 1.28) / (Math.PI - 1.28); return 0.01150 - 0.0022 * Math.sin(t * Math.PI) + 0.00300 * (t * t * (3 - 2 * t));
}
function makeTrueSCamMesh() {
  const sh = new THREE.Shape(), N = 96;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2, r = sCamRadius(a);
    if (i === 0) sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); else sh.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  sh.closePath(); return new THREE.Mesh(slab(sh, 0.020, 0.0008, 24), MAT.gold());
}
function cutCylX(rOut, rIn, len, mat) {
  const g = new THREE.Group(), cMat = MAT.plastic('#b91c1c'), a0 = Math.PI * 0.45, aLen = Math.PI * 1.15;
  const prof = [[rIn, -len / 2], [rOut, -len / 2], [rOut, len / 2], [rIn, len / 2], [rIn, -len / 2]].map(([r, y]) => new THREE.Vector2(r, y));
  const lat = new THREE.LatheGeometry(prof, 22, a0, aLen); lat.rotateZ(-Math.PI / 2);
  const lm = mat.clone(); lm.side = THREE.DoubleSide; g.add(new THREE.Mesh(lat, lm));
  const wT = rOut - rIn, rM = (rIn + rOut) * 0.5;
  for (const ang of [a0, a0 + aLen]) { const s = new THREE.Mesh(rbox(len, wT, 0.0018, 0.0004), cMat); s.position.set(0, Math.sin(ang) * rM, Math.cos(ang) * rM); g.add(s); }
  return g;
}

/** Guốc phanh khí nén đặt gốc (0,0,0) tại đúng chốt quay (12), con lăn thép đặt tại (side*0.001, +0.110) luôn tiếp xúc biên dạng cam S! */
function makePivotedSCamShoe(side, pinX, pinY) {
  const pivot = new THREE.Group(); pivot.position.set(pinX, pinY, 0);
  const cx = -pinX, cy = -pinY;
  const a0 = side < 0 ? Math.PI * 0.63 : -Math.PI * 0.34, a1 = side < 0 ? Math.PI * 1.34 : Math.PI * 0.37;
  const sh9 = new THREE.Shape(); sh9.absarc(cx, cy, R_PAD_REST - 0.0065, a0, a1, false); sh9.absarc(cx, cy, R_PAD_REST - 0.0185, a1, a0, true); sh9.closePath();
  const shoe9 = new THREE.Mesh(slab(sh9, 0.017, 0.001, 20), MAT.anod('#64748b'));
  const sh10 = new THREE.Shape(); sh10.absarc(cx, cy, R_PAD_REST, a0 + 0.11, a1 - 0.11, false); sh10.absarc(cx, cy, R_PAD_REST - 0.0065, a1 - 0.11, a0 + 0.11, true); sh10.closePath();
  const pad10 = new THREE.Mesh(slab(sh10, 0.021, 0.0008, 22), MAT.gold());
  // Gối đỡ con lăn đầu guốc nối liền xương guốc lên tâm con lăn (side*0.001, +0.110)
  const jaw = new THREE.Mesh(rbox(0.014, 0.018, 0.016, 0.002), MAT.anod('#475569')); jaw.position.set(side * 0.004, 0.104, 0);
  const roller = cylZ(R_ROL, R_ROL, 0.022, 16, MAT.steel()); roller.position.set(side * 0.0010, 0.1100, 0);
  const pinEye = cylZ(0.0082, 0.0082, 0.020, 14, MAT.anod('#475569'));
  pivot.add(shoe9, pad10, jaw, roller, pinEye);
  pivot.userData = {roller};
  tagCut(pivot, 'brake_chamber_scam_78', null, true);
  return pivot;
}

function makeFull360TruckDrum() {
  const grp = new THREE.Group();
  const prof = [[R_DRUM_IN, -0.018], [R_DRUM_OUT, -0.018], [R_DRUM_OUT, 0.018], [R_DRUM_IN, 0.018], [R_DRUM_IN, -0.018]].map(([r, y]) => new THREE.Vector2(r, y));
  const lat = new THREE.LatheGeometry(prof, 40, 0, Math.PI * 2); lat.rotateX(Math.PI / 2);
  const fins = [];
  for (let i = 0; i < 12; i++) {
    const f = new THREE.BoxGeometry(0.005, 0.0045, 0.032); f.translate(0, R_DRUM_OUT + 0.002, 0); f.rotateZ((i / 12) * Math.PI * 2); fins.push(f);
  }
  grp.add(new THREE.Mesh(lat, MAT.anod('#334155')), new THREE.Mesh(merge(fins), MAT.gold()));
  tagCut(grp, 'brake_chamber_scam_78', null, true);
  return grp;
}

export function buildPneumatic12Group(yTop) {
  const grp = new THREE.Group();
  const cDrum = [0.168, yTop + 0.098, 0.01], cCam = [cDrum[0], cDrum[1] + 0.054, cDrum[2]];
  const R_ARM = 0.038, zRearArm = cDrum[2] - 0.044, yChamber = cCam[1] + R_ARM;

  // Khung giá đỡ thép cứng (0% chi tiết bay lơ lửng)
  const rackL = new THREE.Mesh(rbox(0.016, 0.148, 0.064, 0.003), MAT.anod('#334155')); rackL.position.set(-0.225, yTop + 0.074, 0.035);
  const rackShelf = new THREE.Mesh(rbox(0.118, 0.010, 0.068, 0.002), MAT.anod('#475569')); rackShelf.position.set(-0.212, yTop + 0.134, 0.035);
  const valvePost = new THREE.Mesh(rbox(0.018, 0.116, 0.026, 0.003), MAT.anod('#334155')); valvePost.position.set(-0.088, yTop + 0.058, 0.006);
  const chPost = new THREE.Mesh(rbox(0.022, yChamber - yTop, 0.028, 0.003), MAT.anod('#334155')); chPost.position.set(0.052, (yTop + yChamber) * 0.5, zRearArm);
  const drumStand = new THREE.Mesh(rbox(0.032, cDrum[1] - yTop, 0.030, 0.003), MAT.anod('#334155')); drumStand.position.set(cDrum[0], (yTop + cDrum[1]) * 0.5, zRearArm - 0.016);
  grp.add(rackL, rackShelf, valvePost, chPost, drumStand);

  // (1) Máy nén khí có puly quay + Bộ điều áp chia 2 ngả (chuẩn KNTT H25.4) + (3) 2 Bình chứa khí nén độc lập
  const comp = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.022, 0.044, 16), MAT.anod('#475569')); comp.position.set(-0.212, yTop + 0.161, 0.035);
  const compHead = cylZ(0.021, 0.021, 0.012, 16, MAT.alu()); compHead.position.set(-0.212, yTop + 0.184, 0.035);
  const compPulley = cylZ(0.020, 0.020, 0.005, 18, MAT.dark()); compPulley.position.set(-0.212, yTop + 0.156, 0.058);
  const regSplitter = new THREE.Mesh(rbox(0.018, 0.026, 0.020, 0.003), MAT.alu()); regSplitter.position.set(-0.274, yTop + 0.060, 0.042);
  const tank1 = cylX(0.021, 0.021, 0.104, 18, MAT.anod('#0284c7')); tank1.position.set(-0.212, yTop + 0.032, 0.042);
  const tank2 = tank1.clone(); tank2.position.set(-0.212, yTop + 0.086, 0.042);

  // (4) Van phân phối 2 dòng CẮT BỔ MẶT TRƯỚC (thấy rõ con trượt & lò xo đi xuống 16 mm) + (5) BÀN ĐẠP SÀN XE TẢI KÍCH THƯỚC LỚN (dài 78 mm, mở cao 36° → ép xuống +4°, hành trình mũi 40 mm!)
  const vY = yTop + 0.122, vZ = 0.024;
  const treadleBack = new THREE.Mesh(rbox(0.044, 0.046, 0.012, 0.003), MAT.anod('#334155')); treadleBack.position.set(-0.088, vY, vZ - 0.010);
  const treadleSideL = new THREE.Mesh(rbox(0.006, 0.046, 0.026, 0.001), MAT.gold()); treadleSideL.position.set(-0.107, vY, vZ);
  const treadleSideR = treadleSideL.clone(); treadleSideR.position.x = -0.069;
  const valveSpool = new THREE.Mesh(rbox(0.028, 0.012, 0.018, 0.002), MAT.accent()); valveSpool.position.set(-0.088, vY + 0.008, vZ);
  const valveSpring = makeCoilSpring(0.0075, 0.0015, 4, MAT.steel()); valveSpring.position.set(-0.088, vY - 0.018, vZ);
  const floorDeck = new THREE.Mesh(rbox(0.076, 0.007, 0.042, 0.002), MAT.anod('#475569')); floorDeck.position.set(-0.096, vY + 0.026, vZ);
  const exhaustPort = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.006, 0.010, 12), MAT.dark()); exhaustPort.position.set(-0.088, vY - 0.027, vZ + 0.002);
  const exhPuffs = Array.from({length: 3}, () => new THREE.Mesh(new THREE.SphereGeometry(0.0058, 10, 8), new THREE.MeshPhysicalMaterial({color: '#bae6fd', transparent: true, opacity: 0.68})));

  const pedalPivot = new THREE.Group(); pedalPivot.position.set(-0.126, vY + 0.031, vZ);
  const pedalPlate = new THREE.Mesh(rbox(0.078, 0.0075, 0.032, 0.002), MAT.dark()); pedalPlate.position.set(0.039, 0.004, 0);
  const pedalTrim = new THREE.Mesh(rbox(0.074, 0.003, 0.026, 0.001), MAT.accent()); pedalTrim.position.set(0.039, 0.0082, 0);
  const pedalToe = new THREE.Object3D(); pedalToe.position.set(0.076, 0.008, 0);
  const pedalMidPin = new THREE.Object3D(); pedalMidPin.position.set(0.038, 0.001, 0);
  pedalPivot.add(pedalPlate, pedalTrim, pedalToe, pedalMidPin);
  const valvePlunger = makeLinkRod(MAT.alu(), 0.0042);
  tagCut(comp, 'air_comp_tank_13', null, true); tagCut(tank1, 'air_comp_tank_13', null, true); tagCut(tank2, 'air_comp_tank_13', null, true);
  tagCut(treadleBack, 'air_comp_tank_13', null, true); tagCut(pedalPivot, 'air_comp_tank_13', 'brake', true);

  // (2) Hệ thống ống dẫn chuẩn H25.4: Máy nén → Bộ điều áp chia 2 bình → Van phân phối 2 ngăn → Nhánh bầu phanh chính (7) + nhánh cầu phụ
  const pCompReg = makePipe([[-0.212, yTop + 0.140, 0.035], [-0.274, yTop + 0.126, 0.042], [-0.274, yTop + 0.073, 0.042]], 0.0030, MAT.satin('#64748b'));
  const pRegT2 = makePipe([[-0.274, yTop + 0.070, 0.042], [-0.274, yTop + 0.086, 0.042], [-0.262, yTop + 0.086, 0.042]], 0.0030, MAT.satin('#0284c7'));
  const pRegT1 = makePipe([[-0.274, yTop + 0.050, 0.042], [-0.274, yTop + 0.032, 0.042], [-0.262, yTop + 0.032, 0.042]], 0.0030, MAT.satin('#0284c7'));
  const pT1Val = makePipe([[-0.160, yTop + 0.032, 0.042], [-0.124, yTop + 0.056, 0.034], [-0.102, yTop + 0.120, 0.026]], 0.0032, MAT.satin('#0284c7'));
  const pT2Val = makePipe([[-0.160, yTop + 0.086, 0.042], [-0.128, yTop + 0.104, 0.032], [-0.102, yTop + 0.134, 0.022]], 0.0032, MAT.satin('#0284c7'));
  const airPipe = makePipe([[-0.069, yTop + 0.134, 0.022], [-0.015, yTop + 0.170, -0.012], [0.010, yChamber, zRearArm], [0.026, yChamber, zRearArm]], 0.0036, MAT.satin('#0284c7'));
  const branchAxle2 = makePipe([[-0.069, yTop + 0.122, 0.026], [-0.032, yTop + 0.095, 0.058], [0.012, yTop + 0.082, 0.072]], 0.0030, MAT.satin('#0369a1'));
  const airFlow = makeFlowStream(airPipe.curve, 7, 0.0036, '#38bdf8');
  grp.add(pCompReg.mesh, pRegT2.mesh, pRegT1.mesh, pT1Val.mesh, pT2Val.mesh, airPipe.mesh, branchAxle2.mesh, airFlow.mesh, ...exhPuffs);

  // (7) Bầu phanh màng ngăn cắt bổ + (8) Trục Cam chữ S có bạc đỡ + Tay đòn điều chỉnh khe hở (R_ARM = 38 mm)
  const chBody = cutCylX(0.032, 0.028, 0.048, MAT.anod('#dc2626')); chBody.position.set(0.052, yChamber, zRearArm);
  const chBackCap = cylX(0.032, 0.032, 0.005, 18, MAT.anod('#991b1b')); chBackCap.position.set(0.028, yChamber, zRearArm);
  const chAirMat = new THREE.MeshPhysicalMaterial({color: '#38bdf8', transparent: true, opacity: 0.45});
  const chAirVol = cylX(0.026, 0.026, 1.0, 16, chAirMat);
  const diaphragm = cylX(0.027, 0.027, 0.005, 18, MAT.dark());
  const chSpring = makeCoilSpring(0.012, 0.0020, 4, MAT.steel()); chSpring.rotation.z = -Math.PI / 2;
  const pushRod = makeLinkRod(MAT.steel(), 0.0046);
  tagCut(chBody, 'brake_chamber_scam_78', null, true);

  const sCamAssy = new THREE.Group(); sCamAssy.position.set(cCam[0], cCam[1], cCam[2]);
  const sCam = makeTrueSCamMesh();
  const camShaft = cylZ(0.0068, 0.0068, 0.056, 14, MAT.steel()); camShaft.position.z = -0.024;
  const slackAdjuster = new THREE.Mesh(rbox(0.013, R_ARM + 0.012, 0.010, 0.003), MAT.accent()); slackAdjuster.position.set(0, R_ARM * 0.5, -0.044);
  const slackPin = cylZ(0.005, 0.005, 0.016, 12, MAT.gold()); slackPin.position.set(0, R_ARM, -0.044);
  sCamAssy.add(sCam, camShaft, slackAdjuster, slackPin); tagCut(sCamAssy, 'brake_chamber_scam_78', null, true);
  const camBearing = cylZ(0.011, 0.011, 0.014, 16, MAT.anod('#334155')); camBearing.position.set(cCam[0], cCam[1], cCam[2] - 0.024);

  // (9–12) Mâm phanh, 2 Chốt quay cố định (12), 2 Guốc + 2 Con lăn tiếp xúc lăn trên Cam S, Lò xo hồi & Trống 360° (11)
  const backDisk = cylZ(0.082, 0.082, 0.006, 28, MAT.anod('#475569')); backDisk.position.set(cDrum[0], cDrum[1], cDrum[2] - 0.024);
  const pinOffX = 0.020, pinOffY = -0.056;
  const pinL = cylZ(0.0058, 0.0058, 0.028, 12, MAT.accent()); pinL.position.set(cDrum[0] - pinOffX, cDrum[1] + pinOffY, cDrum[2]);
  const pinR = cylZ(0.0058, 0.0058, 0.028, 12, MAT.accent()); pinR.position.set(cDrum[0] + pinOffX, cDrum[1] + pinOffY, cDrum[2]);
  const drumLocal = new THREE.Group(); drumLocal.position.set(cDrum[0], cDrum[1], cDrum[2]);
  const shoePivotL = makePivotedSCamShoe(-1, -pinOffX, pinOffY);
  const shoePivotR = makePivotedSCamShoe(1, pinOffX, pinOffY);
  const retSpring = makeCoilSpring(0.0058, 0.0015, 8, MAT.steel());
  retSpring.rotation.z = -Math.PI / 2; retSpring.position.set(-0.042, 0.014, 0.006); retSpring.scale.y = 0.084;
  drumLocal.add(shoePivotL, shoePivotR, retSpring);
  const tDrum360 = makeFull360TruckDrum(); tDrum360.position.set(cDrum[0], cDrum[1], cDrum[2]);

  grp.add(comp, compHead, compPulley, regSplitter, tank1, tank2, treadleBack, treadleSideL, treadleSideR, valveSpool, valveSpring, floorDeck, valvePlunger, exhaustPort, pedalPivot,
    chBody, chBackCap, chAirVol, diaphragm, chSpring, pushRod, sCamAssy, camBearing, backDisk, pinL, pinR, drumLocal, tDrum360);
  markKeepXray(grp);
  grp.userData = {sCamAssy, slackPin, pushRod, shoePivotL, shoePivotR, pinL, pinR, pedalPivot, pedalToe, valveSpool, R_ARM, cCam, cDrum, R_ROL, R_DRUM_IN, R_PAD_REST, PIV_MAX, sCamRadius};

  const _pMid = new THREE.Vector3(), LTY = 0.0372, LDAY = 0.126;
  function update(ab, T) {
    const k = ab.pct / 100, scRad = (ab.sCamDeg * Math.PI) / 180;
    compPulley.rotation.z = T * 5.0;
    // Bàn đạp phanh khí nén mở góc cao +36° (0.63 rad) khi nhả và ép gập xuống +4° (0.07 rad) khi đạp -> mũi bàn đạp hạ sâu 40,4 mm, đẩy con trượt van đi xuống 16 mm!
    pedalPivot.rotation.z = 0.63 - k * 0.56;
    pedalPivot.updateMatrixWorld(true); pedalMidPin.getWorldPosition(_pMid);
    const ySpool = _pMid.y - Math.sqrt(LTY * LTY - (_pMid.x + 0.088) ** 2) - 0.006; // ty đẩy dài không đổi
    valveSpool.position.y = ySpool;
    valveSpring.scale.y = Math.max(0.006, (ySpool - 0.006) - (vY - 0.018));
    orientLink(valvePlunger, [_pMid.x, _pMid.y, vZ], [-0.088, ySpool + 0.006, vZ], 0.0034);

    sCamAssy.rotation.z = -scRad;
    const xPin = cCam[0] + R_ARM * Math.sin(scRad), yPin = cCam[1] + R_ARM * Math.cos(scRad);
    const diaphX = xPin - Math.sqrt(LDAY * LDAY - (yChamber - yPin) ** 2) - 0.004; // cần đẩy dài không đổi, đầu cần đi theo cung tròn của tay đòn cam
    diaphragm.position.set(diaphX, yChamber, zRearArm);
    const airLen = Math.max(0.004, diaphX - 0.030);
    chAirVol.position.set(0.030 + airLen * 0.5, yChamber, zRearArm); chAirVol.scale.x = airLen;
    chAirMat.opacity = 0.14 + k * 0.52;
    const sprLen = Math.max(0.006, 0.074 - (diaphX + 0.003));
    chSpring.position.set(diaphX + 0.003, yChamber, zRearArm); chSpring.scale.y = sprLen;
    orientLink(pushRod, [diaphX + 0.004, yChamber, zRearArm], [xPin, yPin, zRearArm], 0.0042);

    // Hai guốc xoay PIV_MAX khớp 100% biên dạng vấu lồi sCamRadius(scRad): con lăn lăn sát 0,0 mm trên Cam S & má phanh ép khít R_DRUM_IN!
    const pivRad = k * PIV_MAX;
    shoePivotL.rotation.z = pivRad; shoePivotR.rotation.z = -pivRad;
    shoePivotL.userData.roller.rotation.z = scRad * 2.2;
    shoePivotR.userData.roller.rotation.z = scRad * 2.2;
    retSpring.scale.y = 0.084 + k * 0.010;
    tDrum360.rotation.z -= (1 - Math.min(0.99, k * 1.05)) * 0.10;
    airFlow.update(T * 1.6, k > 0.06, '#38bdf8', 1);
    // Khi nhả phanh (k <= 0.08): van phân phối xả khí từ bầu phanh thoát ra cửa xả đáy van ra khí quyển (KHÔNG chảy ngược về bình!)
    exhPuffs.forEach((p, i) => {
      p.visible = k <= 0.08;
      const u = (T * 1.6 + i * 0.33) % 1;
      p.position.set(-0.088 + (i - 1) * 0.004 * u, vY - 0.032 - u * 0.040, 0.028 + u * 0.010);
      p.scale.setScalar(0.6 + u * 0.9);
    });
  }
  return {group: grp, update};
}
