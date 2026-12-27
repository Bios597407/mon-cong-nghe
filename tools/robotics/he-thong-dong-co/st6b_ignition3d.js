// Không gian 6B (Tỉ lệ 1:1): Đánh lửa điện tử không tiếp điểm CDI (SC H29.2 · CD H22.2) ⇄ Đánh lửa Ắc quy có Bộ chia điện 4 Bugi (KNTT H20.10).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {Y0, tagPart, latY, makeCutHousing, makeFlange, makePipe, makeFlowStream} from './cad_parts.js';

function makeSparkPlug(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.016, 6), MAT.steel()); hex.position.y = 0.018;
  const ins = latY([[0, 0.024], [0.0085, 0.024], [0.0085, 0.056], [0.005, 0.068], [0, 0.068]], 18, 0, Math.PI * 2, MAT.shell('#f8fafc'));
  const thd = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.018, 14), MAT.anod('#475569')); thd.position.y = 0.004;
  const gnd = new THREE.Mesh(rbox(0.008, 0.009, 0.003, 0.0005), MAT.steel()); gnd.position.set(0.003, -0.008, 0);
  const arcPts = [[0, -0.003, 0], [-0.003, -0.006, 0.002], [0.003, -0.009, -0.001], [0, -0.012, 0]];
  const arc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts.map((p) => new THREE.Vector3(...p))), 8, 0.0028, 6, false),
    new THREE.MeshBasicMaterial({color: '#93c5fd'}));
  arc.userData.keepXray = true;
  g.add(hex, ins, thd, gnd, arc); g.userData = {arc}; return g;
}

export function buildIgnition6B() {
  const g = new THREE.Group(), cdiGrp = new THREE.Group(), distGrp = new THREE.Group();
  const bench = new THREE.Mesh(rbox(0.70, 0.016, 0.28, 0.004), MAT.dark());
  bench.position.set(0, Y0 + 0.008, 0); bench.castShadow = true; g.add(bench);
  const yTop = Y0 + 0.016;

  // === CHẾ ĐỘ 1: ĐÁNH LỬA ĐIỆN TỬ KHÔNG TIẾP ĐIỂM CDI (Sách cũ Hình 29.2 tr.126 & Cánh Diều Hình 22.2) ===
  const magStand = new THREE.Mesh(rbox(0.036, 0.088, 0.048, 0.004), MAT.anod('#334155')); magStand.position.set(-0.23, yTop + 0.044, 0);
  const magStator = latY([[0.052, -0.016], [0.058, -0.016], [0.058, 0.016], [0.052, 0.016]], 28, Math.PI * 0.15, Math.PI * 1.70, MAT.anod('#475569'));
  magStator.rotation.x = Math.PI / 2; magStator.position.set(-0.23, yTop + 0.096, 0);
  const coilWN = new THREE.Mesh(rbox(0.030, 0.018, 0.026, 0.003), MAT.glossy('#d97706')); coilWN.position.set(-0.23, yTop + 0.136, 0);
  const coilWDK = new THREE.Mesh(rbox(0.018, 0.024, 0.024, 0.003), MAT.plastic('#0284c7')); coilWDK.position.set(-0.188, yTop + 0.074, 0);
  const magRotor = new THREE.Group(); magRotor.position.set(-0.23, yTop + 0.096, 0.004);
  const poleN = new THREE.Mesh(rbox(0.026, 0.022, 0.022, 0.004), MAT.plastic('#0284c7')); poleN.position.x = -0.014;
  const poleS = new THREE.Mesh(rbox(0.026, 0.022, 0.022, 0.004), MAT.plastic('#dc2626')); poleS.position.x = 0.014;
  const magHub = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.030, 14), MAT.steel()); magHub.rotation.x = Math.PI / 2;
  magRotor.add(poleN, poleS, magHub);

  // Khóa điện (4) nối mát tắt máy + Hộp CDI cắt mở lộ Đ1, Đ2, Tụ CT & SCR ĐĐK + Biến áp W1/W2 + Bugi (3)
  const swBase = new THREE.Mesh(rbox(0.076, 0.018, 0.050, 0.004), MAT.anod('#1e293b')); swBase.position.set(-0.11, yTop + 0.009, 0.075);
  const killBlade = new THREE.Group(); killBlade.position.set(-0.13, yTop + 0.022, 0.075);
  const kBar = new THREE.Mesh(rbox(0.044, 0.006, 0.010, 0.002), MAT.gold()); kBar.position.x = 0.020; killBlade.add(kBar);

  const cdiCase = makeCutHousing(0.145, 0.086, 0.110, 0.005, MAT.pcb('#0f172a'), false); cdiCase.position.set(-0.01, yTop + 0.043, 0);
  const d1 = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.024, 12), MAT.plastic('#0284c7')); d1.rotation.z = Math.PI / 2; d1.position.set(-0.052, yTop + 0.042, -0.022);
  const d2 = d1.clone(); d2.position.set(-0.052, yTop + 0.042, 0.022);
  const capMat = new THREE.MeshStandardMaterial({color: '#eab308', emissive: '#ca8a04', emissiveIntensity: 0.3, roughness: 0.3});
  const capCT = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.052, 18), capMat); capCT.position.set(0.004, yTop + 0.040, -0.015); capCT.userData.keepXray = true; capCT.userData.dynMat = true;
  const scrMat = new THREE.MeshStandardMaterial({color: '#22c55e', emissive: '#16a34a', emissiveIntensity: 1.2});
  const scrDDK = new THREE.Mesh(rbox(0.022, 0.032, 0.012, 0.002), scrMat); scrDDK.position.set(0.036, yTop + 0.038, 0.024); scrDDK.userData.keepXray = true; scrDDK.userData.dynMat = true;

  const coil2 = latY([[0.024, 0], [0.030, 0], [0.030, 0.108], [0.024, 0.108]], 24, Math.PI * 0.24, Math.PI * 1.48, MAT.anod('#b91c1c'));
  coil2.position.set(0.145, yTop + 0.012, -0.015);
  const coreW12 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.092, 16), MAT.glossy('#d97706')); coreW12.position.set(0.145, yTop + 0.064, -0.015); coreW12.userData.keepXray = true;
  const cylCut = latY([[0.034, 0], [0.040, 0], [0.040, 0.082], [0.034, 0.082]], 24, Math.PI * 0.22, Math.PI * 1.54, MAT.anod('#334155'));
  cylCut.position.set(0.255, yTop + 0.006, 0.015);
  const plugCdi = makeSparkPlug(0.255, yTop + 0.096, 0.015);
  const pCdiIn = makePipe([[-0.23, yTop + 0.136, 0], [-0.14, yTop + 0.115, 0], [-0.07, yTop + 0.055, -0.02]], 0.0038, MAT.plastic('#eab308'));
  const pCdiOut = makePipe([[0.05, yTop + 0.055, -0.015], [0.145, yTop + 0.055, -0.015]], 0.0038, MAT.plastic('#f97316'), 10);
  const pCdiHt = makePipe([[0.145, yTop + 0.122, -0.015], [0.20, yTop + 0.175, 0], [0.255, yTop + 0.164, 0.015]], 0.0042, MAT.plastic('#dc2626'), 16);
  const fCdiIn = makeFlowStream(pCdiIn.curve, 8, 0.0038, '#fde047'), fCdiHt = makeFlowStream(pCdiHt.curve, 8, 0.0042, '#60a5fa');
  cdiGrp.add(magStand, magStator, coilWN, coilWDK, magRotor, swBase, killBlade, cdiCase, d1, d2, capCT, scrDDK, coil2, coreW12, cylCut, plugCdi, pCdiIn.mesh, pCdiOut.mesh, pCdiHt.mesh, fCdiIn.mesh, fCdiHt.mesh);
  tagPart(cdiGrp, 'cdi_coil');

  // === CHẾ ĐỘ 2: ĐÁNH LỬA THƯỜNG DÙNG ẮC QUY & BỘ CHIA ĐIỆN 4 BUGI 1-3-4-2 (KNTT Hình 20.10 tr.106) ===
  const bat1 = new THREE.Mesh(rbox(0.088, 0.068, 0.068, 0.005), MAT.anod('#0f172a')); bat1.position.set(-0.275, yTop + 0.034, 0.048);
  const res3 = new THREE.Mesh(rbox(0.064, 0.022, 0.026, 0.004), MAT.shell('#e2e8f0')); res3.position.set(-0.165, yTop + 0.032, 0.068);
  const swBoost4 = new THREE.Group(); swBoost4.position.set(-0.195, yTop + 0.056, 0.068);
  const boostArm = new THREE.Mesh(rbox(0.058, 0.006, 0.010, 0.002), MAT.plastic('#ea580c')); boostArm.position.x = 0.028; swBoost4.add(boostArm);
  const coil5 = latY([[0.022, 0], [0.028, 0], [0.028, 0.105], [0.022, 0.105]], 22, Math.PI * 0.24, Math.PI * 1.48, MAT.anod('#b91c1c'));
  coil5.position.set(-0.155, yTop + 0.012, -0.035);
  const core5 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.088, 14), MAT.glossy('#d97706')); core5.position.set(-0.155, yTop + 0.060, -0.035);

  // Bộ tạo xung tiếp điểm cam 4 cạnh (7) + Tụ dập tia lửa (6) + Bộ chia điện 4 cực (9) → 4 Bugi XL1..XL4 (11)
  // Cam 4 vấu đặt đứng, quay cùng tốc độ con quay chia điện; biên dạng lấy từ đúng khoảng mở tiếp điểm
  const RB7 = 0.0145, H7 = 0.0032, MO7 = 0.64, nang7 = (u) => { const t = ((u % 1) + 1) % 1; return t < MO7 ? 0 : H7 * Math.sin((Math.PI * (t - MO7)) / (1 - MO7)) ** 2; };
  const sh7 = new THREE.Shape(); for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 2, r = RB7 + nang7(a / (Math.PI / 2)); i ? sh7.lineTo(r * Math.sin(a), r * Math.cos(a)) : sh7.moveTo(r * Math.sin(a), r * Math.cos(a)); }
  const geo7 = new THREE.ExtrudeGeometry(sh7, {depth: 0.016, bevelEnabled: false}); geo7.rotateX(Math.PI / 2); geo7.translate(0, 0.008, 0);
  const cam7 = new THREE.Group(), vau7 = new THREE.Mesh(geo7, MAT.steel()), truc7 = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.052, 14), MAT.gold()); truc7.position.y = -0.010; vau7.castShadow = true; cam7.add(vau7, truc7); cam7.position.set(-0.048, yTop + 0.036, 0.048);
  const cond6 = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.032, 14), MAT.alu()); cond6.position.set(-0.092, yTop + 0.024, 0.052);
  const TAY7 = 0.030, breakerArm = new THREE.Group(); breakerArm.position.set(-0.048 - TAY7, yTop + 0.036, 0.048 + RB7 + 0.010);
  const brBar = new THREE.Mesh(rbox(0.054, 0.006, 0.004, 0.001), MAT.gold()); brBar.position.x = 0.026;
  const got7 = new THREE.Mesh(rbox(0.005, 0.006, 0.0095, 0.0008), MAT.plastic('#7c2d12')); got7.position.set(TAY7, 0, -0.00515); // gót cách điện tì lên cam
  const chot7 = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.036, 12), MAT.steel()); chot7.position.y = -0.016;
  const td7 = new THREE.Mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 0.003, 12), MAT.steel()); td7.rotation.x = Math.PI / 2; td7.position.set(0.050, 0, -0.0035); breakerArm.add(brBar, got7, chot7, td7);
  const tdCo = td7.clone(); tdCo.position.set(-0.048 - TAY7 + 0.050, yTop + 0.036, 0.048 + RB7 + 0.010 - 0.0066); const gia7 = new THREE.Mesh(rbox(0.008, 0.042, 0.004, 0.001), MAT.anod('#475569')); gia7.position.set(tdCo.position.x, yTop + 0.021, tdCo.position.z - 0.0035); distGrp.add(tdCo, gia7); // má vít cố định

  const distPed = makeFlange(0.044, 0.014, 6, MAT.anod('#334155')); distPed.position.set(0.028, yTop + 0.022, -0.015);
  const distBowl = latY([[0.040, 0], [0.045, 0], [0.045, 0.058], [0.040, 0.058]], 26, Math.PI * 0.22, Math.PI * 1.52, MAT.anod('#1e293b'));
  distBowl.position.set(0.028, yTop + 0.030, -0.015);
  const distRotor = new THREE.Group(); distRotor.position.set(0.028, yTop + 0.072, -0.015);
  const rotFinger = new THREE.Mesh(rbox(0.036, 0.008, 0.012, 0.002), MAT.gold()); rotFinger.position.x = 0.014; distRotor.add(rotFinger);

  const head4 = new THREE.Mesh(rbox(0.21, 0.056, 0.105, 0.006), MAT.anod('#334155')); head4.position.set(0.22, yTop + 0.034, 0.010);
  const plugs4 = [], htFlows4 = [];
  for (let i = 0; i < 4; i++) {
    const px = 0.145 + i * 0.048, ang = ([0, 3, 1, 2][i] / 4) * Math.PI * 2; // cọc chia điện nối theo thứ tự nổ 1–3–4–2, không nối theo thứ tự xi lanh
    const tx = 0.028 + Math.cos(ang) * 0.034, tz = -0.015 + Math.sin(ang) * 0.034;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.018, 10), MAT.gold()); post.position.set(tx, yTop + 0.088, tz);
    const sp = makeSparkPlug(px, yTop + 0.068, 0.010);
    const wire = makePipe([[tx, yTop + 0.096, tz], [(tx + px) * 0.5, yTop + 0.165 + i * 0.008, 0], [px, yTop + 0.136, 0.010]], 0.0032, MAT.plastic('#dc2626'), 14);
    const fl = makeFlowStream(wire.curve, 6, 0.0036, '#60a5fa');
    distGrp.add(post, sp, wire.mesh, fl.mesh); plugs4.push(sp); htFlows4.push(fl);
  }
  const pCenterHt = makePipe([[-0.155, yTop + 0.118, -0.035], [-0.06, yTop + 0.158, -0.025], [0.028, yTop + 0.095, -0.015]], 0.0038, MAT.plastic('#ea580c'), 14);
  distGrp.add(bat1, res3, swBoost4, coil5, core5, cam7, cond6, breakerArm, distPed, distBowl, distRotor, head4, pCenterHt.mesh);
  tagPart(distGrp, 'dist_ign_2010');

  g.add(cdiGrp, distGrp);
  g.userData = {cdiGrp, distGrp, magRotor, plugCdi, plugs4, distRotor, killBlade, swBoost4, cam7, breakerArm, nang7, TAY7, htFlows4};

  function update(st6, T) {
    const isDist = st6.ignType === 'dist_4';
    cdiGrp.visible = !isDist; distGrp.visible = isDist;
    const w = T * (st6.ignRpm / 380);
    if (!isDist) {
      magRotor.rotation.z = -w;
      killBlade.rotation.z = st6.kill ? 0 : 0.52;
      const fired = !st6.kill && (((w - 0.482) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) < 0.5; // mỗi vòng nam châm một lần, khi cực từ quét qua cuộn điều khiển WĐK
      plugCdi.userData.arc.visible = fired;
      capMat.emissiveIntensity = st6.kill ? 0.05 : (fired ? 0.2 : 0.85);
      scrMat.color.set(st6.kill ? '#ef4444' : fired ? '#fde047' : '#22c55e');
      fCdiIn.update(T * 1.6, !st6.kill, '#fde047', 1);
      fCdiHt.update(T * 2.4, fired, '#60a5fa', 1.1);
    } else {
      const u = st6.phan ?? st6.sec; cam7.rotation.y = -u * (Math.PI / 2);
      distRotor.rotation.y = -(Math.floor(u) + (u % 1) - 0.72) * (Math.PI / 2); // quay đều; đúng lúc tiếp điểm mở thì mỏ quẹt đối diện cọc
      swBoost4.rotation.z = st6.bypassRes ? 0 : 0.48;
      breakerArm.rotation.y = -Math.asin(nang7(u) / TAY7);
      const cylIdx = st6.firingCyl - 1;
      plugs4.forEach((sp, i) => {
        const on = st6.sparkFlash && i === cylIdx;
        sp.userData.arc.visible = on;
        htFlows4[i].update(T * 2.5, on, '#60a5fa', 1.1);
      });
    }
  }
  return {group: g, update};
}
