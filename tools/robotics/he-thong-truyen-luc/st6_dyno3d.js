// Trạm 6 (3D Cutaway CAD chuẩn kỹ thuật): Băng thử Dyno (0% Euler, bánh tiến +Z kéo con lăn quay ngược -Z, tích phân góc dt).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, makeCutCylChamber, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {rangX, rangCon, theoRang} from '../kit/banh_rang.js';
import {computeClutchState, computeGearboxState, computeVehicleMetrics} from './kinematics_sim.js';
import {Y0, cylX, cylZ, makeGearX, makeWheelAssy, makeEngineCut, makePipe, makeFlowStream} from './cad_drv.js';

export function buildDynoStation() {
  const g = new THREE.Group(), yc = 0.092;
  const rampPivot = new THREE.Group(); rampPivot.position.set(0.30, Y0, 0);
  const deck = new THREE.Mesh(rbox(0.68, 0.016, 0.26, 0.004), MAT.anod('#334155')); deck.position.set(-0.33, 0.010, 0); deck.receiveShadow = true;
  const rail = new THREE.Mesh(rbox(0.56, 0.012, 0.072, 0.003), MAT.dark()); rail.position.set(-0.35, 0.024, 0);
  rampPivot.add(deck, rail);

  const eng = makeEngineCut(3, 0.88); eng.group.position.set(-0.56, yc + 0.0144, 0);
  const bell = makeCutCylChamber(0.032, 0.026, 0.034, MAT.anod('#475569'), Math.PI * 0.28, Math.PI * 1.44);
  bell.rotation.z = -Math.PI / 2; bell.position.set(-0.482, yc, 0);
  const clDisc = cylX(0.022, 0.022, 0.008, 18, MAT.accent()); clDisc.position.set(-0.482, yc, 0);

  const gbBox = makeCutHousing(0.115, 0.072, 0.068, 0.005, MAT.anod('#475569'), {top: false}); gbBox.position.set(-0.388, yc, 0);
  const gbCap = new THREE.Mesh(rbox(0.116, 0.010, 0.068, 0.002), MAT.alu()); gbCap.position.set(-0.388, yc + 0.040, 0);
  const gbSh = cylX(0.005, 0.005, 0.14, 12, MAT.steel()); gbSh.position.set(-0.388, yc, 0);
  const gbGears = [-0.032, 0, 0.032].map((dx, i) => {
    const gr = rangX(12 + i * 3, 0.0024, 0.011, i === 0 ? MAT.gold() : MAT.steel(), 0.005); gr.position.set(-0.388 + dx, yc, 0); return gr;
  });

  const prop = cylX(0.0055, 0.0055, 0.205, 12, MAT.steel()); prop.position.set(-0.222, yc, 0);
  const rearDiff = makeCutCylChamber(0.038, 0.030, 0.058, MAT.anod('#334155'), Math.PI * 0.25, Math.PI * 1.48);
  rearDiff.rotation.z = Math.PI / 2; rearDiff.position.set(-0.085, yc, 0);
  const mY = 0.050 / 41, crownDy = rangCon({z: 41, zDoi: 10, m: mY, b: 0.010, truc: [0, 0, 1], goc: [0, 1, 0], lo: 0.0092, mat: MAT.anod('#1d4ed8')}); crownDy.position.set(-0.085, yc, 0);
  const pinDy = rangCon({z: 10, zDoi: 41, m: mY, b: 0.010, truc: [-1, 0, 0], goc: [0, 1, 0], lo: 0.0018, lung: 0.010, mat: MAT.gold()}); pinDy.position.set(-0.085, yc, 0);
  const rearAx = cylZ(0.009, 0.009, 0.22, 14, MAT.steel()); rearAx.position.set(-0.085, yc, 0);
  const rWhL = makeWheelAssy(0.052, 0.030, 'z', 1); rWhL.position.set(-0.085, yc, -0.100);
  const rWhR = makeWheelAssy(0.052, 0.030, 'z', -1); rWhR.position.set(-0.085, yc, 0.100);
  // Con lăn thép dùng cylZ -> quay thuận nghịch chuẩn quanh trục Z (ngược chiều bánh xe tiếp xúc phía trên!)
  const roller1 = cylZ(0.017, 0.017, 0.24, 18, MAT.alu()); roller1.position.set(-0.120, 0.034, 0);
  const roller2 = cylZ(0.017, 0.017, 0.24, 18, MAT.alu()); roller2.position.set(-0.050, 0.034, 0);
  const dynoBox = new THREE.Mesh(rbox(0.045, 0.034, 0.048, 0.003), MAT.anod('#0284c7')); dynoBox.position.set(-0.120, 0.034, 0.122);
  markKeepXray(rampPivot); tagCut(rampPivot, 'dyno_rollers');
  rampPivot.add(eng.group, bell, clDisc, gbBox, gbCap, gbSh, ...gbGears, prop, rearDiff, crownDy, pinDy, rearAx, rWhL, rWhR, roller1, roller2, dynoBox);

  const hydBase = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.012, 16), MAT.anod('#0369a1')); hydBase.position.set(-0.16, Y0 + 0.006, 0);
  const hydRod = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.12, 12), MAT.steel()); hydRod.position.set(-0.16, Y0 + 0.030, 0);
  const post = new THREE.Mesh(rbox(0.032, 0.185, 0.036, 0.004), MAT.anod('#1e293b')); post.position.set(0.295, Y0 + 0.092, -0.09);
  const ledSafe = new THREE.Mesh(new THREE.SphereGeometry(0.015, 14, 12), new THREE.MeshStandardMaterial({color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.5}));
  ledSafe.position.set(0.295, Y0 + 0.195, -0.09); ledSafe.userData.keepXray = true; ledSafe.userData.dynMat = true;
  const pDy = makePipe([[-0.56, yc + 0.026, 0.026], [-0.38, yc + 0.026, 0.026], [-0.085, yc + 0.026, 0.026]], 0.003, MAT.glass('#22c55e'), 16);
  const sDy = makeFlowStream(pDy.curve, 12, 0.0044, '#22c55e');
  rampPivot.add(sDy.mesh);
  tagCut(post, 'dyno_rollers'); g.add(rampPivot, hydBase, hydRod, post, ledSafe);
  const G = {eng: 0, vao: 0, ra: 0, bx: 0};
  g.userData = {rampPivot, hydRod, ledSafe, eng, rWhL, roller1, roller2, prop, crownDy, pinDy, clDisc, gbSh, gbGears, G};
  function update(S, T, dt = 0.016) {
    const cl = computeClutchState(S), gb = computeGearboxState(S), vm = computeVehicleMetrics(S), sp = S.speed || 0.5, kdt = S.auto ? dt : 0;
    const tiltRad = Math.atan((vm.gradePct || 0) / 100);
    rampPivot.rotation.z = -tiltRad * 0.72;
    const liftH = Math.max(0.014, 0.006 + Math.sin(tiltRad * 0.72) * 0.46);
    hydRod.scale.y = liftH / 0.12; hydRod.position.y = Y0 + 0.010 + liftH * 0.5;
    const lug = vm.stalled ? 0.18 : 1.0, activeCl = gb.isAt ? (S.brakeHold || gb.ratio === 0 ? 0 : 1) : cl.engageK;
    const wEng = ((S.rpm || 2200) / 150) * sp * (vm.stalled ? 0.35 : 1), dir = gb.isReverse ? -1 : 1;
    // Li hợp đang đóng, đã vào số thì động cơ, trục ra và bánh xe khoá theo tỉ số truyền, kể cả lúc máy đuối
    G.eng += wEng * kdt; G.vao += wEng * activeCl * kdt; if (gb.ratio !== 0) G.ra += ((wEng * activeCl) / Math.abs(gb.ratio)) * dir * kdt; G.bx = theoRang(G.ra, 10, 1, Math.PI / 2, 41, 1, Math.PI / 2);
    eng.spin(G.eng); eng.group.rotation.x = vm.stalled ? Math.sin(T * 28) * 0.032 : 0;
    clDisc.rotation.x = G.vao; gbSh.rotation.x = G.ra; gbGears.forEach((m) => { m.rotation.x = G.ra; });
    prop.rotation.x = G.ra; pinDy.rotation.x = G.ra; crownDy.rotation.z = G.bx; rearAx.rotation.z = G.bx;
    rWhL.rotation.z = G.bx; rWhR.rotation.z = G.bx;
    roller1.rotation.z = -G.bx * (52 / 17); roller2.rotation.z = -G.bx * (52 / 17);
    const warn = !!S.grindWarn || vm.stalled;
    const col = warn ? '#ef4444' : (gb.gear === 'N' || (gb.isAt && gb.atPos === 'P')) ? '#38bdf8' : '#22c55e';
    ledSafe.material.color.set(col); ledSafe.material.emissive.set(col);
    sDy.update((T * 0.8 * sp * lug) % 1, activeCl > 0.1 && gb.ratio !== 0, warn ? '#ef4444' : '#22c55e', 1);
  }
  return {group: g, update};
}