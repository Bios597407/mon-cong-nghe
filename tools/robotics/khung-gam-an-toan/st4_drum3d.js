// Trạm 4B CAD 3D: Cơ cấu Phanh Tang trống Thủy lực chuẩn động học (2 guốc xoay bản lề quanh 2 chốt tựa dưới, 2 pít-tông, má phanh tách biệt & Phanh đỗ có cáp kéo thật).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, slab} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {cylX, cylZ, makeCoilSpring, makePipe} from './cad_chs.js';

/** Tạo 1 cụm guốc phanh đặt gốc địa phương (0,0,0) TẠI ĐÚNG TÂM CHỐT TỰA DƯỚI (pinX, pinY) → xoay quanh Z không bao giờ rời chốt! */
function makePivotedDrumShoe(side, pinX, pinY) {
  const pivot = new THREE.Group();
  pivot.position.set(pinX, pinY, -0.004);
  // Mọi cung tròn vẽ quanh tâm trống địa phương (-pinX, -pinY)
  const cx = -pinX, cy = -pinY;
  const aStart = side < 0 ? Math.PI * 0.64 : -Math.PI * 0.34;
  const aEnd = side < 0 ? Math.PI * 1.34 : Math.PI * 0.36;

  // Xương guốc thép (steel web) r = 0.056..0.068
  const webSh = new THREE.Shape();
  webSh.absarc(cx, cy, 0.068, aStart, aEnd, false);
  webSh.absarc(cx, cy, 0.055, aEnd, aStart, true);
  webSh.closePath();
  const webMesh = new THREE.Mesh(slab(webSh, 0.018, 0.001, 20), MAT.anod('#64748b'));

  // Lớp má phanh ma sát tách biệt (friction lining) r = 0.0685..0.0755 dán mặt ngoài guốc
  const padSh = new THREE.Shape();
  const padInset = 0.12;
  padSh.absarc(cx, cy, 0.0755, aStart + padInset, aEnd - padInset, false);
  padSh.absarc(cx, cy, 0.0685, aEnd - padInset, aStart + padInset, true);
  padSh.closePath();
  const padMesh = new THREE.Mesh(slab(padSh, 0.022, 0.0008, 20), MAT.gold());

  // Tai chốt bản lề ôm khít chốt tựa tại (0, 0, 0)
  const eye = cylZ(0.009, 0.009, 0.020, 14, MAT.anod('#475569'));
  pivot.add(webMesh, padMesh, eye);
  tagCut(pivot, 'drum_wheelcyl_4', null, true);
  return pivot;
}

export function buildDrumBrakeGroup(yTop, rC) {
  const grp = new THREE.Group();
  // Trụ đỡ trục cầu & mâm phanh đứng vững trên mặt bệ (0% bay lơ lửng!)
  const stand = new THREE.Mesh(rbox(0.036, rC[1] - yTop, 0.032, 0.004), MAT.anod('#334155'));
  stand.position.set(rC[0], (yTop + rC[1]) * 0.5, -0.042);
  const axleStub = cylZ(0.016, 0.016, 0.056, 16, MAT.steel());
  axleStub.position.set(rC[0], rC[1], -0.016);
  const backing = cylZ(0.088, 0.088, 0.006, 28, MAT.anod('#475569'));
  backing.position.set(rC[0], rC[1], -0.024);

  // Xi lanh bánh xe (đỉnh trên rC + 0.056) có vỏ cắt mở + 2 pít-tông nhôm trượt bung 2 phía đẩy đầu guốc
  const wcY = rC[1] + 0.056;
  const wCylBody = cylX(0.013, 0.013, 0.042, 16, MAT.anod('#334155')); wCylBody.position.set(rC[0], wcY, -0.005);
  const wcPistL = cylX(0.0095, 0.0095, 0.020, 14, MAT.alu()); wcPistL.position.set(rC[0] - 0.020, wcY, -0.005);
  const wcPistR = cylX(0.0095, 0.0095, 0.020, 14, MAT.alu()); wcPistR.position.set(rC[0] + 0.020, wcY, -0.005);

  // Hai chốt tựa cố định dưới trên mâm phanh (pinL, pinR) — TÂM XOAY BẢN LỀ CỦA 2 GUỐC PHANH!
  const pinOffX = 0.022, pinOffY = -0.056;
  const pinL = cylZ(0.006, 0.006, 0.030, 14, MAT.accent()); pinL.position.set(rC[0] - pinOffX, rC[1] + pinOffY, -0.006);
  const pinR = cylZ(0.006, 0.006, 0.030, 14, MAT.accent()); pinR.position.set(rC[0] + pinOffX, rC[1] + pinOffY, -0.006);

  const drumLocal = new THREE.Group(); drumLocal.position.set(rC[0], rC[1], 0);
  const shoePivotL = makePivotedDrumShoe(-1, -pinOffX, pinOffY);
  const shoePivotR = makePivotedDrumShoe(1, pinOffX, pinOffY);
  // Lò xo xoắn hồi vị nằm ngang kéo 2 guốc khép lại khi nhả phanh
  const retSpring = makeCoilSpring(0.0065, 0.0016, 8, MAT.steel());
  retSpring.rotation.z = -Math.PI / 2; retSpring.position.set(-0.048, 0.034, 0.004); retSpring.scale.y = 0.096;
  // Thanh giằng ngang phanh đỗ nối sang cần ép phanh đỗ
  const strutBar = new THREE.Mesh(rbox(0.092, 0.006, 0.006, 0.001), MAT.anod('#0284c7'));
  strutBar.position.set(0, 0.016, 0.002);
  drumLocal.add(shoePivotL, shoePivotR, retSpring, strutBar);

  // Trống phanh cắt mở 160° quay đồng trục ngoài 2 má phanh
  const drumShell = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.084, 0.038, 30, 1, true, Math.PI * 0.55, Math.PI * 1.15), MAT.glass('#334155'));
  drumShell.geometry.rotateX(Math.PI / 2); drumShell.position.set(rC[0], rC[1], 0.002);

  // (5) Cụm Cần phanh đỗ (Handbrake lever trên giá console + cáp kéo chạy vào sau mâm phanh, chuyển động thật khi kéo!)
  const hbBase = new THREE.Mesh(rbox(0.056, 0.022, 0.026, 0.004), MAT.anod('#334155'));
  hbBase.position.set(0.00, yTop + 0.011, 0.115);
  const hbPivot = new THREE.Group(); hbPivot.position.set(-0.015, yTop + 0.022, 0.115);
  const hbArm = new THREE.Mesh(rbox(0.095, 0.011, 0.012, 0.003), MAT.accent()); hbArm.position.x = 0.045;
  const hbGrip = new THREE.Mesh(rbox(0.034, 0.016, 0.016, 0.004), MAT.dark()); hbGrip.position.x = 0.088;
  hbPivot.add(hbArm, hbGrip);
  const parkCable = makePipe([[0.012, yTop + 0.016, 0.115], [0.095, yTop + 0.024, 0.085], [rC[0] + 0.025, rC[1] - 0.025, -0.028]], 0.0030, MAT.dark());
  tagCut(hbPivot, 'drum_wheelcyl_4', null, true);

  grp.add(stand, axleStub, backing, wCylBody, wcPistL, wcPistR, pinL, pinR, drumLocal, drumShell, hbBase, hbPivot, parkCable.mesh);
  markKeepXray(grp);
  grp.userData = {shoePivotL, shoePivotR, pinL, pinR, hbPivot, wcPistL, wcPistR};

  function update(hb, omega) {
    // Khóa cứng trống khi kéo phanh đỗ hoặc đạp phanh mạnh
    const eff = Math.min(1, (hb.pBBar / 95) + (hb.parkOn ? 0.65 : 0));
    const spin = hb.parkOn ? 0 : omega;
    drumShell.rotation.z -= spin * 0.03;
    // Hai guốc XOAY BẢN LỀ QUANH 2 CHỐT DƯỚI (gốc tọa độ 0,0 tại chốt → không bao giờ trượt rời khỏi chốt!)
    const pivRad = eff * 0.068; // ~3,9° bung mở đầu trên ra ép khít vào mặt trong trống phanh!
    shoePivotL.rotation.z = pivRad;
    shoePivotR.rotation.z = -pivRad;
    const pOut = (hb.pBBar / 95) * 0.007;
    wcPistL.position.x = rC[0] - 0.020 - pOut;
    wcPistR.position.x = rC[0] + 0.020 + pOut;
    retSpring.scale.y = 0.096 + eff * 0.012;
    // Cần phanh đỗ nâng lên 32° thật khi kích hoạt Phanh đỗ!
    hbPivot.rotation.z = hb.parkOn ? 0.56 : 0.06;
    parkCable.mesh.material.color.set(hb.parkOn ? '#dc2626' : '#1e293b');
  }
  return {group: grp, update, inletPort: [rC[0], wcY, -0.026]};
}
