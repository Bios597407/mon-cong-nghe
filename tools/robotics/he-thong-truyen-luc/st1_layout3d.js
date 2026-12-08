// Trạm 1 (3D Cutaway CAD chuẩn kỹ thuật): Ô tô khung gầm chữ H + 4 treo lò xo + 5 cấu hình (FR, FF, RR, 4WD, EV) + Xe máy (0% Euler, bánh lăn tiến +Z).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, makeCutCylChamber, makeHelix, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeClutchState, computeGearboxState} from './kinematics_sim.js';
import {Y0, cylX, cylZ, makeGearX, makeWheelAssy, makeEngineCut, makeUJointFork, makeSpiderCross, makeCarSilhouette, makePipe, makeFlowStream} from './cad_drv.js';
import {buildMotoAssy} from './st1_moto3d.js';

export function buildLayoutStation() {
  const g = new THREE.Group(), yc = Y0 + 0.068, axF = -0.245, axR = 0.245;
  const carGrp = new THREE.Group();

  const liftPad = new THREE.Mesh(rbox(0.62, 0.012, 0.14, 0.004), MAT.dark()); liftPad.position.set(0, Y0 + 0.006, 0); carGrp.add(liftPad);
  for (const pz of [-0.072, 0.072]) {
    const rail = new THREE.Mesh(rbox(0.68, 0.014, 0.015, 0.003), MAT.dark()); rail.position.set(0, yc + 0.010, pz); carGrp.add(rail);
  }
  for (const cx of [-0.33, -0.14, 0.05, 0.33]) {
    const xm = new THREE.Mesh(rbox(0.015, 0.013, 0.158, 0.003), MAT.anod('#334155')); xm.position.set(cx, yc + 0.008, 0); carGrp.add(xm);
  }
  for (const px of [axF, axR]) {
    const ped = new THREE.Mesh(rbox(0.036, yc - Y0 - 0.008, 0.088, 0.004), MAT.anod('#475569'));
    ped.position.set(px, Y0 + (yc - Y0 + 0.004) / 2, 0); carGrp.add(ped);
    const ax = cylZ(0.007, 0.007, 0.25, 12, MAT.steel()); ax.position.set(px, yc, 0); carGrp.add(ax);
    for (const pz of [-0.072, 0.072]) {
      const sp = makeHelix(0.008, 0.0018, 4, 0.030, MAT.gold()); sp.position.set(px, yc + 0.015, pz); carGrp.add(sp);
    }
  }
  const fWh = [], rWh = [];
  for (const px of [axF, axR]) {
    for (const pz of [-0.130, 0.130]) {
      const w = makeWheelAssy(0.054, 0.032, 'z', pz > 0 ? -1 : 1); w.position.set(px, yc, pz);
      tagCut(w, 'half_shafts_58'); carGrp.add(w); (px < 0 ? fWh : rWh).push(w);
    }
  }
  const carShell = makeCarSilhouette(false); carShell.position.set(0, yc - 0.016, 0); carGrp.add(carShell);

  const eng = makeEngineCut(4, 0.90); eng.group.position.set(-0.20, yc + 0.028, 0);
  const bell = new THREE.Group();
  const bellShell = makeCutCylChamber(0.032, 0.026, 0.036, MAT.anod('#475569'), Math.PI * 0.28, Math.PI * 1.44);
  bellShell.rotation.z = -Math.PI / 2; bell.add(bellShell);
  const clDisc = cylX(0.022, 0.022, 0.008, 20, MAT.accent()); bell.add(clDisc); tagCut(bell, 'clutch_disc_2', null, true);

  const gbBox = new THREE.Group();
  const gbShell = makeCutHousing(0.095, 0.062, 0.060, 0.0045, MAT.anod('#475569'), {top: false});
  const gbCap = new THREE.Mesh(rbox(0.096, 0.010, 0.060, 0.002), MAT.alu()); gbCap.position.y = 0.034;
  const gbShaft = cylX(0.005, 0.005, 0.115, 12, MAT.steel()); gbShaft.position.y = 0.006;
  const gbGears = [-0.024, 0, 0.024].map((gx, i) => {
    const gr = makeGearX(0.015 + i * 0.003, 0.010, 12 + i * 2, i === 0 ? MAT.gold() : MAT.steel(), 0.005); gr.position.set(gx, 0.006, 0); return gr;
  });
  gbBox.add(gbShell, gbCap, gbShaft, ...gbGears); markKeepXray(gbBox); tagCut(gbBox, 'input_shaft_1');

  const tcBox = new THREE.Group(); tcBox.position.set(0.028, yc + 0.008, 0);
  const tcShell = makeCutHousing(0.056, 0.058, 0.062, 0.0045, MAT.anod('#0369a1'), {top: true});
  const tcG1 = makeGearX(0.016, 0.010, 14, MAT.gold(), 0.005); tcG1.position.y = 0.008;
  const tcG2 = makeGearX(0.016, 0.010, 14, MAT.alu(), 0.005); tcG2.position.set(0, -0.010, -0.012);
  tcBox.add(tcShell, tcG1, tcG2); markKeepXray(tcBox); tagCut(tcBox, 'transfer_case_8');

  const ffUnit = new THREE.Group(); ffUnit.position.set(-0.238, yc + 0.008, 0.044);
  const ffShell = makeCutHousing(0.074, 0.056, 0.068, 0.0045, MAT.anod('#0284c7'), {top: true});
  const ffG1 = makeGearX(0.018, 0.012, 14, MAT.gold(), 0.005); ffG1.position.set(-0.012, 0.008, 0);
  const ffG2 = makeGearX(0.022, 0.012, 16, MAT.alu(), 0.005); ffG2.position.set(0.014, -0.006, 0);
  ffUnit.add(ffShell, ffG1, ffG2); markKeepXray(ffUnit); tagCut(ffUnit, 'transaxle_ff');

  const propGrp = new THREE.Group(); propGrp.position.set(0, yc + 0.008, 0);
  const pBar = cylX(0.0065, 0.0065, 0.25, 14, MAT.steel());
  const pU1 = makeUJointFork(0.012, 0, false, MAT.dark()); pU1.position.x = -0.125;
  const pC1 = makeSpiderCross(0.012); pC1.position.x = -0.120;
  const pU2 = makeUJointFork(0.012, 0, true, MAT.dark()); pU2.position.x = 0.125;
  const pC2 = makeSpiderCross(0.012); pC2.position.x = 0.120;
  propGrp.add(pBar, pU1, pC1, pU2, pC2); tagCut(propGrp, 'cardan_cross_2', null, true);

  const propFront = cylX(0.0055, 0.0055, 0.25, 12, MAT.gold()); propFront.position.set(-0.11, yc - 0.006, -0.024); tagCut(propFront, 'transfer_case_8', null, true);
  const diffRear = makeCutCylChamber(0.034, 0.027, 0.056, MAT.anod('#334155'), Math.PI * 0.25, Math.PI * 1.48); diffRear.rotation.z = Math.PI / 2; diffRear.position.set(axR, yc, 0);
  const drCrown = makeGearX(0.024, 0.010, 18, MAT.anod('#1d4ed8'), 0.006); drCrown.geometry.rotateY(-Math.PI / 2); drCrown.position.set(axR - 0.008, yc, 0);
  const diffFront = makeCutCylChamber(0.028, 0.022, 0.048, MAT.anod('#0284c7'), Math.PI * 0.25, Math.PI * 1.48); diffFront.rotation.z = Math.PI / 2; diffFront.position.set(axF, yc, -0.018);
  tagCut(diffRear, 'crown_wheel_2', null, true); tagCut(drCrown, 'crown_wheel_2', null, true); tagCut(diffFront, 'transaxle_ff', null, true);

  const evPack = new THREE.Group();
  const bat = new THREE.Mesh(rbox(0.36, 0.024, 0.135, 0.005), MAT.anod('#16a34a')); bat.position.set(-0.02, yc + 0.004, 0);
  const inv = new THREE.Mesh(rbox(0.075, 0.028, 0.075, 0.004), MAT.alu()); inv.position.set(0.14, yc + 0.032, 0);
  const motShell = makeCutCylChamber(0.036, 0.029, 0.088, MAT.anod('#0284c7'), Math.PI * 0.25, Math.PI * 1.48); motShell.rotation.x = Math.PI / 2; motShell.position.set(axR - 0.025, yc + 0.006, 0);
  const motCore = makeCutCylChamber(0.027, 0.016, 0.074, MAT.glossy('#b45309'), Math.PI * 0.28, Math.PI * 1.42); motCore.rotation.x = Math.PI / 2; motCore.position.set(axR - 0.025, yc + 0.006, 0);
  evPack.add(bat, inv, motShell, motCore); markKeepXray(evPack); tagCut(evPack, 'transaxle_ff');

  carGrp.add(eng.group, bell, gbBox, tcBox, ffUnit, propGrp, propFront, diffRear, drCrown, diffFront, evPack);
  const moto = buildMotoAssy(); moto.group.visible = false;

  const flowR = makePipe([[-0.20, yc + 0.016, 0.026], [0.02, yc + 0.016, 0.026], [axR, yc + 0.016, 0.026]], 0.003, MAT.glass('#f97316'), 20);
  const streamR = makeFlowStream(flowR.curve, 14, 0.0046, '#f97316');
  const flowF = makePipe([[0.028, yc + 0.014, -0.026], [axF, yc + 0.014, -0.026]], 0.003, MAT.glass('#38bdf8'), 16);
  const streamF = makeFlowStream(flowF.curve, 10, 0.0042, '#38bdf8');
  const flowFF = makePipe([[-0.215, yc + 0.032, -0.030], [-0.238, yc + 0.022, 0.044], [axF, yc + 0.016, -0.018], [axF, yc + 0.016, -0.105]], 0.003, MAT.glass('#38bdf8'), 18);
  const streamFF = makeFlowStream(flowFF.curve, 9, 0.0044, '#0284c7');
  const flowRR = makePipe([[0.165, yc + 0.032, 0.026], [0.032, yc + 0.022, 0.026], [axR, yc + 0.016, 0.026]], 0.003, MAT.glass('#f97316'), 18);
  const streamRR = makeFlowStream(flowRR.curve, 10, 0.0044, '#f97316');
  const flowEV = makePipe([[-0.12, yc + 0.022, 0.026], [0.14, yc + 0.038, 0.026], [axR, yc + 0.016, 0.026]], 0.003, MAT.glass('#22c55e'), 18);
  const streamEV = makeFlowStream(flowEV.curve, 12, 0.0046, '#22c55e');
  g.add(carGrp, moto.group, streamR.mesh, streamF.mesh, streamFF.mesh, streamRR.mesh, streamEV.mesh);
  g.userData = {streamR, streamF, streamFF, streamRR, streamEV};

  let aEng = 0, aOut = 0;
  function update(S, T, dt = 0.016) {
    const lm = S.layoutMode || 'fr', isM = lm === 'moto', isEv = lm === 'ev';
    const cl = computeClutchState(S), gb = computeGearboxState(S), sp = S.speed || 0.5, kdt = S.auto ? dt : 0;
    const wEng = ((S.rpm || 2200) / 160) * sp, dir = gb.isReverse ? -1 : 1;
    const wOut = gb.ratio === 0 ? 0 : (wEng * cl.engageK) / Math.abs(gb.ratio) * dir;
    aEng += wEng * kdt; aOut += wOut * kdt;
    const go = cl.engageK > 0.12 && (gb.ratio !== 0 || isEv), ph = (T * 0.75 * sp) % 1;
    carGrp.visible = !isM; moto.group.visible = isM;
    if (isM) {
      moto.spin(aEng, aOut, (T * 0.7 * sp) % 1, cl.engageK > 0.1);
      [streamR, streamF, streamFF, streamRR, streamEV].forEach((s) => s.update(0, false));
      return;
    }
    eng.group.visible = !isEv; evPack.visible = isEv;
    eng.group.position.set(lm === 'rr' ? 0.165 : lm === 'ff' ? -0.220 : -0.205, yc + 0.028, lm === 'ff' ? -0.032 : 0);
    eng.group.rotation.y = lm === 'ff' ? Math.PI / 2 : 0; eng.spin(aEng);
    bell.visible = !isEv && lm !== 'ff'; bell.position.set(lm === 'rr' ? 0.088 : -0.125, yc + 0.010, 0); clDisc.rotation.x = aEng;
    gbBox.visible = !isEv && lm !== 'ff'; gbBox.position.set(lm === 'rr' ? 0.032 : -0.062, yc + 0.010, 0);
    gbShaft.rotation.x = aOut; gbGears.forEach((m) => { m.rotation.x = aEng * 0.7; });
    tcBox.visible = lm === 'awd'; ffUnit.visible = lm === 'ff'; ffG1.rotation.x = aEng * 0.8; ffG2.rotation.x = -aOut;
    propGrp.visible = lm === 'fr' || lm === 'awd'; propGrp.position.x = lm === 'awd' ? 0.138 : 0.112; propGrp.scale.x = lm === 'awd' ? 0.72 : 1.0;
    propGrp.rotation.x = aOut; propFront.rotation.x = aOut;
    propFront.visible = lm === 'awd'; diffFront.visible = lm === 'ff' || lm === 'awd'; diffRear.visible = lm !== 'ff'; drCrown.visible = lm !== 'ff';
    // Đầu xe ở -X -> xe tiến quay bánh thuận quanh +Z!
    drCrown.rotation.z = aOut; fWh.forEach((w) => { w.rotation.z = aOut; }); rWh.forEach((w) => { w.rotation.z = aOut; });
    streamR.update(ph, go && (lm === 'fr' || lm === 'awd'), '#f97316', 1);
    streamF.update(ph, go && lm === 'awd', '#38bdf8', 1);
    streamFF.update(ph, go && lm === 'ff', '#0284c7', 1);
    streamRR.update(ph, go && lm === 'rr', '#f97316', 1);
    streamEV.update(ph, go && isEv, '#22c55e', 1);
  }
  return {group: g, update};
}