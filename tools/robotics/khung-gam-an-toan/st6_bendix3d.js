// Không gian 6A (Tỉ lệ 1:1): Bệ Động cơ 4 Xi-lanh Cung cấp điện (CD H26.2) & Khởi động Bendix 9 CT (Sách cũ H30.1).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {rangX, theoTru} from '../kit/banh_rang.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylX, cylZ, makeGearX, makeCoilSpring, makeRoadbed, makeLinkRod, orientLink, makePipe, makeFlowStream} from './cad_chs.js';

export function buildBendixSupply3D() {
  const g = new THREE.Group();
  const hBase = 0.030, yTop = Y0 + hBase;
  g.add(makeRoadbed(0.82, 0.38, hBase, false));

  const yCrank = yTop + 0.086, yRot = yCrank + 0.082, ySol = yRot + 0.056, zEng = -0.026;
  const xBelt = -0.156, xFly = 0.154, xPiv = 0.1136, yPiv = (yRot + ySol) * 0.5;
  const Z1 = 10, Z2 = 37, mD = (2 * 0.082) / (Z1 + Z2), DON = 0.028, GAT = 0.42, LKEO = 0.0813; // bánh răng khởi động 10 răng, vành bánh đà 37 răng; tay đòn cần gạt 28 mm, gạt ±0,42 rad

  // (6-H26.2 & 9-H30.1) Khối Động cơ 4 xi-lanh có nắp quy-lát phía sau + Các-te cắt bổ lộ Trục khuỷu 4 má khuỷu
  const sump = new THREE.Mesh(rbox(0.24, 0.048, 0.096, 0.006), MAT.anod('#1e293b'));
  sump.position.set(-0.008, yTop + 0.024, zEng);
  const cutRim = new THREE.Mesh(rbox(0.244, 0.006, 0.100, 0.002), MAT.plastic('#dc2626'));
  cutRim.position.set(-0.008, yTop + 0.050, zEng);
  const rearCylBlock = new THREE.Mesh(rbox(0.236, 0.138, 0.046, 0.006), MAT.anod('#334155'));
  rearCylBlock.position.set(-0.008, yTop + 0.118, zEng - 0.048);
  const valveCover = new THREE.Mesh(rbox(0.228, 0.024, 0.052, 0.006), MAT.alu());
  valveCover.position.set(-0.008, yTop + 0.196, zEng - 0.048);
  for (let i = 0; i < 4; i++) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.014, 14), MAT.plastic(i === 0 ? '#eab308' : '#0284c7'));
    cap.position.set(-0.084 + i * 0.052, yTop + 0.212, zEng - 0.048); g.add(cap);
  }
  for (const bx of [-0.122, -0.008, 0.110]) {
    const brg = new THREE.Mesh(rbox(0.018, 0.068, 0.054, 0.004), MAT.anod('#475569'));
    brg.position.set(bx, yTop + 0.056, zEng); g.add(brg);
  }

  const crankGrp = new THREE.Group(); crankGrp.position.set(0, yCrank, zEng);
  const jL = cylX(0.012, 0.012, 0.110, 16, MAT.steel()); jL.position.x = -0.112;
  const jM = cylX(0.012, 0.012, 0.044, 16, MAT.steel()); jM.position.x = -0.006;
  const jR = cylX(0.013, 0.013, 0.098, 16, MAT.steel()); jR.position.x = 0.114;
  const throw1 = cylX(0.010, 0.010, 0.036, 14, MAT.gold()); throw1.position.set(-0.046, 0.019, 0);
  const throw2 = cylX(0.010, 0.010, 0.036, 14, MAT.gold()); throw2.position.set(0.042, -0.019, 0);
  for (const [wx, wy] of [[-0.064, 0.009], [-0.028, 0.009], [0.024, -0.009], [0.060, -0.009]]) {
    const web = new THREE.Mesh(rbox(0.009, 0.044, 0.022, 0.003), MAT.anod('#0f172a'));
    web.position.set(wx, wy, 0); crankGrp.add(web);
  }
  const crankPulley = makeGearX(0.029, 0.016, 18, MAT.anod('#0f172a'), 0.008); crankPulley.position.x = xBelt;
  const flywheel = rangX(Z2, mD, 0.018, MAT.steel(), 0.014); flywheel.position.x = xFly;
  const flyHub = cylX(0.050, 0.050, 0.022, 24, MAT.anod('#475569')); flyHub.position.x = xFly - 0.003;
  crankGrp.add(jL, jM, jR, throw1, throw2, crankPulley, flywheel, flyHub);
  tagCut(flywheel, 'starter_bendix_56', null, true); tagCut(rearCylBlock, 'starter_bendix_56', null, true);
  g.add(sump, cutRim, rearCylBlock, valveCover, crankGrp);

  // (2-H26.2) Máy phát điện xoay chiều & Vòng dây đai khép kín ở ĐẦU TRƯỚC (-X = xBelt, không bị thân máy phát che!)
  const yAlt = yTop + 0.168, zAlt = 0.064;
  const altLeg = new THREE.Mesh(rbox(0.024, 0.138, 0.026, 0.004), MAT.anod('#475569'));
  altLeg.position.set(-0.114, yTop + 0.072, zAlt);
  const altBody = cylX(0.031, 0.031, 0.068, 20, MAT.alu()); altBody.position.set(-0.110, yAlt, zAlt);
  const altCap = cylX(0.032, 0.028, 0.014, 18, MAT.anod('#0284c7')); altCap.position.set(-0.072, yAlt, zAlt);
  const altRot = new THREE.Group(); altRot.position.set(xBelt, yAlt, zAlt);
  const altPulley = makeGearX(0.019, 0.014, 14, MAT.steel(), 0.005);
  const altFan = makeGearX(0.027, 0.005, 10, MAT.gold(), 0.008); altFan.position.x = 0.011;
  altRot.add(altPulley, altFan);
  const beltPts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 8) * Math.PI;
    if (i < 8) beltPts.push([xBelt, yAlt + Math.sin(a) * 0.019, zAlt + Math.cos(a) * 0.019]);
    else beltPts.push([xBelt, yCrank - Math.sin(a) * 0.029, zEng - Math.cos(a) * 0.029]);
  }
  const beltCurve = new THREE.CatmullRomCurve3(beltPts.map((p) => new THREE.Vector3(...p)), true);
  const beltMesh = new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 44, 0.0044, 8, true), MAT.tire());
  const beltFlow = makeFlowStream(beltCurve, 8, 0.0036, '#facc15');
  tagCut(altBody, 'alt_battery_12', null, true);
  g.add(altLeg, altBody, altCap, altRot, beltMesh, beltFlow.mesh);

  // (1..7-H30.1) Máy khởi động 1 chiều + Rơ-le cắt bổ lộ Lò xo (2) & Lõi thép (3) + Cần gạt (5) CHỐT BẢN LỀ Ở GIỮA
  const stTower = new THREE.Mesh(rbox(0.032, 0.145, 0.042, 0.004), MAT.anod('#334155'));
  stTower.position.set(-0.018, yTop + 0.082, zEng);
  const motorBody = cylX(0.031, 0.031, 0.116, 20, MAT.anod('#1e293b')); motorBody.position.set(-0.016, yRot, zEng);
  const commRing = cylX(0.024, 0.024, 0.024, 18, MAT.plastic('#b45309')); commRing.position.set(-0.062, yRot, zEng);
  const rotorShaft = cylX(0.0075, 0.0075, 0.146, 14, MAT.steel()); rotorShaft.position.set(0.104, yRot, zEng);
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Mesh(rbox(0.092, 0.0028, 0.0028, 0.0005), MAT.anod('#94a3b8'));
    const a = (i / 4) * Math.PI * 2;
    sp.position.set(0.118, yRot + Math.cos(a) * 0.0075, zEng + Math.sin(a) * 0.0075); g.add(sp);
  }
  const noseBrg = new THREE.Mesh(rbox(0.016, 0.056, 0.028, 0.004), MAT.anod('#475569'));
  noseBrg.position.set(0.176, yRot - 0.014, zEng);

  const solBack = new THREE.Mesh(rbox(0.106, 0.036, 0.016, 0.004), MAT.anod('#334155'));
  solBack.position.set(-0.008, ySol, zEng - 0.012);
  const solRim = new THREE.Mesh(rbox(0.108, 0.038, 0.004, 0.001), MAT.plastic('#dc2626'));
  solRim.position.set(-0.008, ySol, zEng - 0.003);
  const coilWind = cylX(0.018, 0.018, 0.056, 16, MAT.glass('#d97706')); coilWind.position.set(-0.002, ySol, zEng);
  const solSpring = makeCoilSpring(0.010, 0.0019, 6, MAT.steel());
  solSpring.rotation.z = -Math.PI / 2; solSpring.position.set(-0.054, ySol, zEng);
  const solCore = cylX(0.0115, 0.0115, 0.046, 16, MAT.gold()); solCore.position.set(0.022, ySol, zEng);

  const forkBracket = new THREE.Mesh(rbox(0.086, 0.012, 0.008, 0.002), MAT.anod('#475569')); // tay đỡ chốt gạt, bắt từ vỏ rơ-le, nằm phía sau cần gạt
  forkBracket.position.set(xPiv - 0.035, yPiv + 0.004, zEng - 0.0195);
  const fulcrumPin = cylZ(0.0055, 0.0055, 0.030, 12, MAT.accent()); fulcrumPin.position.set(xPiv, yPiv, zEng);
  const forkPivot = new THREE.Group(); forkPivot.position.set(xPiv, yPiv, zEng);
  const forkArm = new THREE.Mesh(rbox(0.0072, 0.040, 0.012, 0.002), MAT.steel()); forkArm.position.y = 0.0125;
  for (const z of [-0.0135, 0.0135]) { const ch = new THREE.Mesh(rbox(0.0072, 0.028, 0.004, 0.001), MAT.steel()); ch.position.set(0, -0.019, z); forkPivot.add(ch); }
  const noiC = new THREE.Mesh(rbox(0.0072, 0.007, 0.031, 0.001), MAT.steel()); noiC.position.y = -0.0055; forkPivot.add(noiC); // hai chân chạc ôm hai bên trục
  const forkTopPin = new THREE.Object3D(); forkTopPin.position.set(0, DON, 0);
  const forkBotPin = new THREE.Object3D(); forkBotPin.position.set(0, -DON, 0);
  forkPivot.add(forkArm, forkTopPin, forkBotPin);
  const pullRod = makeLinkRod(MAT.steel(), 0.0045);

  const bendixAssy = new THREE.Group(); bendixAssy.position.set(0.102, yRot, zEng);
  const clutchBody = cylX(0.0155, 0.0155, 0.011, 16, MAT.anod('#0f172a')); clutchBody.position.x = -0.0138;
  const collar = new THREE.Group(); collar.position.x = -0.028; for (const [r, d, x] of [[0.0105, 0.018, 0], [0.0145, 0.003, -0.0072], [0.0145, 0.003, 0.0072]]) { const v = cylX(r, r, d, 18, MAT.alu()); v.position.x = x; collar.add(v); } // vành gạt có rãnh
  const bendixGear = rangX(Z1, mD, 0.016, MAT.accent(), 0.008);
  bendixAssy.add(clutchBody, collar, bendixGear);
  tagCut(motorBody, 'starter_bendix_56', null, true); tagCut(bendixGear, 'starter_bendix_56', null, true);
  g.add(stTower, motorBody, commRing, rotorShaft, noseBrg, solBack, solRim, coilWind, solSpring, solCore, forkBracket, fulcrumPin, forkPivot, pullRod, bendixAssy);

  // (1, 3, 4-H26.2) Bảng điều khiển điện mặt trước + Máng cáp đi sát sàn (0% dây vắt chéo che mặt máy!)
  const consoleBase = new THREE.Mesh(rbox(0.42, 0.014, 0.088, 0.004), MAT.anod('#334155'));
  consoleBase.position.set(-0.135, yTop + 0.007, 0.128);
  const batt = new THREE.Mesh(rbox(0.106, 0.066, 0.066, 0.006), MAT.anod('#0f172a')); batt.position.set(-0.268, yTop + 0.044, 0.128);
  const battTop = new THREE.Mesh(rbox(0.108, 0.010, 0.068, 0.003), MAT.plastic('#dc2626')); battTop.position.set(-0.268, yTop + 0.080, 0.128);
  const postPos = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.014, 12), MAT.plastic('#ef4444')); postPos.position.set(-0.232, yTop + 0.090, 0.112);
  const postNeg = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.014, 12), MAT.anod('#64748b')); postNeg.position.set(-0.302, yTop + 0.090, 0.112);
  const regBox = new THREE.Mesh(rbox(0.068, 0.038, 0.048, 0.005), MAT.anod('#0369a1')); regBox.position.set(-0.118, yTop + 0.032, 0.128);
  const ignPod = new THREE.Mesh(rbox(0.056, 0.056, 0.044, 0.006), MAT.anod('#1e293b')); ignPod.position.set(0.018, yTop + 0.040, 0.128);
  const ignCyl = cylZ(0.018, 0.018, 0.016, 18, MAT.alu()); ignCyl.position.set(0.018, yTop + 0.042, 0.152);
  const keyPivot = new THREE.Group(); keyPivot.position.set(0.018, yTop + 0.042, 0.162);
  const keyBlade = new THREE.Mesh(rbox(0.007, 0.026, 0.012, 0.002), MAT.gold()); keyBlade.position.y = 0.008;
  keyPivot.add(keyBlade);
  tagCut(batt, 'alt_battery_12', null, true); tagCut(regBox, 'alt_battery_12', null, true); tagCut(ignCyl, 'alt_battery_12', null, true);

  // Dây đề màu cam đi dọc máng sàn tới thẳng phía dưới Rơ-le rồi đi đứng lên; Dây nạp màu xanh đi gọn từ đuôi Máy phát qua Bộ ổn áp (3) về Ắc quy (1)
  const pStart = makePipe([[-0.232, yTop + 0.092, 0.112], [-0.20, yTop + 0.018, 0.088], [0.018, yTop + 0.018, 0.088], [0.018, yTop + 0.052, 0.020], [0.012, ySol - 0.016, zEng + 0.006]], 0.0036, MAT.plastic('#ea580c'));
  const fStart = makeFlowStream(pStart.curve, 10, 0.0040, '#f97316');
  const pCharge = makePipe([[-0.110, yAlt - 0.028, zAlt + 0.012], [-0.114, yTop + 0.026, 0.088], [-0.118, yTop + 0.052, 0.128], [-0.188, yTop + 0.028, 0.122], [-0.232, yTop + 0.092, 0.112]], 0.0034, MAT.plastic('#16a34a'));
  const fCharge = makeFlowStream(pCharge.curve, 10, 0.0038, '#22c55e');
  g.add(consoleBase, batt, battTop, postPos, postNeg, regBox, ignPod, ignCyl, keyPivot, pStart.mesh, fStart.mesh, pCharge.mesh, fCharge.mesh);
  markKeepXray(g);

  g.userData = {crankGrp, bendixGear, Z1, Z2, mD, LKEO, DON, yCrank, yRot, zEng, ySol, solCore, forkPivot, fulcrumPin, forkTopPin, forkBotPin, bendixAssy, flywheel, crankPulley, altPulley, xBelt, xFly, xPiv};

  function update(es, T) {
    const start = es.bendixEngaged, on = es.altCharging;
    keyPivot.rotation.z = start ? -0.82 : on ? -0.40 : 0;
    // Cần gạt và thanh kéo cứng: vị trí lõi thép, vành gạt đều tính từ góc cần gạt nên không rời nhau
    const th = start ? GAT : -GAT, topX = xPiv - DON * Math.sin(th), topY = yPiv + DON * Math.cos(th);
    forkPivot.rotation.z = th; forkPivot.updateMatrixWorld(true);
    solCore.position.x = topX - Math.sqrt(LKEO * LKEO - (topY - ySol) ** 2) - 0.023;
    solSpring.scale.y = solCore.position.x - 0.023 + 0.054;
    orientLink(pullRod, [solCore.position.x + 0.023, ySol, zEng], [topX, topY, zEng], 0.0034);
    bendixAssy.position.x = xPiv + DON * Math.sin(th) + 0.028;

    const wCrank = start ? (es.weakBatt ? 0.026 : 0.056) : on ? (0.065 + ((es.engRpm - 800) / 2800) * 0.115) : 0;
    crankGrp.rotation.x += wCrank;
    altRot.rotation.x += wCrank * (0.029 / 0.019);
    if (start) bendixGear.rotation.x = theoTru(crankGrp.rotation.x, Z2, Z1, 0);
    beltFlow.update(T * (on ? 2.1 : 0.8), start || on, '#facc15', 0.9);
    fStart.update(T * 2.2, start, es.weakBatt ? '#ef4444' : '#f97316', 1.05);
    fCharge.update(T * (1.2 + (es.engRpm / 2400)), on, '#22c55e', 1.0);
  }
  return {group: g, update};
}
