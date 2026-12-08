// Trạm 2: Ly hợp Ma sát Khô 1 Đĩa Ô tô con — Dựng chuẩn 100% theo Hình 22.3 SGK Kết nối tri thức (tr.116) kết hợp Hình 24.2 Cánh Diều & 33.3 Sách Cũ:
// Bố cục Trái -> Giữa -> Phải chuẩn H22.3: Bàn đạp cong chữ S (trái) -> Xi-lanh chính cắt dọc (có Bình dầu trên lưng & Lò xo trong lòng) -> Ống dầu chữ L ->
// Xi-lanh con cắt dọc (dưới phải, có Piston & Lò xo trong lòng) -> Càng mở liền khối (bản lề giữa) -> (6) Vòng bi tì -> Cánh đòn mở côn & (4) Lò xo ép xoắn thẳng (0 chắn trục!) -> (3) Đĩa ép cắt bổ lộ tiết diện dày -> (2) Đĩa ma sát then hoa -> (1) Bánh đà.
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
  const matCutPlate = new THREE.MeshStandardMaterial({color: '#93c5fd', roughness: 0.32, metalness: 0.25, side: THREE.DoubleSide});
  const matOil = new THREE.MeshStandardMaterial({color: '#eab308', roughness: 0.25, metalness: 0.05});

  // Bệ thử + Gối trục khuỷu + Giá treo Bàn đạp & Vách Xi-lanh chính (TRÁI) + Ngàm Càng mở & Gối Hộp số (PHẢI) — ĐÚNG 100% HÌNH 22.3 SGK!
  const bed = new THREE.Mesh(rbox(0.78, 0.014, 0.26, 0.004), MAT.dark()); bed.position.set(0, Y0 + 0.007, 0);
  const engLegF = new THREE.Mesh(rbox(0.028, yc - Y0, 0.016, 0.003), MAT.anod('#334155')); engLegF.position.set(-0.128, Y0 + (yc - Y0) * 0.5, 0.028);
  const engLegB = engLegF.clone(); engLegB.position.z = -0.028;
  const engBridge = new THREE.Mesh(rbox(0.032, 0.044, 0.072, 0.003), MAT.anod('#334155')); engBridge.position.set(-0.128, yc - 0.012, 0);
  const gbStand = new THREE.Mesh(rbox(0.032, yc - Y0 + 0.012, 0.078, 0.003), MAT.anod('#334155')); gbStand.position.set(0.185, Y0 + (yc - Y0 + 0.012) * 0.5, 0);
  const forkWall = new THREE.Mesh(rbox(0.022, 0.088, 0.046, 0.003), MAT.anod('#475569')); forkWall.position.set(0.086, Y0 + 0.068, 0);
  const clevF = new THREE.Mesh(rbox(0.028, 0.016, 0.008, 0.002), MAT.anod('#475569')); clevF.position.set(0.074, yc - 0.054, 0.018);
  const clevB = clevF.clone(); clevB.position.z = -0.018;
  const slaveBase = new THREE.Mesh(rbox(0.074, 0.018, 0.042, 0.003), MAT.anod('#475569')); slaveBase.position.set(-0.002, Y0 + 0.022, 0);
  const pedPillar = new THREE.Mesh(rbox(0.018, 0.195, 0.056, 0.003), MAT.anod('#334155')); pedPillar.position.set(-0.246, Y0 + 0.110, 0);
  const pedTopArm = new THREE.Mesh(rbox(0.054, 0.014, 0.048, 0.003), MAT.anod('#334155')); pedTopArm.position.set(-0.266, Y0 + 0.204, 0);
  g.add(bed, engLegF, engLegB, engBridge, gbStand, forkWall, clevF, clevB, slaveBase, pedPillar, pedTopArm);

  // 1. BÊN TRÁI: Bàn đạp cong chữ S + Xi-lanh chính CẮT DỌC (có Piston + Lò xo hồi vị TRONG LÒNG + Bình chứa dầu trên đỉnh chuẩn Hình 22.3!)
  const yMaster = Y0 + 0.148;
  const pedalGrp = new THREE.Group(); pedalGrp.position.set(-0.278, Y0 + 0.196, 0);
  const pedPin = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.036, 12), MAT.gold()); pedPin.rotation.x = Math.PI / 2;
  const pedCurve = makePipe([[0, 0, 0], [-0.006, -0.048, 0], [-0.034, -0.092, 0], [-0.072, -0.118, 0]], 0.0055, MAT.anod('#64748b'), 20).mesh;
  const pedPad = new THREE.Mesh(rbox(0.010, 0.038, 0.044, 0.003), MAT.anod('#475569')); pedPad.position.set(-0.077, -0.120, 0); pedPad.rotation.z = -0.52;
  pedalGrp.add(pedPin, pedCurve, pedPad); markKeepXray(pedalGrp); tagCut(pedalGrp, 'clutch_pedal_6', 'clutch', true);

  const masterCut = makeHalfCutShellX([[-0.238, 0.006], [-0.238, 0.019], [-0.162, 0.019], [-0.162, 0], [-0.168, 0], [-0.168, 0.0135], [-0.238, 0.0135]], 20, MAT.anod('#475569'), matCutRed);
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

  // 2. Ở GIỮA: (1) Bánh đà động cơ + Vỏ ly hợp bắt bu-lông + (2) Đĩa ma sát then hoa + (3) Đĩa ép cắt bổ dày + (4) Lò xo ép & Đòn mở côn bản lề!
  const crankTail = cylX(0.015, 0.015, 0.068, 20, MAT.steel()); crankTail.position.set(-0.115, yc, 0);
  const flywheel = makeGearX(0.088, 0.020, 40, MAT.anod('#334155'), 0.012); flywheel.position.set(-0.082, yc, 0); tagCut(flywheel, 'flywheel_1', null, true);
  const fwFriction = cylX(0.075, 0.075, 0.005, 32, MAT.alu()); fwFriction.position.set(-0.070, yc, 0);
  const pilotBrg = cylX(0.012, 0.012, 0.008, 18, MAT.anod('#b45309')); pilotBrg.position.set(-0.072, yc, 0);
  const coverBolts = flangeX(0.081, 0.004, 12, MAT.anod('#64748b')); coverBolts.position.set(-0.067, yc, 0);

  const coverProf = [[-0.070, 0.072], [-0.070, 0.084], [-0.062, 0.084], [-0.062, 0.078], [0.018, 0.078], [0.018, 0.030], [0.011, 0.030], [0.011, 0.072], [-0.070, 0.072]];
  const clutchCoverCut = makeHalfCutShellX(coverProf, 28, MAT.anod('#cbd5e1'), matCutRed); clutchCoverCut.position.set(0, yc, 0); tagCut(clutchCoverCut, 'pressure_plate_3');

  // (3) Đĩa ép cắt bổ 180° lộ rõ tiết diện vành gang dày trên & dưới (0 che trục ly hợp!)
  const pPlateCut = makeHalfCutShellX([[-0.008, 0.025], [-0.008, 0.069], [0.008, 0.069], [0.008, 0.025]], 26, MAT.anod('#64748b'), matCutPlate);
  pPlateCut.position.set(-0.035, yc, 0); tagCut(pPlateCut, 'pressure_plate_3', null, true);

  // (4) Lò xo ép xoắn thẳng đặt ở mặt phẳng cắt trên/dưới & nửa sau (z <= 0 -> KHÔNG BAO GIỜ CHẮN TRỤC!) + Cánh đòn mở côn bản lề chuẩn Hình 22.3!
  const springList = [];
  for (const [cy, cz] of [[0.056, -0.002], [-0.056, -0.002], [0.052, -0.024], [-0.052, -0.024]]) {
    const sp = makeHelix(0.0068, 0.0017, 4.5, 0.038, MAT.gold()); sp.rotation.z = Math.PI / 2; sp.position.set(0.011, yc + cy, cz);
    g.add(sp); tagCut(sp, 'pressure_plate_3', null, true); springList.push(sp);
  }
  const leverList = [1, -1].map((sy) => {
    const fulc1 = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 10, 8), MAT.dark()); fulc1.position.set(0.011, yc + sy * 0.043, 0.002);
    const piv = new THREE.Group(); piv.position.set(0.011, yc + sy * 0.043, 0.002);
    const blade = new THREE.Mesh(rbox(0.066, 0.0046, 0.009, 0.0015), MAT.anod('#eab308'));
    blade.position.set(-0.006, -sy * 0.003, 0); blade.rotation.z = -sy * 0.56;
    piv.add(blade); g.add(fulc1, piv); tagCut(piv, 'pressure_plate_3', null, true);
    return {piv, sy};
  });

  // (2) Đĩa ma sát lắp moay-ơ rãnh then hoa trên (5) Trục li hợp (có vật liệu động phát nhiệt đỏ khi mòn/trượt!)
  const drivenGrp = new THREE.Group(); drivenGrp.position.set(-0.056, yc, 0);
  const discCore = cylX(0.068, 0.068, 0.0035, 32, MAT.alu());
  const matFriction = new THREE.MeshStandardMaterial({color: '#d97706', emissive: '#ef4444', emissiveIntensity: 0, roughness: 0.55, metalness: 0.08});
  const linL = latY([[0.038, -0.0022], [0.068, -0.0022], [0.068, 0.0022], [0.038, 0.0022], [0.038, -0.0022]], 32, 0, Math.PI * 2, matFriction);
  linL.geometry.rotateZ(-Math.PI / 2); linL.position.x = -0.0036; linL.userData.dynMat = true;
  const linR = linL.clone(); linR.position.x = 0.0036; linR.userData.dynMat = true;
  const hubSpline = cylX(0.019, 0.019, 0.022, 20, MAT.anod('#334155'));
  drivenGrp.add(discCore, linL, linR, hubSpline); markKeepXray(drivenGrp); tagCut(drivenGrp, 'clutch_disc_2', 'clutch', true);

  const shaftGrp = new THREE.Group(); shaftGrp.position.set(0, yc, 0);
  const shPilot = cylX(0.0075, 0.0075, 0.022, 14, MAT.steel()); shPilot.position.x = -0.068;
  const shSpline = makeGearX(0.0125, 0.044, 12, MAT.anod('#475569'), 0.005); shSpline.position.x = -0.044;
  const shSmooth = cylX(0.0108, 0.0108, 0.235, 20, MAT.anod('#60a5fa')); shSmooth.position.x = 0.092;
  const shOutGear = makeGearX(0.019, 0.015, 14, MAT.gold(), 0.007); shOutGear.position.x = 0.212;
  shaftGrp.add(shPilot, shSpline, shSmooth, shOutGear); markKeepXray(shaftGrp); tagCut(shaftGrp, 'clutch_disc_2', null, true);

  // 3. BÊN PHẢI: (6) Vòng bi tì + Càng mở đúc liền nguyên khối (bản lề cố định giữa) + Xi-lanh con cắt dọc có Lò xo trong lòng + Ống dầu chữ L!
  const guideSleeve = cylX(0.0142, 0.0142, 0.095, 20, MAT.anod('#94a3b8')); guideSleeve.position.set(0.068, yc, 0);
  const gbBrg = cylX(0.022, 0.022, 0.018, 22, MAT.anod('#475569')); gbBrg.position.set(0.185, yc, 0);
  const bearingGrp = new THREE.Group(); bearingGrp.position.set(0.038, yc, 0);
  const brgSleeve = cylX(0.020, 0.020, 0.020, 22, MAT.alu());
  const brgRace = cylX(0.026, 0.026, 0.010, 24, MAT.anod('#0284c7')); brgRace.position.x = -0.006;
  const brgPinZ = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.052, 12), MAT.steel()); brgPinZ.rotation.x = Math.PI / 2; brgPinZ.position.x = 0.003;
  bearingGrp.add(brgSleeve, brgRace, brgPinZ); markKeepXray(bearingGrp); tagCut(bearingGrp, 'release_bearing_5', 'clutch', true);

  const yFulc = yc - 0.054, ySlave = Y0 + 0.038;
  const fulcPin = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.048, 14), MAT.gold()); fulcPin.rotation.x = Math.PI / 2; fulcPin.position.set(0.066, yFulc, 0);
  const forkGrp = new THREE.Group(); forkGrp.position.set(0.066, yFulc, 0);
  const fLow = rbox(0.011, 0.062, 0.014, 0.002); fLow.translate(-0.003, -0.028, 0); fLow.rotateZ(-0.06);
  const fBoss = new THREE.CylinderGeometry(0.011, 0.011, 0.022, 16); fBoss.rotateX(Math.PI / 2);
  const fBotPin = new THREE.CylinderGeometry(0.005, 0.005, 0.024, 12); fBotPin.rotateX(Math.PI / 2); fBotPin.translate(0.000, -0.050, 0);
  const fBridge = rbox(0.012, 0.014, 0.058, 0.002); fBridge.translate(-0.008, 0.014, 0);
  const fArmF = rbox(0.012, 0.052, 0.009, 0.002); fArmF.translate(-0.022, 0.038, 0.024); fArmF.rotateZ(0.24);
  const fArmB = rbox(0.012, 0.052, 0.009, 0.002); fArmB.translate(-0.022, 0.038, -0.024); fArmB.rotateZ(0.24);
  const forkMesh = new THREE.Mesh(merge([fLow, fBoss, fBotPin, fBridge, fArmF, fArmB]), MAT.anod('#94a3b8'));
  forkMesh.castShadow = true; forkMesh.receiveShadow = true;
  forkGrp.add(forkMesh); markKeepXray(forkGrp); tagCut(forkGrp, 'release_bearing_5', 'clutch', true);

  const slaveCut = makeHalfCutShellX([[-0.038, 0], [-0.038, 0.018], [0.032, 0.018], [0.032, 0.006], [0.026, 0.013], [-0.032, 0.013], [-0.032, 0]], 20, MAT.anod('#475569'), matCutRed);
  slaveCut.position.set(0, ySlave, 0);
  const slaveOil = cylX(0.0125, 0.0125, 0.026, 16, matOil); slaveOil.position.set(-0.018, ySlave, 0);
  const slaveSpr = makeHelix(0.0080, 0.0015, 3.5, 0.026, MAT.steel()); slaveSpr.rotation.z = -Math.PI / 2; slaveSpr.position.set(-0.031, ySlave, 0);
  const slavePist = cylX(0.0126, 0.0126, 0.011, 18, MAT.steel()); slavePist.position.set(0.001, ySlave, 0);
  const slaveRod = cylX(0.0044, 0.0044, 0.058, 12, MAT.steel()); slaveRod.position.set(0.032, ySlave, 0);
  tagCut(slaveCut, 'clutch_pedal_6', null, true);

  // Đường ống dẫn dầu thủy lực chữ L vuông vắn từ đáy Xi-lanh chính (trái) sang đầu trái Xi-lanh con (dưới phải) chuẩn Hình 22.3 SGK!
  const hydPipe = makePipe([[-0.174, yMaster - 0.014, 0], [-0.174, Y0 + 0.046, 0], [-0.168, Y0 + 0.038, 0], [-0.046, Y0 + 0.038, 0], [-0.038, ySlave, 0]], 0.0042, MAT.anod('#94a3b8'), 28);
  const hydFlow = makeFlowStream(hydPipe.curve, 9, 0.0040, '#f59e0b');

  g.add(pedalGrp, masterCut, masterRod, masterPist, masterOil, masterSpr, resNeck, resCup, resFluid, resCap,
    crankTail, flywheel, fwFriction, pilotBrg, coverBolts, clutchCoverCut, pPlateCut, drivenGrp, shaftGrp,
    guideSleeve, gbBrg, bearingGrp, fulcPin, forkGrp, slaveCut, slaveOil, slaveSpr, slavePist, slaveRod, hydPipe.mesh, hydFlow.mesh);
  g.userData = {bearingGrp, pPlateCut, drivenGrp, linL, matFriction, pedalGrp, forkGrp, coverBackX: 0.018};

  let aIn = 0, aOut = 0;
  function update(S, T, dt = 0.016) {
    const cl = computeClutchState(S), sp = S.speed || 0.5, k = cl.pct / 100, kdt = S.auto ? dt : 0;
    aIn += ((S.rpm || 2200) / 155) * sp * kdt; aOut += (cl.outRpm / 155) * sp * kdt;
    crankTail.rotation.x = aIn; flywheel.rotation.x = aIn; fwFriction.rotation.x = aIn; coverBolts.rotation.x = aIn;
    drivenGrp.rotation.x = aOut; shaftGrp.rotation.x = aOut;

    const gapShift = cl.gapMm * 0.0042, sprLen = Math.max(0.020, 0.038 - gapShift);
    pPlateCut.position.x = -0.035 + gapShift; drivenGrp.position.x = -0.056 + gapShift * 0.42;
    springList.forEach((s) => { s.scale.y = sprLen / 0.038; });
    leverList.forEach(({piv, sy}) => { piv.rotation.z = -sy * k * 0.28; });

    // Chuỗi truyền lực chuẩn Hình 22.3 SGK: Đạp bàn đạp sang PHẢI -> Nén Xi-lanh chính -> Đẩy Xi-lanh con sang PHẢI -> Càng mở đẩy Vòng bi tì (6) sang TRÁI (không vượt mặt vỏ x=0.018!) -> Kéo Đĩa ép (3) sang PHẢI!
    const pAng = k * 0.24, dxM = Math.sin(pAng) * 0.044;
    pedalGrp.rotation.z = pAng;
    masterRod.position.x = -0.252 + dxM; masterPist.position.x = -0.222 + dxM;
    const mRest = Math.max(0.54, 1 - k * 0.38);
    masterOil.scale.x = mRest; masterOil.position.x = -0.168 - 0.023 * mRest; masterSpr.scale.y = mRest;

    const fAng = k * 0.26, dxS = Math.sin(fAng) * 0.044;
    forkGrp.rotation.z = fAng; bearingGrp.position.x = 0.044 - Math.sin(fAng) * 0.042;
    slavePist.position.x = 0.001 + dxS; slaveRod.position.x = 0.032 + dxS;
    const sExt = 1 + k * 0.52;
    slaveOil.scale.x = sExt; slaveOil.position.x = -0.031 + 0.013 * sExt; slaveSpr.scale.y = sExt;

    const hot = cl.discTempC > 130 ? Math.min(1, (cl.discTempC - 130) / 140) : 0;
    matFriction.emissiveIntensity = S.wornDisc ? Math.max(0.65, hot * 1.4) : hot * 1.1;
    matFriction.color.set(S.wornDisc ? '#b91c1c' : '#d97706');
    hydFlow.update((T * 1.35 * sp) % 1, k > 0.08, '#f59e0b', 1);
  }
  return {group: g, update};
}
