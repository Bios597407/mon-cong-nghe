// Nâng cấp CAD Cắt dọc viền đỏ kỹ thuật (#b91c1c) & chi tiết nội thất giữ đặc khi Nhìn xuyên (X-ray) cho 5 trạm Chặng 1.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongY} from '../kit/shapes.js';
import {tagCut, markKeepXray, makeCutHousing, makeCutCylChamber, makeGear, makeFlange, makeHelix, makeCutStrips} from '../kit/cad_cut.js';

const cylY = (r, h, f = 0.001) => alongY(roundCyl(r, -h / 2, h / 2, f, f, 20));

/** Bổ sung vỏ cắt dọc viền đỏ & cơ cấu dẫn động trong cho 5 trạm (LUÔN nối vào cuối children để giữ nguyên index test!). */
export function attachMatCutaways(rigRoot) {
  const [stTensile, stForge, stCast, stCorrode, stSmart] = rigRoot.children;
  const steel = MAT.steel(), gold = MAT.gold(), cutRed = MAT.plastic('#b91c1c');

  // 1. Trạm Kéo: giữ nguyên children[0..9] (neckB=6, neckT=7). Bổ sung hộp truyền động cắt dọc đỉnh máy & vít-me đôi!
  for (let i = 3; i <= 9; i++) {
    stTensile.children[i].traverse((x) => { if (x.isMesh && i <= 5) x.material = x.material.clone(); });
    markKeepXray(stTensile.children[i]);
  }
  const driveGrp = new THREE.Group(), cSteel = MAT.steel();
  const topBox = makeCutHousing(0.118, 0.044, 0.062, 0.004, MAT.anod('#475569')); topBox.position.set(0, 0.398, 0);
  const gearL = makeGear(0.017, 0.010, 14, cSteel, 0.004); gearL.position.set(-0.022, 0.396, 0.004);
  const gearR = makeGear(0.017, 0.010, 14, gold, 0.004); gearR.position.set(0.022, 0.396, 0.004);
  const screwL = new THREE.Mesh(cylY(0.0055, 0.302), cSteel); screwL.position.set(-0.066, 0.212, 0);
  const screwR = new THREE.Mesh(cylY(0.0055, 0.302), cSteel); screwR.position.set(0.066, 0.212, 0);
  const hydWin = makeCutStrips([[0, 0.042, 0.0795, 0.140, 0.003, 0.002], [-0.070, 0.042, 0.0795, 0.003, 0.016, 0.002], [0.070, 0.042, 0.0795, 0.003, 0.016, 0.002]]);
  const hydCore = new THREE.Mesh(rbox(0.132, 0.012, 0.012, 0.002), gold); hydCore.position.set(0, 0.042, 0.072);
  driveGrp.add(topBox, gearL, gearR, screwL, screwR, hydWin, hydCore);
  tagCut(driveGrp, 'loadcell', null, true);
  stTensile.add(driveGrp);

  // 2. Trạm Búa rèn: xi-lanh khí-thủy lực cắt dọc 252° trên đầu búa + piston lõi thép + mặt bích bu-lông
  markKeepXray(stForge.children[0]); markKeepXray(stForge.children[1]); // shards, anvil
  markKeepXray(stForge.children[4]); markKeepXray(stForge.children[5]); // ramGrp, billet
  const forgeCyl = new THREE.Group();
  const fShell = makeCutCylChamber(0.032, 0.024, 0.086, MAT.anod('#475569')); fShell.position.set(0, 0.370, -0.018);
  const fFlange = makeFlange(0.036, 0.006, 6, steel); fFlange.position.set(0, 0.415, -0.018);
  const fPiston = new THREE.Mesh(cylY(0.022, 0.018, 0.002), gold); fPiston.position.set(0, 0.370, -0.018);
  forgeCyl.add(fShell, fFlange, fPiston);
  tagCut(forgeCyl, 'bua_ren'); markKeepXray(fPiston); markKeepXray(fFlange);
  stForge.add(forgeCyl);

  // 3. Trạm Đúc: thêm viền mặt cắt đỏ chuẩn bản vẽ quanh miệng cắt lòng khuôn cát + phễu cốc rót
  for (let i = 1; i <= 4; i++) markKeepXray(stCast.children[i]);
  const castTrim = makeCutStrips([
    [-0.093, 0.102, 0.019, 0.034, 0.104, 0.0018], [0.093, 0.102, 0.019, 0.034, 0.104, 0.0018],
    [0.005, 0.138, 0.019, 0.066, 0.032, 0.0018], [0, 0.044, 0.0385, 0.218, 0.010, 0.0018],
  ]);
  const funnel = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.020, 16, 1, true), cutRed);
  funnel.rotation.x = Math.PI; funnel.position.set(-0.052, 0.158, -0.002); funnel.userData.keepXray = true;
  castTrim.add(funnel); tagCut(castTrim, 'khuon_cat', null, true);
  stCast.add(castTrim);

  // 4. Trạm Ăn mòn: viền cắt đỏ mặt trước buồng muối + mặt bích vòi phun + lõi gia nhiệt muối
  markKeepXray(stCorrode.children[11]); markKeepXray(stCorrode.children[12]); // vRackL, vRackR
  markKeepXray(stCorrode.children[14]); markKeepXray(stCorrode.children[15]); // nozzle, testPlate
  const corrCut = makeCutStrips([
    [-0.104, 0.154, 0.075, 0.004, 0.194, 0.002], [0.104, 0.154, 0.075, 0.004, 0.194, 0.002],
    [0, 0.251, 0.075, 0.210, 0.004, 0.002], [0, 0.056, 0.075, 0.210, 0.004, 0.002],
  ]);
  const nFlange = makeFlange(0.022, 0.005, 4, steel); nFlange.position.set(0, 0.253, 0);
  corrCut.add(nFlange); tagCut(corrCut, 'voi_muoi', null, true);
  stCorrode.add(corrCut);

  // 5. Trạm Thông minh: giữ nguyên children[7] (flame)! Gắn cuộn gia nhiệt xoắn & thanh cảm biến nhiệt vào cuối!
  markKeepXray(stSmart.children[0]); markKeepXray(stSmart.children[6]); markKeepXray(stSmart.children[7]);
  const heatGrp = new THREE.Group(), heaterMat = MAT.plastic('#ea580c');
  const coil = makeHelix(0.028, 0.0022, 3.2, 0.012, heaterMat); coil.position.set(0.012, 0.084, 0);
  const probe = new THREE.Mesh(cylY(0.0025, 0.068), steel); probe.position.set(-0.022, 0.148, 0);
  const probeTip = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 8), gold); probeTip.position.set(-0.022, 0.114, 0);
  const rimGeo = new THREE.TorusGeometry(0.048, 0.0018, 6, 24, Math.PI * 1.4);
  rimGeo.rotateZ(Math.PI * 0.3); rimGeo.rotateX(Math.PI / 2);
  const rimCut = new THREE.Mesh(rimGeo, cutRed); rimCut.position.set(0.012, 0.195, 0);
  heatGrp.add(coil, probe, probeTip, rimCut);
  tagCut(heatGrp, 'den_kho', null, true);
  stSmart.add(heatGrp);

  return {
    sync(S) {
      gearL.rotation.z = S.prog * Math.PI * 4;
      gearR.rotation.z = -S.prog * Math.PI * 4;
      fPiston.position.y = 0.345 + (1 - Math.abs(Math.sin(S.prog * Math.PI * 6))) * 0.045;
      heatGrp.visible = stSmart.children[8]?.visible ?? true;
    },
  };
}
