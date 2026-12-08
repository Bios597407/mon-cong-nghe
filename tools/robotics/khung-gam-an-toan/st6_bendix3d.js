// Không gian 6A (Tỉ lệ 1:1): Bệ Động cơ Cung cấp điện (CD H26.2) & Máy khởi động Bendix 9 Chi tiết (Sách cũ H30.1).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylX, cylZ, makeGearX, makeCoilSpring, makeRoadbed, makeLinkRod, orientLink, makePipe, makeFlowStream} from './cad_chs.js';

export function buildBendixSupply3D() {
  const g = new THREE.Group();
  const hBase = 0.034, yTop = Y0 + hBase;
  g.add(makeRoadbed(0.84, 0.40, hBase, false));

  const yCrank = yTop + 0.086, yRot = yCrank + 0.082, ySol = yRot + 0.056, zEng = -0.032;
  const xBelt = -0.145, xFly = 0.148, xPiv = 0.078, yPiv = (yRot + ySol) * 0.5;

  // (6-H26.2 & 9-H30.1) Thân lốc động cơ cắt bổ + Trục khuỷu có má khuỷu quay thật; Puly đai đầu TRƯỚC (-X) đối diện Bánh đà đầu SAU (+X)
  const blockLow = new THREE.Mesh(rbox(0.22, 0.056, 0.096, 0.006), MAT.anod('#334155'));
  blockLow.position.set(-0.01, yTop + 0.028, zEng);
  const cutRim = new THREE.Mesh(rbox(0.224, 0.006, 0.100, 0.002), MAT.plastic('#dc2626'));
  cutRim.position.set(-0.01, yTop + 0.057, zEng);
  for (const bx of [-0.112, 0.102]) {
    const brg = new THREE.Mesh(rbox(0.022, 0.074, 0.056, 0.004), MAT.anod('#475569'));
    brg.position.set(bx, yTop + 0.058, zEng); g.add(brg);
  }
  const crankGrp = new THREE.Group(); crankGrp.position.set(0, yCrank, zEng);
  const jL = cylX(0.012, 0.012, 0.110, 16, MAT.steel()); jL.position.x = -0.105;
  const jM = cylX(0.012, 0.012, 0.038, 16, MAT.steel()); jM.position.x = -0.005;
  const jR = cylX(0.013, 0.013, 0.096, 16, MAT.steel()); jR.position.x = 0.108;
  const throw1 = cylX(0.010, 0.010, 0.036, 14, MAT.gold()); throw1.position.set(-0.036, 0.018, 0);
  const throw2 = cylX(0.010, 0.010, 0.036, 14, MAT.gold()); throw2.position.set(0.034, -0.018, 0);
  for (const [wx, wy] of [[-0.052, 0.009], [-0.020, 0.009], [0.016, -0.009], [0.052, -0.009]]) {
    const web = new THREE.Mesh(rbox(0.009, 0.044, 0.022, 0.003), MAT.anod('#1e293b'));
    web.position.set(wx, wy, 0); crankGrp.add(web);
  }
  const crankPulley = makeGearX(0.028, 0.016, 18, MAT.anod('#1e293b'), 0.008); crankPulley.position.x = xBelt;
  const flywheel = makeGearX(0.068, 0.018, 32, MAT.steel(), 0.014); flywheel.position.x = xFly;
  const flyHub = cylX(0.050, 0.050, 0.022, 24, MAT.anod('#475569')); flyHub.position.x = xFly - 0.003;
  crankGrp.add(jL, jM, jR, throw1, throw2, crankPulley, flywheel, flyHub);
  tagCut(flywheel, 'starter_bendix_56', null, true); tagCut(blockLow, 'starter_bendix_56', null, true);
  g.add(blockLow, cutRim, crankGrp);

  // (2-H26.2) Máy phát điện xoay chiều & Vòng dây đai khép kín ở ĐẦU TRƯỚC TRỤC KHUỶU (x = xBelt = -0.145)
  const yAlt = yTop + 0.186, zAlt = 0.068;
  const altLeg = new THREE.Mesh(rbox(0.026, 0.150, 0.028, 0.004), MAT.anod('#475569'));
  altLeg.position.set(-0.102, yTop + 0.095, zAlt);
  const altBody = cylX(0.031, 0.031, 0.066, 20, MAT.alu()); altBody.position.set(-0.100, yAlt, zAlt);
  const altCap = cylX(0.032, 0.028, 0.012, 18, MAT.anod('#0284c7')); altCap.position.set(-0.064, yAlt, zAlt);
  const altRot = new THREE.Group(); altRot.position.set(xBelt, yAlt, zAlt);
  const altPulley = makeGearX(0.019, 0.014, 14, MAT.steel(), 0.005);
  const altFan = makeGearX(0.027, 0.005, 10, MAT.gold(), 0.008); altFan.position.x = 0.010;
  altRot.add(altPulley, altFan);
  const beltPts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 8) * Math.PI;
    if (i < 8) beltPts.push([xBelt, yAlt + Math.sin(a) * 0.019, zAlt + Math.cos(a) * 0.019]);
    else beltPts.push([xBelt, yCrank - Math.sin(a) * 0.028, zEng - Math.cos(a) * 0.028]);
  }
  const beltCurve = new THREE.CatmullRomCurve3(beltPts.map((p) => new THREE.Vector3(...p)), true);
  const beltMesh = new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 44, 0.0042, 8, true), MAT.tire());
  const beltFlow = makeFlowStream(beltCurve, 8, 0.0034, '#facc15');
  tagCut(altBody, 'alt_battery_12', null, true);
  g.add(altLeg, altBody, altCap, altRot, beltMesh, beltFlow.mesh);

  // (1..7-H30.1) Máy khởi động điện 1 chiều + Rơ-le cắt bổ + Cần gạt (5) CHỐT BẢN LỀ CỐ ĐỊNH Ở GIỮA + Khớp Bendix (6)
  const stTower = new THREE.Mesh(rbox(0.034, 0.145, 0.044, 0.004), MAT.anod('#334155'));
  stTower.position.set(-0.025, yTop + 0.082, zEng);
  const motorBody = cylX(0.032, 0.032, 0.118, 20, MAT.anod('#1e293b')); motorBody.position.set(-0.022, yRot, zEng);
  const commRing = cylX(0.024, 0.024, 0.026, 18, MAT.plastic('#b45309')); commRing.position.set(-0.068, yRot, zEng);
  const rotorShaft = cylX(0.0075, 0.0075, 0.142, 14, MAT.steel()); rotorShaft.position.set(0.098, yRot, zEng);
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Mesh(rbox(0.090, 0.0028, 0.0028, 0.0005), MAT.anod('#64748b'));
    const a = (i / 4) * Math.PI * 2;
    sp.position.set(0.112, yRot + Math.cos(a) * 0.0075, zEng + Math.sin(a) * 0.0075); g.add(sp);
  }
  const noseBrg = new THREE.Mesh(rbox(0.016, 0.056, 0.028, 0.004), MAT.anod('#475569'));
  noseBrg.position.set(0.170, yRot - 0.014, zEng);

  // Vỏ rơ-le cắt bổ mặt trước lộ Lò xo (2) + Lõi thép (3) + Cuộn dây đồng
  const solBack = new THREE.Mesh(rbox(0.106, 0.036, 0.016, 0.004), MAT.anod('#334155'));
  solBack.position.set(-0.012, ySol, zEng - 0.012);
  const solRim = new THREE.Mesh(rbox(0.108, 0.038, 0.004, 0.001), MAT.plastic('#dc2626'));
  solRim.position.set(-0.012, ySol, zEng - 0.003);
  const coilWind = cylX(0.018, 0.018, 0.056, 16, MAT.glass('#d97706')); coilWind.position.set(-0.006, ySol, zEng);
  const solSpring = makeCoilSpring(0.010, 0.0019, 6, MAT.steel());
  solSpring.rotation.z = -Math.PI / 2; solSpring.position.set(-0.058, ySol, zEng);
  const solCore = cylX(0.0115, 0.0115, 0.046, 16, MAT.gold()); solCore.position.set(0.018, ySol, zEng);

  // Chốt bản lề cố định ở GIỮA cần gạt (5) & Khớp một chiều Bendix (6)
  const forkBracket = new THREE.Mesh(rbox(0.020, 0.044, 0.026, 0.003), MAT.anod('#475569'));
  forkBracket.position.set(xPiv, yPiv, zEng - 0.008);
  const fulcrumPin = cylZ(0.005, 0.005, 0.028, 12, MAT.accent()); fulcrumPin.position.set(xPiv, yPiv, zEng);
  const forkPivot = new THREE.Group(); forkPivot.position.set(xPiv, yPiv, zEng);
  const forkArm = new THREE.Mesh(rbox(0.008, 0.064, 0.012, 0.002), MAT.steel());
  const forkTopPin = new THREE.Object3D(); forkTopPin.position.set(0, 0.028, 0);
  const forkBotPin = new THREE.Object3D(); forkBotPin.position.set(0, -0.028, 0);
  forkPivot.add(forkArm, forkTopPin, forkBotPin);
  const pullRod = makeLinkRod(MAT.steel(), 0.0045);

  const bendixAssy = new THREE.Group(); bendixAssy.position.set(0.098, yRot, zEng);
  const clutchBody = cylX(0.017, 0.017, 0.022, 16, MAT.anod('#0f172a')); clutchBody.position.x = -0.015;
  const collar = cylX(0.014, 0.014, 0.010, 16, MAT.alu()); collar.position.x = -0.028;
  const bendixGear = makeGearX(0.018, 0.016, 12, MAT.accent(), 0.008);
  bendixAssy.add(clutchBody, collar, bendixGear);
  tagCut(motorBody, 'starter_bendix_56', null, true); tagCut(bendixGear, 'starter_bendix_56', null, true);
  g.add(stTower, motorBody, commRing, rotorShaft, noseBrg, solBack, solRim, coilWind, solSpring, solCore, forkBracket, fulcrumPin, forkPivot, pullRod, bendixAssy);

  // (1, 3, 4-H26.2) Bảng nguồn: Ắc quy 12V (1) + Bộ điều chỉnh điện 14,2V (3) + Khóa điện 3 nấc (4) + 2 luồng dòng điện
  const batt = new THREE.Mesh(rbox(0.104, 0.068, 0.068, 0.006), MAT.anod('#0f172a')); batt.position.set(-0.27, yTop + 0.034, 0.105);
  const battTop = new THREE.Mesh(rbox(0.106, 0.010, 0.070, 0.003), MAT.plastic('#dc2626')); battTop.position.set(-0.27, yTop + 0.070, 0.105);
  const postPos = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.014, 12), MAT.plastic('#ef4444')); postPos.position.set(-0.236, yTop + 0.080, 0.088);
  const postNeg = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.014, 12), MAT.anod('#64748b')); postNeg.position.set(-0.304, yTop + 0.080, 0.088);
  const regBox = new THREE.Mesh(rbox(0.062, 0.038, 0.044, 0.005), MAT.anod('#0369a1')); regBox.position.set(-0.125, yTop + 0.042, 0.118);
  const ignCyl = cylZ(0.020, 0.020, 0.028, 18, MAT.alu()); ignCyl.position.set(-0.010, yTop + 0.056, 0.120);
  const keyPivot = new THREE.Group(); keyPivot.position.set(-0.010, yTop + 0.056, 0.138);
  const keyBlade = new THREE.Mesh(rbox(0.007, 0.028, 0.014, 0.002), MAT.gold()); keyBlade.position.y = 0.008;
  keyPivot.add(keyBlade);
  tagCut(batt, 'alt_battery_12', null, true); tagCut(regBox, 'alt_battery_12', null, true); tagCut(ignCyl, 'alt_battery_12', null, true);

  const pStart = makePipe([[-0.236, yTop + 0.084, 0.088], [-0.08, yTop + 0.12, 0.07], [-0.02, ySol, zEng]], 0.0036, MAT.plastic('#ea580c'));
  const fStart = makeFlowStream(pStart.curve, 9, 0.0040, '#f97316');
  const pCharge = makePipe([[-0.100, yAlt - 0.028, zAlt], [-0.125, yTop + 0.062, 0.118], [-0.236, yTop + 0.084, 0.088]], 0.0034, MAT.plastic('#16a34a'));
  const fCharge = makeFlowStream(pCharge.curve, 9, 0.0038, '#22c55e');
  g.add(batt, battTop, postPos, postNeg, regBox, ignCyl, keyPivot, pStart.mesh, fStart.mesh, pCharge.mesh, fCharge.mesh);
  markKeepXray(g);

  const _wTop = new THREE.Vector3();
  g.userData = {solCore, forkPivot, fulcrumPin, forkTopPin, forkBotPin, bendixAssy, flywheel, crankPulley, altPulley, xBelt, xFly, xPiv};

  function update(es, T) {
    const start = es.bendixEngaged, on = es.altCharging;
    keyPivot.rotation.z = start ? -0.78 : on ? -0.38 : 0;
    // Khi START: Lõi thép (3) bị hút SANG TRÁI (-X) ép lò xo (2) -> Cần gạt (5) xoay quanh chốt giữa đẩy Khớp Bendix (6) SANG PHẢI (+X) ăn khớp Bánh đà (8)!
    solCore.position.x = start ? -0.006 : 0.020;
    solSpring.scale.y = start ? 0.029 : 0.055;
    forkPivot.rotation.z = start ? 0.44 : -0.32;
    forkPivot.updateMatrixWorld(true);
    forkTopPin.getWorldPosition(_wTop);
    orientLink(pullRod, [solCore.position.x + 0.023, ySol, zEng], [_wTop.x, _wTop.y, zEng], 0.0034);
    bendixAssy.position.x = start ? (xFly - 0.003) : 0.096;

    const wCrank = start ? 0.055 : on ? 0.125 : 0;
    crankGrp.rotation.x += wCrank;
    altRot.rotation.x += wCrank * (0.028 / 0.019);
    if (start) bendixGear.rotation.x -= wCrank * (0.068 / 0.018);
    beltFlow.update(T * (on ? 1.8 : 0.8), start || on, '#facc15', 0.9);
    fStart.update(T * 2.1, start, '#f97316', 1.05);
    fCharge.update(T * 1.7, on, '#22c55e', 1.0);
  }
  return {group: g, update};
}
