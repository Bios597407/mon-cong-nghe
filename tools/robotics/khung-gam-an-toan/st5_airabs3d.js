// Trạm 5 CAD 3D: Phanh Khí nén Cam ép S-Cam 12 chi tiết (KNTT H25.4) & Sa bàn Phanh gấp Đường ướt Có/Tắt ABS (tr.132, 136).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, slab} from '../kit/shapes.js';
import {makeCutCylChamber, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylX, cylZ, makeRoadbed, makeChassisWheel, makeLinkRod, orientLink, makePipe, makeFlowStream} from './cad_chs.js';
import {computeAirAbsState} from './kinematics_sim.js';

export function buildAirAbsStation() {
  const g = new THREE.Group();
  const hRoad = 0.044, yTop = Y0 + hRoad;
  const road = makeRoadbed(0.88, 0.40, hRoad, true); g.add(road);

  // CHẾ ĐỘ 1: Phanh Khí nén 12 chi tiết (Hình 25.4 KNTT)
  const pneGrp = new THREE.Group();
  // (1) Máy nén khí đặt trên cụm (3) Hai bình chứa 8 bar chuẩn bố cục H25.4 + (4) Van phân phối + (5) Bàn đạp
  const comp = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.056, 16), MAT.anod('#475569'));
  comp.position.set(-0.22, yTop + 0.162, 0.04);
  const fin = cylZ(0.028, 0.028, 0.010, 14, MAT.alu()); fin.position.set(-0.22, yTop + 0.186, 0.04);
  const compPipe = makePipe([[-0.22, yTop + 0.136, 0.04], [-0.22, yTop + 0.118, 0.05], [-0.22, yTop + 0.105, 0.06]], 0.0032, MAT.satin('#64748b'));
  const tank1 = cylX(0.025, 0.025, 0.135, 18, MAT.anod('#0284c7')); tank1.position.set(-0.22, yTop + 0.036, 0.06);
  const tank2 = tank1.clone(); tank2.position.set(-0.22, yTop + 0.092, 0.06);
  const treadle = new THREE.Mesh(rbox(0.042, 0.036, 0.040, 0.005), MAT.gold()); treadle.position.set(-0.08, yTop + 0.145, 0.02);
  const pedalPlate = new THREE.Mesh(rbox(0.045, 0.008, 0.032, 0.002), MAT.dark()); pedalPlate.position.set(-0.08, yTop + 0.172, 0.02);
  tagCut(comp, 'air_comp_tank_13', null, true); tagCut(tank1, 'air_comp_tank_13', null, true); tagCut(tank2, 'air_comp_tank_13', null, true);
  pneGrp.add(compPipe.mesh);

  // (2) Ống khí nén & Dòng khí nén xanh lam
  const airPipe = makePipe([[-0.15, yTop + 0.092, 0.06], [-0.08, yTop + 0.138, 0.02], [0.02, yTop + 0.138, 0.01], [0.06, yTop + 0.175, 0.0]], 0.004, MAT.satin('#0284c7'));
  const airFlow = makeFlowStream(airPipe.curve, 8, 0.0038, '#38bdf8');

  // (6–7) Bầu phanh màng ngăn + Đòn điều chỉnh + (8) Cam ép S-Cam + (9–12) Mâm phanh, Guốc, Lò xo & Trống phanh
  const chBox = makeCutCylChamber(0.040, 0.034, 0.046, MAT.anod('#dc2626'), Math.PI * 0.50, Math.PI * 1.00);
  chBox.position.set(0.06, yTop + 0.165, 0);
  const diaphragm = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.006, 18), MAT.plastic('#1e293b'));
  diaphragm.position.set(0.06, yTop + 0.165, 0);
  const sCamGrp = new THREE.Group(); sCamGrp.position.set(0.20, yTop + 0.142, 0);
  const sShape = new THREE.Shape();
  sShape.moveTo(-0.008, -0.020); sShape.quadraticCurveTo(0.018, -0.012, 0.004, 0);
  sShape.quadraticCurveTo(-0.014, 0.012, 0.008, 0.020); sShape.lineTo(0.014, 0.016);
  sShape.quadraticCurveTo(-0.002, 0.008, 0.010, -0.002); sShape.quadraticCurveTo(0.024, -0.014, -0.004, -0.022); sShape.closePath();
  const sCam = new THREE.Mesh(slab(sShape, 0.022, 0.001, 14), MAT.gold());
  const camShaft = cylZ(0.007, 0.007, 0.034, 12, MAT.steel()); camShaft.position.z = -0.012;
  const slackArm = makeLinkRod(MAT.accent(), 0.005);
  sCamGrp.add(sCam, camShaft);
  const cDrum = [0.20, yTop + 0.088, 0];
  const backDisk = cylZ(0.082, 0.082, 0.005, 24, MAT.anod('#475569')); backDisk.position.set(cDrum[0], cDrum[1], -0.024);
  const retSpring = cylX(0.0035, 0.0035, 0.095, 10, MAT.steel()); retSpring.position.set(cDrum[0], cDrum[1] - 0.006, 0.005);
  const mkShoe = (side) => {
    const sh = new THREE.Shape(); const a0 = side < 0 ? Math.PI * 0.65 : -Math.PI * 0.35;
    sh.absarc(0, 0, 0.072, a0, a0 + Math.PI * 0.70, false); sh.absarc(0, 0, 0.056, a0 + Math.PI * 0.70, a0, true); sh.closePath();
    const m = new THREE.Mesh(slab(sh, 0.024, 0.001, 18), MAT.alu()); m.position.set(cDrum[0], cDrum[1], 0); return m;
  };
  const shoeL = mkShoe(-1), shoeR = mkShoe(1);
  const pinL = cylZ(0.006, 0.006, 0.032, 12, MAT.steel()); pinL.position.set(cDrum[0] - 0.016, cDrum[1] - 0.052, 0);
  const pinR = pinL.clone(); pinR.position.x = cDrum[0] + 0.016;
  const tDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.084, 0.038, 28, 1, true, Math.PI * 0.55, Math.PI * 1.15), MAT.glass('#334155'));
  tDrum.geometry.rotateX(Math.PI / 2); tDrum.position.set(cDrum[0], cDrum[1], 0.004);
  tagCut(chBox, 'brake_chamber_scam_78', null, true); tagCut(sCamGrp, 'brake_chamber_scam_78', null, true); tagCut(shoeL, 'brake_chamber_scam_78', null, true);
  pneGrp.add(comp, fin, tank1, tank2, treadle, pedalPlate, airPipe.mesh, airFlow.mesh, chBox, diaphragm, sCamGrp, slackArm, backDisk, retSpring, shoeL, shoeR, pinL, pinR, tDrum);

  // CHẾ ĐỘ 2: Sa bàn 2 xe song song trên đường ướt (Tắt ABS có 2 vệt lốp trượt đen vs Bật ABS)
  const absGrp = new THREE.Group();
  const wetGloss = new THREE.Mesh(rbox(0.84, 0.003, 0.36, 0.001), new THREE.MeshPhysicalMaterial({color: '#1e293b', roughness: 0.14, clearcoat: 0.9, metalness: 0.1}));
  wetGloss.position.set(0, yTop + 0.0015, 0);
  const mkCar = (col, zLane) => {
    const cg = new THREE.Group(); cg.position.set(-0.30, yTop, zLane);
    const ch = new THREE.Mesh(rbox(0.15, 0.028, 0.068, 0.006), MAT.glossy(col)); ch.position.y = 0.026;
    const cab = new THREE.Mesh(rbox(0.075, 0.022, 0.058, 0.006), MAT.glass('#0f172a')); cab.position.set(-0.01, 0.048, 0);
    const whs = [[-0.046, -0.036], [-0.046, 0.036], [0.046, -0.036], [0.046, 0.036]].map(([wx, wz]) => {
      const w = makeChassisWheel(0.020, 0.012, 'z', '#e2e8f0'); w.position.set(wx, 0.020, wz); cg.add(w); return w;
    });
    cg.add(ch, cab); return {cg, whs};
  };
  const carNoAbs = mkCar('#dc2626', -0.095), carAbs = mkCar('#0284c7', 0.095);
  const modBox = new THREE.Mesh(rbox(0.026, 0.018, 0.026, 0.003), MAT.accent()); modBox.position.set(-0.28, yTop + 0.064, 0.095);
  const skid1 = new THREE.Mesh(rbox(0.32, 0.002, 0.010, 0.001), MAT.dark()); skid1.position.set(-0.08, yTop + 0.0035, -0.125);
  const skid2 = skid1.clone(); skid2.position.z = -0.065;
  const cones = [-0.11, -0.07, 0.05, 0.09].map((cz) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.040, 12), MAT.accent()); c.position.set(0.14, yTop + 0.020, cz); return c;
  });
  tagCut(carAbs.cg, 'abs_modulator', null, true); tagCut(modBox, 'abs_modulator', null, true);
  absGrp.add(wetGloss, carNoAbs.cg, carAbs.cg, modBox, skid1, skid2, ...cones);

  g.add(pneGrp, absGrp); markKeepXray(g);

  function update(S, T) {
    const ab = computeAirAbsState(S), isAbs = S.airMode === 'abs_wet';
    pneGrp.visible = !isAbs; absGrp.visible = isAbs;
    if (!isAbs) {
      const k = ab.pct / 100;
      pedalPlate.position.y = yTop + 0.172 - k * 0.016;
      diaphragm.position.y = yTop + 0.165 - k * 0.014;
      const scAng = (ab.sCamDeg * Math.PI) / 180;
      sCamGrp.rotation.z = -scAng;
      orientLink(slackArm, [0.06, diaphragm.position.y - 0.01, 0], [0.20, yTop + 0.142, 0], 0.004);
      shoeL.position.x = cDrum[0] - k * 0.0055; shoeR.position.x = cDrum[0] + k * 0.0055;
      tDrum.rotation.z -= (1 - Math.min(0.96, k)) * 0.10;
      airFlow.update(T * 1.5, k > 0.08, '#38bdf8', 1);
    } else {
      const u = Math.max(0.45, S.prog ?? 0.55);
      const xNo = -0.30 + Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.5) * 0.44;
      const xAb = -0.30 + Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.5) * 0.34;
      carNoAbs.cg.position.set(xNo, yTop, -0.095);
      carNoAbs.cg.rotation.y = u > 0.2 ? (u - 0.2) * 0.52 : 0; // Trượt văng ngang khi khóa cứng
      carAbs.cg.position.set(xAb, yTop, 0.095 + Math.sin(u * Math.PI) * 0.065);
      carAbs.cg.rotation.y = u > 0.25 && u < 0.85 ? -0.18 : 0;
      carAbs.whs.forEach((w) => { w.userData.spin.rotation.z = -T * 3.5; }); // ABS bánh vẫn quay nhịp nhàng
      modBox.position.x = xAb; modBox.material.color.set(Math.sin(T * 40) > 0 ? '#22c55e' : '#f97316');
      skid1.scale.x = Math.max(0.1, (xNo + 0.30) / 0.32); skid1.position.x = -0.30 + skid1.scale.x * 0.16;
      skid2.scale.x = skid1.scale.x; skid2.position.x = skid1.position.x;
    }
  }
  return {group: g, update};
}
