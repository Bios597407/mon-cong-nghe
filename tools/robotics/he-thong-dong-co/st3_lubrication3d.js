// Trạm 3 (3D Cutaway CAD Công nghiệp): Bài 20 (Hình 20.2 KNTT) — Bôi trơn cưỡng bức 14 chi tiết chuẩn lõi giấy lọc xếp nếp & cơ cấu trục khuỷu.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, slab} from '../kit/shapes.js';
import {rangZ, theoTru} from '../kit/banh_rang.js';
import {computeLubeMetrics} from './thermo_sim.js';
import {Y0, tagPart, latY, makeCutHousing, makeFlange, makePiston, makeConRod, makeCrankThrow, poseSliderCrank, makeCheckValve, makePipe, makeFlowStream} from './cad_parts.js';

export function buildLubeStation() {
  const g = new THREE.Group();
  const bench = new THREE.Mesh(rbox(0.72, 0.014, 0.15, 0.004), MAT.dark());
  bench.position.set(-0.01, Y0 + 0.007, 0); bench.castShadow = true; g.add(bench);

  // 1. Thân máy cắt mở + Các-te dầu (1) + Lưới lọc sơ bộ (2) + Trục khuỷu (11) – Thanh truyền (12) – Pít-tông & Trục cam (13) đúng Hình 20.2!
  const sumpCut = makeCutHousing(0.31, 0.044, 0.15, 0.005, MAT.anod('#334155'), false);
  sumpCut.position.set(0.18, Y0 + 0.036, 0); g.add(sumpCut);
  const oilLevel = new THREE.Mesh(rbox(0.29, 0.022, 0.132, 0.003), MAT.glossy('#d97706'));
  oilLevel.position.set(0.18, Y0 + 0.028, 0); oilLevel.userData.keepXray = true; tagPart(oilLevel, 'oil_sump'); g.add(oilLevel);
  const blkCut = makeCutHousing(0.30, 0.182, 0.13, 0.006, MAT.anod('#475569'), true);
  blkCut.position.set(0.18, Y0 + 0.150, -0.004); g.add(blkCut);

  const screen2 = latY([[0.018, 0], [0.026, 0.009], [0.026, 0.016], [0.008, 0.024], [0, 0.024]], 20, 0, Math.PI * 2, MAT.gold());
  screen2.position.set(0.065, Y0 + 0.018, 0); tagPart(screen2, 'oil_sump'); g.add(screen2);

  // Cụm động học Trục khuỷu – Thanh truyền – Pít-tông (như cụm vàng-xanh trong Hình 20.2) + Trục cam đỏ 4 vấu phía phải
  const engSub = new THREE.Group(); engSub.position.set(0.125, 0, 0.004);
  const yc = Y0 + 0.088, R = 0.016, L = 0.056;
  const cylSleeve = latY([[0.024, 0], [0.028, 0], [0.028, 0.068], [0.024, 0.068]], 24, Math.PI * 0.20, Math.PI * 1.60, MAT.steel());
  cylSleeve.position.set(0, Y0 + 0.122, 0);
  const crankThrow = makeCrankThrow(R, 0.022); crankThrow.position.set(0, yc, 0);
  const rod12 = makeConRod(L, 0.010, 0.007, 0.008);
  const pistonGrp = makePiston({r: 0.023, h: 0.028, mat: MAT.glossy('#eab308')});
  for (const bx of [-0.026, 0.026]) {
    const brg11 = new THREE.Mesh(rbox(0.012, 0.026, 0.028, 0.003), MAT.anod('#94a3b8'));
    brg11.position.set(bx, yc, 0); engSub.add(brg11);
  }
  engSub.add(cylSleeve, crankThrow, rod12, pistonGrp);
  const cam13 = new THREE.Group(); cam13.position.set(0.242, Y0 + 0.208, 0.004);
  const camBar = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.108, 14), MAT.steel()); camBar.rotation.x = Math.PI / 2; cam13.add(camBar); // trục cam song song trục khuỷu
  for (const [i, cz] of [-0.040, -0.014, 0.014, 0.040].entries()) {
    const o = new THREE.Group(), lb = new THREE.Mesh(rbox(0.016, 0.022, 0.012, 0.005), MAT.plastic('#dc2626')); lb.position.set(0, 0.004, cz); o.rotation.z = (i * Math.PI) / 2; o.add(lb); cam13.add(o);
  }
  cam13.traverse((x) => { if (x.isMesh) x.userData.keepXray = true; });
  g.add(engSub, cam13);

  // 2. Bơm dầu bánh răng ăn khớp ngoài (3) + Van an toàn bơm (4) có đường xả hồi về TRƯỚC bơm đúng Hình 20.2!
  const pPod = new THREE.Mesh(rbox(0.092, 0.036, 0.06, 0.004), MAT.anod('#334155')); pPod.position.set(-0.055, Y0 + 0.030, 0); g.add(pPod);
  const pBoxCut = makeCutHousing(0.090, 0.070, 0.046, 0.005, MAT.anod('#475569'), true); pBoxCut.position.set(-0.055, Y0 + 0.082, 0);
  // Hai bánh xếp chồng: cửa hút bên phải, cửa đẩy bên trái. Dầu đi vòng theo rãnh răng sát vỏ, không đi qua chỗ ăn khớp
  const mP = 0.0026, gp1 = rangZ(10, mP, 0.018, MAT.gold(), 0.005); gp1.position.set(-0.055, Y0 + 0.095, 0.004);
  const gp2 = rangZ(10, mP, 0.018, MAT.steel(), 0.005); gp2.position.set(-0.055, Y0 + 0.069, 0.004);
  const voP = new THREE.Shape(), rV = 0.0155, gV = Math.asin(0.0075 / rV); voP.moveTo(-0.034, 0.0055); voP.lineTo(-rV * Math.cos(gV), 0.0055); voP.absarc(0, 0.013, rV, Math.PI + gV, -gV, true); voP.lineTo(0.034, 0.0055); voP.lineTo(0.034, 0.0305); voP.lineTo(-0.034, 0.0305); voP.closePath();
  for (const k of [0, Math.PI]) { const v = new THREE.Mesh(slab(voP, 0.018, 0.0004, 24), MAT.anod('#94a3b8')); v.position.set(-0.055, Y0 + 0.082, 0.004); v.rotation.z = k; v.userData.keepXray = true; tagPart(v, 'oil_pump'); g.add(v); }
  const valve4 = makeCheckValve({r: 0.011, len: 0.038, ballCol: '#ef4444', sprCol: '#f59e0b'});
  valve4.group.position.set(-0.055, Y0 + 0.132, 0.014); valve4.group.rotation.z = -Math.PI / 2;
  tagPart(pBoxCut, 'oil_pump'); tagPart(gp1, 'oil_pump'); tagPart(gp2, 'oil_pump'); tagPart(valve4.group, 'oil_pump');
  g.add(pBoxCut, gp1, gp2, valve4.group);

  // 3. Bầu lọc dầu tinh cắt góc (6) với LÕI GIẤY LỌC XẾP NẾP + ỐNG TÂM ĐỤC LỖ (0% dùng bánh răng giả!) & Van nối tắt lọc (5)
  const fPed = new THREE.Mesh(rbox(0.076, 0.034, 0.076, 0.004), MAT.anod('#334155')); fPed.position.set(-0.175, Y0 + 0.030, 0);
  const fFlg = makeFlange(0.038, 0.006, 6, MAT.steel()); fFlg.position.set(-0.175, Y0 + 0.050, 0);
  const fltShell = latY([[0.033, 0], [0.037, 0], [0.037, 0.086], [0.030, 0.092], [0.009, 0.092]], 28, Math.PI * 0.24, Math.PI * 1.46, MAT.anod('#c2410c'));
  fltShell.position.set(-0.175, Y0 + 0.054, 0);
  const fltCartridge = new THREE.Group(); fltCartridge.position.set(-0.175, Y0 + 0.098, 0);
  const perfTube = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.074, 16), MAT.steel());
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.005, 22), MAT.dark()); capTop.position.y = 0.036;
  const capBot = capTop.clone(); capBot.position.y = -0.036;
  const fltPaperMat = new THREE.MeshStandardMaterial({color: '#facc15', roughness: 0.55, metalness: 0.05});
  fltCartridge.add(perfTube, capTop, capBot);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const pleat = new THREE.Mesh(rbox(0.014, 0.067, 0.0034, 0.0006), fltPaperMat);
    pleat.position.set(Math.cos(a) * 0.017, 0, Math.sin(a) * 0.017); pleat.rotation.y = -a; pleat.userData.dynMat = true;
    fltCartridge.add(pleat);
  }
  fltCartridge.traverse((x) => { if (x.isMesh) x.userData.keepXray = true; });
  const valve5 = makeCheckValve({r: 0.011, len: 0.040, ballCol: '#ef4444', sprCol: '#fbbf24'});
  valve5.group.position.set(-0.175, Y0 + 0.168, 0.020); valve5.group.rotation.z = Math.PI / 2;
  tagPart(fltShell, 'oil_filter'); tagPart(fltCartridge, 'oil_filter'); tagPart(valve5.group, 'oil_filter');
  g.add(fPed, fFlg, fltShell, fltCartridge, valve5.group);

  // 4. Hai nhánh song song sau lọc: Nhánh thẳng qua Van khống chế (7) & Nhánh làm mát qua Két (8) → Đồng hồ (9) → Đường chính (10)
  const valve7 = makeCheckValve({r: 0.011, len: 0.040, ballCol: '#0284c7', sprCol: '#eab308'});
  valve7.group.position.set(-0.225, Y0 + 0.196, 0.006);
  const cooler = new THREE.Group(); cooler.position.set(-0.318, Y0 + 0.124, 0);
  cooler.add(makeCutHousing(0.068, 0.146, 0.082, 0.005, MAT.anod('#334155'), true));
  for (let i = -3; i <= 3; i++) {
    const fin = new THREE.Mesh(rbox(0.058, 0.0032, 0.070, 0.001), MAT.alu()); fin.position.y = i * 0.018; cooler.add(fin);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.054, 10), MAT.gold()); tube.rotation.z = Math.PI / 2; tube.position.y = i * 0.018; cooler.add(tube);
  }
  const cPost = new THREE.Mesh(rbox(0.056, 0.032, 0.066, 0.004), MAT.dark()); cPost.position.set(-0.318, Y0 + 0.030, 0);
  tagPart(valve7.group, 'oil_cooler'); tagPart(cooler, 'oil_cooler'); g.add(valve7.group, cPost, cooler);

  const gStem = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.026, 12), MAT.gold()); gStem.position.set(-0.105, Y0 + 0.242, 0);
  const gauge = new THREE.Group(); gauge.position.set(-0.105, Y0 + 0.270, 0);
  const gDial = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 24), MAT.shell('#ffffff')); gDial.rotation.x = Math.PI / 2;
  const gRim = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.003, 8, 24), MAT.steel());
  const gNeedle = new THREE.Mesh(rbox(0.003, 0.016, 0.002, 0.001), MAT.plastic('#dc2626')); gNeedle.geometry.translate(0, 0.006, 0.008);
  gauge.add(gDial, gRim, gNeedle); tagPart(gauge, 'oil_main'); g.add(gStem, gauge);

  // 5. Hệ thống đường ống chuẩn thủy lực Hình 20.2 (có đủ nhánh hồi van 4 về trước bơm & nhánh nối tắt van 5)
  const pSuck = makePipe([[0.065, Y0 + 0.030, 0], [0.005, Y0 + 0.036, 0], [-0.022, Y0 + 0.082, 0]], 0.006, MAT.gold());
  const pPumpToFlt = makePipe([[-0.088, Y0 + 0.082, 0], [-0.142, Y0 + 0.082, 0]], 0.006, MAT.gold(), 12);
  const pRelief4 = makePipe([[-0.084, Y0 + 0.084, 0.014], [-0.084, Y0 + 0.132, 0.014], [-0.015, Y0 + 0.132, 0.014], [0.002, Y0 + 0.042, 0.008]], 0.0048, MAT.anod('#dc2626'));
  const pBypass5 = makePipe([[-0.125, Y0 + 0.086, 0.020], [-0.135, Y0 + 0.168, 0.020], [-0.215, Y0 + 0.168, 0.020]], 0.0048, MAT.anod('#dc2626'));
  const pDirect7 = makePipe([[-0.175, Y0 + 0.146, 0], [-0.225, Y0 + 0.156, 0.006], [-0.225, Y0 + 0.232, 0]], 0.0058, MAT.gold(), 16);
  const pCooler8 = makePipe([[-0.225, Y0 + 0.156, 0], [-0.285, Y0 + 0.065, 0], [-0.318, Y0 + 0.065, 0], [-0.318, Y0 + 0.195, 0], [-0.225, Y0 + 0.232, 0]], 0.0058, MAT.anod('#0284c7'));
  const pMain10 = makePipe([[-0.225, Y0 + 0.232, 0], [0.28, Y0 + 0.232, 0]], 0.0072, MAT.gold(), 16);
  const pBr11 = makePipe([[0.125, Y0 + 0.232, -0.002], [0.125, Y0 + 0.214, -0.036], [0.125, yc + 0.030, -0.036], [0.125, yc, -0.014]], 0.0046, MAT.gold(), 24); // rãnh dầu đi trong thành máy, phía sau xi lanh, tới cổ trục khuỷu
  const pBr13 = makePipe([[0.242, Y0 + 0.232, 0], [0.242, Y0 + 0.212, 0]], 0.0046, MAT.gold(), 8);
  const pRet14 = makePipe([[0.28, Y0 + 0.232, 0], [0.28, Y0 + 0.095, 0], [0.25, Y0 + 0.032, 0]], 0.005, MAT.anod('#64748b'));
  tagPart(pMain10.mesh, 'oil_main'); tagPart(pBr11.mesh, 'oil_main'); tagPart(pBr13.mesh, 'oil_main');
  for (const p of [pSuck, pPumpToFlt, pRelief4, pBypass5, pDirect7, pCooler8, pMain10, pBr11, pBr13, pRet14]) g.add(p.mesh);

  const fSuck = makeFlowStream(pSuck.curve, 8, 0.0040, '#fde047'), fRel4 = makeFlowStream(pRelief4.curve, 9, 0.0042, '#ef4444');
  const fByp5 = makeFlowStream(pBypass5.curve, 8, 0.0042, '#ef4444'), fDir7 = makeFlowStream(pDirect7.curve, 7, 0.0040, '#fde047');
  const fCool8 = makeFlowStream(pCooler8.curve, 12, 0.0040, '#38bdf8'), fMain10 = makeFlowStream(pMain10.curve, 14, 0.0044, '#fde047');
  const fBr11 = makeFlowStream(pBr11.curve, 6, 0.0036, '#fde047'), fRet14 = makeFlowStream(pRet14.curve, 8, 0.0038, '#f59e0b');
  g.add(fSuck.mesh, fRel4.mesh, fByp5.mesh, fDir7.mesh, fCool8.mesh, fMain10.mesh, fBr11.mesh, fRet14.mesh);

  g.userData = {cam13, mP, fltPaperMat, fltCartridge, perfTube, gp1, gp2, valve4, valve5, valve7, gNeedle, pistonGrp, crankThrow};

  function update(S, T) {
    const lb = computeLubeMetrics(S), sp = (S.speed || 0.5) * ((S.rpm || 2400) / 2400);
    const ph = (T * 0.72 * sp) % 1, w = T * 6.2 * sp;
    gp1.rotation.z = w; gp2.rotation.z = theoTru(w, 10, 10, Math.PI); cam13.rotation.z = -w * 0.5;
    poseSliderCrank(w, R, L, yc, 0, crankThrow, rod12, pistonGrp);
    valve4.setOpen(lb.reliefPumpOpen ? 1 : 0);
    valve5.setOpen(lb.bypassFilterOpen ? 1 : 0);
    valve7.setOpen(1 - lb.coolerShare);
    fltPaperMat.color.set(S.filterClog ? '#7f1d1d' : '#facc15');
    gNeedle.rotation.z = 1.6 - Math.min(6, lb.mainGalleryBar) * 0.54;
    fSuck.update(ph, true, '#fde047', 1);
    fRel4.update(ph * 1.3, lb.reliefPumpOpen, '#ef4444', 1.05);
    fByp5.update(ph * 1.2, lb.bypassFilterOpen, '#ef4444', 1.05);
    fDir7.update(ph, !lb.bypassFilterOpen && lb.coolerShare < 0.75, '#fde047', 1 - lb.coolerShare * 0.5);
    fCool8.update(ph, lb.coolerShare > 0.25, '#38bdf8', 0.8 + lb.coolerShare * 0.3);
    fMain10.update(ph, true, lb.bypassFilterOpen ? '#f97316' : '#fde047', 1);
    fBr11.update(ph * 1.2, true, '#fde047', 1);
    fRet14.update(ph, true, '#f59e0b', 1);
  }
  return {group: g, update};
}
