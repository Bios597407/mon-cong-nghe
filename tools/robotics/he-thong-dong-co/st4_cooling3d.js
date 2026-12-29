// Trạm 4 (3D Cutaway CAD Công nghiệp): Bài 20 (H20.3–4) — Làm mát Tuần hoàn Van hằng nhiệt & Không khí, 0 hộp kính đục.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {computeCoolingMetrics} from './thermo_sim.js';
import {Y0, tagPart, latY, makeCutHousing, makeFlange, makeGear, makeHelix, makeBelt, makePiston, makeConRod, makeCrankThrow, poseSliderCrank, makePipe, makeFlowStream} from './cad_parts.js';

export function buildCoolingStation() {
  const g = new THREE.Group(), waterGrp = new THREE.Group(), airGrp = new THREE.Group();

  // ================= 1. LÀM MÁT NƯỚC TUẦN HOÀN CƯỠNG BỨC (Hình 20.3) =================
  const bench = new THREE.Mesh(rbox(0.66, 0.014, 0.16, 0.004), MAT.dark()); bench.position.set(-0.02, Y0 + 0.007, 0); waterGrp.add(bench);
  // Két nước (5, 6) chuẩn cơ khí: Ngăn đồng/nhôm đúc + Nắp két nước + 11 lá tản nhiệt mảnh + Lồng quạt loe
  const radTop = new THREE.Mesh(rbox(0.088, 0.030, 0.195, 0.005), MAT.anod('#334155')); radTop.position.set(-0.26, Y0 + 0.224, 0);
  const radCap = latY([[0.014, 0], [0.018, 0], [0.018, 0.010], [0.014, 0.014]], 18, 0, Math.PI * 2, MAT.gold()); radCap.position.set(-0.26, Y0 + 0.239, 0.05);
  const radBot = new THREE.Mesh(rbox(0.088, 0.030, 0.195, 0.005), MAT.anod('#334155')); radBot.position.set(-0.26, Y0 + 0.036, 0);
  waterGrp.add(radTop, radCap, radBot);
  for (let i = -3; i <= 3; i++) {
    const tTube = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.160, 10), MAT.gold());
    tTube.position.set(-0.26, Y0 + 0.130, i * 0.024); waterGrp.add(tTube);
  }
  for (let i = -5; i <= 5; i++) {
    const fin = new THREE.Mesh(rbox(0.068, 0.0022, 0.178, 0.0006), MAT.alu());
    fin.position.set(-0.26, Y0 + 0.130 + i * 0.0135, 0); tagPart(fin, 'radiator_fan'); waterGrp.add(fin);
  }
  const shroud = latY([[0.054, -0.012], [0.060, -0.012], [0.060, 0.012], [0.054, 0.012]], 28, Math.PI * 0.2, Math.PI * 1.55, MAT.anod('#475569'));
  shroud.rotation.z = Math.PI / 2; shroud.position.set(-0.195, Y0 + 0.132, 0); waterGrp.add(shroud);
  const fanHub = new THREE.Group(); fanHub.position.set(-0.188, Y0 + 0.132, 0);
  for (let i = 0; i < 6; i++) {
    const bl = new THREE.Mesh(rbox(0.005, 0.048, 0.017, 0.002), MAT.anod('#1e293b'));
    const a = (i * Math.PI) / 3; bl.position.set(0, Math.cos(a) * 0.031, Math.sin(a) * 0.031); bl.rotation.x = a; bl.rotation.y = -0.42; // chiều nghiêng hút gió qua két rồi thổi về phía động cơ (+X)
    fanHub.add(bl);
  }
  const moQ = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.026, 18), MAT.anod('#64748b')); moQ.rotation.z = Math.PI / 2; moQ.position.set(-0.168, Y0 + 0.132, 0); // động cơ điện riêng của quạt
  const giaQ = new THREE.Mesh(rbox(0.010, 0.108, 0.014, 0.002), MAT.anod('#475569')); giaQ.position.set(-0.166, Y0 + 0.068, 0); waterGrp.add(moQ, giaQ);
  tagPart(fanHub, 'radiator_fan'); waterGrp.add(fanHub);

  // Thân máy 3 xi lanh cắt mở mặt trước + khoang Áo nước bọc quanh ống lót xi lanh (không che mờ!)
  const blkCut = makeCutHousing(0.25, 0.145, 0.13, 0.006, MAT.anod('#475569'), true);
  blkCut.position.set(0.19, Y0 + 0.095, -0.004); waterGrp.add(blkCut);
  const jacketWall = new THREE.Mesh(rbox(0.23, 0.120, 0.036, 0.004), new THREE.MeshBasicMaterial({color: '#0ea5e9', transparent: true, opacity: 0.48}));
  jacketWall.position.set(0.19, Y0 + 0.096, -0.032); jacketWall.userData.keepXray = true; waterGrp.add(jacketWall);
  const head2 = new THREE.Mesh(rbox(0.255, 0.030, 0.134, 0.005), MAT.alu()); head2.position.set(0.19, Y0 + 0.182, -0.004);
  waterGrp.add(head2);
  const RK = 0.016, LK = 0.066, YK = Y0 + 0.066;
  const pistons3 = [-0.075, 0, 0.075].map((cx, i) => {
    const lnr = latY([[0.020, 0], [0.024, 0], [0.024, 0.070], [0.020, 0.070]], 22, Math.PI * 0.22, Math.PI * 1.56, MAT.steel());
    lnr.position.set(0.19 + cx, Y0 + 0.095, 0.006); waterGrp.add(lnr);
    // Mỗi xi lanh có khuỷu, thanh truyền, pít-tông thật; trục khuỷu nằm dọc theo hàng xi lanh
    const o = new THREE.Group(); o.position.set(0.19 + cx, 0, 0.006); o.rotation.y = Math.PI / 2; waterGrp.add(o);
    const p = makePiston({r: 0.0185, h: 0.024, mat: MAT.anod('#e2e8f0')}), rod = makeConRod(LK, 0.010, 0.006, 0.007), khuyu = makeCrankThrow(RK, 0.018); khuyu.position.y = YK; o.add(p, rod, khuyu);
    return {p, rod, khuyu, ph: (i * Math.PI * 2) / 3};
  });
  const bubbles = Array.from({length: 6}, (_, i) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), MAT.shell('#ffffff'));
    b.position.set(0.12 + i * 0.026, Y0 + 0.13, 0.030); b.userData.keepXray = true; b.visible = false; waterGrp.add(b); return b;
  });

  // Bơm nước li tâm cắt mở (10), trục bơm song song trục khuỷu; đai (9) kéo puli bơm từ puli đầu trục khuỷu
  const YB = Y0 + 0.130, XD = 0.036, R1 = 0.022, R2 = 0.016;
  const pumpPod = new THREE.Mesh(rbox(0.050, 0.086, 0.060, 0.004), MAT.anod('#334155')); pumpPod.position.set(-0.04, Y0 + 0.056, 0); waterGrp.add(pumpPod);
  const pCase = latY([[0.027, -0.013], [0.032, -0.013], [0.032, 0.013], [0.027, 0.013]], 24, Math.PI * 0.72, Math.PI * 1.45, MAT.anod('#64748b'));
  pCase.rotation.z = Math.PI / 2; pCase.position.set(-0.04, YB, 0);
  const wPump = new THREE.Group(); wPump.position.set(-0.04, YB, 0); // bánh công tác và puli cùng một trục
  const canh = makeGear(0.023, 0.013, 8, MAT.anod('#16a34a'), 0.006); canh.rotation.y = Math.PI / 2;
  const trucB = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, XD + 0.05, 14), MAT.steel()); trucB.rotation.z = Math.PI / 2; trucB.position.x = (XD + 0.04) / 2;
  const pBom = makeGear(R2, 0.010, 10, MAT.gold(), 0.005); pBom.rotation.y = Math.PI / 2; pBom.position.x = XD + 0.04; wPump.add(canh, trucB, pBom);
  const pCrank = new THREE.Group(); pCrank.position.set(XD, YK, 0.006);
  const pKh = makeGear(R1, 0.010, 12, MAT.steel(), 0.006); pKh.rotation.y = Math.PI / 2; const dauK = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.075, 14), MAT.steel()); dauK.rotation.z = Math.PI / 2; dauK.position.x = 0.036; pCrank.add(pKh, dauK);
  const vBelt = new THREE.Group(); vBelt.rotation.y = Math.PI / 2; vBelt.add(makeBelt(-0.006, YK, R1, 0, YB, R2, XD, 0.003));
  waterGrp.add(pCase, wPump, pCrank, vBelt);

  // Van hằng nhiệt KÉP cắt bổ (4): Vỏ đồng đúc cắt góc, bầu sáp, lò xo, 2 tán van Đỏ/Cam
  const tShell = latY([[0.021, -0.034], [0.026, -0.034], [0.026, 0.034], [0.021, 0.034]], 24, Math.PI * 0.24, Math.PI * 1.52, MAT.anod('#64748b'));
  tShell.position.set(-0.04, Y0 + 0.214, 0);
  const tWax = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.022, 16), MAT.gold()); tWax.position.set(-0.04, Y0 + 0.208, 0); tWax.userData.keepXray = true;
  const tSpr = makeHelix(0.012, 0.0018, 4, 0.028, MAT.steel()); tSpr.position.set(-0.04, Y0 + 0.210, 0); tSpr.userData.keepXray = true;
  const tTopDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.005, 20), MAT.plastic('#dc2626')); tTopDisc.userData.keepXray = true;
  const tBotDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.005, 20), MAT.plastic('#f97316')); tBotDisc.userData.keepXray = true;
  waterGrp.add(tShell, tWax, tSpr, tTopDisc, tBotDisc);
  tagPart(tShell, 'thermostat', 'prog'); tagPart(tTopDisc, 'thermostat', 'prog'); tagPart(tBotDisc, 'thermostat', 'prog');

  // Đường ống kèm Bích bu-lông & 5 Luồng hạt bám đường cong
  const pHot3 = makePipe([[0.19, Y0 + 0.198, 0], [0.06, Y0 + 0.214, 0], [-0.02, Y0 + 0.214, 0]], 0.0085, MAT.anod('#b91c1c'));
  // Nước nóng từ van (4) sang két đi ống đỏ; qua giàn ống (6) nguội rồi mới về bơm bằng ống xanh
  const pRadNong = makePipe([[-0.04, Y0 + 0.236, 0], [-0.15, Y0 + 0.234, 0], [-0.26, Y0 + 0.228, 0]], 0.008, MAT.anod('#b91c1c'));
  const pRadGian = makePipe([[-0.26, Y0 + 0.215, 0], [-0.26, Y0 + 0.055, 0]], 0.004, MAT.anod('#0369a1'), 12);
  const pRadFlow = makePipe([[-0.26, Y0 + 0.044, 0], [-0.12, Y0 + 0.040, 0.030], [-0.062, Y0 + 0.100, 0.018], [-0.050, YB, 0]], 0.008, MAT.anod('#0369a1'));
  const pByp8 = makePipe([[-0.046, Y0 + 0.190, 0], [-0.050, YB + 0.008, 0]], 0.0075, MAT.gold());
  const pDist11 = makePipe([[-0.036, YB - 0.018, -0.024], [0.010, Y0 + 0.100, -0.046], [0.080, Y0 + 0.096, -0.040], [0.27, Y0 + 0.096, -0.040]], 0.0075, MAT.anod('#0369a1'));
  const pWind = makePipe([[-0.32, Y0 + 0.132, 0], [-0.14, Y0 + 0.132, 0]], 0.004, MAT.glass('#e0f2fe'));
  for (const fx of [0.065, -0.21]) { const fl = makeFlange(0.014, 0.005, 4, MAT.steel()); fl.rotation.z = Math.PI / 2; fl.position.set(fx, Y0 + 0.222, 0); waterGrp.add(fl); }
  for (const p of [pHot3, pRadNong, pRadFlow, pByp8, pDist11]) waterGrp.add(p.mesh);
  const fHot3 = makeFlowStream(pHot3.curve, 8, 0.0046, '#fca5a5'), fRad = makeFlowStream(pRadFlow.curve, 9, 0.0046, '#7dd3fc'), fNong = makeFlowStream(pRadNong.curve, 7, 0.0046, '#fca5a5'), fGian = makeFlowStream(pRadGian.curve, 6, 0.0046, '#fdba74');
  const fByp = makeFlowStream(pByp8.curve, 8, 0.0046, '#fdba74'), fDist = makeFlowStream(pDist11.curve, 10, 0.0044, '#38bdf8');
  const fWind = makeFlowStream(pWind.curve, 8, 0.0042, '#bae6fd');
  waterGrp.add(fNong.mesh, fGian.mesh, fHot3.mesh, fRad.mesh, fByp.mesh, fDist.mesh, fWind.mesh);

  // ================= 2. LÀM MÁT KHÔNG KHÍ (Hình 20.4: Quạt + Vỏ cắt bổ + Cánh tản nhiệt + Tấm hướng gió) =================
  const aBase = new THREE.Mesh(rbox(0.56, 0.018, 0.19, 0.004), MAT.dark()); aBase.position.set(0, Y0 + 0.009, 0); airGrp.add(aBase);
  const aShroud = makeCutHousing(0.50, 0.175, 0.17, 0.006, MAT.anod('#475569'), true); aShroud.position.set(0.02, Y0 + 0.106, -0.004); airGrp.add(aShroud);
  const airFan = new THREE.Group(); airFan.position.set(-0.20, Y0 + 0.108, 0); airGrp.add(airFan); // quạt hướng trục, cánh nghiêng thổi về phía xi lanh (+X)
  const mayoA = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.024, 20), MAT.steel()); mayoA.rotation.z = Math.PI / 2; airFan.add(mayoA);
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, bl = new THREE.Mesh(rbox(0.004, 0.044, 0.024, 0.0015), MAT.anod('#0284c7')); bl.position.set(0, Math.cos(a) * 0.034, Math.sin(a) * 0.034); bl.rotation.x = a; bl.rotation.y = -0.6; airFan.add(bl); }
  for (let c = -1; c <= 1; c++) {
    const cx = 0.04 + c * 0.12;
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.135, 22), MAT.steel()); cyl.position.set(cx, Y0 + 0.090, 0); airGrp.add(cyl);
    for (let f = 0; f < 8; f++) {
      const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.0028, 22), MAT.alu()); fin.position.set(cx, Y0 + 0.040 + f * 0.014, 0); airGrp.add(fin);
    }
    const baffle = new THREE.Mesh(rbox(0.056, 0.005, 0.140, 0.002), MAT.gold()); baffle.position.set(cx - 0.025, Y0 + 0.158, 0); baffle.rotation.z = -0.42; airGrp.add(baffle);
  }
  const pAirF = makePipe([[-0.20, Y0 + 0.108, 0], [-0.06, Y0 + 0.135, 0.04], [0.06, Y0 + 0.115, -0.04], [0.22, Y0 + 0.095, 0.03]], 0.004, MAT.glass('#38bdf8'));
  const fAir = makeFlowStream(pAirF.curve, 16, 0.0048, '#38bdf8');
  airGrp.add(fAir.mesh); tagPart(airGrp, 'air_baffle'); airGrp.visible = false;
  g.add(waterGrp, airGrp);

  g.userData = {fanHub, airFan, wPump, pCrank, pistons3, R1, R2, RK, LK, YK};
  function update(S, T) {
    const isAir = S.coolMode === 'air', sp = S.speed || 0.5, ph = (T * 0.65 * sp) % 1;
    waterGrp.visible = !isAir; airGrp.visible = isAir;
    if (isAir) { airFan.rotation.x = T * 12 * sp; fAir.update(ph, true, '#38bdf8', 1); return; }
    const cl = computeCoolingMetrics(S);
    fanHub.rotation.x = T * (cl.fanRpm / 160) * sp;
    const wK = T * 8 * sp; pCrank.rotation.x = -wK; wPump.rotation.x = (-wK * R1) / R2; // đai kéo hai puli cùng chiều, tốc độ tỉ lệ nghịch bán kính
    pistons3.forEach((o) => poseSliderCrank(wK + o.ph, RK, LK, YK, 0, o.khuyu, o.rod, o.p));
    tTopDisc.position.set(-0.04, Y0 + 0.236 - cl.radShare * 0.012, 0);
    tBotDisc.position.set(-0.04, Y0 + 0.194 - cl.radShare * 0.012, 0);
    tSpr.scale.y = 1 - cl.radShare * 0.35;
    jacketWall.material.color.set(cl.boiling ? '#ef4444' : cl.effectiveTemp > 90 ? '#f97316' : '#0ea5e9');
    bubbles.forEach((b, i) => { b.visible = cl.boiling; b.position.y = Y0 + 0.075 + ((T * 0.6 + i * 0.17) % 1) * 0.09; });
    fHot3.update(ph, true, cl.effectiveTemp > 85 ? '#fca5a5' : '#fdba74', 1);
    const luu = 0.65 + cl.radShare * 0.45, quaKet = cl.radShare > 0.05; fNong.update(ph, quaKet, '#fca5a5', luu); fGian.update(ph, quaKet, '#fdba74', luu); fRad.update(ph, quaKet, '#7dd3fc', luu);
    fByp.update(ph, cl.bypassShare > 0.05, '#fdba74', 0.65 + cl.bypassShare * 0.45);
    fDist.update(ph, true, '#38bdf8', 1); fWind.update(ph * 1.4, true, '#bae6fd', 1);
  }
  return {group: g, update};
}
