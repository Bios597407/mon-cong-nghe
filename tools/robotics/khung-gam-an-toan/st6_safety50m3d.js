// Không gian 6D (Sa bàn Giao thông): Đường 2 làn Đối đầu 50 m (KNTT H25.1) & Đèo núi Lăng trụ Đặc 6°–14° (KNTT H25.7).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylZ, makeRoadbed, makeChassisWheel} from './cad_chs.js';

const D2R = Math.PI / 180;

export const viTri50 = {con: [-0.31, 0.05], deo: [0, 0.1], tai: 0.322}; // chỗ xe đang đứng, cho nhãn bám theo
export function buildSafety50m3D() {
  const g = new THREE.Group();
  const hRoad = 0.030, yTop = Y0 + hRoad;
  g.add(makeRoadbed(0.92, 0.40, hRoad, false));

  // === BỐI CẢNH 1: ĐƯỜNG 2 LÀN HAI XE CHẠY ĐỐI ĐẦU CÁCH 50 M (KNTT HÌNH 25.1 tr.130 & MỤC IV tr.135) ===
  const headonGrp = new THREE.Group();
  const wetFilm = new THREE.Mesh(rbox(0.88, 0.002, 0.36, 0.001), new THREE.MeshStandardMaterial({color: '#0ea5e9', roughness: 0.12, metalness: 0.45, transparent: true, opacity: 0.26}));
  wetFilm.position.set(0, yTop + 0.001, 0); headonGrp.add(wetFilm);
  for (const ez of [-0.148, 0.148]) {
    const edge = new THREE.Mesh(rbox(0.86, 0.002, 0.006, 0.0005), MAT.shell('#e2e8f0'));
    edge.position.set(0, yTop + 0.0016, ez); headonGrp.add(edge);
  }
  for (let i = -4; i <= 3; i++) {
    const dash = new THREE.Mesh(rbox(0.056, 0.002, 0.008, 0.0005), MAT.plastic('#facc15'));
    dash.position.set(i * 0.10 + 0.05, yTop + 0.0018, 0); headonGrp.add(dash);
  }
  for (let i = 0; i <= 5; i++) {
    const mx = -0.25 + i * 0.10;
    const tick = new THREE.Mesh(rbox(0.005, 0.003, 0.30, 0.0005), MAT.shell(i === 0 ? '#f97316' : i === 5 ? '#dc2626' : '#94a3b8'));
    tick.position.set(mx, yTop + 0.0018, 0);
    const post = new THREE.Mesh(rbox(0.014, 0.036, 0.012, 0.002), MAT.plastic(i === 0 ? '#ea580c' : i === 5 ? '#dc2626' : '#0284c7'));
    post.position.set(mx, yTop + 0.018, 0.172);
    const cap = new THREE.Mesh(rbox(0.016, 0.010, 0.014, 0.002), MAT.shell('#ffffff'));
    cap.position.set(mx, yTop + 0.034, 0.172);
    headonGrp.add(tick, post, cap);
  }

  // Ô tô con màu xanh bên TRÁI đi đúng phần đường bên phải của mình (+Z), đầu hướng sang PHẢI (+X)
  const sedan = new THREE.Group();
  const sedBody = new THREE.Mesh(rbox(0.112, 0.030, 0.056, 0.008), MAT.glossy('#0284c7')); sedBody.position.y = 0.028;
  const sedCabin = new THREE.Mesh(rbox(0.058, 0.024, 0.048, 0.006), MAT.glass('#0f172a')); sedCabin.position.set(-0.008, 0.052, 0);
  const sedHead = new THREE.Mesh(rbox(0.006, 0.010, 0.044, 0.002), new THREE.MeshStandardMaterial({color: '#fef08a', emissive: '#fef08a', emissiveIntensity: 1.3}));
  sedHead.position.set(0.057, 0.028, 0);
  const sedWhs = [[-0.034, -0.029], [-0.034, 0.029], [0.034, -0.029], [0.034, 0.029]].map(([wx, wz]) => {
    const w = makeChassisWheel(0.017, 0.011, 'z', '#e2e8f0'); w.position.set(wx, 0.017, wz); sedan.add(w); return w;
  });
  sedan.add(sedBody, sedCabin, sedHead); tagCut(sedBody, 'srs_airbag_belt_256', null, true);

  // Ô tô tải cabin vàng bên PHẢI đi đúng phần đường bên phải của xe tải (-Z), đầu quay sang TRÁI (-X) ĐỐI ĐẦU!
  const truck = new THREE.Group();
  const truckCab = new THREE.Mesh(rbox(0.044, 0.054, 0.064, 0.006), MAT.plastic('#eab308')); truckCab.position.set(-0.048, 0.040, 0);
  const truckWind = new THREE.Mesh(rbox(0.006, 0.024, 0.054, 0.002), MAT.glass('#0f172a')); truckWind.position.set(-0.070, 0.048, 0);
  const truckHead = new THREE.Mesh(rbox(0.006, 0.010, 0.050, 0.002), new THREE.MeshStandardMaterial({color: '#fef08a', emissive: '#fef08a', emissiveIntensity: 1.2}));
  truckHead.position.set(-0.071, 0.028, 0);
  const truckBox = new THREE.Mesh(rbox(0.102, 0.068, 0.068, 0.006), MAT.shell('#f8fafc')); truckBox.position.set(0.028, 0.048, 0);
  const truckStripe = new THREE.Mesh(rbox(0.104, 0.014, 0.070, 0.002), MAT.plastic('#eab308')); truckStripe.position.set(0.028, 0.024, 0);
  const trkWhs = [[-0.046, -0.034], [-0.046, 0.034], [0.044, -0.034], [0.044, 0.034]].map(([wx, wz]) => {
    const w = makeChassisWheel(0.020, 0.012, 'z', '#94a3b8'); w.position.set(wx, 0.020, wz); truck.add(w); return w;
  });
  truck.add(truckCab, truckWind, truckHead, truckBox, truckStripe); tagCut(truckBox, 'srs_airbag_belt_256', null, true);

  const barReact = new THREE.Mesh(rbox(0.10, 0.006, 0.020, 0.001), MAT.plastic('#f59e0b'));
  const barBrake = new THREE.Mesh(rbox(0.10, 0.006, 0.020, 0.001), MAT.plastic('#16a34a'));
  headonGrp.add(sedan, truck, barReact, barBrake);

  // === BỐI CẢNH 2: ĐỊA HÌNH SƯỜN ĐÈO LĂNG TRỤ ĐẶC CHẠM KHÍT SÀN 100% (KNTT H25.7 tr.137 — 0% ván kê lơ lửng!) ===
  const hillGrp = new THREE.Group();
  const H10 = 0.74 * Math.tan(10 * D2R);
  const earthShape = new THREE.Shape();
  earthShape.moveTo(-0.37, 0); earthShape.lineTo(0.37, 0); earthShape.lineTo(-0.37, H10); earthShape.closePath();
  const earthGeo = new THREE.ExtrudeGeometry(earthShape, {depth: 0.28, bevelEnabled: false});
  earthGeo.translate(0, 0, -0.14);
  const earthTerrain = new THREE.Mesh(earthGeo, MAT.anod('#334155'));
  const cliffShape = new THREE.Shape();
  cliffShape.moveTo(-0.39, 0); cliffShape.lineTo(0.39, 0); cliffShape.lineTo(0.39, 0.055);
  cliffShape.lineTo(0.08, 0.145); cliffShape.lineTo(-0.18, 0.195); cliffShape.lineTo(-0.39, 0.225); cliffShape.closePath();
  const cliffGeo = new THREE.ExtrudeGeometry(cliffShape, {depth: 0.058, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006});
  cliffGeo.translate(0, 0, -0.172);
  const cliffMesh = new THREE.Mesh(cliffGeo, MAT.plastic('#15803d'));
  const terrainScaleGrp = new THREE.Group(); terrainScaleGrp.position.set(0, yTop, 0);
  terrainScaleGrp.add(earthTerrain, cliffMesh);

  // Mặt đường nhựa đèo, biển cảnh báo dốc tam giác vàng, hộ lan tôn sóng & Ô tô xuống đèo (scale 1:1:1 giữ bánh xe tròn 100%)
  const rampGrp = new THREE.Group();
  const rampDeck = new THREE.Mesh(rbox(0.752, 0.008, 0.26, 0.002), MAT.dark()); rampDeck.position.y = 0.004;
  const railBar = new THREE.Mesh(rbox(0.73, 0.012, 0.008, 0.002), MAT.alu()); railBar.position.set(0, 0.028, 0.122);
  const signPole = new THREE.Mesh(rbox(0.007, 0.062, 0.007, 0.001), MAT.steel()); signPole.position.set(-0.31, 0.035, -0.115);
  const triGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.005, 3); triGeo.rotateX(Math.PI / 2);
  const signTri = new THREE.Mesh(triGeo, MAT.plastic('#facc15')); signTri.position.set(-0.31, 0.072, -0.115);
  rampGrp.add(rampDeck, railBar, signPole, signTri);
  for (let i = -3; i <= 3; i++) {
    const gp = new THREE.Mesh(rbox(0.010, 0.028, 0.010, 0.002), MAT.steel()); gp.position.set(i * 0.105, 0.016, 0.122);
    const ln = new THREE.Mesh(rbox(0.055, 0.002, 0.007, 0.0005), MAT.plastic('#facc15')); ln.position.set(i * 0.10, 0.009, 0);
    rampGrp.add(gp, ln);
  }

  const hillCar = new THREE.Group(); hillCar.position.set(0, 0.008, 0.01);
  const hcBody = new THREE.Mesh(rbox(0.148, 0.036, 0.076, 0.008), MAT.glossy('#0284c7')); hcBody.position.y = 0.034;
  const hcRoof = new THREE.Mesh(rbox(0.080, 0.028, 0.066, 0.006), MAT.glass('#0f172a')); hcRoof.position.set(-0.01, 0.062, 0);
  const rotorMat = new THREE.MeshStandardMaterial({color: '#94a3b8', emissive: '#ef4444', emissiveIntensity: 0, metalness: 0.6, roughness: 0.3});
  const hcWhs = [], smokes = [];
  for (const [wx, wz] of [[-0.046, -0.040], [-0.046, 0.040], [0.046, -0.040], [0.046, 0.040]]) {
    const w = makeChassisWheel(0.022, 0.013, 'z', '#e2e8f0'); w.position.set(wx, 0.022, wz);
    const disc = cylZ(0.015, 0.015, 0.016, 16, rotorMat); disc.position.set(wx, 0.022, wz);
    const sm = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), new THREE.MeshBasicMaterial({color: '#cbd5e1', transparent: true, opacity: 0.58}));
    sm.position.set(wx - 0.01, 0.046, wz * 1.16);
    hillCar.add(w, disc, sm); hcWhs.push(w); smokes.push(sm);
  }
  const engBrakeBadge = new THREE.Mesh(rbox(0.056, 0.010, 0.056, 0.003), MAT.plastic('#16a34a')); engBrakeBadge.position.set(0.035, 0.056, 0);
  hillCar.add(hcBody, hcRoof, engBrakeBadge); tagCut(hcBody, 'srs_airbag_belt_256', null, true);
  rampGrp.add(hillCar);
  hillGrp.add(terrainScaleGrp, rampGrp);

  g.add(headonGrp, hillGrp); markKeepXray(g);
  g.userData = {headonGrp, hillGrp, sedan, truck, truckCab, truckBox, hillCar, rotorMat, terrainScaleGrp, rampGrp, sedWhs, trkWhs, hcWhs};

  function update(es, T, S) {
    const isHill = es.roadScene === 'downhill_gear';
    headonGrp.visible = !isHill; hillGrp.visible = isHill;
    const u = Math.max(0, Math.min(1, S.prog ?? 0.35));

    if (!isHill) {
      wetFilm.visible = es.wet;
      const tM = Math.min(1, u / 0.80), sF = 1 - (1 - tM) * (1 - tM);
      const sedTravel = Math.min(0.67, es.totalStopM * 0.01) * sF; // cùng tỉ lệ với cọc mốc: 0,01 đơn vị là 1 m, mũi xe xuất phát ở cọc 0;
      const trkTravel = Math.min(0.20, 0.16 * sF);
      const laneZ = es.safe50m ? (0.048 + 0.028 * Math.min(1, tM * 1.4)) : (0.042 - 0.016 * tM);
      sedan.position.set(-0.31 + sedTravel, yTop, laneZ); viTri50.con = [-0.31 + sedTravel, laneZ];
      truck.position.set(0.322 - trkTravel, yTop, -0.068); viTri50.tai = 0.322 - trkTravel;
      // Bánh lăn không trượt: góc quay = quãng đường / bán kính
      for (const w of sedWhs) w.userData.spin.rotation.z = -sedTravel / 0.017;
      for (const w of trkWhs) w.userData.spin.rotation.z = trkTravel / 0.020;

      const lenR = Math.max(0.02, Math.min(0.46, es.reactM * 0.01));
      const lenB = Math.max(0.02, Math.min(0.68 - lenR, es.brakeM * 0.01));
      barReact.scale.x = lenR / 0.10; barReact.position.set(-0.25 + lenR * 0.5, yTop + 0.004, 0.132);
      barBrake.scale.x = lenB / 0.10; barBrake.position.set(-0.25 + lenR + lenB * 0.5, yTop + 0.004, 0.132);
      barBrake.material.color.set(es.safe50m ? '#16a34a' : '#dc2626');
    } else {
      const th = (es.slopeDeg || 10) * D2R;
      terrainScaleGrp.scale.y = Math.tan(th) / Math.tan(10 * D2R);
      rampGrp.position.set(0, yTop + 0.37 * Math.tan(th), 0);
      rampGrp.rotation.z = -th;
      const span = es.lowGearOn ? 0.34 : 0.52;
      hillCar.position.x = -0.24 + u * span; viTri50.deo = [hillCar.position.x * Math.cos(th), 0.03 + 0.37 * Math.tan(th) - hillCar.position.x * Math.sin(th) + 0.07];
      for (const w of hcWhs) w.userData.spin.rotation.z = -(u * span) / 0.022;
      const hot = !es.lowGearOn;
      rotorMat.color.set(hot ? '#fb923c' : '#94a3b8');
      rotorMat.emissiveIntensity = hot ? (1.25 + 0.35 * Math.sin(T * 10)) : 0;
      engBrakeBadge.visible = es.lowGearOn;
      smokes.forEach((sm, i) => {
        sm.visible = hot;
        if (hot) {
          const ph = ((T * 1.6 + i * 0.25) % 1);
          sm.position.y = 0.038 + ph * 0.038;
          sm.scale.setScalar(0.6 + ph * 0.95);
        }
      });
    }
  }
  return {group: g, update};
}
