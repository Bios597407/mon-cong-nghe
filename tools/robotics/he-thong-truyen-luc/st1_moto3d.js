// Mô hình Xe máy số chuẩn kỹ thuật (Sách cũ H34.4): lốp quay tiến +Z hướng mũi xe (-X), nhông xích đồng bộ tích phân dt.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, makeHelix, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylZ, makeGearX, makeWheelAssy, makePipe, makeFlowStream} from './cad_drv.js';

export function buildMotoAssy() {
  const grp = new THREE.Group(), ym = Y0 + 0.068, axF = -0.225, axR = 0.225;

  const base = new THREE.Mesh(rbox(0.56, 0.016, 0.14, 0.004), MAT.dark()); base.position.set(0, Y0 + 0.008, 0);
  const standL = new THREE.Mesh(rbox(0.022, 0.044, 0.046, 0.003), MAT.steel()); standL.position.set(0.02, Y0 + 0.036, -0.022);
  const standR = standL.clone(); standR.position.z = 0.022;
  grp.add(base, standL, standR);

  const wF = makeWheelAssy(0.052, 0.022, 'z', -1); wF.position.set(axF, ym, 0);
  const wR = makeWheelAssy(0.052, 0.028, 'z', 0); wR.position.set(axR, ym, 0);
  // Nhông trước/sau & bộ bánh răng xe máy quay quanh trục Z (trục ngang xe máy)
  const rSprock = makeGearX(0.028, 0.007, 22, MAT.steel(), 0.008); rSprock.geometry.rotateY(-Math.PI / 2); rSprock.position.set(axR, ym, 0.022);
  const drum = cylZ(0.018, 0.018, 0.014, 16, MAT.alu()); drum.position.set(axR, ym, 0.014);

  const fFork = makePipe([[axF, ym, 0], [-0.175, ym + 0.095, 0], [-0.155, ym + 0.135, 0]], 0.0065, MAT.alu(), 12);
  const handle = makePipe([[-0.155, ym + 0.135, -0.048], [-0.155, ym + 0.135, 0.048]], 0.005, MAT.dark(), 10);
  const headLamp = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 12), MAT.gold()); headLamp.position.set(-0.185, ym + 0.118, 0);
  const fFender = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.024, 16, 1, true, Math.PI * 0.72, Math.PI * 0.56), MAT.anod('#dc2626'));
  fFender.rotation.x = Math.PI / 2; fFender.position.set(axF, ym + 0.004, 0);

  const framePipe = makePipe([[-0.165, ym + 0.105, 0], [-0.12, ym + 0.015, 0], [-0.01, ym + 0.008, 0], [0.06, ym + 0.065, 0], [0.21, ym + 0.088, 0]], 0.0075, MAT.anod('#dc2626'), 22);
  const swing = makePipe([[0.04, ym + 0.005, 0], [axR, ym, 0]], 0.007, MAT.anod('#475569'), 10);
  const rShock = makeHelix(0.0095, 0.0018, 5, 0.068, MAT.gold()); rShock.position.set(0.16, ym + 0.012, -0.024); rShock.rotation.z = -0.35;
  const rShock2 = rShock.clone(); rShock2.position.z = 0.024;
  const seat = new THREE.Mesh(rbox(0.155, 0.022, 0.048, 0.010), MAT.dark()); seat.position.set(0.105, ym + 0.088, 0); seat.rotation.z = 0.08;
  const exhaust = makePipe([[-0.07, ym - 0.015, 0.024], [0.04, ym - 0.022, 0.028], [0.23, ym + 0.005, 0.030]], 0.0075, MAT.alu(), 16);

  const engCase = makeCutHousing(0.142, 0.076, 0.060, 0.005, MAT.alu(), {top: true}); engCase.position.set(-0.025, ym + 0.012, 0);
  const cylBlock = makeCutHousing(0.048, 0.056, 0.046, 0.004, MAT.anod('#475569'), {top: false}); cylBlock.rotation.z = -1.05; cylBlock.position.set(-0.092, ym + 0.025, 0);
  const mPist = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.016, 14), MAT.alu()); mPist.rotation.z = -1.05; mPist.position.set(-0.095, ym + 0.028, 0.004);
  const mClutch = makeGearX(0.022, 0.014, 16, MAT.accent(), 0.005); mClutch.geometry.rotateY(-Math.PI / 2); mClutch.position.set(-0.055, ym + 0.012, 0.004);
  const mGb1 = makeGearX(0.018, 0.012, 12, MAT.gold(), 0.005); mGb1.geometry.rotateY(-Math.PI / 2); mGb1.position.set(-0.010, ym + 0.022, 0.004);
  const mGb2 = makeGearX(0.022, 0.012, 16, MAT.steel(), 0.005); mGb2.geometry.rotateY(-Math.PI / 2); mGb2.position.set(-0.010, ym - 0.008, 0.004);
  const fSprock = makeGearX(0.016, 0.008, 12, MAT.gold(), 0.005); fSprock.geometry.rotateY(-Math.PI / 2); fSprock.position.set(0.028, ym + 0.002, 0.022);
  const chainTop = makePipe([[0.028, ym + 0.017, 0.022], [axR, ym + 0.027, 0.022]], 0.0032, MAT.gold(), 12);
  const chainBot = makePipe([[0.028, ym - 0.013, 0.022], [axR, ym - 0.027, 0.022]], 0.0032, MAT.gold(), 12);
  const mFlowPipe = makePipe([[-0.06, ym + 0.012, 0.032], [0.028, ym + 0.008, 0.032], [axR, ym + 0.008, 0.032]], 0.003, MAT.glass('#f97316'), 18);
  const mFlow = makeFlowStream(mFlowPipe.curve, 12, 0.0044, '#f97316');

  grp.add(wF, wR, rSprock, drum, fFork.mesh, handle.mesh, headLamp, fFender, framePipe.mesh, swing.mesh,
    rShock, rShock2, seat, exhaust.mesh, engCase, cylBlock, mPist, mClutch, mGb1, mGb2, fSprock,
    chainTop.mesh, chainBot.mesh, mFlow.mesh);
  markKeepXray(mPist); markKeepXray(mClutch); markKeepXray(mGb1); markKeepXray(mGb2); markKeepXray(fSprock); markKeepXray(rSprock);
  tagCut(grp, 'clutch_disc_2');

  const spin = (aEng, aOut, phase, go) => {
    const s = Math.sin(aEng) * 0.012;
    mPist.position.set(-0.095 - Math.cos(0.52) * s, ym + 0.028 + Math.sin(0.52) * s, 0.004);
    // Xe tiến về trái (-X) -> quay thuận quanh +Z: nhông trước & nhông sau & 2 bánh cùng quay quanh +Z!
    mClutch.rotation.z = aEng; mGb1.rotation.z = -aEng * 0.8; mGb2.rotation.z = aOut;
    fSprock.rotation.z = aOut * (22 / 12); rSprock.rotation.z = aOut;
    wR.rotation.z = aOut; wF.rotation.z = aOut;
    mFlow.update(phase, go, '#f97316', 1);
  };
  return {group: grp, spin};
}