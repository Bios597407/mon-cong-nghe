// Chuyên đề 2B (Cánh Diều Bài 5–8 Hình 6.6 & Hình 7.1–7.6): Máy Tiện CNC Băng nghiêng 35°, Ụ trước – Mâm cặp 3 chấu – Ụ động, Đầu tích dao Revolve 8 dao & Bóc phôi tròn xoay 40 lát thật!
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, makeHelix} from '../kit/cad_cut.js';

const KL = 0.0014; // 1 mm = 0.0014 m (Ø48 mm => R = 24 mm = 0.0336 m)
const X_Z0 = -0.024, Y_SP = 0.192, Z_SP = 0.022; // Gốc phôi W (Z = 0, X = 0) tại tâm mặt đầu phải của phôi!
const SLANT = 0.58; // góc băng nghiêng máy tiện CNC ~33.2° (Cánh Diều Hình 7.2)

export function buildCncLathe2B() {
  const gLathe = new THREE.Group();

  // 1. Đế máy & Thân băng nghiêng 35° thật sự có 2 cặp Sống trượt dọc Z + Vít me bi Z + Servo Encoder (Cánh Diều Hình 7.1–7.2)
  const base = new THREE.Mesh(rbox(0.64, 0.044, 0.36, 0.006), MAT.dark());
  base.position.set(0, 0.048, 0); tagCut(base, 'than_bang_nghieng'); gLathe.add(base);
  const bedPedestal = new THREE.Mesh(rbox(0.56, 0.115, 0.16, 0.005), MAT.anod('#1e293b'));
  bedPedestal.position.set(0.01, 0.125, -0.075); tagCut(bedPedestal, 'than_bang_nghieng'); gLathe.add(bedPedestal);

  const slantBed = new THREE.Group();
  slantBed.position.set(0.01, Y_SP, Z_SP);
  slantBed.rotation.x = SLANT; // duy nhất 1 trục Euler X cho băng nghiêng!
  gLathe.add(slantBed);

  const bedCast = new THREE.Mesh(rbox(0.56, 0.048, 0.16, 0.005), MAT.anod('#334155'));
  bedCast.position.set(0, -0.042, -0.105);
  slantBed.add(bedCast);
  for (const rz of [-0.052, -0.148]) {
    const railZ = new THREE.Mesh(rbox(0.46, 0.009, 0.011, 0.0015), MAT.steel());
    railZ.position.set(0.04, -0.014, rz); slantBed.add(railZ);
  }
  const screwZ = new THREE.Group(); screwZ.position.set(-0.17, -0.012, -0.100);
  const scCore = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.42, 12), MAT.steel()); scCore.geometry.rotateZ(-Math.PI / 2); scCore.position.x = 0.21;
  const scHel = makeHelix(0.0052, 0.0012, 22, 0.42, MAT.gold()); scHel.geometry.rotateZ(-Math.PI / 2);
  screwZ.add(scCore, scHel);
  const servoZ = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.036, 16), MAT.dark());
  servoZ.geometry.rotateZ(Math.PI / 2); servoZ.position.set(0.27, -0.012, -0.100);
  const encZ = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 16), MAT.plastic('#7e22ce'));
  encZ.geometry.rotateZ(Math.PI / 2); encZ.position.set(0.295, -0.012, -0.100);
  slantBed.add(screwZ, servoZ, encZ); tagCut(slantBed, 'than_bang_nghieng');

  // 2. Ụ trước (2 — Hình 7.4: Động cơ điện + Truyền đai + Trục chính + Cảm biến tốc độ) & Mâm cặp 3 chấu thủy lực (3 — Hình 7.3)
  const head2 = new THREE.Mesh(rbox(0.145, 0.185, 0.19, 0.006), MAT.anod('#1e293b'));
  head2.position.set(-0.235, 0.165, Z_SP);
  const spMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.082, 18), MAT.dark());
  spMotor.geometry.rotateZ(Math.PI / 2); spMotor.position.set(-0.245, 0.095, Z_SP - 0.11);
  const spEnc = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.018, 16), MAT.plastic('#7e22ce'));
  spEnc.geometry.rotateZ(Math.PI / 2); spEnc.position.set(-0.316, Y_SP, Z_SP);
  tagCut(head2, 'mam_cap_tien'); tagCut(spMotor, 'mam_cap_tien'); tagCut(spEnc, 'mam_cap_tien', null, true);
  gLathe.add(head2, spMotor, spEnc);

  const chuckRot = new THREE.Group(); chuckRot.position.set(-0.155, Y_SP, Z_SP); gLathe.add(chuckRot);
  const chuckBody = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.034, 24), MAT.steel());
  chuckBody.geometry.rotateZ(Math.PI / 2); chuckRot.add(chuckBody);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2, jaw = new THREE.Mesh(rbox(0.024, 0.013, 0.018, 0.002), MAT.dark());
    jaw.position.set(0.020, Math.cos(a) * 0.038, Math.sin(a) * 0.038); jaw.rotation.x = -a;
    chuckRot.add(jaw);
  }

  // 3. PHÔI TRÒN XOAY 40 LÁT ĐỒNG TÂM BÓC VỎ THỜI GIAN THỰC (Z = -72..0 mm => từ x = -0.1248 đến X_Z0 = -0.0240 m!)
  const matRaw = MAT.anod('#64748b'), matTurned = MAT.alu();
  const sliceLenM = (72 * KL) / 40;
  const slices = Array.from({length: 40}, (_, i) => {
    const g = new THREE.CylinderGeometry(24 * KL, 24 * KL, sliceLenM * 1.03, 24);
    g.rotateZ(Math.PI / 2); // trục phôi dọc X => scale(1, r/24, r/24) đổi đường kính thực mà 0 xoay đa trục Euler!
    const m = new THREE.Mesh(g, matRaw);
    const zMidMm = -72 + (i + 0.5) * (72 / 40);
    m.position.x = (X_Z0 + zMidMm * KL) - (-0.155);
    chuckRot.add(m); return m;
  });
  // Phần đuôi phôi kẹp trong chấu mâm cặp
  const gripStub = new THREE.Mesh(new THREE.CylinderGeometry(24 * KL, 24 * KL, 0.026, 22), matRaw);
  gripStub.geometry.rotateZ(Math.PI / 2); gripStub.position.x = 0.022;
  chuckRot.add(gripStub); tagCut(chuckRot, 'mam_cap_tien', null, true);

  // Ký hiệu Gốc phôi W (Z=0, X=0) tại tâm mặt đầu phải của phôi + Ụ ĐỘNG CHỐNG TÂM (Tailstock — Cánh Diều Hình 6.6 tr.32!)
  const wFaceDatum = new THREE.Mesh(new THREE.SphereGeometry(0.0036, 10, 8), MAT.plastic('#eab308'));
  wFaceDatum.position.set(X_Z0, Y_SP, Z_SP); gLathe.add(wFaceDatum);

  const tailstock = new THREE.Group(); tailstock.position.set(0.135, Y_SP, Z_SP); gLathe.add(tailstock);
  const tsBody = new THREE.Mesh(rbox(0.082, 0.072, 0.076, 0.005), MAT.anod('#334155')); tsBody.position.y = -0.018;
  const tsBase = new THREE.Mesh(rbox(0.088, 0.078, 0.070, 0.004), MAT.dark()); tsBase.position.y = -0.084;
  const tsQuill = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.056, 18), MAT.steel());
  tsQuill.geometry.rotateZ(Math.PI / 2); tsQuill.position.x = -0.058;
  const tsCenter = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.026, 18), MAT.gold());
  tsCenter.geometry.rotateZ(Math.PI / 2); tsCenter.position.x = -0.098;
  tailstock.add(tsBody, tsBase, tsQuill, tsCenter); tagCut(tailstock, 'mam_cap_tien');

  // 4. Bàn trượt dọc Z & ngang X (4) trượt KHÍT trên sống trượt băng nghiêng 35° + Đầu tích dao xoay Revolve 8 dao (6 — Hình 7.6 & 8.8)
  // Đặt bên trong hệ tọa độ slantBed (gốc tại Y_SP, Z_SP, xoay SLANT quanh X):
  // Tại local (x = X_Z0 - 0.01 + zMm*KL, y = 0, z = -rMm*KL): khoảng cách tới tâm trục chính (0,0) luôn CHÍNH XÁC = rMm * KL (0.000 mm!)
  const carrZ = new THREE.Group(); slantBed.add(carrZ);
  const zSaddle = new THREE.Mesh(rbox(0.096, 0.016, 0.136, 0.003), MAT.anod('#475569'));
  zSaddle.position.set(0.024, -0.002, -0.100);
  carrZ.add(zSaddle);

  const crossX = new THREE.Group(); carrZ.add(crossX);
  const xSlide = new THREE.Mesh(rbox(0.080, 0.018, 0.096, 0.003), MAT.steel());
  xSlide.position.set(0.032, 0.014, -0.056);
  const turHousing = new THREE.Mesh(rbox(0.044, 0.054, 0.056, 0.003), MAT.anod('#1e293b'));
  turHousing.position.set(0.056, 0.042, -0.056);

  // Đĩa Revolve 8 cạnh đặt tâm tại local (0.018, 0, -0.056); cán dao đang cắt vươn tới đúng mũi hợp kim tại local (0, 0, 0)!
  const turret6 = new THREE.Group(); turret6.position.set(0.018, 0, -0.056);
  const turDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.026, 8), MAT.anod('#ea580c'));
  turDisc.geometry.rotateZ(Math.PI / 2); turret6.add(turDisc);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const holderGrp = new THREE.Group(); holderGrp.rotation.x = a;
    const shank = new THREE.Mesh(rbox(0.020, 0.010, 0.024, 0.0015), MAT.dark());
    shank.position.set(-0.008, 0, 0.042);
    // Mảnh hợp kim dao tiện vàng nhọn chạm đúng (x = -0.018, y = 0, z = +0.056) => trong crossX là (0, 0, 0)!
    const tipGeo = new THREE.ConeGeometry(0.0045, 0.011, 4);
    tipGeo.rotateX(Math.PI / 2);
    const insert = new THREE.Mesh(tipGeo, i % 2 === 0 ? MAT.gold() : MAT.steel());
    insert.position.set(-0.018, 0, 0.051);
    holderGrp.add(shank, insert); turret6.add(holderGrp);
  }
  const activeCuttingTip = new THREE.Object3D(); activeCuttingTip.position.set(0, 0, 0);
  const latheChips = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const ch = new THREE.Mesh(rbox(0.004, 0.002, 0.002, 0.0004), MAT.gold());
    ch.position.set(0.004, 0.006 + i * 0.003, -0.004 - i * 0.002); latheChips.add(ch);
  }
  const lCoolJet = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.004, 0.036, 10), new THREE.MeshPhysicalMaterial({color: '#38bdf8', roughness: 0.1, transparent: true, opacity: 0.65}));
  lCoolJet.geometry.rotateX(0.7); lCoolJet.position.set(0.004, 0.014, -0.014);
  crossX.add(xSlide, turHousing, turret6, activeCuttingTip, latheChips, lCoolJet);
  tagCut(carrZ, 'dau_revolve_6', 'prog', true);

  // 5. Bảng điều khiển máy tiện CNC (5 — Cánh Diều Hình 7.5)
  const panel5 = new THREE.Group(); panel5.position.set(0.25, 0.215, 0.13); panel5.rotation.y = -0.28;
  const pBox = new THREE.Mesh(rbox(0.115, 0.175, 0.042, 0.005), MAT.anod('#1e293b'));
  const pScr = new THREE.Mesh(rbox(0.092, 0.066, 0.005, 0.002), new THREE.MeshStandardMaterial({color: '#0284c7', emissive: '#0284c7', emissiveIntensity: 0.45}));
  pScr.position.set(0, 0.042, 0.022);
  const eStop = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.012, 16), MAT.plastic('#dc2626'));
  eStop.geometry.rotateX(Math.PI / 2); eStop.position.set(-0.032, -0.056, 0.024);
  panel5.add(pBox, pScr, eStop); tagCut(panel5, 'bang_dieu_khien', null, true); gLathe.add(panel5);

  function update(st, T = 0) {
    chuckRot.rotation.x = st.quay ? T * 18 : 0;
    // Bàn dao dọc Z chạy dọc băng nghiêng theo đúng tọa độ Z G-code; bàn ngang X ăn đúng bán kính R = X/2!
    carrZ.position.x = (X_Z0 - 0.01) + st.latheZmm * KL;
    crossX.position.z = -st.latheRmm * KL;
    screwZ.rotation.x = st.latheZmm * 0.30;
    // Xoay đầu tích dao Revolve đưa đúng số dao (#1 -> slot 1, #3 -> slot 3, #5 -> slot 5) vào vị trí cắt (0,0,0)!
    turret6.rotation.x = -(((st.turretPos ?? st.turretSlot) - 1) / 8) * Math.PI * 2;
    latheChips.visible = st.cutting;
    lCoolJet.visible = st.coolantOn;

    // Bóc phôi tròn xoay 40 lát thời gian thực từ Ø48 -> Ø36 -> Ø24 + rãnh Ø20!
    for (let i = 0; i < slices.length; i++) {
      const rMm = st.sliceRadiiMm[i] ?? 24;
      const kR = rMm / 24;
      slices[i].scale.set(1, kR, kR);
      slices[i].material = rMm < 23.6 ? matTurned : matRaw;
    }
  }
  return {group: gLathe, update, parts: {slantBed, chuckRot, slices, tailstock, carrZ, crossX, turret6, activeCuttingTip, wFaceDatum}};
}
