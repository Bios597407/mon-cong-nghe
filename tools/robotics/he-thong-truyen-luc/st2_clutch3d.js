// Trạm 2: Ly hợp Ma sát Khô 1 Đĩa Ô tô con — Dựng chuẩn 100% theo Hình 22.3 SGK Kết nối tri thức (tr.116) kết hợp Hình 24.2 Cánh Diều & 33.3 Sách Cũ:
// Bố cục Trái -> Giữa -> Phải chuẩn H22.3: Bàn đạp cong chữ S (trái) -> Xi-lanh chính cắt dọc (có Bình dầu trên lưng & Lò xo trong lòng) -> Ống dầu chữ L ->
// Xi-lanh con cắt dọc (dưới phải, có Piston & Lò xo trong lòng) -> Càng mở liền khối (bản lề giữa) -> (6) Vòng bi tì -> Cánh đòn mở côn & (4) Lò xo ép xoắn thẳng (0 chắn trục!) -> (3) Đĩa ép cắt bổ lộ tiết diện dày -> (2) Đĩa ma sát then hoa -> (1) Bánh đà.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeHelix, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeClutchState} from './kinematics_sim.js';
import {Y0, cylX, makeGearX, makePipe, makeFlowStream} from './cad_drv.js';
import {dungLiHop, nuaVoCat, viTriLiHop, LH} from './li_hop_loi.js';

export function buildClutchStation() {
  const g = new THREE.Group(), yc = Y0 + 0.142;
  const matCutRed = new THREE.MeshStandardMaterial({color: '#dc2626', roughness: 0.35, metalness: 0.10, side: THREE.DoubleSide});
  const matOil = new THREE.MeshStandardMaterial({color: '#eab308', roughness: 0.25, metalness: 0.05});

  // Bệ thử + Gối trục khuỷu + Giá treo Bàn đạp & Vách Xi-lanh chính (TRÁI) + Ngàm Càng mở & Gối Hộp số (PHẢI) — ĐÚNG 100% HÌNH 22.3 SGK!
  const bed = new THREE.Mesh(rbox(0.78, 0.014, 0.26, 0.004), MAT.dark()); bed.position.set(0, Y0 + 0.007, 0);
  const engLegF = new THREE.Mesh(rbox(0.028, yc - Y0, 0.016, 0.003), MAT.anod('#334155')); engLegF.position.set(-0.128, Y0 + (yc - Y0) * 0.5, 0.028);
  const engLegB = engLegF.clone(); engLegB.position.z = -0.028;
  const engBridge = new THREE.Mesh(rbox(0.032, 0.044, 0.072, 0.003), MAT.anod('#334155')); engBridge.position.set(-0.128, yc - 0.012, 0);
  const gbStand = new THREE.Mesh(rbox(0.032, yc - Y0 + 0.012, 0.078, 0.003), MAT.anod('#334155')); gbStand.position.set(0.185, Y0 + (yc - Y0 + 0.012) * 0.5, 0);
  // Hai má đỡ gối càng mở, chừa khe giữa cho càng xoay
  const forkWall = new THREE.Mesh(rbox(0.024, 0.080, 0.008, 0.002), MAT.anod('#475569')); forkWall.position.set(LH.xCang, Y0 + 0.053, 0.0205);
  const forkWallB = forkWall.clone(); forkWallB.position.z = -0.0205;
  const slaveBase = new THREE.Mesh(rbox(0.074, 0.018, 0.042, 0.003), MAT.anod('#475569')); slaveBase.position.set(-0.020, Y0 + 0.022, 0);
  const pedPillar = new THREE.Mesh(rbox(0.018, 0.195, 0.056, 0.003), MAT.anod('#334155')); pedPillar.position.set(-0.246, Y0 + 0.110, 0);
  const pedTopArm = new THREE.Mesh(rbox(0.054, 0.014, 0.048, 0.003), MAT.anod('#334155')); pedTopArm.position.set(-0.266, Y0 + 0.204, 0);
  g.add(bed, engLegF, engLegB, engBridge, gbStand, forkWall, forkWallB, slaveBase, pedPillar, pedTopArm);

  // 1. BÊN TRÁI: Bàn đạp cong chữ S + Xi-lanh chính CẮT DỌC (có Piston + Lò xo hồi vị TRONG LÒNG + Bình chứa dầu trên đỉnh chuẩn Hình 22.3!)
  const yMaster = Y0 + 0.148;
  const pedalGrp = new THREE.Group(); pedalGrp.position.set(-0.278, Y0 + 0.196, 0);
  const pedPin = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.036, 12), MAT.gold()); pedPin.rotation.x = Math.PI / 2;
  const pedCurve = makePipe([[0, 0, 0], [-0.006, -0.048, 0], [-0.034, -0.092, 0], [-0.072, -0.118, 0]], 0.0055, MAT.anod('#64748b'), 20).mesh;
  const pedPad = new THREE.Mesh(rbox(0.010, 0.038, 0.044, 0.003), MAT.anod('#475569')); pedPad.position.set(-0.077, -0.120, 0); pedPad.rotation.z = -0.52;
  pedalGrp.add(pedPin, pedCurve, pedPad); markKeepXray(pedalGrp); tagCut(pedalGrp, 'clutch_pedal_6', 'clutch', true);

  const masterCut = nuaVoCat([[-0.238, 0.006], [-0.238, 0.019], [-0.162, 0.019], [-0.162, 0], [-0.168, 0], [-0.168, 0.0135], [-0.238, 0.0135]], 20, MAT.anod('#475569'), matCutRed);
  masterCut.position.set(0, yMaster, 0);
  const masterRod = cylX(0.0042, 0.0042, 0.062, 12, MAT.steel()); masterRod.position.set(-0.252, yMaster, 0);
  const masterPist = cylX(0.0130, 0.0130, 0.012, 18, MAT.steel()); masterPist.position.set(-0.222, yMaster, 0);
  const masterOil = cylX(0.0128, 0.0128, 0.046, 16, matOil); masterOil.position.set(-0.192, yMaster, 0);
  const masterSpr = makeHelix(0.0085, 0.0016, 4.5, 0.044, MAT.steel()); masterSpr.rotation.z = Math.PI / 2; masterSpr.position.set(-0.169, yMaster, 0);
  const resNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.014, 12), MAT.anod('#64748b')); resNeck.position.set(-0.195, yMaster + 0.023, 0);
  const resCup = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.017, 0.036, 20), MAT.glass('#f8fafc')); resCup.position.set(-0.195, yMaster + 0.046, 0);
  const resFluid = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0148, 0.024, 18), matOil); resFluid.position.set(-0.195, yMaster + 0.042, 0);
  const resCap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 18), MAT.dark()); resCap.position.set(-0.195, yMaster + 0.066, 0);
  tagCut(masterCut, 'clutch_pedal_6', null, true);

  // 2. Ở GIỮA: cụm li hợp (bánh đà, đĩa ma sát, đĩa ép, lò xo ép, đòn mở, vòng bi tì, càng mở) có số đo nối nhau
  const lh = dungLiHop({dai: 0.214}); lh.group.position.y = yc;
  const shOutGear = makeGearX(0.019, 0.015, 14, MAT.gold(), 0.007); shOutGear.position.x = 0.206; lh.truc.add(shOutGear); tagCut(shOutGear, 'clutch_disc_2', null, true);
  // 3. BÊN PHẢI: ổ đỡ đầu hộp số và xi-lanh con cắt dọc đẩy chân càng mở
  const gbBrg = cylX(0.022, 0.022, 0.018, 22, MAT.anod('#475569')); gbBrg.position.set(0.185, yc, 0);
  const ySlave = yc - LH.hCang - LH.dCang, xS = -0.018, v0 = viTriLiHop(0), P0 = -0.030, dCan = v0.duoiCang - (P0 + 0.0055);
  const slaveCut = nuaVoCat([[-0.038, 0], [-0.038, 0.018], [0.032, 0.018], [0.032, 0.006], [0.026, 0.013], [-0.032, 0.013], [-0.032, 0]], 20, MAT.anod('#475569'), matCutRed);
  slaveCut.position.set(xS, ySlave, 0);
  const slaveOil = cylX(0.0125, 0.0125, 0.010, 16, matOil); slaveOil.position.set(0, ySlave, 0);
  const slaveSpr = makeHelix(0.0080, 0.0015, 3.5, 0.010, MAT.steel()); slaveSpr.rotation.z = -Math.PI / 2; slaveSpr.position.set(-0.032 + xS, ySlave, 0);
  const slavePist = cylX(0.0126, 0.0126, 0.011, 18, MAT.steel()); slavePist.position.set(P0, ySlave, 0);
  const slaveRod = cylX(0.0044, 0.0044, dCan, 12, MAT.steel()); slaveRod.position.set(P0 + 0.0055 + dCan / 2, ySlave, 0);
  tagCut(slaveCut, 'clutch_pedal_6', null, true);

  // Đường ống dẫn dầu thủy lực chữ L vuông vắn từ đáy Xi-lanh chính (trái) sang đầu trái Xi-lanh con (dưới phải) chuẩn Hình 22.3 SGK!
  const hydPipe = makePipe([[-0.174, yMaster - 0.014, 0], [-0.174, Y0 + 0.046, 0], [-0.168, Y0 + 0.038, 0], [-0.066, Y0 + 0.038, 0], [-0.055, ySlave, 0]], 0.0042, MAT.anod('#94a3b8'), 28);
  const hydFlow = makeFlowStream(hydPipe.curve, 9, 0.0040, '#f59e0b');

  g.add(pedalGrp, masterCut, masterRod, masterPist, masterOil, masterSpr, resNeck, resCup, resFluid, resCap, lh.group,
    gbBrg, slaveCut, slaveOil, slaveSpr, slavePist, slaveRod, hydPipe.mesh, hydFlow.mesh);
  g.userData = {lh, bearingGrp: lh.vong, pPlateCut: lh.ep, drivenGrp: lh.dia, linL: lh.linL, matFriction: lh.matFriction, pedalGrp, forkGrp: lh.cang, slavePist, masterPist};

  let aIn = 0, aOut = 0; const S_M = (0.0126 * 0.0126) / (0.0130 * 0.0130), TAY = 0.048; // tỉ số tiết diện xi-lanh con / xi-lanh chính; tay đòn bàn đạp
  function update(S, T, dt = 0.016) {
    const cl = computeClutchState(S), sp = S.speed || 0.5, k = cl.pct / 100, kdt = S.auto ? dt : 0;
    aIn += ((S.rpm || 2200) / 155) * sp * kdt; aOut += (cl.outRpm / 155) * sp * kdt;
    const v = lh.dat(cl.pct, aIn, aOut);
    // Dầu không nén được: thể tích xi-lanh chính đẩy ra bằng thể tích xi-lanh con nhận vào
    const dxS = v.duoiCang - v0.duoiCang, dxM = dxS * S_M; pedalGrp.rotation.z = Math.asin(dxM / TAY);
    masterRod.position.x = -0.252 + dxM; masterPist.position.x = -0.222 + dxM;
    const trai = masterPist.position.x + 0.006, lM = -0.168 - trai; masterOil.scale.x = lM / 0.046; masterOil.position.x = trai + lM / 2; masterSpr.scale.y = lM / 0.044;
    slavePist.position.x = P0 + dxS; slaveRod.position.x = P0 + 0.0055 + dCan / 2 + dxS;
    const lS = slavePist.position.x - 0.0055 - (-0.032 + xS); slaveOil.scale.x = lS / 0.010; slaveOil.position.x = -0.032 + xS + lS / 2; slaveSpr.scale.y = lS / 0.010;

    const hot = cl.discTempC > 130 ? Math.min(1, (cl.discTempC - 130) / 140) : 0;
    lh.matFriction.emissiveIntensity = S.wornDisc ? Math.max(0.65, hot * 1.4) : hot * 1.1; lh.matFriction.color.set(S.wornDisc ? '#b91c1c' : '#d97706');
    hydFlow.update((T * 1.35 * sp) % 1, k > 0.08, '#f59e0b', 1);
  }
  return {group: g, update};
}
