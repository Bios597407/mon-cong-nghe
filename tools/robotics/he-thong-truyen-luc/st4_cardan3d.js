// Trạm 4 (3D Cutaway CAD): Truyền lực Các-đăng 2 khớp chữ thập & Khớp trượt then hoa (7) (Cánh Diều H24.9 & Sách cũ H33.5).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutCylChamber, makeFlange, makeHelix, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeCardanState, computeDiffState} from './kinematics_sim.js';
import {Y0, makeGearX, makeUJointCross, makePipe, makeFlowStream} from './cad_drv.js';

export function buildCardanStation() {
  const g = new THREE.Group();
  const y1 = Y0 + 0.195;

  // 1. Bên trái (x = -0.26): Đuôi hộp số cố định trên khung xe + Mặt bích (1) + Khớp chữ thập (2)
  const benchL = new THREE.Mesh(rbox(0.16, 0.016, 0.18, 0.004), MAT.dark()); benchL.position.set(-0.27, Y0 + 0.008, 0); g.add(benchL);
  const frameL = new THREE.Mesh(rbox(0.085, 0.155, 0.11, 0.005), MAT.anod('#475569')); frameL.position.set(-0.28, Y0 + 0.092, 0); g.add(frameL);
  const outStub = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.075, 16), MAT.steel());
  outStub.rotation.z = Math.PI / 2; outStub.position.set(-0.24, y1, 0);
  const flg1 = makeFlange(0.025, 0.008, 6, MAT.steel()); flg1.rotation.z = Math.PI / 2; flg1.position.set(-0.205, y1, 0);
  const u1Spin = new THREE.Group(); u1Spin.position.set(-0.188, y1, 0);
  const u1Cross = makeUJointCross(0.024); u1Spin.add(u1Cross);
  tagCut(flg1, 'cardan_cross_2'); tagCut(u1Spin, 'cardan_cross_2');

  // 2. Nhóm trục các-đăng ở giữa (quay & đổi góc nghiêng nối khít tâm Khớp 1 tới Khớp 2):
  const shaftPivot = new THREE.Group(); shaftPivot.position.set(-0.188, y1, 0);
  const outerSleeve = makeCutCylChamber(0.022, 0.016, 0.175, MAT.anod('#0369a1'), Math.PI * 0.25, Math.PI * 1.48);
  outerSleeve.rotation.z = -Math.PI / 2; outerSleeve.position.x = 0.095;
  const splineCore = makeGearX(0.014, 0.16, 8, MAT.gold(), 0.004); splineCore.position.x = 0.145;
  const innerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 16), MAT.steel());
  innerTube.rotation.z = Math.PI / 2; innerTube.position.x = 0.24; innerTube.userData.keepXray = true;
  const shaftSpin = new THREE.Group();
  shaftSpin.add(outerSleeve, splineCore, innerTube);
  shaftPivot.add(shaftSpin);
  tagCut(splineCore, 'slip_spline_7', 'cardan', true); tagCut(outerSleeve, 'slip_spline_7');

  // 3. Bên phải (x = +0.20): Cụm cầu sau đặt trên nhíp lá & giảm chấn (nhún theo độ lệch & bumpOn)
  const benchR = new THREE.Mesh(rbox(0.22, 0.016, 0.22, 0.004), MAT.dark()); benchR.position.set(0.22, Y0 + 0.008, 0); g.add(benchR);
  const sprL = makeHelix(0.014, 0.0024, 5, 0.065, MAT.gold()); sprL.position.set(0.23, Y0 + 0.016, -0.072);
  const sprR = makeHelix(0.014, 0.0024, 5, 0.065, MAT.gold()); sprR.position.set(0.23, Y0 + 0.016, 0.072);
  const rearGrp = new THREE.Group(); rearGrp.position.set(0.22, Y0 + 0.120, 0);
  const axleTube = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.21, 16), MAT.anod('#334155'));
  axleTube.rotation.x = Math.PI / 2; axleTube.position.x = 0.025;
  const diffBowl = new THREE.Mesh(new THREE.SphereGeometry(0.038, 18, 14), MAT.anod('#475569')); diffBowl.position.x = 0.025;
  const flg6 = makeFlange(0.025, 0.008, 6, MAT.steel()); flg6.rotation.z = Math.PI / 2; flg6.position.x = -0.022;
  const u2Cross = makeUJointCross(0.024); u2Cross.position.x = -0.042;
  rearGrp.add(axleTube, diffBowl, flg6, u2Cross); markKeepXray(rearGrp); tagCut(rearGrp, 'cardan_cross_2');

  const pFlow = makePipe([[-0.25, y1, 0.032], [0.02, y1 - 0.04, 0.032], [0.20, Y0 + 0.125, 0.032]], 0.003, MAT.glass('#f97316'), 20);
  const fCardan = makeFlowStream(pFlow.curve, 12, 0.0044, '#f97316');
  g.add(outStub, flg1, u1Spin, shaftPivot, sprL, sprR, rearGrp, fCardan.mesh);

  function update(S, T) {
    const cd = computeCardanState(S, T * 5), df = computeDiffState(S), sp = S.speed || 0.5;
    const bRad = (cd.betaDeg * Math.PI) / 180;
    const x1 = -0.188, x2 = 0.178, dx = x2 - x1;
    // Tính y2 của khớp cầu sau theo góc β và nhún đường, luôn đảm bảo min.y >= Y0
    const y2 = Math.max(Y0 + 0.068, y1 - dx * Math.sin(bRad) * 0.65);
    rearGrp.position.y = y2;
    const dy = y1 - y2, dist = Math.hypot(dx, dy);
    shaftPivot.rotation.z = -Math.atan2(dy, dx);
    // Co giãn chiều dài khớp trượt then hoa (7) theo dist và biến thiên đường
    const scaleX = dist / 0.366;
    innerTube.position.x = 0.24 * scaleX;
    splineCore.position.x = 0.145 + (dist - 0.366) * 0.45;
    const sprScale = Math.max(0.42, (y2 - Y0 - 0.022) / 0.065);
    sprL.scale.y = sprScale; sprR.scale.y = sprScale;

    const wIn = T * (df.propRpm / 320) * sp;
    const wobble = cd.badPhase ? Math.sin(wIn * 2) * (bRad * 0.45) : 0;
    outStub.rotation.x = wIn; flg1.rotation.x = wIn; u1Spin.rotation.x = wIn;
    shaftSpin.rotation.x = wIn + Math.sin(wIn * 2) * (bRad * 0.22);
    // Khi lắp sai pha: nạng khớp sau lệch 90° và dao động góc mạnh
    u2Cross.rotation.x = wIn + wobble + (cd.badPhase ? Math.PI / 2 : 0);
    flg6.rotation.x = wIn + wobble;
    fCardan.update((T * 0.78 * sp) % 1, Math.abs(df.propRpm) > 20, cd.badPhase ? '#ef4444' : '#f97316', 1);
  }
  return {group: g, update};
}
