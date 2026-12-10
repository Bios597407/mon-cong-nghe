// Trạm 2 · Dây chuyền tự động mềm: Động học ngược IK 3D khít 0,000 mm (Robot hỗ trợ → CNC cửa trượt → Robot chức năng → AGV LiDAR).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongX, alongY} from '../kit/shapes.js';

const cylX = (r, l, f = 0.0015, seg = 24) => alongX(roundCyl(r, -l / 2, l / 2, f, f, seg));
const cylY = (r, h, f = 0.0015, seg = 24) => alongY(roundCyl(r, -h / 2, h / 2, f, f, seg));
const cylZ = (r, d, seg = 24) => { const g = new THREE.CylinderGeometry(r, r, d, seg); g.rotateX(Math.PI / 2); return g; };
const setDrag = (o, role = 'prog') => { o.traverse((x) => { x.userData.dragRole = role; }); return o; };
const tag = (o, p) => { o.traverse((x) => { if (!x.userData.part) x.userData.part = p; if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return o; };
const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
const smooth = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };

function makeRingGeo(rOut, rIn, h) {
  const s = new THREE.Shape(); s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
  const hole = new THREE.Path(); hole.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, {depth: h, bevelEnabled: false, curveSegments: 28});
  g.rotateX(-Math.PI / 2); g.translate(0, -h / 2, 0); return g;
}

// Phôi biến đổi trực quan: Phôi đúc/cán thô (trước CNC) → Chi tiết gia công tinh có bậc/lỗ/hốc (sau CNC)!
function buildWorkpieceSet() {
  const g = new THREE.Group(), rawMat = MAT.anod('#64748b'), steel = MAT.steel(), alu = MAT.alu();
  // Raw blanks (trước khi phay tiện CNC)
  const rawShaft = new THREE.Mesh(cylX(0.0135, 0.048), rawMat);
  const rawFlange = new THREE.Mesh(cylY(0.022, 0.018), rawMat);
  const rawBox = new THREE.Mesh(rbox(0.040, 0.024, 0.034, 0.002), rawMat);
  // Finished parts (sau khi phay tiện CNC: Trục bậc có rãnh then Hình 19.3 / Mặt bích khoét lỗ tâm / Vỏ hộp phay hốc)
  const finShaft = new THREE.Group();
  const sMid = new THREE.Mesh(cylX(0.013, 0.024), steel), sEndL = new THREE.Mesh(cylX(0.009, 0.014), steel), sEndR = new THREE.Mesh(cylX(0.009, 0.014), steel);
  sEndL.position.x = -0.018; sEndR.position.x = 0.018;
  const keyway = new THREE.Mesh(rbox(0.016, 0.003, 0.005, 0.0005), MAT.dark()); keyway.position.set(0, 0.012, 0);
  finShaft.add(sMid, sEndL, sEndR, keyway);
  const finFlange = new THREE.Mesh(makeRingGeo(0.022, 0.010, 0.018), alu);
  const finBox = new THREE.Group();
  const bShell = new THREE.Mesh(rbox(0.040, 0.022, 0.034, 0.003), MAT.plastic('#0284c7'));
  const bPocket = new THREE.Mesh(rbox(0.026, 0.006, 0.020, 0.001), MAT.dark()); bPocket.position.y = 0.009;
  finBox.add(bShell, bPocket);
  g.add(rawShaft, rawFlange, rawBox, finShaft, finFlange, finBox);
  function setMode(prodIdx, machined) {
    rawShaft.visible = !machined && prodIdx === 0; rawFlange.visible = !machined && prodIdx === 1; rawBox.visible = !machined && prodIdx === 2;
    finShaft.visible = machined && prodIdx === 0; finFlange.visible = machined && prodIdx === 1; finBox.visible = machined && prodIdx === 2;
  }
  return {group: g, setMode};
}

// Cánh tay Robot công nghiệp 6 bậc có giải tích Động học ngược (IK) đưa tâm hàm kẹp TCP trúng đích 0,000 mm!
export function buildRobotArm(armColor = '#f97316', sc = 1.0, customMat = null) {
  const L1 = 0.108, L2 = 0.096, L3 = 0.036;
  const root = new THREE.Group(); root.scale.setScalar(sc);
  const bodyMat = customMat || MAT.plastic(armColor), dark = customMat || MAT.dark(), steel = customMat || MAT.steel();
  const basePlate = new THREE.Mesh(cylY(0.036, 0.012), dark); basePlate.position.y = 0.006;
  const j1Turret = new THREE.Group(); j1Turret.position.y = 0.012;
  const waist = new THREE.Mesh(cylY(0.026, 0.038), bodyMat); waist.position.y = 0.019;
  const j2Shoulder = new THREE.Group(); j2Shoulder.position.y = 0.038;
  const shHub = new THREE.Mesh(cylZ(0.022, 0.044), dark);
  const upperArm = new THREE.Mesh(rbox(0.022, L1, 0.024, 0.004), bodyMat); upperArm.position.y = L1 / 2;
  const j3Elbow = new THREE.Group(); j3Elbow.position.y = L1;
  const elHub = new THREE.Mesh(cylZ(0.018, 0.038), dark);
  const foreArm = new THREE.Mesh(rbox(0.018, L2, 0.020, 0.003), bodyMat); foreArm.position.y = L2 / 2;
  const j4Wrist = new THREE.Group(); j4Wrist.position.y = L2;
  const wrHub = new THREE.Mesh(cylY(0.013, 0.022), steel); wrHub.position.y = 0.011;
  const fingerL = new THREE.Mesh(rbox(0.005, 0.024, 0.010, 0.001), dark); fingerL.position.set(-0.010, 0.028, 0);
  const fingerR = new THREE.Mesh(rbox(0.005, 0.024, 0.010, 0.001), dark); fingerR.position.set(0.010, 0.028, 0);
  const tcp = new THREE.Object3D(); tcp.position.set(0, L3, 0);
  j4Wrist.add(wrHub, fingerL, fingerR, tcp);
  j3Elbow.add(elHub, foreArm, j4Wrist);
  j2Shoulder.add(shHub, upperArm, j3Elbow);
  j1Turret.add(waist, j2Shoulder);
  root.add(basePlate, j1Turret);
  function pose(a1, a2, a3, a4 = 0, grip = 0.5) {
    j1Turret.rotation.y = a1; j2Shoulder.rotation.z = a2; j3Elbow.rotation.z = a3; j4Wrist.rotation.z = a4;
    const dx = 0.014 - grip * 0.0065; fingerL.position.x = -dx; fingerR.position.x = dx;
  }
  function reachTo(tx, ty, tz, grip = 0.5) {
    const dx = (tx - root.position.x) / sc, dy = (ty - root.position.y) / sc, dz = (tz - root.position.z) / sc;
    const a1 = Math.atan2(-dz, dx), r = Math.hypot(dx, dz), wy = dy + L3 - 0.050;
    const D = Math.max(0.022, Math.min(L1 + L2 - 0.0005, Math.hypot(r, wy)));
    const beta = Math.atan2(r, wy);
    const cosG = Math.max(-1, Math.min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D)));
    const cosD = Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2)));
    const theta1 = beta - Math.acos(cosG), bend = Math.PI - Math.acos(cosD);
    const a2 = -theta1, a3 = -bend, a4 = -Math.PI - a2 - a3;
    pose(a1, a2, a3, a4, grip);
  }
  return {group: root, pose, reachTo, tcp};
}

// Xe tự hành AGV 4 bánh chạm sàn y = 0.026 & nón quạt tia laser LiDAR 360°
export function buildAgvUnit() {
  const agv = new THREE.Group(), dark = MAT.dark(), yellow = MAT.plastic('#f59e0b');
  const lidarMat = new THREE.MeshBasicMaterial({color: '#22d3ee', transparent: true, opacity: 0.24, side: THREE.DoubleSide});
  const chassis = new THREE.Mesh(rbox(0.098, 0.024, 0.068, 0.005), yellow); chassis.position.y = 0.020;
  const deck = new THREE.Mesh(rbox(0.088, 0.006, 0.060, 0.002), dark); deck.position.y = 0.035;
  const lidarTower = new THREE.Mesh(cylY(0.011, 0.018), dark); lidarTower.position.set(-0.028, 0.046, 0);
  const lidarScan = new THREE.Group(); lidarScan.position.set(-0.028, 0.056, 0);
  const lidarCap = new THREE.Mesh(cylY(0.012, 0.006), MAT.plastic('#06b6d4'));
  const fanGeo = new THREE.CircleGeometry(0.078, 24, -0.55, 1.1); fanGeo.rotateX(-Math.PI / 2);
  const fan = new THREE.Mesh(fanGeo, lidarMat); fan.position.y = 0.001;
  lidarScan.add(lidarCap, fan);
  const cargoSet = buildWorkpieceSet(); cargoSet.group.position.set(0.014, 0.050, 0);
  for (const sx of [-0.031, 0.031]) for (const sz of [-0.032, 0.032]) {
    const wh = new THREE.Mesh(cylZ(0.011, 0.008), dark); wh.position.set(sx, 0.011, sz); agv.add(wh);
  }
  agv.add(chassis, deck, lidarTower, lidarScan, cargoSet.group);
  return {group: agv, lidarScan, cargo: cargoSet.group, setCargoType: (idx) => cargoSet.setMode(idx, true)};
}

export function buildRobotLineRig() {
  const root = new THREE.Group(), dark = MAT.dark(), steel = MAT.steel();
  const glassMat = new THREE.MeshStandardMaterial({color: '#bae6fd', transparent: true, opacity: 0.36, roughness: 0.12});
  const sparkMat = new THREE.MeshStandardMaterial({color: '#f97316', emissive: '#ea580c', emissiveIntensity: 1.6, transparent: true, opacity: 0.85});

  // 1. Băng tải cấp phôi phía trái–trước (chân chạm sàn y = 0.026)
  const conv = new THREE.Group();
  const beltBed = new THREE.Mesh(rbox(0.24, 0.016, 0.068, 0.003), MAT.anod('#334155')); beltBed.position.set(-0.14, 0.088, 0.032);
  const beltTop = new THREE.Mesh(rbox(0.22, 0.004, 0.054, 0.001), dark); beltTop.position.set(-0.14, 0.098, 0.032);
  for (const lx of [-0.23, -0.05]) for (const lz of [0.002, 0.062]) {
    const leg = new THREE.Mesh(rbox(0.012, 0.056, 0.012, 0.001), steel); leg.position.set(lx, 0.054, lz); conv.add(leg);
  }
  conv.add(beltBed, beltTop); setDrag(conv);

  const wp = buildWorkpieceSet(); wp.group.position.set(-0.22, 0.112, 0.032);

  // 2. Trung tâm gia công CNC buồng kín cửa kính trượt mở mặt trước
  const cnc = new THREE.Group(); cnc.position.set(0, 0, -0.082);
  const cncBase = new THREE.Mesh(rbox(0.17, 0.086, 0.10, 0.004), MAT.anod('#3f4a59')); cncBase.position.y = 0.069;
  const cncChuck = new THREE.Mesh(cylY(0.026, 0.014), dark); cncChuck.position.set(0, 0.119, 0.004);
  const cncBack = new THREE.Mesh(rbox(0.17, 0.125, 0.020, 0.003), dark); cncBack.position.set(0, 0.174, -0.040);
  const cncRoof = new THREE.Mesh(rbox(0.17, 0.014, 0.10, 0.003), MAT.shell('#e2e8f0')); cncRoof.position.y = 0.242;
  const cncDoor = new THREE.Mesh(rbox(0.135, 0.110, 0.005, 0.001), glassMat); cncDoor.position.set(0, 0.174, 0.046);
  const cncHead = new THREE.Mesh(cylY(0.013, 0.044), MAT.plastic('#eab308')); cncHead.position.set(0, 0.204, 0.004);
  const spGeo = new THREE.TorusGeometry(0.022, 0.0032, 8, 20, Math.PI * 1.5); spGeo.rotateX(Math.PI / 2);
  const sparkRing = new THREE.Mesh(spGeo, sparkMat); sparkRing.position.set(0, 0.136, 0.004);
  cnc.add(cncBase, cncChuck, cncBack, cncRoof, cncDoor, cncHead, sparkRing);

  // 3. Robot hỗ trợ cấp phôi (-0.108) & Robot chức năng gắp thành phẩm đặt lên AGV (+0.108)
  const pedL = new THREE.Mesh(rbox(0.072, 0.058, 0.072, 0.003), dark); pedL.position.set(-0.108, 0.055, -0.045);
  const armSupport = buildRobotArm('#e2e8f0', 0.96); armSupport.group.position.set(-0.108, 0.084, -0.045); setDrag(armSupport.group);
  const pedR = new THREE.Mesh(rbox(0.072, 0.058, 0.072, 0.003), dark); pedR.position.set(0.108, 0.055, -0.012);
  const armFunc = buildRobotArm('#ea580c', 0.96); armFunc.group.position.set(0.108, 0.084, -0.012); setDrag(armFunc.group);

  // 4. Vạch từ trường & Xe tự hành AGV phía trước
  const guideStrip = new THREE.Mesh(rbox(0.46, 0.002, 0.014, 0.0005), MAT.plastic('#2563eb')); guideStrip.position.set(0, 0.027, 0.112);
  const agv = buildAgvUnit(); agv.group.position.set(0.082, 0.026, 0.112); setDrag(agv.group);

  root.add(tag(conv, 'bang_tai'), tag(wp.group, 'bang_tai'), tag(cnc, 'may_cong_tac'), pedL, tag(armSupport.group, 'robot_ho_tro'), pedR, tag(armFunc.group, 'robot_chuc_nang'), guideStrip, tag(agv.group, 'xe_agv'));

  const PICK = [-0.082, 0.112, 0.032], CHUCK = [0, 0.136, -0.078], DROP = [0.096, 0.076, 0.112];
  const HOME_L = [-0.155, 0.175, 0.010], HOME_R = [0.165, 0.175, 0.045];

  function update(S, T) {
    const p = S.prog || 0, prd = S.prodIdx || 0;
    wp.setMode(prd, p >= 0.50); agv.setCargoType(prd);
    let doorOpen = 0, cutting = false;
    if (p < 0.20) {
      const u = smooth(p / 0.20);
      wp.group.visible = true; wp.group.position.set(lerp(-0.22, PICK[0], u), PICK[1], PICK[2]);
      armSupport.reachTo(lerp(HOME_L[0], PICK[0], u), lerp(HOME_L[1], PICK[1], u), lerp(HOME_L[2], PICK[2], u), u > 0.85 ? 0.95 : 0.15);
      armFunc.reachTo(HOME_R[0], HOME_R[1], HOME_R[2], 0.15);
      agv.cargo.visible = false; agv.group.position.x = lerp(-0.16, 0.082, u);
    } else if (p < 0.38) {
      const u = smooth((p - 0.20) / 0.18); doorOpen = 1;
      const tx = lerp(PICK[0], CHUCK[0], u), ty = lerp(PICK[1], CHUCK[1], u) + Math.sin(u * Math.PI) * 0.046, tz = lerp(PICK[2], CHUCK[2], u);
      armSupport.reachTo(tx, ty, tz, u < 0.92 ? 0.95 : 0.15);
      wp.group.visible = true; wp.group.position.set(tx, ty, tz); // Khóa khít tâm kẹp TCP = 0,000 mm!
      armFunc.reachTo(HOME_R[0], HOME_R[1], HOME_R[2], 0.15);
      agv.cargo.visible = false; agv.group.position.x = 0.082;
    } else if (p < 0.62) {
      const u = smooth((p - 0.38) / 0.24); doorOpen = 0; cutting = true;
      wp.group.visible = true; wp.group.position.set(CHUCK[0], CHUCK[1], CHUCK[2]);
      armSupport.reachTo(lerp(CHUCK[0], HOME_L[0], Math.min(1, u * 2.2)), lerp(CHUCK[1] + 0.04, HOME_L[1], Math.min(1, u * 2.2)), lerp(CHUCK[2], HOME_L[2], Math.min(1, u * 2.2)), 0.15);
      armFunc.reachTo(lerp(HOME_R[0], 0.065, u), lerp(HOME_R[1], 0.180, u), lerp(HOME_R[2], -0.045, u), 0.15);
      agv.cargo.visible = false; agv.group.position.x = 0.082;
    } else if (p < 0.82) {
      const u = smooth((p - 0.62) / 0.20); doorOpen = 1;
      const tx = lerp(CHUCK[0], DROP[0], u), ty = lerp(CHUCK[1], DROP[1], u) + Math.sin(u * Math.PI) * 0.056, tz = lerp(CHUCK[2], DROP[2], u);
      armFunc.reachTo(tx, ty, tz, u < 0.92 ? 0.95 : 0.15);
      wp.group.visible = true; wp.group.position.set(tx, ty, tz); // Khóa khít tâm kẹp TCP = 0,000 mm!
      armSupport.reachTo(HOME_L[0], HOME_L[1], HOME_L[2], 0.15);
      agv.cargo.visible = false; agv.group.position.x = 0.082;
    } else {
      const u = smooth((p - 0.82) / 0.18); doorOpen = 0;
      wp.group.visible = false;
      armSupport.reachTo(HOME_L[0], HOME_L[1], HOME_L[2], 0.15);
      armFunc.reachTo(lerp(DROP[0], HOME_R[0], u), lerp(DROP[1] + 0.045, HOME_R[1], u), lerp(DROP[2], HOME_R[2], u), 0.15);
      agv.cargo.visible = true; agv.group.position.x = lerp(0.082, -0.185, u);
    }
    cncDoor.position.x = doorOpen ? -0.068 : 0;
    cncHead.position.y = cutting ? 0.168 + Math.sin(T * 24) * 0.003 : 0.204;
    cncHead.rotation.y = cutting ? T * 16 : T * 2;
    sparkRing.visible = cutting; sparkRing.rotation.y = T * 14;
    agv.lidarScan.rotation.y = T * 5.5;
  }
  return {group: root, update};
}
