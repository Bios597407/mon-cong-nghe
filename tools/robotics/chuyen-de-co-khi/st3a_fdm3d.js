// Chuyên đề 3A (KNTT Bài 8–11 Hình 8.9, 8.13, 11.8 & Cánh Diều Hình 10.3, Bài 12): Máy in 3D FDM — Cổng trục X–Y ôm khít ray 0.00 mm, Sợi PLA động, Vít me bàn Z & Cắt lớp Brim + Wall + Infill %.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, makeHelix} from '../kit/cad_cut.js';
import {makeFlexTube, makeSlicedPart, PRINT_STEP} from './mech_cd_kit.js';

const NOZ_Y = 0.228, RAIL_Y = NOZ_Y + 0.044;

export function buildFdmPrinter3A() {
  const gFdm = new THREE.Group();

  // 1. Đế máy + Màn hình điều khiển LCD & Khe thẻ nhớ SD (.gcode — KNTT Hình 8.11e & CD Hình 12.12)
  const fBase = new THREE.Mesh(rbox(0.42, 0.034, 0.34, 0.005), MAT.dark());
  fBase.position.set(0, 0.043, 0); tagCut(fBase, 'dau_dun_fdm'); gFdm.add(fBase);
  const fLcd = new THREE.Mesh(rbox(0.072, 0.044, 0.016, 0.003), MAT.anod('#1e293b')); fLcd.position.set(0.145, 0.080, 0.148);
  const fScr = new THREE.Mesh(rbox(0.052, 0.028, 0.004, 0.001), new THREE.MeshStandardMaterial({color: '#0284c7', emissive: '#0284c7', emissiveIntensity: 0.45}));
  fScr.position.set(0.145, 0.082, 0.157);
  gFdm.add(fLcd, fScr);

  // 2. Khung hộp 4 trụ đứng + Khung đỉnh chữ nhật + 2 Thanh ray dẫn hướng dọc trục Y (trước–sau, KNTT Hình 8.9!)
  for (const sx of [-0.172, 0.172]) {
    for (const sz of [-0.125, 0.125]) {
      const col = new THREE.Mesh(rbox(0.018, 0.294, 0.018, 0.002), MAT.anod('#334155'));
      col.position.set(sx, 0.207, sz); tagCut(col, 'dau_dun_fdm'); gFdm.add(col);
    }
    const topSide = new THREE.Mesh(rbox(0.018, 0.018, 0.268, 0.002), MAT.anod('#334155'));
    topSide.position.set(sx, 0.354, 0); gFdm.add(topSide);
    // Thanh trượt tròn trục Y bên trái & bên phải tại x = ±0.154, y = RAIL_Y kèm gối bắt chặt vào 4 cột khung
    const yRod = new THREE.Mesh(new THREE.CylinderGeometry(0.0048, 0.0048, 0.250, 14), MAT.steel());
    yRod.geometry.rotateX(Math.PI / 2); yRod.position.set(sx * 0.895, RAIL_Y, 0);
    tagCut(yRod, 'dau_dun_fdm'); gFdm.add(yRod);
  }
  for (const sz of [-0.125, 0.125]) {
    const topCross = new THREE.Mesh(rbox(0.362, 0.018, 0.018, 0.002), MAT.anod('#334155'));
    topCross.position.set(0, 0.354, sz); gFdm.add(topCross);
    const midCross = new THREE.Mesh(rbox(0.356, 0.014, 0.014, 0.002), MAT.anod('#475569'));
    midCross.position.set(0, RAIL_Y, sz); gFdm.add(midCross);
  }

  // 3. Truyền động bàn in trục Z: 2 Ty trượt đứng + 2 Trục vít me thẳng có ren quay thật + 2 Động cơ bước Z
  const zScrews = [];
  for (const sx of [-0.132, 0.132]) {
    const mot = new THREE.Mesh(rbox(0.028, 0.028, 0.028, 0.003), MAT.dark()); mot.position.set(sx, 0.074, 0);
    const zRod = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.24, 12), MAT.steel()); zRod.position.set(sx + Math.sign(sx) * 0.018, 0.180, 0);
    const zScrGrp = new THREE.Group(); zScrGrp.position.set(sx, 0.088, 0);
    const zCore = new THREE.Mesh(new THREE.CylinderGeometry(0.0036, 0.0036, 0.21, 12), MAT.steel()); zCore.position.y = 0.105;
    const zThread = makeHelix(0.0042, 0.0009, 22, 0.20, MAT.gold());
    zScrGrp.add(zCore, zThread); tagCut(zScrGrp, 'dau_dun_fdm', null, true);
    gFdm.add(mot, zRod, zScrGrp); zScrews.push(zScrGrp);
  }

  // 4. Cuộn sợi nhựa PLA Ø1,75 mm (10) + Sợi nhựa uốn động nối khít vào cặp con lăn kéo sợi (5) trên đầu in!
  const spArm = new THREE.Mesh(rbox(0.014, 0.056, 0.022, 0.002), MAT.dark()); spArm.position.set(0.135, 0.382, -0.125); gFdm.add(spArm);
  const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.026, 24), MAT.plastic('#f97316'));
  spool.geometry.rotateX(Math.PI / 2); spool.position.set(0.135, 0.398, -0.105);
  tagCut(spool, 'cuon_soi_fdm', null, true); gFdm.add(spool);
  const filFlex = makeFlexTube(0.0023, MAT.plastic('#fb923c'), 20, 8);
  tagCut(filFlex.mesh, 'cuon_soi_fdm', null, true); gFdm.add(filFlex.mesh);

  // 5. CẦU NGANG TRỤC X (xBridge) TRƯỢT TRÊN 2 RAY TRỤC Y (0.00 mm rời ray!) + ĐẦU ĐÙN NHIỆT (hotHead) TRƯỢT TRÊN CẦU X!
  const xBridge = new THREE.Group(); xBridge.position.set(0, 0, 0); gFdm.add(xBridge);
  for (const sx of [-0.154, 0.154]) {
    const yBlock = new THREE.Mesh(rbox(0.020, 0.022, 0.032, 0.003), MAT.dark());
    yBlock.position.set(sx, RAIL_Y, 0); xBridge.add(yBlock);
  }
  for (const dy of [-0.007, 0.007]) {
    const xRod = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.308, 12), MAT.steel());
    xRod.geometry.rotateZ(Math.PI / 2); xRod.position.set(0, RAIL_Y + dy, 0); xBridge.add(xRod);
  }
  tagCut(xBridge, 'dau_dun_fdm');

  const hotHead = new THREE.Group(); hotHead.position.set(0, NOZ_Y, 0); xBridge.add(hotHead);
  const hBody = new THREE.Mesh(rbox(0.038, 0.038, 0.032, 0.004), MAT.anod('#0284c7')); hBody.position.y = 0.038;
  const rL = new THREE.Mesh(new THREE.CylinderGeometry(0.0068, 0.0068, 0.012, 14), MAT.steel());
  rL.geometry.rotateX(Math.PI / 2); rL.position.set(-0.0072, 0.050, 0.015);
  const rR = rL.clone(); rR.position.x = 0.0072;
  const hBlk = new THREE.Mesh(rbox(0.024, 0.011, 0.022, 0.002), new THREE.MeshStandardMaterial({color: '#ea580c', emissive: '#dc2626', emissiveIntensity: 0.45}));
  hBlk.position.y = 0.012;
  for (let fi = 0; fi < 3; fi++) {
    const fin = new THREE.Mesh(rbox(0.028, 0.0028, 0.024, 0.0008), MAT.alu()); fin.position.y = 0.021 + fi * 0.0045; hotHead.add(fin);
  }
  const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.0055, 0.011, 14), MAT.gold());
  nozzle.geometry.rotateX(Math.PI); nozzle.position.y = 0.0055;
  const nozTip = new THREE.Object3D(); nozTip.position.set(0, 0, 0);
  const filInlet = new THREE.Object3D(); filInlet.position.set(0, 0.058, 0);
  hotHead.add(hBody, rL, rR, hBlk, nozzle, nozTip, filInlet);
  tagCut(hotHead, 'dau_dun_fdm', 'prog', true);

  // 6. Bàn nhiệt Z có tai đai ốc đồng ôm khít 2 vít me & 2 ty trượt đứng + Chi tiết cắt lớp Brim/Wall/Infill + Cột đỡ Support >45°
  const fdmBed = new THREE.Group(); gFdm.add(fdmBed);
  const bedPlate = new THREE.Mesh(rbox(0.21, 0.010, 0.18, 0.003), MAT.anod('#475569')); bedPlate.position.y = -0.005;
  const bedEars = new THREE.Mesh(rbox(0.312, 0.008, 0.028, 0.002), MAT.anod('#334155')); bedEars.position.y = -0.006;
  for (const sx of [-0.132, 0.132]) {
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.016, 14), MAT.gold());
    nut.position.set(sx, -0.008, 0); fdmBed.add(nut);
  }
  const fdmPart = makeSlicedPart('#ea580c', '#fb923c', 'dau_dun_fdm', {brim: true});
  const supGrp = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3, sp = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 7 * PRINT_STEP, 8), MAT.plastic('#fde047'));
    sp.position.set(Math.cos(a) * 0.032, 3.5 * PRINT_STEP, Math.sin(a) * 0.032); supGrp.add(sp);
  }
  tagCut(supGrp, 'dau_dun_fdm', null, true); tagCut(bedPlate, 'dau_dun_fdm', 'prog'); tagCut(bedEars, 'dau_dun_fdm');
  fdmBed.add(bedPlate, bedEars, fdmPart.grp, supGrp);

  const pSpool = new THREE.Vector3(0.100, 0.398, -0.105), c1 = new THREE.Vector3(), c2 = new THREE.Vector3(), pIn = new THREE.Vector3();

  function update(st, T = 0) {
    const cuon = st.exact * 5; spool.rotation.z = -cuon; rL.rotation.z = cuon * 3.6; rR.rotation.z = -cuon * 3.6; // cuộn sợi chỉ quay khi đang đùn, dừng in là đứng
    // Cầu X trượt dọc 2 thanh ray Y (z = st.headZ), đầu đùn trượt dọc cầu X (x = st.headX) => 0.00 mm tách ray!
    xBridge.position.z = st.headZ;
    hotHead.position.x = st.headX;

    fdmBed.position.y = NOZ_Y - st.curLayer * PRINT_STEP;
    for (const zs of zScrews) zs.rotation.y = st.exact * 1.8;

    fdmPart.syncSlices(st.curLayer, st.depU, st.infillPct);
    supGrp.visible = st.curLayer > 4; supGrp.position.y = 4 * PRINT_STEP; // cột đỡ mọc từ mặt đế chi tiết lên tới phần nhô ở lớp 12
    supGrp.scale.y = Math.min(7, Math.max(1, st.curLayer - 4)) / 7;

    // Cập nhật sợi nhựa PLA uốn động nối khít từ cuộn sợi vào chính tâm cặp con lăn kéo sợi đang di chuyển!
    pIn.set(st.headX, NOZ_Y + 0.058, st.headZ);
    c1.set(0.075, 0.430, -0.070);
    c2.set(st.headX, NOZ_Y + 0.135, st.headZ * 0.85);
    filFlex.setBezier(pSpool, c1, c2, pIn);
  }

  return {group: gFdm, update, parts: {xBridge, hotHead, nozTip, filInlet, filFlex, pSpool, fdmBed, fdmPart, zScrews}};
}
