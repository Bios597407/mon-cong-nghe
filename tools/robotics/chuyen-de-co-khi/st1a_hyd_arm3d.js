// Chuyên đề 1A (KNTT Bài 4 Hình 4.1–4.4): Tay gắp Thủy lực Pascal — 3 ống dẫn mềm kín mạch, Thanh răng–bánh răng (H4.2) & Tay quay–con trượt cứng L8 = 68 mm (H4.3).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, linkBar} from '../kit/shapes.js';
import {tagCut} from '../kit/cad_cut.js';
import {rangY, thanhRang} from '../kit/banh_rang.js';
import {HYD_GEOM, computeProjectState} from './kinematics_cd.js';
import {makeFlexTube, makeHydCylinder} from './mech_cd_kit.js';

export function buildHydArm1A() {
  const gArm = new THREE.Group();
  const bench = new THREE.Mesh(rbox(0.78, 0.018, 0.46, 0.004), MAT.anod('#cbd5e1'));
  bench.position.set(0, 0.035, 0); tagCut(bench, 'bom_chu_dong'); gArm.add(bench);

  // 1. Cụm 3 Xi-lanh bơm chủ động D1 = 14 mm cố định + 3 Ống dẫn thủy lực mềm nối kín mạch tới tận 3 xi-lanh chấp hành (4, 5, 6)
  const consoleBase = new THREE.Mesh(rbox(0.16, 0.022, 0.24, 0.004), MAT.dark());
  consoleBase.position.set(-0.255, 0.055, 0); tagCut(consoleBase, 'bom_chu_dong', 'prog'); gArm.add(consoleBase);
  const syrCols = ['#0284c7', '#ea580c', '#16a34a'], masterPlungers = [], masterFluids = [], hoses = [], masterOutlets = [];
  for (let i = 0; i < 3; i++) {
    const z = (i - 1) * 0.070, sg = new THREE.Group(); sg.position.set(-0.255, 0.066, z);
    const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.096, 18), new THREE.MeshPhysicalMaterial({color: '#f8fafc', roughness: 0.14, transparent: true, opacity: 0.46}));
    brl.position.y = 0.048;
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 0.012, 10), MAT.dark());
    nozzle.geometry.rotateZ(Math.PI / 2); nozzle.position.set(0.015, 0.008, 0);
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 1, 16), MAT.plastic(syrCols[i]));
    const plg = new THREE.Group();
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0036, 0.0036, 0.088, 12), MAT.alu()); rod.position.y = 0.044;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0145, 0.0145, 0.006, 16), MAT.plastic(syrCols[i])); cap.position.y = 0.088;
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.0098, 0.0098, 0.007, 16), MAT.rubber());
    plg.add(rod, cap, seal); sg.add(brl, nozzle, fl, plg);
    const hose = makeFlexTube(0.0032, MAT.plastic(syrCols[i]), 22, 8);
    tagCut(sg, 'bom_chu_dong', 'prog', true); tagCut(hose.mesh, 'bom_chu_dong', null, true);
    gArm.add(sg, hose.mesh);
    masterPlungers.push(plg); masterFluids.push(fl); hoses.push(hose);
    masterOutlets.push(new THREE.Vector3(-0.236, 0.074, z));
  }

  // 2. Cơ cấu Tay quay – Con trượt (H4.3–4.4): Xi-lanh quay (6) có giá đỡ + rãnh trượt + Thanh truyền cứng (8) dài bất biến L8 = 68 mm!
  const turBase = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.064, 0.024, 24), MAT.dark());
  turBase.position.set(HYD_GEOM.colX, 0.056, 0); tagCut(turBase, 'cot_xoay_1'); gArm.add(turBase);

  const track6 = new THREE.Mesh(rbox(0.150, 0.012, 0.026, 0.002), MAT.anod('#475569'));
  track6.position.set(-0.118, 0.050, HYD_GEOM.sliderZ); tagCut(track6, 'cot_xoay_1'); gArm.add(track6);
  for (const bx of [-0.170, -0.115]) {
    const clamp6 = new THREE.Mesh(rbox(0.010, 0.032, 0.030, 0.002), MAT.dark());
    clamp6.position.set(bx, 0.068, HYD_GEOM.sliderZ); tagCut(clamp6, 'cot_xoay_1'); gArm.add(clamp6);
  }
  const cyl6RadGrp = new THREE.Group(); cyl6RadGrp.position.set(-0.182, HYD_GEOM.pinY, HYD_GEOM.sliderZ); gArm.add(cyl6RadGrp);
  const cyl6Brl = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.078, 18), new THREE.MeshPhysicalMaterial({color: '#f1f5f9', roughness: 0.14, transparent: true, opacity: 0.48}));
  cyl6Brl.geometry.rotateZ(-Math.PI / 2); cyl6Brl.position.x = 0.039;
  const cyl6Fluid = new THREE.Mesh(new THREE.CylinderGeometry(0.0094, 0.0094, 1, 16), MAT.plastic('#0284c7'));
  cyl6Fluid.geometry.rotateZ(-Math.PI / 2);
  const cyl6Pist = new THREE.Mesh(new THREE.CylinderGeometry(0.0098, 0.0098, 0.007, 16), MAT.rubber());
  cyl6Pist.geometry.rotateZ(-Math.PI / 2);
  cyl6RadGrp.add(cyl6Brl, cyl6Fluid, cyl6Pist); tagCut(cyl6RadGrp, 'cot_xoay_1', 'prog', true);

  const cyl6Rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 1, 12), MAT.steel());
  cyl6Rod.geometry.rotateZ(-Math.PI / 2);
  const slider6 = new THREE.Mesh(rbox(0.013, 0.018, 0.018, 0.002), MAT.anod('#0284c7'));
  const pinS6 = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.028, 12), MAT.steel());
  tagCut(cyl6Rod, 'cot_xoay_1', 'prog', true); tagCut(slider6, 'cot_xoay_1', 'prog', true); tagCut(pinS6, 'cot_xoay_1', null, true);
  gArm.add(cyl6Rod, slider6, pinS6);

  // Thanh truyền (8) cứng tuyệt đối: linkBar dài đúng HYD_GEOM.link8Len = 0.068 m nằm ngang mặt XZ, scale === (1,1,1)!
  const link8Geo = linkBar(HYD_GEOM.link8Len, 0.012, 0.005, 0.0032);
  link8Geo.rotateX(Math.PI / 2); // chuyển mặt phẳng thanh từ XY sang XZ (lỗ 1 tại (0,0,0), lỗ 2 tại (0,0,+L8))
  const link8 = new THREE.Mesh(link8Geo, MAT.gold());
  tagCut(link8, 'cot_xoay_1', 'prog', true); gArm.add(link8);

  // 3. Cột xoay khung đôi (1) có chốt bản lề xuyên ngang & Tay quay lệch tâm R = 20 mm
  const colPivot = new THREE.Group(); colPivot.position.set(HYD_GEOM.colX, 0.068, 0); gArm.add(colPivot);
  const colDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.010, 22), MAT.anod('#334155')); colDisk.position.y = 0.005;
  for (const sz of [-0.017, 0.017]) {
    const plate = new THREE.Mesh(rbox(0.030, 0.162, 0.006, 0.002), MAT.anod('#334155'));
    plate.position.set(0, 0.086, sz); colPivot.add(plate);
  }
  const crankArm = new THREE.Mesh(rbox(0.012, 0.006, 0.030, 0.002), MAT.steel()); crankArm.position.set(0, 0.0125, 0.014);
  const pinCrank = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.020, 12), MAT.steel()); pinCrank.position.set(0, 0.014, HYD_GEOM.crankR);
  const pinShoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.046, 14), MAT.steel());
  pinShoulder.geometry.rotateX(Math.PI / 2); pinShoulder.position.set(0, 0.156, 0);
  const pinCyl5Base = pinShoulder.clone(); pinCyl5Base.position.set(0.016, 0.028, 0);
  colPivot.add(colDisk, crankArm, pinCrank, pinShoulder, pinCyl5Base);
  tagCut(colPivot, 'cot_xoay_1', 'prog');

  // 4. Khung cánh tay đôi (2) + Xi-lanh nâng hạ (5) biến thiên đường kính thực D2
  const armPivot = new THREE.Group(); armPivot.position.set(0, 0.156, 0); colPivot.add(armPivot);
  for (const sz of [-0.011, 0.011]) {
    const beam = new THREE.Mesh(rbox(0.194, 0.020, 0.005, 0.002), MAT.shell('#f8fafc'));
    beam.position.set(0.086, 0, sz); armPivot.add(beam);
  }
  const clevis5 = new THREE.Mesh(rbox(0.018, 0.018, 0.026, 0.002), MAT.anod('#475569')); clevis5.position.set(HYD_GEOM.xl5B[0], HYD_GEOM.xl5B[1], 0);
  const wristPlate = new THREE.Mesh(rbox(0.036, 0.006, 0.054, 0.002), MAT.anod('#334155')); wristPlate.position.set(0.188, -0.011, 0);
  armPivot.add(clevis5, wristPlate); tagCut(armPivot, 'canh_tay_2', 'prog');
  const cyl5 = makeHydCylinder(0.0115, 0.082, '#ea580c', 'canh_tay_2'); colPivot.add(cyl5.root);

  // 5. Cơ cấu kẹp Thanh răng hai phía (7) – Cặp bánh răng đối xứng – 2 Ngàm gắp (3) & Xi-lanh kẹp (4) (Chuẩn KNTT Hình 4.2!)
  const cyl4RadGrp = new THREE.Group(); cyl4RadGrp.position.set(0.098, 0.002, 0); armPivot.add(cyl4RadGrp);
  const cyl4Brl = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.056, 16), new THREE.MeshPhysicalMaterial({color: '#f1f5f9', roughness: 0.14, transparent: true, opacity: 0.48}));
  cyl4Brl.geometry.rotateZ(-Math.PI / 2); cyl4Brl.position.x = 0.028;
  const cyl4Fluid = new THREE.Mesh(new THREE.CylinderGeometry(0.0078, 0.0078, 1, 14), MAT.plastic('#16a34a'));
  cyl4Fluid.geometry.rotateZ(-Math.PI / 2);
  const cyl4Pist = new THREE.Mesh(new THREE.CylinderGeometry(0.0082, 0.0082, 0.006, 14), MAT.rubber());
  cyl4Pist.geometry.rotateZ(-Math.PI / 2);
  cyl4RadGrp.add(cyl4Brl, cyl4Fluid, cyl4Pist);
  const cyl4Port = new THREE.Object3D(); cyl4Port.position.set(0.004, 0.010, 0); cyl4RadGrp.add(cyl4Port);

  const rack7Grp = new THREE.Group(); rack7Grp.position.set(0.174, 0.002, 0); armPivot.add(rack7Grp);
  // Thanh răng hai phía (7) dạng chữ U ôm phía ngoài hai bánh răng: xi-lanh đẩy ra thì hai bánh răng quay ngược chiều nhau, hai ngàm khép vào
  const RBR = HYD_GEOM.rBR, MBR = (2 * RBR) / 10, ZT = 0.021, X0R = 0.18925, buocR = Math.PI * MBR;
  const cyl4Rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.048, 10), MAT.steel());
  cyl4Rod.geometry.rotateZ(-Math.PI / 2); cyl4Rod.position.x = -0.034;
  const cauU = new THREE.Mesh(rbox(0.008, 0.009, 0.092, 0.0015), MAT.gold()); cauU.position.x = -0.0095;
  rack7Grp.add(cyl4Rod, cauU);
  for (const sz of [-1, 1]) {
    const tr = thanhRang(3, MBR, 0.009, 0.0055, MAT.gold()); tr.rotation.x = -sz * Math.PI / 2; tr.position.set(X0R - 0.174, 0, sz * (ZT + RBR));
    const tay = new THREE.Mesh(rbox(0.020, 0.009, 0.005, 0.001), MAT.gold()); tay.position.set(0, 0, sz * 0.0435); rack7Grp.add(tr, tay);
  }
  const jawL = new THREE.Group(), jawR = new THREE.Group();
  jawL.position.set(0.192, 0.002, -ZT); jawR.position.set(0.192, 0.002, ZT);
  const phaR = (X0R - 0.192) / RBR + Math.PI / 10 + HYD_GEOM.moNgam; // khe răng của bánh răng ôm đúng răng của thanh răng
  for (const [jg, sgn] of [[jawL, -1], [jawR, 1]]) {
    const gear = rangY(10, MBR, 0.008, MAT.steel(), 0.0032); gear.rotation.y = sgn * phaR;
    const pinJ = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.022, 12), MAT.dark());
    const finger = new THREE.Mesh(rbox(0.046, 0.008, 0.006, 0.002), MAT.accent()); finger.position.set(0.023, 0.009, 0); // ngón gắp nằm trên mặt bánh răng
    const cang = new THREE.Mesh(rbox(0.010, 0.022, 0.006, 0.002), MAT.accent()); cang.position.set(0.041, 0.002, 0);
    const tipIn = new THREE.Mesh(rbox(0.016, 0.020, 0.006, 0.002), MAT.rubber()); tipIn.position.set(0.040, -0.004, -sgn * 0.004);
    jg.add(gear, pinJ, finger, cang, tipIn);
  }
  tagCut(cyl4RadGrp, 'ngam_gap_3', 'prog', true); tagCut(rack7Grp, 'ngam_gap_3', 'prog', true);
  tagCut(jawL, 'ngam_gap_3', 'prog', true); tagCut(jawR, 'ngam_gap_3', 'prog', true);
  armPivot.add(jawL, jawR);

  // 6. Bệ lấy vật & Bệ đặt vật + Lon nhôm vật gắp Ø34 mm
  const padPick = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.012, 20), MAT.anod('#64748b'));
  const padDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.012, 20), MAT.plastic('#16a34a'));
  // Lúc khép và lúc nhả, cánh tay ở cùng một độ nghiêng nên hai bệ cao bằng nhau, mặt bệ vừa chạm đáy lon
  const aGap = -0.33 + 0.15 * 0.65, rReach = 0.232 * Math.cos(aGap) + 0.004 * Math.sin(aGap), yLon = 0.068 + HYD_GEOM.vaiY + 0.232 * Math.sin(aGap) - 0.004 * Math.cos(aGap), yBe = yLon - 0.031;
  for (const [be, yaw] of [[padPick, -0.46], [padDrop, 0.48]]) {
    be.position.set(HYD_GEOM.colX + Math.cos(yaw) * rReach, yBe - 0.006, -Math.sin(yaw) * rReach);
    const tru = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, yBe - 0.012 - 0.044, 18), MAT.anod('#475569')); tru.position.set(be.position.x, (yBe - 0.012 + 0.044) / 2, be.position.z); gArm.add(tru);
  }
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.0165, 0.0165, 0.062, 22), MAT.anod('#ef4444'));
  tagCut(can, 'ngam_gap_3', null, true); gArm.add(padPick, padDrop, can);

  const pA5 = new THREE.Vector3(HYD_GEOM.xl5A[0], HYD_GEOM.xl5A[1], 0), pB5 = new THREE.Vector3();
  const c1 = new THREE.Vector3(), c2 = new THREE.Vector3(), pEnd = new THREE.Vector3(), vRoot = new THREE.Vector3();

  function update(st) {
    const sArr = [st.s1RotMm, st.s1LiftMm, st.s1GripMm];
    for (let i = 0; i < 3; i++) {
      const h = Math.max(0.010, 0.084 - sArr[i] * 0.00092);
      masterFluids[i].scale.y = h; masterFluids[i].position.y = h * 0.5 + 0.002;
      masterPlungers[i].position.y = h + 0.004;
    }

    colPivot.rotation.y = st.colYaw; armPivot.rotation.z = st.armPitch;
    // 1. Xi-lanh quay (6) biến thiên đường kính D2 & Thanh truyền cứng (8) không co giãn (trục xi-lanh đã xoay sang X nên scale.x!)
    cyl6RadGrp.scale.set(1, st.ratioD, st.ratioD);
    const p6Len = 0.022 + st.s2RotMm / 1000, pistWorldX = -0.182 + p6Len, rodLen6 = Math.max(0.012, st.sliderX - pistWorldX);
    cyl6Fluid.scale.x = p6Len; cyl6Fluid.position.x = p6Len * 0.5; cyl6Pist.position.x = p6Len;
    cyl6Rod.scale.x = rodLen6; cyl6Rod.position.set(pistWorldX + rodLen6 * 0.5, HYD_GEOM.pinY, HYD_GEOM.sliderZ);
    slider6.position.set(st.sliderX, 0.068, HYD_GEOM.sliderZ); pinS6.position.set(st.sliderX, 0.075, HYD_GEOM.sliderZ);
    link8.position.set(st.sliderX, HYD_GEOM.pinY, HYD_GEOM.sliderZ);
    link8.rotation.y = Math.atan2(st.crankX - st.sliderX, st.crankZ - HYD_GEOM.sliderZ);
    // 2. Xi-lanh nâng (5) & Xi-lanh kẹp (4) + Thanh răng (7) ăn khớp quay 2 bánh răng ngàm gắp (3)
    const c = Math.cos(st.armPitch), s = Math.sin(st.armPitch);
    const [bx, by] = HYD_GEOM.xl5B; pB5.set(bx * c - by * s, HYD_GEOM.vaiY + bx * s + by * c, 0);
    cyl5.setState(pA5, pB5, st.ratioD);
    cyl4RadGrp.scale.set(1, st.ratioD, st.ratioD);
    const p4Len = 0.018 + st.rackShiftM;
    cyl4Fluid.scale.x = p4Len; cyl4Fluid.position.x = p4Len * 0.5; cyl4Pist.position.x = p4Len;
    rack7Grp.position.x = 0.174 + st.rackShiftM; jawL.rotation.y = st.jawAngle; jawR.rotation.y = -st.jawAngle;
    // 3. Cập nhật 3 Ống dẫn thủy lực mềm nối kín mạch 100% tới đuôi 3 xi-lanh chấp hành!
    gArm.updateMatrixWorld(true); gArm.getWorldPosition(vRoot);
    pEnd.set(-0.184, HYD_GEOM.pinY, HYD_GEOM.sliderZ);
    c1.set(-0.210, 0.054, -0.055); c2.set(-0.205, 0.058, 0.035); hoses[0].setBezier(masterOutlets[0], c1, c2, pEnd);
    cyl5.getPortWorld(pEnd).sub(vRoot);
    c1.set(-0.175, 0.052, 0.005); c2.set(-0.065, 0.064, pEnd.z * 0.6); hoses[1].setBezier(masterOutlets[1], c1, c2, pEnd);
    cyl4Port.getWorldPosition(pEnd).sub(vRoot);
    c1.set(-0.150, 0.055, 0.068); c2.set(0.010, 0.235, pEnd.z * 0.8); hoses[2].setBezier(masterOutlets[2], c1, c2, pEnd);

    if (st.holdCan) {
      pEnd.set(0.232, -0.004, 0).applyMatrix4(armPivot.matrixWorld).sub(vRoot);
      can.position.copy(pEnd);
    } else {
      const src = st.placedCan ? padDrop.position : padPick.position;
      can.position.set(src.x, yLon, src.z);
    }
  }
  return {group: gArm, update, parts: {link8, slider6, colPivot, armPivot, cyl5, cyl6RadGrp, cyl4RadGrp, rack7Grp, jawL, jawR, hoses, masterOutlets, cyl4Port, can, padPick, padDrop, masterPlungers, cyl6Pist, cyl4Pist, RBR, MBR, X0R, ZT}};
}
