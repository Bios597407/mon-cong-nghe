// Trạm 2A (3D Cutaway CAD Công nghiệp): Bài 18 Động cơ Xăng 2 kì (360° · 3 cửa khí H18.4) vs Diesel 4 kì (720° · Vòi phun).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {computeTwoStrokeState, computeDiesel4State, nangXupap, VX4} from './thermo_sim.js';
import {Y0, tagPart, latY, makeFlange, makePiston, makeConRod, makeCrankThrow, poseSliderCrank, makePoppetValve, makeHelix, makePipe, makeFlowStream} from './cad_parts.js';

export function buildCyclesStation() {
  const g = new THREE.Group();
  const R = 0.024, L = 0.076, yc = Y0 + 0.072;
  const rail = new THREE.Mesh(rbox(0.56, 0.014, 0.14, 0.004), MAT.dark()); rail.position.set(0, Y0 + 0.007, 0); g.add(rail);

  // ================= TRÁI (x = -0.195): ĐỘNG CƠ XĂNG 2 KÌ CẮT DỌC (Hình 18.4) =================
  const g2 = new THREE.Group(); g2.position.set(-0.195, 0, 0);
  const b2 = new THREE.Mesh(rbox(0.24, 0.018, 0.16, 0.004), MAT.anod('#334155')); b2.position.set(0, Y0 + 0.009, 0); b2.castShadow = true; g2.add(b2);
  const cc2 = latY([[0.043, -0.044], [0.052, -0.044], [0.052, 0.044], [0.043, 0.044]], 28, Math.PI * 0.14, Math.PI * 1.72, MAT.anod('#475569'));
  cc2.rotation.x = Math.PI / 2; cc2.position.set(0, yc, 0); tagPart(cc2, 'port_transfer'); g2.add(cc2);
  const cyl2 = latY([[0.0325, 0.032], [0.043, 0.032], [0.043, 0.142], [0.0325, 0.142]], 36, Math.PI * 0.14, Math.PI * 1.72, MAT.steel());
  cyl2.position.set(0, yc, 0); g2.add(cyl2);
  for (let i = 0; i < 6; i++) {
    const fin = latY([[0.043, 0], [0.059, 0], [0.059, 0.003], [0.043, 0.003]], 28, Math.PI * 0.16, Math.PI * 1.68, MAT.alu());
    fin.position.set(0, Y0 + 0.135 + i * 0.014, 0); g2.add(fin);
  }
  const head2 = latY([[0.008, 0], [0.056, 0], [0.056, 0.019], [0.008, 0.019]], 28, Math.PI * 0.14, Math.PI * 1.72, MAT.alu());
  head2.position.set(0, Y0 + 0.214, 0); g2.add(head2);
  const plug2 = latY([[0, -0.005], [0.005, -0.005], [0.005, 0.014], [0.008, 0.014], [0.008, 0.026], [0.004, 0.042], [0, 0.042]], 18, 0, Math.PI * 2, MAT.shell('#f8fafc'));
  plug2.position.set(0, Y0 + 0.218, 0); tagPart(plug2, 'cdi_coil'); g2.add(plug2);

  // 3 cửa khí đặt đúng cao độ để mép đỉnh và mép dưới pít-tông mở, đóng đúng góc ghi trong bài: thải 112–248°, quét 128–232°, nạp 305–55°
  const trfPipe = makePipe([[-0.033, yc + 0.015, 0], [-0.068, yc + 0.025, 0], [-0.068, Y0 + 0.146, 0], [-0.033, Y0 + 0.1553, 0]], 0.0055, MAT.glass('#0284c7'), 28);
  const exhPipe = makePipe([[0.033, Y0 + 0.1572, 0], [0.072, Y0 + 0.166, 0], [0.108, Y0 + 0.176, 0]], 0.0085, MAT.anod('#dc2626'), 24);
  const inlPipe = makePipe([[0.033, Y0 + 0.1397, 0], [0.068, Y0 + 0.134, 0], [0.100, Y0 + 0.126, 0]], 0.0064, MAT.anod('#16a34a'), 16);
  for (const [fx, fy, mt] of [[-0.044, Y0 + 0.1553, '#0284c7'], [0.044, Y0 + 0.1590, '#dc2626'], [0.044, Y0 + 0.1385, '#16a34a']]) {
    const fl = makeFlange(0.0102, 0.005, 4, MAT.anod(mt)); fl.rotation.z = Math.PI / 2; fl.position.set(fx, fy, 0); g2.add(fl);
  }
  tagPart(trfPipe.mesh, 'port_transfer'); tagPart(exhPipe.mesh, 'port_exhaust'); tagPart(inlPipe.mesh, 'piston_2t');
  g2.add(trfPipe.mesh, exhPipe.mesh, inlPipe.mesh);

  for (const [my, mc] of [[Y0 + 0.202, '#dc2626'], [Y0 + 0.154, '#2563eb']]) {
    const tick = new THREE.Mesh(rbox(0.020, 0.0032, 0.005, 0.001), MAT.plastic(mc)); tick.position.set(-0.060, my, 0.022); g2.add(tick);
  }
  const crank2 = makeCrankThrow(R, 0.024); crank2.position.set(0, yc, 0); tagPart(crank2, 'piston_2t', 'prog');
  const rod2 = makeConRod(L, 0.013, 0.008, 0.008);
  const pist2 = makePiston({r: 0.0315, h: 0.042, skirtExtra: 0.014}); tagPart(pist2, 'piston_2t', 'prog');
  const gas2Mat = new THREE.MeshBasicMaterial({color: '#38bdf8', transparent: true, opacity: 0.45, depthWrite: false});
  const gas2 = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 1, 24), gas2Mat); gas2.userData.keepXray = true; gas2.castShadow = false;
  const ccGasMat = new THREE.MeshBasicMaterial({color: '#16a34a', transparent: true, opacity: 0.28, depthWrite: false});
  const ccGas = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.058, 22), ccGasMat); ccGas.rotation.x = Math.PI / 2; ccGas.position.set(0, yc, 0); ccGas.userData.keepXray = true; ccGas.castShadow = false;
  const spark2 = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), new THREE.MeshBasicMaterial({color: '#fef08a', transparent: true, opacity: 0}));
  spark2.position.set(0, Y0 + 0.208, 0); spark2.userData.keepXray = true;
  const sTrf2 = makeFlowStream(trfPipe.curve, 12, 0.0046, '#38bdf8');
  const sExh2 = makeFlowStream(exhPipe.curve, 12, 0.0046, '#fca5a5');
  const sInl2 = makeFlowStream(new THREE.CatmullRomCurve3(inlPipe.curve.getPoints(8).reverse()), 10, 0.0044, '#86efac');
  g2.add(crank2, rod2, pist2, gas2, ccGas, spark2, sTrf2.mesh, sExh2.mesh, sInl2.mesh);

  // ================= PHẢI (x = +0.195): ĐỘNG CƠ DIESEL 4 KÌ CẮT DỌC =================
  const g4 = new THREE.Group(); g4.position.set(0.195, 0, 0);
  const b4 = new THREE.Mesh(rbox(0.25, 0.018, 0.16, 0.004), MAT.anod('#334155')); b4.position.set(0, Y0 + 0.009, 0); b4.castShadow = true; g4.add(b4);
  const cc4 = latY([[0.045, -0.046], [0.054, -0.046], [0.054, 0.046], [0.045, 0.046]], 28, Math.PI * 0.14, Math.PI * 1.72, MAT.anod('#334155'));
  cc4.rotation.x = Math.PI / 2; cc4.position.set(0, yc, 0); g4.add(cc4);
  const cyl4 = latY([[0.0345, 0.032], [0.049, 0.032], [0.049, 0.140], [0.0345, 0.140]], 36, Math.PI * 0.14, Math.PI * 1.72, MAT.steel());
  cyl4.position.set(0, yc, 0); g4.add(cyl4);
  const head4 = new THREE.Mesh(rbox(0.122, 0.034, 0.095, 0.005), MAT.anod('#64748b')); head4.position.set(0, Y0 + 0.228, -0.012); g4.add(head4);

  const inP4 = makePipe([[-0.088, Y0 + 0.232, 0], [-0.022, Y0 + 0.226, 0], [-0.018, Y0 + 0.210, 0]], 0.010, MAT.anod('#0284c7'), 18);
  const exP4 = makePipe([[0.018, Y0 + 0.210, 0], [0.022, Y0 + 0.226, 0], [0.092, Y0 + 0.232, 0]], 0.010, MAT.anod('#b91c1c'), 18);
  for (const fx of [-0.058, 0.058]) { const fl = makeFlange(0.015, 0.005, 4, MAT.steel()); fl.rotation.z = Math.PI / 2; fl.position.set(fx, Y0 + 0.230, 0); g4.add(fl); }
  g4.add(inP4.mesh, exP4.mesh);
  const vIn4 = makePoppetValve(0.011, 0.046, '#16a34a'), vEx4 = makePoppetValve(0.011, 0.046, '#dc2626');
  const spIn4 = makeHelix(0.007, 0.0014, 4, 0.024, MAT.steel()), spEx4 = makeHelix(0.007, 0.0014, 4, 0.024, MAT.steel());
  spIn4.position.set(-0.018, Y0 + 0.224, 0); spEx4.position.set(0.018, Y0 + 0.224, 0);
  const inj4 = latY([[0, -0.006], [0.004, -0.006], [0.004, 0.012], [0.009, 0.018], [0.009, 0.056], [0, 0.056]], 20, 0, Math.PI * 2, MAT.gold());
  inj4.position.set(0, Y0 + 0.214, 0); tagPart(inj4, 'diesel_inj');
  const cam4 = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.068, 12), MAT.steel()); cam4.rotation.z = Math.PI / 2; cam4.position.set(0, Y0 + 0.278, 0);
  // Trục cam có hai vấu thật, tì lên con lăn ở đuôi xupap; quay bằng nửa trục khuỷu
  const yCam4 = Y0 + 0.278, yDuoi4 = Y0 + 0.212 + 0.046, rLan4 = 0.003, rNen4 = yCam4 - yDuoi4 - 2 * rLan4, NANG4 = 0.0085, vau4 = [];
  for (const [k, x, vv] of [['nap', -0.018, vIn4], ['thai', 0.018, vEx4]]) {
    const [mo, dong] = VX4[k], giua = (mo + dong) / 2, sh = new THREE.Shape(), f = (u) => rNen4 + rLan4 + NANG4 * nangXupap(giua + (u * 360) / Math.PI, VX4[k]);
    // Quỹ đạo tâm con lăn dời vào trong đúng một bán kính con lăn thì ra biên dạng cam
    for (let i = 0; i <= 240; i++) { const c = (i / 240) * Math.PI * 2, h = f(c), d = (f(c + 1e-3) - f(c - 1e-3)) / 2e-3, l = Math.hypot(h, d), nx = (Math.cos(c) * h + Math.sin(c) * d) / l, ny = (Math.sin(c) * h - Math.cos(c) * d) / l, px = Math.cos(c) * h - nx * rLan4, py = Math.sin(c) * h - ny * rLan4; i ? sh.lineTo(px, py) : sh.moveTo(px, py); }
    const geo = new THREE.ExtrudeGeometry(sh, {depth: 0.007, bevelEnabled: false}); geo.translate(0, 0, -0.0035); geo.rotateY(Math.PI / 2); // góc 0 của biên dạng nằm theo −Z
    const v = new THREE.Mesh(geo, MAT.accent()); v.position.set(x, yCam4, 0); v.castShadow = true; g4.add(v);
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(rLan4, rLan4, 0.008, 14), MAT.gold()); lan.rotation.z = Math.PI / 2; lan.position.y = 0.046 + rLan4; vv.add(lan); vau4.push({v, giua, k});
  }
  g4.add(vIn4, vEx4, spIn4, spEx4, inj4, cam4);

  const crank4 = makeCrankThrow(R, 0.024); crank4.position.set(0, yc, 0); tagPart(crank4, 'diesel_inj', 'prog');
  const rod4 = makeConRod(L, 0.013, 0.008, 0.008);
  const pist4 = makePiston({r: 0.0335, h: 0.040, bowl: true}); tagPart(pist4, 'diesel_inj', 'prog');
  const gas4Mat = new THREE.MeshBasicMaterial({color: '#60a5fa', transparent: true, opacity: 0.42, depthWrite: false});
  const gas4 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1, 24), gas4Mat); gas4.userData.keepXray = true; gas4.castShadow = false;
  const spray4 = new THREE.Group(); spray4.position.set(0, Y0 + 0.208, 0);
  for (let i = -2; i <= 2; i++) {
    const jet = new THREE.Mesh(new THREE.ConeGeometry(0.0045, 0.026, 8), new THREE.MeshBasicMaterial({color: '#fde047', transparent: true, opacity: 0.9}));
    jet.position.set(i * 0.005, -0.012, 0); jet.rotation.z = i * 0.28 + Math.PI; spray4.add(jet);
  }
  const sIn4 = makeFlowStream(inP4.curve, 12, 0.0044, '#38bdf8'), sEx4 = makeFlowStream(exP4.curve, 12, 0.0044, '#94a3b8');
  g4.add(crank4, rod4, pist4, gas4, spray4, sIn4.mesh, sEx4.mesh);

  g.add(g2, g4);

  g.userData = {pist2, crank2, pist4, crank4, vIn4, vEx4, vau4, cam4, Y0, yc, yCam4, yDuoi4, rLan4, STEM: 0.046, CUA: {thai: [0.1572, 0.0085], quet: [0.1553, 0.0055], nap: [0.1397, 0.0064]}};
  function update(S) {
    const s2 = computeTwoStrokeState(S.prog * 720), a2 = (s2.deg * Math.PI) / 180;
    poseSliderCrank(a2, R, L, yc, 0, crank2, rod2, pist2);
    const yCrown2 = pist2.position.y + 0.030, gh2 = Math.max(0.008, Y0 + 0.214 - yCrown2);
    gas2.scale.y = gh2; gas2.position.set(0, yCrown2 + gh2 / 2, 0);
    gas2Mat.color.set(s2.deg < 85 ? '#f97316' : s2.trfOpen ? '#38bdf8' : s2.deg < 248 ? '#64748b' : '#0ea5e9');
    gas2Mat.opacity = s2.deg < 70 ? 0.72 : 0.44;
    ccGasMat.opacity = 0.22 + (1 - s2.yNorm) * 0.35;
    spark2.material.opacity = s2.spark ? 0.95 : 0;
    const f2 = (S.prog * 8) % 1; // hai máy quay cùng tốc độ: 2 kì xong hai chu trình thì Diesel xong một
    sTrf2.update(f2, s2.trfOpen, '#38bdf8', 1); sExh2.update(f2, s2.exhOpen, s2.trfOpen ? '#cbd5e1' : '#f97316', 1); sInl2.update(f2, s2.inlOpen, '#86efac', 1);

    const s4 = computeDiesel4State(S.prog * 720, S.dieselEps || 18), a4 = (s4.deg * Math.PI) / 180;
    poseSliderCrank(a4, R, L, yc, 0, crank4, rod4, pist4);
    const yCrown4 = pist4.position.y + 0.028, gh4 = Math.max(0.008, Y0 + 0.214 - yCrown4);
    gas4.scale.y = gh4; gas4.position.set(0, yCrown4 + gh4 / 2, 0);
    const hotComp = s4.stroke === 2 && s4.deg > 300;
    gas4Mat.color.set(s4.stroke === 1 ? '#60a5fa' : hotComp ? '#fb923c' : s4.stroke === 2 ? '#3b82f6' : s4.stroke === 3 ? '#ea580c' : '#64748b');
    gas4Mat.opacity = s4.stroke === 3 && s4.deg < 440 ? 0.78 : hotComp ? 0.65 : 0.40;
    const inLift = nangXupap(s4.deg, VX4.nap) * NANG4, exLift = nangXupap(s4.deg, VX4.thai) * NANG4;
    vIn4.position.set(-0.018, Y0 + 0.212 - inLift, 0); spIn4.scale.y = 1 - inLift * 28;
    vEx4.position.set(0.018, Y0 + 0.212 - exLift, 0); spEx4.scale.y = 1 - exLift * 28;
    cam4.rotation.x = -a4 * 0.5; vau4.forEach(({v, giua}) => { v.rotation.x = -(((s4.deg - giua) / 2) * Math.PI) / 180 - Math.PI / 2; });
    spray4.visible = s4.inject;
    const f4 = (S.prog * 6) % 1;
    sIn4.update(f4, s4.inOpen, '#38bdf8', 1); sEx4.update(f4, s4.exOpen, '#94a3b8', 1);
  }
  return {group: g, update};
}
