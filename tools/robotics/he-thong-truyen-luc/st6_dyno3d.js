// Trạm 6 (3D Cutaway CAD): Băng thử tải thủy lực Dyno nối liền Động cơ cắt dọc → Ly hợp → Hộp số 3 cặp BR → Các-đăng → Vi sai → Con lăn đo lực kéo.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, makeCutCylChamber, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeClutchState, computeGearboxState, computeVehicleMetrics} from './kinematics_sim.js';
import {Y0, makeGearX, makeWheelAssy, makeEngineCut, makePipe, makeFlowStream} from './cad_drv.js';

export function buildDynoStation() {
  const g = new THREE.Group(), yc = 0.092;
  const rampPivot = new THREE.Group(); rampPivot.position.set(0.30, Y0, 0);
  const deck = new THREE.Mesh(rbox(0.68, 0.016, 0.26, 0.004), MAT.anod('#334155')); deck.position.set(-0.33, 0.010, 0); deck.receiveShadow = true;
  const rail = new THREE.Mesh(rbox(0.56, 0.012, 0.072, 0.003), MAT.dark()); rail.position.set(-0.35, 0.024, 0);
  rampPivot.add(deck, rail);

  // 1. Động cơ 3 xi-lanh cắt dọc có piston thật -> Ly hợp cắt vỏ -> Hộp số cắt dọc 3 cặp bánh răng
  const eng = makeEngineCut(3, 0.88); eng.group.position.set(-0.56, yc + 0.018, 0);
  const bell = makeCutCylChamber(0.032, 0.026, 0.034, MAT.anod('#475569'), Math.PI * 0.28, Math.PI * 1.44);
  bell.rotation.z = -Math.PI / 2; bell.position.set(-0.482, yc, 0);
  const clDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.008, 18), MAT.accent());
  clDisc.rotation.z = Math.PI / 2; clDisc.position.set(-0.482, yc, 0);

  const gbBox = makeCutHousing(0.115, 0.072, 0.068, 0.005, MAT.anod('#475569'), {top: false}); gbBox.position.set(-0.388, yc + 0.004, 0);
  const gbCap = new THREE.Mesh(rbox(0.116, 0.010, 0.068, 0.002), MAT.alu()); gbCap.position.set(-0.388, yc + 0.044, 0);
  const gbSh = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 12), MAT.steel()); gbSh.rotation.z = Math.PI / 2; gbSh.position.set(-0.388, yc, 0);
  const gbGears = [-0.032, 0, 0.032].map((dx, i) => {
    const gr = makeGearX(0.015 + i * 0.003, 0.011, 12 + i * 2, i === 0 ? MAT.gold() : MAT.steel(), 0.005);
    gr.position.set(-0.388 + dx, yc, 0); return gr;
  });

  // 2. Trục Các-đăng -> Bầu cầu Vi sai cắt dọc -> Bánh xe gai đặt khít trên 2 con lăn Dyno
  const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.21, 12), MAT.steel()); prop.rotation.z = Math.PI / 2; prop.position.set(-0.21, yc, 0);
  const rearDiff = makeCutCylChamber(0.038, 0.030, 0.058, MAT.anod('#334155'), Math.PI * 0.25, Math.PI * 1.48);
  rearDiff.rotation.z = Math.PI / 2; rearDiff.position.set(-0.085, yc, 0);
  const crownDy = makeGearX(0.025, 0.011, 20, MAT.anod('#1d4ed8'), 0.006); crownDy.position.set(-0.092, yc, 0);
  const rearAx = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.22, 14), MAT.steel()); rearAx.rotation.x = Math.PI / 2; rearAx.position.set(-0.085, yc, 0);
  const rWhL = makeWheelAssy(0.052, 0.026, 'z', 1); rWhL.position.set(-0.085, yc, -0.100);
  const rWhR = makeWheelAssy(0.052, 0.026, 'z', -1); rWhR.position.set(-0.085, yc, 0.100);
  const roller1 = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.24, 18), MAT.alu()); roller1.rotation.x = Math.PI / 2; roller1.position.set(-0.120, 0.034, 0);
  const roller2 = roller1.clone(); roller2.position.x = -0.050;
  const dynoBox = new THREE.Mesh(rbox(0.045, 0.034, 0.048, 0.003), MAT.anod('#0284c7')); dynoBox.position.set(-0.120, 0.034, 0.122);
  markKeepXray(rampPivot); tagCut(rampPivot, 'dyno_rollers');
  rampPivot.add(eng.group, bell, clDisc, gbBox, gbCap, gbSh, ...gbGears, prop, rearDiff, crownDy, rearAx, rWhL, rWhR, roller1, roller2, dynoBox);

  // Kích thủy lực chống đỡ mặt bàn nghiêng + Trụ đèn báo an toàn đặt phía trước-phải không bị bánh xe che
  const hydBase = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.012, 16), MAT.anod('#0369a1')); hydBase.position.set(-0.16, Y0 + 0.006, 0);
  const hydRod = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.12, 12), MAT.steel()); hydRod.position.set(-0.16, Y0 + 0.030, 0);
  const post = new THREE.Mesh(rbox(0.032, 0.185, 0.036, 0.004), MAT.anod('#1e293b')); post.position.set(0.295, Y0 + 0.092, -0.09);
  const ledSafe = new THREE.Mesh(new THREE.SphereGeometry(0.015, 14, 12), new THREE.MeshStandardMaterial({color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.5}));
  ledSafe.position.set(0.295, Y0 + 0.195, -0.09); ledSafe.userData.keepXray = true;
  const pDy = makePipe([[-0.56, yc + 0.02, 0.024], [-0.38, yc + 0.02, 0.024], [-0.085, yc + 0.02, 0.024]], 0.003, MAT.glass('#22c55e'), 16);
  const sDy = makeFlowStream(pDy.curve, 12, 0.0044, '#22c55e');
  tagCut(post, 'dyno_rollers'); g.add(rampPivot, hydBase, hydRod, post, ledSafe, sDy.mesh);

  function update(S, T) {
    const cl = computeClutchState(S), gb = computeGearboxState(S), vm = computeVehicleMetrics(S), sp = S.speed || 0.5;
    const tiltRad = Math.atan((vm.gradePct || 0) / 100);
    rampPivot.rotation.z = -tiltRad * 0.72;
    const liftH = Math.max(0.012, Math.sin(tiltRad * 0.72) * 0.46);
    hydRod.scale.y = liftH / 0.12; hydRod.position.y = Y0 + 0.012 + liftH * 0.5;
    const wEng = T * ((S.rpm || 2200) / 340) * sp, wWheel = gb.ratio === 0 ? 0 : (wEng * cl.engageK) / Math.abs(gb.ratio), dir = gb.isReverse ? -1 : 1;
    eng.spin(wEng); clDisc.rotation.x = wEng; gbSh.rotation.x = wEng * 0.7; gbGears.forEach((m) => { m.rotation.x = wEng * 0.7; });
    prop.rotation.x = wWheel * 1.8 * dir; crownDy.rotation.x = wWheel * dir;
    rWhL.rotation.z = -wWheel * dir; rWhR.rotation.z = -wWheel * dir;
    roller1.rotation.y = wWheel * 2.5 * dir; roller2.rotation.y = wWheel * 2.5 * dir;
    const warn = !!S.grindWarn || vm.stalled;
    ledSafe.material.color.set(warn ? '#ef4444' : gb.gear === 'N' ? '#38bdf8' : '#22c55e');
    ledSafe.material.emissive.set(warn ? '#ef4444' : gb.gear === 'N' ? '#38bdf8' : '#22c55e');
    sDy.update((T * 0.8 * sp) % 1, cl.engageK > 0.1 && gb.ratio !== 0, warn ? '#ef4444' : '#22c55e', 1);
  }
  return {group: g, update};
}