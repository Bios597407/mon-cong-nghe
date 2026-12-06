// Trạm 5 & Trạm 6 (3D sắc nét): Chế hòa khí Venturi (H20.5) + EFI/Common Rail (H20.6–7 & CD H21.4) + Bánh đà & Bánh răng đề ăn khớp thật (H20.8).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {computeFuelAndIgnMetrics} from './thermo_sim.js';
import {makeGearWheel, makeHelixSpring, makePipeTube} from './valvetrain3d.js';

export function buildFuelAndIgnRigs() {
  const Y0 = 0.026;
  // ================= 1. HỆ THỐNG NHIÊN LIỆU: CHẾ HÒA KHÍ (carbGrp) vs EFI / COMMON RAIL (injGrp) =================
  const gFuel = new THREE.Group(), injGrp = new THREE.Group(), carbGrp = new THREE.Group();
  const tank = new THREE.Mesh(rbox(0.14, 0.11, 0.15, 0.008), MAT.anod('#0284c7'));
  tank.position.set(-0.29, Y0 + 0.055, 0); tank.castShadow = true; tank.userData.part = 'common_rail'; injGrp.add(tank);

  const fBase = new THREE.Mesh(rbox(0.24, 0.032, 0.12, 0.004), MAT.dark()); fBase.position.set(-0.07, Y0 + 0.016, 0); injGrp.add(fBase);
  const flt1 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.078, 20), MAT.glossy('#eab308')); flt1.position.set(-0.15, Y0 + 0.071, 0); flt1.userData.part = 'common_rail'; injGrp.add(flt1);
  const hpPump = new THREE.Mesh(rbox(0.072, 0.076, 0.072, 0.005), MAT.steel()); hpPump.position.set(-0.06, Y0 + 0.070, 0); hpPump.userData.part = 'common_rail'; injGrp.add(hpPump);
  const flt2 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.078, 20), MAT.glossy('#f97316')); flt2.position.set(0.025, Y0 + 0.071, 0); flt2.userData.part = 'common_rail'; injGrp.add(flt2);

  const ecuBox = new THREE.Mesh(rbox(0.11, 0.088, 0.034, 0.005), MAT.pcb('#1e293b')); ecuBox.position.set(-0.06, Y0 + 0.195, -0.05); ecuBox.userData.part = 'efi_ecu'; injGrp.add(ecuBox);
  const ecuLed = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 10), new THREE.MeshStandardMaterial({color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.5}));
  ecuLed.position.set(-0.02, Y0 + 0.215, -0.03); injGrp.add(ecuLed);

  const cylStand = new THREE.Mesh(rbox(0.19, 0.032, 0.15, 0.004), MAT.dark()); cylStand.position.set(0.22, Y0 + 0.016, 0); injGrp.add(cylStand);
  const combChamber = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.145, 26), MAT.glass('#38bdf8')); combChamber.position.set(0.22, Y0 + 0.1045, 0); combChamber.userData.part = 'efi_ecu'; injGrp.add(combChamber);
  const railTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.21, 20), MAT.alu()); railTube.rotation.z = Math.PI / 2; railTube.position.set(0.18, Y0 + 0.228, 0); railTube.userData.part = 'common_rail'; injGrp.add(railTube);
  const regValve = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.035, 16), MAT.gold()); regValve.rotation.z = Math.PI / 2; regValve.position.set(0.295, Y0 + 0.228, 0); regValve.userData.part = 'common_rail'; injGrp.add(regValve);
  injGrp.add(makePipeTube([[-0.06, Y0 + 0.108, 0], [0.02, Y0 + 0.228, 0], [0.12, Y0 + 0.228, 0]], 0.007, MAT.steel()));
  const injector = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.006, 0.058, 18), MAT.steel()); injector.position.set(0.22, Y0 + 0.192, 0); injector.userData.part = 'efi_ecu'; injGrp.add(injector);
  const sprayCone = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.088, 20), new THREE.MeshStandardMaterial({color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 1.4, transparent: true, opacity: 0.72}));
  sprayCone.position.set(0.22, Y0 + 0.122, 0); injGrp.add(sprayCone);

  // Bộ chế hòa khí 3D (Hình 20.5 KNTT & Hình 21.1 Cánh Diều: Buồng phao 4 + Phao nổi + Gíc-lơ 5 + Họng Venturi 6 + Bướm ga 7)
  const cStand = new THREE.Mesh(rbox(0.46, 0.032, 0.18, 0.005), MAT.dark()); cStand.position.set(0, Y0 + 0.016, 0); carbGrp.add(cStand);
  const floatBowl = new THREE.Mesh(rbox(0.15, 0.12, 0.12, 0.008), MAT.glass('#0284c7')); floatBowl.position.set(-0.11, Y0 + 0.092, 0); floatBowl.userData.part = 'carb_venturi'; carbGrp.add(floatBowl);
  const floatBall = new THREE.Mesh(new THREE.SphereGeometry(0.030, 18, 14), MAT.glossy('#facc15')); floatBall.position.set(-0.11, Y0 + 0.105, 0); floatBall.userData.part = 'carb_venturi'; carbGrp.add(floatBall);
  const venturiTop = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.028, 0.095, 24, 1, true), MAT.alu()); venturiTop.position.set(0.11, Y0 + 0.205, 0); venturiTop.userData.part = 'carb_venturi'; carbGrp.add(venturiTop);
  const venturiBot = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.052, 0.125, 24, 1, true), MAT.glass('#64748b')); venturiBot.position.set(0.11, Y0 + 0.095, 0); venturiBot.userData.part = 'carb_venturi'; carbGrp.add(venturiBot);
  carbGrp.add(makePipeTube([[-0.04, Y0 + 0.065, 0], [0.05, Y0 + 0.115, 0], [0.105, Y0 + 0.155, 0]], 0.006, MAT.gold()));
  const throttle = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.005, 20), MAT.plastic('#dc2626'));
  throttle.position.set(0.11, Y0 + 0.078, 0); throttle.userData.part = 'carb_venturi'; throttle.userData.dragRole = 'prog'; carbGrp.add(throttle);
  carbGrp.visible = false;
  gFuel.add(injGrp, carbGrp);

  // ================= 2. KHỞI ĐỘNG ĐIỆN BÁNH RĂNG THẬT & ĐÁNH LỬA CDI/IC (gIgn) =================
  const gIgn = new THREE.Group();
  const bat = new THREE.Mesh(rbox(0.11, 0.095, 0.09, 0.005), MAT.plastic('#1e293b')); bat.position.set(-0.31, Y0 + 0.0475, 0.02); bat.userData.part = 'starter_bendix'; gIgn.add(bat);
  const mStand = new THREE.Mesh(rbox(0.16, 0.044, 0.10, 0.004), MAT.dark()); mStand.position.set(-0.13, Y0 + 0.022, 0); gIgn.add(mStand);
  const starterBody = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.135, 24), MAT.anod('#1d4ed8'));
  starterBody.rotation.z = Math.PI / 2; starterBody.position.set(-0.13, Y0 + 0.086, 0); starterBody.userData.part = 'starter_bendix'; gIgn.add(starterBody);

  const solenoid = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.082, 20), MAT.gold());
  solenoid.rotation.z = Math.PI / 2; solenoid.position.set(-0.125, Y0 + 0.152, 0); solenoid.userData.part = 'starter_bendix'; gIgn.add(solenoid);
  const returnSpr9 = makeHelixSpring(0.012, 0.002, 5, 0.036, MAT.steel());
  returnSpr9.rotation.z = Math.PI / 2; returnSpr9.position.set(-0.075, Y0 + 0.152, 0); returnSpr9.userData.part = 'starter_bendix'; gIgn.add(returnSpr9);
  const shiftFork = new THREE.Mesh(rbox(0.010, 0.078, 0.016, 0.002), MAT.steel()); shiftFork.position.set(-0.055, Y0 + 0.118, 0.022); gIgn.add(shiftFork);

  const pinion12 = makeGearWheel(0.021, 0.024, 11, MAT.glossy('#f97316'));
  pinion12.rotation.y = Math.PI / 2; pinion12.traverse((x) => { x.userData.part = 'starter_bendix'; x.userData.dragRole = 'prog'; }); gIgn.add(pinion12);

  const fwStand = new THREE.Mesh(rbox(0.08, 0.034, 0.14, 0.004), MAT.dark()); fwStand.position.set(0.052, Y0 + 0.017, 0); gIgn.add(fwStand);
  const flywheel = makeGearWheel(0.088, 0.022, 34, MAT.steel());
  flywheel.rotation.y = Math.PI / 2; flywheel.position.set(0.052, Y0 + 0.128, 0); flywheel.traverse((x) => { x.userData.part = 'starter_bendix'; }); gIgn.add(flywheel);

  const ignBoard = new THREE.Mesh(rbox(0.23, 0.024, 0.18, 0.004), MAT.pcb('#1e293b')); ignBoard.position.set(0.24, Y0 + 0.012, 0); gIgn.add(ignBoard);
  const capCT = new THREE.Mesh(rbox(0.054, 0.058, 0.042, 0.004), MAT.glossy('#eab308')); capCT.position.set(0.16, Y0 + 0.053, 0.02); capCT.userData.part = 'cdi_coil'; gIgn.add(capCT);
  const coilW12 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.098, 22), MAT.plastic('#dc2626')); coilW12.position.set(0.25, Y0 + 0.073, -0.01); coilW12.userData.part = 'cdi_coil'; gIgn.add(coilW12);
  const sparkPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.072, 18), MAT.shell('#ffffff')); sparkPlug.position.set(0.32, Y0 + 0.088, 0.02); sparkPlug.userData.part = 'cdi_coil'; gIgn.add(sparkPlug);
  const sparkArc = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 1), new THREE.MeshStandardMaterial({color: '#60a5fa', emissive: '#3b82f6', emissiveIntensity: 2.6}));
  sparkArc.position.set(0.32, Y0 + 0.138, 0.02); gIgn.add(sparkArc);

  function update(S, T) {
    if (gFuel.visible) {
      const isCarb = S.fuelType === 'carb';
      carbGrp.visible = isCarb; injGrp.visible = !isCarb;
      if (isCarb) { throttle.rotation.z = 0.2 + ((S.loadPct || 60) / 100) * 1.25; floatBall.position.y = Y0 + 0.105 + Math.sin(T * 4) * 0.004; return; }
      const fm = computeFuelAndIgnMetrics(S), isD = S.fuelType === 'diesel';
      sprayCone.visible = ((T * 3.2 * (S.speed || 1)) % 1) < 0.45 && !fm.cloggedInjector;
      sprayCone.material.color.set(isD ? '#fb923c' : '#38bdf8'); sprayCone.material.emissive.set(isD ? '#ea580c' : '#0284c7');
      sprayCone.scale.setScalar(0.65 + (S.loadPct || 60) / 160);
      ecuLed.material.color.set(fm.cloggedInjector ? '#ef4444' : '#22c55e');
    }
    if (gIgn.visible) {
      const engaged = !!S.cranking;
      pinion12.position.set(engaged ? 0.022 : -0.026, Y0 + 0.086, 0);
      shiftFork.rotation.z = engaged ? -0.22 : 0.12;
      flywheel.rotation.x = T * (engaged ? 4.5 : S.killSwitch ? 0 : 12);
      pinion12.rotation.x = engaged ? -T * 18 : 0;
      sparkArc.visible = !S.killSwitch && ((T * 7 * (S.speed || 1)) % 1) < 0.34;
    }
  }
  return {gFuel, gIgn, update};
}
