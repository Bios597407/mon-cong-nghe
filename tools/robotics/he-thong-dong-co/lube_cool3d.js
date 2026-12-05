// Trạm 3 & Trạm 4 (3D): Hệ thống Bôi trơn cưỡng bức (Hình 20.2) & Hệ thống Làm mát tuần hoàn có Van hằng nhiệt (Hình 20.3).
// Toàn bộ chân đế đặt khít mặt bệ y = 0.0260 m (Box3 chạm sàn 0,000 mm).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {computeLubeMetrics, computeCoolingMetrics} from './thermo_sim.js';

export function buildLubeAndCoolRigs() {
  const Y0 = 0.026;
  // ================= 1. HỆ THỐNG BÔI TRƠN CƯỠNG BỨC (gLube) =================
  const gLube = new THREE.Group();
  const sump = new THREE.Mesh(rbox(0.36, 0.054, 0.20, 0.006), MAT.anod('#475569'));
  sump.position.set(0.04, Y0 + 0.027, 0); sump.castShadow = true; sump.userData.part = 'oil_pump'; gLube.add(sump);
  const oilPool = new THREE.Mesh(rbox(0.33, 0.026, 0.17, 0.004), MAT.glossy('#d97706'));
  oilPool.position.set(0.04, Y0 + 0.042, 0); gLube.add(oilPool);

  // Bơm dầu (3) & Van an toàn bơm (4)
  const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.056, 24), MAT.steel());
  pump.position.set(-0.04, Y0 + 0.105, 0); pump.castShadow = true; pump.userData.part = 'oil_pump'; gLube.add(pump);
  const relief4 = new THREE.Mesh(rbox(0.052, 0.026, 0.032, 0.004), MAT.plastic('#dc2626'));
  relief4.position.set(0.025, Y0 + 0.108, 0.02); relief4.userData.part = 'oil_pump'; gLube.add(relief4);

  // Bầu lọc dầu tinh (6) & Van an toàn lọc (5)
  const filterStand = new THREE.Mesh(rbox(0.08, 0.09, 0.08, 0.004), MAT.dark());
  filterStand.position.set(-0.18, Y0 + 0.045, 0); gLube.add(filterStand);
  const filterCan = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.086, 24), MAT.glossy('#ea580c'));
  filterCan.position.set(-0.18, Y0 + 0.132, 0); filterCan.castShadow = true; filterCan.userData.part = 'oil_filter'; gLube.add(filterCan);
  const bypass5 = new THREE.Mesh(rbox(0.048, 0.024, 0.030, 0.004), MAT.gold());
  bypass5.position.set(-0.18, Y0 + 0.082, 0.048); bypass5.userData.part = 'oil_filter'; gLube.add(bypass5);

  // Két làm mát dầu (8) & Van khống chế (7)
  const cooler = new THREE.Mesh(rbox(0.068, 0.145, 0.095, 0.005), MAT.anod('#0284c7'));
  cooler.position.set(-0.31, Y0 + 0.0725, 0); cooler.castShadow = true; cooler.userData.part = 'oil_cooler'; gLube.add(cooler);
  const valve7 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.044, 18), MAT.gold());
  valve7.position.set(-0.24, Y0 + 0.195, 0); valve7.userData.part = 'oil_cooler'; gLube.add(valve7);

  // Đường dầu chính (10) + Trục khuỷu & Trục cam nhận dầu
  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.44, 18), MAT.glossy('#f59e0b'));
  gallery.rotation.z = Math.PI / 2; gallery.position.set(0.02, Y0 + 0.225, 0); gallery.userData.part = 'oil_cooler'; gLube.add(gallery);
  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.014, 24), MAT.shell('#ffffff'));
  gauge.rotation.x = Math.PI / 2; gauge.position.set(-0.16, Y0 + 0.268, 0.01); gauge.userData.part = 'oil_pump'; gLube.add(gauge);
  const camShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.26, 20), MAT.steel());
  camShaft.rotation.z = Math.PI / 2; camShaft.position.set(0.12, Y0 + 0.275, 0); gLube.add(camShaft);
  const crankBrg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.26, 20), MAT.alu());
  crankBrg.rotation.z = Math.PI / 2; crankBrg.position.set(0.12, Y0 + 0.145, 0); gLube.add(crankBrg);

  const oilBeads = Array.from({length: 14}, () => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 8), new THREE.MeshStandardMaterial({color: '#fbbf24', emissive: '#d97706', emissiveIntensity: 0.9}));
    gLube.add(m); return m;
  });

  // ================= 2. HỆ THỐNG LÀM MÁT BẰNG NƯỚC (gCool) =================
  const gCool = new THREE.Group();
  // Két nước (5) + Giàn ống (6) + Quạt gió (7) bên trái
  const rad = new THREE.Mesh(rbox(0.085, 0.245, 0.21, 0.006), MAT.anod('#1e293b'));
  rad.position.set(-0.25, Y0 + 0.1225, 0); rad.castShadow = true; rad.userData.part = 'radiator_fan'; gCool.add(rad);
  const radCore = new THREE.Mesh(rbox(0.065, 0.19, 0.185, 0.003), MAT.anod('#38bdf8'));
  radCore.position.set(-0.25, Y0 + 0.1225, 0); radCore.userData.part = 'radiator_fan'; gCool.add(radCore);

  const fanHub = new THREE.Group(); fanHub.position.set(-0.18, Y0 + 0.125, 0);
  const hubCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.024, 18), MAT.dark());
  hubCyl.rotation.z = Math.PI / 2; hubCyl.userData.part = 'radiator_fan'; fanHub.add(hubCyl);
  for (let i = 0; i < 6; i++) {
    const bl = new THREE.Mesh(rbox(0.006, 0.072, 0.022, 0.002), MAT.plastic('#0284c7'));
    const a = (i * Math.PI) / 3; bl.position.set(0, Math.cos(a) * 0.048, Math.sin(a) * 0.048);
    bl.rotation.x = a; bl.rotation.y = 0.35; bl.userData.part = 'radiator_fan'; fanHub.add(bl);
  }
  gCool.add(fanHub);

  // Thân máy có Áo nước (1) + Nắp máy (2) bên phải
  const engBase = new THREE.Mesh(rbox(0.30, 0.04, 0.20, 0.005), MAT.dark());
  engBase.position.set(0.14, Y0 + 0.02, 0); engBase.castShadow = true; gCool.add(engBase);
  const jacket = new THREE.Mesh(rbox(0.28, 0.165, 0.18, 0.008), MAT.glass('#0ea5e9'));
  jacket.position.set(0.14, Y0 + 0.1225, 0); jacket.userData.part = 'thermostat'; gCool.add(jacket);
  for (let i = -1; i <= 1; i++) {
    const liner = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.15, 20), MAT.steel());
    liner.position.set(0.14 + i * 0.078, Y0 + 0.122, 0); gCool.add(liner);
  }
  const headCool = new THREE.Mesh(rbox(0.29, 0.038, 0.185, 0.006), MAT.alu());
  headCool.position.set(0.14, Y0 + 0.224, 0); gCool.add(headCool);

  // Van hằng nhiệt (4) + Ống tắt (8) + Bơm nước (10) ở giữa
  const wPumpStand = new THREE.Mesh(rbox(0.07, 0.06, 0.07, 0.004), MAT.dark());
  wPumpStand.position.set(-0.04, Y0 + 0.03, 0); gCool.add(wPumpStand);
  const wPump = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.045, 24), MAT.anod('#16a34a'));
  wPump.rotation.x = Math.PI / 2; wPump.position.set(-0.04, Y0 + 0.075, 0); wPump.userData.part = 'radiator_fan'; gCool.add(wPump);

  const thermoBody = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.054, 24), MAT.gold());
  thermoBody.position.set(-0.04, Y0 + 0.228, 0); thermoBody.userData.part = 'thermostat'; thermoBody.userData.dragRole = 'prog'; gCool.add(thermoBody);
  const thermoDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.010, 20), MAT.plastic('#dc2626'));
  thermoDisc.userData.part = 'thermostat'; gCool.add(thermoDisc);

  const bypassPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.12, 16), MAT.plastic('#f97316'));
  bypassPipe.position.set(-0.04, Y0 + 0.15, 0); bypassPipe.userData.part = 'thermostat'; gCool.add(bypassPipe);
  const topHose = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.18, 16), MAT.plastic('#ef4444'));
  topHose.rotation.z = Math.PI / 2; topHose.position.set(-0.145, Y0 + 0.232, 0); gCool.add(topHose);
  const botHose = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.18, 16), MAT.plastic('#0284c7'));
  botHose.rotation.z = Math.PI / 2; botHose.position.set(-0.145, Y0 + 0.068, 0); gCool.add(botHose);

  const waterBeads = Array.from({length: 14}, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), new THREE.MeshStandardMaterial({color: i < 7 ? '#ef4444' : '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.7}));
    gCool.add(m); return m;
  });

  function update(S, T) {
    if (gLube.visible) {
      const lb = computeLubeMetrics(S);
      camShaft.rotation.x = T * 5; crankBrg.rotation.x = T * 10;
      filterCan.material.color.set(S.filterClog ? '#dc2626' : '#ea580c');
      oilBeads.forEach((b, i) => {
        const u = (T * 0.65 * (S.speed || 1) + i / 14) % 1;
        if (u < 0.3) b.position.set(-0.04 - (u / 0.3) * (lb.coolerShare > 0.5 ? 0.27 : 0.14), Y0 + 0.105 + u * 0.2, 0.03);
        else if (u < 0.72) b.position.set(-0.18 + ((u - 0.3) / 0.42) * 0.38, Y0 + 0.225, 0.02);
        else b.position.set(0.20, Y0 + 0.225 - ((u - 0.72) / 0.28) * 0.16, 0.02);
      });
    }
    if (gCool.visible) {
      const cl = computeCoolingMetrics(S);
      fanHub.rotation.x = T * (cl.fanRpm / 120);
      thermoDisc.position.set(-0.04, Y0 + 0.215 + cl.radShare * 0.024, 0.036);
      jacket.material.color.set(cl.boiling ? '#ef4444' : cl.effectiveTemp > 90 ? '#f97316' : '#0ea5e9');
      waterBeads.forEach((b, i) => {
        const u = (T * 0.58 * (S.speed || 1) + i / 14) % 1;
        const goRad = cl.radShare >= 0.5 || (cl.radShare > 0 && i % 2 === 0);
        b.material.color.set(u < 0.55 ? '#ef4444' : goRad ? '#38bdf8' : '#fb923c');
        if (u < 0.35) b.position.set(0.22 - (u / 0.35) * 0.26, Y0 + 0.232, 0.03);
        else if (goRad) b.position.set(-0.04 - Math.sin(((u - 0.35) / 0.65) * Math.PI) * 0.21, Y0 + 0.232 - ((u - 0.35) / 0.65) * 0.164, 0.03);
        else b.position.set(-0.04, Y0 + 0.232 - ((u - 0.35) / 0.65) * 0.158, 0.03);
      });
    }
  }
  return {gLube, gCool, update};
}
