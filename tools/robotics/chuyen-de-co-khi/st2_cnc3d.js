// Trạm 2 (Chuyên đề 2): 2A Trung tâm Phay CNC 3 trục ATC (KNTT H6.1–6.8) & 2B Máy Tiện CNC Revolve (Cánh Diều H7.1–7.6).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, makeCutHousing, makeGear, makeHelix} from '../kit/cad_cut.js';
import {computeCncState} from './kinematics_cd.js';

export function buildCncStation() {
  const group = new THREE.Group();
  // === 2A: TRUNG TÂM PHAY CNC 3 TRỤC & Ụ THAY DAO ATC (KNTT Bài 5–7) ===
  const gMill = new THREE.Group(); group.add(gMill);
  const bed = new THREE.Mesh(rbox(0.56, 0.044, 0.42, 0.006), MAT.dark());
  bed.position.set(-0.04, 0.048, 0); tagCut(bed, 'ban_may_vit_me'); gMill.add(bed);
  const colZ = new THREE.Mesh(rbox(0.11, 0.33, 0.13, 0.006), MAT.anod('#334155'));
  colZ.position.set(-0.04, 0.235, -0.135); tagCut(colZ, 'truc_chinh_dao'); gMill.add(colZ);
  const cab = makeCutHousing(0.54, 0.33, 0.40, 0.007, MAT.shell('#e2e8f0'), {top: true, bottom: false});
  cab.position.set(-0.04, 0.235, 0); gMill.add(cab);
  const glassDoor = new THREE.Mesh(rbox(0.24, 0.26, 0.006, 0.002), MAT.glass('#38bdf8'));
  glassDoor.position.set(0.09, 0.235, 0.198); gMill.add(glassDoor);

  // Bảng điều khiển CNC màn hình + bàn phím + nút dừng khẩn (KNTT Hình 6.3 / CD Hình 6.7)
  const pendant = new THREE.Group(); pendant.position.set(0.31, 0.225, 0.08); pendant.rotation.y = -0.28;
  const pBox = new THREE.Mesh(rbox(0.12, 0.18, 0.045, 0.006), MAT.anod('#1e293b'));
  const pScr = new THREE.Mesh(rbox(0.096, 0.072, 0.005, 0.002), new THREE.MeshStandardMaterial({color: '#0284c7', emissive: '#0284c7', emissiveIntensity: 0.45}));
  pScr.position.set(0, 0.040, 0.023);
  const eStop = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.012, 16), MAT.plastic('#dc2626'));
  eStop.rotation.x = Math.PI / 2; eStop.position.set(-0.036, -0.025, 0.026);
  pendant.add(pBox, pScr, eStop); tagCut(pendant, 'bang_dieu_khien', null, true); gMill.add(pendant);

  // Vít me bi Y + Yên trượt Y + Vít me bi X + Bàn máy X + Phôi nhôm & Đường chạy dao CAM (H5.7)
  const screwY = makeHelix(0.007, 0.002, 12, 0.24, MAT.steel());
  screwY.geometry.rotateX(Math.PI / 2); screwY.position.set(-0.04, 0.076, -0.10); tagCut(screwY, 'ban_may_vit_me', null, true); gMill.add(screwY);
  const saddleY = new THREE.Group(); saddleY.position.set(-0.04, 0.088, 0); gMill.add(saddleY);
  const sadMesh = new THREE.Mesh(rbox(0.32, 0.018, 0.18, 0.003), MAT.anod('#475569'));
  const servoX = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.046, 16), MAT.dark());
  servoX.rotation.z = Math.PI / 2; servoX.position.set(0.18, 0.010, 0);
  saddleY.add(sadMesh, servoX); tagCut(saddleY, 'ban_may_vit_me', 'prog');

  const tableX = new THREE.Group(); tableX.position.set(0, 0.018, 0); saddleY.add(tableX);
  const tblMesh = new THREE.Mesh(rbox(0.24, 0.016, 0.15, 0.003), MAT.steel());
  const billet = new THREE.Mesh(rbox(0.126, 0.026, 0.096, 0.003), MAT.alu()); billet.position.y = 0.021;
  // Đường chạy dao CAM phát sáng trên mặt phôi (xMm: -30..30 => ±0.042 m, yMm: -20..32 => -0.028..0.045 m)
  const camPts = [[-0.042, -0.028], [0.042, -0.028], [0.042, 0.028], [0.022, 0.042], [0, 0.045], [-0.022, 0.042], [-0.042, 0.028]].map(([x, z]) => new THREE.Vector3(x, 0.0355, z));
  const toolPathTube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(camPts), 36, 0.0024, 8, false), new THREE.MeshStandardMaterial({color: '#22c55e', emissive: '#16a34a', emissiveIntensity: 0.7}));
  tableX.add(tblMesh, billet, toolPathTube); tagCut(tableX, 'ban_may_vit_me', 'prog', true);

  // Đầu trục chính Z + Dao phay ngón Ø12 + Vòi tưới dung dịch làm mát (H6.8b)
  const headZ = new THREE.Group(); headZ.position.set(-0.04, 0.21, 0); gMill.add(headZ);
  const spHousing = new THREE.Mesh(rbox(0.076, 0.096, 0.088, 0.005), MAT.shell('#f8fafc')); spHousing.position.y = 0.068;
  const spindleRot = new THREE.Group();
  const holder = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.028, 18), MAT.dark()); holder.rotation.x = Math.PI; holder.position.y = 0.018;
  const cutter = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.032, 16), MAT.gold()); cutter.position.y = -0.012;
  const cutterTip = new THREE.Object3D(); cutterTip.position.set(0, -0.028, 0); // đỉnh dao phay tại local y = -0.028
  spindleRot.add(holder, cutter, cutterTip);
  const coolNoz = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.048, 12), MAT.plastic('#2563eb'));
  coolNoz.position.set(0.034, 0.004, 0.014); coolNoz.rotation.z = 0.58;
  const coolJet = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.0045, 0.042, 12), new THREE.MeshPhysicalMaterial({color: '#38bdf8', roughness: 0.1, transparent: true, opacity: 0.65}));
  coolJet.position.set(0.018, -0.016, 0.008); coolJet.rotation.z = 0.58;
  headZ.add(spHousing, spindleRot, coolNoz, coolJet); tagCut(headZ, 'truc_chinh_dao', 'prog', true);

  // Ụ chứa dao 8 vị trí & Tay thay dao tự động ATC (KNTT H6.6b & H6.7)
  const atcMag = new THREE.Group(); atcMag.position.set(-0.22, 0.285, -0.02); gMill.add(atcMag);
  const atcDisc = makeGear(0.056, 0.014, 8, MAT.anod('#ea580c'), 0.014); atcDisc.rotation.y = Math.PI / 2;
  atcMag.add(atcDisc);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, tl = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, 0.034, 12), MAT.steel());
    tl.rotation.z = Math.PI / 2; tl.position.set(0.022, Math.cos(a) * 0.038, Math.sin(a) * 0.038);
    atcMag.add(tl);
  }
  tagCut(atcMag, 'atc_u_dao', null, true);

  // === 2B: MÁY TIỆN CNC & ĐẦU TÍCH DAO XOAY REVOLVE (Cánh Diều Bài 7 Hình 7.1–7.6) ===
  const gLathe = new THREE.Group(); group.add(gLathe);
  const lBed1 = new THREE.Mesh(rbox(0.62, 0.064, 0.34, 0.006), MAT.dark());
  lBed1.position.set(-0.02, 0.058, 0); tagCut(lBed1, 'ban_may_vit_me'); gLathe.add(lBed1);
  const head2 = new THREE.Mesh(rbox(0.15, 0.18, 0.24, 0.006), MAT.anod('#334155'));
  head2.position.set(-0.24, 0.18, 0); tagCut(head2, 'mam_cap_tien'); gLathe.add(head2);

  // Mâm cặp 3 chấu thủy lực (3) + Phôi trục bậc quay
  const chuckRot = new THREE.Group(); chuckRot.position.set(-0.155, 0.185, 0); gLathe.add(chuckRot);
  const chuckBody = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.036, 24), MAT.steel());
  chuckBody.rotation.z = Math.PI / 2; chuckRot.add(chuckBody);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2, jaw = new THREE.Mesh(rbox(0.022, 0.014, 0.026, 0.002), MAT.dark());
    jaw.position.set(0.022, Math.cos(a) * 0.030, Math.sin(a) * 0.030); jaw.rotation.x = -a;
    chuckRot.add(jaw);
  }
  const shaftS1 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.075, 22), MAT.alu());
  shaftS1.rotation.z = Math.PI / 2; shaftS1.position.x = 0.055;
  const shaftS2 = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.075, 22), MAT.steel());
  shaftS2.rotation.z = Math.PI / 2; shaftS2.position.x = 0.125;
  chuckRot.add(shaftS1, shaftS2); tagCut(chuckRot, 'mam_cap_tien', null, true);

  // Bàn dao dọc Z & ngang X (4) + Đầu tích dao xoay Revolve 8 cạnh (6) + Bảng điều khiển (5)
  const carrZ = new THREE.Group(); carrZ.position.set(0.05, 0.115, -0.045); gLathe.add(carrZ);
  const zSlide = new THREE.Mesh(rbox(0.11, 0.022, 0.16, 0.003), MAT.anod('#475569'));
  const crossX = new THREE.Group(); crossX.position.y = 0.022;
  const xSlide = new THREE.Mesh(rbox(0.09, 0.022, 0.11, 0.003), MAT.steel());
  const turret6 = new THREE.Group(); turret6.position.set(-0.015, 0.052, -0.01);
  const turDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.032, 8), MAT.anod('#ea580c'));
  turDisc.rotation.z = Math.PI / 2; turret6.add(turDisc);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, ins = new THREE.Mesh(rbox(0.016, 0.008, 0.024, 0.001), i % 2 ? MAT.gold() : MAT.steel());
    ins.position.set(-0.018, Math.cos(a) * 0.048, Math.sin(a) * 0.048); ins.rotation.x = -a;
    turret6.add(ins);
  }
  crossX.add(xSlide, turret6); carrZ.add(zSlide, crossX);
  tagCut(carrZ, 'dau_revolve_6', 'prog', true);
  const lPanel5 = pendant.clone(); lPanel5.position.set(0.24, 0.22, 0.12); tagCut(lPanel5, 'bang_dieu_khien', null, true); gLathe.add(lPanel5);

  function update(S, T = 0) {
    const st = computeCncState(S), isMill = st.mode !== 'lathe_revolve';
    gMill.visible = isMill; gLathe.visible = !isMill;
    if (isMill) {
      // Phôi đặt trên tableX tại y_surface = 0.088 + 0.018 + 0.021 + 0.013 = 0.140 m!
      // Khi bàn dịch (-xMm, -yMm) và đầu dao dịch +zMm quanh 0.140 + 0.028 = 0.168 m => Đỉnh cutterTip trùng khớp 0.00 mm với (xMm, yMm, zMm) trên phôi!
      const k = 0.0014;
      saddleY.position.z = -st.yMm * k;
      tableX.position.x = -st.xMm * k;
      headZ.position.y = 0.168 + Math.max(-7, st.zMm) * 0.0012;
      spindleRot.rotation.y = T * 18;
      screwY.rotation.z = st.yMm * 0.25;
      atcMag.rotation.x = (st.blk.tool - 1) * (Math.PI / 3);
      coolJet.visible = st.coolantOn;
    } else {
      chuckRot.rotation.x = T * 16;
      carrZ.position.x = -0.025 + st.latheZmm * 0.0014;
      crossX.position.z = 0.045 - (26 - st.latheXmm) * 0.0016;
      turret6.rotation.x = ((st.turretSlot - 1) / 8) * Math.PI * 2;
    }
  }
  return {group, update, parts: {gMill, gLathe, saddleY, tableX, headZ, cutterTip, billet, carrZ, turret6}};
}
