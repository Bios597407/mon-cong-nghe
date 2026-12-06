// Mô hình Xe máy số thực thụ (Sách cũ Bài 34 H34.4 & KNTT tr.120): khung sườn, cổ phốt, phuộc trước/sau, yên, bô, lốc máy cắt dọc & xích tải khép kín.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, makeHelix, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, makeGearX, makeWheelAssy, makePipe, makeFlowStream} from './cad_drv.js';

export function buildMotoAssy() {
  const grp = new THREE.Group();
  const ym = Y0 + 0.068, axF = -0.225, axR = 0.225;

  // Bệ trưng bày có 2 rãnh giữ bánh xe máy đặt khít mặt sàn Y0
  const base = new THREE.Mesh(rbox(0.56, 0.016, 0.14, 0.004), MAT.dark()); base.position.set(0, Y0 + 0.008, 0);
  const standL = new THREE.Mesh(rbox(0.022, 0.044, 0.046, 0.003), MAT.steel()); standL.position.set(0.02, Y0 + 0.036, -0.022);
  const standR = standL.clone(); standR.position.z = 0.022;
  grp.add(base, standL, standR);

  // Bánh trước (phanh đĩa) & Bánh sau (nhông tải 22 răng)
  const wF = makeWheelAssy(0.052, 0.020, 'z', -1); wF.position.set(axF, ym, 0);
  const wR = makeWheelAssy(0.052, 0.026, 'z', 0); wR.position.set(axR, ym, 0);
  const rSprock = makeGearX(0.028, 0.007, 22, MAT.steel(), 0.008); rSprock.position.set(axR, ym, 0.022);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.014, 16), MAT.alu());
  drum.rotation.x = Math.PI / 2; drum.position.set(axR, ym, 0.014);

  // Phuộc ống lồng trước + Cổ phốt + Ghi-đông tay lái + Đèn pha
  const fFork = makePipe([[axF, ym, 0], [-0.175, ym + 0.095, 0], [-0.155, ym + 0.135, 0]], 0.0065, MAT.alu(), 12);
  const handle = makePipe([[-0.155, ym + 0.135, -0.048], [-0.155, ym + 0.135, 0.048]], 0.005, MAT.dark(), 10);
  const headLamp = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 12), MAT.gold()); headLamp.position.set(-0.185, ym + 0.118, 0);
  const fFender = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.022, 16, 1, true, Math.PI * 0.72, Math.PI * 0.56), MAT.anod('#dc2626'));
  fFender.rotation.x = Math.PI / 2; fFender.position.set(axF, ym + 0.004, 0);

  // Khung sườn underbone + Gấp sau + Cặp phuộc lò xo sau + Yên xe + Ống xả
  const framePipe = makePipe([[-0.165, ym + 0.105, 0], [-0.12, ym + 0.015, 0], [-0.01, ym + 0.008, 0], [0.06, ym + 0.065, 0], [0.21, ym + 0.088, 0]], 0.0075, MAT.anod('#dc2626'), 22);
  const swing = makePipe([[0.04, ym + 0.005, 0], [axR, ym, 0]], 0.007, MAT.anod('#475569'), 10);
  const rShock = makeHelix(0.0095, 0.0018, 5, 0.068, MAT.gold()); rShock.position.set(0.16, ym + 0.012, -0.024); rShock.rotation.z = -0.35;
  const rShock2 = rShock.clone(); rShock2.position.z = 0.024;
  const seat = new THREE.Mesh(rbox(0.155, 0.022, 0.048, 0.010), MAT.dark()); seat.position.set(0.105, ym + 0.088, 0); seat.rotation.z = 0.08;
  const exhaust = makePipe([[-0.07, ym - 0.015, 0.024], [0.04, ym - 0.022, 0.028], [0.23, ym + 0.005, 0.030]], 0.0075, MAT.alu(), 16);

  // Cụm Động cơ – Ly hợp – Hộp số đúc chung vỏ cắt dọc (giữa khung) + Xích tải 1 bánh sau
  const engCase = makeCutHousing(0.142, 0.076, 0.060, 0.005, MAT.alu(), {top: true});
  engCase.position.set(-0.025, ym + 0.012, 0);
  const cylBlock = makeCutHousing(0.048, 0.056, 0.046, 0.004, MAT.anod('#475569'), {top: false});
  cylBlock.rotation.z = -1.05; cylBlock.position.set(-0.092, ym + 0.025, 0);
  const mPist = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.016, 14), MAT.alu());
  mPist.rotation.z = -1.05; mPist.position.set(-0.095, ym + 0.028, 0.004);
  const mClutch = makeGearX(0.022, 0.014, 16, MAT.accent(), 0.005); mClutch.position.set(-0.055, ym + 0.012, 0.004);
  const mGb1 = makeGearX(0.018, 0.012, 12, MAT.gold(), 0.005); mGb1.position.set(-0.010, ym + 0.022, 0.004);
  const mGb2 = makeGearX(0.022, 0.012, 16, MAT.steel(), 0.005); mGb2.position.set(-0.010, ym - 0.008, 0.004);
  const fSprock = makeGearX(0.016, 0.008, 12, MAT.gold(), 0.005); fSprock.position.set(0.028, ym + 0.002, 0.022);
  const chainTop = makePipe([[0.028, ym + 0.017, 0.022], [axR, ym + 0.027, 0.022]], 0.0032, MAT.gold(), 12);
  const chainBot = makePipe([[0.028, ym - 0.013, 0.022], [axR, ym - 0.027, 0.022]], 0.0032, MAT.gold(), 12);
  const mFlowPipe = makePipe([[-0.06, ym + 0.012, 0.032], [0.028, ym + 0.008, 0.032], [axR, ym + 0.008, 0.032]], 0.003, MAT.glass('#f97316'), 18);
  const mFlow = makeFlowStream(mFlowPipe.curve, 12, 0.0044, '#f97316');

  grp.add(wF, wR, rSprock, drum, fFork.mesh, handle.mesh, headLamp, fFender, framePipe.mesh, swing.mesh,
    rShock, rShock2, seat, exhaust.mesh, engCase, cylBlock, mPist, mClutch, mGb1, mGb2, fSprock,
    chainTop.mesh, chainBot.mesh, mFlow.mesh);
  markKeepXray(mPist); markKeepXray(mClutch); markKeepXray(mGb1); markKeepXray(mGb2); markKeepXray(fSprock); markKeepXray(rSprock);
  tagCut(grp, 'clutch_disc_2');

  const spin = (wEng, wOut, phase, go) => {
    const s = Math.sin(wEng * 2) * 0.012;
    mPist.position.set(-0.095 - Math.cos(0.52) * s, ym + 0.028 + Math.sin(0.52) * s, 0.004);
    mClutch.rotation.x = wEng; mGb1.rotation.x = wEng * 0.8; mGb2.rotation.x = -wOut;
    fSprock.rotation.x = wOut * 1.4; rSprock.rotation.x = wOut;
    wR.rotation.z = -wOut; wF.rotation.z = -wOut;
    mFlow.update(phase, go, '#f97316', 1);
  };
  return {group: grp, spin};
}