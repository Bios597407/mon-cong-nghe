// Trạm 2 (Phần B) CAD 3D: Giảm chấn Thủy lực Ống kép Cắt bổ 180° (Twin-Tube Shock Absorber · Hình 23.7b KNTT & Cánh Diều tr.118).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutCylChamber, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylZ, makeCoilSpring, makePipe, makeFlowStream} from './cad_chs.js';
import {computeSuspState} from './kinematics_sim.js';

export function buildDamperCutaway() {
  const g = new THREE.Group();
  const basePlate = new THREE.Mesh(rbox(0.54, 0.020, 0.30, 0.005), MAT.dark());
  basePlate.position.set(0, Y0 + 0.010, 0); basePlate.userData.keepXray = true;
  const col = new THREE.Mesh(rbox(0.026, 0.34, 0.026, 0.004), MAT.anod('#475569'));
  col.position.set(-0.20, Y0 + 0.18, -0.06);
  const topArm = new THREE.Mesh(rbox(0.24, 0.016, 0.05, 0.003), MAT.anod('#475569'));
  topArm.position.set(-0.09, Y0 + 0.34, -0.03);
  g.add(basePlate, col, topArm);

  // Vỏ ống dự trữ ngoài & ống công tác trong cắt mở 180° (gờ đỏ #b91c1c chuẩn kỹ thuật)
  const botMount = cylZ(0.016, 0.016, 0.024, 16, MAT.dark());
  botMount.position.set(0, Y0 + 0.032, 0);
  const outerTube = makeCutCylChamber(0.044, 0.038, 0.17, MAT.anod('#334155'), Math.PI * 0.50, Math.PI * 1.00);
  outerTube.position.set(0, Y0 + 0.130, 0);
  const innerTube = makeCutCylChamber(0.029, 0.024, 0.15, MAT.steel(), Math.PI * 0.50, Math.PI * 1.00);
  innerTube.position.set(0, Y0 + 0.125, 0);
  const sealCap = makeCutCylChamber(0.045, 0.010, 0.016, MAT.anod('#dc2626'), Math.PI * 0.45, Math.PI * 1.10);
  sealCap.position.set(0, Y0 + 0.214, 0);
  tagCut(outerTube, 'twin_damper_2', null, true); tagCut(innerTube, 'twin_damper_2', null, true);
  g.add(botMount, outerTube, innerTube, sealCap);

  // Khoang dầu & Cụm van đáy (Foot Valve) giữa ống trong và ống dự trữ ngoài
  const oilMat = new THREE.MeshPhysicalMaterial({color: '#0ea5e9', transparent: true, opacity: 0.34, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide});
  const oilChamber = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.13, 22, 1, false, Math.PI * 0.55, Math.PI * 0.90), oilMat);
  oilChamber.position.set(0, Y0 + 0.115, 0); oilChamber.userData.keepXray = true;
  const footValve = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.014, 18), MAT.gold());
  footValve.position.set(0, Y0 + 0.056, 0); footValve.userData.part = 'twin_damper_2'; footValve.userData.keepXray = true;
  g.add(oilChamber, footValve);

  // Cụm Cần Pít-tông + Pít-tông Van tiết lưu Nén/Trả + Lò xo bao ngoài tham chiếu
  const pistGrp = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 16), MAT.alu());
  rod.position.y = 0.072;
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.018, 20), MAT.gold());
  const shimTop = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.003, 18), MAT.accent());
  shimTop.position.y = 0.011;
  const shimBot = shimTop.clone(); shimBot.position.y = -0.011;
  const topEye = cylZ(0.014, 0.014, 0.020, 16, MAT.dark()); topEye.position.y = 0.145;
  pistGrp.add(rod, head, shimTop, shimBot, topEye);
  tagCut(pistGrp, 'twin_damper_2', null, true);

  const spring = makeCoilSpring(0.054, 0.0042, 6, MAT.anod('#f97316'));
  tagCut(spring, 'coil_spring_1', null, true);
  g.add(pistGrp, spring);

  // Dòng dầu tiết lưu qua pít-tông & van đáy
  const pPist = makePipe([[0, Y0 + 0.10, 0.014], [0.016, Y0 + 0.135, 0.016], [0, Y0 + 0.17, 0.014]], 0.002, MAT.glass('#38bdf8'), 12);
  pPist.mesh.visible = false;
  const pFoot = makePipe([[0, Y0 + 0.062, 0.015], [0.032, Y0 + 0.052, 0.012], [0.034, Y0 + 0.095, 0.010]], 0.002, MAT.glass('#f97316'), 12);
  pFoot.mesh.visible = false;
  const flPist = makeFlowStream(pPist.curve, 6, 0.0035, '#0284c7');
  const flFoot = makeFlowStream(pFoot.curve, 6, 0.0035, '#ea580c');
  g.add(pPist.mesh, pFoot.mesh, flPist.mesh, flFoot.mesh);

  // Mô hình bảng đo biên độ dao động tắt dần ngay bên phải
  const meterPost = new THREE.Mesh(rbox(0.09, 0.19, 0.014, 0.003), MAT.shell('#f8fafc'));
  meterPost.position.set(0.18, Y0 + 0.115, -0.02);
  const meterNeedle = new THREE.Mesh(rbox(0.065, 0.008, 0.018, 0.002), MAT.accent());
  meterNeedle.position.set(0.18, Y0 + 0.115, -0.01);
  g.add(meterPost, meterNeedle); markKeepXray(g);

  function update(S, T) {
    const sp = computeSuspState(S, T);
    const stroke = (sp.damperStrokeMm / 1000) * 0.65;
    const py = Y0 + 0.135 + stroke;
    pistGrp.position.set(0, py, 0);
    spring.position.set(0, Y0 + 0.055, 0);
    spring.scale.y = Math.max(0.08, (py + 0.135) - (Y0 + 0.055));
    oilMat.color.set(sp.worn ? '#94a3b8' : stroke < 0 ? '#f97316' : '#0284c7');
    oilMat.opacity = sp.worn ? 0.18 : 0.38;
    flPist.update(T * (stroke >= 0 ? 1.4 : -1.4), !sp.worn, stroke < 0 ? '#f97316' : '#0284c7', 1);
    flFoot.update(T * 1.2, !sp.worn && stroke < 0, '#dc2626', 1);
    meterNeedle.position.y = Y0 + 0.12 + (sp.osc * (sp.worn ? 0.065 : 0.025));
    meterNeedle.material.color.set(sp.worn ? '#dc2626' : '#16a34a');
  }
  return {group: g, update};
}
