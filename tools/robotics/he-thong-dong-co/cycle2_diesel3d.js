// Trạm 2 (3D): Đối sánh song song Động cơ Xăng 2 kì (3 cửa khí · 360°) vs Động cơ Diesel 4 kì (Vòi phun tự cháy · 720°).
// Mọi chân bệ đứng chuẩn trên mặt bệ y = 0.0260 m (Box3 chạm sàn 0,000 mm).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {computeTwoStrokeState, computeDiesel4State} from './thermo_sim.js';

export function buildTwoStrokeVsDieselRig() {
  const group = new THREE.Group();
  const Y0 = 0.026;

  // --- BÊN TRÁI (x = -0.18): ĐỘNG CƠ XĂNG 2 KÌ (Hình 18.4 SGK) ---
  const g2 = new THREE.Group(); g2.position.set(-0.18, 0, 0);
  const base2 = new THREE.Mesh(rbox(0.22, 0.024, 0.18, 0.004), MAT.dark());
  base2.position.set(0, Y0 + 0.012, 0); base2.castShadow = true; g2.add(base2);

  // Các-te kín nén hòa khí sơ bộ
  const ccase2 = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.10, 28), MAT.anod('#64748b'));
  ccase2.rotation.x = Math.PI / 2; ccase2.position.set(0, Y0 + 0.085, 0); ccase2.userData.part = 'port_transfer'; g2.add(ccase2);

  // Thân xi lanh cắt nửa trước + Cánh tản nhiệt
  const cyl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.145, 28, 1, false, Math.PI * 0.15, Math.PI * 1.7), MAT.alu());
  cyl2.position.set(0, Y0 + 0.195, 0); cyl2.castShadow = true; cyl2.userData.part = 'piston_2t'; g2.add(cyl2);
  for (let i = 0; i < 5; i++) {
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.004, 24, 1, false, Math.PI * 0.18, Math.PI * 1.64), MAT.anod('#94a3b8'));
    fin.position.set(0, Y0 + 0.165 + i * 0.022, 0); g2.add(fin);
  }
  const head2 = new THREE.Mesh(rbox(0.13, 0.026, 0.11, 0.005), MAT.alu());
  head2.position.set(0, Y0 + 0.28, 0); g2.add(head2);
  const plug2 = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.036, 16), MAT.shell('#f8fafc'));
  plug2.position.set(0, Y0 + 0.305, 0); plug2.userData.part = 'cdi_coil'; g2.add(plug2);

  // 3 Cửa khí đặc trưng Hình 18.4: Đường quét trái, Cửa thải phải trên, Cửa nạp phải dưới
  const trfPipe = new THREE.Mesh(rbox(0.026, 0.095, 0.034, 0.004), MAT.plastic('#0284c7'));
  trfPipe.position.set(-0.064, Y0 + 0.145, 0); trfPipe.userData.part = 'port_transfer'; g2.add(trfPipe);
  const exhPipe = new THREE.Mesh(rbox(0.048, 0.022, 0.032, 0.004), MAT.plastic('#dc2626'));
  exhPipe.position.set(0.072, Y0 + 0.192, 0); exhPipe.userData.part = 'port_exhaust'; g2.add(exhPipe);
  const inlPipe = new THREE.Mesh(rbox(0.048, 0.020, 0.032, 0.004), MAT.plastic('#16a34a'));
  inlPipe.position.set(0.072, Y0 + 0.146, 0); inlPipe.userData.part = 'piston_2t'; g2.add(inlPipe);

  const piston2 = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.052, 24), MAT.anod('#e2e8f0'));
  piston2.userData.part = 'piston_2t'; piston2.userData.dragRole = 'prog'; g2.add(piston2);
  const crank2 = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.024, 24), MAT.steel());
  crank2.rotation.x = Math.PI / 2; crank2.position.set(0, Y0 + 0.085, 0.022); crank2.userData.dragRole = 'prog'; g2.add(crank2);
  const rod2 = new THREE.Mesh(rbox(0.014, 0.095, 0.012, 0.002), MAT.steel()); g2.add(rod2);
  const flame2 = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 12), new THREE.MeshStandardMaterial({color: '#fb923c', emissive: '#ea580c', emissiveIntensity: 1.4, transparent: true, opacity: 0.75}));
  flame2.position.set(0, Y0 + 0.245, 0); g2.add(flame2);

  // --- BÊN PHẢI (x = +0.18): ĐỘNG CƠ DIESEL 4 KÌ (Tỉ số nén cao + Vòi phun tự cháy) ---
  const g4 = new THREE.Group(); g4.position.set(0.18, 0, 0);
  const base4 = new THREE.Mesh(rbox(0.24, 0.024, 0.18, 0.004), MAT.dark());
  base4.position.set(0, Y0 + 0.012, 0); base4.castShadow = true; g4.add(base4);
  const block4 = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.19, 28, 1, false, Math.PI * 0.15, Math.PI * 1.7), MAT.anod('#475569'));
  block4.position.set(0, Y0 + 0.13, 0); block4.castShadow = true; g4.add(block4);
  const head4 = new THREE.Mesh(rbox(0.15, 0.034, 0.12, 0.005), MAT.steel());
  head4.position.set(0, Y0 + 0.242, 0); g4.add(head4);

  // Vòi phun cao áp ở tâm + 2 Xupap Nạp (xanh) & Thải (đỏ)
  const inj4 = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.006, 0.056, 16), MAT.gold());
  inj4.position.set(0, Y0 + 0.278, 0); inj4.userData.part = 'diesel_inj'; g4.add(inj4);
  const vIn = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.004, 0.048, 16), MAT.plastic('#16a34a'));
  const vEx = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.004, 0.048, 16), MAT.plastic('#dc2626'));
  g4.add(vIn, vEx);

  const piston4 = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.046, 24), MAT.alu());
  piston4.userData.part = 'diesel_inj'; piston4.userData.dragRole = 'prog'; g4.add(piston4);
  const crank4 = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.024, 24), MAT.steel());
  crank4.rotation.x = Math.PI / 2; crank4.position.set(0, Y0 + 0.078, 0.022); crank4.userData.dragRole = 'prog'; g4.add(crank4);
  const rod4 = new THREE.Mesh(rbox(0.015, 0.095, 0.012, 0.002), MAT.steel()); g4.add(rod4);
  const spray4 = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.055, 18), new THREE.MeshStandardMaterial({color: '#facc15', emissive: '#f97316', emissiveIntensity: 1.8, transparent: true, opacity: 0.85}));
  spray4.position.set(0, Y0 + 0.212, 0); g4.add(spray4);

  // Các hạt dòng khí quét vòng 2 kì
  const gasDots = Array.from({length: 10}, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), MAT.plastic(i < 5 ? '#38bdf8' : '#ef4444'));
    g2.add(m); return m;
  });

  group.add(g2, g4);

  function update(S) {
    const s2 = computeTwoStrokeState(S.prog * 360);
    const s4 = computeDiesel4State(S.prog * 720, S.dieselEps || 18);
    const r2 = 0.028, a2 = (s2.deg * Math.PI) / 180;
    const py2 = Y0 + 0.148 + s2.yNorm * 0.056;
    piston2.position.set(0, py2, 0.012);
    const px2 = Math.sin(a2) * r2, cy2 = Y0 + 0.085 + Math.cos(a2) * r2;
    rod2.position.set(px2 * 0.5, (py2 + cy2) * 0.5, 0.018);
    rod2.rotation.z = Math.atan2(px2, py2 - cy2);
    flame2.visible = s2.deg < 85;
    flame2.scale.setScalar(0.65 + (1 - s2.yNorm) * 0.55);

    gasDots.forEach((d, i) => {
      const u = ((S.prog * 3 + i * 0.2) % 1);
      if (i < 5) { d.visible = s2.trfOpen; d.position.set(-0.064 + u * 0.055, Y0 + 0.11 + u * 0.11, 0.015); }
      else { d.visible = s2.exhOpen; d.position.set(0.02 + u * 0.075, Y0 + 0.192 + u * 0.015, 0.015); }
    });

    const r4 = 0.028, a4 = (s4.deg * Math.PI) / 180;
    const py4 = Y0 + 0.138 + s4.yNorm * 0.056;
    piston4.position.set(0, py4, 0.012);
    const px4 = Math.sin(a4) * r4, cy4 = Y0 + 0.078 + Math.cos(a4) * r4;
    rod4.position.set(px4 * 0.5, (py4 + cy4) * 0.5, 0.018);
    rod4.rotation.z = Math.atan2(px4, py4 - cy4);
    vIn.position.set(-0.026, Y0 + (s4.inOpen ? 0.228 : 0.240), 0.012);
    vEx.position.set(0.026, Y0 + (s4.exOpen ? 0.228 : 0.240), 0.012);
    spray4.visible = s4.inject || (s4.stroke === 3 && s4.deg < 430);
    spray4.scale.setScalar(s4.inject ? 1.0 : 0.72);
  }
  return {group, update};
}
