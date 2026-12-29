// Chuyên đề 3B (KNTT Hình 9.3a & Cánh Diều Hình 10.1 tr.50): Máy in 3D Quang hoá Nhựa lỏng SLA — Cần chữ L vòng qua miệng bể (0 va chạm vách bể), Dao gạt (4) phủ lớp & Gương quét Galvo 45°!
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, makeCutHousing, makeHelix} from '../kit/cad_cut.js';
import {makeGalvoLaserUnit, makeSlicedPart, PRINT_STEP} from './mech_cd_kit.js';

const RESIN_Y = 0.160, VAT_X = -0.025;

export function buildSlaPrinter3B() {
  const gSla = new THREE.Group();
  const slaCab = makeCutHousing(0.40, 0.33, 0.30, 0.007, MAT.shell('#f8fafc'), {top: true, bottom: true});
  slaCab.position.set(0, 0.191, 0); gSla.add(slaCab);

  // 1. Bể chứa nhựa quang hoá lỏng (3, 5): thành bể cao tới y = 0.174 m, mặt thoáng nhựa lỏng tại RESIN_Y = 0.160 m
  const vatWall = makeCutHousing(0.21, 0.092, 0.18, 0.005, MAT.anod('#334155'), {top: false, bottom: true});
  vatWall.position.set(VAT_X, 0.128, 0); tagCut(vatWall, 'be_nhua_sla'); gSla.add(vatWall);
  const resinPool = new THREE.Mesh(rbox(0.198, 0.074, 0.168, 0.003), new THREE.MeshPhysicalMaterial({color: '#38bdf8', roughness: 0.08, transparent: true, opacity: 0.44}));
  resinPool.position.set(VAT_X, RESIN_Y - 0.037, 0); tagCut(resinPool, 'be_nhua_sla', null, true); gSla.add(resinPool);

  // 2. Dao gạt phủ nhựa lỏng số (4) trượt ngang trên gờ miệng bể sau mỗi lần bàn in hạ xuống 1 lớp (Cánh Diều Hình 10.1!)
  const wiper4 = new THREE.Group(); wiper4.position.set(VAT_X - 0.086, RESIN_Y + 0.007, 0); gSla.add(wiper4);
  const wBlade = new THREE.Mesh(rbox(0.008, 0.015, 0.166, 0.0015), MAT.plastic('#0f172a'));
  const wClipF = new THREE.Mesh(rbox(0.016, 0.010, 0.012, 0.002), MAT.anod('#475569')); wClipF.position.set(0, 0.008, 0.088);
  const wClipB = wClipF.clone(); wClipB.position.z = -0.088;
  wiper4.add(wBlade, wClipF, wClipB); tagCut(wiper4, 'be_nhua_sla', null, true);

  // 3. Trục dẫn hướng (6) & Trục vít me thẳng đứng (9) đặt BÊN NGOÀI BỂ NHỰA (x = +0.128 > vatWall.max.x = +0.080)
  const zPost6 = new THREE.Mesh(rbox(0.014, 0.255, 0.018, 0.002), MAT.anod('#475569')); zPost6.position.set(0.148, 0.165, 0);
  const zMot = new THREE.Mesh(rbox(0.028, 0.026, 0.028, 0.003), MAT.dark()); zMot.position.set(0.126, 0.048, 0);
  const slaScr = new THREE.Group(); slaScr.position.set(0.126, 0.062, 0);
  const sCore = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 0.22, 12), MAT.steel()); sCore.position.y = 0.110;
  const sHelix = makeHelix(0.0045, 0.0010, 22, 0.21, MAT.gold());
  slaScr.add(sCore, sHelix); tagCut(slaScr, 'be_nhua_sla', null, true);
  const slaPanel11 = new THREE.Mesh(rbox(0.056, 0.040, 0.012, 0.002), MAT.anod('#1e293b')); slaPanel11.position.set(0.135, 0.068, 0.152);
  gSla.add(zPost6, zMot, slaScr, slaPanel11);

  // 4. BÀN IN ĐỤC LỖ (10) & CẦN ĐỠ CHỮ L NGƯỢC VÒNG QUA MIỆNG TRÊN CỦA BỂ NHỰA (TUYỆT ĐỐI 0.00 mm CẮT XUYÊN VÁCH BỂ!)
  // Khi bàn in hạ tới lớp 16 (slaPlat.y = 0.160 - 0.0672 = 0.0928 m), dầm ngang ở local y = +0.096 => world y = 0.1888 m > 0.174 m (đỉnh thành bể)!
  const slaPlat = new THREE.Group(); slaPlat.position.set(VAT_X, RESIN_Y, 0); gSla.add(slaPlat);
  const sPlate = new THREE.Mesh(rbox(0.112, 0.007, 0.112, 0.002), MAT.alu()); sPlate.position.y = -0.0035;
  // Cầu chữ L ngược: 2 thanh treo đứng ở giữa lòng bể (x_local = 0, z = ±0.038) -> dầm ngang trên cao (y_local = +0.096) -> trụ đai ốc ngoài bể (x_local = +0.151 => world x = +0.126)!
  const hangerGrp = new THREE.Group();
  for (const sz of [-0.038, 0.038]) {
    const strutIn = new THREE.Mesh(rbox(0.007, 0.098, 0.007, 0.001), MAT.steel());
    strutIn.position.set(0.036, 0.046, sz); hangerGrp.add(strutIn);
  }
  const topBridge = new THREE.Mesh(rbox(0.126, 0.009, 0.084, 0.002), MAT.steel()); topBridge.position.set(0.093, 0.096, 0);
  const outerDrop = new THREE.Mesh(rbox(0.016, 0.064, 0.026, 0.002), MAT.anod('#334155')); outerDrop.position.set(0.151, 0.068, 0);
  const zNut = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.018, 14), MAT.gold()); zNut.position.set(0.151, 0.052, 0);
  hangerGrp.add(topBridge, outerDrop, zNut);

  const slaPart = makeSlicedPart('#0284c7', '#38bdf8', 'be_nhua_sla');
  const slaSup = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3, sp = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 7 * PRINT_STEP, 8), MAT.plastic('#7dd3fc'));
    sp.position.set(Math.cos(a) * 0.032, 3.5 * PRINT_STEP, Math.sin(a) * 0.032); slaSup.add(sp);
  }
  slaPlat.add(sPlate, hangerGrp, slaPart.grp, slaSup);
  tagCut(sPlate, 'be_nhua_sla', 'prog'); tagCut(hangerGrp, 'be_nhua_sla', 'prog'); tagCut(slaSup, 'be_nhua_sla', null, true);

  // 5. Ống phóng Laser UV đặt ngang (7) + Bộ gương quét phản xạ điện kế Galvo 45° xoay 2 trục (8 — KNTT H9.3a & CD H10.1!)
  const galvo = makeGalvoLaserUnit('#a855f7', '#f0abfc', 'laser_uv_sla');
  galvo.grp.position.set(VAT_X, 0.308, 0);
  gSla.add(galvo.grp, galvo.refBeam, galvo.spot);

  const vTarget = new THREE.Vector3(), vRoot = new THREE.Vector3();
  function update(st) {
    slaPlat.position.y = RESIN_Y - st.curLayer * PRINT_STEP;
    slaScr.rotation.y = st.exact * 1.8;
    slaPart.syncSlices(st.curLayer, st.depU, st.infillPct);
    slaSup.visible = st.curLayer > 4; slaSup.position.y = 4 * PRINT_STEP;
    slaSup.scale.y = Math.min(7, Math.max(1, st.curLayer - 4)) / 7;

    // Pha 1 (st.recoating): Dao gạt (4) quét ngang phủ nhựa mới, Laser UV tắt! Pha 2: Dao gạt dừng ở biên trái, Gương Galvo quét tia UV!
    wiper4.position.x = st.recoating ? (VAT_X - 0.086) + Math.sin(st.recoaterU * Math.PI) * 0.172 : VAT_X - 0.086;

    gSla.updateMatrixWorld(true);
    gSla.getWorldPosition(vRoot);
    vTarget.set(VAT_X + st.headX, RESIN_Y, st.headZ).add(vRoot);
    galvo.aimWorld(gSla, vTarget, st.laserOn);
  }
  return {group: gSla, update, parts: {vatWall, wiper4, slaPlat, hangerGrp, slaPart, slaScr, galvo}};
}
