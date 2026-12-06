// Trạm 3 & Trạm 4 (3D sắc nét): Bôi trơn cưỡng bức (bơm bánh răng, lò xo van, ống uốn) + Làm mát Nước (H20.3) & Không khí có tấm hướng gió (H20.4).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {computeLubeMetrics, computeCoolingMetrics} from './thermo_sim.js';
import {makeGearWheel, makeHelixSpring, makePipeTube} from './valvetrain3d.js';

export function buildLubeAndCoolRigs() {
  const Y0 = 0.026;
  // ================= 1. HỆ THỐNG BÔI TRƠN CƯỠNG BỨC (gLube) =================
  const gLube = new THREE.Group();
  const sump = new THREE.Mesh(rbox(0.36, 0.054, 0.20, 0.006), MAT.anod('#475569'));
  sump.position.set(0.04, Y0 + 0.027, 0); sump.castShadow = true; sump.userData.part = 'oil_pump'; gLube.add(sump);
  const oilPool = new THREE.Mesh(rbox(0.33, 0.026, 0.17, 0.004), MAT.glossy('#d97706'));
  oilPool.position.set(0.04, Y0 + 0.042, 0); gLube.add(oilPool);

  // Bơm dầu 2 bánh răng ăn khớp thật (3) & Van bi lò xo an toàn bơm (4)
  const pumpBox = new THREE.Mesh(rbox(0.095, 0.062, 0.048, 0.006), MAT.glass('#334155'));
  pumpBox.position.set(-0.04, Y0 + 0.108, 0); pumpBox.userData.part = 'oil_pump'; gLube.add(pumpBox);
  const gPumpL = makeGearWheel(0.020, 0.020, 10, MAT.gold()); gPumpL.position.set(-0.058, Y0 + 0.108, 0.006);
  const gPumpR = makeGearWheel(0.020, 0.020, 10, MAT.steel()); gPumpR.position.set(-0.022, Y0 + 0.108, 0.006);
  gPumpL.traverse((x) => { x.userData.part = 'oil_pump'; }); gPumpR.traverse((x) => { x.userData.part = 'oil_pump'; });
  gLube.add(gPumpL, gPumpR);

  const reliefSpr = makeHelixSpring(0.009, 0.002, 4, 0.032, MAT.plastic('#dc2626'));
  reliefSpr.position.set(0.035, Y0 + 0.092, 0.02); reliefSpr.userData.part = 'oil_pump'; gLube.add(reliefSpr);

  // Bầu lọc dầu tinh có gân (6) & Van an toàn lọc (5)
  const filterStand = new THREE.Mesh(rbox(0.08, 0.09, 0.08, 0.004), MAT.dark());
  filterStand.position.set(-0.18, Y0 + 0.045, 0); gLube.add(filterStand);
  const filterCan = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.086, 24), MAT.glossy('#ea580c'));
  filterCan.position.set(-0.18, Y0 + 0.132, 0); filterCan.castShadow = true; filterCan.userData.part = 'oil_filter'; gLube.add(filterCan);
  const bypass5 = makeHelixSpring(0.008, 0.0018, 4, 0.028, MAT.gold());
  bypass5.rotation.z = Math.PI / 2; bypass5.position.set(-0.165, Y0 + 0.082, 0.046); bypass5.userData.part = 'oil_filter'; gLube.add(bypass5);

  // Két làm mát dầu 6 lá tản nhiệt (8) & Van khống chế (7)
  const cooler = new THREE.Group(); cooler.position.set(-0.31, Y0 + 0.075, 0);
  const cCore = new THREE.Mesh(rbox(0.056, 0.15, 0.088, 0.004), MAT.anod('#0284c7')); cooler.add(cCore);
  for (let i = -3; i <= 3; i++) {
    const fin = new THREE.Mesh(rbox(0.072, 0.004, 0.096, 0.001), MAT.alu()); fin.position.y = i * 0.019; cooler.add(fin);
  }
  cooler.traverse((x) => { x.userData.part = 'oil_cooler'; }); gLube.add(cooler);
  const valve7 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.044, 18), MAT.gold());
  valve7.position.set(-0.24, Y0 + 0.195, 0); valve7.userData.part = 'oil_cooler'; gLube.add(valve7);

  // Ống dẫn dầu uốn cong 3D + Đường dầu chính (10) + Trục cam & Trục khuỷu
  gLube.add(makePipeTube([[-0.04, Y0 + 0.055, 0], [-0.04, Y0 + 0.108, 0], [-0.18, Y0 + 0.115, 0], [-0.18, Y0 + 0.225, 0], [0.22, Y0 + 0.225, 0]], 0.009, MAT.glossy('#f59e0b')));
  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.014, 24), MAT.shell('#ffffff'));
  gauge.rotation.x = Math.PI / 2; gauge.position.set(-0.14, Y0 + 0.268, 0.01); gauge.userData.part = 'oil_pump'; gLube.add(gauge);
  const camShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 20), MAT.steel());
  camShaft.rotation.z = Math.PI / 2; camShaft.position.set(0.11, Y0 + 0.275, 0); gLube.add(camShaft);
  const crankBrg = makeGearWheel(0.028, 0.022, 16, MAT.alu()); crankBrg.position.set(0.11, Y0 + 0.145, 0); gLube.add(crankBrg);

  const oilBeads = Array.from({length: 14}, () => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 8), new THREE.MeshStandardMaterial({color: '#fbbf24', emissive: '#d97706', emissiveIntensity: 0.9}));
    gLube.add(m); return m;
  });

  // ================= 2. HỆ THỐNG LÀM MÁT NƯỚC (waterGrp) & KHÔNG KHÍ (airGrp) =================
  const gCool = new THREE.Group(), waterGrp = new THREE.Group(), airGrp = new THREE.Group();
  const rad = new THREE.Mesh(rbox(0.085, 0.245, 0.21, 0.006), MAT.anod('#1e293b'));
  rad.position.set(-0.25, Y0 + 0.1225, 0); rad.castShadow = true; rad.userData.part = 'radiator_fan'; waterGrp.add(rad);
  for (let i = -4; i <= 4; i++) {
    const slat = new THREE.Mesh(rbox(0.068, 0.005, 0.186, 0.001), MAT.anod('#38bdf8'));
    slat.position.set(-0.25, Y0 + 0.1225 + i * 0.021, 0); slat.userData.part = 'radiator_fan'; waterGrp.add(slat);
  }
  const fanHub = new THREE.Group(); fanHub.position.set(-0.18, Y0 + 0.125, 0);
  for (let i = 0; i < 6; i++) {
    const bl = new THREE.Mesh(rbox(0.006, 0.072, 0.022, 0.002), MAT.plastic('#0284c7'));
    const a = (i * Math.PI) / 3; bl.position.set(0, Math.cos(a) * 0.048, Math.sin(a) * 0.048); bl.rotation.x = a; bl.rotation.y = 0.35; bl.userData.part = 'radiator_fan'; fanHub.add(bl);
  }
  waterGrp.add(fanHub);

  const engBase = new THREE.Mesh(rbox(0.30, 0.04, 0.20, 0.005), MAT.dark()); engBase.position.set(0.14, Y0 + 0.02, 0); waterGrp.add(engBase);
  const jacket = new THREE.Mesh(rbox(0.28, 0.165, 0.18, 0.008), MAT.glass('#0ea5e9')); jacket.position.set(0.14, Y0 + 0.1225, 0); jacket.userData.part = 'thermostat'; waterGrp.add(jacket);
  for (let i = -1; i <= 1; i++) {
    const liner = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.15, 20), MAT.steel()); liner.position.set(0.14 + i * 0.078, Y0 + 0.122, 0); waterGrp.add(liner);
  }
  const wPumpStand = new THREE.Mesh(rbox(0.07, 0.056, 0.07, 0.004), MAT.dark()); wPumpStand.position.set(-0.04, Y0 + 0.028, 0); waterGrp.add(wPumpStand);
  const wPump = makeGearWheel(0.032, 0.028, 12, MAT.anod('#16a34a')); wPump.position.set(-0.04, Y0 + 0.075, 0); wPump.traverse((x) => { x.userData.part = 'radiator_fan'; }); waterGrp.add(wPump);

  const thermoSpr = makeHelixSpring(0.016, 0.0024, 4, 0.042, MAT.gold()); thermoSpr.position.set(-0.04, Y0 + 0.208, 0); thermoSpr.userData.part = 'thermostat'; thermoSpr.userData.dragRole = 'prog'; waterGrp.add(thermoSpr);
  const thermoDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.010, 20), MAT.plastic('#dc2626')); thermoDisc.userData.part = 'thermostat'; waterGrp.add(thermoDisc);
  waterGrp.add(
    makePipeTube([[0.14, Y0 + 0.228, 0], [-0.04, Y0 + 0.232, 0], [-0.25, Y0 + 0.228, 0]], 0.011, MAT.plastic('#ef4444')),
    makePipeTube([[-0.25, Y0 + 0.068, 0], [-0.04, Y0 + 0.068, 0], [0.14, Y0 + 0.072, 0]], 0.011, MAT.plastic('#0284c7')),
    makePipeTube([[-0.04, Y0 + 0.228, 0], [-0.04, Y0 + 0.075, 0]], 0.010, MAT.plastic('#f97316')),
  );
  const waterBeads = Array.from({length: 12}, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), new THREE.MeshStandardMaterial({color: i < 6 ? '#ef4444' : '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.7}));
    waterGrp.add(m); return m;
  });

  // Làm mát bằng không khí Hình 20.4 (Quạt gió 1 + 3 Xi lanh cánh tản nhiệt 2 + Tấm hướng gió 3 + Vỏ bọc 4)
  const airBase = new THREE.Mesh(rbox(0.56, 0.032, 0.20, 0.005), MAT.dark()); airBase.position.set(0, Y0 + 0.016, 0); airGrp.add(airBase);
  const shroud = new THREE.Mesh(rbox(0.52, 0.17, 0.18, 0.008), MAT.glass('#38bdf8')); shroud.position.set(0.02, Y0 + 0.117, 0); shroud.userData.part = 'air_baffle'; airGrp.add(shroud);
  const airFan = makeGearWheel(0.052, 0.024, 9, MAT.plastic('#0284c7')); airFan.rotation.y = Math.PI / 2; airFan.position.set(-0.23, Y0 + 0.118, 0); airFan.traverse((x) => { x.userData.part = 'air_baffle'; }); airGrp.add(airFan);
  for (let c = -1; c <= 1; c++) {
    const cx = 0.03 + c * 0.125;
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.135, 20), MAT.steel()); cyl.position.set(cx, Y0 + 0.10, 0); airGrp.add(cyl);
    for (let f = 0; f < 6; f++) {
      const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.050, 0.0035, 20), MAT.alu()); fin.position.set(cx, Y0 + 0.055 + f * 0.018, 0); fin.userData.part = 'air_baffle'; airGrp.add(fin);
    }
    const baffle = new THREE.Mesh(rbox(0.055, 0.006, 0.14, 0.002), MAT.gold()); baffle.position.set(cx - 0.022, Y0 + 0.172, 0); baffle.rotation.z = -0.35; baffle.userData.part = 'air_baffle'; airGrp.add(baffle);
  }
  airGrp.visible = false;
  gCool.add(waterGrp, airGrp);

  function update(S, T) {
    if (gLube.visible) {
      const lb = computeLubeMetrics(S);
      gPumpL.rotation.z = T * 8; gPumpR.rotation.z = -T * 8; crankBrg.rotation.z = T * 6;
      filterCan.material.color.set(S.filterClog ? '#dc2626' : '#ea580c');
      oilBeads.forEach((b, i) => {
        const u = (T * 0.65 * (S.speed || 1) + i / 14) % 1;
        if (u < 0.3) b.position.set(-0.04 - (u / 0.3) * (lb.coolerShare > 0.5 ? 0.27 : 0.14), Y0 + 0.108 + u * 0.2, 0.03);
        else if (u < 0.72) b.position.set(-0.18 + ((u - 0.3) / 0.42) * 0.38, Y0 + 0.225, 0.02);
        else b.position.set(0.20, Y0 + 0.225 - ((u - 0.72) / 0.28) * 0.16, 0.02);
      });
    }
    if (gCool.visible) {
      const isAir = S.coolMode === 'air';
      waterGrp.visible = !isAir; airGrp.visible = isAir;
      if (isAir) { airFan.rotation.x = T * 14; return; }
      const cl = computeCoolingMetrics(S);
      fanHub.rotation.x = T * (cl.fanRpm / 120); wPump.rotation.z = -T * 9;
      thermoDisc.position.set(-0.04, Y0 + 0.215 + cl.radShare * 0.024, 0.028);
      jacket.material.color.set(cl.boiling ? '#ef4444' : cl.effectiveTemp > 90 ? '#f97316' : '#0ea5e9');
      waterBeads.forEach((b, i) => {
        const u = (T * 0.58 * (S.speed || 1) + i / 12) % 1, goRad = cl.radShare >= 0.5 || (cl.radShare > 0 && i % 2 === 0);
        b.material.color.set(u < 0.55 ? '#ef4444' : goRad ? '#38bdf8' : '#fb923c');
        if (u < 0.35) b.position.set(0.20 - (u / 0.35) * 0.24, Y0 + 0.232, 0.03);
        else if (goRad) b.position.set(-0.04 - Math.sin(((u - 0.35) / 0.65) * Math.PI) * 0.21, Y0 + 0.232 - ((u - 0.35) / 0.65) * 0.164, 0.03);
        else b.position.set(-0.04, Y0 + 0.232 - ((u - 0.35) / 0.65) * 0.156, 0.03);
      });
    }
  }
  return {gLube, gCool, update};
}
