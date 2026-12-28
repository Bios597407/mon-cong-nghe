// Trạm 1 · Tự động cứng: Cam phẳng có Lò xo hồi vị & Cam không gian xẻ rãnh trụ chìm thật (Hình 12.4a & 12.4b SGK tr.61).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongX, alongY} from '../kit/shapes.js';
import {CAM_PROFILES, evalCamLift} from './automation_db.js';

const cylX = (r, l, f = 0.0015, seg = 28) => alongX(roundCyl(r, -l / 2, l / 2, f, f, seg));
const cylY = (r, h, f = 0.0015, seg = 24) => alongY(roundCyl(r, -h / 2, h / 2, f, f, seg));
const cylZ = (r, d, seg = 28) => { const g = new THREE.CylinderGeometry(r, r, d, seg); g.rotateX(Math.PI / 2); return g; };
const setDrag = (o, role = 'prog') => { o.traverse((x) => { x.userData.dragRole = role; }); return o; };
const tag = (o, p) => { o.traverse((x) => { if (!x.userData.part) x.userData.part = p; if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return o; };

const R0 = 0.039, LMAX = 0.022, R_ROL = 0.010;

/** Bán kính mặt cam phẳng tại góc φ của cam, đã tính phần vát mép 1,4 mm. */
export const banKinhCam = (profId, liftScale, spanDeg, phi) => R0 + LMAX * liftScale * evalCamLift(profId, phi - Math.PI / 2, spanDeg) + 0.0014;
export const CAM = {R0, LMAX, R_ROL, X: 0, Y: 0.130, XC: 0.095, YC: 0.192, TAY: 0.095, R_RANH: 0.0315, R_CHOT: 0.0046};
/** Góc cần lắc để con lăn vừa chạm mặt cam, cam đã quay góc theta. Con lăn đi theo cung tròn quanh chốt chứ không đi thẳng đứng. */
export function gocCanLac(profId, liftScale, spanDeg, theta) {
  const N = 240, P = []; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, r = banKinhCam(profId, liftScale, spanDeg, a); P.push([Math.cos(a - theta) * r, CAM.Y + Math.sin(a - theta) * r]); }
  const kc = (g) => { const x = CAM.XC - CAM.TAY * Math.cos(g), y = CAM.YC + CAM.TAY * Math.sin(g); let m = 9; for (let i = 0; i < N; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % N], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(x - ax - t * dx, y - ay - t * dy)); } return m; };
  let a = -0.35, b = 0.75; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (kc(m) < R_ROL && Math.hypot(CAM.XC - CAM.TAY * Math.cos(m), CAM.YC + CAM.TAY * Math.sin(m) - CAM.Y) > 0) a = m; else b = m; }
  return (a + b) / 2;
}

function makePlanarCamGeo(profId, liftScale, spanDeg) {
  const s = new THREE.Shape(), N = 96;
  for (let i = 0; i <= N; i++) {
    const phi = (i / N) * Math.PI * 2;
    const r = R0 + LMAX * liftScale * evalCamLift(profId, phi - Math.PI / 2, spanDeg);
    const x = Math.cos(phi) * r, y = Math.sin(phi) * r;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.018, bevelEnabled: true, bevelThickness: 0.0014, bevelSize: 0.0014, bevelSegments: 2});
  g.translate(0, 0, -0.009);
  return g;
}

// Lò xo xoắn ốc thép thực tế (chiều dài chuẩn hóa L = 1 từ y = 0 -> y = -1 để co giãn mượt bằng scale.y)
function makeHelicalSpringGeo(radius = 0.0068, turns = 7.5, wireR = 0.0013) {
  const pts = [], N = 96;
  for (let i = 0; i <= N; i++) {
    const u = i / N, ang = u * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(ang) * radius, -u, Math.sin(ang) * radius));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, wireR, 8, false);
}

// Chế tạo 2 má trụ tạo rãnh phay chìm thực sự sâu vào trống cam theo đúng quy luật evalCamLift!
function makeGroovedBarrelGeo(profId, liftScale, spanDeg) {
  const N = 64, R_OUT = 0.036, R_IN = 0.027, HALF_L = 0.058, KHE = 0.0049;
  const pos = [], idx = [];
  function addCheek(isLeft) {
    const base = pos.length / 3;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2, cy = Math.cos(a), cz = Math.sin(a);
      const xCenter = (evalCamLift(profId, a, spanDeg) - 0.5) * 0.044 * liftScale;
      // Rãnh nghiêng thì bề rộng đo dọc trục phải lớn hơn, để bề rộng đo vuông góc với rãnh không đổi và ôm khít chốt lăn
      const x1 = ((evalCamLift(profId, a + 0.01, spanDeg) - evalCamLift(profId, a - 0.01, spanDeg)) / 0.02) * 0.044 * liftScale, GW = KHE * Math.sqrt(1 + (x1 / CAM.R_RANH) ** 2);
      const xOuter = isLeft ? -HALF_L : HALF_L;
      const xWall = isLeft ? xCenter - GW : xCenter + GW;
      // 4 vòng đỉnh cho mỗi lát góc: outerEnd, outerWall, innerWall, innerEnd
      pos.push(xOuter, R_OUT * cy, R_OUT * cz, xWall, R_OUT * cy, R_OUT * cz, xWall, R_IN * cy, R_IN * cz, xOuter, R_IN * cy, R_IN * cz);
    }
    for (let i = 0; i < N; i++) {
      const a = base + i * 4, b = a + 4;
      const quads = isLeft ? [[0, 1, 5, 4], [1, 2, 6, 5], [3, 0, 4, 7]] : [[1, 0, 4, 5], [2, 1, 5, 6], [0, 3, 7, 4]];
      for (const [p0, p1, p2, p3] of quads) idx.push(a + p0, a + p1, a + p2, a + p0, a + p2, a + p3);
    }
  }
  addCheek(true); addCheek(false);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function buildCamRig() {
  const root = new THREE.Group(), steel = MAT.steel(), dark = MAT.dark();
  const gold = new THREE.MeshStandardMaterial({color: '#eab308', metalness: 0.65, roughness: 0.26});
  const orange = new THREE.MeshStandardMaterial({color: '#ea580c', metalness: 0.38, roughness: 0.35});
  const grooveDark = new THREE.MeshStandardMaterial({color: '#1e293b', metalness: 0.5, roughness: 0.45});

  // --- A. Cụm Cam phẳng + Lò xo hồi vị cần lắc (Hình 12.4a, bên trái x = -0.138) ---
  const pGrp = new THREE.Group(); pGrp.position.set(-0.138, 0, 0);
  const pBase = new THREE.Mesh(rbox(0.215, 0.020, 0.14, 0.003), MAT.anod('#384250')); pBase.position.set(0.02, 0.036, 0);
  const pPillarL = new THREE.Mesh(rbox(0.026, 0.105, 0.028, 0.003), dark); pPillarL.position.set(0, 0.098, -0.026);
  const pPillarR = new THREE.Mesh(rbox(0.024, 0.218, 0.028, 0.003), dark); pPillarR.position.set(0.095, 0.155, -0.022);
  const sprArmTop = new THREE.Mesh(rbox(0.118, 0.012, 0.026, 0.002), dark); sprArmTop.position.set(0.045, 0.258, -0.008);
  const springMesh = new THREE.Mesh(makeHelicalSpringGeo(), steel); springMesh.position.set(0, 0.252, 0.006);
  tag(springMesh, 'lo_xo_cam'); tag(sprArmTop, 'lo_xo_cam');
  const camShaft = new THREE.Mesh(cylZ(0.009, 0.052), steel); camShaft.position.set(0, 0.130, -0.012);
  const camDisk = new THREE.Mesh(makePlanarCamGeo('single', 18 / 20, 220), orange); camDisk.position.set(0, 0.130, 0.006);
  const camHub = new THREE.Mesh(cylZ(0.015, 0.024), dark); camHub.position.set(0, 0.130, 0.006);
  const pivotX = CAM.XC, pivotY = CAM.YC, armLen = CAM.TAY;
  const rocker = new THREE.Group(); rocker.position.set(pivotX, pivotY, 0.006);
  const armBar = new THREE.Mesh(rbox(armLen + 0.018, 0.013, 0.014, 0.002), steel); armBar.position.set(-armLen / 2, 0, 0);
  const pivotPin = new THREE.Mesh(cylZ(0.007, 0.036), gold); pivotPin.position.set(0, 0, -0.012);
  const roller = new THREE.Mesh(cylZ(R_ROL, 0.018), gold); roller.position.set(-armLen, 0, 0);
  rocker.add(armBar, pivotPin, roller);
  setDrag(camDisk); setDrag(rocker);
  pGrp.add(pBase, pPillarL, pPillarR, sprArmTop, springMesh, camShaft, camDisk, camHub, rocker);

  // --- B. Cụm Cam không gian xẻ rãnh trụ chìm thật (Hình 12.4b, bên phải x = +0.138) ---
  const sGrp = new THREE.Group(); sGrp.position.set(0.138, 0, 0);
  const sBase = new THREE.Mesh(rbox(0.22, 0.020, 0.14, 0.003), MAT.anod('#384250')); sBase.position.set(0, 0.036, 0);
  const brgL = new THREE.Mesh(rbox(0.018, 0.098, 0.036, 0.003), dark); brgL.position.set(-0.082, 0.095, 0);
  const brgR = new THREE.Mesh(rbox(0.018, 0.098, 0.036, 0.003), dark); brgR.position.set(0.082, 0.095, 0);
  const railPostL = new THREE.Mesh(rbox(0.014, 0.165, 0.020, 0.002), dark); railPostL.position.set(-0.082, 0.128, -0.032);
  const railPostR = new THREE.Mesh(rbox(0.014, 0.165, 0.020, 0.002), dark); railPostR.position.set(0.082, 0.128, -0.032);
  const guideRail = new THREE.Mesh(cylX(0.0055, 0.176), steel); guideRail.position.set(0, 0.192, -0.032);

  const barrel = new THREE.Group(); barrel.position.set(0, 0.125, 0);
  const bShaft = new THREE.Mesh(cylX(0.009, 0.19), steel);
  const bCore = new THREE.Mesh(cylX(0.0272, 0.116, 0.001, 36), grooveDark);
  const camTrong = orange.clone(); camTrong.side = THREE.DoubleSide; const bCheeks = new THREE.Mesh(makeGroovedBarrelGeo('single', 18 / 20, 220), camTrong);
  barrel.add(bShaft, bCore, bCheeks); setDrag(barrel);

  const follower = new THREE.Group(); follower.position.set(0, 0.192, 0);
  const sliderSleeve = new THREE.Mesh(rbox(0.028, 0.020, 0.022, 0.003), gold); sliderSleeve.position.set(0, 0, -0.032);
  const fArm = new THREE.Mesh(rbox(0.012, 0.012, 0.038, 0.002), steel); fArm.position.set(0, 0, -0.013);
  const fPin = new THREE.Mesh(cylY(0.0046, 0.039), gold); fPin.position.set(0, -0.0195, 0); // Chốt lăn nằm khít trong lòng rãnh [0.1522..0.1610]
  follower.add(sliderSleeve, fArm, fPin); setDrag(follower);
  sGrp.add(sBase, brgL, brgR, railPostL, railPostR, guideRail, barrel, follower);

  root.add(tag(pGrp, 'cam_phang'), tag(sGrp, 'cam_khong_gian'));

  let lastSig = 'single:18:220';
  let sigG = '', bangG = [], bangS = [];
  root.userData = {camDisk, rocker, roller, barrel, follower, springMesh, fPin};
  function update(S, cmp = false) {
    const prof = CAM_PROFILES[S.camIdx || 0] || CAM_PROFILES[0];
    const liftMm = S.camIdx === 3 ? (S.customLift ?? 19) : prof.liftMm;
    const spanDeg = S.camIdx === 3 ? (S.customSpan ?? 200) : prof.spanDeg;
    const liftScale = liftMm / 20, sig = `${prof.id}:${liftMm}:${spanDeg}`;
    if (sig !== lastSig) {
      lastSig = sig;
      camDisk.geometry.dispose(); camDisk.geometry = makePlanarCamGeo(prof.id, liftScale, spanDeg);
      bCheeks.geometry.dispose(); bCheeks.geometry = makeGroovedBarrelGeo(prof.id, liftScale, spanDeg);
    }
    sGrp.visible = !cmp;
    pGrp.position.x = cmp ? 0 : -0.138;
    const theta = (S.prog || 0) * Math.PI * 2;
    camDisk.rotation.z = -theta;
    // Bảng góc cần lắc và quãng lăn, tính một lần cho mỗi dạng cam
    if (sig !== sigG) {
      sigG = sig; bangG = []; bangS = [0]; for (let i = 0; i <= 180; i++) bangG.push(gocCanLac(prof.id, liftScale, spanDeg, (i / 180) * Math.PI * 2));
      for (let i = 1; i <= 180; i++) bangS.push(bangS[i - 1] + banKinhCam(prof.id, liftScale, spanDeg, ((i - 0.5) / 180) * Math.PI * 2 + Math.PI / 2) * (Math.PI / 90));
    }
    const vt = ((((S.prog || 0) % 1) + 1) % 1) * 180, i0 = Math.min(179, Math.floor(vt)), f0 = vt - i0, ang = bangG[i0] * (1 - f0) + bangG[i0 + 1] * f0;
    rocker.rotation.z = -ang;
    roller.rotation.z = (bangS[i0] * (1 - f0) + bangS[i0 + 1] * f0) / R_ROL + ang; // lăn không trượt: cung lăn trên con lăn bằng cung cam đã đi qua
    // Co giãn lò xo hồi vị chạm khít 0,000 mm giữa gối trên (y = 0.252) và mặt lưng cần lắc (dày 13 mm -> bán dày 6,5 mm)!
    const yBack = pivotY + Math.sin(ang) * armLen + 0.0065;
    springMesh.scale.y = Math.max(0.018, 0.252 - yBack);

    // Đỉnh rãnh trống cam tại y cao nhất (z = 0) ứng với góc cục bộ a = theta (khi barrel.rotation.x = -theta)
    barrel.rotation.x = -theta;
    follower.position.x = (evalCamLift(prof.id, theta, spanDeg) - 0.5) * 0.044 * liftScale;
  }
  return {group: root, update};
}
