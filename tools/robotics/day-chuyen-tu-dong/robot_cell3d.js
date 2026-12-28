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

/** Điểm trên đường đi [[mốc, [x, y, z]], …] tại thời điểm p; mọi đoạn nối nhau êm. */
export const theo = (D, p) => { let i = 0; while (i < D.length - 2 && p > D[i + 1][0]) i++; const [a, A] = D[i], [b, B] = D[i + 1], u = smooth((p - a) / (b - a)); return A.map((v, k) => lerp(v, B[k], u)); };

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
  // Trục đã tiện bậc ở máy tiện, vào ô này chỉ phay rãnh then; bích khoét lỗ tâm; vỏ hộp phay hốc
  const truc = (m) => { const g3 = new THREE.Group(); g3.add(new THREE.Mesh(cylX(0.013, 0.024), m)); for (const x of [-0.018, 0.018]) { const b = new THREE.Mesh(cylX(0.009, 0.014), m); b.position.x = x; g3.add(b); } return g3; };
  const rawShaft = truc(rawMat);
  const rawFlange = new THREE.Mesh(cylY(0.022, 0.018), rawMat);
  const rawBox = new THREE.Mesh(rbox(0.040, 0.024, 0.034, 0.002), rawMat);
  const finShaft = truc(steel);
  const keyway = new THREE.Mesh(rbox(0.016, 0.003, 0.005, 0.0005), MAT.dark()); keyway.position.set(0, 0.012, 0);
  finShaft.add(keyway);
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
export function buildRobotArm(armColor = '#f97316', sc = 1.0, customMat = null, dungCu = 'kep') {
  const L1 = 0.108, L2 = 0.096, L3 = 0.036;
  const root = new THREE.Group(); root.scale.setScalar(sc);
  const bodyMat = customMat || MAT.plastic(armColor), dark = customMat || MAT.dark(), steel = customMat || MAT.steel();
  const basePlate = new THREE.Mesh(cylY(0.028, 0.012), dark); basePlate.position.y = 0.006;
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
  // Đầu dụng cụ: tay kẹp, trục dao phay hoặc mỏ hàn; mũi dụng cụ luôn trùng điểm TCP
  const dao = new THREE.Group(); fingerL.visible = fingerR.visible = dungCu === 'kep';
  if (dungCu === 'phay') { const than = new THREE.Mesh(cylY(0.0075, 0.010), dark), mui = new THREE.Mesh(cylY(0.0032, 0.012, 0.0004, 6), customMat || MAT.gold()); than.position.y = 0.024; mui.position.y = 0.030; dao.add(than, mui); }
  if (dungCu === 'han') { const mo = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0062, 0.013, 16), dark), day = new THREE.Mesh(cylY(0.0011, 0.006, 0.0002, 8), MAT.gold()); mo.position.y = 0.0265; day.position.y = 0.033; dao.add(mo, day); }
  j4Wrist.add(wrHub, fingerL, fingerR, tcp, dao);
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
  return {group: root, pose, reachTo, tcp, dao};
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
  const phoiMat = new THREE.MeshStandardMaterial({color: '#cbd5e1', metalness: 0.7, roughness: 0.3, emissive: '#475569', emissiveIntensity: 0.55});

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
  const cnc = new THREE.Group(); cnc.position.set(0, 0, -0.110);
  const cncBase = new THREE.Mesh(rbox(0.17, 0.086, 0.10, 0.004), MAT.anod('#3f4a59')); cncBase.position.y = 0.069;
  const cncChuck = new THREE.Mesh(cylY(0.026, 0.014), dark); cncChuck.position.set(0, 0.119, 0.004);
  const cncBack = new THREE.Mesh(rbox(0.17, 0.145, 0.020, 0.003), dark); cncBack.position.set(0, 0.184, -0.040);
  const cncRoof = new THREE.Mesh(rbox(0.17, 0.014, 0.088, 0.003), MAT.shell('#e2e8f0')); cncRoof.position.set(0, 0.262, -0.006);
  const cncDoor = new THREE.Mesh(rbox(0.150, 0.142, 0.005, 0.001), glassMat); cncDoor.position.set(0, 0.184, 0.046);
  const cncHead = new THREE.Mesh(cylY(0.013, 0.044), MAT.plastic('#eab308')); cncHead.position.set(0, 0.246, 0.004);
  const daoPhay = new THREE.Mesh(cylY(0.0030, 0.018, 0.0004, 8), steel); daoPhay.position.y = -0.030; cncHead.add(daoPhay); // dao ngón gắn dưới đầu trục chính
  const sparkRing = new THREE.Group(); sparkRing.position.set(0, 0.146, 0.004); // phoi phay văng quanh dao
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.0014, 6, 5), phoiMat); m.scale.set(1.4, 0.5, 0.8); sparkRing.add(m); }
  cnc.add(cncBase, cncChuck, cncBack, cncRoof, cncDoor, cncHead, sparkRing);

  // 3. Robot hỗ trợ cấp phôi (-0.108) & Robot chức năng gắp thành phẩm đặt lên AGV (+0.108)
  const pedL = new THREE.Mesh(rbox(0.072, 0.058, 0.054, 0.003), dark); pedL.position.set(-0.108, 0.055, -0.032);
  const armSupport = buildRobotArm('#e2e8f0', 0.96); armSupport.group.position.set(-0.108, 0.084, -0.032); setDrag(armSupport.group);
  const pedR = new THREE.Mesh(rbox(0.072, 0.058, 0.072, 0.003), dark); pedR.position.set(0.108, 0.055, -0.012);
  const armFunc = buildRobotArm('#ea580c', 0.96); armFunc.group.position.set(0.108, 0.084, -0.012); setDrag(armFunc.group);

  // 4. Vạch từ trường & Xe tự hành AGV phía trước
  const guideStrip = new THREE.Mesh(rbox(0.46, 0.002, 0.014, 0.0005), MAT.plastic('#2563eb')); guideStrip.position.set(0, 0.027, 0.112);
  const agv = buildAgvUnit(); agv.group.position.set(0.082, 0.026, 0.112); setDrag(agv.group);

  root.add(tag(conv, 'bang_tai'), tag(wp.group, 'bang_tai'), tag(cnc, 'may_cong_tac'), pedL, tag(armSupport.group, 'robot_ho_tro'), pedR, tag(armFunc.group, 'robot_chuc_nang'), guideStrip, tag(agv.group, 'xe_agv'));

  const PICK = [-0.082, 0.112, 0.032], CHUCK = [0, 0.136, -0.106], DROP = [0.096, 0.076, 0.112];
  const HOME_L = [-0.155, 0.175, 0.010], HOME_R = [0.165, 0.175, 0.045];

  // Hành trình tâm kẹp của từng rô-bốt theo mốc thời gian: mọi đoạn nối nhau, không nhảy vị trí; tay ra hẳn khỏi máy rồi cửa mới đóng và mới cắt
  const cao = (v, y) => [v[0], y, v[2]], CUA_L = [-0.030, 0.178, -0.030], CUA_R = [0.040, 0.178, -0.030];
  const DUONG_L = [[0, HOME_L], [0.13, cao(PICK, 0.165)], [0.18, PICK], [0.20, PICK], [0.25, cao(PICK, 0.175)], [0.30, CUA_L], [0.345, cao(CHUCK, 0.172)], [0.375, CHUCK], [0.385, CHUCK], [0.41, cao(CHUCK, 0.172)], [0.44, CUA_L], [0.49, cao(PICK, 0.178)], [0.55, HOME_L], [1, HOME_L]];
  const V1 = [0.112, 0.196, 0.076], V2 = [0.040, 0.182, 0.046]; // đi vòng phía trước thân rô-bốt, không quét qua trục đế
  const DUONG_R = [[0, HOME_R], [0.44, HOME_R], [0.50, V1], [0.56, V2], [0.61, CUA_R], [0.625, CUA_R], [0.65, cao(CHUCK, 0.172)], [0.67, CHUCK], [0.68, CHUCK], [0.70, cao(CHUCK, 0.172)], [0.73, CUA_R], [0.765, V2], [0.795, cao(DROP, 0.150)], [0.82, DROP], [0.835, DROP], [0.87, cao(DROP, 0.150)], [0.96, HOME_R], [1, HOME_R]];
  const buoc = (p, a, b) => smooth((p - a) / (b - a));
  root.userData = {wp: wp.group, armSupport, armFunc, cncDoor, cncHead, agv, cnc, CHUCK, DROP, PICK};

  function update(S, T) {
    const p = S.prog || 0, prd = S.prodIdx || 0;
    wp.setMode(prd, p >= 0.535); agv.setCargoType(prd);
    const L = theo(DUONG_L, p), R = theo(DUONG_R, p);
    armSupport.reachTo(...L, 0.15 + 0.80 * (buoc(p, 0.185, 0.198) - buoc(p, 0.377, 0.385)));
    armFunc.reachTo(...R, 0.15 + 0.80 * (buoc(p, 0.671, 0.68) - buoc(p, 0.822, 0.835)));
    wp.group.visible = p < 0.82; agv.cargo.visible = p >= 0.82;
    if (p < 0.20) wp.group.position.set(lerp(-0.22, PICK[0], buoc(p, 0, 0.16)), PICK[1], PICK[2]);
    else wp.group.position.set(...(p < 0.38 ? L : p < 0.675 ? CHUCK : R)); // phôi bám đúng tâm kẹp, hoặc nằm yên trên mâm cặp
    agv.group.position.x = p < 0.5 ? lerp(-0.185, 0.082, buoc(p, 0, 0.20)) : lerp(0.082, -0.185, buoc(p, 0.87, 1));
    const mo = buoc(p, 0.24, 0.275) - buoc(p, 0.45, 0.48) + buoc(p, 0.585, 0.615) - buoc(p, 0.74, 0.77), ha = buoc(p, 0.485, 0.505) - buoc(p, 0.565, 0.585), cutting = ha > 0.98;
    cncDoor.position.y = 0.184 + mo * 0.146; // cửa trượt thẳng lên
    // Mũi dao (thấp hơn tâm đầu dao 39 mm) ăn sâu 2–3 mm dưới mặt phôi rồi chạy theo hình cần phay: rãnh then, lỗ tâm, hốc
    const mat = [0.149, 0.145, 0.148][prd] - 0.0025, q = Math.max(0, Math.min(1, (p - 0.505) / 0.06)), g = q * Math.PI * 2 * (prd === 2 ? 3 : 2), bk = cutting ? 1 : 0, rk = 0.0065 * Math.min(1, q * 8, (1 - q) * 8);
    cncHead.position.set(bk * [0.006 * Math.sin(g), rk * Math.sin(g), 0.009 * Math.sin(g)][prd], 0.246 - ha * (0.246 - mat - 0.039), 0.004 + bk * [0, rk * Math.cos(g), 0.006 * Math.sin(g / 3)][prd]);
    cncHead.rotation.y = ha > 0.02 ? T * 16 : 0;
    sparkRing.visible = cutting; sparkRing.position.x = cncHead.position.x;
    sparkRing.children.forEach((c, i) => { const u = (T * 2.2 + i / 9) % 1, a = i * 2.4; c.position.set(Math.cos(a) * u * 0.026, 0.010 * u - 0.022 * u * u, Math.sin(a) * u * 0.026); c.rotation.y = a + T * 9; });
    agv.lidarScan.rotation.y = T * 5.5;
  }
  return {group: root, update};
}
