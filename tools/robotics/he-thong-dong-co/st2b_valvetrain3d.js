// Trạm 2B (3D Cắt dọc CAD): Bài 19 Cơ cấu Phối khí Xupap treo (Hình 19.6 KNTT · Cánh Diều H19.8) vs Xupap đặt (Hình 19.7 KNTT).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, slab} from '../kit/shapes.js';
import {Y0, tagPart, latY, makeGear, makeHelix, makePiston, makeConRod, makeCrankThrow, poseSliderCrank, makePoppetValve, makeBelt} from './cad_parts.js';

function makeCamLobe(rb = 0.011, lift = 0.012, thick = 0.014) {
  const s = new THREE.Shape();
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a);
    const l = Math.max(0, y) ** 2.4 * lift, r = rb + l;
    i ? s.lineTo(r * x, r * y) : s.moveTo(r * x, r * y);
  }
  s.closePath();
  const m = new THREE.Mesh(slab(s, thick, 0.001, 6), MAT.accent());
  m.castShadow = true; m.userData.keepXray = true;
  return m;
}

export function buildValvetrainRig() {
  const g = new THREE.Group();
  const R = 0.016, L = 0.056, yc = Y0 + 0.064;

  // ================= TRÁI (x = -0.195): XUPAP TREO (Cam -> Con đội -> Đũa đẩy -> Cần mở -> Xupap nắp máy) =================
  const gOhv = new THREE.Group(); gOhv.position.set(-0.195, 0, 0);
  const b1 = new THREE.Mesh(rbox(0.24, 0.018, 0.16, 0.004), MAT.dark()); b1.position.set(0, Y0 + 0.009, 0); gOhv.add(b1);
  const blk1 = new THREE.Mesh(rbox(0.18, 0.145, 0.036, 0.005), MAT.anod('#475569')); blk1.position.set(0, Y0 + 0.090, -0.026); gOhv.add(blk1);
  const cyl1 = latY([[0.024, 0.026], [0.032, 0.026], [0.032, 0.105], [0.024, 0.105]], 28, Math.PI * 0.15, Math.PI * 1.7, MAT.steel());
  cyl1.position.set(0.032, yc, 0); gOhv.add(cyl1);
  const head1 = new THREE.Mesh(rbox(0.13, 0.032, 0.088, 0.005), MAT.alu()); head1.position.set(0.015, Y0 + 0.185, -0.012); gOhv.add(head1);

  const crk1 = makeCrankThrow(R, 0.018); crk1.position.set(0.032, yc, 0);
  const crkG1 = makeGear(0.018, 0.012, 12, MAT.steel(), 0.006); crkG1.position.set(0.032, yc, 0.022);
  const rod1 = makeConRod(L, 0.010, 0.007, 0.007);
  const pis1 = makePiston({r: 0.023, h: 0.030});
  const camG1 = makeGear(0.034, 0.012, 24, MAT.gold(), 0.007); camG1.position.set(-0.048, Y0 + 0.070, 0.022);
  const lobe1 = makeCamLobe(0.012, 0.013, 0.012); lobe1.position.set(-0.048, Y0 + 0.070, 0.004);
  const chain1 = makeBelt(0.032, yc, 0.018, -0.048, Y0 + 0.070, 0.034, 0.022, 0.0026, MAT.dark());
  gOhv.add(crk1, crkG1, rod1, pis1, camG1, lobe1, chain1);

  const tap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.022, 16), MAT.steel());
  const push1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 0.128, 12), MAT.glossy('#f97316'));
  const rkr1 = new THREE.Group(); rkr1.position.set(-0.006, Y0 + 0.244, 0.004);
  const rArm = new THREE.Mesh(rbox(0.094, 0.012, 0.014, 0.004), MAT.alu());
  const rPivot = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.028, 14), MAT.dark()); rPivot.rotation.x = Math.PI / 2;
  const rPost = new THREE.Mesh(rbox(0.016, 0.046, 0.016, 0.003), MAT.steel()); rPost.position.set(-0.006, Y0 + 0.222, -0.012);
  rkr1.add(rArm, rPivot);
  const v1 = makePoppetValve(0.012, 0.056, '#16a34a');
  const sp1 = makeHelix(0.0085, 0.0016, 5, 0.034, MAT.steel());
  gOhv.add(tap1, push1, rkr1, rPost, v1, sp1);
  tagPart(gOhv, 'ohv_rocker', 'prog'); g.add(gOhv);

  // ================= PHẢI (x = +0.195): XUPAP ĐẶT (Cam -> Con đội đẩy trực tiếp Xupap trong thân máy) =================
  const gSv = new THREE.Group(); gSv.position.set(0.195, 0, 0);
  const b2 = new THREE.Mesh(rbox(0.24, 0.018, 0.16, 0.004), MAT.dark()); b2.position.set(0, Y0 + 0.009, 0); gSv.add(b2);
  const blk2 = new THREE.Mesh(rbox(0.18, 0.145, 0.036, 0.005), MAT.anod('#334155')); blk2.position.set(0, Y0 + 0.090, -0.026); gSv.add(blk2);
  const cyl2 = latY([[0.024, 0.026], [0.032, 0.026], [0.032, 0.105], [0.024, 0.105]], 28, Math.PI * 0.15, Math.PI * 1.7, MAT.steel());
  cyl2.position.set(0.032, yc, 0); gSv.add(cyl2);
  const head2 = new THREE.Mesh(rbox(0.145, 0.024, 0.088, 0.005), MAT.alu()); head2.position.set(-0.005, Y0 + 0.180, -0.010); gSv.add(head2);

  const crk2 = makeCrankThrow(R, 0.018); crk2.position.set(0.032, yc, 0);
  const crkG2 = makeGear(0.018, 0.012, 12, MAT.steel(), 0.006); crkG2.position.set(0.032, yc, 0.022);
  const rod2 = makeConRod(L, 0.010, 0.007, 0.007);
  const pis2 = makePiston({r: 0.023, h: 0.030});
  const camG2 = makeGear(0.034, 0.012, 24, MAT.gold(), 0.007); camG2.position.set(-0.022, Y0 + 0.068, 0.022);
  const lobe2 = makeCamLobe(0.012, 0.013, 0.012); lobe2.position.set(-0.022, Y0 + 0.068, 0.004);
  gSv.add(crk2, crkG2, rod2, pis2, camG2, lobe2);

  const tap2 = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.024, 16), MAT.steel());
  const guide2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.036, 16, 1, false, Math.PI * 0.2, Math.PI * 1.6), MAT.anod('#64748b'));
  guide2.material.side = THREE.DoubleSide; guide2.position.set(-0.022, Y0 + 0.128, 0.004);
  const v2 = makePoppetValve(0.012, 0.056, '#0284c7'); v2.rotation.z = Math.PI;
  const sp2 = makeHelix(0.009, 0.0016, 5, 0.034, MAT.steel());
  gSv.add(tap2, guide2, v2, sp2);
  tagPart(gSv, 'sv_direct', 'prog'); g.add(gSv);

  function update(S) {
    const a720 = S.prog * Math.PI * 4, camA = a720 * 0.5;
    crkG1.rotation.z = -a720; camG1.rotation.z = camA; lobe1.rotation.z = camA;
    poseSliderCrank(a720, R, L, yc, 0, crk1, rod1, pis1);
    pis1.position.x = 0.032; rod1.position.x += 0.032;

    crkG2.rotation.z = -a720; camG2.rotation.z = -camA; lobe2.rotation.z = -camA;
    poseSliderCrank(a720, R, L, yc, 0, crk2, rod2, pis2);
    pis2.position.x = 0.032; rod2.position.x += 0.032;

    const lift = Math.max(0, Math.cos(camA)) ** 2.2 * 0.013;
    tap1.position.set(-0.048, Y0 + 0.092 + lift, 0.004);
    push1.position.set(-0.048, Y0 + 0.166 + lift, 0.004);
    rkr1.rotation.z = -lift * 16;
    v1.position.set(0.032, Y0 + 0.172 - lift * 0.85, 0.004);
    sp1.position.set(0.032, Y0 + 0.194, 0.004); sp1.scale.y = Math.max(0.45, 1 - lift * 22);

    tap2.position.set(-0.022, Y0 + 0.090 + lift, 0.004);
    v2.position.set(-0.022, Y0 + 0.158 + lift, 0.004);
    sp2.position.set(-0.022, Y0 + 0.114 + lift * 0.4, 0.004); sp2.scale.y = Math.max(0.45, 1 - lift * 22);
  }
  return {group: g, update};
}
