// Mô hình Xe máy số chuẩn kỹ thuật (Sách cũ H34.4): lốp quay tiến +Z hướng mũi xe (-X), nhông xích đồng bộ tích phân dt.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutHousing, makeHelix, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {rangZ, theoTru, huongZ} from '../kit/banh_rang.js';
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
  const rSprock = makeGearX(0.028, 0.006, 28, MAT.steel(), 0.008); rSprock.geometry.rotateY(-Math.PI / 2); rSprock.position.set(axR, ym, 0.024);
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
  // Dòng truyền: trục khuỷu → cặp sơ cấp 16–40 → li hợp, trục vào → cặp số 21–35 (chỉ vẽ một cặp) → trục ra, đĩa xích 14 → xích → đĩa xích 28
  const K = [-0.060, ym + 0.006], C = [-0.060 + 0.028 * Math.cos(0.22), ym + 0.006 + 0.028 * Math.sin(0.22)], mS = 0.0013, dS = mS * 28, B = [C[0] + dS * Math.cos(-0.22), C[1] + dS * Math.sin(-0.22)], NG = 1.05, dir = [-Math.sin(NG), Math.cos(NG)], RK = 0.0085, LT = 0.034;
  const cylBlock = makeCutHousing(0.046, 0.054, 0.046, 0.004, MAT.anod('#475569'), {top: false}); cylBlock.rotation.z = NG; cylBlock.position.set(K[0] + dir[0] * 0.042, K[1] + dir[1] * 0.042, 0);
  const mPist = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.014, 14), MAT.alu()); mPist.rotation.z = NG;
  const tdG = rbox(0.0045, LT, 0.0045, 0.001); tdG.translate(0, LT / 2, 0); const mRod = new THREE.Mesh(tdG, MAT.gold());
  const mCrank = new THREE.Group(); mCrank.position.set(K[0], K[1], 0); const mChot = cylZ(0.0030, 0.0030, 0.012, 10, MAT.gold()); mChot.position.y = RK; const mMa = new THREE.Mesh(rbox(0.010, RK + 0.012, 0.004, 0.001), MAT.steel()); mMa.position.set(0, RK / 2, -0.007); const mTk = cylZ(0.0038, 0.0038, 0.030, 12, MAT.steel()); mTk.position.z = 0.004;
  const mBrK = rangZ(16, 0.001, 0.008, MAT.gold(), 0.0035); mBrK.position.z = 0.014; mCrank.add(mChot, mMa, mTk, mBrK);
  const mClutch = rangZ(40, 0.001, 0.008, MAT.accent(), 0.005); mClutch.position.set(C[0], C[1], 0.014);
  const mGb1 = rangZ(21, mS, 0.008, MAT.gold(), 0.005); mGb1.position.set(C[0], C[1], 0.000); const mTv = cylZ(0.005, 0.005, 0.040, 12, MAT.steel()); mTv.position.set(C[0], C[1], 0.004);
  const mGb2 = rangZ(35, mS, 0.008, MAT.steel(), 0.005); mGb2.position.set(B[0], B[1], 0.000); const mTr = cylZ(0.005, 0.005, 0.044, 12, MAT.steel()); mTr.position.set(B[0], B[1], 0.008);
  const fSprock = makeGearX(0.014, 0.006, 14, MAT.gold(), 0.005); fSprock.geometry.rotateY(-Math.PI / 2); fSprock.position.set(B[0], B[1], 0.024);
  // Xích ôm hai đĩa theo hai tiếp tuyến ngoài
  const dX = Math.hypot(axR - B[0], ym - B[1]), nX = Math.atan2(ym - B[1], axR - B[0]), ph = Math.acos((0.0145 - 0.0285) / dX), tiep = (s) => { const a = nX + s * ph; return [[B[0] + Math.cos(a) * 0.0145, B[1] + Math.sin(a) * 0.0145, 0.024], [axR + Math.cos(a) * 0.0285, ym + Math.sin(a) * 0.0285, 0.024]]; };
  const chainTop = makePipe(tiep(1), 0.0028, MAT.gold(), 12), chainBot = makePipe(tiep(-1), 0.0028, MAT.gold(), 12);
  const mFlowPipe = makePipe([[-0.06, ym + 0.012, 0.032], [0.028, ym + 0.008, 0.032], [axR, ym + 0.008, 0.032]], 0.003, MAT.glass('#f97316'), 18);
  const mFlow = makeFlowStream(mFlowPipe.curve, 12, 0.0044, '#f97316');

  grp.add(wF, wR, rSprock, drum, fFork.mesh, handle.mesh, headLamp, fFender, framePipe.mesh, swing.mesh,
    rShock, rShock2, seat, exhaust.mesh, engCase, cylBlock, mPist, mRod, mCrank, mClutch, mGb1, mTv, mGb2, mTr, fSprock,
    chainTop.mesh, chainBot.mesh, mFlow.mesh);
  markKeepXray(mPist); markKeepXray(mCrank); markKeepXray(mRod); markKeepXray(mClutch); markKeepXray(mGb1); markKeepXray(mGb2); markKeepXray(fSprock); markKeepXray(rSprock);
  tagCut(grp, 'clutch_disc_2');

  const spin = (aEng, aOut, phase, go) => {
    // Trục khuỷu quay thuận +Z; qua hai lần ăn khớp ngoài thì đĩa xích, bánh sau cũng quay thuận +Z: xe tiến về trái (−X)
    const px = -Math.sin(aEng) * RK, py = Math.cos(aEng) * RK, doc = px * dir[0] + py * dir[1], ngang = px * dir[1] - py * dir[0], t = doc + Math.sqrt(LT * LT - ngang * ngang), Px = K[0] + dir[0] * t, Py = K[1] + dir[1] * t;
    mCrank.rotation.z = aEng; mRod.position.set(K[0] + px, K[1] + py, 0); mRod.rotation.z = Math.atan2(-(Px - K[0] - px), Py - K[1] - py); mPist.position.set(Px, Py, 0);
    mClutch.rotation.z = theoTru(aEng, 16, 40, huongZ(...K, ...C)); mGb2.rotation.z = aOut; mGb1.rotation.z = theoTru(aOut, 35, 21, huongZ(...B, ...C)); mTr.rotation.z = fSprock.rotation.z = aOut;
    const bx = (aOut * 14) / 28; rSprock.rotation.z = bx; wR.rotation.z = bx; wF.rotation.z = bx;
    mFlow.update(phase, go, '#f97316', 1);
  };
  return {group: grp, spin, TI: (16 / 40) * (21 / 35), bo: {mCrank, mRod, mPist, mBrK, mClutch, mGb1, mGb2, fSprock, rSprock, wR, wF, K, C, B, dir, RK, LT, mS}};
}