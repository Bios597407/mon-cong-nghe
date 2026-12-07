// Trạm 6 CAD 3D: Mạch Điện & Máy khởi động Bendix 9 CT (H30.1, H26.2), Đèn ngoài xe (H26.3), Túi khí/Đai an toàn (H25.6) & Sa bàn 50 m (H25.1).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylX, makeGearX, makeRoadbed, makeChassisWheel, makeLinkRod, orientLink, makePipe, makeFlowStream} from './cad_chs.js';
import {computeElecSafetyState} from './kinematics_sim.js';

export function buildElecSafetyStation() {
  const g = new THREE.Group();
  const hRoad = 0.036, yTop = Y0 + hRoad;
  g.add(makeRoadbed(0.88, 0.38, hRoad, true));

  // CHẾ ĐỘ 1: Hệ thống Cung cấp điện + Giá đỡ Máy phát/Đề + Cuộn hút Bendix H30.1 + Ô tô Đèn H26.3
  const elecGrp = new THREE.Group();
  const batt = new THREE.Mesh(rbox(0.082, 0.056, 0.054, 0.005), MAT.dark()); batt.position.set(-0.31, yTop + 0.028, 0.09);
  const altStand = new THREE.Mesh(rbox(0.032, 0.110, 0.032, 0.004), MAT.anod('#475569')); altStand.position.set(-0.31, yTop + 0.055, -0.05);
  const alt = cylX(0.028, 0.028, 0.048, 16, MAT.alu()); alt.position.set(-0.31, yTop + 0.135, -0.05);
  const fly = makeGearX(0.056, 0.012, 24, MAT.steel(), 0.012); fly.position.set(-0.08, yTop + 0.072, -0.04);
  const flyShaft = cylX(0.012, 0.012, 0.052, 14, MAT.anod('#334155')); flyShaft.position.set(-0.06, yTop + 0.072, -0.04);
  const stStand = new THREE.Mesh(rbox(0.050, 0.046, 0.036, 0.004), MAT.anod('#475569')); stStand.position.set(-0.22, yTop + 0.023, -0.04);
  const starterBody = cylX(0.026, 0.026, 0.078, 16, MAT.anod('#1e293b')); starterBody.position.set(-0.22, yTop + 0.072, -0.04);
  const solShell = cylX(0.016, 0.016, 0.052, 14, MAT.glass('#334155')); solShell.position.set(-0.22, yTop + 0.118, -0.04);
  const solCore = cylX(0.011, 0.011, 0.034, 12, MAT.gold()); solCore.position.set(-0.22, yTop + 0.118, -0.04);
  const beltLoop = makeLinkRod(MAT.dark(), 0.005); orientLink(beltLoop, [-0.285, yTop + 0.135, -0.05], [-0.08, yTop + 0.080, -0.04], 0.0045);
  const bendixPin = makeGearX(0.016, 0.014, 11, MAT.accent(), 0.006); bendixPin.position.set(-0.14, yTop + 0.072, -0.04);
  const bendixFork = makeLinkRod(MAT.steel(), 0.0045);
  const eWire = makePipe([[-0.31, yTop + 0.058, 0.09], [-0.28, yTop + 0.11, 0.04], [-0.24, yTop + 0.118, -0.04]], 0.003, MAT.accent());
  const eFlow = makeFlowStream(eWire.curve, 8, 0.0035, '#eab308');
  tagCut(batt, 'alt_battery_12', null, true); tagCut(alt, 'alt_battery_12', null, true);
  tagCut(starterBody, 'starter_bendix_56', null, true); tagCut(bendixPin, 'starter_bendix_56', null, true);
  elecGrp.add(altStand, flyShaft, stStand, solShell, beltLoop);

  // Mô hình Ô tô Đèn ngoài xe Hình 26.3 bên phải
  const carGrp = new THREE.Group(); carGrp.position.set(0.20, yTop, 0.01);
  const carBody = new THREE.Mesh(rbox(0.28, 0.048, 0.135, 0.012), MAT.glossy('#0284c7')); carBody.position.y = 0.046;
  const carRoof = new THREE.Mesh(rbox(0.145, 0.036, 0.115, 0.010), MAT.glass('#0f172a')); carRoof.position.set(0.01, 0.086, 0);
  [[-0.085, -0.068], [-0.085, 0.068], [0.085, -0.068], [0.085, 0.068]].forEach(([wx, wz]) => {
    const w = makeChassisWheel(0.028, 0.018, 'z', '#cbd5e1'); w.position.set(wx, 0.028, wz); carGrp.add(w);
  });
  const headLMat = new THREE.MeshStandardMaterial({color: '#fef08a', emissive: '#fef08a', emissiveIntensity: 0.9});
  const tailLMat = new THREE.MeshStandardMaterial({color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.9});
  const turnLMat = new THREE.MeshStandardMaterial({color: '#f97316', emissive: '#f97316', emissiveIntensity: 0.8});
  const mkLamp = (x, y, z, mat) => { const m = new THREE.Mesh(rbox(0.010, 0.014, 0.022, 0.003), mat); m.position.set(x, y, z); m.userData.part = 'ext_lights_263'; return m; };
  carGrp.add(carBody, carRoof,
    mkLamp(-0.141, 0.052, -0.042, headLMat), mkLamp(-0.141, 0.052, 0.042, headLMat),
    mkLamp(0.141, 0.054, -0.044, tailLMat), mkLamp(0.141, 0.054, 0.044, tailLMat),
    mkLamp(-0.140, 0.040, -0.054, turnLMat), mkLamp(0.140, 0.040, 0.054, turnLMat));
  tagCut(carBody, 'ext_lights_263', null, true);
  elecGrp.add(batt, alt, fly, starterBody, solCore, bendixPin, bendixFork, eWire.mesh, eFlow.mesh, carGrp);

  // CHẾ ĐỘ 2: Ghế Đai an toàn + Túi khí bung H25.6 + Tablo Đèn báo + Sa bàn An toàn 50 m H25.1
  const safeGrp = new THREE.Group();
  const seatBase = new THREE.Mesh(rbox(0.072, 0.020, 0.072, 0.005), MAT.anod('#334155')); seatBase.position.set(-0.31, yTop + 0.042, 0.02);
  const seatBack = new THREE.Mesh(rbox(0.022, 0.112, 0.072, 0.006), MAT.anod('#334155')); seatBack.position.set(-0.34, yTop + 0.092, 0.02);
  const torso = new THREE.Mesh(rbox(0.028, 0.070, 0.048, 0.008), MAT.satin('#e2e8f0')); torso.position.set(-0.305, yTop + 0.088, 0.02);
  const headD = new THREE.Mesh(new THREE.SphereGeometry(0.020, 14, 12), MAT.satin('#fde68a')); headD.position.set(-0.30, yTop + 0.140, 0.02);
  const armD = makeLinkRod(MAT.satin('#cbd5e1'), 0.005); orientLink(armD, [-0.30, yTop + 0.105, 0.044], [-0.21, yTop + 0.105, 0.036], 0.007);
  const belt = makeLinkRod(MAT.plastic('#16a34a'), 0.004); orientLink(belt, [-0.32, yTop + 0.118, -0.004], [-0.29, yTop + 0.056, 0.044], 0.004);
  const sWheel = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.004, 10, 20), MAT.dark()); sWheel.position.set(-0.21, yTop + 0.105, 0.02); sWheel.rotation.y = Math.PI / 2;
  const airbag = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 14), MAT.shell('#ffffff')); airbag.position.set(-0.245, yTop + 0.115, 0.02); airbag.visible = false;
  const tablo = new THREE.Mesh(rbox(0.018, 0.048, 0.095, 0.004), MAT.dark()); tablo.position.set(-0.175, yTop + 0.120, 0.02);
  const ledColors = ['#dc2626', '#dc2626', '#f59e0b', '#16a34a'];
  const leds = ledColors.map((c, i) => {
    const m = new THREE.Mesh(rbox(0.006, 0.012, 0.014, 0.002), new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: 0.9}));
    m.position.set(-0.185, yTop + 0.125, -0.016 + i * 0.022); m.userData.part = 'tablo_cluster_264'; return m;
  });
  tagCut(torso, 'srs_airbag_belt_256', null, true); tagCut(airbag, 'srs_airbag_belt_256', null, true); tagCut(tablo, 'tablo_cluster_264', null, true);

  // Sa bàn 50 m: Ô tô con xanh (sau, x=-0.11) vs Ô tô tải thùng vàng (trước, x=+0.17 nằm gọn bên trái nhãn phải)
  const sedan = new THREE.Group(); sedan.position.set(-0.11, yTop, 0.02);
  const sedBody = new THREE.Mesh(rbox(0.090, 0.028, 0.050, 0.008), MAT.glossy('#0284c7')); sedBody.position.y = 0.024;
  sedan.add(sedBody);
  [[-0.028, -0.026], [-0.028, 0.026], [0.028, -0.026], [0.028, 0.026]].forEach(([wx, wz]) => {
    const w = makeChassisWheel(0.014, 0.010, 'z', '#cbd5e1'); w.position.set(wx, 0.014, wz); sedan.add(w);
  });
  const truckGrp = new THREE.Group(); truckGrp.position.set(0.17, yTop, 0.02);
  const truckCab = new THREE.Mesh(rbox(0.038, 0.046, 0.058, 0.006), MAT.plastic('#eab308')); truckCab.position.set(0.040, 0.034, 0);
  const truckBox = new THREE.Mesh(rbox(0.088, 0.060, 0.062, 0.006), MAT.shell('#f8fafc')); truckBox.position.set(-0.025, 0.040, 0);
  truckGrp.add(truckCab, truckBox);
  [[-0.045, -0.031], [-0.045, 0.031], [0.036, -0.031], [0.036, 0.031]].forEach(([wx, wz]) => {
    const w = makeChassisWheel(0.017, 0.011, 'z', '#94a3b8'); w.position.set(wx, 0.017, wz); truckGrp.add(w);
  });
  const ticks = [-0.062, 0.005, 0.072, 0.138].map((tx) => {
    const tk = new THREE.Mesh(rbox(0.004, 0.003, 0.075, 0.001), MAT.shell('#f8fafc')); tk.position.set(tx, yTop + 0.002, 0.02); return tk;
  });
  const barReact = new THREE.Mesh(rbox(0.10, 0.005, 0.020, 0.001), MAT.plastic('#f59e0b'));
  const barBrake = new THREE.Mesh(rbox(0.15, 0.005, 0.020, 0.001), MAT.plastic('#16a34a'));
  tagCut(truckBox, 'srs_airbag_belt_256', null, true);
  safeGrp.add(seatBase, seatBack, torso, headD, armD, belt, sWheel, airbag, tablo, ...leds, sedan, truckGrp, ...ticks, barReact, barBrake);

  g.add(elecGrp, safeGrp); markKeepXray(g);

  function update(S, T) {
    const es = computeElecSafetyState(S), safeMode = S.elecMode === 'tablo_50m';
    elecGrp.visible = !safeMode; safeGrp.visible = safeMode;
    if (!safeMode) {
      const start = es.bendixEngaged, spinV = start ? 3.2 : es.altCharging ? 6.0 : 0;
      solCore.position.x = start ? -0.235 : -0.21;
      bendixPin.position.x = start ? -0.118 : -0.160;
      orientLink(bendixFork, [solCore.position.x, yTop + 0.118, -0.04], [bendixPin.position.x - 0.01, yTop + 0.072, -0.04], 0.004);
      fly.rotation.x += spinV * 0.03; bendixPin.rotation.x -= spinV * 0.08; alt.rotation.x += spinV * 0.05;
      eFlow.update(T * 1.8, start || es.altCharging, start ? '#f97316' : '#22c55e', 1);
      headLMat.emissiveIntensity = es.lightsOn ? 1.2 : 0.05;
      tailLMat.emissiveIntensity = es.lightsOn ? 1.0 : 0.05;
      turnLMat.emissiveIntensity = es.hazardOn && Math.sin(T * 8) > 0 ? 1.3 : 0.05;
    } else {
      belt.userData.rod.material.color.set(es.seatbeltOn ? '#16a34a' : '#dc2626');
      airbag.visible = es.crashTest;
      if (es.crashTest) airbag.scale.setScalar(0.85 + 0.15 * Math.sin(T * 6));
      const scale50 = 0.20 / 50; // 50 m ứng khoảng 0.20 m trên sa bàn (-0.062 -> +0.138)
      const lenR = Math.min(0.26, es.reactM * scale50), lenB = Math.min(0.28, es.brakeM * scale50);
      barReact.scale.x = Math.max(0.05, lenR / 0.10); barReact.position.set(-0.062 + lenR * 0.5, yTop + 0.006, 0.02);
      barBrake.scale.x = Math.max(0.05, lenB / 0.15); barBrake.position.set(-0.062 + lenR + lenB * 0.5, yTop + 0.006, 0.02);
      barBrake.material.color.set(es.safe50m ? '#16a34a' : '#dc2626');
    }
  }
  return {group: g, update};
}
