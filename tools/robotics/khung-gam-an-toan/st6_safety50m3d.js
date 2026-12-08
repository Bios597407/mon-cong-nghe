// Không gian 6C (Tỉ lệ Sa bàn Giao thông): 2 Xe Chạy Đối đầu Cách 50 m (KNTT H25.1) & Đổ Đèo Dài Về Số Thấp (KNTT H25.7).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylZ, makeRoadbed, makeChassisWheel} from './cad_chs.js';

export function buildSafety50m3D() {
  const g = new THREE.Group();
  const hRoad = 0.034, yTop = Y0 + hRoad;
  g.add(makeRoadbed(0.92, 0.40, hRoad, false));

  // === BỐI CẢNH 1: HAI XE CHẠY ĐỐI ĐẦU CÁCH NHAU 50 M (KNTT HÌNH 25.1 tr.130 & MỤC IV tr.135) ===
  const headonGrp = new THREE.Group();
  const wetFilm = new THREE.Mesh(rbox(0.88, 0.002, 0.36, 0.001), new THREE.MeshStandardMaterial({color: '#0ea5e9', roughness: 0.12, metalness: 0.45, transparent: true, opacity: 0.24}));
  wetFilm.position.set(0, yTop + 0.001, 0); headonGrp.add(wetFilm);
  for (let i = -4; i <= 3; i++) {
    const dash = new THREE.Mesh(rbox(0.056, 0.002, 0.008, 0.0005), MAT.plastic('#facc15'));
    dash.position.set(i * 0.10 + 0.05, yTop + 0.0015, 0); headonGrp.add(dash);
  }
  // 6 Cột mốc thước đo 0 m — 10 m — 20 m — 30 m — 40 m — 50 m (tỉ lệ 0.50 m = 50 m)
  for (let i = 0; i <= 5; i++) {
    const mx = -0.25 + i * 0.10;
    const tick = new THREE.Mesh(rbox(0.005, 0.003, 0.34, 0.0005), MAT.shell(i === 0 || i === 5 ? '#f97316' : '#cbd5e1'));
    tick.position.set(mx, yTop + 0.0015, 0);
    const post = new THREE.Mesh(rbox(0.010, 0.034, 0.010, 0.002), MAT.plastic(i === 5 ? '#dc2626' : '#0284c7'));
    post.position.set(mx, yTop + 0.017, 0.178);
    headonGrp.add(tick, post);
  }

  // Ô tô con màu xanh bên TRÁI hướng đầu sang PHẢI (+X)
  const sedan = new THREE.Group();
  const sedBody = new THREE.Mesh(rbox(0.112, 0.030, 0.058, 0.008), MAT.glossy('#0284c7')); sedBody.position.y = 0.028;
  const sedCabin = new THREE.Mesh(rbox(0.058, 0.024, 0.050, 0.006), MAT.glass('#0f172a')); sedCabin.position.set(-0.008, 0.052, 0);
  const sedHead = new THREE.Mesh(rbox(0.006, 0.010, 0.044, 0.002), new THREE.MeshStandardMaterial({color: '#fef08a', emissive: '#fef08a', emissiveIntensity: 1.2}));
  sedHead.position.set(0.057, 0.028, 0); // Đèn pha phía +X!
  const sedWhs = [[-0.034, -0.030], [-0.034, 0.030], [0.034, -0.030], [0.034, 0.030]].map(([wx, wz]) => {
    const w = makeChassisWheel(0.017, 0.011, 'z', '#e2e8f0'); w.position.set(wx, 0.017, wz); sedan.add(w); return w;
  });
  sedan.add(sedBody, sedCabin, sedHead); tagCut(sedBody, 'srs_airbag_belt_256', null, true);

  // Ô tô tải thùng vàng bên PHẢI quay đầu cabin sang TRÁI (-X) chạy ĐỐI ĐẦU đúng KNTT H25.1!
  const truck = new THREE.Group();
  const truckCab = new THREE.Mesh(rbox(0.044, 0.054, 0.066, 0.006), MAT.plastic('#eab308')); truckCab.position.set(-0.048, 0.040, 0);
  const truckWind = new THREE.Mesh(rbox(0.006, 0.024, 0.056, 0.002), MAT.glass('#0f172a')); truckWind.position.set(-0.070, 0.048, 0);
  const truckHead = new THREE.Mesh(rbox(0.006, 0.010, 0.052, 0.002), new THREE.MeshStandardMaterial({color: '#fef08a', emissive: '#fef08a', emissiveIntensity: 1.1}));
  truckHead.position.set(-0.071, 0.028, 0); // Đèn pha phía -X đối diện trực tiếp xe con!
  const truckBox = new THREE.Mesh(rbox(0.102, 0.068, 0.070, 0.006), MAT.shell('#f8fafc')); truckBox.position.set(0.028, 0.048, 0);
  const truckStripe = new THREE.Mesh(rbox(0.104, 0.014, 0.072, 0.002), MAT.plastic('#eab308')); truckStripe.position.set(0.028, 0.024, 0);
  const trkWhs = [[-0.046, -0.035], [-0.046, 0.035], [0.044, -0.035], [0.044, 0.035]].map(([wx, wz]) => {
    const w = makeChassisWheel(0.020, 0.012, 'z', '#94a3b8'); w.position.set(wx, 0.020, wz); truck.add(w); return w;
  });
  truck.add(truckCab, truckWind, truckHead, truckBox, truckStripe); tagCut(truckBox, 'srs_airbag_belt_256', null, true);

  const barReact = new THREE.Mesh(rbox(0.10, 0.005, 0.022, 0.001), MAT.plastic('#f59e0b'));
  const barBrake = new THREE.Mesh(rbox(0.10, 0.005, 0.022, 0.001), MAT.plastic('#16a34a'));
  headonGrp.add(sedan, truck, barReact, barBrake);

  // === BỐI CẢNH 2: ĐỔ ĐÈO DỐC DÀI 10° — PHANH ĐỘNG CƠ SỐ THẤP vs RÀ PHANH CHÁY MÁ (KNTT H25.7 tr.137) ===
  const hillGrp = new THREE.Group();
  const hillWedge = new THREE.Mesh(rbox(0.32, 0.068, 0.34, 0.006), MAT.anod('#334155')); hillWedge.position.set(-0.22, yTop + 0.034, 0);
  const cliffBack = new THREE.Mesh(rbox(0.76, 0.135, 0.055, 0.012), MAT.plastic('#15803d')); cliffBack.position.set(-0.04, yTop + 0.068, -0.145);
  const rampGrp = new THREE.Group(); rampGrp.position.set(0, yTop + 0.072, 0); rampGrp.rotation.z = -0.175; // Dốc 10° xuống sang phải
  const rampDeck = new THREE.Mesh(rbox(0.74, 0.020, 0.24, 0.004), MAT.dark());
  const railBar = new THREE.Mesh(rbox(0.72, 0.010, 0.008, 0.002), MAT.alu()); railBar.position.set(0, 0.032, 0.112);
  rampGrp.add(rampDeck, railBar);
  for (let i = -3; i <= 3; i++) {
    const gp = new THREE.Mesh(rbox(0.010, 0.034, 0.010, 0.002), MAT.steel()); gp.position.set(i * 0.105, 0.020, 0.112); rampGrp.add(gp);
  }
  const hillCar = new THREE.Group(); hillCar.position.set(0, 0.010, 0.01);
  const hcBody = new THREE.Mesh(rbox(0.145, 0.036, 0.076, 0.008), MAT.glossy('#0284c7')); hcBody.position.y = 0.034;
  const hcRoof = new THREE.Mesh(rbox(0.078, 0.028, 0.066, 0.006), MAT.glass('#0f172a')); hcRoof.position.set(-0.01, 0.062, 0);
  const rotorMat = new THREE.MeshStandardMaterial({color: '#94a3b8', emissive: '#ef4444', emissiveIntensity: 0, metalness: 0.6, roughness: 0.3});
  const hcWhs = [], smokes = [];
  for (const [wx, wz] of [[-0.046, -0.040], [-0.046, 0.040], [0.046, -0.040], [0.046, 0.040]]) {
    const w = makeChassisWheel(0.022, 0.013, 'z', '#e2e8f0'); w.position.set(wx, 0.022, wz);
    const disc = cylZ(0.015, 0.015, 0.016, 16, rotorMat); disc.position.set(wx, 0.022, wz);
    const sm = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), new THREE.MeshBasicMaterial({color: '#cbd5e1', transparent: true, opacity: 0.55}));
    sm.position.set(wx - 0.01, 0.046, wz * 1.15);
    hillCar.add(w, disc, sm); hcWhs.push(w); smokes.push(sm);
  }
  const engBrakeBadge = new THREE.Mesh(rbox(0.052, 0.010, 0.056, 0.003), MAT.plastic('#16a34a')); engBrakeBadge.position.set(0.035, 0.056, 0);
  hillCar.add(hcBody, hcRoof, engBrakeBadge); tagCut(hcBody, 'srs_airbag_belt_256', null, true);
  rampGrp.add(hillCar);
  hillGrp.add(hillWedge, cliffBack, rampGrp);

  g.add(headonGrp, hillGrp); markKeepXray(g);
  g.userData = {headonGrp, hillGrp, sedan, truck, truckCab, truckBox, hillCar, rotorMat};

  let spinAcc = 0, prevU = 0;
  function update(es, T, S) {
    const isHill = es.roadScene === 'downhill_gear';
    headonGrp.visible = !isHill; hillGrp.visible = isHill;
    const u = Math.max(0, Math.min(1, S.prog ?? 0.35));
    const du = u >= prevU ? (u - prevU) : 0; prevU = u;

    if (!isHill) {
      wetFilm.visible = es.wet;
      const tM = Math.min(1, u / 0.80), sF = 1 - (1 - tM) * (1 - tM);
      const sedTravel = Math.min(0.32, es.totalStopM * 0.0052) * sF;
      const trkTravel = Math.min(0.22, 0.17 * sF);
      // Cả hai xe giảm tốc và đánh lái nhường về đúng làn bên phải theo chiều đi của mình (KNTT tr.135)
      const laneShift = es.safe50m ? 0.068 * Math.min(1, tM * 1.4) : 0.022 * tM;
      sedan.position.set(-0.25 + sedTravel, yTop, 0.012 + laneShift);
      truck.position.set(0.25 - trkTravel, yTop, -0.012 - laneShift);
      spinAcc += du * (1 - tM) * 28;
      for (const w of sedWhs) w.userData.spin.rotation.z = -spinAcc;
      for (const w of trkWhs) w.userData.spin.rotation.z = spinAcc * 0.85;

      const lenR = Math.max(0.02, Math.min(0.26, es.reactM * 0.01));
      const lenB = Math.max(0.02, Math.min(0.34, es.brakeM * 0.01));
      barReact.scale.x = lenR / 0.10; barReact.position.set(-0.25 + lenR * 0.5, yTop + 0.004, 0.132);
      barBrake.scale.x = lenB / 0.10; barBrake.position.set(-0.25 + lenR + lenB * 0.5, yTop + 0.004, 0.132);
      barBrake.material.color.set(es.safe50m ? '#16a34a' : '#dc2626');
    } else {
      const span = es.lowGearOn ? 0.32 : 0.48;
      hillCar.position.x = -0.22 + u * span;
      for (const w of hcWhs) w.userData.spin.rotation.z = -u * (es.lowGearOn ? 16 : 32);
      const hot = !es.lowGearOn;
      rotorMat.color.set(hot ? '#fb923c' : '#94a3b8');
      rotorMat.emissiveIntensity = hot ? (1.2 + 0.35 * Math.sin(T * 10)) : 0;
      engBrakeBadge.visible = es.lowGearOn;
      smokes.forEach((sm, i) => {
        sm.visible = hot;
        if (hot) {
          const ph = ((T * 1.6 + i * 0.25) % 1);
          sm.position.y = 0.038 + ph * 0.036;
          sm.scale.setScalar(0.6 + ph * 0.9);
        }
      });
    }
  }
  return {group: g, update};
}
