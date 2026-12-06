// Trạm 1 (3D Cutaway): Khái quát Ô tô & 6 Bố trí Truyền lực (FR, FF, RR, 4WD H O7.1, EV 1 cấp, Xe máy B34).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeClutchState, computeGearboxState} from './kinematics_sim.js';
import {Y0, makeGearX, makeWheelAssy, makePipe, makeFlowStream} from './cad_drv.js';

export function buildLayoutStation() {
  const g = new THREE.Group();
  const yc = Y0 + 0.080;

  // Khung gầm & 4 bánh xe ô tô đặt trên trụ đỡ băng thử (giữ min.y >= Y0)
  const carGrp = new THREE.Group();
  for (const pz of [-0.078, 0.078]) {
    const rail = new THREE.Mesh(rbox(0.68, 0.014, 0.016, 0.003), MAT.dark());
    rail.position.set(0, yc + 0.012, pz); carGrp.add(rail);
  }
  for (const px of [-0.26, 0.26]) {
    const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.24, 12), MAT.steel());
    ax.rotation.x = Math.PI / 2; ax.position.set(px, yc, 0); carGrp.add(ax);
    const ped = new THREE.Mesh(rbox(0.036, yc - Y0 - 0.01, 0.024, 0.003), MAT.anod('#475569'));
    ped.position.set(px, Y0 + (yc - Y0 - 0.01) / 2, 0); carGrp.add(ped);
  }
  const fWh = [], rWh = [];
  for (const px of [-0.26, 0.26]) {
    for (const pz of [-0.125, 0.125]) {
      const w = makeWheelAssy(0.048, 0.025, 'z'); w.position.set(px, yc, pz);
      tagCut(w, 'half_shafts_58'); carGrp.add(w);
      (px < 0 ? fWh : rWh).push(w);
    }
  }
  // Cụm Động cơ cắt mở đặt trước (cho FR/FF/4WD) và đặt sau (cho RR)
  const engBlk = new THREE.Group();
  const eShell = makeCutHousing(0.115, 0.085, 0.074, 0.005, MAT.anod('#dc2626'), {top: false});
  const eHead = new THREE.Mesh(rbox(0.118, 0.018, 0.076, 0.003), MAT.alu()); eHead.position.y = 0.050;
  const ePist = [-0.032, 0, 0.032].map((dx) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.020, 14), MAT.steel());
    p.position.set(dx, 0.008, 0.004); p.userData.keepXray = true; engBlk.add(p); return p;
  });
  engBlk.add(eShell, eHead); markKeepXray(eHead); tagCut(engBlk, 'flywheel_1');
  carGrp.add(engBlk);

  // Ly hợp + Hộp số chính + Hộp số phụ (8) cho FR/RR/4WD
  const clDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.014, 18), MAT.accent());
  clDisc.rotation.z = Math.PI / 2; tagCut(clDisc, 'clutch_disc_2', null, true);
  const gbBox = makeCutHousing(0.105, 0.068, 0.068, 0.005, MAT.anod('#475569'));
  const gbGear = makeGearX(0.020, 0.014, 14, MAT.gold(), 0.005); gbBox.add(gbGear);
  tagCut(gbBox, 'input_shaft_1');
  const tcBox = new THREE.Mesh(rbox(0.062, 0.064, 0.068, 0.005), MAT.anod('#0369a1'));
  tcBox.position.set(0.015, yc + 0.004, 0); tagCut(tcBox, 'transfer_case_8', null, true);
  const ffUnit = new THREE.Mesh(rbox(0.095, 0.066, 0.096, 0.006), MAT.anod('#0284c7'));
  ffUnit.position.set(-0.245, yc, 0); tagCut(ffUnit, 'transaxle_ff', null, true);

  const propMain = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.30, 12), MAT.steel());
  propMain.rotation.z = Math.PI / 2; tagCut(propMain, 'cardan_cross_2', null, true);
  const propFront = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 12), MAT.gold());
  propFront.rotation.z = Math.PI / 2; propFront.position.set(-0.12, yc - 0.008, -0.022);
  tagCut(propFront, 'transfer_case_8', null, true);
  const diffRear = new THREE.Mesh(new THREE.SphereGeometry(0.030, 16, 12), MAT.anod('#334155'));
  diffRear.position.set(0.26, yc, 0); tagCut(diffRear, 'crown_wheel_2', null, true);
  const diffFront = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 10), MAT.anod('#0284c7'));
  diffFront.position.set(-0.26, yc, -0.015); tagCut(diffFront, 'transaxle_ff', null, true);

  // Khối Ô tô điện EV (Pin gầm + Mô-tơ điện sau + Hộp giảm tốc 1 cấp)
  const evPack = new THREE.Group();
  const bat = new THREE.Mesh(rbox(0.34, 0.026, 0.13, 0.005), MAT.anod('#16a34a')); bat.position.set(0, yc + 0.002, 0);
  const inv = new THREE.Mesh(rbox(0.075, 0.032, 0.072, 0.004), MAT.pcb('#1e293b')); inv.position.set(0.14, yc + 0.032, 0);
  const eMot = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.088, 20), MAT.anod('#0284c7'));
  eMot.rotation.x = Math.PI / 2; eMot.position.set(0.25, yc + 0.01, 0);
  evPack.add(bat, inv, eMot); markKeepXray(evPack); tagCut(evPack, 'transaxle_ff');
  carGrp.add(clDisc, gbBox, tcBox, ffUnit, propMain, propFront, diffRear, diffFront, evPack);

  // Mô hình Xe máy (Bài 34 Sách cũ: Động cơ-ly hợp-hộp số vỏ chung + nhông xích ra 1 bánh sau)
  const motoGrp = new THREE.Group();
  const mFrame = new THREE.Mesh(rbox(0.46, 0.020, 0.026, 0.004), MAT.dark()); mFrame.position.set(0, yc + 0.075, 0);
  const mPed = new THREE.Mesh(rbox(0.22, 0.022, 0.075, 0.004), MAT.anod('#334155')); mPed.position.set(-0.02, Y0 + 0.011, 0);
  const mWhF = makeWheelAssy(0.050, 0.020, 'z'); mWhF.position.set(-0.22, yc, 0);
  const mWhR = makeWheelAssy(0.050, 0.024, 'z'); mWhR.position.set(0.22, yc, 0);
  const mCase = makeCutHousing(0.15, 0.084, 0.068, 0.005, MAT.alu()); mCase.position.set(-0.02, yc + 0.015, 0);
  const mClutch = makeGearX(0.024, 0.016, 16, MAT.accent(), 0.006); mClutch.position.set(-0.055, yc + 0.012, 0.006);
  const mSprock = makeGearX(0.018, 0.008, 12, MAT.gold(), 0.005); mSprock.position.set(0.025, yc + 0.008, 0.024);
  const rSprock = makeGearX(0.030, 0.008, 20, MAT.steel(), 0.008); rSprock.position.set(0.22, yc, 0.024);
  const chainTop = makePipe([[0.025, yc + 0.024, 0.024], [0.22, yc + 0.028, 0.024]], 0.0035, MAT.gold(), 12);
  const chainBot = makePipe([[0.025, yc - 0.008, 0.024], [0.22, yc - 0.028, 0.024]], 0.0035, MAT.gold(), 12);
  motoGrp.add(mFrame, mPed, mWhF, mWhR, mCase, mClutch, mSprock, rSprock, chainTop.mesh, chainBot.mesh);
  tagCut(motoGrp, 'clutch_disc_2'); motoGrp.visible = false;

  const flowRear = makePipe([[-0.22, yc + 0.016, 0.02], [-0.04, yc + 0.016, 0.02], [0.25, yc + 0.016, 0.02]], 0.003, MAT.glass('#f97316'), 20);
  const streamRear = makeFlowStream(flowRear.curve, 14, 0.0046, '#f97316');
  const flowFront = makePipe([[0.015, yc + 0.016, -0.02], [-0.25, yc + 0.016, -0.02]], 0.003, MAT.glass('#38bdf8'), 16);
  const streamFront = makeFlowStream(flowFront.curve, 10, 0.0042, '#38bdf8');
  g.add(carGrp, motoGrp, streamRear.mesh, streamFront.mesh);

  function update(S, T) {
    const lm = S.layoutMode || 'fr', isMoto = lm === 'moto', isEv = lm === 'ev';
    const cl = computeClutchState(S), gb = computeGearboxState(S), sp = S.speed || 0.5;
    const wEng = T * ((S.rpm || 2200) / 360) * sp;
    const wOut = gb.ratio === 0 ? 0 : (wEng * cl.engageK) / Math.abs(gb.ratio);
    const dir = gb.isReverse ? -1 : 1;
    carGrp.visible = !isMoto; motoGrp.visible = isMoto;
    if (isMoto) {
      mClutch.rotation.x = wEng; mSprock.rotation.x = wEng * 0.45; rSprock.rotation.x = wOut;
      mWhR.rotation.z = -wOut; mWhF.rotation.z = -wOut;
      streamRear.update((T * 0.7 * sp) % 1, cl.engageK > 0.1, '#f97316', 1);
      streamFront.update(0, false);
      return;
    }
    engBlk.visible = !isEv; evPack.visible = isEv;
    engBlk.position.set(lm === 'rr' ? 0.22 : -0.24, yc + 0.025, 0);
    ePist.forEach((p, i) => { p.position.y = 0.008 + Math.sin(wEng * 2 + i * 2.1) * 0.014; });
    clDisc.visible = !isEv && lm !== 'ff'; clDisc.position.set(lm === 'rr' ? 0.13 : -0.15, yc + 0.012, 0);
    gbBox.visible = !isEv && lm !== 'ff'; gbBox.position.set(lm === 'rr' ? 0.075 : -0.085, yc + 0.012, 0);
    gbGear.rotation.x = wEng * 0.7;
    tcBox.visible = lm === 'awd'; ffUnit.visible = lm === 'ff';
    propMain.visible = lm === 'fr' || lm === 'awd';
    propMain.position.set(lm === 'awd' ? 0.13 : 0.09, yc + 0.008, 0);
    propFront.visible = lm === 'awd'; diffFront.visible = lm === 'ff' || lm === 'awd';
    diffRear.visible = lm !== 'ff';
    fWh.forEach((w) => { w.rotation.z = -wOut * dir; }); rWh.forEach((w) => { w.rotation.z = -wOut * dir; });
    const go = cl.engageK > 0.12 && (gb.ratio !== 0 || isEv);
    streamRear.update((T * 0.75 * sp) % 1, go && lm !== 'ff', isEv ? '#22c55e' : '#f97316', 1);
    streamFront.update((T * 0.75 * sp) % 1, go && (lm === 'ff' || lm === 'awd'), '#38bdf8', 1);
  }
  return {group: g, update};
}
