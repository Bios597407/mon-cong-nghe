// Không gian 6B (Tỉ lệ 1:1): Ô tô Sedan Khí động học 6 Cụm Đèn ngoài xe & Vùng chiếu sáng Cốt 50m vs Pha 100m trên đường đêm (CD H26.3).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, makeRoadbed, makeChassisWheel} from './cad_chs.js';

export function buildExtLights3D() {
  const g = new THREE.Group();
  const hRoad = 0.030, yTop = Y0 + hRoad;
  g.add(makeRoadbed(0.94, 0.42, hRoad, false));

  // Lớp nhựa đường đổi độ tối Ngày → Đêm + Vạch phân làn + Vạch chuẩn tầm chiếu Cốt (50 m) & Pha (100 m)
  const asphaltMat = new THREE.MeshStandardMaterial({color: '#0f172a', roughness: 0.72, metalness: 0.12});
  const asphalt = new THREE.Mesh(rbox(0.92, 0.003, 0.39, 0.001), asphaltMat);
  asphalt.position.set(0, yTop + 0.0015, 0); asphalt.receiveShadow = true; g.add(asphalt);
  for (let i = -4; i <= 4; i++) {
    const dash = new THREE.Mesh(rbox(0.056, 0.002, 0.007, 0.0005), MAT.shell('#e2e8f0'));
    dash.position.set(i * 0.10, yTop + 0.0032, 0); g.add(dash);
  }
  // Cọc mốc tầm chiếu gần 50 m (x = -0.256) & tầm chiếu xa 100 m (x = -0.41)
  const mark35 = new THREE.Mesh(rbox(0.005, 0.0025, 0.34, 0.0005), MAT.plastic('#22c55e'));
  mark35.position.set(-0.256, yTop + 0.0032, 0);
  const post35 = new THREE.Mesh(rbox(0.012, 0.036, 0.012, 0.002), MAT.plastic('#16a34a'));
  post35.position.set(-0.256, yTop + 0.018, 0.175);
  const mark100 = new THREE.Mesh(rbox(0.005, 0.0025, 0.34, 0.0005), MAT.plastic('#38bdf8'));
  mark100.position.set(-0.41, yTop + 0.0032, 0);
  const post100 = new THREE.Mesh(rbox(0.012, 0.044, 0.012, 0.002), MAT.plastic('#0284c7'));
  post100.position.set(-0.41, yTop + 0.022, 0.175);
  g.add(mark35, post35, mark100, post100);

  // Ô tô Sedan khí động học đặt bên phải (x = +0.16, dài 0.43 m, mũi xe ở x = -0.055) để chừa 40 cm đường trước mũi xe!
  const car = new THREE.Group(); car.position.set(0.16, yTop, 0);
  const prof = new THREE.Shape();
  prof.moveTo(-0.215, 0.030); prof.lineTo(-0.215, 0.064); prof.quadraticCurveTo(-0.195, 0.084, -0.115, 0.090);
  prof.lineTo(-0.048, 0.146); prof.quadraticCurveTo(0.025, 0.156, 0.105, 0.144);
  prof.lineTo(0.165, 0.098); prof.lineTo(0.215, 0.094); prof.lineTo(0.215, 0.034); prof.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(prof, {depth: 0.176, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.006, bevelSegments: 3});
  bodyGeo.translate(0, 0, -0.088);
  const bodyMesh = new THREE.Mesh(bodyGeo, MAT.glossy('#0284c7')); bodyMesh.castShadow = true;
  const glassShape = new THREE.Shape();
  glassShape.moveTo(-0.104, 0.092); glassShape.lineTo(-0.044, 0.140); glassShape.lineTo(0.098, 0.138); glassShape.lineTo(0.150, 0.096); glassShape.closePath();
  const glassGeo = new THREE.ExtrudeGeometry(glassShape, {depth: 0.180, bevelEnabled: false});
  glassGeo.translate(0, 0, -0.090);
  const cabinGlass = new THREE.Mesh(glassGeo, MAT.glass('#0f172a'));
  const grille = new THREE.Mesh(rbox(0.008, 0.024, 0.096, 0.003), MAT.dark()); grille.position.set(-0.220, 0.048, 0);
  for (const [wx, wz] of [[-0.134, -0.092], [-0.134, 0.092], [0.134, -0.092], [0.134, 0.092]]) {
    const w = makeChassisWheel(0.038, 0.024, 'z', '#e2e8f0'); w.position.set(wx, 0.038, wz); car.add(w);
  }
  car.add(bodyMesh, cabinGlass, grille); tagCut(bodyMesh, 'ext_lights_263', null, true);

  // 6 Cụm Đèn ngoài xe chuẩn Cánh Diều H26.3: (1) Pha/Cốt + Sương mù + Báo rẽ, (2) Dừng đỗ, (3) Sự cố Hazard, (4) Chiếu sau, (5) Phanh, (6) Biển số
  const mHead = new THREE.MeshStandardMaterial({color: '#fef9c3', emissive: '#fef08a', emissiveIntensity: 1.2});
  const mFog = new THREE.MeshStandardMaterial({color: '#fde047', emissive: '#facc15', emissiveIntensity: 0.05});
  const mTurn = new THREE.MeshStandardMaterial({color: '#fb923c', emissive: '#f97316', emissiveIntensity: 1.0});
  const mPark = new THREE.MeshStandardMaterial({color: '#e0f2fe', emissive: '#38bdf8', emissiveIntensity: 0.85});
  const mTail = new THREE.MeshStandardMaterial({color: '#f87171', emissive: '#dc2626', emissiveIntensity: 0.7});
  const mBrake = new THREE.MeshStandardMaterial({color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.12});
  const mPlate = new THREE.MeshStandardMaterial({color: '#ffffff', emissive: '#f8fafc', emissiveIntensity: 0.9});
  const mkL = (w, h, d, x, y, z, mat) => {
    const m = new THREE.Mesh(rbox(w, h, d, 0.002), mat); m.position.set(x, y, z); m.userData.part = 'ext_lights_263'; car.add(m); return m;
  };
  for (const sz of [-1, 1]) {
    mkL(0.012, 0.016, 0.034, -0.218, 0.068, sz * 0.064, mHead); // (1) Chiếu sáng trước (Pha/Cốt)
    mkL(0.010, 0.010, 0.024, -0.220, 0.040, sz * 0.068, mFog);  // (1) Đèn sương mù vàng thấp
    mkL(0.010, 0.005, 0.034, -0.219, 0.079, sz * 0.064, mPark); // (2) Đèn vị trí dừng đỗ
    mkL(0.012, 0.013, 0.016, -0.214, 0.068, sz * 0.088, mTurn); // (1,3) Báo rẽ trước / Hazard
    mkL(0.016, 0.010, 0.012, -0.056, 0.104, sz * 0.098, mTurn); // Gương chiếu hậu tích hợp đèn rẽ
    mkL(0.012, 0.013, 0.016, 0.216, 0.080, sz * 0.086, mTurn);  // (1,3) Báo rẽ sau / Hazard
    mkL(0.012, 0.014, 0.034, 0.219, 0.078, sz * 0.060, mTail);  // (4) Đèn chiếu sau (Hậu)
    mkL(0.013, 0.013, 0.028, 0.220, 0.090, sz * 0.058, mBrake); // (5) Đèn phanh đuôi
  }
  mkL(0.008, 0.007, 0.068, 0.106, 0.141, 0, mBrake);            // (5) Đèn phanh thứ 3 trên cao
  mkL(0.006, 0.020, 0.058, 0.220, 0.056, 0, mPlate);            // (6) Biển số trắng phát sáng
  mkL(0.010, 0.005, 0.042, 0.222, 0.068, 0, mHead);             // (6) Đèn soi biển số

  // Chùm nón ánh sáng 3D Pha / Cốt + Chùm sương mù vàng + Vùng rọi sáng thực tế trên mặt nhựa đường!
  const coneGeo = new THREE.ConeGeometry(0.054, 1, 20, 1, true);
  coneGeo.translate(0, -0.5, 0); coneGeo.rotateZ(-Math.PI / 2);
  const coneMat = new THREE.MeshBasicMaterial({color: '#fef08a', transparent: true, opacity: 0.30, side: THREE.DoubleSide, depthWrite: false});
  const cones = [-0.064, 0.064].map((cz) => {
    const c = new THREE.Mesh(coneGeo, coneMat); c.position.set(-0.220, 0.068, cz); c.userData.keepXray = true; car.add(c); return c;
  });
  const fogMat = new THREE.MeshBasicMaterial({color: '#facc15', transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false});
  const fogCones = [-0.068, 0.068].map((cz) => {
    const fc = new THREE.Mesh(coneGeo, fogMat); fc.position.set(-0.221, 0.040, cz); fc.scale.set(0.13, 0.55, 1.35); fc.rotation.z = 0.22;
    fc.userData.keepXray = true; car.add(fc); return fc;
  });
  const poolMat = new THREE.MeshBasicMaterial({color: '#fef08a', transparent: true, opacity: 0.36});
  const roadPool = new THREE.Mesh(rbox(0.20, 0.002, 0.24, 0.001), poolMat);
  roadPool.position.set(-0.34, 0.004, 0); roadPool.userData.keepXray = true; car.add(roadPool);
  const rearGlow = new THREE.Mesh(rbox(0.08, 0.002, 0.22, 0.001), new THREE.MeshBasicMaterial({color: '#ef4444', transparent: true, opacity: 0.18}));
  rearGlow.position.set(0.26, 0.004, 0); rearGlow.userData.keepXray = true; car.add(rearGlow);

  g.add(car); markKeepXray(g);
  const cDay = new THREE.Color('#475569'), cNight = new THREE.Color('#090d16');
  g.userData = {car, cones, fogCones, roadPool, asphaltMat, mBrake, mPlate};

  function update(es, T) {
    const high = es.beam === 'high', low = es.beam === 'low', on = high || low;
    const dk = es.nightPct / 100;
    asphaltMat.color.copy(cDay).lerp(cNight, dk);
    mHead.emissiveIntensity = high ? 1.85 : low ? 1.25 : 0.04;
    mPark.emissiveIntensity = on ? 0.95 : 0.08;
    mTail.emissiveIntensity = on ? 0.85 : 0.06;
    mPlate.emissiveIntensity = on ? 1.15 : 0.10;
    mFog.emissiveIntensity = es.fogOn ? 1.55 : 0.04;
    mBrake.emissiveIntensity = es.brakeLightOn ? 2.0 : 0.06;
    const blink = es.hazardOn && Math.sin(T * 9.5) > 0;
    mTurn.emissiveIntensity = blink ? 1.7 : 0.05;

    coneMat.opacity = 0.18 + dk * 0.22;
    for (const c of cones) {
      c.visible = on;
      c.scale.set(high ? 0.38 : 0.20, high ? 0.82 : 0.64, high ? 1.25 : 1.0);
      c.rotation.z = high ? 0.02 : 0.19; // Cốt chúc xuống vạch 50 m, Pha chiếu thẳng tới vạch 100 m!
    }
    for (const fc of fogCones) fc.visible = es.fogOn;

    roadPool.visible = on || es.fogOn;
    roadPool.position.x = high ? -0.42 : on ? -0.32 : -0.28;
    roadPool.scale.set(high ? 1.75 : on ? 0.95 : 0.65, 1, es.fogOn ? 1.25 : 1.0);
    poolMat.color.set(es.fogOn && !on ? '#facc15' : '#fef08a');
    poolMat.opacity = 0.20 + dk * 0.26;
    rearGlow.visible = on || es.brakeLightOn;
    rearGlow.material.opacity = es.brakeLightOn ? 0.45 : 0.16;
  }
  return {group: g, update};
}
