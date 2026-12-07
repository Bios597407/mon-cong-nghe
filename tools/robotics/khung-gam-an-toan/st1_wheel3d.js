// Trạm 1 CAD 3D: Lốp không săm cắt bổ 7 lớp (Hình 23.4), Vành ô tô con vs xe tải (Hình 23.3), Van khí (H23.2) & Đảo lốp chữ X (H23.8).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {slab, hole, merge} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylZ, makeRoadbed, makeChassisWheel, makePipe, makeFlowStream} from './cad_chs.js';
import {computeTireState} from './kinematics_sim.js';

// Sau rotateX(π/2), Lathe góc phi cho tọa độ (r*sin(phi), -r*cos(phi), y): 0=đáy 6h, π/2=3h phải, π=12h đỉnh.
function cutArcLathe(rIn, rOut, w, mat, aStart = Math.PI * 0.96, aLen = Math.PI * 1.54) {
  const pts = [[rIn, -w / 2], [rOut, -w / 2], [rOut, w / 2], [rIn, w / 2], [rIn, -w / 2]];
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 42, aStart, aLen);
  g.rotateX(Math.PI / 2);
  const m = mat.clone(); m.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.keepXray = true;
  return mesh;
}

function makeTireCutaway7() {
  const grp = new THREE.Group();
  const W = 0.088, a0 = Math.PI * 0.96, aLen = Math.PI * 1.54; // Cửa sổ cắt mở 90° góc TRÊN-PHẢI [0.50π..0.96π]
  const l4 = cutArcLathe(0.088, 0.092, W * 0.84, MAT.satin('#334155'), a0, aLen); // (4) Lớp lót trong
  const l3 = cutArcLathe(0.092, 0.100, W * 0.88, MAT.satin('#eab308'), a0 + 0.07, aLen - 0.14); // (3) Sợi mành
  const l2 = cutArcLathe(0.100, 0.107, W * 0.72, MAT.gold(), a0 + 0.14, aLen - 0.28); // (2) Đai thép bảo vệ
  const l1 = cutArcLathe(0.107, 0.120, W * 0.78, MAT.tire(), a0 + 0.21, aLen - 0.42); // (1) Hoa lốp
  const l5a = cutArcLathe(0.073, 0.112, 0.008, MAT.dark(), a0 + 0.04, aLen - 0.08); l5a.position.z = W * 0.44;
  const l5b = l5a.clone(); l5b.position.z = -W * 0.44;
  tagCut(l1, 'tire_tread_1', null, true); tagCut(l2, 'tire_plies_3', null, true); tagCut(l3, 'tire_plies_3', null, true); tagCut(l4, 'tire_plies_3', null, true);
  tagCut(l5a, 'tire_bead_6', null, true); tagCut(l5b, 'tire_bead_6', null, true);
  grp.add(l1, l2, l3, l4, l5a, l5b);

  // Khối gai lốp khớp 100% dải góc [a0+0.21 .. a0+aLen-0.21] nhờ rotateZ(phi) trên (0, -0.1225, 0)
  const lugs = [], g0 = a0 + 0.24, gLen = aLen - 0.48;
  for (let i = 0; i < 24; i++) {
    const phi = g0 + ((i + 0.5) / 24) * gLen;
    const rot = new THREE.BoxGeometry(0.011, 0.006, W * 0.72);
    rot.translate(0, -0.1225, 0); rot.rotateZ(phi); lugs.push(rot);
  }
  const lugMesh = new THREE.Mesh(merge(lugs), MAT.tire());
  lugMesh.userData.part = 'tire_tread_1'; lugMesh.userData.keepXray = true; grp.add(lugMesh);

  // (6) Tanh lốp & (7) Đệm tanh bằng cutArcLathe đồng nhất góc 100%
  for (const sz of [-1, 1]) {
    const bead = cutArcLathe(0.071, 0.077, 0.008, MAT.gold(), a0 + 0.04, aLen - 0.08); bead.position.z = sz * W * 0.37;
    const apex = cutArcLathe(0.077, 0.084, 0.006, MAT.accent(), a0 + 0.06, aLen - 0.12); apex.position.z = sz * W * 0.38;
    bead.userData.part = 'tire_bead_6'; apex.userData.part = 'tire_bead_6';
    grp.add(bead, apex);
  }

  // Hai loại vành Hình 23.3: Ô tô con hợp kim 5 chấu vs Ô tô tải vành thép có lỗ tròn
  const rimCar = new THREE.Group();
  const sCar = new THREE.Shape(); sCar.absarc(0, 0, 0.071, 0, Math.PI * 2, false); sCar.holes.push(hole(0, 0, 0.016, 16));
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.25; sCar.holes.push(hole(Math.cos(a) * 0.044, Math.sin(a) * 0.044, 0.014, 14)); }
  rimCar.add(cutArcLathe(0.065, 0.072, W * 0.78, MAT.alu(), 0, Math.PI * 2));
  const discCar = new THREE.Mesh(slab(sCar, 0.012, 0.001, 18), MAT.alu()); discCar.position.z = W * 0.16;
  rimCar.add(discCar); tagCut(rimCar, 'rim_disc_1', null, true);

  const rimTruck = new THREE.Group();
  const sTrk = new THREE.Shape(); sTrk.absarc(0, 0, 0.069, 0, Math.PI * 2, false); sTrk.holes.push(hole(0, 0, 0.018, 16));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; sTrk.holes.push(hole(Math.cos(a) * 0.048, Math.sin(a) * 0.048, 0.007, 12)); }
  rimTruck.add(cutArcLathe(0.063, 0.072, W * 0.80, MAT.anod('#64748b'), 0, Math.PI * 2));
  const discTrk = new THREE.Mesh(slab(sTrk, 0.014, 0.001, 18), MAT.anod('#475569')); discTrk.position.z = W * 0.12;
  rimTruck.add(discTrk); tagCut(rimTruck, 'rim_disc_1', null, true);

  const hub = cylZ(0.018, 0.018, 0.036, 18, MAT.dark()); hub.position.z = W * 0.16;
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0038, 0.022, 12), MAT.gold());
  valve.position.set(0.052, 0.022, W * 0.24); valve.rotation.z = -0.4; valve.userData.part = 'rim_disc_1'; valve.userData.keepXray = true;
  grp.add(rimCar, rimTruck, hub, valve);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2, lug = cylZ(0.0032, 0.0032, 0.016, 6, MAT.steel());
    lug.position.set(Math.cos(a) * 0.027, Math.sin(a) * 0.027, W * 0.22); lug.userData.part = 'rim_disc_1'; grp.add(lug);
  }
  grp.userData.rimCar = rimCar; grp.userData.rimTruck = rimTruck;
  return grp;
}

export function buildWheelStation() {
  const g = new THREE.Group();
  const hRoad = 0.056, yTop = Y0 + hRoad, R = 0.125;
  g.add(makeRoadbed(0.84, 0.36, hRoad, true));

  const cutGrp = new THREE.Group(), tire7 = makeTireCutaway7();
  const patch = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.003, 0.095), MAT.plastic('#f97316'));
  patch.position.set(0, yTop + 0.0015, 0); patch.userData.keepXray = true;
  cutGrp.add(tire7, patch);

  // Chế độ 2: Đảo lốp chữ X 10.000 km (Hình 23.8) — 4 bánh cố định tại 4 góc + 2 cung vòm dòng chuyển động chữ X
  const rotGrp = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.012, 0.16), MAT.anod('#475569'));
  frame.position.set(0, yTop + 0.044, 0); frame.userData.keepXray = true;
  rotGrp.add(frame);
  const wPos = [[-0.22, -0.11], [-0.22, 0.11], [0.22, -0.11], [0.22, 0.11]], wColors = ['#ea580c', '#0284c7', '#16a34a', '#9333ea'];
  const wheels = wPos.map(([wx, wz], i) => {
    const w = makeChassisWheel(0.046, 0.026, 'z', wColors[i]); w.position.set(wx, yTop + 0.046, wz);
    tagCut(w, i < 2 ? 'tire_tread_1' : 'rim_disc_1', null, true); rotGrp.add(w); return w;
  });
  const arc1 = makePipe([[-0.20, yTop + 0.075, -0.09], [0, yTop + 0.155, 0], [0.20, yTop + 0.075, 0.09]], 0.0038, MAT.accent());
  const arc2 = makePipe([[-0.20, yTop + 0.075, 0.09], [0, yTop + 0.135, 0], [0.20, yTop + 0.075, -0.09]], 0.0038, MAT.anod('#0284c7'));
  const fl1 = makeFlowStream(arc1.curve, 8, 0.0045, '#ea580c'), fl2 = makeFlowStream(arc2.curve, 8, 0.0045, '#0284c7');
  rotGrp.add(arc1.mesh, arc2.mesh, fl1.mesh, fl2.mesh); markKeepXray(rotGrp);
  g.add(cutGrp, rotGrp);

  function update(S, T) {
    const ts = computeTireState(S), xMode = S.wheelMode === 'x_rotate';
    cutGrp.visible = !xMode; rotGrp.visible = xMode;
    if (!xMode) {
      const sy = Math.max(0.86, 1 - (ts.deflectMm - 7) * 0.0055);
      tire7.scale.set(1 + (1 - sy) * 0.45, sy, 1); tire7.position.set(0, yTop + R * sy, 0);
      tire7.userData.rimCar.visible = S.rimType !== 'truck_steel'; tire7.userData.rimTruck.visible = S.rimType === 'truck_steel';
      patch.scale.x = 1 + Math.max(0, (2.3 - ts.bar) * 0.75); patch.material.color.set(ts.bar < 1.85 ? '#dc2626' : '#f97316');
    } else {
      wheels.forEach((w) => { w.userData.spin.rotation.z = -T * 2.2; });
      fl1.update(T * 0.55, true, '#ea580c', 1); fl2.update(T * 0.55, true, '#0284c7', 1);
    }
  }
  return {group: g, update};
}
