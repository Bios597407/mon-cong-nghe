// Không gian 6B (Tỉ lệ 1:1): Ô tô Cắt mở 6 Cụm Đèn ngoài xe có Chùm sáng Pha/Cốt (CD H26.3) & Khoang lái Đai 3 điểm – Túi khí SRS – Tablo (KNTT H25.5–25.6, CD H26.4).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylX, cylZ, makeRoadbed, makeChassisWheel, makeLinkRod, orientLink} from './cad_chs.js';

export function buildCabinLights3D() {
  const g = new THREE.Group();
  const hRoad = 0.034, yTop = Y0 + hRoad;
  g.add(makeRoadbed(0.92, 0.42, hRoad, true));

  // Thân ô tô Sedan cắt mở bên sườn +Z (dài 0.52 m, đầu xe hướng TRÁI -X, đuôi xe hướng PHẢI +X)
  const car = new THREE.Group(); car.position.set(0.02, yTop, 0);
  const floor = new THREE.Mesh(rbox(0.50, 0.018, 0.21, 0.005), MAT.anod('#1e293b')); floor.position.y = 0.044;
  const hood = new THREE.Mesh(rbox(0.155, 0.046, 0.206, 0.010), MAT.glossy('#0284c7')); hood.position.set(-0.175, 0.070, 0);
  const trunk = new THREE.Mesh(rbox(0.130, 0.052, 0.206, 0.010), MAT.glossy('#0284c7')); trunk.position.set(0.188, 0.074, 0);
  const farWall = new THREE.Mesh(rbox(0.24, 0.068, 0.014, 0.004), MAT.glossy('#0369a1')); farWall.position.set(0.01, 0.082, -0.098);
  const roof = new THREE.Mesh(rbox(0.205, 0.012, 0.196, 0.005), MAT.glossy('#0284c7')); roof.position.set(0.018, 0.178, 0);
  const bPillarFar = new THREE.Mesh(rbox(0.020, 0.088, 0.014, 0.003), MAT.anod('#0f172a')); bPillarFar.position.set(0.052, 0.136, -0.096);
  const bPillarStub = new THREE.Mesh(rbox(0.022, 0.128, 0.014, 0.003), MAT.anod('#334155')); bPillarStub.position.set(0.058, 0.114, 0.096);
  const cutSill = new THREE.Mesh(rbox(0.24, 0.007, 0.012, 0.002), MAT.plastic('#dc2626')); cutSill.position.set(0.01, 0.055, 0.100);
  const wShield = new THREE.Mesh(rbox(0.008, 0.092, 0.186, 0.002), MAT.glass('#38bdf8')); wShield.position.set(-0.095, 0.134, 0); wShield.rotation.z = -0.52;
  const rGlass = new THREE.Mesh(rbox(0.008, 0.086, 0.186, 0.002), MAT.glass('#38bdf8')); rGlass.position.set(0.126, 0.136, 0); rGlass.rotation.z = 0.50;
  for (const [wx, wz] of [[-0.162, -0.108], [-0.162, 0.108], [0.162, -0.108], [0.162, 0.108]]) {
    const w = makeChassisWheel(0.044, 0.026, 'z', '#e2e8f0'); w.position.set(wx, 0.044, wz); car.add(w);
  }
  car.add(floor, hood, trunk, farWall, roof, bPillarFar, bPillarStub, cutSill, wShield, rGlass);
  tagCut(hood, 'ext_lights_263', null, true); tagCut(trunk, 'ext_lights_263', null, true);

  // 6 Cụm Đèn ngoài xe chuẩn Cánh Diều H26.3: (1) Pha/Cốt + Sương mù + Báo rẽ, (2) Dừng đỗ, (3) Hazard, (4) Hậu, (5) Phanh, (6) Biển số
  const mHead = new THREE.MeshStandardMaterial({color: '#fef9c3', emissive: '#fef08a', emissiveIntensity: 1.1});
  const mFog = new THREE.MeshStandardMaterial({color: '#fde047', emissive: '#facc15', emissiveIntensity: 0.05});
  const mTurn = new THREE.MeshStandardMaterial({color: '#fb923c', emissive: '#f97316', emissiveIntensity: 0.9});
  const mPark = new THREE.MeshStandardMaterial({color: '#e0f2fe', emissive: '#38bdf8', emissiveIntensity: 0.8});
  const mTail = new THREE.MeshStandardMaterial({color: '#f87171', emissive: '#dc2626', emissiveIntensity: 0.6});
  const mBrake = new THREE.MeshStandardMaterial({color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.15});
  const mPlate = new THREE.MeshStandardMaterial({color: '#ffffff', emissive: '#f8fafc', emissiveIntensity: 0.8});
  const mkL = (w, h, d, x, y, z, mat) => { const m = new THREE.Mesh(rbox(w, h, d, 0.002), mat); m.position.set(x, y, z); m.userData.part = 'ext_lights_263'; car.add(m); return m; };

  for (const sz of [-1, 1]) {
    mkL(0.012, 0.018, 0.036, -0.254, 0.078, sz * 0.070, mHead); // (1) Chiếu sáng trước
    mkL(0.010, 0.011, 0.024, -0.255, 0.053, sz * 0.074, mFog);  // (1) Đèn sương mù
    mkL(0.010, 0.006, 0.036, -0.255, 0.090, sz * 0.070, mPark); // (2) Đèn vị trí dừng đỗ
    mkL(0.012, 0.014, 0.018, -0.252, 0.076, sz * 0.096, mTurn); // (1,3) Báo rẽ trước / Hazard
    mkL(0.012, 0.014, 0.018, 0.252, 0.084, sz * 0.096, mTurn);  // (1,3) Báo rẽ sau / Hazard
    mkL(0.012, 0.016, 0.034, 0.254, 0.084, sz * 0.068, mTail);  // (4) Đèn hậu
    mkL(0.013, 0.014, 0.028, 0.255, 0.096, sz * 0.066, mBrake); // (5) Đèn phanh đuôi
  }
  mkL(0.008, 0.007, 0.072, 0.118, 0.172, 0, mBrake);            // (5) Đèn phanh trên cao
  mkL(0.006, 0.020, 0.062, 0.255, 0.066, 0, mPlate);            // (6) Biển số + đèn soi biển số
  mkL(0.010, 0.005, 0.044, 0.257, 0.078, 0, mHead);

  // Chùm nón ánh sáng 3D (pre-rotate đỉnh nón ở gốc để mở sang -X, xoay Z một trục duy nhất để chúc Cốt vs chiếu thẳng Pha!)
  const coneGeo = new THREE.ConeGeometry(0.044, 1, 18, 1, true);
  coneGeo.translate(0, -0.5, 0); coneGeo.rotateZ(-Math.PI / 2);
  const coneMat = new THREE.MeshBasicMaterial({color: '#fef08a', transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false});
  const cones = [-0.070, 0.070].map((cz) => {
    const c = new THREE.Mesh(coneGeo, coneMat); c.position.set(-0.256, 0.078, cz); c.userData.keepXray = true; car.add(c); return c;
  });
  const roadPool = new THREE.Mesh(rbox(0.14, 0.002, 0.22, 0.001), new THREE.MeshBasicMaterial({color: '#fef08a', transparent: true, opacity: 0.30}));
  roadPool.position.set(-0.35, 0.002, 0); roadPool.userData.keepXray = true; car.add(roadPool);

  // Khoang lái: Ghế + Người lái có khớp gập hông + Đai an toàn 3 điểm + Túi khí SRS (KNTT H25.6) + Gương H27.1 + Tablo H26.4
  const seatCush = new THREE.Mesh(rbox(0.074, 0.018, 0.074, 0.005), MAT.anod('#334155')); seatCush.position.set(0.018, 0.062, 0.032);
  const seatBack = new THREE.Mesh(rbox(0.018, 0.098, 0.072, 0.005), MAT.anod('#334155')); seatBack.position.set(0.052, 0.112, 0.032);
  seatBack.rotation.z = -0.14;
  const buckle = new THREE.Mesh(rbox(0.012, 0.018, 0.010, 0.002), MAT.plastic('#dc2626')); buckle.position.set(0.008, 0.074, -0.008);
  const dash = new THREE.Mesh(rbox(0.052, 0.058, 0.188, 0.006), MAT.anod('#0f172a')); dash.position.set(-0.088, 0.092, 0);
  const tabloScreen = new THREE.Mesh(rbox(0.008, 0.028, 0.086, 0.003), MAT.anod('#020617')); tabloScreen.position.set(-0.061, 0.116, 0.028);
  const tabloLeds = ['#22c55e', '#f59e0b', '#ef4444'].map((col, i) => {
    const l = new THREE.Mesh(rbox(0.004, 0.012, 0.020, 0.002), new THREE.MeshStandardMaterial({color: col, emissive: col, emissiveIntensity: 1.1}));
    l.position.set(-0.056, 0.116, 0.004 + i * 0.024); l.userData.part = 'tablo_cluster_264'; car.add(l); return l;
  });
  const steerCol = cylX(0.007, 0.007, 0.048, 12, MAT.anod('#475569')); steerCol.position.set(-0.058, 0.112, 0.032);
  const steerRim = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.0038, 10, 22), MAT.dark());
  steerRim.geometry.rotateY(Math.PI / 2); steerRim.position.set(-0.035, 0.116, 0.032);
  const mirror = new THREE.Mesh(rbox(0.008, 0.014, 0.036, 0.002), MAT.alu()); mirror.position.set(-0.052, 0.164, 0);

  const thighs = new THREE.Mesh(rbox(0.056, 0.020, 0.050, 0.006), MAT.anod('#1e3a8a')); thighs.position.set(0.002, 0.076, 0.032);
  const torsoPivot = new THREE.Group(); torsoPivot.position.set(0.026, 0.078, 0.032);
  const chest = new THREE.Mesh(rbox(0.028, 0.064, 0.048, 0.008), MAT.satin('#e2e8f0')); chest.position.set(0, 0.034, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.019, 16, 14), MAT.satin('#fde68a')); head.position.set(-0.002, 0.084, 0);
  const chestAnchor = new THREE.Object3D(); chestAnchor.position.set(-0.014, 0.046, 0.016);
  torsoPivot.add(chest, head, chestAnchor);
  const armL = makeLinkRod(MAT.satin('#cbd5e1'), 0.0045);
  const beltDiag = makeLinkRod(MAT.plastic('#16a34a'), 0.0035);
  const beltLap = makeLinkRod(MAT.plastic('#16a34a'), 0.0035);
  const airbag = new THREE.Mesh(new THREE.SphereGeometry(0.034, 18, 14), MAT.shell('#ffffff'));
  airbag.position.set(-0.018, 0.122, 0.032); airbag.scale.set(0.75, 0.95, 0.95); airbag.visible = false;

  tagCut(chest, 'srs_airbag_belt_256', null, true); tagCut(airbag, 'srs_airbag_belt_256', null, true);
  tagCut(dash, 'tablo_cluster_264', null, true); tagCut(tabloScreen, 'tablo_cluster_264', null, true);
  car.add(seatCush, seatBack, buckle, dash, tabloScreen, steerCol, steerRim, mirror, thighs, torsoPivot, armL, beltDiag, beltLap, airbag);
  g.add(car); markKeepXray(g);

  const _wChest = new THREE.Vector3();
  g.userData = {car, cones, roadPool, torsoPivot, airbag, mBrake, mPlate};

  function update(es, T) {
    const high = es.beam === 'high', low = es.beam === 'low', on = high || low;
    mHead.emissiveIntensity = high ? 1.7 : low ? 1.15 : 0.04;
    mPark.emissiveIntensity = on ? 0.9 : 0.08;
    mTail.emissiveIntensity = on ? 0.75 : 0.06;
    mPlate.emissiveIntensity = on ? 1.0 : 0.10;
    mFog.emissiveIntensity = es.fogOn ? 1.4 : 0.04;
    mBrake.emissiveIntensity = (es.brakeLightOn || es.crashTest) ? 1.85 : 0.06;
    const blink = es.hazardOn && Math.sin(T * 9.5) > 0;
    mTurn.emissiveIntensity = blink ? 1.6 : 0.05;
    for (const c of cones) {
      c.visible = on;
      c.scale.set(high ? 0.20 : 0.13, 0.72, 1);
      c.rotation.z = high ? 0.02 : 0.16; // Cốt chúc xuống mặt đường, Pha chiếu xa thẳng!
    }
    roadPool.visible = on || es.fogOn;
    roadPool.position.x = high ? -0.37 : -0.33;
    roadPool.scale.x = high ? 1.35 : 0.92;
    roadPool.material.color.set(es.fogOn && !on ? '#facc15' : '#fef08a');

    // Quán tính va chạm: Đã thắt đai 3 điểm giữ thân chỉ nghiêng 7.5° + bung túi khí; Chưa thắt đai lao gập 33° đập vô-lăng!
    torsoPivot.rotation.z = es.crashTest ? (es.seatbeltOn ? 0.13 : 0.58) : -0.08;
    torsoPivot.updateMatrixWorld(true);
    chestAnchor.getWorldPosition(_wChest);
    car.worldToLocal(_wChest);
    orientLink(armL, [_wChest.x + 0.006, _wChest.y + 0.008, 0.052], [-0.035, 0.116, 0.052], 0.0055);
    if (es.seatbeltOn) {
      beltDiag.userData.rod.material.color.set('#16a34a'); beltLap.userData.rod.material.color.set('#16a34a');
      orientLink(beltDiag, [0.056, 0.168, 0.088], [0.008, 0.076, -0.006], 0.0036);
      orientLink(beltLap, [0.032, 0.076, 0.078], [0.008, 0.076, -0.006], 0.0036);
    } else {
      beltDiag.userData.rod.material.color.set('#dc2626'); beltLap.userData.rod.material.color.set('#dc2626');
      orientLink(beltDiag, [0.056, 0.168, 0.088], [0.056, 0.076, 0.088], 0.0032);
      orientLink(beltLap, [0.056, 0.076, 0.088], [0.052, 0.072, 0.082], 0.0028);
    }
    airbag.visible = es.crashTest;
    if (es.crashTest) {
      const s = 0.88 + 0.08 * Math.sin(T * 7);
      airbag.scale.set(s * 0.78, s, s);
    }
    tabloLeds[2].material.emissiveIntensity = (!es.seatbeltOn || es.crashTest) ? 1.7 : 0.18;
    tabloLeds[0].material.emissiveIntensity = on ? 1.4 : 0.25;
  }
  return {group: g, update};
}
