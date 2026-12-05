// Trạm 5 & Trạm 6 (3D): Hệ thống Nhiên liệu EFI / Diesel Common Rail (H20.6–7 & CD H21.4) + Khởi động điện & Đánh lửa CDI (H20.8 & CD H22.2–3).
// Toàn bộ chân đế đặt khít mặt bệ y = 0.0260 m (Box3 chạm sàn 0,000 mm).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {computeFuelAndIgnMetrics} from './thermo_sim.js';

export function buildFuelAndIgnRigs() {
  const Y0 = 0.026;
  // ================= 1. HỆ THỐNG NHIÊN LIỆU EFI & COMMON RAIL (gFuel) =================
  const gFuel = new THREE.Group();
  const tank = new THREE.Mesh(rbox(0.14, 0.11, 0.15, 0.008), MAT.anod('#0284c7'));
  tank.position.set(-0.29, Y0 + 0.055, 0); tank.castShadow = true; tank.userData.part = 'common_rail'; gFuel.add(tank);

  // 2 bầu lọc (Lọc thô & Lọc tinh) + Bơm chuyển / Bơm cao áp
  const fBase = new THREE.Mesh(rbox(0.24, 0.032, 0.12, 0.004), MAT.dark());
  fBase.position.set(-0.07, Y0 + 0.016, 0); gFuel.add(fBase);
  const flt1 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.078, 20), MAT.glossy('#eab308'));
  flt1.position.set(-0.15, Y0 + 0.071, 0); flt1.userData.part = 'common_rail'; gFuel.add(flt1);
  const hpPump = new THREE.Mesh(rbox(0.072, 0.076, 0.072, 0.005), MAT.steel());
  hpPump.position.set(-0.06, Y0 + 0.070, 0); hpPump.castShadow = true; hpPump.userData.part = 'common_rail'; gFuel.add(hpPump);
  const flt2 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.078, 20), MAT.glossy('#f97316'));
  flt2.position.set(0.025, Y0 + 0.071, 0); flt2.userData.part = 'common_rail'; gFuel.add(flt2);

  // Hộp ECU điều khiển điện tử (Hình 20.6 KNTT & Hình 21.4 Cánh Diều)
  const ecuBox = new THREE.Mesh(rbox(0.11, 0.088, 0.034, 0.005), MAT.pcb('#1e293b'));
  ecuBox.position.set(-0.06, Y0 + 0.195, -0.05); ecuBox.userData.part = 'efi_ecu'; gFuel.add(ecuBox);
  const ecuLed = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 10), new THREE.MeshStandardMaterial({color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.5}));
  ecuLed.position.set(-0.02, Y0 + 0.215, -0.03); gFuel.add(ecuLed);

  // Ống tích áp Common Rail (5) + Van điều áp (6) + Vòi phun (7) vào buồng đốt trong suốt
  const cylStand = new THREE.Mesh(rbox(0.19, 0.032, 0.15, 0.004), MAT.dark());
  cylStand.position.set(0.22, Y0 + 0.016, 0); gFuel.add(cylStand);
  const combChamber = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.145, 26), MAT.glass('#38bdf8'));
  combChamber.position.set(0.22, Y0 + 0.1045, 0); combChamber.userData.part = 'efi_ecu'; gFuel.add(combChamber);
  const railTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.21, 20), MAT.alu());
  railTube.rotation.z = Math.PI / 2; railTube.position.set(0.18, Y0 + 0.228, 0); railTube.userData.part = 'common_rail'; gFuel.add(railTube);
  const regValve = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.035, 16), MAT.gold());
  regValve.rotation.z = Math.PI / 2; regValve.position.set(0.295, Y0 + 0.228, 0); regValve.userData.part = 'common_rail'; gFuel.add(regValve);
  const injector = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.006, 0.058, 18), MAT.steel());
  injector.position.set(0.22, Y0 + 0.192, 0); injector.userData.part = 'efi_ecu'; gFuel.add(injector);
  const sprayCone = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.088, 20), new THREE.MeshStandardMaterial({color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 1.4, transparent: true, opacity: 0.72}));
  sprayCone.position.set(0.22, Y0 + 0.122, 0); gFuel.add(sprayCone);

  // ================= 2. KHỞI ĐỘNG ĐIỆN & ĐÁNH LỬA ĐIỆN TỬ CDI/IC (gIgn) =================
  const gIgn = new THREE.Group();
  // Trái: Ắc quy (7) + Mô-tơ đề 1 chiều (4) + Rơ-le gài khớp (10) + Khớp 1 chiều (12) + Bánh đà (14)
  const bat = new THREE.Mesh(rbox(0.11, 0.095, 0.09, 0.005), MAT.plastic('#1e293b'));
  bat.position.set(-0.31, Y0 + 0.0475, 0.02); bat.castShadow = true; bat.userData.part = 'starter_bendix'; gIgn.add(bat);
  const mStand = new THREE.Mesh(rbox(0.16, 0.044, 0.10, 0.004), MAT.dark());
  mStand.position.set(-0.12, Y0 + 0.022, 0); gIgn.add(mStand);
  const starterBody = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.135, 24), MAT.anod('#1d4ed8'));
  starterBody.rotation.z = Math.PI / 2; starterBody.position.set(-0.13, Y0 + 0.086, 0); starterBody.castShadow = true; starterBody.userData.part = 'starter_bendix'; gIgn.add(starterBody);

  const solenoid = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.088, 20), MAT.gold());
  solenoid.rotation.z = Math.PI / 2; solenoid.position.set(-0.12, Y0 + 0.152, 0); solenoid.userData.part = 'starter_bendix'; gIgn.add(solenoid);
  const shiftFork = new THREE.Mesh(rbox(0.010, 0.078, 0.016, 0.002), MAT.steel());
  shiftFork.position.set(-0.055, Y0 + 0.118, 0.022); gIgn.add(shiftFork);

  const pinion12 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.026, 16), MAT.glossy('#f97316'));
  pinion12.rotation.z = Math.PI / 2; pinion12.userData.part = 'starter_bendix'; pinion12.userData.dragRole = 'prog'; gIgn.add(pinion12);

  const fwStand = new THREE.Mesh(rbox(0.08, 0.036, 0.14, 0.004), MAT.dark());
  fwStand.position.set(0.045, Y0 + 0.018, 0); gIgn.add(fwStand);
  const flywheel = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.024, 36), MAT.steel());
  flywheel.rotation.z = Math.PI / 2; flywheel.position.set(0.045, Y0 + 0.131, 0); flywheel.castShadow = true; flywheel.userData.part = 'starter_bendix'; gIgn.add(flywheel);

  // Phải: Ma-nhê-tô / IC CDI (Tụ CT + SCR) + Biến áp đánh lửa W1/W2 + Bugi phóng hồ quang
  const ignBoard = new THREE.Mesh(rbox(0.24, 0.024, 0.18, 0.004), MAT.pcb('#1e293b'));
  ignBoard.position.set(0.24, Y0 + 0.012, 0); ignBoard.castShadow = true; gIgn.add(ignBoard);
  const capCT = new THREE.Mesh(rbox(0.054, 0.058, 0.042, 0.004), MAT.glossy('#eab308'));
  capCT.position.set(0.16, Y0 + 0.053, 0.02); capCT.userData.part = 'cdi_coil'; gIgn.add(capCT);
  const coilW12 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.098, 22), MAT.plastic('#dc2626'));
  coilW12.position.set(0.25, Y0 + 0.073, -0.01); coilW12.castShadow = true; coilW12.userData.part = 'cdi_coil'; gIgn.add(coilW12);
  const sparkPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.072, 18), MAT.shell('#ffffff'));
  sparkPlug.position.set(0.32, Y0 + 0.088, 0.02); sparkPlug.userData.part = 'cdi_coil'; gIgn.add(sparkPlug);
  const sparkArc = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 1), new THREE.MeshStandardMaterial({color: '#60a5fa', emissive: '#3b82f6', emissiveIntensity: 2.6}));
  sparkArc.position.set(0.32, Y0 + 0.138, 0.02); gIgn.add(sparkArc);

  function update(S, T) {
    if (gFuel.visible) {
      const fm = computeFuelAndIgnMetrics(S), isD = S.fuelType === 'diesel';
      const pulse = ((T * 3.2 * (S.speed || 1)) % 1) < 0.45 && !fm.cloggedInjector;
      sprayCone.visible = pulse;
      sprayCone.material.color.set(isD ? '#fb923c' : '#38bdf8');
      sprayCone.material.emissive.set(isD ? '#ea580c' : '#0284c7');
      sprayCone.scale.setScalar(0.65 + (S.loadPct || 60) / 160);
      ecuLed.material.color.set(fm.cloggedInjector ? '#ef4444' : '#22c55e');
    }
    if (gIgn.visible) {
      const engaged = !!S.cranking;
      pinion12.position.set(engaged ? 0.018 : -0.028, Y0 + 0.086, 0);
      shiftFork.rotation.z = engaged ? -0.22 : 0.12;
      flywheel.rotation.x = T * (engaged ? 4.5 : S.killSwitch ? 0 : 12);
      pinion12.rotation.x = engaged ? -T * 18 : 0;
      sparkArc.visible = !S.killSwitch && ((T * 7 * (S.speed || 1)) % 1) < 0.34;
      sparkArc.scale.setScalar(0.8 + Math.sin(T * 40) * 0.28);
    }
  }
  return {gFuel, gIgn, update};
}
