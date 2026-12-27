// Trạm 2B CAD 3D: Giảm chấn Thủy lực Ống kép Cắt bổ 180° (KNTT H23.7b & CD tr.118) — tách khoang dầu/khí, dòng chảy theo vận tốc Nén/Trả, nối khít giá thử 0 mm.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {makeCutCylChamber, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylZ, makePipe, makeFlowStream} from './cad_chs.js';
import {computeSuspState} from './kinematics_sim.js';

/** Vòng hình xuyến trụ (ống mỏng rIn..rOut cao 1 m, cắt mở 180° phía trước) cho mực dầu & đệm khí ống dự trữ ngoài. */
function makeAnnularCut(rIn, rOut, mat) {
  const pts = [[rIn, 0], [rOut, 0], [rOut, 1], [rIn, 1], [rIn, 0]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, 24, Math.PI * 0.54, Math.PI * 0.92);
  const m = mat.clone(); m.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(g, m); mesh.userData.keepXray = true;
  return mesh;
}

/** Bảng đồ thị tắt dần z(t) có khung viền, trục cân bằng, đường cong tắt dần thật & kim đo di động bên phải. */
function makeDampingChartBoard(yBase) {
  const grp = new THREE.Group(); grp.position.set(0.185, yBase + 0.115, 0);
  const frame = new THREE.Mesh(rbox(0.145, 0.185, 0.012, 0.003), MAT.anod('#334155'));
  const face = new THREE.Mesh(rbox(0.132, 0.172, 0.004, 0.001), MAT.shell('#f8fafc')); face.position.z = 0.0055;
  const zeroAxis = new THREE.Mesh(rbox(0.116, 0.002, 0.003, 0.0005), MAT.anod('#94a3b8')); zeroAxis.position.z = 0.008;
  const mkCurve = (zeta, col) => {
    const pts = [];
    for (let i = 0; i <= 36; i++) {
      const t = i / 36, x = -0.056 + t * 0.112;
      const y = Math.exp(-zeta * t * 6.5) * Math.cos(t * Math.PI * 5.2) * 0.058;
      pts.push(new THREE.Vector3(x, y, 0.009));
    }
    return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0022, 6, false), MAT.plastic(col));
  };
  const curveOk = mkCurve(0.55, '#16a34a'), curveBad = mkCurve(0.08, '#dc2626');
  const needle = new THREE.Mesh(rbox(0.006, 0.024, 0.008, 0.001), MAT.accent()); needle.position.z = 0.011;
  const stand = new THREE.Mesh(rbox(0.042, 0.030, 0.026, 0.003), MAT.dark()); stand.position.set(0, -0.102, 0);
  grp.add(frame, face, zeroAxis, curveOk, curveBad, needle, stand);
  tagCut(grp, 'twin_damper_2', null, true);
  return {grp, curveOk, curveBad, needle};
}

export function buildDamperCutaway() {
  const g = new THREE.Group();
  const yBase = Y0 + 0.020, yCylBot = yBase + 0.024, cylH = 0.176, yCylTop = yCylBot + cylH;
  const yFoot = yCylBot + 0.012, ySeal = yCylTop - 0.009, yTopArm = Y0 + 0.352;

  // Giá thử thủy lực chữ C cứng vững nằm đồng phẳng z = 0 (khớp nối tai trên & tai dưới khít 0,0 mm)
  const basePlate = new THREE.Mesh(rbox(0.58, 0.020, 0.28, 0.005), MAT.dark()); basePlate.position.set(0, Y0 + 0.010, 0);
  const col = new THREE.Mesh(rbox(0.028, yTopArm - yBase + 0.010, 0.032, 0.004), MAT.anod('#475569'));
  col.position.set(-0.175, (yBase + yTopArm) * 0.5, 0);
  const topArm = new THREE.Mesh(rbox(0.225, 0.020, 0.036, 0.003), MAT.anod('#475569'));
  topArm.position.set(-0.076, yTopArm, 0);
  const dynoBody = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.034, 18), MAT.anod('#334155'));
  dynoBody.position.set(0, yTopArm - 0.024, 0);
  const dynoRam = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 1.0, 14), MAT.steel());
  const topClevis = new THREE.Mesh(rbox(0.022, 0.016, 0.028, 0.003), MAT.anod('#334155'));
  const botClevis = new THREE.Mesh(rbox(0.028, 0.024, 0.030, 0.003), MAT.anod('#334155')); botClevis.position.set(0, yBase + 0.012, 0);
  const botEye = cylZ(0.011, 0.011, 0.026, 16, MAT.steel()); botEye.position.set(0, yBase + 0.014, 0);
  g.add(basePlate, col, topArm, dynoBody, dynoRam, topClevis, botClevis, botEye);

  // Vỏ Ống dự trữ ngoài (r=41..46 mm) & Ống công tác trong (r=24..28 mm) cắt mở 180° + Đế & Cổ dẫn hướng phớt dầu
  const outerTube = makeCutCylChamber(0.046, 0.041, cylH, MAT.anod('#334155'), Math.PI * 0.50, Math.PI * 1.00);
  outerTube.position.set(0, yCylBot + cylH * 0.5, 0);
  const innerTube = makeCutCylChamber(0.028, 0.024, cylH - 0.016, MAT.steel(), Math.PI * 0.50, Math.PI * 1.00);
  innerTube.position.set(0, yCylBot + cylH * 0.5, 0);
  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.008, 24), MAT.anod('#334155')); botCap.position.set(0, yCylBot, 0);
  const sealCap = makeCutCylChamber(0.047, 0.0085, 0.016, MAT.anod('#dc2626'), Math.PI * 0.48, Math.PI * 1.04);
  sealCap.position.set(0, ySeal + 0.002, 0);
  tagCut(outerTube, 'twin_damper_2', null, true); tagCut(innerTube, 'twin_damper_2', null, true); tagCut(sealCap, 'twin_damper_2', null, true);
  g.add(outerTube, innerTube, botCap, sealCap);

  // 4 Khoang chất lỏng & khí tách biệt chuẩn Ống kép: Ống trong (Trên/Dưới pít-tông) + Ống dự trữ ngoài (Dầu dưới / Đệm khí trên)
  const mkOilMat = (c, op = 0.42) => new THREE.MeshPhysicalMaterial({color: c, transparent: true, opacity: op, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide});
  const lowMat = mkOilMat('#0ea5e9', 0.46), upMat = mkOilMat('#0ea5e9', 0.46), resMat = mkOilMat('#0284c7', 0.42), gasMat = mkOilMat('#bae6fd', 0.18);
  const chLower = makeAnnularCut(0.001, 0.0235, lowMat), chUpper = makeAnnularCut(0.008, 0.0235, upMat);
  const chResOil = makeAnnularCut(0.0288, 0.0405, resMat), chResGas = makeAnnularCut(0.0288, 0.0405, gasMat);
  g.add(chLower, chUpper, chResOil, chResGas);

  // Cụm Van đáy (Foot Valve) có 2 lỗ tiết lưu nhìn rõ nối đáy ống trong sang ống dự trữ ngoài
  const footGrp = new THREE.Group(); footGrp.position.set(0, yFoot, 0);
  const footBody = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.012, 20), MAT.gold());
  const fOrifL = new THREE.Mesh(rbox(0.004, 0.013, 0.005, 0.0005), MAT.dark()); fOrifL.position.set(-0.011, 0, 0.019);
  const fOrifR = fOrifL.clone(); fOrifR.position.x = 0.011;
  footGrp.add(footBody, fOrifL, fOrifR); tagCut(footGrp, 'twin_damper_2', null, true); g.add(footGrp);

  // Cụm Cần Pít-tông + Pít-tông có 2 lỗ tiết lưu thật + Đĩa van lò xo Nén/Trả + Tai trên nối khít giá thử
  const pistGrp = new THREE.Group();
  const rodLen = 0.140;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0072, rodLen, 16), MAT.alu()); rod.position.y = rodLen * 0.5;
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.0236, 0.0236, 0.018, 22), MAT.gold());
  const pOrifL = new THREE.Mesh(rbox(0.004, 0.019, 0.005, 0.0005), MAT.dark()); pOrifL.position.set(-0.011, 0, 0.020);
  const pOrifR = pOrifL.clone(); pOrifR.position.x = 0.011;
  const shimTop = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.0028, 18), MAT.accent()); shimTop.position.y = 0.0105;
  const shimBot = shimTop.clone(); shimBot.position.y = -0.0105;
  const topEye = cylZ(0.011, 0.011, 0.022, 16, MAT.steel()); topEye.position.y = rodLen + 0.006;
  pistGrp.add(rod, head, pOrifL, pOrifR, shimTop, shimBot, topEye);
  tagCut(pistGrp, 'twin_damper_2', null, true); g.add(pistGrp);

  // 2 Đường dòng dầu tiết lưu thật qua van pít-tông (Lên khi Nén, Xuống khi Trả) & van đáy (Ra khi Nén, Vào khi Trả)
  const pPist = makePipe([[-0.011, yFoot + 0.018, 0.022], [-0.011, yCylBot + 0.090, 0.023], [-0.011, ySeal - 0.016, 0.022]], 0.001, MAT.glass('#38bdf8'), 12);
  const pPistR = makePipe([[0.011, yFoot + 0.018, 0.022], [0.011, yCylBot + 0.090, 0.023], [0.011, ySeal - 0.016, 0.022]], 0.001, MAT.glass('#38bdf8'), 12);
  const pFoot = makePipe([[0.011, yFoot + 0.010, 0.022], [0.022, yFoot - 0.005, 0.018], [0.035, yFoot + 0.025, 0.014], [0.035, yFoot + 0.070, 0.014]], 0.001, MAT.glass('#f97316'), 14);
  pPist.mesh.visible = false; pPistR.mesh.visible = false; pFoot.mesh.visible = false;
  const flPistL = makeFlowStream(pPist.curve, 5, 0.0036, '#0284c7');
  const flPistR = makeFlowStream(pPistR.curve, 5, 0.0036, '#0284c7');
  const flFoot = makeFlowStream(pFoot.curve, 6, 0.0036, '#ea580c');
  g.add(pPist.mesh, pPistR.mesh, pFoot.mesh, flPistL.mesh, flPistR.mesh, flFoot.mesh);

  const chart = makeDampingChartBoard(yBase);
  g.add(chart.grp); markKeepXray(g);
  g.userData = {pistGrp, topEye, topClevis, dynoBody, rodLen, yFoot, ySeal}; // Phục vụ kiểm toán cơ học 3D

  function update(S, T) {
    const sp = computeSuspState(S, T);
    const yMid = (yFoot + ySeal) * 0.5;
    const stroke = (sp.damperStrokeMm / 1000) * 0.72;
    const py = Math.max(yFoot + 0.022, Math.min(ySeal - 0.026, yMid + stroke));
    pistGrp.position.set(0, py, 0);

    // Chốt clevis & ty ép của giá thử bám khít 0,0 mm vào tai trên (topEye) tại mọi vị trí hành trình
    const yEye = py + rodLen + 0.006, yDynoBot = yTopArm - 0.038;
    topClevis.position.set(0, yEye, 0);
    const ramH = Math.max(0.010, yDynoBot - yEye);
    dynoRam.scale.set(1, ramH, 1); dynoRam.position.set(0, yEye + ramH * 0.5, 0);

    // Cập nhật chiều cao & màu áp suất của 4 khoang dầu/khí theo CHIỀU VẬN TỐC Nén/Trả
    const isComp = sp.strokeDir === 'compress', isReb = sp.strokeDir === 'rebound';
    const hLow = Math.max(0.006, (py - 0.009) - (yFoot + 0.006));
    const hUp = Math.max(0.006, (ySeal - 0.008) - (py + 0.009));
    chLower.position.y = yFoot + 0.006; chLower.scale.y = sp.worn ? hLow * 0.45 : hLow;
    chUpper.position.y = py + 0.009; chUpper.scale.y = sp.worn ? 0.004 : hUp;
    const resTotal = (ySeal - 0.008) - (yCylBot + 0.005);
    const hResOil = Math.max(0.012, resTotal * sp.reserveFill);
    chResOil.position.y = yCylBot + 0.005; chResOil.scale.y = hResOil;
    chResGas.position.y = yCylBot + 0.005 + hResOil; chResGas.scale.y = Math.max(0.008, resTotal - hResOil);

    lowMat.color.set(sp.worn ? '#94a3b8' : isComp ? '#f97316' : '#0ea5e9');
    upMat.color.set(sp.worn ? '#94a3b8' : isReb ? '#dc2626' : '#0ea5e9');
    resMat.color.set(sp.worn ? '#94a3b8' : isComp ? '#ea580c' : '#0284c7');

    // Hướng mũi tên dầu đổi đúng theo VẬN TỐC (Nén: đi LÊN qua pít-tông & đi RA van đáy; Trả: đi XUỐNG qua pít-tông & hút VÀO van đáy)
    const active = !sp.worn && sp.strokeDir !== 'dead';
    const flowDir = isComp ? 1 : -1;
    const flowCol = isComp ? '#ea580c' : '#dc2626';
    flPistL.update(T * 1.4 * flowDir, active, flowCol, 1, !isComp);
    flPistR.update(T * 1.4 * flowDir + 0.5, active, flowCol, 1, !isComp);
    flFoot.update(T * 1.3 * flowDir, active, isComp ? '#ea580c' : '#0284c7', 1, !isComp);

    chart.curveOk.visible = !sp.worn; chart.curveBad.visible = sp.worn;
    chart.needle.position.set(-0.056 + sp.prog * 0.112, Math.exp(-(sp.worn ? 0.08 : 0.55) * sp.prog * 6.5) * Math.cos(sp.prog * Math.PI * 5.2) * 0.058, 0.011); // kim chạy đúng trên đường cong đã vẽ
    chart.needle.material.color.set(sp.worn ? '#dc2626' : '#16a34a');
  }
  return {group: g, update};
}
