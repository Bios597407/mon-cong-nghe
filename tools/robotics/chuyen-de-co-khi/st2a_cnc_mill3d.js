// Chuyên đề 2A (KNTT Bài 5–7 & CD Bài 8): Trung tâm Phay CNC 3 trục — Ê-tô kẹp phôi, Gốc W (G54), 3 Vít me bi + Encoder vòng kín, Tay thay dao đôi ATC & Bóc rãnh kim loại thật.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {millArcPoint} from './kinematics_cd.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, makeCutHousing, makeGear, makeHelix} from '../kit/cad_cut.js';

const K = 0.0014; // tỉ lệ không gian: 1 mm phôi = 0.0014 m

// Tạo 36 điểm phân đoạn dọc đúng biên dạng cắt G-code N40 -> N50 -> N60 -> N70 để bóc rãnh kim loại 6 mm thời gian thực!
function buildMillSlotPath() {
  const pts = [];
  for (let i = 0; i < 12; i++) pts.push([-30 + ((i + 0.5) / 12) * 60, -18, 0]);
  for (let i = 0; i < 10; i++) pts.push([30, -18 + ((i + 0.5) / 10) * 32, Math.PI / 2]);
  for (let i = 0; i < 14; i++) pts.push(millArcPoint((i + 0.5) / 14));
  return pts;
}

export function buildCncMill2A() {
  const gMill = new THREE.Group();
  const bed = new THREE.Mesh(rbox(0.56, 0.044, 0.42, 0.006), MAT.dark());
  bed.position.set(-0.04, 0.048, 0); tagCut(bed, 'ban_may_vit_me'); gMill.add(bed);

  // Thân cột đứng Z + Sống trượt tuyến tính trục Z + Vít me bi Z + Servo & Cảm biến Encoder phản hồi trục Z
  const colZ = new THREE.Mesh(rbox(0.11, 0.34, 0.12, 0.006), MAT.anod('#334155'));
  colZ.position.set(-0.04, 0.240, -0.145); tagCut(colZ, 'truc_chinh_dao'); gMill.add(colZ);
  for (const rx of [-0.072, -0.008]) {
    const zRail = new THREE.Mesh(rbox(0.008, 0.25, 0.008, 0.001), MAT.steel());
    zRail.position.set(rx, 0.245, -0.082); tagCut(zRail, 'truc_chinh_dao'); gMill.add(zRail);
  }
  const screwZ = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.25, 14), MAT.steel());
  screwZ.position.set(-0.04, 0.245, -0.082);
  const servoZ = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.036, 16), MAT.dark()); servoZ.position.set(-0.04, 0.428, -0.125);
  const encZ = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.014, 16), MAT.plastic('#7e22ce')); encZ.position.set(-0.04, 0.453, -0.125);
  tagCut(screwZ, 'truc_chinh_dao', null, true); tagCut(servoZ, 'ban_may_vit_me', null, true); tagCut(encZ, 'ban_may_vit_me', null, true);
  gMill.add(screwZ, servoZ, encZ);

  // Vỏ buồng gia công CNC + Cửa kính an toàn ĐÃ MỞ LÙA SANG PHẢI (không che mờ vùng cắt gọt!)
  const cab = makeCutHousing(0.55, 0.34, 0.41, 0.007, MAT.shell('#e2e8f0'), {top: true, bottom: false});
  cab.position.set(-0.04, 0.240, 0); gMill.add(cab);
  const openDoor = new THREE.Group(); openDoor.position.set(0.175, 0.240, 0.203); gMill.add(openDoor);
  const doorGlass = new THREE.Mesh(rbox(0.11, 0.27, 0.005, 0.0015), new THREE.MeshPhysicalMaterial({color: '#bae6fd', roughness: 0.08, transparent: true, opacity: 0.26}));
  const doorHandle = new THREE.Mesh(rbox(0.008, 0.075, 0.014, 0.002), MAT.dark()); doorHandle.position.set(-0.046, 0, 0.008);
  openDoor.add(doorGlass, doorHandle);

  // Bảng điều khiển máy CNC (MCU: Màn hình + Bàn phím dữ liệu + Cụm nút vận hành & E-Stop, KNTT H6.3 / CD H7.5)
  const pendant = new THREE.Group(); pendant.position.set(0.31, 0.230, 0.08); pendant.rotation.y = -0.26;
  const pBox = new THREE.Mesh(rbox(0.12, 0.185, 0.044, 0.006), MAT.anod('#1e293b'));
  const pScr = new THREE.Mesh(rbox(0.096, 0.070, 0.005, 0.002), new THREE.MeshStandardMaterial({color: '#0284c7', emissive: '#0284c7', emissiveIntensity: 0.45}));
  pScr.position.set(0, 0.044, 0.023);
  const pKeys = new THREE.Mesh(rbox(0.092, 0.040, 0.005, 0.0015), MAT.anod('#475569')); pKeys.position.set(0, -0.018, 0.023);
  const eStop = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.012, 16), MAT.plastic('#dc2626'));
  eStop.geometry.rotateX(Math.PI / 2); eStop.position.set(-0.035, -0.062, 0.025);
  pendant.add(pBox, pScr, pKeys, eStop); tagCut(pendant, 'bang_dieu_khien', null, true); gMill.add(pendant);

  // Truyền động trục Y: 2 Sống trượt Y + Vít me bi Y + Động cơ Servo Y + Encoder phản hồi kín Y
  for (const rx of [-0.14, 0.06]) {
    const yRail = new THREE.Mesh(rbox(0.009, 0.008, 0.25, 0.001), MAT.steel());
    yRail.position.set(rx, 0.074, -0.01); tagCut(yRail, 'ban_may_vit_me'); gMill.add(yRail);
  }
  const screwY = makeHelix(0.006, 0.0018, 14, 0.24, MAT.steel());
  screwY.geometry.rotateX(Math.PI / 2); screwY.position.set(-0.04, 0.076, -0.13);
  const servoY = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.034, 16), MAT.dark());
  servoY.geometry.rotateX(Math.PI / 2); servoY.position.set(-0.04, 0.076, 0.132);
  const encY = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 16), MAT.plastic('#7e22ce'));
  encY.geometry.rotateX(Math.PI / 2); encY.position.set(-0.04, 0.076, 0.155);
  tagCut(screwY, 'ban_may_vit_me', null, true); tagCut(servoY, 'ban_may_vit_me', null, true); tagCut(encY, 'ban_may_vit_me', null, true);
  gMill.add(screwY, servoY, encY);

  // Yên trượt Y + 2 Sống trượt X + Vít me bi X + Động cơ Servo X & Encoder phản hồi X
  const saddleY = new THREE.Group(); saddleY.position.set(-0.04, 0.086, 0); gMill.add(saddleY);
  const sadMesh = new THREE.Mesh(rbox(0.32, 0.016, 0.17, 0.003), MAT.anod('#475569'));
  for (const rz of [-0.054, 0.054]) {
    const xRail = new THREE.Mesh(rbox(0.29, 0.007, 0.008, 0.001), MAT.steel());
    xRail.position.set(0, 0.011, rz); saddleY.add(xRail);
  }
  const screwX = makeHelix(0.0055, 0.0016, 14, 0.26, MAT.steel());
  screwX.geometry.rotateZ(-Math.PI / 2); screwX.position.set(-0.13, 0.011, 0);
  const servoX = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.036, 16), MAT.dark());
  servoX.geometry.rotateZ(Math.PI / 2); servoX.position.set(0.178, 0.010, 0);
  const encX = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 16), MAT.plastic('#7e22ce'));
  encX.geometry.rotateZ(Math.PI / 2); encX.position.set(0.202, 0.010, 0);
  saddleY.add(sadMesh, screwX, servoX, encX); tagCut(saddleY, 'ban_may_vit_me', 'prog');

  // Bàn máy rãnh chữ T + Ê-TÔ MÁY PHAY KẸP CHẶT PHÔI (H7.4 KNTT & H8.11 CD) + GỐC PHÔI W (G54) + PHÔI BÓC RÃNH 36 ĐOẠN THẬT!
  const tableX = new THREE.Group(); tableX.position.set(0, 0.020, 0); saddleY.add(tableX);
  const tblMesh = new THREE.Mesh(rbox(0.25, 0.014, 0.15, 0.003), MAT.steel());
  const viseBase = new THREE.Mesh(rbox(0.146, 0.008, 0.126, 0.002), MAT.anod('#1e293b')); viseBase.position.y = 0.011;
  const jawRear = new THREE.Mesh(rbox(0.134, 0.022, 0.014, 0.002), MAT.anod('#334155')); jawRear.position.set(0, 0.022, -0.052);
  const jawFront = jawRear.clone(); jawFront.position.z = 0.052;
  const viseScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.028, 6), MAT.gold());
  viseScrew.geometry.rotateX(Math.PI / 2); viseScrew.position.set(0, 0.022, 0.070);
  tableX.add(tblMesh, viseBase, jawRear, jawFront, viseScrew);

  // Phôi nhôm: phần đế kẹp (y_top = 0.028 => world Y = 0.086 + 0.020 + 0.028 = 0.1340 m) + Đảo lõi Thanh liên kết + 36 khối rãnh cắt sâu 6 mm (0.0084 m -> mặt trên phôi world Y_SURF = 0.1424 m!)
  const billet = new THREE.Mesh(rbox(0.124, 0.014, 0.090, 0.002), MAT.alu()); billet.position.y = 0.021;
  const coreBoss = new THREE.Mesh(rbox(0.062, 0.0084, 0.032, 0.003), MAT.alu()); coreBoss.position.set(0, 0.0322, 0);
  tableX.add(billet, coreBoss);

  const slotMatRaw = MAT.anod('#94a3b8'), slotMatCut = MAT.gold();
  const cutBlocks = buildMillSlotPath().map(([xm, ym, ang]) => {
    const blk = new THREE.Mesh(rbox(0.015, 0.0084, 0.017, 0.0015), slotMatRaw);
    blk.position.set(xm * K, 0.0322, -ym * K); blk.rotation.y = ang; // +Y hướng ra xa người đứng máy (hệ toạ độ thuận tay phải)
    tableX.add(blk); return blk;
  });

  // Biểu tượng Hệ trục Gốc phôi W (G54: +X đỏ, +Y lục, +Z lam — KNTT Hình 7.5 & CD Hình 8.6)
  const wOrigin = new THREE.Group(); wOrigin.position.set(0, 0.037, 0);
  const wDot = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 10, 8), MAT.plastic('#eab308'));
  const axX = new THREE.Mesh(rbox(0.022, 0.0022, 0.0022, 0.0005), MAT.plastic('#ef4444')); axX.position.x = 0.011;
  const axY = new THREE.Mesh(rbox(0.0022, 0.0022, 0.022, 0.0005), MAT.plastic('#22c55e')); axY.position.z = -0.011;
  const axZ = new THREE.Mesh(rbox(0.0022, 0.022, 0.0022, 0.0005), MAT.plastic('#0284c7')); axZ.position.y = 0.011;
  wOrigin.add(wDot, axX, axY, axZ); tableX.add(wOrigin);
  tagCut(tableX, 'ban_may_vit_me', 'prog', true);

  // Đầu trục chính Z + Dao phay ngón Ø12 + Vòi tưới nguội M08 + Chùm phoi kim loại khi cắt
  const headZ = new THREE.Group(); headZ.position.set(-0.04, 0.1704, 0); gMill.add(headZ);
  const spHousing = new THREE.Mesh(rbox(0.074, 0.094, 0.092, 0.005), MAT.anod('#1e3a8a')); spHousing.position.set(0, 0.068, -0.012);
  // Một bộ dao: bầu kẹp côn và dao phay ngón. Dao cũ màu thép, dao T01 màu vàng
  const lamDao = (mau) => { const g = new THREE.Group(), h = new THREE.Mesh(new THREE.ConeGeometry(0.017, 0.026, 18), MAT.dark()), d = new THREE.Mesh(new THREE.CylinderGeometry(0.0084, 0.0084, 0.032, 16), mau); h.geometry.rotateX(Math.PI); h.position.y = 0.017; d.position.y = -0.012; const con = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0125, 0.022, 18), MAT.steel()); con.position.y = 0.041; g.add(h, d, con); // chuôi côn cắm lên trục chính
    g.userData.dao = d; return g; };
  const spindleRot = new THREE.Group(), daoTC = lamDao(MAT.gold().clone()), cutter = daoTC.userData.dao;
  const cutterTip = new THREE.Object3D(); cutterTip.position.set(0, -0.028, 0);
  spindleRot.add(daoTC, cutterTip);
  const chipSwarm = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const ch = new THREE.Mesh(rbox(0.004, 0.0018, 0.0025, 0.0004), MAT.gold());
    const a = (i / 6) * Math.PI * 2; ch.position.set(Math.cos(a) * 0.015, -0.022 + (i % 3) * 0.004, Math.sin(a) * 0.015);
    chipSwarm.add(ch);
  }
  const coolNoz = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0048, 0.046, 12), MAT.plastic('#2563eb'));
  coolNoz.geometry.rotateZ(0.58); coolNoz.position.set(0.033, 0.004, 0.012);
  const coolJet = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.0045, 0.042, 12), new THREE.MeshPhysicalMaterial({color: '#38bdf8', roughness: 0.1, transparent: true, opacity: 0.65}));
  coolJet.geometry.rotateZ(0.58); coolJet.position.set(0.018, -0.016, 0.008);
  headZ.add(spHousing, spindleRot, chipSwarm, coolNoz, coolJet); tagCut(headZ, 'truc_chinh_dao', 'prog', true);

  // Ổ tích 8 dao + TAY GẮP ĐÔI THAY DAO TỰ ĐỘNG CHỮ S (ATC — KNTT Hình 6.6b & Hình 6.7!)
  // Dao chờ đã lật thẳng đứng ở x = −0,21; trục chính ở x = −0,04; trục quay của tay đôi thẳng đứng, ở đúng giữa hai dao
  const X_CHO = -0.21, X_TC = -0.04, Y_THAY = 0.1704 + 34 * K, DON = (X_TC - X_CHO) / 2, HA = 0.032;
  const atcUnit = new THREE.Group(); gMill.add(atcUnit);
  const atcMag = new THREE.Group(); atcMag.position.set(X_CHO - 0.022, Y_THAY + 0.031 + 0.038, 0); atcUnit.add(atcMag);
  const atcDisc = makeGear(0.054, 0.013, 8, MAT.anod('#ea580c'), 0.013); atcDisc.geometry.rotateY(Math.PI / 2);
  atcMag.add(atcDisc); const daoO = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, tl = new THREE.Mesh(new THREE.CylinderGeometry(i % 2 ? 0.0038 : 0.006, 0.007, 0.032, 12), i % 2 ? MAT.steel() : MAT.gold());
    tl.geometry.rotateZ(Math.PI / 2); tl.position.set(0.020, Math.cos(a) * 0.038, Math.sin(a) * 0.038);
    atcMag.add(tl); daoO.push(tl);
  }
  const daoCho = lamDao(MAT.steel().clone()); daoCho.position.set(X_CHO, Y_THAY, 0); const oLat = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.026, 18), MAT.dark()); oLat.position.y = 0.043; daoCho.add(oLat); atcUnit.add(daoCho);
  const atcArm = new THREE.Group(); atcArm.position.set((X_CHO + X_TC) / 2, Y_THAY + 0.010, 0); atcUnit.add(atcArm);
  const armHub = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.014, 16), MAT.dark()), trucTay = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.150, 14), MAT.steel()); trucTay.position.y = 0.078;
  const armBar = new THREE.Mesh(rbox(2 * DON - 0.040, 0.008, 0.012, 0.003), MAT.anod('#f97316')); atcArm.add(armHub, trucTay, armBar);
  const hopTay = new THREE.Mesh(rbox(0.034, 0.030, 0.034, 0.003), MAT.anod('#475569')); hopTay.position.set(atcArm.position.x, Y_THAY + 0.135, 0); const doTay = new THREE.Mesh(rbox(0.024, 0.024, 0.150, 0.003), MAT.anod('#334155')); doTay.position.set(atcArm.position.x, Y_THAY + 0.135, -0.090); atcUnit.add(hopTay, doTay);
  const daoTay = [-1, 1].map((s) => {
    const mo = new THREE.Mesh(new THREE.TorusGeometry(0.0175, 0.0035, 8, 20, Math.PI * 1.1), MAT.dark()); mo.geometry.rotateZ(s < 0 ? -Math.PI * 0.55 : Math.PI * 0.45); mo.geometry.rotateX(Math.PI / 2); mo.position.x = s * DON; // mỏ kẹp hở nửa vòng nên vào ra được cổ bầu dao
    const d = lamDao(MAT.gold().clone()); d.position.set(s * DON, -0.010, 0); atcArm.add(mo, d); return d;
  });
  tagCut(atcUnit, 'atc_u_dao', null, true);

  function update(st, T = 0) {
    saddleY.position.z = st.yMm * K;
    tableX.position.x = -st.xMm * K;
    // Mặt trên phôi ở world Y = 0.1424 m, cutterTip ở local -0.028 => khi zMm = 0, headZ.y = 0.1704 m -> vTip.y === 0.1424 m (0.00 mm!)
    headZ.position.y = 0.1704 + st.zMm * K;
    spindleRot.rotation.y = st.daThay ? -T * 20 : 0; // trục chính quay thuận kim đồng hồ khi nhìn từ trục chính xuống phôi; đứng yên trong lúc thay dao
    cutter.scale.set(st.toolD / 12, 1, st.toolD / 12); daoTC.visible = !st.atcCam; cutter.material.color.set(st.daThay ? '#d4a017' : '#94a3b8');
    screwY.rotation.z = st.yMm * 0.28;
    screwX.rotation.x = st.xMm * 0.28;
    screwZ.rotation.y = st.zMm * 0.30;
    atcMag.rotation.x = st.oDao * (Math.PI / 4);
    const dangXoay = st.oDao > 0.01 && st.oDao < 0.99, day = (4 - Math.round(st.oDao) + 8) % 8; daoO.forEach((t, i) => { t.visible = dangXoay || i !== day; });
    daoCho.visible = !st.atcCam && !dangXoay; daoCho.userData.dao.material.color.set(st.daThay ? '#94a3b8' : '#d4a017');
    atcArm.rotation.y = Math.PI / 2 - st.atcSwing * Math.PI; atcArm.position.y = Y_THAY + 0.010 - st.atcHa * HA;
    daoTay.forEach((d, i) => { d.visible = st.atcCam; d.userData.dao.material.color.set(i === 0 ? '#d4a017' : '#94a3b8'); });
    coolJet.visible = st.coolantOn;
    chipSwarm.visible = st.cutting;
    chipSwarm.rotation.y = -T * 24;

    // Bóc vật liệu thật: các đoạn phôi dao đã cắt qua hạ từ dày 6 mm xuống sàn rãnh sáng kim loại!
    const nCut = Math.floor(st.cutFrac * cutBlocks.length);
    for (let i = 0; i < cutBlocks.length; i++) {
      const done = i < nCut;
      cutBlocks[i].scale.y = done ? 0.08 : 1;
      cutBlocks[i].position.y = done ? 0.0284 : 0.0322;
      cutBlocks[i].material = done ? slotMatCut : slotMatRaw;
    }
  }
  return {group: gMill, update, parts: {saddleY, tableX, headZ, cutterTip, billet, cutBlocks, wOrigin, atcArm, daoTay, daoCho, daoTC, atcMag}};
}
