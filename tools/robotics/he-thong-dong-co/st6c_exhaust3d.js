// Không gian 6C (Tỉ lệ 1:1): Xử lí Khí thải Động cơ Luân hồi EGR kết hợp Bộ xúc tác DOC & Lọc hạt muội DPF (KNTT Hình 20.11 tr.107).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {Y0, tagPart, latY, makeCutHousing, makeFlange, makePipe, makeFlowStream} from './cad_parts.js';

export function buildExhaust6C() {
  const g = new THREE.Group();
  const bench = new THREE.Mesh(rbox(0.70, 0.016, 0.28, 0.004), MAT.dark());
  bench.position.set(0, Y0 + 0.008, 0); bench.castShadow = true; g.add(bench);
  const yTop = Y0 + 0.016;

  // 1. Khối Động cơ Diesel 4 xi-lanh ở trung tâm trên + Cổ góp nạp xanh dương (trên) & Cổ góp xả đỏ cam (dưới) đúng Hình 20.11!
  const engLegs = [-0.09, 0.07].map((lx) => {
    const l = new THREE.Mesh(rbox(0.024, 0.115, 0.046, 0.004), MAT.anod('#334155'));
    l.position.set(lx, yTop + 0.058, -0.01); g.add(l); return l;
  });
  const engBlock = new THREE.Mesh(rbox(0.22, 0.088, 0.096, 0.012), MAT.anod('#4f46e5'));
  engBlock.position.set(-0.01, yTop + 0.146, -0.01);
  const engCover = new THREE.Mesh(rbox(0.20, 0.018, 0.084, 0.006), MAT.alu());
  engCover.position.set(-0.01, yTop + 0.198, -0.01);
  const inManifold = new THREE.Mesh(rbox(0.19, 0.022, 0.032, 0.006), MAT.plastic('#0284c7'));
  inManifold.position.set(-0.01, yTop + 0.224, -0.01);
  const exManifold = new THREE.Mesh(rbox(0.18, 0.022, 0.032, 0.006), MAT.plastic('#ea580c'));
  exManifold.position.set(-0.01, yTop + 0.090, 0.005);
  for (let i = 0; i < 4; i++) {
    const rx = -0.072 + i * 0.042;
    const rIn = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.026, 12), MAT.plastic('#38bdf8')); rIn.position.set(rx, yTop + 0.208, -0.01);
    const rEx = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.024, 12), MAT.plastic('#fb923c')); rEx.position.set(rx, yTop + 0.104, 0.005);
    g.add(rIn, rEx);
  }
  tagPart(engBlock, 'egr_doc_dpf_2011'); g.add(engBlock, engCover, inManifold, exManifold);

  // 2. Bầu Xử lí Khí thải Cắt bổ 2 Tầng bên PHẢI: Tầng trước Bộ oxi hóa DOC (tổ ong vàng) + Tầng sau Lọc hạt muội DPF (màng gốm)
  const catPed = new THREE.Mesh(rbox(0.19, 0.036, 0.068, 0.004), MAT.anod('#334155')); catPed.position.set(0.195, yTop + 0.018, 0.015);
  const catShell = latY([[0.040, -0.098], [0.046, -0.098], [0.046, 0.098], [0.040, 0.098]], 28, Math.PI * 0.34, Math.PI * 1.32, MAT.alu());
  catShell.rotation.z = Math.PI / 2; catShell.position.set(0.195, yTop + 0.076, 0.015);
  const flgIn = makeFlange(0.044, 0.007, 6, MAT.steel()); flgIn.rotation.z = Math.PI / 2; flgIn.position.set(0.096, yTop + 0.076, 0.015);
  const flgOut = flgIn.clone(); flgOut.position.x = 0.294;

  // Khối xúc tác DOC (vàng kim loại quý Pt/Pd oxi hóa CO, HC) & Khối lọc hạt muội DPF (đổi màu theo mức tích muội / đỏ rực khi tái sinh!)
  const docCore = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.076, 20), MAT.gold());
  docCore.rotation.z = Math.PI / 2; docCore.position.set(0.148, yTop + 0.076, 0.015); docCore.userData.keepXray = true;
  const dpfMat = new THREE.MeshStandardMaterial({color: '#cbd5e1', emissive: '#ea580c', emissiveIntensity: 0, roughness: 0.65});
  const dpfCore = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.082, 20), dpfMat);
  dpfCore.rotation.z = Math.PI / 2; dpfCore.position.set(0.240, yTop + 0.076, 0.015); dpfCore.userData.keepXray = true; dpfCore.userData.dynMat = true;
  for (let i = -2; i <= 2; i++) {
    const ch = new THREE.Mesh(rbox(0.084, 0.004, 0.004, 0.0005), MAT.dark());
    ch.position.set(0.240, yTop + 0.076 + i * 0.011, 0.046); ch.userData.keepXray = true; g.add(ch);
  }
  tagPart(catShell, 'egr_doc_dpf_2011'); tagPart(docCore, 'egr_doc_dpf_2011'); tagPart(dpfCore, 'egr_doc_dpf_2011');
  g.add(catPed, catShell, flgIn, flgOut, docCore, dpfCore);

  // 3. Van luân hồi khí thải EGR cắt mở (dưới giữa) + Két làm mát khí luân hồi EGR đứng bên TRÁI đúng Hình 20.11!
  const egrBox = makeCutHousing(0.068, 0.046, 0.052, 0.005, MAT.anod('#475569'), true);
  egrBox.position.set(-0.045, yTop + 0.036, 0.025);
  const egrFlap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.005, 18), MAT.plastic('#dc2626'));
  egrFlap.position.set(-0.045, yTop + 0.036, 0.028); egrFlap.userData.keepXray = true;

  const egrCooler = new THREE.Group(); egrCooler.position.set(-0.245, yTop + 0.132, 0.010);
  egrCooler.add(makeCutHousing(0.066, 0.156, 0.066, 0.005, MAT.anod('#334155'), true));
  for (let i = -3; i <= 3; i++) {
    const fin = new THREE.Mesh(rbox(0.056, 0.003, 0.054, 0.001), MAT.plastic('#eab308'));
    fin.position.y = i * 0.019; egrCooler.add(fin);
  }
  const cLeg = new THREE.Mesh(rbox(0.054, 0.036, 0.054, 0.004), MAT.dark()); cLeg.position.set(-0.245, yTop + 0.028, 0.010);
  tagPart(egrBox, 'egr_doc_dpf_2011'); tagPart(egrCooler, 'egr_doc_dpf_2011');
  g.add(egrBox, egrFlap, cLeg, egrCooler);

  // 4. Đường ống & 4 Luồng hạt khí: (1) Khí sạch nạp, (2) Khí xả thô vào DOC/DPF, (3) Khí sạch ra ống xả, (4) Luồng tuần hoàn EGR qua két mát
  const pFreshAir = makePipe([[-0.32, yTop + 0.224, -0.01], [-0.10, yTop + 0.224, -0.01]], 0.0075, MAT.anod('#0284c7'), 12);
  const pRawExh = makePipe([[0.04, yTop + 0.082, 0.012], [0.095, yTop + 0.076, 0.015]], 0.0075, MAT.anod('#ea580c'), 10);
  const pCleanTail = makePipe([[0.295, yTop + 0.076, 0.015], [0.34, yTop + 0.076, 0.015]], 0.0072, MAT.alu(), 8);
  const pEgrHot = makePipe([[0.015, yTop + 0.080, 0.018], [0.015, yTop + 0.036, 0.025], [-0.245, yTop + 0.036, 0.015], [-0.245, yTop + 0.065, 0.010]], 0.0058, MAT.anod('#d97706'));
  const pEgrCool = makePipe([[-0.245, yTop + 0.205, 0.010], [-0.245, yTop + 0.246, -0.005], [-0.08, yTop + 0.246, -0.01], [-0.06, yTop + 0.226, -0.01]], 0.0058, MAT.anod('#6366f1'));
  for (const p of [pFreshAir, pRawExh, pCleanTail, pEgrHot, pEgrCool]) g.add(p.mesh);

  const fFresh = makeFlowStream(pFreshAir.curve, 7, 0.0044, '#38bdf8');
  const fRaw = makeFlowStream(pRawExh.curve, 5, 0.0046, '#f97316');
  const fTail = makeFlowStream(pCleanTail.curve, 4, 0.0044, '#86efac');
  const fEgrH = makeFlowStream(pEgrHot.curve, 9, 0.0042, '#fb923c');
  const fEgrC = makeFlowStream(pEgrCool.curve, 9, 0.0042, '#818cf8');
  g.add(fFresh.mesh, fRaw.mesh, fTail.mesh, fEgrH.mesh, fEgrC.mesh);

  const cClean = new THREE.Color('#e2e8f0'), cSoot = new THREE.Color('#1e293b');
  g.userData = {docCore, dpfCore, dpfMat, egrFlap, egrCooler};

  function update(st6, T) {
    const egrOpen = st6.egrPct / 45;
    egrFlap.rotation.z = egrOpen * 1.35; // 0 rad: đóng ngang, 1.35 rad: xoay dọc mở thông đường EGR!
    dpfMat.color.copy(cClean).lerp(cSoot, st6.sootPct / 100);
    dpfMat.emissiveIntensity = st6.regenOn ? (1.1 + 0.3 * Math.sin(T * 8)) : 0;

    fFresh.update(T * 1.1, true, '#38bdf8', 1);
    fRaw.update(T * 1.4, true, '#f97316', 1.05);
    fTail.update(T * (st6.dpfClogged ? 0.45 : 1.35), true, st6.dpfClogged ? '#94a3b8' : '#4ade80', st6.dpfClogged ? 0.7 : 1.0);
    fEgrH.update(T * 1.2, st6.egrPct > 1, '#fb923c', 0.7 + egrOpen * 0.4);
    fEgrC.update(T * 1.2, st6.egrPct > 1, '#818cf8', 0.7 + egrOpen * 0.4);
  }
  return {group: g, update};
}
