// Trạm 3 (3D Cutaway CAD Công nghiệp): Bài 20 (Hình 20.2) — Bôi trơn cưỡng bức 14 chi tiết, gá bích đồng bộ, 0 hộp kính che đục.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {computeLubeMetrics} from './thermo_sim.js';
import {Y0, tagPart, latY, makeCutHousing, makeFlange, makeGear, makeCheckValve, makePipe, makeFlowStream} from './cad_parts.js';

export function buildLubeStation() {
  const g = new THREE.Group();
  // Khung bệ gá liên kết toàn hệ thống từ Két (trái) -> Bầu lọc -> Bơm -> Thân máy (phải)
  const bench = new THREE.Mesh(rbox(0.70, 0.014, 0.14, 0.004), MAT.dark()); bench.position.set(-0.01, Y0 + 0.007, 0); bench.castShadow = true; g.add(bench);

  // 1. Thân máy cắt mở mặt trước (makeCutHousing viền cắt đỏ kỹ thuật) + Các-te (1) + Phao lọc (2)
  const sumpCut = makeCutHousing(0.31, 0.044, 0.15, 0.005, MAT.anod('#334155'), false);
  sumpCut.position.set(0.18, Y0 + 0.036, 0); g.add(sumpCut);
  const oilLevel = new THREE.Mesh(rbox(0.29, 0.022, 0.132, 0.003), MAT.glossy('#d97706'));
  oilLevel.position.set(0.18, Y0 + 0.028, 0); oilLevel.userData.keepXray = true; g.add(oilLevel);
  const blkCut = makeCutHousing(0.30, 0.172, 0.125, 0.006, MAT.anod('#475569'), true);
  blkCut.position.set(0.18, Y0 + 0.146, -0.004); g.add(blkCut);

  const screen2 = latY([[0.017, 0], [0.025, 0.010], [0.025, 0.016], [0.008, 0.024], [0, 0.024]], 20, 0, Math.PI * 2, MAT.gold());
  screen2.position.set(0.06, Y0 + 0.018, 0); tagPart(screen2, 'oil_pump'); g.add(screen2);

  // Trục khuỷu (11-12) & Trục cam (13) rõ nét bên trong thân máy cắt mở
  const crank3 = new THREE.Group(); crank3.position.set(0.18, Y0 + 0.112, 0.004);
  const cBar = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.27, 16), MAT.steel()); cBar.rotation.z = Math.PI / 2; crank3.add(cBar);
  for (const cx of [-0.085, 0, 0.085]) {
    const jnl = makeGear(0.020, 0.016, 10, MAT.alu(), 0.008); jnl.rotation.y = Math.PI / 2; jnl.position.x = cx; crank3.add(jnl);
  }
  const cam3 = new THREE.Group(); cam3.position.set(0.18, Y0 + 0.214, 0.004);
  const camBar = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.26, 14), MAT.steel()); camBar.rotation.z = Math.PI / 2; cam3.add(camBar);
  for (const cx of [-0.09, -0.02, 0.05, 0.10]) {
    const lb = new THREE.Mesh(rbox(0.012, 0.020, 0.014, 0.005), MAT.accent()); lb.position.set(cx, 0.004, 0); cam3.add(lb);
  }
  crank3.traverse((x) => { if (x.isMesh) x.userData.keepXray = true; });
  cam3.traverse((x) => { if (x.isMesh) x.userData.keepXray = true; });
  g.add(crank3, cam3);

  // 2. Bơm dầu 2 bánh răng (3) vỏ gang cắt mở mặt trước + Chân gá + Van an toàn bơm (4)
  const pPod = new THREE.Mesh(rbox(0.096, 0.038, 0.06, 0.004), MAT.anod('#334155')); pPod.position.set(-0.07, Y0 + 0.032, 0); g.add(pPod);
  const pBoxCut = makeCutHousing(0.092, 0.058, 0.046, 0.005, MAT.anod('#475569'), true); pBoxCut.position.set(-0.07, Y0 + 0.088, 0);
  tagPart(pBoxCut, 'oil_pump'); g.add(pBoxCut);
  const gp1 = makeGear(0.018, 0.018, 10, MAT.gold(), 0.005); gp1.position.set(-0.088, Y0 + 0.088, 0.004);
  const gp2 = makeGear(0.018, 0.018, 10, MAT.steel(), 0.005); gp2.position.set(-0.052, Y0 + 0.088, 0.004);
  tagPart(gp1, 'oil_pump'); tagPart(gp2, 'oil_pump'); g.add(gp1, gp2);

  const valve4 = makeCheckValve({r: 0.011, len: 0.036, ballCol: '#ef4444', sprCol: '#f59e0b'});
  valve4.group.position.set(-0.012, Y0 + 0.068, 0.022); valve4.group.rotation.z = Math.PI;
  tagPart(valve4.group, 'oil_pump'); g.add(valve4.group);

  // 3. Bầu lọc dầu tinh cắt góc (6) gắn bích xuống giá + Van an toàn lọc (5)
  const fPed = new THREE.Mesh(rbox(0.076, 0.036, 0.076, 0.004), MAT.anod('#334155')); fPed.position.set(-0.18, Y0 + 0.032, 0);
  const fFlg = makeFlange(0.038, 0.006, 6, MAT.steel()); fFlg.position.set(-0.18, Y0 + 0.052, 0);
  const fltShell = latY([[0.032, 0], [0.036, 0], [0.036, 0.084], [0.030, 0.090], [0.008, 0.090]], 28, Math.PI * 0.22, Math.PI * 1.48, MAT.anod('#c2410c'));
  fltShell.position.set(-0.18, Y0 + 0.056, 0);
  const fltCore = makeGear(0.023, 0.072, 16, MAT.glossy('#facc15'), 0.008); fltCore.rotation.x = Math.PI / 2; fltCore.position.set(-0.18, Y0 + 0.100, 0); fltCore.userData.keepXray = true;
  tagPart(fltShell, 'oil_filter'); tagPart(fltCore, 'oil_filter'); g.add(fPed, fFlg, fltShell, fltCore);

  const valve5 = makeCheckValve({r: 0.012, len: 0.042, ballCol: '#ef4444', sprCol: '#fbbf24'});
  valve5.group.position.set(-0.18, Y0 + 0.188, 0.020); valve5.group.rotation.z = Math.PI / 2;
  tagPart(valve5.group, 'oil_filter'); g.add(valve5.group);

  // 4. Van khống chế (7) & Két làm mát dầu 8 lá nhôm (8) + Đồng hồ áp suất (9) nối ống & bích thật
  const valve7 = makeCheckValve({r: 0.012, len: 0.042, ballCol: '#0284c7', sprCol: '#eab308'});
  valve7.group.position.set(-0.25, Y0 + 0.228, 0.016); valve7.group.rotation.z = Math.PI / 2;
  tagPart(valve7.group, 'oil_cooler'); g.add(valve7.group);

  const cooler = new THREE.Group(); cooler.position.set(-0.315, Y0 + 0.118, 0);
  cooler.add(makeCutHousing(0.068, 0.148, 0.084, 0.005, MAT.anod('#334155'), true));
  for (let i = -3; i <= 3; i++) {
    const fin = new THREE.Mesh(rbox(0.058, 0.0032, 0.072, 0.001), MAT.alu()); fin.position.y = i * 0.018; cooler.add(fin);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.054, 10), MAT.gold()); tube.rotation.z = Math.PI / 2; tube.position.y = i * 0.018; cooler.add(tube);
  }
  const cPost = new THREE.Mesh(rbox(0.056, 0.030, 0.068, 0.004), MAT.dark()); cPost.position.set(-0.315, Y0 + 0.028, 0);
  tagPart(cooler, 'oil_cooler'); g.add(cPost, cooler);

  // Đồng hồ (9) gắn cút bích nối thẳng xuống Đường dầu chính (10)
  const gStem = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.030, 12), MAT.gold()); gStem.position.set(-0.075, Y0 + 0.236, 0);
  const gHex = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.008, 6), MAT.gold()); gHex.position.set(-0.075, Y0 + 0.225, 0);
  const gauge = new THREE.Group(); gauge.position.set(-0.075, Y0 + 0.264, 0);
  const gDial = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 24), MAT.shell('#ffffff')); gDial.rotation.x = Math.PI / 2;
  const gRim = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.003, 8, 24), MAT.steel());
  const gNeedle = new THREE.Mesh(rbox(0.003, 0.016, 0.002, 0.001), MAT.plastic('#dc2626')); gNeedle.geometry.translate(0, 0.006, 0.008);
  gauge.add(gDial, gRim, gNeedle); tagPart(gauge, 'oil_pump'); g.add(gStem, gHex, gauge);

  // 5. Hệ thống ống dầu kim loại-kính đồng bộ + 3 ống chia nhánh (11,12,13) tới cổ trục
  const pSuck = makePipe([[0.06, Y0 + 0.030, 0], [-0.01, Y0 + 0.036, 0], [-0.07, Y0 + 0.088, 0], [-0.14, Y0 + 0.088, 0]], 0.0065, MAT.gold());
  const pFilterOut = makePipe([[-0.18, Y0 + 0.146, 0], [-0.18, Y0 + 0.228, 0], [-0.22, Y0 + 0.228, 0]], 0.0065, MAT.gold());
  const pBypass5 = makePipe([[-0.11, Y0 + 0.095, 0.02], [-0.13, Y0 + 0.188, 0.02], [-0.22, Y0 + 0.188, 0.02]], 0.0055, MAT.anod('#dc2626'));
  const pCooler = makePipe([[-0.23, Y0 + 0.225, 0], [-0.315, Y0 + 0.195, 0], [-0.315, Y0 + 0.055, 0], [-0.25, Y0 + 0.055, 0], [-0.22, Y0 + 0.215, -0.025]], 0.006, MAT.anod('#0284c7'));
  const pMain = makePipe([[-0.22, Y0 + 0.228, 0], [-0.04, Y0 + 0.228, 0], [0.05, Y0 + 0.168, 0], [0.30, Y0 + 0.168, 0]], 0.0075, MAT.gold());
  const pFeed = makePipe([[0.18, Y0 + 0.168, 0], [0.18, Y0 + 0.214, 0], [0.27, Y0 + 0.214, 0]], 0.005, MAT.gold());
  const pRet = makePipe([[0.27, Y0 + 0.205, 0], [0.27, Y0 + 0.10, 0], [0.24, Y0 + 0.032, 0]], 0.005, MAT.anod('#64748b'));
  for (const p of [pSuck, pFilterOut, pBypass5, pCooler, pMain, pFeed, pRet]) g.add(p.mesh);

  const fSuck = makeFlowStream(pSuck.curve, 10, 0.0042, '#fde047'), fFlt = makeFlowStream(pFilterOut.curve, 8, 0.0042, '#fde047');
  const fByp5 = makeFlowStream(pBypass5.curve, 10, 0.0045, '#ef4444'), fCool = makeFlowStream(pCooler.curve, 12, 0.0042, '#38bdf8');
  const fMain = makeFlowStream(pMain.curve, 16, 0.0045, '#fde047'), fFeed = makeFlowStream(pFeed.curve, 8, 0.0038, '#fde047'), fRet = makeFlowStream(pRet.curve, 8, 0.0038, '#f59e0b');
  g.add(fSuck.mesh, fFlt.mesh, fByp5.mesh, fCool.mesh, fMain.mesh, fFeed.mesh, fRet.mesh);

  function update(S, T) {
    const lb = computeLubeMetrics(S), sp = S.speed || 0.5, ph = (T * 0.72 * sp) % 1, w = T * 6.5 * sp;
    gp1.rotation.z = w; gp2.rotation.z = -w; crank3.rotation.x = w * 0.7; cam3.rotation.x = w * 0.35;
    valve4.setOpen(lb.reliefPumpOpen ? 1 : 0); valve5.setOpen(lb.bypassFilterOpen ? 1 : 0); valve7.setOpen(1 - lb.coolerShare);
    fltCore.material.color.set(S.filterClog ? '#7f1d1d' : '#facc15');
    gNeedle.rotation.z = 1.6 - Math.min(6, lb.mainGalleryBar) * 0.54;
    fSuck.update(ph, true, '#fde047', 1); fFlt.update(ph, !lb.bypassFilterOpen, '#fde047', 1);
    fByp5.update(ph, lb.bypassFilterOpen, '#ef4444', 1.05); fCool.update(ph, lb.coolerShare > 0.25, '#38bdf8', 0.8 + lb.coolerShare * 0.3);
    fMain.update(ph, true, lb.bypassFilterOpen ? '#f97316' : '#fde047', 1); fFeed.update(ph, true, '#fde047', 1); fRet.update(ph, true, '#f59e0b', 1);
  }
  return {group: g, update};
}
