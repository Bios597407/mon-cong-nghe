// Trạm 3B CAD 3D: Cơ cấu Đòn quay đứng & Hình thang lái Ackermann 11 chi tiết chuẩn CD Hình 25.3 (đủ đòn quay ngang 6 & 2 đòn bên 8 hội tụ tâm cầu sau).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {cylX, makeLinkRod, orientLink} from './cad_chs.js';

export function buildPitman11Group(yTop, zFront, kpX) {
  const grp = new THREE.Group();
  const yAx = yTop + 0.056;
  // (10) Dầm cầu dẫn hướng chữ I đặt nối 2 chốt khớp chuyển hướng (7) tại z = zFront
  const axleBeam = new THREE.Mesh(rbox(kpX * 2 - 0.012, 0.014, 0.016, 0.002), MAT.anod('#475569'));
  axleBeam.position.set(0, yAx - 0.004, zFront);
  const railL = new THREE.Mesh(rbox(0.016, 0.016, 0.25, 0.002), MAT.anod('#334155')); railL.position.set(-0.088, yTop + 0.094, zFront + 0.135);
  const railR = railL.clone(); railR.position.x = 0.088;
  const railPostL = new THREE.Mesh(rbox(0.016, 0.088, 0.016, 0.002), MAT.anod('#334155')); railPostL.position.set(-0.088, yTop + 0.044, zFront + 0.245);
  const railPostR = railPostL.clone(); railPostR.position.x = 0.088;
  const railPostF = new THREE.Mesh(rbox(0.016, 0.036, 0.016, 0.002), MAT.anod('#334155')); railPostF.position.set(-0.088, yTop + 0.072, zFront + 0.025);
  const railPostFR = railPostF.clone(); railPostFR.position.x = 0.088;
  grp.add(axleBeam, railL, railR, railPostL, railPostR, railPostF, railPostFR);

  // (3) Hộp Cơ cấu lái bắt cứng lên dầm dọc trái (x = -0.088, z = zFront + 0.115 — KHÔNG lơ lửng!)
  const gearBox = new THREE.Mesh(rbox(0.038, 0.040, 0.044, 0.005), MAT.anod('#1e293b'));
  gearBox.position.set(-0.088, yTop + 0.094, zFront + 0.115);
  const outShaft = cylX(0.0065, 0.0065, 0.020, 12, MAT.steel());
  outShaft.position.set(-0.092, yTop + 0.094, zFront + 0.115);
  grp.add(gearBox, outShaft);

  // (4) Đòn quay đứng (Pitman arm) + (5) Đòn kéo dọc (Drag link) + (9) Đòn ngang (Tie rod hình thang lái)
  const pitman = makeLinkRod(MAT.accent(), 0.0058);
  const dragLink = makeLinkRod(MAT.gold(), 0.0052);
  const tieRod = makeLinkRod(MAT.plastic('#0284c7'), 0.0055);
  tagCut(gearBox, 'ackermann_trap_89', null, true);
  tagCut(pitman, 'ackermann_trap_89', null, true);
  tagCut(dragLink, 'ackermann_trap_89', null, true);
  tagCut(tieRod, 'ackermann_trap_89', null, true);
  grp.add(pitman, dragLink, tieRod);
  markKeepXray(grp);

  // Tọa độ đầu trên trục vào hộp lái để khớp các-đăng nối từ trục lái xuống
  const boxInTop = [-0.088, yTop + 0.114, zFront + 0.125];

  function update(st, pSteerArm6, pTrapL, pTrapR) {
    // Theo CD tr.119: quay vành lái sang TRÁI (raw < 0) → đầu dưới đòn quay đứng (4) dịch chuyển VỀ PHÍA TRƯỚC (-Z)
    // → đòn kéo dọc (5) kéo/đẩy đầu đòn quay ngang (6) về phía trước (-Z) → khớp trái xoay ngược chiều kim đồng hồ (rẽ trái)
    // → đòn ngang (9) dịch sang PHẢI (+X) kéo khớp phải rẽ trái cùng chiều!
    const pitBase = [-0.091, yTop + 0.094, zFront + 0.115];
    // Đòn kéo dọc dài không đổi: tìm góc đòn quay đứng sao cho đầu đòn cách đầu đòn quay ngang đúng LK
    const pitLen = 0.036, LK = 0.1168, dau = (a) => [-0.091, pitBase[1] - Math.cos(a) * pitLen, pitBase[2] + Math.sin(a) * pitLen];
    let a = -1.2, b = 1.2; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, p = dau(m); if (Math.hypot(p[0] - pSteerArm6[0], p[1] - pSteerArm6[1], p[2] - pSteerArm6[2]) < LK) a = m; else b = m; }
    const pPitTip = dau((a + b) / 2);
    orientLink(pitman, pitBase, pPitTip, 0.0048);
    orientLink(dragLink, pPitTip, pSteerArm6, 0.0040);
    orientLink(tieRod, pTrapL, pTrapR, 0.0046);
  }
  return {group: grp, update, boxInTop};
}
