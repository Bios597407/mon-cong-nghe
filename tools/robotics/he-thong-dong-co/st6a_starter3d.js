// Không gian 6A (Tỉ lệ 1:1): Hệ thống Khởi động bằng Động cơ điện 14 Chi tiết chuẩn KNTT Hình 20.8 (tr.105) & Cánh Diều Hình 22.3.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {rangX, theoTru} from '../kit/banh_rang.js';
import {Y0, tagPart, latY, makeGear, makeHelix, makePipe, makeFlowStream} from './cad_parts.js';

const UP = new THREE.Vector3(0, 1, 0), _vA = new THREE.Vector3(), _vB = new THREE.Vector3(), _dir = new THREE.Vector3();
function makeLink(mat = MAT.steel()) {
  const g = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12), mat); rod.userData.keepXray = true;
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.005, 10, 8), MAT.dark()), b2 = b1.clone();
  b1.userData.keepXray = true; b2.userData.keepXray = true;
  g.add(rod, b1, b2); g.userData = {rod, b1, b2}; return g;
}
function placeLink(g, pA, pB, r = 0.0036) {
  _vA.set(pA[0], pA[1], pA[2]); _vB.set(pB[0], pB[1], pB[2]); _dir.subVectors(_vB, _vA);
  const len = Math.max(0.001, _dir.length()), {rod, b1, b2} = g.userData;
  rod.position.copy(_vA).addScaledVector(_dir, 0.5);
  rod.quaternion.setFromUnitVectors(UP, _dir.normalize()); rod.scale.set(r, len, r);
  b1.position.copy(_vA); b2.position.copy(_vB);
}

export function buildStarter6A() {
  const g = new THREE.Group();
  const bench = new THREE.Mesh(rbox(0.68, 0.016, 0.28, 0.004), MAT.dark());
  bench.position.set(0, Y0 + 0.008, 0); bench.castShadow = true; g.add(bench);

  // Tọa độ tâm trục chuẩn cơ khí: yRot - yCrank = 0.082 m = tổng hai bán kính vòng chia
  const yTop = Y0 + 0.016, yCrank = yTop + 0.078, yRot = yCrank + 0.082, ySol = yRot + 0.060, zM = -0.018;
  const xFly = 0.168, xPiv = 0.1243, yPiv = (yRot + ySol) * 0.5, xTermK = -0.086;
  // Bánh răng khởi động 10 răng, vành bánh đà 37 răng cùng mô-đun; cần gạt hai tay đòn bằng nhau 30 mm, gạt ±0,4 rad
  const Z1 = 10, Z2 = 37, mD = (2 * 0.082) / (Z1 + Z2), DON = 0.030, GAT = 0.40, LKEO = 0.0976;

  // (1) Bạc trục khuỷu, (3) Trục khuỷu có má khuỷu & (14) Bánh đà 37 răng đúng KNTT Hình 20.8
  for (const bx of [-0.018, 0.122]) {
    const brg1 = new THREE.Mesh(rbox(0.022, 0.084, 0.052, 0.004), MAT.anod('#475569'));
    brg1.position.set(bx, yTop + 0.042, zM); tagPart(brg1, 'starter_bendix'); g.add(brg1);
  }
  const crank3 = new THREE.Group(); crank3.position.set(0, yCrank, zM);
  const jL = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.068, 16), MAT.steel()); jL.rotation.z = Math.PI / 2; jL.position.x = -0.012;
  const jR = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.092, 16), MAT.steel()); jR.rotation.z = Math.PI / 2; jR.position.x = 0.132;
  const cPin = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.040, 14), MAT.gold()); cPin.rotation.z = Math.PI / 2; cPin.position.set(0.052, -0.024, 0);
  for (const wx of [0.026, 0.078]) {
    const web = new THREE.Mesh(rbox(0.010, 0.052, 0.024, 0.003), MAT.anod('#1e293b')); web.position.set(wx, -0.012, 0); crank3.add(web);
  }
  const flywheel14 = rangX(Z2, mD, 0.020, MAT.steel(), 0.014); flywheel14.position.x = xFly;
  const flyHub = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.024, 24), MAT.anod('#64748b')); flyHub.rotation.z = Math.PI / 2; flyHub.position.x = xFly - 0.002;
  crank3.add(jL, jR, cPin, flywheel14, flyHub);
  crank3.traverse((x) => { if (x.isMesh) x.userData.keepXray = true; });
  tagPart(flywheel14, 'starter_bendix'); g.add(crank3);

  // (2) Stato, (4) Rô-to, (5) Vỏ động cơ điện cắt bổ, (6) Cổ góp & Chổi than, (13) Trục động cơ điện có ổ đỡ mũi
  const motTowerL = new THREE.Mesh(rbox(0.028, 0.165, 0.046, 0.004), MAT.anod('#334155')); motTowerL.position.set(-0.095, yTop + 0.082, zM);
  const motTowerR = new THREE.Mesh(rbox(0.024, 0.165, 0.046, 0.004), MAT.anod('#334155')); motTowerR.position.set(0.036, yTop + 0.082, zM);
  const noseStand = new THREE.Mesh(rbox(0.018, 0.168, 0.034, 0.004), MAT.anod('#475569')); noseStand.position.set(0.198, yTop + 0.084, zM);
  const motShell5 = latY([[0.040, -0.088], [0.046, -0.088], [0.046, 0.088], [0.040, 0.088]], 28, Math.PI * 0.24, Math.PI * 1.48, MAT.anod('#1e3a8a'));
  motShell5.rotation.z = Math.PI / 2; motShell5.position.set(-0.030, yRot, zM);
  for (const sy of [-0.032, 0.032]) {
    const pole2 = new THREE.Mesh(rbox(0.084, 0.012, 0.026, 0.003), MAT.plastic('#0284c7'));
    pole2.position.set(-0.018, yRot + sy, zM - 0.010); pole2.userData.keepXray = true; g.add(pole2);
  }
  for (const sy of [-0.024, 0.024]) {
    const brush = new THREE.Mesh(rbox(0.014, 0.012, 0.012, 0.002), MAT.dark());
    brush.position.set(-0.082, yRot + sy, zM); brush.userData.keepXray = true; g.add(brush);
  }

  const rotor4 = new THREE.Group(); rotor4.position.set(-0.030, yRot, zM);
  const rotCore = makeGear(0.025, 0.078, 14, MAT.glossy('#d97706'), 0.008); rotCore.rotation.y = Math.PI / 2; rotCore.position.x = 0.012;
  const comm6 = makeGear(0.016, 0.024, 12, MAT.gold(), 0.006); comm6.rotation.y = Math.PI / 2; comm6.position.x = -0.052;
  const shaft13 = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.305, 16), MAT.steel()); shaft13.rotation.z = Math.PI / 2; shaft13.position.x = 0.082;
  rotor4.add(rotCore, comm6, shaft13); rotor4.traverse((x) => { if (x.isMesh) x.userData.keepXray = true; });
  tagPart(motShell5, 'starter_bendix'); tagPart(rotor4, 'starter_bendix');
  g.add(motTowerL, motTowerR, noseStand, motShell5, rotor4);

  // (9) Lò xo hồi vị, (10) Rơ-le điện từ + Cặp tiếp điểm đồng K–K bên TRÁI, (11) Cần dẫn động CHỐT GIỮA & (12) Khớp bánh răng 1 chiều
  const solShell = latY([[0.020, -0.056], [0.025, -0.056], [0.025, 0.056], [0.020, 0.056]], 24, Math.PI * 0.24, Math.PI * 1.48, MAT.anod('#b45309'));
  solShell.rotation.z = Math.PI / 2; solShell.position.set(-0.016, ySol, zM);
  for (const ky of [-0.013, 0.013]) {
    const termK = new THREE.Mesh(rbox(0.010, 0.010, 0.016, 0.002), MAT.gold());
    termK.position.set(xTermK, ySol + ky, zM); termK.userData.keepXray = true; g.add(termK);
  }
  const spr9 = makeHelix(0.010, 0.0018, 5, 0.036, MAT.steel()); spr9.rotation.z = -Math.PI / 2; spr9.position.set(-0.072, ySol, zM); spr9.userData.keepXray = true;
  const plunger10 = new THREE.Group(); plunger10.position.set(0.010, ySol, zM);
  const plCore = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.050, 16), MAT.steel()); plCore.rotation.z = Math.PI / 2;
  const plStem = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 0.074, 12), MAT.steel()); plStem.rotation.z = Math.PI / 2; plStem.position.x = -0.036;
  const bridgeK = new THREE.Mesh(rbox(0.006, 0.036, 0.018, 0.002), MAT.glossy('#f59e0b')); bridgeK.position.x = -0.068;
  plunger10.add(plCore, plStem, bridgeK); plunger10.traverse((x) => { if (x.isMesh) x.userData.keepXray = true; });

  const forkSupport = new THREE.Mesh(rbox(0.018, 0.046, 0.026, 0.003), MAT.anod('#475569')); forkSupport.position.set(xPiv, yPiv, zM - 0.010);
  const fulcrumPin = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.030, 12), MAT.plastic('#dc2626'));
  fulcrumPin.rotation.x = Math.PI / 2; fulcrumPin.position.set(xPiv, yPiv, zM);
  const fork11 = new THREE.Group(); fork11.position.set(xPiv, yPiv, zM);
  const forkBar = new THREE.Mesh(rbox(0.0075, 0.042, 0.012, 0.002), MAT.alu()); forkBar.position.y = 0.011;
  for (const z of [-0.0135, 0.0135]) { const ngang = new THREE.Mesh(rbox(0.0075, 0.030, 0.004, 0.001), MAT.alu()); ngang.position.set(0, -0.021, z); fork11.add(ngang); } // hai chân chạc ôm hai bên trục
  const noiC = new THREE.Mesh(rbox(0.0075, 0.007, 0.031, 0.001), MAT.alu()); noiC.position.y = -0.0085; fork11.add(noiC);
  const forkTop = new THREE.Object3D(); forkTop.position.set(0, DON, 0);
  const forkBot = new THREE.Object3D(); forkBot.position.set(0, -DON, 0);
  fork11.add(forkBar, forkTop, forkBot);
  const pullLink = makeLink(MAT.steel());

  const bendix12 = new THREE.Group(); bendix12.position.set(0.112, yRot, zM);
  const clutchShell = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0155, 0.014, 18), MAT.anod('#0f172a')); clutchShell.rotation.z = Math.PI / 2; clutchShell.position.x = -0.017;
  const shiftCollar = new THREE.Group(); shiftCollar.position.x = -0.030; // vành gạt có rãnh, đầu dưới cần gạt nằm trong rãnh
  for (const [r, d, x] of [[0.0105, 0.018, 0], [0.0145, 0.003, -0.0075], [0.0145, 0.003, 0.0075]]) { const v = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 18), MAT.alu()); v.rotation.z = Math.PI / 2; v.position.x = x; shiftCollar.add(v); }
  const pinionGear = rangX(Z1, mD, 0.018, MAT.glossy('#f97316'), 0.008);
  bendix12.add(clutchShell, shiftCollar, pinionGear); bendix12.traverse((x) => { if (x.isMesh) x.userData.keepXray = true; });
  tagPart(solShell, 'starter_bendix'); tagPart(bendix12, 'starter_bendix', 'prog');
  g.add(solShell, spr9, plunger10, forkSupport, fulcrumPin, fork11, pullLink, bendix12);

  // (7) Ắc quy 12V & (8) Khóa khởi động trên bảng điện mặt trước + Dây mạch điều khiển & mạch công suất K–K
  const bat7 = new THREE.Mesh(rbox(0.106, 0.072, 0.072, 0.006), MAT.anod('#0f172a')); bat7.position.set(-0.245, yTop + 0.036, 0.078);
  const batCap = new THREE.Mesh(rbox(0.108, 0.010, 0.074, 0.003), MAT.plastic('#dc2626')); batCap.position.set(-0.245, yTop + 0.075, 0.078);
  const postP = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.014, 12), MAT.plastic('#ef4444')); postP.position.set(-0.210, yTop + 0.086, 0.062);
  const keyPod = new THREE.Mesh(rbox(0.056, 0.058, 0.044, 0.006), MAT.anod('#1e293b')); keyPod.position.set(-0.105, yTop + 0.029, 0.088);
  const keyPivot8 = new THREE.Group(); keyPivot8.position.set(-0.105, yTop + 0.034, 0.114);
  const keyBlade = new THREE.Mesh(rbox(0.007, 0.026, 0.012, 0.002), MAT.gold()); keyBlade.position.y = 0.008; keyPivot8.add(keyBlade);
  const pCtrl = makePipe([[-0.210, yTop + 0.088, 0.062], [-0.105, yTop + 0.056, 0.088], [-0.04, yTop + 0.056, 0.055], [-0.016, ySol - 0.018, zM + 0.008]], 0.0034, MAT.plastic('#f59e0b'));
  const pPowerK = makePipe([[-0.210, yTop + 0.088, 0.062], [-0.175, yTop + 0.022, 0.040], [xTermK, ySol + 0.013, zM]], 0.0042, MAT.plastic('#dc2626'));
  const pToMot = makePipe([[xTermK, ySol - 0.013, zM], [-0.082, yRot + 0.028, zM]], 0.0040, MAT.plastic('#ea580c'), 10);
  const fCtrl = makeFlowStream(pCtrl.curve, 8, 0.0038, '#fde047'), fPwr = makeFlowStream(pPowerK.curve, 9, 0.0042, '#f97316'), fMot = makeFlowStream(pToMot.curve, 5, 0.0040, '#f97316');
  tagPart(bat7, 'starter_bendix'); tagPart(keyPod, 'starter_bendix');
  g.add(bat7, batCap, postP, keyPod, keyPivot8, pCtrl.mesh, pPowerK.mesh, pToMot.mesh, fCtrl.mesh, fPwr.mesh, fMot.mesh);

  const _wBr = new THREE.Vector3();
  g.userData = {yCrank, yRot, xFly, xPiv, xTermK, plunger10, bridgeK, fork11, forkTop, forkBot, bendix12, flywheel14, pinionGear, crank3, rotor4, Z1, Z2, mD, LKEO, DON, zM, ySol};

  function update(st6, T) {
    const eng = st6.engaged;
    keyPivot8.rotation.z = eng ? -0.78 : (st6.autoCrank && st6.crankRpm > 500 ? -0.35 : 0);
    // Khi đóng khóa (8): Lõi rơ-le (10) hút SANG TRÁI (-X) ép lò xo (9), đĩa đồng chạm khít K–K tại xTermK, cần (11) đẩy khớp (12) SANG PHẢI (+X) ăn khớp bánh đà (14)!
    // Cần gạt cứng, thanh kéo cứng: vị trí lõi rơ-le và khớp 12 đều tính từ góc cần gạt nên không rời nhau
    const th = eng ? GAT : -GAT, topX = xPiv - DON * Math.sin(th), topY = yPiv + DON * Math.cos(th);
    fork11.rotation.z = th;
    plunger10.position.x = topX - Math.sqrt(LKEO * LKEO - (topY - ySol) ** 2) - 0.025;
    spr9.scale.y = (plunger10.position.x - 0.025 + 0.072) / 0.036;
    fork11.updateMatrixWorld(true);
    placeLink(pullLink, [plunger10.position.x + 0.025, ySol, zM], [topX, topY, zM], 0.0034);
    bendix12.position.x = xPiv + DON * Math.sin(th) + 0.030;

    const wFly = eng ? (st6.weakBatt ? 0.028 : 0.058) : (st6.crankRpm > 500 ? 0.115 : 0);
    crank3.rotation.x += wFly;
    if (eng) {
      pinionGear.rotation.x = theoTru(crank3.rotation.x, Z2, Z1, 0); // luôn đúng pha ăn khớp với vành răng
      rotor4.rotation.x -= wFly * (Z2 / Z1);
    }
    bridgeK.getWorldPosition(_wBr);
    fCtrl.update(T * 1.8, eng, '#fde047', 1);
    fPwr.update(T * 2.2, eng, '#f97316', 1.05);
    fMot.update(T * 2.4, eng, '#fb923c', 1.05);
  }
  return {group: g, update};
}
