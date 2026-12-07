// Trạm 1 CAD 3D: Giải phẫu Lốp không săm chữ U 7 lớp (KNTT H23.4), Vành lòng trũng con/tải (H23.3), Vạch TWI 1,6 mm & Đảo lốp chữ X 2 chiều (H23.8).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, merge} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylZ, makeRoadbed, makeChassisWheel, makePipe, makeFlowStream} from './cad_chs.js';
import {computeTireState} from './kinematics_sim.js';
import {R_TIRE_OUT, makeTireRibbon, makePolyLatheZ, makeDropCenterRims, applyTireBottomDeflect} from './st1_tire_geo.js';

function makeTireCutaway7() {
  const grp = new THREE.Group(), rubberMeshes = [];
  const a0 = Math.PI * 0.96, aLen = Math.PI * 1.50; // Cửa sổ cắt mở 94° góc TRÊN-PHẢI rõ mọi lớp và khoang hơi

  // (4) Lớp lót trong (cao su kín khí butyl ôm toàn bộ chữ U, lộ rõ nhất ở mép cắt)
  const l4 = makeTireRibbon(-1, 1, 0.000, 0.0028, MAT.satin('#334155'), a0, aLen);
  // (3) Các lớp sợi mành (khung chịu lực chính ôm từ tanh trái sang tanh phải)
  const l3 = makeTireRibbon(-1, 1, 0.0028, 0.0066, MAT.satin('#eab308'), a0 + 0.075, aLen - 0.15);
  // (2) Lớp lót bảo vệ / Đai thép (CHỈ phủ vùng đỉnh mặt lốp s ∈ [-0.46..0.46], chuẩn H23.4)
  const l2 = makeTireRibbon(-0.46, 0.46, 0.0066, 0.0100, MAT.gold(), a0 + 0.15, aLen - 0.30);
  // (5) Lớp thành bên bảo vệ hông lốp (hai bên hông cong ôm xuống gờ vành)
  const l5L = makeTireRibbon(-0.99, -0.45, 0.0066, 0.0112, MAT.dark(), a0 + 0.12, aLen - 0.24, 12);
  const l5R = makeTireRibbon(0.45, 0.99, 0.0066, 0.0112, MAT.dark(), a0 + 0.12, aLen - 0.24, 12);
  // (1) Đế hoa lốp + 4 dải gân hoa lốp xẻ 3 rãnh thoát nước dọc chu vi
  const l1Base = makeTireRibbon(-0.49, 0.49, 0.0100, 0.0124, MAT.tire(), a0 + 0.21, aLen - 0.42, 16);
  const ribZones = [[-0.45, -0.27], [-0.21, -0.04], [0.04, 0.21], [0.27, 0.45]];
  const ribs = ribZones.map(([sA, sB]) => {
    const rM = makeTireRibbon(sA, sB, 0.0122, 0.0185, MAT.tire(), a0 + 0.23, aLen - 0.46, 6);
    rM.userData.isTreadRib = true;
    rM.userData.part = 'tire_tread_1';
    return rM;
  });

  // Khối gai ngang tạo bám trên 4 dải gân + Vạch chỉ thị độ mòn TWI (1,6 mm) đúc nằm trong 3 rãnh thoát nước
  const lugGeos = [], twiGeos = [], g0 = a0 + 0.25, gLen = aLen - 0.50;
  for (let i = 0; i < 24; i++) {
    const phi = g0 + ((i + 0.5) / 24) * gLen;
    for (const zc of [-0.027, -0.010, 0.010, 0.027]) {
      const b = new THREE.BoxGeometry(0.010, 0.0055, 0.011);
      b.translate(0, -0.121, zc); b.rotateZ(phi); lugGeos.push(b);
    }
    // 6 vị trí vạch chỉ thị mòn TWI (cao 1,6 mm trên đáy rãnh r = 0.1179) tại 3 rãnh thoát nước
    if (i % 4 === 0 || i === 23) {
      for (const zg of [-0.0185, 0, 0.0185]) {
        const t = new THREE.BoxGeometry(0.0045, 0.0018, 0.0055);
        t.translate(0, -0.1188, zg); t.rotateZ(phi); twiGeos.push(t);
      }
    }
  }
  const lugMesh = new THREE.Mesh(merge(lugGeos), MAT.tire());
  lugMesh.userData.origPos = new Float32Array(lugMesh.geometry.attributes.position.array);
  lugMesh.userData.isTreadRib = true; lugMesh.userData.part = 'tire_tread_1'; lugMesh.userData.keepXray = true;
  const twiMat = new THREE.MeshStandardMaterial({color: '#f59e0b', emissive: '#f59e0b', emissiveIntensity: 0.45, roughness: 0.4});
  const twiMesh = new THREE.Mesh(merge(twiGeos), twiMat);
  twiMesh.userData.origPos = new Float32Array(twiMesh.geometry.attributes.position.array);
  twiMesh.userData.part = 'tire_tread_1'; twiMesh.userData.keepXray = true;

  // (6) Tanh lốp lõi thép & (7) Đệm tanh hình tam giác chuẩn H23.4 ép khít gờ vành
  for (const sz of [-1, 1]) {
    const bead = makePolyLatheZ([[0.0725, sz * 0.026], [0.0775, sz * 0.026], [0.0775, sz * 0.032], [0.0725, sz * 0.032]], MAT.gold(), a0 + 0.05, aLen - 0.10, 40, true);
    const apex = makePolyLatheZ([[0.0775, sz * 0.027], [0.0775, sz * 0.0325], [0.0905, sz * 0.0385]], MAT.accent(), a0 + 0.08, aLen - 0.16, 40, true);
    bead.userData.part = 'tire_bead_6'; apex.userData.part = 'tire_bead_6';
    grp.add(bead, apex); rubberMeshes.push(bead, apex);
  }

  // Lớp khí nén xanh nhạt trong khoang kín giữa lòng vành trũng và lớp lót trong (4)
  const airMat = new THREE.MeshPhysicalMaterial({color: '#38bdf8', transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide});
  const airCavity = makePolyLatheZ([[0.062, -0.018], [0.098, -0.030], [0.103, 0], [0.098, 0.030], [0.062, 0.018]], airMat, a0 + 0.02, aLen - 0.04, 32, true);
  airCavity.userData.part = 'rim_disc_1';

  tagCut(l1Base, 'tire_tread_1', null, true); tagCut(l2, 'tire_plies_3', null, true);
  tagCut(l3, 'tire_plies_3', null, true); tagCut(l4, 'tire_plies_3', null, true);
  tagCut(l5L, 'tire_bead_6', null, true); tagCut(l5R, 'tire_bead_6', null, true);
  grp.add(l4, l3, l2, l5L, l5R, l1Base, ...ribs, lugMesh, twiMesh, airCavity);
  rubberMeshes.push(l4, l3, l2, l5L, l5R, l1Base, ...ribs, lugMesh, twiMesh, airCavity);

  // Vành kim loại luôn giữ cứng tròn tuyệt đối (scale = 1, 1, 1) ở mọi áp suất!
  const rimGrp = new THREE.Group();
  const {rimCar, rimTruck, valveGrp} = makeDropCenterRims();
  rimGrp.add(rimCar, rimTruck, valveGrp);
  grp.add(rimGrp);
  grp.userData = {rimGrp, rimCar, rimTruck, valveGrp, rubberMeshes, twiMat, airMat};
  return grp;
}

/** Chế độ 2: Đảo lốp chữ X 10.000 km (KNTT H23.8) với thân xe rõ Đầu/Đuôi & dòng mũi tên 2 chiều hoán vị. */
function makeXRotationScene(yTop) {
  const rotGrp = new THREE.Group();
  // Khung gầm + 2 cầu xe + Thân xe mờ có kính chắn gió, đèn pha (Trái = ĐẦU XE) và đèn hậu đỏ (Phải = ĐUÔI XE)
  const chassis = new THREE.Mesh(rbox(0.50, 0.014, 0.16, 0.004), MAT.anod('#475569'));
  chassis.position.set(0, yTop + 0.046, 0);
  const axF = cylZ(0.008, 0.008, 0.22, 12, MAT.steel()); axF.position.set(-0.20, yTop + 0.046, 0);
  const axR = axF.clone(); axR.position.x = 0.20;
  const bodyShell = new THREE.Mesh(rbox(0.56, 0.042, 0.18, 0.012), MAT.glass('#38bdf8')); bodyShell.position.set(0, yTop + 0.072, 0);
  const cabin = new THREE.Mesh(rbox(0.24, 0.040, 0.155, 0.010), MAT.glass('#0f172a')); cabin.position.set(0.03, yTop + 0.106, 0);
  const hLampMat = new THREE.MeshStandardMaterial({color: '#fef08a', emissive: '#fef08a', emissiveIntensity: 1.0});
  const tLampMat = new THREE.MeshStandardMaterial({color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 1.0});
  for (const sz of [-0.062, 0.062]) {
    const hl = new THREE.Mesh(rbox(0.012, 0.016, 0.026, 0.003), hLampMat); hl.position.set(-0.281, yTop + 0.074, sz);
    const tl = new THREE.Mesh(rbox(0.012, 0.016, 0.026, 0.003), tLampMat); tl.position.set(0.281, yTop + 0.074, sz);
    rotGrp.add(hl, tl);
  }
  rotGrp.add(chassis, axF, axR, bodyShell, cabin);

  const wPos = [[-0.20, -0.11], [-0.20, 0.11], [0.20, -0.11], [0.20, 0.11]], wColors = ['#ea580c', '#0284c7', '#0284c7', '#ea580c'];
  const wheels = wPos.map(([wx, wz], i) => {
    const w = makeChassisWheel(0.046, 0.026, 'z', wColors[i]); w.position.set(wx, yTop + 0.046, wz);
    tagCut(w, i < 2 ? 'tire_tread_1' : 'rim_disc_1', null, true); rotGrp.add(w); return w;
  });
  // Hai cung vòm chữ X kèm DÒNG MŨI TÊN 2 CHIỀU (Đi ↔ Về) đúng chuẩn KNTT H23.8
  const pA1 = [[-0.19, yTop + 0.090, -0.10], [0, yTop + 0.175, 0], [0.19, yTop + 0.090, 0.10]];
  const pA2 = [[-0.19, yTop + 0.090, 0.10], [0, yTop + 0.155, 0], [0.19, yTop + 0.090, -0.10]];
  const arc1 = makePipe(pA1, 0.0036, MAT.accent()), arc1Rev = makePipe(pA1.slice().reverse(), 0.001, MAT.accent()); arc1Rev.mesh.visible = false;
  const arc2 = makePipe(pA2, 0.0036, MAT.anod('#0284c7')), arc2Rev = makePipe(pA2.slice().reverse(), 0.001, MAT.anod('#0284c7')); arc2Rev.mesh.visible = false;
  const fl1F = makeFlowStream(arc1.curve, 5, 0.0048, '#ea580c'), fl1B = makeFlowStream(arc1Rev.curve, 5, 0.0048, '#f97316');
  const fl2F = makeFlowStream(arc2.curve, 5, 0.0048, '#0284c7'), fl2B = makeFlowStream(arc2Rev.curve, 5, 0.0048, '#38bdf8');
  rotGrp.add(arc1.mesh, arc2.mesh, fl1F.mesh, fl1B.mesh, fl2F.mesh, fl2B.mesh);
  markKeepXray(rotGrp);
  return {rotGrp, wheels, flows: [fl1F, fl1B, fl2F, fl2B]};
}

export function buildWheelStation() {
  const g = new THREE.Group();
  const hRoad = 0.056, yTop = Y0 + hRoad;
  g.add(makeRoadbed(0.84, 0.36, hRoad, true));

  const cutGrp = new THREE.Group(), tire7 = makeTireCutaway7();
  const patch = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.003, 0.088), MAT.plastic('#f97316'));
  patch.position.set(0, yTop + 0.0015, 0); patch.userData.keepXray = true;
  cutGrp.add(tire7, patch);
  const {rotGrp, wheels, flows} = makeXRotationScene(yTop);
  g.add(cutGrp, rotGrp);
  g.userData.tire7 = tire7; // Phục vụ kiểm toán cơ học tự động độ tròn vành & vạch TWI

  let lastKey = '';
  function update(S, T) {
    const ts = computeTireState(S), xMode = S.wheelMode === 'x_rotate';
    cutGrp.visible = !xMode; rotGrp.visible = xMode;
    if (!xMode) {
      const flatDrop = Math.max(0.001, ((ts.deflectMm - 6.5) / 1000) * 0.92);
      const treadScale = Math.max(0.16, ts.treadMm / 7.2);
      const key = `${flatDrop.toFixed(4)}_${treadScale.toFixed(3)}`;
      if (key !== lastKey) {
        lastKey = key;
        applyTireBottomDeflect(tire7.userData.rubberMeshes, flatDrop, treadScale);
      }
      tire7.position.set(0, yTop + R_TIRE_OUT - flatDrop, 0);
      tire7.userData.rimGrp.scale.set(1, 1, 1); // Khóa cứng độ tròn vành 100%
      tire7.userData.rimCar.visible = S.rimType !== 'truck_steel';
      tire7.userData.rimTruck.visible = S.rimType === 'truck_steel';
      tire7.userData.twiMat.color.set(ts.wornTwi ? '#dc2626' : '#f59e0b');
      tire7.userData.twiMat.emissive.set(ts.wornTwi ? '#dc2626' : '#f59e0b');
      tire7.userData.twiMat.emissiveIntensity = ts.wornTwi ? 1.2 : 0.4;
      tire7.userData.airMat.color.set(ts.bar < 1.85 ? '#ef4444' : '#38bdf8');
      tire7.userData.airMat.opacity = ts.bar < 1.85 ? 0.14 : 0.24;
      patch.scale.x = 1 + Math.max(0, (2.3 - ts.bar) * 0.95);
      patch.scale.z = 1 + Math.max(0, (2.3 - ts.bar) * 0.25);
      patch.material.color.set(ts.bar < 1.85 ? '#dc2626' : '#f97316');
    } else {
      wheels.forEach((w) => { w.userData.spin.rotation.z = T * 2.2; });
      flows.forEach((fl, i) => fl.update(T * 0.45 + i * 0.25, true, null, 1));
    }
  }
  return {group: g, update};
}
