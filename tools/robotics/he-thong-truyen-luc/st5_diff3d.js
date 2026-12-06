// Trạm 5 (3D Cutaway CAD chuẩn kỹ thuật cơ khí ô tô — đối chiếu Hình 22.6 KNTT, 24.10 Cánh Diều & Sơ đồ Hypoid chuẩn):
// Quả dứa (1) lắp khớp các-đăng hạ tâm Hypoid ăn khớp khít mặt răng trái Vành chậu (2) (cách bán trục trái 45 mm); 4 BR côn 45° đồng đỉnh trong lồng thuôn 2 cửa sổ.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutCylChamber, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {computeDiffState} from './kinematics_sim.js';
import {Y0, latY, cylX, cylZ, flangeX, flangeZ, makeBevelGear, makeWheelAssy, makeSpiderCross} from './cad_drv.js';

export function buildDiffStation() {
  const g = new THREE.Group(), yc = Y0 + 0.124, xO = -0.070, yPin = yc - 0.016;

  // Bệ thử + 2 gối bi đỡ bán trục đặt ngoài sát bánh (x = ±0.205) + 1 gối ổ bi cổ quả dứa gọn ở z = +0.112 -> 100% thoáng tầm nhìn ăn khớp!
  const bed = new THREE.Mesh(rbox(0.72, 0.016, 0.34, 0.004), MAT.dark()); bed.position.set(0, Y0 + 0.008, 0);
  const icePatch = new THREE.Mesh(rbox(0.20, 0.006, 0.16, 0.002), MAT.glass('#38bdf8')); icePatch.position.set(0.25, Y0 + 0.019, 0); icePatch.visible = false;
  const pinStand = new THREE.Mesh(rbox(0.036, yPin - Y0 - 0.006, 0.042, 0.004), MAT.anod('#334155'));
  pinStand.position.set(xO, Y0 + (yPin - Y0 + 0.006) / 2, 0.112);
  const pinBear = cylZ(0.018, 0.018, 0.036, 18, MAT.anod('#475569')); pinBear.position.set(xO, yPin, 0.112);
  g.add(bed, icePatch, pinStand, pinBear);
  for (const sx of [-0.205, 0.205]) {
    const st = new THREE.Mesh(rbox(0.030, yc - Y0, 0.052, 0.004), MAT.anod('#475569')); st.position.set(sx, Y0 + (yc - Y0) / 2 + 0.004, 0);
    const bCol = cylX(0.017, 0.017, 0.042, 18, MAT.anod('#334155')); bCol.position.set(sx, yc, 0);
    g.add(st, bCol);
  }

  // Nửa vỏ bầu cầu sau cắt thoáng mặt trước & bên trái (chỉ giữ nửa sau để nền tương phản rõ bộ bánh răng côn)
  const pumpkin = latY([[0.018, -0.095], [0.036, -0.080], [0.090, -0.055], [0.090, 0.025], [0.062, 0.065], [0.024, 0.088], [0.018, 0.088]], 30, Math.PI * 0.62, Math.PI * 0.78, MAT.anod('#334155'));
  pumpkin.geometry.rotateZ(-Math.PI / 2); pumpkin.position.set(-0.006, yc, 0); tagCut(pumpkin, 'crown_wheel_2');
  g.add(pumpkin);

  // 1. Cụm Quả dứa (1) + Trục + Khớp Các-đăng nhỏ ở đầu trước (hạ tâm Hypoid yPin = yc - 0.016, ăn khớp khít mặt trái Vành chậu 2, cách bán trục trái 45 mm!)
  const pinionGrp = new THREE.Group(); pinionGrp.position.set(xO, yPin, 0);
  const pinion1 = makeBevelGear(0.024, 0.016, 0.024, 10, MAT.gold(), '-z', 0.008); pinion1.position.z = 0.064;
  const pinionShaft = cylZ(0.0095, 0.0095, 0.072, 16, MAT.steel()); pinionShaft.position.z = 0.110;
  const pinFlg = flangeZ(0.019, 0.007, 6, MAT.steel()); pinFlg.position.z = 0.145;
  const pinCross = makeSpiderCross(0.014); pinCross.position.z = 0.160;
  const propStub = cylZ(0.011, 0.011, 0.032, 16, MAT.anod('#475569')); propStub.position.z = 0.180;
  pinionGrp.add(pinion1, pinionShaft, pinFlg, pinCross, propStub); tagCut(pinionGrp, 'final_pinion_1', null, true);

  // 2. Vành chậu (2) có lỗ tâm rộng cho bán trục trái đi qua thoáng đãng + Lồng vi sai thuôn côn (7) 2 cửa sổ cân bằng động + 2 Hành tinh (3)
  const carrierGrp = new THREE.Group(); carrierGrp.position.set(0, yc, 0);
  const crown2 = makeBevelGear(0.076, 0.052, 0.008, 30, MAT.anod('#1d4ed8'), '-x', 0.042); crown2.position.x = -0.050;
  const crownBack = latY([[0.032, 0], [0.076, 0], [0.076, 0.014], [0.032, 0.014], [0.032, 0]], 28, 0, Math.PI * 2, MAT.anod('#1e40af'));
  crownBack.geometry.rotateZ(-Math.PI / 2); crownBack.position.x = -0.046;
  // Lồng vi sai (rotating cage) có 2 cầu trên/dưới thuôn côn về cổ phải, mở 2 cửa sổ rộng lộ toàn bộ 4 bánh răng côn
  const cageProf = [[0.036, -0.034], [0.045, -0.034], [0.045, 0.018], [0.034, 0.038], [0.022, 0.042], [0.022, 0.034], [0.036, 0.016], [0.036, -0.034]];
  const cageTop = latY(cageProf, 20, -Math.PI * 0.64, Math.PI * 0.28, MAT.anod('#b91c1c')); cageTop.geometry.rotateZ(-Math.PI / 2);
  const cageBot = latY(cageProf, 20, Math.PI * 0.36, Math.PI * 0.28, MAT.anod('#b91c1c')); cageBot.geometry.rotateZ(-Math.PI / 2);
  const cageHubL = flangeX(0.036, 0.008, 8, MAT.anod('#b91c1c')); cageHubL.position.x = -0.034;
  const cageHubR = flangeX(0.024, 0.008, 6, MAT.anod('#b91c1c')); cageHubR.position.x = 0.040;
  const spider6 = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0052, 0.084, 12), MAT.steel());
  const pTop = makeBevelGear(0.021, 0.009, 0.012, 12, MAT.anod('#ea580c'), '-y', 0.005); pTop.position.y = 0.021;
  const pBot = makeBevelGear(0.021, 0.009, 0.012, 12, MAT.anod('#ea580c'), '+y', 0.005); pBot.position.y = -0.021;
  carrierGrp.add(crown2, crownBack, cageTop, cageBot, cageHubL, cageHubR, spider6, pTop, pBot);
  markKeepXray(carrierGrp); tagCut(crown2, 'crown_wheel_2', null, true); tagCut(crownBack, 'crown_wheel_2', null, true);
  tagCut(cageTop, 'crown_wheel_2'); tagCut(cageBot, 'crown_wheel_2');
  tagCut(pTop, 'planet_spider_3', null, true); tagCut(pBot, 'planet_spider_3', null, true); tagCut(spider6, 'planet_spider_3', null, true);

  // 3. Hai Bán trục Trái (8) & Phải (5) + 2 Bánh răng bán trục đồng đỉnh 45° (4) + 2 Bánh xe gai đầy đặn
  const makeHalf = (sideSign, xWheel) => {
    const hGrp = new THREE.Group(); hGrp.position.set(0, yc, 0);
    const sideG = makeBevelGear(0.021, 0.009, 0.012, 12, MAT.anod('#16a34a'), sideSign < 0 ? '+x' : '-x', 0.007);
    sideG.position.x = sideSign * 0.021;
    const shLen = Math.abs(xWheel) - 0.024;
    const shaft = cylX(0.009, 0.009, shLen, 14, MAT.steel()); shaft.position.x = sideSign * (0.024 + shLen / 2);
    const wheel = makeWheelAssy(0.064, 0.042, 'x', -sideSign); wheel.position.x = xWheel;
    hGrp.add(sideG, shaft, wheel); markKeepXray(hGrp); tagCut(hGrp, 'half_shafts_58'); return hGrp;
  };
  const leftGrp = makeHalf(-1, -0.270), rightGrp = makeHalf(1, 0.270);
  const lockSleeve = cylX(0.017, 0.017, 0.022, 14, MAT.plastic('#22c55e')); lockSleeve.position.set(0.060, yc, 0);
  tagCut(lockSleeve, 'half_shafts_58', null, true);
  g.add(pinionGrp, carrierGrp, leftGrp, rightGrp, lockSleeve);

  let aPin = 0, aCase = 0, aL = 0, aR = 0, aPlan = 0;
  function update(S, T, dt = 0.016) {
    const df = computeDiffState(S), sp = S.speed || 0.5, kdt = S.auto ? dt : 0;
    const wCase = (df.caseRpm / 90) * sp, wL = (df.leftRpm / 90) * sp, wR = (df.rightRpm / 90) * sp;
    aCase += wCase * kdt; aPin -= wCase * (30 / 10) * kdt;
    aL += wL * kdt; aR += wR * kdt; aPlan += ((wR - wL) * 0.5) * kdt;
    pinionGrp.rotation.z = aPin; carrierGrp.rotation.x = aCase;
    pTop.rotation.y = -aPlan; pBot.rotation.y = aPlan;
    leftGrp.rotation.x = aL; rightGrp.rotation.x = aR;
    lockSleeve.position.x = df.lock ? 0.048 : 0.072; lockSleeve.material.color.set(df.lock ? '#22c55e' : '#94a3b8');
    icePatch.visible = df.mode === 'slip';
  }
  return {group: g, update};
}