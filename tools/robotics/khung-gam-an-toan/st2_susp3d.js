// Trạm 2 (Phần A) CAD 3D: Hệ thống treo Độc lập (MacPherson + Thanh ổn định Hình 25.2b) vs Phụ thuộc Nhíp lá / Bóng khí nén (Hình 23.5b, 23.7a).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylX, makeRoadbed, makeChassisWheel, makeLeafPack, makeAirBellows, makeCoilSpring, makeLinkRod, orientLink} from './cad_chs.js';
import {computeSuspState} from './kinematics_sim.js';

export function buildSuspAssemblies() {
  const g = new THREE.Group();
  const hRoad = 0.036, yTop = Y0 + hRoad, R = 0.068, trackX = 0.245;
  g.add(makeRoadbed(0.84, 0.34, hRoad, true));

  // Mô đất mấp mô dưới bánh Trái (Hình 23.5a/b)
  const bump = new THREE.Mesh(rbox(0.11, 0.030, 0.14, 0.010), MAT.plastic('#d97706'));
  bump.position.set(-trackX, yTop + 0.008, 0); bump.userData.keepXray = true;
  g.add(bump);

  // 1) Cụm Treo Độc lập (Hình 23.5a, 23.6 & 25.2b Cánh Diều)
  const indepGrp = new THREE.Group();
  const bodyI = new THREE.Group();
  const mainFrame = new THREE.Mesh(rbox(0.32, 0.022, 0.13, 0.004), MAT.anod('#334155'));
  const towerL = new THREE.Mesh(rbox(0.068, 0.036, 0.070, 0.005), MAT.anod('#475569')); towerL.position.set(-0.172, -0.004, -0.01);
  const towerR = towerL.clone(); towerR.position.x = 0.172;
  bodyI.add(mainFrame, towerL, towerR); bodyI.position.set(0, yTop + 0.158, 0); tagCut(bodyI, 'sway_bar_4', null, true);
  const wL = makeChassisWheel(R, 0.038, 'z', '#cbd5e1'), wR = makeChassisWheel(R, 0.038, 'z', '#cbd5e1');
  tagCut(wL, 'rim_disc_1', null, true); tagCut(wR, 'rim_disc_1', null, true);
  const armL = makeLinkRod(MAT.anod('#475569'), 0.007), armR = makeLinkRod(MAT.anod('#475569'), 0.007);
  const dmpL = makeLinkRod(MAT.anod('#0284c7'), 0.007), dmpR = makeLinkRod(MAT.anod('#0284c7'), 0.007);
  const sprL = makeCoilSpring(0.019, 0.0032, 6, MAT.accent()), sprR = makeCoilSpring(0.019, 0.0032, 6, MAT.accent());
  tagCut(armL, 'sway_bar_4', null, true); tagCut(armR, 'sway_bar_4', null, true);
  tagCut(dmpL, 'twin_damper_2', null, true); tagCut(dmpR, 'twin_damper_2', null, true);
  tagCut(sprL, 'coil_spring_1', null, true); tagCut(sprR, 'coil_spring_1', null, true);
  // Thanh ổn định ngang màu đỏ (4) Hình 25.2b
  const swayMid = cylX(0.0045, 0.0045, 0.30, 12, MAT.plastic('#dc2626'));
  swayMid.position.set(0, yTop + 0.064, 0.068); swayMid.userData.part = 'sway_bar_4';
  const swayL = makeLinkRod(MAT.plastic('#dc2626'), 0.0055), swayR = makeLinkRod(MAT.plastic('#dc2626'), 0.0055);
  tagCut(swayL, 'sway_bar_4', null, true); tagCut(swayR, 'sway_bar_4', null, true);
  indepGrp.add(bodyI, wL, wR, armL, armR, dmpL, dmpR, sprL, sprR, swayMid, swayL, swayR);

  // 2) Cụm Treo Phụ thuộc Cầu cứng (Hình 23.5b, 23.7a & 25.2a)
  const depGrp = new THREE.Group();
  const bodyD = new THREE.Mesh(rbox(0.46, 0.024, 0.12, 0.004), MAT.anod('#334155'));
  bodyD.position.set(0, yTop + 0.165, 0); tagCut(bodyD, 'leaf_pack_2', null, true);
  const axleGrp = new THREE.Group();
  const axleTube = cylX(0.013, 0.013, trackX * 2, 16, MAT.steel());
  const axleBowl = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), MAT.anod('#475569'));
  const wdL = makeChassisWheel(R, 0.042, 'z', '#94a3b8'), wdR = makeChassisWheel(R, 0.042, 'z', '#94a3b8');
  wdL.position.x = -trackX; wdR.position.x = trackX;
  tagCut(wdL, 'rim_disc_1', null, true); tagCut(wdR, 'rim_disc_1', null, true);
  const leafL = makeLeafPack(0.18, 0.022, 5, 0.024), leafR = makeLeafPack(0.18, 0.022, 5, 0.024);
  leafL.rotation.y = Math.PI / 2; leafL.position.set(-0.165, 0.014, 0);
  leafR.rotation.y = Math.PI / 2; leafR.position.set(0.165, 0.014, 0);
  const airL = makeAirBellows(0.024, 0.068), airR = makeAirBellows(0.024, 0.068);
  airL.position.set(-0.165, 0.012, 0); airR.position.set(0.165, 0.012, 0);
  tagCut(leafL, 'leaf_pack_2', null, true); tagCut(leafR, 'leaf_pack_2', null, true);
  tagCut(airL, 'leaf_pack_2', null, true); tagCut(airR, 'leaf_pack_2', null, true);
  axleGrp.add(axleTube, axleBowl, wdL, wdR, leafL, leafR, airL, airR);
  const ddL = makeLinkRod(MAT.anod('#0284c7'), 0.007), ddR = makeLinkRod(MAT.anod('#0284c7'), 0.007);
  tagCut(ddL, 'twin_damper_2', null, true); tagCut(ddR, 'twin_damper_2', null, true);
  depGrp.add(bodyD, axleGrp, ddL, ddR);

  markKeepXray(g); g.add(indepGrp, depGrp);

  function update(S, T) {
    const sp = computeSuspState(S, T);
    const isIndep = sp.mode === 'indep', isAir = sp.mode === 'dep_air';
    indepGrp.visible = isIndep; depGrp.visible = !isIndep;
    const hL = (sp.wheelL / 1000) * 0.9, hR = (sp.wheelR / 1000) * 0.9;
    bump.scale.y = Math.max(0.25, sp.bumpMm / 38);
    bump.position.y = yTop + 0.015 * bump.scale.y;

    if (isIndep) {
      const yL = yTop + R + hL, yR = yTop + R + hR, by = yTop + 0.155 + (sp.bodyRollDeg * 0.0012);
      bodyI.position.y = by;
      wL.position.set(-trackX, yL, 0); wR.position.set(trackX, yR, 0);
      wL.userData.spin.rotation.z = -T * 2.4; wR.userData.spin.rotation.z = -T * 2.4;
      orientLink(armL, [-0.095, by - 0.045, 0], [-trackX + 0.024, yL - 0.018, 0], 0.0055);
      orientLink(armR, [0.095, by - 0.045, 0], [trackX - 0.024, yR - 0.018, 0], 0.0055);
      orientLink(dmpL, [-0.145, by + 0.018, -0.01], [-trackX + 0.032, yL, -0.01], 0.0065);
      orientLink(dmpR, [0.145, by + 0.018, -0.01], [trackX - 0.032, yR, -0.01], 0.0065);
      sprL.position.set(-0.185, yL + 0.018, -0.01); sprL.scale.y = Math.max(0.055, (by + 0.005) - (yL + 0.018));
      sprR.position.set(0.185, yR + 0.018, -0.01); sprR.scale.y = Math.max(0.055, (by + 0.005) - (yR + 0.018));
      orientLink(swayL, [-0.15, yTop + 0.064, 0.068], [-trackX + 0.045, yL - 0.014, 0.01], 0.0042);
      orientLink(swayR, [0.15, yTop + 0.064, 0.068], [trackX - 0.045, yR - 0.014, 0.01], 0.0042);
    } else {
      leafL.visible = !isAir; leafR.visible = !isAir; airL.visible = isAir; airR.visible = isAir;
      const tilt = Math.atan2(hL - hR, trackX * 2);
      axleGrp.position.set(0, yTop + R + (hL + hR) * 0.5, 0);
      axleGrp.rotation.z = -tilt; // bánh trái (+hL) nâng lên
      wdL.userData.spin.rotation.z = -T * 2.4; wdR.userData.spin.rotation.z = -T * 2.4;
      const by = yTop + 0.165 + (hL + hR) * 0.35;
      bodyD.position.y = by; bodyD.rotation.z = -tilt * 0.55;
      orientLink(ddL, [-0.105, by - 0.005, 0.025], [-0.175, axleGrp.position.y + 0.018 + Math.sin(tilt) * 0.175, 0.025], 0.006);
      orientLink(ddR, [0.105, by - 0.005, 0.025], [0.175, axleGrp.position.y + 0.018 - Math.sin(tilt) * 0.175, 0.025], 0.006);
    }
  }
  return {group: g, update};
}
