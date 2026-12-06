// Trạm 2: Ly hợp Ma sát Khô 1 Đĩa Dẫn động Thủy lực — Chuẩn 100% Hình 22.3 KNTT, Hình 24.2 Cánh Diều & Hình 33.3 Sách Cũ:
// Vỏ ly hợp hình chậu cắt bổ 180° bắt bu-lông chặt vào Bánh đà (1) · Đĩa ma sát (2) 6 lò xo giảm chấn lắp then hoa · Đĩa ép gang (3) + 6 Lò xo ép (4) + 3 Đòn mở bản lề (12) ·
// Càng mở (10) ĐÚC LIỀN NGUYÊN KHỐI đòn bẩy loại 1 (chốt giữa) · Xi-lanh chính (có bình dầu) & Xi-lanh con CẮT DỌC LỘ PISTON + DẦU VÀNG · Bàn đạp cong chữ S + Lò xo hồi vị.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, merge} from '../kit/shapes.js';
import {makeHelix, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeClutchState} from './kinematics_sim.js';
import {Y0, latY, cylX, flangeX, makeGearX, makePipe, makeFlowStream} from './cad_drv.js';

function makeHalfCutShellX(profXR, seg, matOuter, matCut) {
  const grp = new THREE.Group(), n = profXR.length, pos = [], phi0 = -Math.PI, phi1 = 0;
  const pt = (x, r, a) => [x, r * Math.cos(a), r * Math.sin(a)];
  for (let s = 0; s < seg; s++) {
    const a0 = phi0 + ((phi1 - phi0) * s) / seg, a1 = phi0 + ((phi1 - phi0) * (s + 1)) / seg;
    for (let i = 0; i < n; i++) {
      const [x0, r0] = profXR[i], [x1, r1] = profXR[(i + 1) % n];
      const p00 = pt(x0, r0, a0), p10 = pt(x1, r1, a0), p11 = pt(x1, r1, a1), p01 = pt(x0, r0, a1);
      pos.push(...p00, ...p10, ...p11, ...p00, ...p11, ...p01);
    }
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sGeo.computeVertexNormals();
  const shell = new THREE.Mesh(sGeo, matOuter); shell.castShadow = true; shell.receiveShadow = true;
  const tris = THREE.ShapeUtils.triangulateShape(profXR.map(([x, r]) => new THREE.Vector2(x, r)), []);
  for (const ang of [phi0, phi1]) {
    const cPos = [];
    for (const [a, b, c] of tris) cPos.push(...pt(profXR[a][0], profXR[a][1], ang), ...pt(profXR[b][0], profXR[b][1], ang), ...pt(profXR[c][0], profXR[c][1], ang));
    const cGeo = new THREE.BufferGeometry();
    cGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3)); cGeo.computeVertexNormals();
    const cap = new THREE.Mesh(cGeo, matCut); cap.position.z = 0.0004; grp.add(cap);
  }
  grp.add(shell); return grp;
}

export function buildClutchStation() {
  const g = new THREE.Group(), yc = Y0 + 0.142;
  const matCutRed = new THREE.MeshStandardMaterial({color: '#dc2626', roughness: 0.35, metalness: 0.10, side: THREE.DoubleSide});
  const matOil = new THREE.MeshStandardMaterial({color: '#f59e0b', roughness: 0.25, metalness: 0.05});

  const bed = new THREE.Mesh(rbox(0.76, 0.016, 0.26, 0.004), MAT.dark()); bed.position.set(0, Y0 + 0.008, 0);
  const engStand = new THREE.Mesh(rbox(0.048, yc - Y0 + 0.014, 0.088, 0.004), MAT.anod('#334155')); engStand.position.set(-0.255, Y0 + (yc - Y0 + 0.014) * 0.5, 0);
  const gbWall = new THREE.Mesh(rbox(0.026, yc - Y0 + 0.024, 0.092, 0.004), MAT.anod('#334155')); gbWall.position.set(0.064, Y0 + (yc - Y0 + 0.024) * 0.5, 0);
  const forkPedestal = new THREE.Mesh(rbox(0.024, 0.082, 0.044, 0.003), MAT.anod('#475569')); forkPedestal.position.set(-0.028, Y0 + 0.052, 0);
  const slaveMount = new THREE.Mesh(rbox(0.068, 0.028, 0.044, 0.003), MAT.anod('#475569')); slaveMount.position.set(-0.106, Y0 + 0.026, 0);
  const fwWall = new THREE.Mesh(rbox(0.018, 0.178, 0.095, 0.004), MAT.anod('#475569')); fwWall.position.set(0.228, Y0 + 0.102, 0);
  const pedTopBkt = new THREE.Mesh(rbox(0.046, 0.014, 0.044, 0.003), MAT.anod('#334155')); pedTopBkt.position.set(0.246, Y0 + 0.186, 0);
  g.add(bed, engStand, gbWall, forkPedestal, slaveMount, fwWall, pedTopBkt);

  // 1. Trục khuỷu + Bánh đà (1) có ổ bi dẫn hướng tâm + Vỏ ly hợp hình chậu (11) bắt bu-lông chặt vào vành Bánh đà!
  const crankTail = cylX(0.015, 0.015, 0.090, 20, MAT.steel()); crankTail.position.set(-0.232, yc, 0);
  const flywheel = makeGearX(0.084, 0.020, 38, MAT.anod('#334155'), 0.012); flywheel.position.set(-0.186, yc, 0); tagCut(flywheel, 'flywheel_1', null, true);
  const fwFriction = cylX(0.072, 0.072, 0.005, 32, MAT.alu()); fwFriction.position.set(-0.174, yc, 0);
  const pilotBrg = cylX(0.013, 0.013, 0.008, 18, MAT.anod('#b45309')); pilotBrg.position.set(-0.175, yc, 0);
  const coverProf = [[-0.174, 0.068], [-0.174, 0.081], [-0.165, 0.081], [-0.165, 0.076], [-0.080, 0.076], [-0.080, 0.032], [-0.087, 0.032], [-0.087, 0.070], [-0.174, 0.070]];
  const clutchCoverCut = makeHalfCutShellX(coverProf, 28, MAT.anod('#475569'), matCutRed); clutchCoverCut.position.set(0, yc, 0); tagCut(clutchCoverCut, 'pressure_plate_3');
  const coverBolts = flangeX(0.078, 0.005, 10, MAT.anod('#64748b')); coverBolts.position.set(-0.170, yc, 0);

  const driveGrp = new THREE.Group(); driveGrp.position.set(0, yc, 0);
  const plateMat = new THREE.MeshStandardMaterial({color: '#94a3b8', roughness: 0.36, metalness: 0.38});
  const pPlate = latY([[0.022, -0.007], [0.067, -0.007], [0.067, 0.007], [0.022, 0.007], [0.022, -0.007]], 32, 0, Math.PI * 2, plateMat);
  pPlate.geometry.rotateZ(-Math.PI / 2); pPlate.position.x = -0.144; tagCut(pPlate, 'pressure_plate_3', null, true);

  const springItems = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25, cy = Math.cos(a) * 0.051, cz = Math.sin(a) * 0.051;
    const sp = makeHelix(0.0082, 0.0020, 4.5, 0.050, MAT.gold()); sp.rotation.z = Math.PI / 2; sp.position.set(-0.087, cy, cz);
    const cup = cylX(0.010, 0.010, 0.007, 14, MAT.anod('#334155')); cup.position.set(-0.135, cy, cz);
    driveGrp.add(sp, cup); springItems.push({sp, cup});
  }
  const leverItems = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a) => {
    const h = new THREE.Group(); h.rotation.x = a;
    const lug = new THREE.Mesh(rbox(0.068, 0.006, 0.008, 0.0015), MAT.steel()); lug.position.set(-0.106, 0.060, 0);
    const fulcrum = new THREE.Mesh(rbox(0.016, 0.012, 0.012, 0.002), MAT.anod('#64748b')); fulcrum.position.set(-0.075, 0.046, 0);
    const piv = new THREE.Group(); piv.position.set(-0.070, 0.046, 0);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.015, 10), MAT.steel()); pin.rotation.x = Math.PI / 2;
    const arm = new THREE.Mesh(rbox(0.007, 0.043, 0.009, 0.0015), MAT.gold()); arm.position.set(0.002, -0.006, 0); arm.rotation.z = 0.14;
    const padTip = new THREE.Mesh(rbox(0.008, 0.009, 0.011, 0.002), MAT.alu()); padTip.position.set(0.006, -0.025, 0);
    piv.add(pin, arm, padTip); h.add(lug, fulcrum, piv); driveGrp.add(h);
    return {lug, piv};
  });
  markKeepXray(driveGrp);

  // 2. Đĩa ma sát (2) lắp moay-ơ then hoa + 6 lò xo giảm chấn + Trục ly hợp (5) chỉ khía then hoa đúng vùng moay-ơ!
  const drivenGrp = new THREE.Group(); drivenGrp.position.set(-0.160, yc, 0);
  const discCore = cylX(0.066, 0.066, 0.0035, 32, MAT.alu());
  const linL = latY([[0.043, -0.002], [0.067, -0.002], [0.067, 0.002], [0.043, 0.002], [0.043, -0.002]], 32, 0, Math.PI * 2, MAT.anod('#92400e'));
  linL.geometry.rotateZ(-Math.PI / 2); linL.position.x = -0.0036;
  const linR = linL.clone(); linR.position.x = 0.0036;
  const hubSpline = cylX(0.020, 0.020, 0.024, 20, MAT.anod('#475569')); hubSpline.position.x = 0.004;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, ds = makeHelix(0.0042, 0.0012, 3.5, 0.013, MAT.gold());
    ds.position.set(0.003, Math.cos(a) * 0.031, Math.sin(a) * 0.031); ds.rotation.x = a; drivenGrp.add(ds);
  }
  drivenGrp.add(discCore, linL, linR, hubSpline); markKeepXray(drivenGrp); tagCut(drivenGrp, 'clutch_disc_2', 'clutch', true);

  const shaftGrp = new THREE.Group(); shaftGrp.position.set(0, yc, 0);
  const shPilot = cylX(0.0075, 0.0075, 0.020, 14, MAT.steel()); shPilot.position.x = -0.170;
  const shSpline = makeGearX(0.0125, 0.056, 12, MAT.steel(), 0.005); shSpline.position.x = -0.136;
  const shSmooth = cylX(0.0105, 0.0105, 0.205, 18, MAT.steel()); shSmooth.position.x = -0.006;
  const shOutGear = makeGearX(0.019, 0.016, 14, MAT.gold(), 0.007); shOutGear.position.x = 0.095;
  shaftGrp.add(shPilot, shSpline, shSmooth, shOutGear); markKeepXray(shaftGrp); tagCut(shaftGrp, 'clutch_disc_2', null, true);

  // 3. Ống dẫn hướng + Ổ bi tì (5) + CÀNG MỞ (10) ĐÚC LIỀN NGUYÊN KHỐI ĐÒN BẨY LOẠI 1 (chốt cố định ở giữa!)
  const guideSleeve = cylX(0.0145, 0.0145, 0.118, 20, MAT.anod('#94a3b8')); guideSleeve.position.set(-0.006, yc, 0);
  const gbBrg = cylX(0.023, 0.023, 0.018, 22, MAT.anod('#64748b')); gbBrg.position.set(0.064, yc, 0);
  const bearingGrp = new THREE.Group(); bearingGrp.position.set(-0.044, yc, 0);
  const brgSleeve = cylX(0.021, 0.021, 0.022, 22, MAT.alu());
  const brgRace = cylX(0.027, 0.027, 0.011, 24, MAT.anod('#0284c7')); brgRace.position.x = -0.006;
  const brgPinZ = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.054, 12), MAT.steel()); brgPinZ.rotation.x = Math.PI / 2; brgPinZ.position.x = 0.003;
  bearingGrp.add(brgSleeve, brgRace, brgPinZ); markKeepXray(bearingGrp); tagCut(bearingGrp, 'release_bearing_5', 'clutch', true);

  const yFulc = yc - 0.054;
  const fulcPin = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.052, 14), MAT.gold()); fulcPin.rotation.x = Math.PI / 2; fulcPin.position.set(-0.028, yFulc, 0);
  const forkGrp = new THREE.Group(); forkGrp.position.set(-0.028, yFulc, 0);
  const fLow = rbox(0.011, 0.050, 0.014, 0.002); fLow.translate(0, -0.023, 0);
  const fBoss = new THREE.CylinderGeometry(0.011, 0.011, 0.022, 16); fBoss.rotateX(Math.PI / 2);
  const fBridge = rbox(0.012, 0.014, 0.060, 0.002); fBridge.translate(-0.004, 0.014, 0);
  const fArmF = rbox(0.012, 0.052, 0.009, 0.002); fArmF.translate(-0.012, 0.038, 0.025);
  const fArmB = rbox(0.012, 0.052, 0.009, 0.002); fArmB.translate(-0.012, 0.038, -0.025);
  const forkMesh = new THREE.Mesh(merge([fLow, fBoss, fBridge, fArmF, fArmB]), MAT.alu());
  forkMesh.castShadow = true; forkMesh.receiveShadow = true;
  forkGrp.add(forkMesh); markKeepXray(forkGrp); tagCut(forkGrp, 'release_bearing_5', 'clutch', true);

  // 4. Xi-lanh con & Xi-lanh chính (+ Bình dầu) CẮT DỌC 180° LỘ PISTON & BUỒNG DẦU VÀNG + Bàn đạp cong chữ S (Hình 22.3 KNTT)
  const ySlave = yFulc - 0.042, yMaster = Y0 + 0.118;
  const slaveCut = makeHalfCutShellX([[-0.142, 0], [-0.142, 0.017], [-0.072, 0.017], [-0.072, 0.012], [-0.135, 0.012], [-0.135, 0]], 20, MAT.anod('#0369a1'), matCutRed);
  slaveCut.position.set(0, ySlave, 0);
  const slaveOil = cylX(0.0115, 0.0115, 0.024, 16, matOil); slaveOil.position.set(-0.122, ySlave, 0);
  const slavePist = cylX(0.0116, 0.0116, 0.012, 16, MAT.steel()); slavePist.position.set(-0.102, ySlave, 0);
  const slaveRod = cylX(0.0045, 0.0045, 0.068, 12, MAT.steel()); slaveRod.position.set(-0.064, ySlave, 0);

  const masterCut = makeHalfCutShellX([[0.145, 0], [0.145, 0.018], [0.220, 0.018], [0.220, 0.0125], [0.152, 0.0125], [0.152, 0]], 20, MAT.anod('#0369a1'), matCutRed);
  masterCut.position.set(0, yMaster, 0);
  const masterOil = cylX(0.0120, 0.0120, 0.036, 16, matOil); masterOil.position.set(0.172, yMaster, 0);
  const masterPist = cylX(0.0122, 0.0122, 0.012, 16, MAT.steel()); masterPist.position.set(0.198, yMaster, 0);
  const masterRod = cylX(0.0045, 0.0045, 0.064, 12, MAT.steel()); masterRod.position.set(0.236, yMaster, 0);
  const resNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.014, 12), MAT.anod('#0369a1')); resNeck.position.set(0.182, yMaster + 0.022, 0);
  const resCup = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.032, 18), MAT.glass('#e2e8f0')); resCup.position.set(0.182, yMaster + 0.042, 0);
  const resFluid = new THREE.Mesh(new THREE.CylinderGeometry(0.0135, 0.012, 0.020, 16), matOil); resFluid.position.set(0.182, yMaster + 0.038, 0);
  const resCap = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.006, 18), MAT.dark()); resCap.position.set(0.182, yMaster + 0.060, 0);

  const pedalGrp = new THREE.Group(); pedalGrp.position.set(0.258, Y0 + 0.182, 0);
  const pedPin = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.036, 12), MAT.gold()); pedPin.rotation.x = Math.PI / 2;
  const pedCurve = makePipe([[0, 0, 0], [0.008, -0.055, 0], [0.028, -0.105, 0], [0.052, -0.132, 0]], 0.0052, MAT.steel(), 18).mesh;
  const pedPad = new THREE.Mesh(rbox(0.010, 0.036, 0.044, 0.003), MAT.plastic('#dc2626')); pedPad.position.set(0.056, -0.134, 0); pedPad.rotation.z = 0.42;
  pedalGrp.add(pedPin, pedCurve, pedPad); markKeepXray(pedalGrp); tagCut(pedalGrp, 'clutch_pedal_6', 'clutch', true);
  const retSpr = makeHelix(0.0060, 0.0015, 5.5, 0.042, MAT.gold()); retSpr.rotation.z = -Math.PI / 2; retSpr.position.set(0.236, Y0 + 0.086, 0);
  tagCut(masterCut, 'clutch_pedal_6', null, true); tagCut(slaveCut, 'clutch_pedal_6', null, true);

  const hydPipe = makePipe([[0.145, yMaster, 0], [0.118, Y0 + 0.032, 0.056], [-0.035, Y0 + 0.028, 0.056], [-0.142, ySlave, 0]], 0.0042, MAT.gold(), 24);
  const hydFlow = makeFlowStream(hydPipe.curve, 10, 0.0042, '#38bdf8');
  g.add(crankTail, flywheel, fwFriction, pilotBrg, clutchCoverCut, coverBolts, driveGrp, drivenGrp, shaftGrp, guideSleeve, gbBrg,
    bearingGrp, fulcPin, forkGrp, slaveCut, slaveOil, slavePist, slaveRod, masterCut, masterOil, masterPist, masterRod,
    resNeck, resCup, resFluid, resCap, pedalGrp, retSpr, hydPipe.mesh, hydFlow.mesh);

  let aIn = 0, aOut = 0;
  function update(S, T, dt = 0.016) {
    const cl = computeClutchState(S), sp = S.speed || 0.5, k = cl.pct / 100, kdt = S.auto ? dt : 0;
    aIn += ((S.rpm || 2200) / 155) * sp * kdt; aOut += (cl.outRpm / 155) * sp * kdt;
    crankTail.rotation.x = aIn; flywheel.rotation.x = aIn; fwFriction.rotation.x = aIn; coverBolts.rotation.x = aIn; driveGrp.rotation.x = aIn;
    drivenGrp.rotation.x = aOut; shaftGrp.rotation.x = aOut;

    const gapShift = cl.gapMm * 0.0048, sprLen = Math.max(0.024, 0.050 - gapShift);
    pPlate.position.x = -0.144 + gapShift; drivenGrp.position.x = -0.160 + gapShift * 0.42;
    springItems.forEach(({sp: s, cup}) => { s.scale.y = sprLen / 0.050; cup.position.x = -0.135 + gapShift; });
    leverItems.forEach(({lug, piv}) => { lug.position.x = -0.106 + gapShift; piv.rotation.z = k * 0.26; });

    const fAng = k * 0.30, dxSlave = Math.sin(fAng) * 0.042, dxMaster = k * 0.018;
    forkGrp.rotation.z = fAng; bearingGrp.position.x = -0.044 - Math.sin(fAng) * 0.054;
    slavePist.position.x = -0.106 + dxSlave; slaveRod.position.x = -0.066 + dxSlave;
    slaveOil.scale.x = 1 + k * 0.55; slaveOil.position.x = -0.134 + 0.012 * (1 + k * 0.55);
    pedalGrp.rotation.z = -k * 0.24; masterRod.position.x = 0.236 - dxMaster; masterPist.position.x = 0.198 - dxMaster;
    masterOil.scale.x = Math.max(0.45, 1 - k * 0.48); masterOil.position.x = 0.153 + 0.018 * Math.max(0.45, 1 - k * 0.48);
    retSpr.scale.x = Math.max(0.55, 1 - k * 0.32);

    const hot = S.wornDisc && cl.discTempC > 165 ? Math.min(1, (cl.discTempC - 165) / 110) : 0;
    plateMat.emissive.setRGB(hot * 0.45, hot * 0.12, 0);
    hydFlow.update((T * 1.35 * sp) % 1, k > 0.08, '#38bdf8', 1);
  }
  return {group: g, update};
}
