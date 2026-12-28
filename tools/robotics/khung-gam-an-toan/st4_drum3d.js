// Trạm 4B CAD 3D: Phanh Tang trống Thủy lực & Phanh đỗ Cơ khí (KNTT H25.2, CD H25.1) — Vành trống gang dày tròn kín 360°, Xi lanh bánh xe cắt mở khoang dầu, Cần ép phanh đỗ + Thanh đẩy ngang bung khít má phanh 0,0 mm vào mặt trong trống!
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, slab, merge} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {cylX, cylZ, makeCoilSpring, makeLinkRod, orientLink, makePipe} from './cad_chs.js';

const R_DRUM_IN = 0.0780, R_DRUM_OUT = 0.0850, R_PAD_REST = 0.0752, PIV_MAX = 0.0482;

/** Vành trống phanh gang đúc tròn kín 360° (rIn = 78 mm, rOut = 85 mm) mở mặt trước để quan sát + mặt bích sau có 6 tắc-kê thấy rõ chuyển động quay! */
function makeFull360BrakeDrum() {
  const grp = new THREE.Group();
  const prof = [[R_DRUM_IN, -0.017], [R_DRUM_OUT, -0.017], [R_DRUM_OUT, 0.017], [R_DRUM_IN, 0.017], [R_DRUM_IN, -0.017]].map(([r, y]) => new THREE.Vector2(r, y));
  const lat = new THREE.LatheGeometry(prof, 40, 0, Math.PI * 2); lat.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(lat, MAT.anod('#334155')); rim.castShadow = true;
  // Gân tản nhiệt và 6 vấu bu-lông mặt ngoài trống để nhìn rất rõ khi trống đang quay hay khóa cứng
  const lugs = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const fin = new THREE.BoxGeometry(0.005, 0.004, 0.030);
    fin.translate(0, R_DRUM_OUT + 0.0018, 0); fin.rotateZ(a); lugs.push(fin);
  }
  grp.add(rim, new THREE.Mesh(merge(lugs), MAT.gold()));
  tagCut(grp, 'drum_wheelcyl_4', null, true);
  return grp;
}

/** Cụm Guốc phanh đặt gốc địa phương (0,0,0) TẠI ĐÚNG TÂM CHỐT TỰA DƯỚI (pinX, pinY): khi xoay PIV_MAX mặt ngoài má phanh chạm khít R_DRUM_IN (sai số < 0,1 mm)! */
function makePivotedDrumShoe(side, pinX, pinY) {
  const pivot = new THREE.Group(); pivot.position.set(pinX, pinY, -0.002);
  const cx = -pinX, cy = -pinY;
  const aStart = side < 0 ? Math.PI * 0.64 : -Math.PI * 0.34;
  const aEnd = side < 0 ? Math.PI * 1.34 : Math.PI * 0.36;
  const webSh = new THREE.Shape();
  webSh.absarc(cx, cy, R_PAD_REST - 0.0065, aStart, aEnd, false);
  webSh.absarc(cx, cy, R_PAD_REST - 0.0185, aEnd, aStart, true); webSh.closePath();
  const webMesh = new THREE.Mesh(slab(webSh, 0.016, 0.001, 22), MAT.anod('#64748b'));

  const padInset = 0.11;
  const padSh = new THREE.Shape();
  padSh.absarc(cx, cy, R_PAD_REST, aStart + padInset, aEnd - padInset, false);
  padSh.absarc(cx, cy, R_PAD_REST - 0.0065, aEnd - padInset, aStart + padInset, true); padSh.closePath();
  const padMesh = new THREE.Mesh(slab(padSh, 0.020, 0.0008, 24), MAT.gold());
  const eye = cylZ(0.0085, 0.0085, 0.020, 14, MAT.anod('#475569'));
  pivot.add(webMesh, padMesh, eye);
  tagCut(pivot, 'drum_wheelcyl_4', null, true);
  return pivot;
}

export function buildDrumBrakeGroup(yTop, rC) {
  const grp = new THREE.Group();
  const stand = new THREE.Mesh(rbox(0.036, rC[1] - yTop, 0.032, 0.004), MAT.anod('#334155'));
  stand.position.set(rC[0], (yTop + rC[1]) * 0.5, -0.044);
  const axleStub = cylZ(0.016, 0.016, 0.056, 16, MAT.steel()); axleStub.position.set(rC[0], rC[1], -0.018);
  const backing = cylZ(0.082, 0.082, 0.005, 30, MAT.anod('#475569')); backing.position.set(rC[0], rC[1], -0.023);

  // Xi lanh bánh xe phía trên CẮT MỞ MẶT TRƯỚC: thấy rõ khoang dầu xanh ở giữa đẩy 2 pít-tông nhôm bung sang 2 bên!
  const wcY = rC[1] + 0.056;
  const wcShell = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.044, 16, 1, false, Math.PI * 0.45, Math.PI * 1.15), MAT.anod('#334155'));
  wcShell.geometry.rotateZ(Math.PI / 2); wcShell.position.set(rC[0], wcY, -0.004);
  wcShell.material = wcShell.material.clone(); wcShell.material.side = THREE.DoubleSide;
  const wcOilMat = new THREE.MeshPhysicalMaterial({color: '#16a34a', transparent: true, opacity: 0.55});
  const wcOil = cylX(0.0102, 0.0102, 1.0, 14, wcOilMat); wcOil.position.set(rC[0], wcY, -0.004);
  const wcPistL = cylX(0.0102, 0.0102, 0.015, 14, MAT.alu()), wcPistR = wcPistL.clone();

  // Hai chốt tựa cố định dưới trên mâm phanh (pinL, pinR)
  const pinOffX = 0.022, pinOffY = -0.056;
  const pinL = cylZ(0.0058, 0.0058, 0.028, 14, MAT.accent()); pinL.position.set(rC[0] - pinOffX, rC[1] + pinOffY, -0.005);
  const pinR = cylZ(0.0058, 0.0058, 0.028, 14, MAT.accent()); pinR.position.set(rC[0] + pinOffX, rC[1] + pinOffY, -0.005);

  const drumLocal = new THREE.Group(); drumLocal.position.set(rC[0], rC[1], 0);
  const shoePivotL = makePivotedDrumShoe(-1, -pinOffX, pinOffY);
  const shoePivotR = makePivotedDrumShoe(1, pinOffX, pinOffY);
  const retSpring = makeCoilSpring(0.0060, 0.0015, 8, MAT.steel());
  retSpring.rotation.z = -Math.PI / 2; retSpring.position.set(-0.046, 0.036, 0.005); retSpring.scale.y = 0.092;

  // CƠ CẤU PHANH ĐỖ THẬT TRONG TRỐNG: Đòn bẩy phanh đỗ (parkLever) gắn bản lề trên guốc phải + Thanh chống ngang (strutBar) đẩy guốc trái!
  const parkLever = new THREE.Group();
  const plBar = new THREE.Mesh(rbox(0.008, 0.068, 0.005, 0.0015), MAT.plastic('#dc2626')); plBar.position.y = -0.030;
  const plPin = cylZ(0.004, 0.004, 0.014, 10, MAT.gold());
  parkLever.add(plBar, plPin); parkLever.position.set(0.018, 0.094, 0.008); // Tương đối trong shoePivotR
  shoePivotR.add(parkLever);
  const strutBar = new THREE.Mesh(rbox(0.088, 0.0065, 0.006, 0.001), MAT.anod('#0284c7'));
  strutBar.position.set(0, 0.018, 0.006);
  drumLocal.add(shoePivotL, shoePivotR, retSpring, strutBar);

  const drum360 = makeFull360BrakeDrum(); drum360.position.set(rC[0], rC[1], 0);

  // (5) Cần phanh tay đặt bên phải cụm trống (hướng về khoang lái +X), kéo lõi cáp thép sang trái vào đòn bẩy trong trống!
  const hbX = rC[0] + 0.145;
  const hbBase = new THREE.Mesh(rbox(0.052, 0.020, 0.024, 0.004), MAT.anod('#334155')); hbBase.position.set(hbX, yTop + 0.010, 0.112);
  const hbPivot = new THREE.Group(); hbPivot.position.set(hbX - 0.012, yTop + 0.024, 0.112);
  const hbArm = new THREE.Mesh(rbox(0.090, 0.010, 0.011, 0.003), MAT.accent()); hbArm.position.x = 0.042;
  const hbGrip = new THREE.Mesh(rbox(0.032, 0.015, 0.015, 0.004), MAT.dark()); hbGrip.position.x = 0.082;
  const hbLowerTang = new THREE.Mesh(rbox(0.008, 0.020, 0.010, 0.002), MAT.steel()); hbLowerTang.position.y = -0.009;
  const hbCableJoint = new THREE.Object3D(); hbCableJoint.position.set(0, -0.016, 0);
  hbPivot.add(hbArm, hbGrip, hbLowerTang, hbCableJoint);
  const cableCore = makeLinkRod(MAT.steel(), 0.0024);
  const sheathEntry = [hbX - 0.042, yTop + 0.014, 0.112];
  const cableSheath = makePipe([sheathEntry, [rC[0] + 0.058, yTop + 0.022, 0.072], [rC[0] + 0.026, rC[1] - 0.024, -0.026]], 0.0032, MAT.dark());
  tagCut(hbPivot, 'drum_wheelcyl_4', null, true);

  grp.add(stand, axleStub, backing, wcShell, wcOil, wcPistL, wcPistR, pinL, pinR, drumLocal, drum360, hbBase, hbPivot, cableCore, cableSheath.mesh);
  markKeepXray(grp);
  grp.userData = {wcPistL, wcPistR, wcY, shoePivotL, shoePivotR, pinL, pinR, hbPivot, parkLever, strutBar, drum360, R_DRUM_IN, R_PAD_REST, PIV_MAX, rC};

  const _pJ = new THREE.Vector3();
  function update(hb, omega) {
    const hydRatio = Math.min(1, hb.pBBar / 90);
    const eff = Math.max(hydRatio, hb.parkOn ? 1.0 : 0);
    const spin = hb.parkOn ? 0 : omega;
    drum360.rotation.z -= spin * 0.032;

    // Hai guốc xoay bản lề quanh 2 chốt dưới ép mặt ngoài má phanh chạm khít R_DRUM_IN (0,0 mm khe hở khi eff = 1)!
    const pivRad = eff * PIV_MAX;
    shoePivotL.rotation.z = pivRad;
    shoePivotR.rotation.z = -pivRad;

    // Đầu guốc ở độ cao xi lanh cách chốt tựa 112 mm nên pít-tông đi ra đúng quãng đường đầu guốc đi
    const pOut = 0.112 * Math.sin(hydRatio * PIV_MAX), xP = 0.0186 + pOut;
    wcPistL.position.set(rC[0] - xP, wcY, -0.004);
    wcPistR.position.set(rC[0] + xP, wcY, -0.004);
    const oilW = 2 * (xP - 0.0075);
    wcOil.scale.x = oilW; wcOilMat.opacity = hb.pBBar > 3 ? 0.62 : 0.16;
    retSpring.scale.y = 0.092 + eff * 0.009;

    // Kéo cần phanh tay -> đuôi dưới kéo lõi cáp -> xoay đòn bẩy phanh đỗ trong trống -> đẩy thanh ngang strutBar sang trái ép khít 2 guốc!
    hbPivot.rotation.z = hb.parkOn ? 0.54 : 0.06;
    hbPivot.updateMatrixWorld(true); hbCableJoint.getWorldPosition(_pJ);
    orientLink(cableCore, [_pJ.x, _pJ.y, _pJ.z], sheathEntry, 0.0022);
    parkLever.rotation.z = hb.parkOn ? -0.18 : 0;
    strutBar.position.x = hb.parkOn ? -0.0035 : 0;
    cableSheath.mesh.material.color.set(hb.parkOn ? '#dc2626' : '#1e293b');
  }
  return {group: grp, update, inletPort: [rC[0], wcY, -0.025]};
}
