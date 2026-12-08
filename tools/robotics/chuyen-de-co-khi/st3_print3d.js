// Trạm 3 (Chuyên đề 3): 3 Công nghệ In 3D bồi đắp từng lớp — 3A FDM (CD H10.3), 3B SLA (CD H10.1) & 3C SLS (CD H10.5).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, makeCutHousing, makeGear, makeHelix} from '../kit/cad_cut.js';
import {computePrint3dState} from './kinematics_cd.js';

const UP = new THREE.Vector3(0, 1, 0), N_LAY = 16, L_STEP = 0.0042;
function makeLayeredPart(col, partKey) {
  const grp = new THREE.Group(), layers = [];
  for (let i = 0; i < N_LAY; i++) {
    const r = i < 4 ? 0.042 : i < 11 ? 0.028 : 0.038;
    const m = makeGear(r, L_STEP * 0.94, 10, MAT.plastic(col), 0.010);
    m.rotation.x = Math.PI / 2; m.position.y = (i + 0.5) * L_STEP;
    tagCut(m, partKey, null, true); grp.add(m); layers.push(m);
  }
  return {grp, layers};
}

export function buildPrint3dStation() {
  const group = new THREE.Group();
  // === 3A: IN 3D ĐÙN SỢI NÓNG CHẢY FDM (Cánh Diều Hình 10.3 · KNTT Hình 8.13 & 9.6a) ===
  const gFdm = new THREE.Group(); group.add(gFdm);
  const fBase = new THREE.Mesh(rbox(0.42, 0.034, 0.34, 0.005), MAT.dark());
  fBase.position.set(0, 0.043, 0); tagCut(fBase, 'dau_dun_fdm'); gFdm.add(fBase);
  for (const sx of [-0.16, 0.16]) {
    const post = new THREE.Mesh(rbox(0.024, 0.29, 0.028, 0.003), MAT.anod('#334155'));
    post.position.set(sx, 0.205, -0.02); tagCut(post, 'dau_dun_fdm'); gFdm.add(post);
    const zScr = makeHelix(0.005, 0.0016, 14, 0.22, MAT.steel());
    zScr.position.set(sx * 0.82, 0.060, -0.02); tagCut(zScr, 'dau_dun_fdm', null, true); gFdm.add(zScr);
  }
  const topBar = new THREE.Mesh(rbox(0.36, 0.022, 0.030, 0.003), MAT.anod('#334155'));
  topBar.position.set(0, 0.355, -0.02); gFdm.add(topBar);
  const spArm = new THREE.Mesh(rbox(0.014, 0.048, 0.024, 0.002), MAT.dark()); spArm.position.set(0.14, 0.372, -0.04); gFdm.add(spArm);
  const fLcd12 = new THREE.Mesh(rbox(0.068, 0.044, 0.018, 0.003), MAT.anod('#1e293b')); fLcd12.position.set(0.15, 0.082, 0.14);
  const fScr12 = new THREE.Mesh(rbox(0.048, 0.026, 0.004, 0.001), MAT.plastic('#0284c7')); fScr12.position.set(0.15, 0.084, 0.15);
  for (const sx of [-0.13, 0.13]) {
    const mot = new THREE.Mesh(rbox(0.028, 0.028, 0.028, 0.003), MAT.dark()); mot.position.set(sx, 0.072, -0.02); gFdm.add(mot);
  }
  gFdm.add(fLcd12, fScr12);
  const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.028, 24), MAT.plastic('#f97316'));
  spool.geometry.rotateX(Math.PI / 2); spool.position.set(0.14, 0.385, -0.02); tagCut(spool, 'cuon_soi_fdm', null, true); gFdm.add(spool);
  const filTube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.11, 0.385, 0), new THREE.Vector3(0.04, 0.34, 0.02), new THREE.Vector3(0, 0.285, 0)]), 18, 0.0025, 8, false), MAT.plastic('#fb923c'));
  tagCut(filTube, 'cuon_soi_fdm', null, true); gFdm.add(filTube);

  const NOZ_Y = 0.228;
  const xRail = new THREE.Mesh(rbox(0.30, 0.014, 0.016, 0.002), MAT.steel());
  xRail.position.set(0, NOZ_Y + 0.046, 0); gFdm.add(xRail);
  const hotHead = new THREE.Group(); hotHead.position.set(0, NOZ_Y, 0); gFdm.add(hotHead);
  const hBody = new THREE.Mesh(rbox(0.038, 0.040, 0.036, 0.004), MAT.anod('#0284c7')); hBody.position.y = 0.034;
  const rL = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.014, 14), MAT.steel()); rL.rotation.x = Math.PI / 2; rL.position.set(-0.008, 0.046, 0.018);
  const rR = rL.clone(); rR.position.x = 0.008;
  const hBlk = new THREE.Mesh(rbox(0.024, 0.012, 0.022, 0.002), new THREE.MeshStandardMaterial({color: '#ea580c', emissive: '#dc2626', emissiveIntensity: 0.45})); hBlk.position.y = 0.012;
  for (let fi = 0; fi < 3; fi++) {
    const fin = new THREE.Mesh(rbox(0.030, 0.003, 0.026, 0.001), MAT.alu()); fin.position.y = 0.022 + fi * 0.005; hotHead.add(fin);
  }
  const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.012, 14), MAT.gold()); nozzle.rotation.x = Math.PI; nozzle.position.y = 0.006;
  const nozTip = new THREE.Object3D(); nozTip.position.set(0, 0, 0);
  hotHead.add(hBody, rL, rR, hBlk, nozzle, nozTip); tagCut(hotHead, 'dau_dun_fdm', 'prog', true);

  const fdmBed = new THREE.Group(); gFdm.add(fdmBed);
  const bedPlate = new THREE.Mesh(rbox(0.22, 0.012, 0.18, 0.003), MAT.anod('#475569')); bedPlate.position.y = -0.006;
  const fdmPart = makeLayeredPart('#ea580c', 'dau_dun_fdm');
  // Kết cấu đỡ (Support KNTT Hình 8.13) đỡ vành nhô ở lớp 12..16
  const supGrp = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4, sp = new THREE.Mesh(new THREE.CylinderGeometry(0.0026, 0.0026, 11 * L_STEP, 8), MAT.plastic('#fde047'));
    sp.position.set(Math.cos(a) * 0.034, 5.5 * L_STEP, Math.sin(a) * 0.034); supGrp.add(sp);
  }
  tagCut(supGrp, 'dau_dun_fdm', null, true); tagCut(bedPlate, 'dau_dun_fdm', 'prog');
  fdmBed.add(bedPlate, fdmPart.grp, supGrp);

  // === 3B: IN 3D QUANG HOÁ BỂ NHỰA LỎNG SLA (Cánh Diều Hình 10.1 · KNTT Hình 9.3a) ===
  const gSla = new THREE.Group(); group.add(gSla);
  const slaCab = makeCutHousing(0.38, 0.32, 0.30, 0.007, MAT.shell('#f8fafc'), {top: true, bottom: true});
  slaCab.position.set(0, 0.186, 0); gSla.add(slaCab);
  const RESIN_Y = 0.166;
  const vatWall = makeCutHousing(0.22, 0.092, 0.18, 0.005, MAT.anod('#334155'), {top: false, bottom: true});
  vatWall.position.set(-0.02, 0.132, 0); tagCut(vatWall, 'be_nhua_sla'); gSla.add(vatWall);
  const resinPool = new THREE.Mesh(rbox(0.206, 0.076, 0.166, 0.003), new THREE.MeshPhysicalMaterial({color: '#38bdf8', roughness: 0.08, transparent: true, opacity: 0.46}));
  resinPool.position.set(-0.02, RESIN_Y - 0.038, 0); tagCut(resinPool, 'be_nhua_sla', null, true); gSla.add(resinPool);
  const wiper4 = new THREE.Mesh(rbox(0.010, 0.018, 0.162, 0.002), MAT.plastic('#0f172a'));
  wiper4.position.set(-0.11, RESIN_Y + 0.008, 0); tagCut(wiper4, 'be_nhua_sla'); gSla.add(wiper4);
  const slaPanel11 = new THREE.Mesh(rbox(0.058, 0.042, 0.012, 0.002), MAT.anod('#1e293b'));
  slaPanel11.position.set(0.13, 0.068, 0.152); gSla.add(slaPanel11);
  const slaScr = makeHelix(0.0055, 0.0018, 13, 0.22, MAT.steel());
  slaScr.position.set(0.12, 0.076, 0); tagCut(slaScr, 'be_nhua_sla', null, true); gSla.add(slaScr);

  const slaPlat = new THREE.Group(); slaPlat.position.set(-0.02, RESIN_Y, 0); gSla.add(slaPlat);
  const sArm = new THREE.Mesh(rbox(0.16, 0.010, 0.026, 0.002), MAT.steel()); sArm.position.set(0.07, -0.005, 0);
  const sPlate = new THREE.Mesh(rbox(0.12, 0.008, 0.12, 0.002), MAT.alu()); sPlate.position.y = -0.004;
  const slaPart = makeLayeredPart('#0284c7', 'be_nhua_sla');
  slaPlat.add(sArm, sPlate, slaPart.grp); tagCut(sPlate, 'be_nhua_sla', 'prog');

  const uvHead = new THREE.Mesh(rbox(0.068, 0.036, 0.056, 0.004), MAT.dark());
  uvHead.position.set(-0.02, 0.312, 0); tagCut(uvHead, 'laser_uv_sla', null, true); gSla.add(uvHead);
  const uvBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 1, 10), new THREE.MeshStandardMaterial({color: '#a855f7', emissive: '#9333ea', emissiveIntensity: 1.4}));
  uvBeam.userData.isLink = true;
  const uvSpot = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 12, 10), new THREE.MeshStandardMaterial({color: '#f0abfc', emissive: '#e879f9', emissiveIntensity: 1.8}));
  tagCut(uvBeam, 'laser_uv_sla', null, true); gSla.add(uvBeam, uvSpot);

  // === 3C: IN 3D THIÊU KẾT BỘT BẰNG TIA LASER SLS (Cánh Diều Hình 10.5 · KNTT Hình 9.8b) ===
  const gSls = new THREE.Group(); group.add(gSls);
  const slsCab = makeCutHousing(0.46, 0.30, 0.30, 0.007, MAT.anod('#475569'), {top: true, bottom: true});
  slsCab.position.set(0, 0.194, 0); gSls.add(slsCab);
  for (const [fx, fz] of [[-0.19, -0.11], [0.19, -0.11], [-0.19, 0.11], [0.19, 0.11]]) {
    const ft = new THREE.Mesh(rbox(0.028, 0.018, 0.028, 0.003), MAT.dark()); ft.position.set(fx, 0.035, fz); gSls.add(ft);
  }
  const slsPanel11 = new THREE.Mesh(rbox(0.056, 0.064, 0.014, 0.003), MAT.anod('#1e293b')); slsPanel11.position.set(0.19, 0.18, 0.152);
  const slsScr11 = new THREE.Mesh(rbox(0.040, 0.028, 0.004, 0.001), MAT.plastic('#38bdf8')); slsScr11.position.set(0.19, 0.192, 0.160);
  const slsLens9 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.014, 16), MAT.gold()); slsLens9.position.set(0.085, 0.292, 0);
  gSls.add(slsPanel11, slsScr11, slsLens9);
  const BED_Y = 0.174;
  const divider = new THREE.Mesh(rbox(0.012, 0.116, 0.22, 0.002), MAT.dark());
  divider.position.set(-0.02, 0.116, 0); gSls.add(divider);

  // Buồng cấp bột bên trái (Vít me 2 & Giá đỡ 3 ĐI LÊN) + Buồng in chi tiết bên phải (Vít me 13 & Giá đỡ 12 ĐI XUỐNG)
  const feedPist3 = new THREE.Group(); feedPist3.position.set(-0.115, 0.10, 0); gSls.add(feedPist3);
  const fPl = new THREE.Mesh(rbox(0.15, 0.012, 0.20, 0.002), MAT.steel());
  const fScr2 = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.070, 12), MAT.dark()); fScr2.position.y = -0.041;
  feedPist3.add(fPl, fScr2); tagCut(feedPist3, 'buong_bot_sls', 'prog', true);
  const feedPowder = new THREE.Mesh(rbox(0.15, 1, 0.20, 0.002), MAT.plastic('#fde68a'));
  tagCut(feedPowder, 'buong_bot_sls'); gSls.add(feedPowder);

  const buildPist12 = new THREE.Group(); buildPist12.position.set(0.085, 0.15, 0); gSls.add(buildPist12);
  const bPl = new THREE.Mesh(rbox(0.17, 0.012, 0.20, 0.002), MAT.steel());
  const bScr13 = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.070, 12), MAT.dark()); bScr13.position.y = -0.041;
  const slsPart = makeLayeredPart('#b45309', 'laser_thieu_ket'); slsPart.grp.position.y = 0.006;
  buildPist12.add(bPl, bScr13, slsPart.grp); tagCut(buildPist12, 'buong_bot_sls', 'prog', true);
  const buildPowder = new THREE.Mesh(rbox(0.17, 1, 0.20, 0.002), new THREE.MeshPhysicalMaterial({color: '#fef08a', roughness: 0.85, transparent: true, opacity: 0.42}));
  tagCut(buildPowder, 'buong_bot_sls'); gSls.add(buildPowder);

  // Trục rải bột (6) + Đầu phát Laser công suất cao (9) + Tia laser (10)
  const roller6 = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.21, 18), MAT.steel());
  roller6.rotation.x = Math.PI / 2; roller6.position.set(-0.18, BED_Y + 0.011, 0);
  tagCut(roller6, 'buong_bot_sls', null, true); gSls.add(roller6);
  const slsLaser9 = new THREE.Mesh(rbox(0.072, 0.036, 0.058, 0.004), MAT.dark());
  slsLaser9.position.set(0.085, 0.312, 0); tagCut(slsLaser9, 'laser_thieu_ket', null, true); gSls.add(slsLaser9);
  const slsBeam10 = new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0024, 1, 10), new THREE.MeshStandardMaterial({color: '#f97316', emissive: '#ea580c', emissiveIntensity: 1.5}));
  slsBeam10.userData.isLink = true;
  const slsSpark = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 10), new THREE.MeshStandardMaterial({color: '#fef08a', emissive: '#f97316', emissiveIntensity: 2.0}));
  tagCut(slsBeam10, 'laser_thieu_ket', null, true); gSls.add(slsBeam10, slsSpark);

  const vSrc = new THREE.Vector3(), vDst = new THREE.Vector3(), vD = new THREE.Vector3();
  const aimBeam = (beam, spot, sx, sy, sz, dx, dy, dz, on = true) => {
    beam.visible = on; spot.visible = on; if (!on) return;
    vSrc.set(sx, sy, sz); vDst.set(dx, dy, dz); vD.subVectors(vDst, vSrc);
    beam.scale.y = vD.length(); beam.position.copy(vSrc).addScaledVector(vD, 0.5);
    beam.quaternion.setFromUnitVectors(UP, vD.normalize()); spot.position.copy(vDst);
  };

  function update(S, T = 0) {
    const st = computePrint3dState(S);
    gFdm.visible = st.mode === 'fdm'; gSla.visible = st.mode === 'sla'; gSls.visible = st.mode === 'sls';
    if (st.mode === 'fdm') {
      spool.rotation.z = -T * 1.4;
      hotHead.position.set(st.headX, NOZ_Y, st.headZ);
      fdmBed.position.y = NOZ_Y - st.curLayer * L_STEP;
      fdmPart.layers.forEach((m, i) => { m.visible = i < st.curLayer; });
      supGrp.visible = st.curLayer >= 3;
    } else if (st.mode === 'sla') {
      slaPlat.position.y = RESIN_Y - st.curLayer * L_STEP;
      slaPart.layers.forEach((m, i) => { m.visible = i < st.curLayer; });
      aimBeam(uvBeam, uvSpot, -0.02, 0.294, 0, -0.02 + st.headX, RESIN_Y, st.headZ, true);
    } else {
      const hPart = st.curLayer * L_STEP;
      feedPist3.position.y = 0.088 + hPart * 0.85;
      const fPowH = Math.max(0.012, BED_Y - (feedPist3.position.y + 0.006));
      feedPowder.scale.y = fPowH; feedPowder.position.set(-0.115, BED_Y - fPowH * 0.5, 0);
      buildPist12.position.y = BED_Y - hPart - 0.006;
      const bPowH = Math.max(0.012, hPart);
      buildPowder.scale.y = bPowH; buildPowder.position.set(0.085, BED_Y - bPowH * 0.5, 0);
      slsPart.layers.forEach((m, i) => { m.visible = i < st.curLayer; });
      roller6.position.x = st.recoating ? -0.18 + st.recoaterU * 0.34 : -0.19;
      aimBeam(slsBeam10, slsSpark, 0.085, 0.294, 0, 0.085 + st.headX * 0.85, BED_Y, st.headZ * 0.85, !st.recoating);
    }
  }
  return {group, update, parts: {gFdm, gSla, gSls, hotHead, nozTip, fdmBed, fdmPart, slaPlat, uvSpot, feedPist3, buildPist12, slsSpark}};
}
