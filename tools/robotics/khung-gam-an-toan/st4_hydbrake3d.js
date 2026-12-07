// Trạm 4A CAD 3D: Phanh Thủy lực 2 dòng ĐỘC LẬP Khoang A & Khoang B (KNTT H25.3, CD H25.1) — Vách đỡ, 2 lò xo hồi & lỗ bù áp, 2 cụm Phanh Đĩa độc lập cứu phanh thật!
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, slab, hole, merge} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylX, cylZ, makeRoadbed, makeCoilSpring, makeLinkRod, orientLink, makePipe, makeFlowStream} from './cad_chs.js';
import {computeHydBrakeState} from './kinematics_sim.js';
import {buildDrumBrakeGroup} from './st4_drum3d.js';

function cutTubeX(rOut, rIn, len, mat, aStart = Math.PI * 0.45, aLen = Math.PI * 1.15) {
  const g = new THREE.Group(), cMat = MAT.plastic('#b91c1c');
  const prof = [[rIn, -len / 2], [rOut, -len / 2], [rOut, len / 2], [rIn, len / 2], [rIn, -len / 2]].map(([r, y]) => new THREE.Vector2(r, y));
  const lat = new THREE.LatheGeometry(prof, 24, aStart, aLen); lat.rotateZ(-Math.PI / 2);
  const lm = mat.clone(); lm.side = THREE.DoubleSide;
  const shell = new THREE.Mesh(lat, lm); shell.castShadow = true; shell.userData.keepXray = true;
  g.add(shell);
  const wT = rOut - rIn, rM = (rIn + rOut) * 0.5;
  for (const ang of [aStart, aStart + aLen]) {
    const strip = new THREE.Mesh(rbox(len, wT, 0.0018, 0.0004), cMat);
    strip.position.set(0, Math.sin(ang) * rM, Math.cos(ang) * rM); strip.userData.keepXray = true; g.add(strip);
  }
  return g;
}

/** Tạo 1 cụm Phanh Đĩa thông gió đầy đủ (trụ đỡ ngỗng trục, đĩa tản nhiệt, vỏ caliper ôm kín 2 pít-tông có cửa cắt, má phanh 8). */
function makeDiscBrakeAssembly(yTop, cx, cy, cz, calCol) {
  const grp = new THREE.Group();
  // Trụ đứng ngỗng trục bắt cứng xuống bệ + trục moay-ơ đỡ đĩa (0% lơ lửng!)
  const ped = new THREE.Mesh(rbox(0.030, cy - yTop, 0.026, 0.004), MAT.anod('#334155')); ped.position.set(cx, (yTop + cy) * 0.5, cz - 0.036);
  const stub = cylZ(0.015, 0.015, 0.056, 16, MAT.steel()); stub.position.set(cx, cy, cz - 0.012);
  const rotorGrp = new THREE.Group(); rotorGrp.position.set(cx, cy, cz);
  const rotMat = MAT.steel().clone();
  const sDisc = new THREE.Shape(); sDisc.absarc(0, 0, 0.064, 0, Math.PI * 2, false); sDisc.holes.push(hole(0, 0, 0.018, 16));
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; sDisc.holes.push(hole(Math.cos(a) * 0.028, Math.sin(a) * 0.028, 0.0038, 10)); }
  const fPlate = new THREE.Mesh(slab(sDisc, 0.005, 0.0005, 22), rotMat); fPlate.position.z = 0.0055;
  const bPlate = fPlate.clone(); bPlate.position.z = -0.0055;
  const vanes = [];
  for (let i = 0; i < 14; i++) {
    const v = new THREE.BoxGeometry(0.004, 0.024, 0.008); v.translate(0, 0.048, 0); v.rotateZ((i / 14) * Math.PI * 2); vanes.push(v);
  }
  rotorGrp.add(fPlate, bPlate, new THREE.Mesh(merge(vanes), MAT.anod('#475569')), cylZ(0.022, 0.022, 0.022, 16, MAT.dark()));

  // Kẹp phanh chữ C (6) ôm kín CẢ 2 MẶT (mặt sau nguyên, mặt trước cắt hở thấy rõ pít-tông 7 nằm trong xi lanh!)
  const calX = cx - 0.046, calY = cy + 0.016;
  const calArm = new THREE.Mesh(rbox(0.042, 0.014, 0.026, 0.003), MAT.anod('#334155')); calArm.position.set(cx - 0.022, calY, cz - 0.032);
  const calBack = new THREE.Mesh(rbox(0.044, 0.052, 0.015, 0.004), MAT.plastic(calCol)); calBack.position.set(calX, calY, cz - 0.022);
  const calBridge = new THREE.Mesh(rbox(0.044, 0.012, 0.056, 0.003), MAT.plastic(calCol)); calBridge.position.set(calX, calY + 0.024, cz);
  const calFrontCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0155, 0.020, 18, 1, false, Math.PI * 0.25, Math.PI * 1.25), MAT.plastic(calCol));
  calFrontCyl.geometry.rotateX(Math.PI / 2); calFrontCyl.position.set(calX, calY, cz + 0.022); calFrontCyl.material = calFrontCyl.material.clone(); calFrontCyl.material.side = THREE.DoubleSide;
  const portFit = cylZ(0.005, 0.005, 0.012, 10, MAT.gold()); portFit.position.set(calX - 0.020, calY + 0.010, cz - 0.022);
  const padF = new THREE.Mesh(rbox(0.026, 0.032, 0.0055, 0.001), MAT.gold()); padF.position.set(calX + 0.002, calY, cz + 0.0125);
  const padB = padF.clone(); padB.position.z = cz - 0.0125;
  const pistF = cylZ(0.0115, 0.0115, 0.014, 16, MAT.alu()); pistF.position.set(calX + 0.002, calY, cz + 0.021);
  const pistB = pistF.clone(); pistB.position.z = cz - 0.021;
  grp.add(ped, stub, rotorGrp, calArm, calBack, calBridge, calFrontCyl, portFit, padF, padB, pistF, pistB);
  tagCut(grp, 'disc_caliper_69', null, true);
  return {grp, rotorGrp, rotMat, padF, padB, pistF, pistB, cz, inlet: [calX - 0.022, calY + 0.010, cz - 0.022]};
}

export function buildHydBrakeStation() {
  const g = new THREE.Group();
  const hRoad = 0.044, yTop = Y0 + hRoad;
  g.add(makeRoadbed(0.88, 0.42, hRoad, true));

  // VÁCH ĐỠ KHOANG MÁY CỨNG (bắt chặt bàn đạp, bầu trợ lực & xi lanh chính kép — 0% bay lơ lửng!)
  const wall = new THREE.Mesh(rbox(0.014, 0.195, 0.125, 0.003), MAT.anod('#334155')); wall.position.set(-0.220, yTop + 0.098, 0.01);
  const pedBrk = new THREE.Mesh(rbox(0.034, 0.016, 0.028, 0.003), MAT.anod('#475569')); pedBrk.position.set(-0.238, yTop + 0.175, 0.01);
  const pedPivot = new THREE.Group(); pedPivot.position.set(-0.248, yTop + 0.175, 0.01);
  const pedArm = new THREE.Mesh(rbox(0.010, 0.105, 0.014, 0.003), MAT.steel()); pedArm.position.y = -0.050;
  const pedPad = new THREE.Mesh(rbox(0.024, 0.022, 0.034, 0.004), MAT.dark()); pedPad.position.set(-0.010, -0.102, 0);
  pedPivot.add(pedArm, pedPad); tagCut(pedPivot, 'tandem_mc_234', 'brake', true);

  // Bầu trợ lực chân không cắt mở (thấy màng ngăn & lò xo hồi) gắn trực tiếp lên vách đỡ
  const yMC = yTop + 0.128;
  const booster = cutTubeX(0.040, 0.036, 0.034, MAT.anod('#334155'), Math.PI * 0.48, Math.PI * 1.10);
  booster.position.set(-0.195, yMC, 0.01);
  const bDiaph = cylX(0.034, 0.034, 0.004, 18, MAT.dark()); bDiaph.position.set(-0.197, yMC, 0.01);
  const bSpring = makeCoilSpring(0.015, 0.0022, 4, MAT.steel()); bSpring.rotation.z = -Math.PI / 2; bSpring.position.set(-0.194, yMC, 0.01); bSpring.scale.y = 0.017;

  // (2) Xi lanh phanh chính kép cắt mở + Bình chứa 2 ngăn + 2 Cổ lỗ bù áp + 2 Pít-tông (3, 4) + 2 Lò xo hồi thật!
  const mcBody = cutTubeX(0.021, 0.0165, 0.144, MAT.alu(), Math.PI * 0.50, Math.PI * 1.15); mcBody.position.set(-0.105, yMC, 0.01);
  const mcCap = cylX(0.021, 0.021, 0.008, 18, MAT.anod('#475569')); mcCap.position.set(-0.031, yMC, 0.01);
  const resTank = new THREE.Mesh(rbox(0.110, 0.034, 0.030, 0.006), MAT.glass('#fef3c7')); resTank.position.set(-0.105, yMC + 0.044, 0.01);
  const portA = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.014, 12), MAT.gold()); portA.position.set(-0.124, yMC + 0.024, 0.01);
  const portB = portA.clone(); portB.position.x = -0.068;
  const p1 = cylX(0.0155, 0.0155, 0.020, 16, MAT.gold());
  const p2 = cylX(0.0155, 0.0155, 0.020, 16, MAT.anod('#0284c7'));
  const spr1 = makeCoilSpring(0.0085, 0.0018, 5, MAT.steel()); spr1.rotation.z = -Math.PI / 2;
  const spr2 = makeCoilSpring(0.0085, 0.0018, 5, MAT.steel()); spr2.rotation.z = -Math.PI / 2;
  const oilAMat = new THREE.MeshPhysicalMaterial({color: '#f59e0b', transparent: true, opacity: 0.48, roughness: 0.1});
  const oilBMat = new THREE.MeshPhysicalMaterial({color: '#16a34a', transparent: true, opacity: 0.48, roughness: 0.1});
  const oilA = cylX(0.014, 0.014, 1.0, 14, oilAMat), oilB = cylX(0.014, 0.014, 1.0, 14, oilBMat);
  const pushRod = makeLinkRod(MAT.steel(), 0.0045);
  tagCut(mcBody, 'tandem_mc_234', null, true); tagCut(p1, 'tandem_mc_234', null, true); tagCut(p2, 'tandem_mc_234', null, true);

  // CHẾ ĐỘ 1: HAI CỤM PHANH ĐĨA ĐỘC LẬP (Dòng A cam ở trước-trái vs Dòng B xanh ở sau-phải — chứng minh cứu phanh!)
  const discGrp = new THREE.Group();
  const discA = makeDiscBrakeAssembly(yTop, 0.055, yTop + 0.084, 0.082, '#ea580c');
  const discB = makeDiscBrakeAssembly(yTop, 0.170, yTop + 0.106, -0.066, '#16a34a');
  const tubeA = makePipe([[-0.118, yMC - 0.020, 0.01], [-0.060, yTop + 0.068, 0.058], [-0.012, yTop + 0.092, 0.070], discA.inlet], 0.0032, MAT.accent());
  const tubeB = makePipe([[-0.062, yMC - 0.020, 0.01], [0.020, yTop + 0.058, -0.048], [0.082, yTop + 0.100, -0.080], discB.inlet], 0.0032, MAT.satin('#16a34a'));
  const flA = makeFlowStream(tubeA.curve, 7, 0.0036, '#ea580c'), flB = makeFlowStream(tubeB.curve, 7, 0.0036, '#16a34a');
  const leakDrops = Array.from({length: 3}, () => new THREE.Mesh(new THREE.SphereGeometry(0.0065, 10, 8), MAT.plastic('#dc2626')));
  discGrp.add(discA.grp, discB.grp, tubeA.mesh, tubeB.mesh, flA.mesh, flB.mesh, ...leakDrops);

  // CHẾ ĐỘ 2: PHANH TANG TRỐNG XOAY CHỐT TỰA + PHANH ĐỖ CÓ CÁP KÉO (st4_drum3d.js)
  const drumAssy = buildDrumBrakeGroup(yTop, [0.135, yTop + 0.104, 0]);
  const tubeDrum = makePipe([[-0.062, yMC - 0.020, 0.01], [0.025, yTop + 0.068, -0.028], drumAssy.inletPort], 0.0032, MAT.satin('#16a34a'));
  const flDrum = makeFlowStream(tubeDrum.curve, 7, 0.0036, '#16a34a');
  drumAssy.group.add(tubeDrum.mesh, flDrum.mesh);

  g.add(wall, pedBrk, pedPivot, booster, bDiaph, bSpring, mcBody, mcCap, resTank, portA, portB, p1, p2, spr1, spr2, oilA, oilB, pushRod, discGrp, drumAssy.group);
  markKeepXray(g);
  g.userData = {discA, discB, drumAssy, p1, p2};

  function update(S, T) {
    const hb = computeHydBrakeState(S), drumMode = S.hydMode === 'drum_park';
    discGrp.visible = !drumMode; drumAssy.group.visible = drumMode;
    pedPivot.rotation.z = -(hb.pedalDeg * Math.PI) / 180;
    const dx1 = (hb.x1Mm / 1000) * (hb.leakA ? 1.50 : 0.88), dx2 = (hb.x2Mm / 1000) * 0.88;
    const x1 = -0.154 + dx1, x2 = Math.max(x1 + 0.024, -0.092 + dx2), xEnd = -0.035;
    p1.position.set(x1, yMC, 0.01); p2.position.set(x2, yMC, 0.01);
    bDiaph.position.x = -0.197 + dx1 * 0.55;
    // Hai lò xo hồi & 2 khoang dầu nằm ĐÚNG giữa p1–p2 và p2–đáy xi lanh (0 chồng lấn!)
    const lenA = Math.max(0.004, (x2 - 0.010) - (x1 + 0.010)), lenB = Math.max(0.004, xEnd - (x2 + 0.010));
    spr1.position.set(x1 + 0.010, yMC, 0.01); spr1.scale.y = lenA;
    spr2.position.set(x2 + 0.010, yMC, 0.01); spr2.scale.y = lenB;
    oilA.position.set(x1 + 0.010 + lenA * 0.5, yMC, 0.01); oilA.scale.x = lenA;
    oilB.position.set(x2 + 0.010 + lenB * 0.5, yMC, 0.01); oilB.scale.x = lenB;
    oilAMat.color.set(hb.leakA ? '#94a3b8' : '#f59e0b'); oilAMat.opacity = hb.leakA ? 0.16 : 0.48;
    orientLink(pushRod, [-0.248 + Math.sin((hb.pedalDeg * Math.PI) / 180) * 0.048, yMC, 0.01], [-0.208 + dx1 * 0.4, yMC, 0.01], 0.0038);

    const omegaB = (1 - Math.min(0.98, hb.pBBar / 95)) * 3.8;
    if (!drumMode) {
      // DÒNG A: Khi rò rỉ (pABar = 0) → Má A mở toang, Đĩa A vẫn quay tự do!
      const omegaA = (1 - Math.min(0.98, hb.pABar / 95)) * 3.8;
      discA.rotorGrp.rotation.z -= omegaA * 0.03; discB.rotorGrp.rotation.z -= omegaB * 0.03;
      const pinchA = (hb.pABar / 95) * 0.0042, pinchB = (hb.pBBar / 95) * 0.0042;
      discA.padF.position.z = discA.cz + 0.0125 - pinchA; discA.padB.position.z = discA.cz - 0.0125 + pinchA;
      discA.pistF.position.z = discA.cz + 0.021 - pinchA; discA.pistB.position.z = discA.cz - 0.021 + pinchA;
      discB.padF.position.z = discB.cz + 0.0125 - pinchB; discB.padB.position.z = discB.cz - 0.0125 + pinchB;
      discB.pistF.position.z = discB.cz + 0.021 - pinchB; discB.pistB.position.z = discB.cz - 0.021 + pinchB;
      const hotB = Math.max(0, (hb.rotorTempC - 110) / 180), hotA = hb.leakA ? 0 : hotB;
      discA.rotMat.emissive.set('#ef4444'); discA.rotMat.emissiveIntensity = Math.min(0.75, hotA * 0.75);
      discB.rotMat.emissive.set('#ef4444'); discB.rotMat.emissiveIntensity = Math.min(0.75, hotB * 0.75);
      flA.update(T * 1.4, !hb.leakA && hb.pABar > 8, '#ea580c', 1);
      flB.update(T * 1.4, hb.pBBar > 8, '#16a34a', 1);
      leakDrops.forEach((d, i) => {
        d.visible = hb.leakA && hb.pct > 5;
        const u = (T * 1.8 + i * 0.33) % 1;
        d.position.set(-0.056, yTop + 0.068 - u * 0.060, 0.058);
      });
    } else {
      drumAssy.update(hb, omegaB);
      flDrum.update(T * 1.4, hb.pBBar > 8, '#16a34a', 1);
    }
  }
  return {group: g, update};
}
