// Trạm 1 (Chuyên đề 1): 1A Tay gắp thủy lực Pascal (KNTT Bài 4 H4.4) & 1B Dụng cụ sát khuẩn đạp chân (Cánh Diều Bài 4 H4.3).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, makeHelix} from '../kit/cad_cut.js';
import {computeProjectState} from './kinematics_cd.js';

const UP = new THREE.Vector3(0, 1, 0);
function makeTwoPointCyl(rB, colFluid, partKey) {
  const root = new THREE.Group();
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(rB, rB, 1, 18), new THREE.MeshPhysicalMaterial({color: '#e2e8f0', roughness: 0.18, transparent: true, opacity: 0.46}));
  const fluid = new THREE.Mesh(new THREE.CylinderGeometry(rB * 0.78, rB * 0.78, 1, 16), MAT.plastic(colFluid));
  const piston = new THREE.Mesh(new THREE.CylinderGeometry(rB * 0.84, rB * 0.84, 0.008, 16), MAT.dark());
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(rB * 0.34, rB * 0.34, 1, 14), MAT.steel());
  const eyeA = new THREE.Mesh(new THREE.SphereGeometry(rB * 0.75, 12, 10), MAT.dark());
  const eyeB = new THREE.Mesh(new THREE.SphereGeometry(rB * 0.75, 12, 10), MAT.dark());
  root.add(barrel, fluid, piston, rod, eyeA, eyeB);
  root.userData.isLink = true;
  tagCut(root, partKey, 'prog', true);
  const vDir = new THREE.Vector3();
  const setPins = (pA, pB, barrelLen) => {
    vDir.subVectors(pB, pA); const L = Math.max(barrelLen * 0.7, vDir.length());
    root.position.copy(pA); root.quaternion.setFromUnitVectors(UP, vDir.normalize());
    barrel.scale.y = barrelLen; barrel.position.y = barrelLen * 0.5;
    const pY = Math.max(0.01, Math.min(barrelLen - 0.008, L - barrelLen * 0.52));
    fluid.scale.y = Math.max(0.006, pY); fluid.position.y = pY * 0.5;
    piston.position.y = pY;
    const rLen = Math.max(0.012, L - pY);
    rod.scale.y = rLen; rod.position.y = pY + rLen * 0.5;
    eyeB.position.y = L;
  };
  return {root, setPins};
}

export function buildProjectStation() {
  const group = new THREE.Group();
  // === 1A: TAY GẮP THỦY LỰC PASCAL (KNTT Bài 4 Hình 4.1–4.4) ===
  const gArm = new THREE.Group(); group.add(gArm);
  const bench = new THREE.Mesh(rbox(0.76, 0.018, 0.44, 0.004), MAT.anod('#cbd5e1'));
  bench.position.set(0, 0.035, 0); tagCut(bench, 'bom_chu_dong'); gArm.add(bench);

  // Bàn điều khiển 3 xi-lanh bơm chủ động Pascal (Xanh xoay 6, Cam nâng 5, Lục kẹp 4)
  const consoleBase = new THREE.Mesh(rbox(0.17, 0.022, 0.24, 0.004), MAT.dark());
  consoleBase.position.set(-0.25, 0.055, 0); tagCut(consoleBase, 'bom_chu_dong', 'prog'); gArm.add(consoleBase);
  const syrCols = ['#0284c7', '#ea580c', '#16a34a'], masterPlungers = [], masterFluids = [];
  for (let i = 0; i < 3; i++) {
    const z = (i - 1) * 0.068, sg = new THREE.Group(); sg.position.set(-0.25, 0.066, z);
    const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.086, 18), new THREE.MeshPhysicalMaterial({color: '#f8fafc', roughness: 0.15, transparent: true, opacity: 0.45}));
    brl.position.y = 0.043;
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 16), MAT.plastic(syrCols[i]));
    const plg = new THREE.Group();
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.078, 12), MAT.alu()); rod.position.y = 0.039;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.007, 16), MAT.plastic(syrCols[i])); cap.position.y = 0.078;
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.0115, 0.007, 16), MAT.dark());
    plg.add(rod, cap, seal); sg.add(brl, fl, plg);
    const tubePts = [new THREE.Vector3(-0.236, 0.072, z), new THREE.Vector3(-0.14, 0.050, z * 0.7), new THREE.Vector3(-0.02, 0.052 + i * 0.008, z * 0.25)];
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tubePts), 20, 0.0036, 8, false), MAT.plastic(syrCols[i]));
    tagCut(sg, 'bom_chu_dong', 'prog', true); tagCut(tube, 'bom_chu_dong', null, true);
    gArm.add(sg, tube); masterPlungers.push(plg); masterFluids.push(fl);
  }

  // Đế & Cột xoay (1) + Xi-lanh quay (6) & Thanh truyền (8) kiểu tay quay - con trượt (H4.3–4.4)
  const turBase = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.066, 0.024, 24), MAT.dark());
  turBase.position.set(0.01, 0.056, 0); tagCut(turBase, 'cot_xoay_1'); gArm.add(turBase);
  const cyl6Brl = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.088, 18), MAT.anod('#0284c7'));
  cyl6Brl.rotation.z = Math.PI / 2; cyl6Brl.position.set(-0.088, 0.066, 0.092); tagCut(cyl6Brl, 'cot_xoay_1', 'prog', true); gArm.add(cyl6Brl);
  const cyl6Rod = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.075, 14), MAT.steel());
  cyl6Rod.rotation.z = Math.PI / 2; tagCut(cyl6Rod, 'cot_xoay_1', 'prog', true); gArm.add(cyl6Rod);
  const link8 = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 1, 12), MAT.gold());
  link8.userData.isLink = true;
  tagCut(link8, 'cot_xoay_1', null, true); gArm.add(link8);

  const colPivot = new THREE.Group(); colPivot.position.set(0.01, 0.068, 0); gArm.add(colPivot);
  const colPost = new THREE.Mesh(rbox(0.036, 0.165, 0.036, 0.005), MAT.anod('#334155'));
  colPost.position.y = 0.0825;
  const crankArm = new THREE.Mesh(rbox(0.016, 0.010, 0.052, 0.003), MAT.steel());
  crankArm.position.set(0, 0.004, 0.024);
  colPivot.add(colPost, crankArm); tagCut(colPost, 'cot_xoay_1', 'prog'); tagCut(crankArm, 'cot_xoay_1');

  // Cánh tay chính (2) & Xi-lanh nâng hạ (5)
  const armPivot = new THREE.Group(); armPivot.position.set(0, 0.158, 0); colPivot.add(armPivot);
  const boom = new THREE.Mesh(rbox(0.210, 0.024, 0.028, 0.004), MAT.shell('#f8fafc'));
  boom.position.set(0.092, 0, 0); tagCut(boom, 'canh_tay_2', 'prog'); armPivot.add(boom);
  const cyl5 = makeTwoPointCyl(0.013, '#ea580c', 'canh_tay_2'); colPivot.add(cyl5.root);

  // Xi-lanh kẹp (4), Cơ cấu chấp hành (7) & 2 Ngàm gắp đối xứng (3)
  const cyl4 = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.072, 16), MAT.anod('#16a34a'));
  cyl4.rotation.z = Math.PI / 2; cyl4.position.set(0.132, 0.020, 0);
  const rod7 = new THREE.Mesh(rbox(0.048, 0.010, 0.022, 0.002), MAT.gold());
  rod7.position.set(0.180, 0.020, 0);
  const jawL = new THREE.Group(), jawR = new THREE.Group();
  jawL.position.set(0.198, 0, -0.018); jawR.position.set(0.198, 0, 0.018);
  for (const [jg, sgn] of [[jawL, -1], [jawR, 1]]) {
    const f1 = new THREE.Mesh(rbox(0.046, 0.018, 0.008, 0.002), MAT.accent()); f1.position.set(0.022, 0, sgn * 0.006);
    const pad = new THREE.Mesh(rbox(0.022, 0.024, 0.007, 0.002), MAT.rubber()); pad.position.set(0.042, 0, -sgn * 0.002);
    jg.add(f1, pad); tagCut(jg, 'ngam_gap_3', 'prog', true);
  }
  tagCut(cyl4, 'ngam_gap_3', 'prog', true); tagCut(rod7, 'ngam_gap_3', 'prog', true);
  armPivot.add(cyl4, rod7, jawL, jawR);

  // Bệ lấy vật & Bệ đặt vật + Lon nhôm vật gắp
  const padPick = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.012, 20), MAT.anod('#64748b'));
  const padDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.012, 20), MAT.plastic('#16a34a'));
  const rReach = 0.236;
  padPick.position.set(0.01 + Math.cos(-0.48) * rReach, 0.050, -Math.sin(-0.48) * rReach);
  padDrop.position.set(0.01 + Math.cos(0.50) * rReach, 0.050, -Math.sin(0.50) * rReach);
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.064, 22), MAT.anod('#ef4444'));
  tagCut(can, 'ngam_gap_3', null, true); gArm.add(padPick, padDrop, can);

  // === 1B: DỤNG CỤ LẤY DUNG DỊCH SÁT KHUẨN ĐẠP CHÂN (Cánh Diều Bài 4 Hình 4.2–4.3) ===
  const gSan = new THREE.Group(); group.add(gSan);
  const addS = (geo, mat, x, y, z, prt, drg = null, kp = false) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); tagCut(m, prt, drg, kp); gSan.add(m); return m; };
  addS(rbox(0.20, 0.020, 0.20, 0.004), MAT.anod('#eab308'), 0, 0.036, 0, 'ban_dap_lo_xo');
  addS(rbox(0.32, 0.014, 0.048, 0.003), MAT.anod('#ca8a04'), 0, 0.033, 0, 'ban_dap_lo_xo');
  addS(rbox(0.048, 0.014, 0.32, 0.003), MAT.anod('#ca8a04'), 0, 0.033, 0, 'ban_dap_lo_xo');
  for (const [bx, bz] of [[-0.075, -0.075], [0.075, -0.075], [-0.075, 0.075], [0.075, 0.075]]) addS(new THREE.CylinderGeometry(0.006, 0.006, 0.010, 6), MAT.steel(), bx, 0.046, bz, 'ban_dap_lo_xo');
  addS(rbox(0.026, 0.370, 0.034, 0.004), MAT.anod('#991b1b'), -0.045, 0.231, 0, 'tru_thanh_dan');
  for (const gy of [0.14, 0.25, 0.36]) addS(rbox(0.046, 0.014, 0.044, 0.003), MAT.plastic('#7c3aed'), -0.034, gy, 0, 'tru_thanh_dan');
  const sprBaseH = 0.052, spring2 = makeHelix(0.014, 0.0028, 6, sprBaseH, MAT.plastic('#0284c7'));
  spring2.position.set(0.030, 0.046, 0); tagCut(spring2, 'ban_dap_lo_xo', 'prog', true); gSan.add(spring2);
  const pedal3 = new THREE.Group(), pedPlate = new THREE.Mesh(rbox(0.130, 0.015, 0.064, 0.004), MAT.plastic('#c026d3'));
  const pedPad = new THREE.Mesh(rbox(0.092, 0.005, 0.052, 0.002), MAT.rubber()); pedPad.position.set(0.012, 0.009, 0);
  pedal3.add(pedPlate, pedPad); tagCut(pedal3, 'ban_dap_lo_xo', 'prog', true); gSan.add(pedal3);
  const rod6 = addS(rbox(0.011, 0.320, 0.011, 0.002), MAT.plastic('#16a34a'), -0.024, 0.20, 0, 'tru_thanh_dan', 'prog', true);
  addS(rbox(0.088, 0.014, 0.084, 0.003), MAT.anod('#1e3a8a'), 0.012, 0.268, 0, 'can_ep_lo_8');
  addS(rbox(0.068, 0.016, 0.066, 0.004), MAT.anod('#1d4ed8'), 0.016, 0.284, 0, 'can_ep_lo_8');
  addS(rbox(0.056, 0.086, 0.054, 0.010), new THREE.MeshPhysicalMaterial({color: '#bae6fd', roughness: 0.12, transparent: true, opacity: 0.48}), 0.016, 0.318, 0, 'can_ep_lo_8', null, true);
  addS(rbox(0.048, 0.058, 0.046, 0.006), MAT.plastic('#06b6d4'), 0.016, 0.306, 0, 'can_ep_lo_8', null, true);
  addS(new THREE.CylinderGeometry(0.0025, 0.0025, 0.078, 10), MAT.shell('#ffffff'), 0.016, 0.318, 0, 'can_ep_lo_8', null, true);
  const pumpHead = new THREE.Group(), neck = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.010, 0.024, 16), MAT.shell('#ffffff'));
  const spout = new THREE.Mesh(rbox(0.042, 0.008, 0.009, 0.002), MAT.shell('#ffffff')); spout.position.set(0.018, 0.009, 0);
  pumpHead.add(neck, spout); tagCut(pumpHead, 'can_ep_lo_8', null, true); gSan.add(pumpHead);
  const arm8 = addS(rbox(0.098, 0.010, 0.024, 0.002), MAT.accent(), 0.005, 0.39, 0, 'can_ep_lo_8', 'prog', true);
  const sprayCone = addS(new THREE.ConeGeometry(0.022, 0.055, 16), new THREE.MeshPhysicalMaterial({color: '#22d3ee', roughness: 0.2, transparent: true, opacity: 0.55}), 0.042, 0.340, 0, 'can_ep_lo_8', null, true);

  const pA5 = new THREE.Vector3(0.018, 0.042, 0), pB5 = new THREE.Vector3(), pS6 = new THREE.Vector3(), pC6 = new THREE.Vector3(), vTmp = new THREE.Vector3();
  function update(S, T = 0) {
    const st = computeProjectState(S), isArm = st.mode !== 'sanitizer_pedal';
    gArm.visible = isArm; gSan.visible = !isArm;
    if (isArm) {
      const sArr = [st.s1RotMm, st.s1LiftMm, st.s1GripMm];
      for (let i = 0; i < 3; i++) {
        const h = Math.max(0.010, 0.068 - sArr[i] * 0.00095);
        masterFluids[i].scale.y = h; masterFluids[i].position.y = h * 0.5;
        masterPlungers[i].position.y = h + 0.003;
      }
      colPivot.rotation.y = st.colYaw;
      armPivot.rotation.z = st.armPitch;
      // Xi-lanh 6 & Thanh truyền 8 quay cột 1 (0.00 mm pin contact)
      const slideX = -0.052 + st.rotU * 0.058;
      cyl6Rod.position.set(slideX - 0.020, 0.066, 0.092);
      pS6.set(slideX + 0.016, 0.066, 0.092);
      pC6.set(0.01 + Math.sin(st.colYaw) * 0.044, 0.072, Math.cos(st.colYaw) * 0.044);
      vTmp.subVectors(pC6, pS6);
      link8.scale.y = vTmp.length();
      link8.position.copy(pS6).addScaledVector(vTmp, 0.5);
      link8.quaternion.setFromUnitVectors(UP, vTmp.normalize());
      // Xi-lanh 5 nâng cánh tay 2 (0.00 mm pin contact)
      const c = Math.cos(st.armPitch), s = Math.sin(st.armPitch);
      pB5.set(0.078 * c - (-0.012) * s, 0.158 + 0.078 * s + (-0.012) * c, 0);
      cyl5.setPins(pA5, pB5, 0.088 * (0.85 + 0.15 * st.ratioD));
      // Xi-lanh 4 & 2 ngàm 3
      rod7.position.x = 0.172 + st.gripU * 0.016;
      const jAng = 0.42 - st.gripU * 0.38;
      jawL.rotation.y = jAng; jawR.rotation.y = -jAng;
      if (st.holdCan) {
        armPivot.updateMatrixWorld(true);
        vTmp.set(0.236, -0.010, 0).applyMatrix4(armPivot.matrixWorld).sub(gArm.getWorldPosition(new THREE.Vector3()));
        can.position.copy(vTmp);
      } else {
        const src = st.placedCan ? padDrop.position : padPick.position;
        can.position.set(src.x, 0.088, src.z);
      }
    } else {
      const dropM = st.pedalDropMm * 0.001, rodDropM = st.rodDropMm * 0.001;
      const curSprH = Math.max(0.016, sprBaseH - dropM);
      spring2.scale.y = curSprH / sprBaseH;
      pedal3.position.set(0.022, 0.046 + curSprH + 0.0075, 0);
      pedal3.rotation.z = st.leverMode ? -dropM * 3.2 : 0;
      const topY = 0.394 - rodDropM;
      arm8.position.set(0.005, topY, 0);
      const rodBot = 0.046 + curSprH + 0.015;
      rod6.scale.y = Math.max(0.2, (topY - rodBot) / 0.320);
      rod6.position.set(-0.024, (topY + rodBot) * 0.5, 0);
      pumpHead.position.set(0.016, Math.min(0.374, topY - 0.016), 0);
      sprayCone.visible = st.sprayOn;
      sprayCone.position.y = Math.min(0.374, topY - 0.016) - 0.024 - (Math.sin(T * 14) * 0.004);
    }
  }
  return {group, update, parts: {gArm, gSan, spring2, pedal3, rod6, arm8, pumpHead}};
}
