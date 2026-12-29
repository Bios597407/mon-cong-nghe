// Trạm 1 (3D Cutaway CAD Công nghiệp): Bài 15–17 Hệ thống Cơ khí động lực (Hình 15.2 SGK) — 0 hộp kính đục, gá bích thật.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, ringOf} from '../kit/shapes.js';
import {rangX, rangCon, theoRang, theoTru} from '../kit/banh_rang.js';
import {computeFuelAndIgnMetrics} from './thermo_sim.js';
import {Y0, tagPart, latY, makeCutHousing, makeFlange, makeGear, makeConRod, makeFlowStream, makePipe} from './cad_parts.js';

export function buildPowertrainStation() {
  const g = new THREE.Group();
  const yc = Y0 + 0.072, R = 0.014, L = 0.050;
  // Thanh ray chuẩn nối liền 3 khối trên bàn thí nghiệm (không rời rạc)
  const rail = new THREE.Mesh(rbox(0.72, 0.014, 0.095, 0.004), MAT.dark());
  rail.position.set(-0.01, Y0 + 0.007, 0); rail.castShadow = true; g.add(rail);
  for (const [bx, bw, bd] of [[-0.27, 0.20, 0.14], [-0.04, 0.15, 0.12], [0.23, 0.21, 0.22]]) {
    const st = new THREE.Mesh(rbox(bw, 0.018, bd, 0.004), MAT.anod('#334155'));
    st.position.set(bx, Y0 + 0.009, 0); st.castShadow = true; g.add(st);
  }

  // ---- KHỐI 1: NGUỒN ĐỘNG LỰC — Động cơ 4 xi lanh vỏ đúc cắt mặt trước + Bộ điều tốc kết nối bướm ga ----
  const gSrc = new THREE.Group();
  const blkCut = makeCutHousing(0.18, 0.118, 0.088, 0.007, MAT.anod('#475569'), false);
  blkCut.position.set(-0.27, Y0 + 0.082, -0.004); gSrc.add(blkCut);
  const head = new THREE.Mesh(rbox(0.186, 0.024, 0.092, 0.004), MAT.alu());
  head.position.set(-0.27, Y0 + 0.152, -0.004); head.castShadow = true; gSrc.add(head);
  const camCov = new THREE.Mesh(rbox(0.172, 0.020, 0.070, 0.006), MAT.anod('#64748b'));
  camCov.position.set(-0.27, Y0 + 0.174, -0.004); gSrc.add(camCov);

  const mainShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.22, 16), MAT.steel());
  mainShaft.rotation.z = Math.PI / 2; mainShaft.position.set(-0.265, yc, 0.004); gSrc.add(mainShaft);
  const cyls = [], phases = [0, Math.PI, Math.PI, 0];
  for (let i = 0; i < 4; i++) {
    const cx = -0.328 + i * 0.038;
    const liner = latY([[0.0155, 0], [0.018, 0], [0.018, 0.074], [0.0155, 0.074]], 24, Math.PI * 0.25, Math.PI * 1.5, MAT.steel());
    liner.position.set(cx, Y0 + 0.076, 0.004); gSrc.add(liner);
    const crankPin = new THREE.Group(); crankPin.position.set(cx, yc, 0.004);
    const web = new THREE.Mesh(rbox(0.008, R + 0.014, 0.014, 0.002), MAT.anod('#64748b')); web.position.y = R * 0.5;
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.016, 12), MAT.gold()); pin.rotation.z = Math.PI / 2; pin.position.y = R;
    crankPin.add(web, pin); gSrc.add(crankPin);
    const rod = makeConRod(L, 0.009, 0.006, 0.007); rod.rotation.y = Math.PI / 2; gSrc.add(rod);
    const pist = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.022, 18), MAT.anod('#e2e8f0')); pist.userData.keepXray = true; gSrc.add(pist);
    const pr = new THREE.Mesh(new THREE.TorusGeometry(0.0142, 0.0008, 6, 20), MAT.dark()); pr.rotation.x = Math.PI / 2; pr.position.y = 0.007; pist.add(pr);
    cyls.push({cx, crankPin, rod, pist, ph: phases[i]});
  }
  const flywheel = makeGear(0.042, 0.014, 28, MAT.anod('#334155'), 0.008);
  flywheel.rotation.y = Math.PI / 2; flywheel.position.set(-0.172, yc, 0.004); gSrc.add(flywheel);

  const govGrp = new THREE.Group(); govGrp.position.set(-0.205, Y0 + 0.184, 0.004);
  const gBase = makeFlange(0.016, 0.005, 4, MAT.steel()); gBase.position.y = 0.003; govGrp.add(gBase);
  const govStem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.048, 12), MAT.steel()); govStem.position.y = 0.026; govGrp.add(govStem);
  const govSpin = new THREE.Group(); govSpin.position.y = 0.048; govGrp.add(govSpin);
  const flyArms = [-1, 1].map((s) => {
    const a = new THREE.Group(), bar = new THREE.Mesh(rbox(0.003, 0.026, 0.003, 0.001), MAT.steel());
    bar.position.set(s * 0.006, -0.012, 0); bar.rotation.z = s * 0.35;
    const wt = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 12, 10), MAT.gold()); wt.position.set(s * 0.012, -0.024, 0);
    a.add(bar, wt); govSpin.add(a); return {a, s};
  });
  const govLink = new THREE.Mesh(rbox(0.042, 0.004, 0.004, 0.001), MAT.gold()); govLink.position.set(-0.024, 0.012, 0.016); govGrp.add(govLink);
  gSrc.add(govGrp); tagPart(gSrc, 'pwr_source'); g.add(gSrc);

  // ---- KHỐI 2: HỆ THỐNG TRUYỀN LỰC — Ly hợp bích kẹp, Hộp số vỏ gang cắt mặt trước, Trục các-đăng ----
  const gTr = new THREE.Group();
  const clutch = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.009, 24), MAT.accent());
  clutch.rotation.z = Math.PI / 2; clutch.position.set(-0.145, yc, 0.004);
  const gbCase = makeCutHousing(0.132, 0.094, 0.088, 0.006, MAT.anod('#475569'), true);
  gbCase.position.set(-0.042, yc + 0.004, 0.004);
  // Trục vào chỉ tới giữa cặp 1 và 2; trục ra đồng trục nhưng rời, chỉ nhận chuyển động qua trục trung gian
  const inShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.070, 14), MAT.steel());
  inShaft.rotation.z = Math.PI / 2; inShaft.position.set(-0.104, yc, 0.004);
  const outShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.095, 14), MAT.steel()); outShaft.rotation.z = Math.PI / 2; outShaft.position.set(-0.018, yc, 0.004);
  const layShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 14), MAT.steel());
  layShaft.rotation.z = Math.PI / 2; layShaft.position.set(-0.042, yc - 0.028, 0.004);
  gTr.add(clutch, gbCase, inShaft, outShaft, layShaft);
  const gTop = [], gBot = [], RZ = [[10, 18], [14, 14], [17, 11]], mG = 0.056 / 28; // ba cặp cùng mô-đun, cùng khoảng cách trục 28 mm; cặp 1 dẫn vào, cặp 3 dẫn ra, bánh trên cặp 2 quay trơn
  for (let i = 0; i < 3; i++) {
    const gx = -0.084 + i * 0.042;
    const m1 = rangX(RZ[i][0], mG, 0.012, MAT.gold(), 0.0045); m1.position.set(gx, yc, 0.004);
    const m2 = rangX(RZ[i][1], mG, 0.012, MAT.steel(), 0.005); m2.position.set(gx, yc - 0.028, 0.004);
    gTr.add(m1, m2); gTop.push(m1); gBot.push(m2);
  }
  // Tổ máy phát: không có hộp số, trục động cơ nối thẳng qua khớp đàn hồi (i = 1)
  const hopSo = [gbCase, inShaft, outShaft, layShaft, ...gTop, ...gBot], noiThang = new THREE.Group(); gTr.add(noiThang);
  const trucN = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.165, 16), MAT.steel()); trucN.rotation.z = Math.PI / 2; trucN.position.set(-0.058, yc, 0.004); noiThang.add(trucN);
  for (const [x, mt, r, d] of [[-0.062, MAT.gold(), 0.034, 0.012], [-0.049, MAT.anod('#1f2937'), 0.031, 0.013], [-0.036, MAT.gold(), 0.034, 0.012]]) { const k = makeFlange(r, d, 6, mt); k.rotation.z = Math.PI / 2; k.position.set(x, yc, 0.004); noiThang.add(k); }
  const propShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.186, 16), MAT.steel());
  propShaft.rotation.z = Math.PI / 2; propShaft.position.set(0.097, yc, 0.004); gTr.add(propShaft);
  for (const ux of [0.028, 0.165]) {
    const yoke = new THREE.Mesh(rbox(0.018, 0.024, 0.024, 0.004), MAT.gold()); yoke.position.set(ux, yc, 0.004); gTr.add(yoke);
  }
  tagPart(gTr, 'pwr_trans'); g.add(gTr);

  // ---- KHỐI 3: MÁY CÔNG TÁC (Ô tô Vi sai + Phanh đĩa + Lốp gai / Chân vịt tàu thủy / Máy phát 3 pha) ----
  const gCar = new THREE.Group(), gShip = new THREE.Group(), gGen = new THREE.Group();
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.21, 16), MAT.steel());
  axle.rotation.x = Math.PI / 2; axle.position.set(0.23, yc, 0.004);
  const diffHousing = latY([[0.028, -0.022], [0.036, -0.012], [0.036, 0.012], [0.028, 0.022]], 22, Math.PI * 0.25, Math.PI * 1.45, MAT.anod('#475569'));
  diffHousing.rotation.x = Math.PI / 2; diffHousing.position.set(0.23, yc, 0.004);
  const mV = 0.052 / 41, crownG = rangCon({z: 41, zDoi: 10, m: mV, b: 0.010, truc: [0, 0, 1], goc: [0, 1, 0], lo: 0.0092, mat: MAT.gold()}); crownG.position.set(0.23, yc, 0.004);
  const pinG = rangCon({z: 10, zDoi: 41, m: mV, b: 0.010, truc: [-1, 0, 0], goc: [0, 1, 0], lo: 0.0018, lung: 0.010, mat: MAT.steel()}); pinG.position.set(0.23, yc, 0.004);
  gCar.add(axle, diffHousing, crownG, pinG);
  const treadG = ringOf(16, () => { const b = rbox(0.007, 0.004, 0.032, 0.001); b.translate(0, 0.059, 0); return b; });
  const wheels = [-0.098, 0.106].map((wz) => {
    const wg = new THREE.Group(); wg.position.set(0.23, yc, wz);
    const tire = latY([[0.034, -0.017], [0.056, -0.017], [0.059, -0.009], [0.059, 0.009], [0.056, 0.017], [0.034, 0.017]], 26, 0, Math.PI * 2, MAT.tire());
    tire.rotation.x = Math.PI / 2;
    const tread = new THREE.Mesh(treadG, MAT.tire());
    const rim = makeGear(0.034, 0.014, 5, MAT.alu(), 0.008);
    const brake = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.005, 18), MAT.steel()); brake.rotation.x = Math.PI / 2; brake.position.z = wz > 0 ? -0.018 : 0.018;
    wg.add(tire, tread, rim, brake); gCar.add(wg); return wg;
  });

  const waterFrame = makeCutHousing(0.195, 0.118, 0.165, 0.006, MAT.anod('#334155'), false);
  waterFrame.position.set(0.235, Y0 + 0.077, 0.004); gShip.add(waterFrame);
  const propHub = new THREE.Group(); propHub.position.set(0.205, yc, 0.004);
  const boss = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.034, 16), MAT.gold()); boss.rotation.z = -Math.PI / 2; propHub.add(boss);
  for (let i = 0; i < 4; i++) {
    const bl = new THREE.Mesh(rbox(0.006, 0.048, 0.022, 0.003), MAT.gold());
    const a = (i * Math.PI) / 2; bl.position.set(-0.004, Math.cos(a) * 0.032, Math.sin(a) * 0.032); bl.rotation.x = a; bl.rotation.y = -0.48; propHub.add(bl); // cánh nghiêng để quay thuận thì đẩy nước về phía sau (+X)
  }
  const rudder = new THREE.Mesh(rbox(0.042, 0.070, 0.007, 0.002), MAT.anod('#dc2626')); rudder.position.set(0.290, yc, 0.004);
  gShip.add(propHub, rudder);

  const genShell = latY([[0.052, -0.064], [0.060, -0.064], [0.060, 0.064], [0.052, 0.064]], 28, Math.PI * 0.22, Math.PI * 1.48, MAT.anod('#334155'));
  genShell.rotation.z = Math.PI / 2; genShell.position.set(0.24, yc + 0.010, 0.004);
  const genStator = latY([[0.040, -0.050], [0.050, -0.050], [0.050, 0.050], [0.040, 0.050]], 24, Math.PI * 0.26, Math.PI * 1.40, MAT.glossy('#b45309'));
  genStator.rotation.z = Math.PI / 2; genStator.position.set(0.24, yc + 0.010, 0.004);
  const genRotor = makeGear(0.032, 0.092, 8, MAT.steel(), 0.008); genRotor.rotation.y = Math.PI / 2; genRotor.position.set(0.24, yc + 0.010, 0.004);
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.042, 10), MAT.steel()); postL.position.set(0.24, Y0 + 0.145, 0.004);
  const lampBar = new THREE.Mesh(rbox(0.11, 0.022, 0.036, 0.004), MAT.dark()); lampBar.position.set(0.24, Y0 + 0.168, 0.004);
  const lamps = [-0.034, 0, 0.034].map((lx) => {
    const lm = new THREE.Mesh(new THREE.SphereGeometry(0.011, 14, 10), new THREE.MeshStandardMaterial({color: '#fde047', emissive: '#f59e0b', emissiveIntensity: 1.8}));
    lm.position.set(0.24 + lx, Y0 + 0.189, 0.004); gGen.add(lm); return lm;
  });
  gGen.add(genShell, genStator, genRotor, postL, lampBar);
  tagPart(gCar, 'pwr_work'); tagPart(gShip, 'pwr_work'); tagPart(gGen, 'pwr_work');
  g.add(gCar, gShip, gGen);

  const pwrPath = makePipe([[-0.31, yc, 0.038], [-0.14, yc, 0.038], [0.04, yc, 0.038], [0.22, yc, 0.038]], 0.003, MAT.glass('#f97316'), 24);
  const pwrFlow = makeFlowStream(pwrPath.curve, 14, 0.0042, '#f97316');
  const wakePath = makePipe([[0.21, yc, 0.004], [0.32, yc, 0.004]], 0.003, MAT.glass('#38bdf8'), 12);
  const wakeFlow = makeFlowStream(wakePath.curve, 10, 0.0046, '#38bdf8');
  g.add(pwrFlow.mesh, wakeFlow.mesh);

  g.userData = {gTop, gBot, propShaft, outShaft, wheels, crownG, pinG, propHub, genRotor, inShaft, goc: {}, hopSo, noiThang};
  let wTich = 0, tCu = null; // góc quay cộng dồn theo thời gian nên đổi tốc độ không bị giật
  function update(S, T) {
    const idx = S.machIdx || 0, fm = computeFuelAndIgnMetrics(S), sp = (S.speed || 0.5) * (fm.nMay / 1400);
    if (tCu !== null) wTich += Math.max(0, Math.min(0.2, T - tCu)) * 5.2 * sp; tCu = T; const w = wTich;
    for (const c of cyls) {
      const a = w + c.ph, sz = Math.sin(a) * R, cy = yc + Math.cos(a) * R, py = cy + Math.sqrt(L * L - sz * sz);
      c.crankPin.rotation.x = a; c.pist.position.set(c.cx, py, 0.004);
      c.rod.position.set(c.cx, cy, 0.004 + sz); c.rod.rotation.x = Math.atan2(-sz, py - cy);
    }
    flywheel.rotation.x = w; clutch.rotation.x = w; inShaft.rotation.x = w;
    const gL = theoTru(w, 10, 18, Math.PI); gBot.forEach((m) => { m.rotation.x = gL; }); gTop[0].rotation.x = w; gTop[1].rotation.x = theoTru(gL, 14, 14, 0); const gHop = theoTru(gL, 11, 17, 0), gR = idx === 2 ? w : gHop; gTop[2].rotation.x = gHop; hopSo.forEach((m) => { m.visible = idx !== 2; }); noiThang.visible = idx === 2; noiThang.rotation.x = 0; noiThang.children.forEach((m) => { m.rotation.x = w; }); outShaft.rotation.x = propShaft.rotation.x = gR;
    const gB = theoRang(gR, 10, 1, Math.PI / 2, 41, 1, Math.PI / 2); Object.assign(g.userData.goc, {w, gL, gR, gB});
    govSpin.rotation.y = w * 1.4;
    const spread = S.govOff ? 0.12 : 0.25 + (fm.nMay / 5000) * 0.45;
    flyArms.forEach((f) => { f.a.rotation.z = f.s * spread; });
    govLink.position.y = 0.012 + (S.govOff ? -0.004 : Math.sin(T * 2) * 0.002);
    gCar.visible = idx === 0; gShip.visible = idx === 1; gGen.visible = idx === 2;
    wheels.forEach((wh) => { wh.rotation.z = gB; }); crownG.rotation.z = gB; pinG.rotation.x = gR; // động cơ đặt trước, đầu xe ở −X nên bánh lăn tiến là quay +Z
    propHub.rotation.x = gR; wakeFlow.update(T * 0.9 * sp, idx === 1, '#38bdf8', 1);
    genRotor.rotation.x = gR;
    const flick = Math.max(0.12, 1.85 * Math.pow(fm.genHz / 50, 9)); // tốc độ thấp thì điện áp thấp, đèn tối; tốc độ cao thì đèn chói
    lamps.forEach((lm) => { lm.material.emissiveIntensity = flick; });
    pwrFlow.update(T * 0.55 * sp, true, '#f97316', 1);
  }
  return {group: g, update};
}
