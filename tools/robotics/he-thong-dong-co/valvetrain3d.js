// Thư viện Chi tiết Cơ khí 3D sắc nét (Bánh răng ăn khớp, Lò xo xoắn, Ống uốn cong) & Mô-đun Bài 19: Xupap treo vs Xupap đặt (H19.6–19.7).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';

export function makeHelixSpring(R, wireR, turns, height, mat) {
  const pts = [];
  const steps = turns * 18;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, a = u * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * R, u * height, Math.sin(a) * R));
  }
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps, wireR, 8, false), mat || MAT.steel());
}

export function makeGearWheel(R, thick, teeth, mat) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, thick, Math.max(20, teeth)), mat);
  body.rotation.x = Math.PI / 2; g.add(body);
  const tw = Math.max(0.003, (2 * Math.PI * R) / (teeth * 2.2)), th = Math.max(0.004, R * 0.14);
  for (let i = 0; i < teeth; i++) {
    const a = (i * Math.PI * 2) / teeth;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(tw, th, thick * 0.96), mat);
    tooth.position.set(Math.cos(a) * (R + th * 0.38), Math.sin(a) * (R + th * 0.38), 0);
    tooth.rotation.z = a - Math.PI / 2; g.add(tooth);
  }
  return g;
}

export function makePipeTube(coords, r, mat) {
  const curve = new THREE.CatmullRomCurve3(coords.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 24, r, 10, false), mat);
}

// Bài 19 (KNTT Hình 19.6–19.7 tr.96 & Cánh Diều Hình 19.8 tr.88): Đối sánh 3D Xupap treo (OHV đũa đẩy – cần mở) vs Xupap đặt (SV)
export function buildValvetrainRig() {
  const Y0 = 0.026, group = new THREE.Group();

  // --- TRÁI (x = -0.17): XUPAP TREO (Hình 19.6: Cam -> Con đội -> Đũa đẩy -> Cần mở -> Xupap trên nắp máy) ---
  const gOhv = new THREE.Group(); gOhv.position.set(-0.17, 0, 0);
  const b1 = new THREE.Mesh(rbox(0.24, 0.024, 0.16, 0.004), MAT.dark()); b1.position.set(0, Y0 + 0.012, 0); gOhv.add(b1);
  const wall1 = new THREE.Mesh(rbox(0.20, 0.22, 0.028, 0.004), MAT.anod('#475569')); wall1.position.set(0, Y0 + 0.134, -0.028); gOhv.add(wall1);
  const head1 = new THREE.Mesh(rbox(0.15, 0.036, 0.09, 0.005), MAT.alu()); head1.position.set(0.025, Y0 + 0.232, 0); head1.userData.part = 'ohv_rocker'; gOhv.add(head1);

  const crankG1 = makeGearWheel(0.024, 0.018, 12, MAT.steel()); crankG1.position.set(0.045, Y0 + 0.064, 0.012); gOhv.add(crankG1);
  const camG1 = makeGearWheel(0.042, 0.018, 24, MAT.gold()); camG1.position.set(-0.045, Y0 + 0.072, 0.012);
  const lobe1 = new THREE.Mesh(rbox(0.030, 0.048, 0.018, 0.008), MAT.accent()); lobe1.position.set(0, 0.016, 0.014); camG1.add(lobe1);
  camG1.traverse((x) => { x.userData.part = 'ohv_rocker'; x.userData.dragRole = 'prog'; }); gOhv.add(camG1);

  const tappet1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.024, 16), MAT.steel());
  const pushrod = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.148, 12), MAT.glossy('#f97316'));
  pushrod.userData.part = 'ohv_rocker';
  const rocker = new THREE.Group(); rocker.position.set(-0.002, Y0 + 0.278, 0.018);
  const rArm = new THREE.Mesh(rbox(0.096, 0.014, 0.016, 0.004), MAT.alu()); rArm.userData.part = 'ohv_rocker';
  const rPin = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.026, 14), MAT.dark()); rPin.rotation.x = Math.PI / 2;
  rocker.add(rArm, rPin);

  const valve1 = new THREE.Group();
  const vStem1 = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.072, 14), MAT.steel());
  const vHead1 = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.006, 0.010, 20), MAT.plastic('#16a34a'));
  vHead1.position.y = -0.036; valve1.add(vStem1, vHead1); valve1.traverse((x) => { x.userData.part = 'ohv_rocker'; });
  const spr1 = makeHelixSpring(0.012, 0.0022, 5, 0.038, MAT.steel()); spr1.userData.part = 'ohv_rocker';
  gOhv.add(tappet1, pushrod, rocker, valve1, spr1);

  // --- PHẢI (x = +0.17): XUPAP ĐẶT (Hình 19.7: Xupap đặt trong thân máy, Con đội đẩy trực tiếp không cần đũa đẩy/cần mở) ---
  const gSv = new THREE.Group(); gSv.position.set(0.17, 0, 0);
  const b2 = new THREE.Mesh(rbox(0.24, 0.024, 0.16, 0.004), MAT.dark()); b2.position.set(0, Y0 + 0.012, 0); gSv.add(b2);
  const wall2 = new THREE.Mesh(rbox(0.20, 0.20, 0.028, 0.004), MAT.anod('#334155')); wall2.position.set(0, Y0 + 0.124, -0.028); gSv.add(wall2);
  const camG2 = makeGearWheel(0.040, 0.018, 22, MAT.gold()); camG2.position.set(-0.02, Y0 + 0.072, 0.012);
  const lobe2 = new THREE.Mesh(rbox(0.028, 0.046, 0.018, 0.008), MAT.accent()); lobe2.position.set(0, 0.015, 0.014); camG2.add(lobe2);
  camG2.traverse((x) => { x.userData.part = 'sv_direct'; x.userData.dragRole = 'prog'; }); gSv.add(camG2);

  const tappet2 = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.028, 16), MAT.steel()); tappet2.userData.part = 'sv_direct';
  const valve2 = new THREE.Group();
  const vStem2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.082, 14), MAT.steel());
  const vHead2 = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.019, 0.010, 20), MAT.plastic('#0284c7'));
  vHead2.position.y = 0.041; valve2.add(vStem2, vHead2); valve2.traverse((x) => { x.userData.part = 'sv_direct'; });
  const spr2 = makeHelixSpring(0.013, 0.0022, 5, 0.042, MAT.steel()); spr2.position.set(-0.02, Y0 + 0.132, 0.022); spr2.userData.part = 'sv_direct';
  gSv.add(tappet2, valve2, spr2);

  group.add(gOhv, gSv);

  function update(S) {
    const a = S.prog * Math.PI * 2;
    camG1.rotation.z = -a; crankG1.rotation.z = a * 2; camG2.rotation.z = -a;
    const lift = Math.max(0, Math.cos(a)) * 0.020;
    tappet1.position.set(-0.045, Y0 + 0.118 + lift, 0.022);
    pushrod.position.set(-0.045, Y0 + 0.198 + lift, 0.022);
    rocker.rotation.z = -lift * 12;
    valve1.position.set(0.042, Y0 + 0.236 - lift * 0.9, 0.022);
    spr1.position.set(0.042, Y0 + 0.246 - lift * 0.4, 0.022);
    spr1.scale.y = 1 - lift * 9;

    tappet2.position.set(-0.02, Y0 + 0.116 + lift, 0.022);
    valve2.position.set(-0.02, Y0 + 0.172 + lift, 0.022);
    spr2.scale.y = 1 - lift * 8;
  }
  return {group, update};
}
