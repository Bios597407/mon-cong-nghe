// Trạm 4A CAD 3D: Phanh Thủy lực 2 dòng chéo ĐÚNG HƯỚNG GỐC KNTT H25.3 & CD H25.1 (Bàn đạp 1 bên PHẢI cong đón mũi chân, đạp từ PHẢI sang TRÁI đẩy Trợ lực → P1 → Khoang A → P2 → Khoang B → 2 cụm Đĩa bên TRÁI, dừng trước vách ngăn 0% xuyên vách!).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, slab, hole, merge} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylX, cylZ, makeRoadbed, makeCoilSpring, makeLinkRod, orientLink, makePipe, makeFlowStream} from './cad_chs.js';
import {computeHydBrakeState, gocBanDap} from './kinematics_sim.js';
import {buildDrumBrakeGroup} from './st4_drum3d.js';

// Hệ tọa độ chuẩn H25.3 (Phải +X -> Trái -X), căn giữa vùng trống không bị nhãn phải che bàn đạp:
const S_MM = 0.0012, WALL_X = 0.125, X1_0 = 0.060, X2_0 = 0.0114, PORT_A_X = 0.0488, PORT_B_X = 0.0002;
const HALF_DISC = 0.0072, PAD_W = 0.0046, PAD_CLR = 0.0038;

function cutTubeX(rOut, rIn, len, mat, aStart = Math.PI * 0.45, aLen = Math.PI * 1.15) {
  const g = new THREE.Group(), cMat = MAT.plastic('#b91c1c');
  const prof = [[rIn, -len / 2], [rOut, -len / 2], [rOut, len / 2], [rIn, len / 2], [rIn, -len / 2]].map(([r, y]) => new THREE.Vector2(r, y));
  const lat = new THREE.LatheGeometry(prof, 24, aStart, aLen); lat.rotateZ(-Math.PI / 2);
  const lm = mat.clone(); lm.side = THREE.DoubleSide;
  const shell = new THREE.Mesh(lat, lm); shell.castShadow = true; shell.userData.keepXray = true; g.add(shell);
  const wT = rOut - rIn, rM = (rIn + rOut) * 0.5;
  for (const ang of [aStart, aStart + aLen]) {
    const strip = new THREE.Mesh(rbox(len, wT, 0.0018, 0.0004), cMat);
    strip.position.set(0, Math.sin(ang) * rM, Math.cos(ang) * rM); strip.userData.keepXray = true; g.add(strip);
  }
  return g;
}

/** Pít-tông bậc hướng sang TRÁI (-X): mặt lưng phải tại +0.0095, mặt phớt đen trước (trái) tại -0.0095, chuôi đẩy cơ khí của P1 vươn sang trái tới -0.0175! */
function makeSpoolPistonLeft(col, withNosePin = false) {
  const g = new THREE.Group(), m = MAT.anod(col);
  const rear = cylX(0.0154, 0.0154, 0.004, 16, m); rear.position.x = 0.0075;
  const waist = cylX(0.0095, 0.0095, 0.011, 14, m);
  const front = cylX(0.0154, 0.0154, 0.004, 16, m); front.position.x = -0.0065;
  const seal = cylX(0.0159, 0.0159, 0.0020, 16, MAT.dark()); seal.position.x = -0.0085;
  g.add(rear, waist, front, seal);
  if (withNosePin) {
    const nose = cylX(0.0038, 0.0038, 0.0080, 12, MAT.steel()); nose.position.x = -0.0135; // Mũi chuôi trái tại -0.0175
    g.add(nose);
  }
  return g;
}

function makeEdgeDiscBrakeAssembly(yTop, cx, cy, cz, calCol) {
  const grp = new THREE.Group();
  const ped = new THREE.Mesh(rbox(0.024, cy - yTop, 0.026, 0.004), MAT.anod('#334155')); ped.position.set(cx, (yTop + cy) * 0.5, cz - 0.044);
  const armHub = new THREE.Mesh(rbox(0.018, 0.018, 0.046, 0.003), MAT.anod('#475569')); armHub.position.set(cx, cy, cz - 0.022);
  const rotorGrp = new THREE.Group(); rotorGrp.position.set(cx, cy, cz);
  const rotMat = MAT.steel().clone();
  const sDisc = new THREE.Shape(); sDisc.absarc(0, 0, 0.056, 0, Math.PI * 2, false); sDisc.holes.push(hole(0, 0, 0.015, 16));
  const plateGeo = slab(sDisc, 0.0036, 0.0004, 22); plateGeo.rotateY(Math.PI / 2);
  const pL = new THREE.Mesh(plateGeo, rotMat); pL.position.x = -(HALF_DISC - 0.0018);
  const pR = pL.clone(); pR.position.x = (HALF_DISC - 0.0018);
  const vanes = [];
  for (let i = 0; i < 12; i++) {
    const v = new THREE.BoxGeometry(0.0068, 0.020, 0.0035); v.translate(0, 0.041, 0); v.rotateX((i / 12) * Math.PI * 2); vanes.push(v);
  }
  rotorGrp.add(pL, pR, new THREE.Mesh(merge(vanes), MAT.anod('#475569')), cylX(0.018, 0.018, 0.022, 16, MAT.dark()));

  const calY = cy + 0.042;
  const calMount = new THREE.Mesh(rbox(0.054, 0.012, 0.036, 0.003), MAT.anod('#334155')); calMount.position.set(cx, calY + 0.017, cz - 0.018);
  const cylL = cutTubeX(0.0145, 0.0112, 0.018, MAT.plastic(calCol), Math.PI * 0.50, Math.PI * 1.15); cylL.position.set(cx - 0.024, calY, cz);
  const cylR = cutTubeX(0.0145, 0.0112, 0.018, MAT.plastic(calCol), Math.PI * 0.50, Math.PI * 1.15); cylR.position.set(cx + 0.024, calY, cz);
  const bridge = makePipe([[cx - 0.026, calY + 0.014, cz - 0.004], [cx, calY + 0.025, cz - 0.004], [cx + 0.026, calY + 0.014, cz - 0.004]], 0.0026, MAT.satin(calCol));
  const padL = new THREE.Mesh(rbox(PAD_W, 0.025, 0.024, 0.001), MAT.gold()), padR = padL.clone();
  const pistL = cylX(0.0105, 0.0105, 0.011, 16, MAT.alu()), pistR = pistL.clone();
  const oilMat = new THREE.MeshPhysicalMaterial({color: calCol, transparent: true, opacity: 0.52});
  const oilL = cylX(0.0102, 0.0102, 1.0, 14, oilMat), oilR = cylX(0.0102, 0.0102, 1.0, 14, oilMat);
  grp.add(ped, armHub, rotorGrp, calMount, cylL, cylR, bridge.mesh, padL, padR, pistL, pistR, oilL, oilR);
  tagCut(grp, 'disc_caliper_69', null, true);

  function setClamp(bar, omega) {
    rotorGrp.rotation.x -= omega * 0.035;
    const pinch = Math.min(1, bar / 90) * PAD_CLR;
    const xPadL = cx - HALF_DISC - PAD_CLR + pinch - PAD_W * 0.5;
    const xPadR = cx + HALF_DISC + PAD_CLR - pinch + PAD_W * 0.5;
    padL.position.set(xPadL, calY, cz); padR.position.set(xPadR, calY, cz);
    pistL.position.set(xPadL - PAD_W * 0.5 - 0.0055, calY, cz);
    pistR.position.set(xPadR + PAD_W * 0.5 + 0.0055, calY, cz);
    const lenO = Math.max(0.003, 0.006 + pinch);
    oilL.position.set(cx - 0.032 + lenO * 0.5, calY, cz); oilL.scale.x = lenO;
    oilR.position.set(cx + 0.032 - lenO * 0.5, calY, cz); oilR.scale.x = lenO;
    oilMat.opacity = bar > 2 ? 0.55 : 0.14;
  }
  return {grp, rotorGrp, rotMat, padL, padR, cx, setClamp, inlet: [cx + 0.026, calY + 0.014, cz - 0.004]};
}

export function buildHydBrakeStation() {
  const g = new THREE.Group();
  const hRoad = 0.044, yTop = Y0 + hRoad, yMC = yTop + 0.128;
  g.add(makeRoadbed(0.88, 0.42, hRoad, true));

  // Vách ngăn khoang lái (bên PHẢI +X) & khoang máy (bên TRÁI -X) có lỗ thông tròn r = 18 mm tại yMC
  const wSh = new THREE.Shape(); wSh.moveTo(-0.062, 0); wSh.lineTo(0.062, 0); wSh.lineTo(0.062, 0.195); wSh.lineTo(-0.062, 0.195); wSh.closePath();
  wSh.holes.push(hole(0, yMC - yTop, 0.018, 18));
  const wGeo = slab(wSh, 0.012, 0.002, 18); wGeo.rotateY(Math.PI / 2);
  const wall = new THREE.Mesh(wGeo, MAT.anod('#334155')); wall.position.set(WALL_X, yTop, 0.01);

  // (1) BÀN ĐẠP PHANH BÊN PHẢI ĐẠP SANG TRÁI (chuẩn KNTT H25.3): tay đòn cong vươn sang phải (+X), mặt bàn đạp ngửa lên-phải đón mũi bàn chân, dừng cách vách >26 mm!
  const pedBrk = new THREE.Mesh(rbox(0.046, 0.014, 0.028, 0.003), MAT.anod('#475569')); pedBrk.position.set(WALL_X + 0.023, yTop + 0.1895, 0.01);
  const pedPivot = new THREE.Group(); pedPivot.position.set(0.164, yTop + 0.1895, 0.01);
  const pedUpper = new THREE.Mesh(rbox(0.010, 0.068, 0.013, 0.003), MAT.steel()); pedUpper.position.set(0.002, -0.032, 0);
  const pedLower = new THREE.Mesh(rbox(0.010, 0.072, 0.013, 0.003), MAT.steel()); pedLower.position.set(0.024, -0.088, 0); pedLower.rotation.z = 0.54;
  const pedPad = new THREE.Mesh(rbox(0.012, 0.032, 0.038, 0.004), MAT.dark()); pedPad.position.set(0.050, -0.120, 0); pedPad.rotation.z = 0.54;
  const padTrim = new THREE.Mesh(rbox(0.004, 0.028, 0.034, 0.001), MAT.accent()); padTrim.position.set(0.055, -0.118, 0); padTrim.rotation.z = 0.54;
  const clevisPin = cylZ(0.0044, 0.0044, 0.020, 12, MAT.gold()); clevisPin.position.set(0, -0.0615, 0);
  pedPivot.add(pedUpper, pedLower, pedPad, padTrim, clevisPin); tagCut(pedPivot, 'tandem_mc_234', 'brake', true);

  // Bầu trợ lực chân không cắt bổ (nằm bên trái vách ngăn, lò xo hồi bên trái màng ngăn đúng y hệt H25.3!)
  const booster = cutTubeX(0.038, 0.034, 0.048, MAT.anod('#334155'), Math.PI * 0.48, Math.PI * 1.10); booster.position.set(0.099, yMC, 0.01);
  const bDiaph = cylX(0.033, 0.033, 0.0035, 18, MAT.dark());
  const bSpring = makeCoilSpring(0.014, 0.0020, 4, MAT.steel()); bSpring.rotation.z = -Math.PI / 2;

  // (2) Xi lanh chính kép hướng Phải → Trái: Khoang A bên phải (dưới Ngăn dầu A), Khoang B bên trái (dưới Ngăn dầu B)
  const mcBody = cutTubeX(0.0205, 0.0160, 0.152, MAT.alu(), Math.PI * 0.50, Math.PI * 1.15); mcBody.position.set(0.002, yMC, 0.01);
  const mcCap = cylX(0.0205, 0.0205, 0.006, 18, MAT.anod('#475569')); mcCap.position.set(-0.076, yMC, 0.01);
  const resTank = new THREE.Mesh(rbox(0.098, 0.032, 0.026, 0.005), MAT.glass('#fef9c3')); resTank.position.set(0.024, yMC + 0.044, 0.01);
  const resBaffle = new THREE.Mesh(rbox(0.0035, 0.024, 0.022, 0.0005), MAT.anod('#334155')); resBaffle.position.set(0.024, yMC + 0.041, 0.01);
  const capA = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.005, 14), MAT.dark()); capA.position.set(0.048, yMC + 0.062, 0.01);
  const capB = capA.clone(); capB.position.x = 0.000;
  const resOilMat = new THREE.MeshPhysicalMaterial({color: '#f59e0b', transparent: true, opacity: 0.65});
  const resOilA = new THREE.Mesh(rbox(0.043, 0.022, 0.021, 0.002), resOilMat), resOilB = new THREE.Mesh(rbox(0.043, 0.022, 0.021, 0.002), resOilMat);
  resOilB.position.set(0.001, yMC + 0.040, 0.01);
  const portA = new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0024, 0.014, 10), MAT.gold()); portA.position.set(PORT_A_X, yMC + 0.023, 0.01);
  const portB = portA.clone(); portB.position.x = PORT_B_X;
  const p1 = makeSpoolPistonLeft('#d97706', true), p2 = makeSpoolPistonLeft('#0284c7', false);
  const spr1 = makeCoilSpring(0.0080, 0.0016, 5, MAT.steel()); spr1.rotation.z = -Math.PI / 2;
  const spr2 = makeCoilSpring(0.0080, 0.0016, 5, MAT.steel()); spr2.rotation.z = -Math.PI / 2;
  const oilAMat = new THREE.MeshPhysicalMaterial({color: '#f59e0b', transparent: true, opacity: 0.48});
  const oilBMat = new THREE.MeshPhysicalMaterial({color: '#16a34a', transparent: true, opacity: 0.48});
  const oilA = cylX(0.0142, 0.0142, 1.0, 14, oilAMat), oilB = cylX(0.0142, 0.0142, 1.0, 14, oilBMat);
  const pushRod = makeLinkRod(MAT.steel(), 0.0042);
  tagCut(mcBody, 'tandem_mc_234', null, true); tagCut(p1, 'tandem_mc_234', null, true); tagCut(p2, 'tandem_mc_234', null, true);

  // Hai cụm Phanh Đĩa thông gió 2 pít-tông đối xứng đặt bên TRÁI (-X) đúng bố cục H25.3
  const discGrp = new THREE.Group();
  const discA = makeEdgeDiscBrakeAssembly(yTop, -0.106, yTop + 0.072, 0.076, '#ea580c');
  const discB = makeEdgeDiscBrakeAssembly(yTop, -0.194, yTop + 0.098, -0.066, '#16a34a');
  const tubeA = makePipe([[0.036, yMC - 0.019, 0.01], [-0.012, yTop + 0.066, 0.058], [-0.056, yTop + 0.110, 0.070], discA.inlet], 0.0030, MAT.accent());
  const tubeB = makePipe([[-0.028, yMC - 0.019, 0.01], [-0.086, yTop + 0.058, -0.048], [-0.138, yTop + 0.132, -0.070], discB.inlet], 0.0030, MAT.satin('#16a34a'));
  const flA = makeFlowStream(tubeA.curve, 7, 0.0034, '#ea580c'), flB = makeFlowStream(tubeB.curve, 7, 0.0034, '#16a34a');
  const leakDrops = Array.from({length: 3}, () => new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), MAT.plastic('#dc2626')));
  discGrp.add(discA.grp, discB.grp, tubeA.mesh, tubeB.mesh, flA.mesh, flB.mesh, ...leakDrops);

  const drumAssy = buildDrumBrakeGroup(yTop, [-0.158, yTop + 0.104, 0]);
  const tubeDrum = makePipe([[-0.028, yMC - 0.019, 0.01], [-0.088, yTop + 0.068, -0.026], drumAssy.inletPort], 0.0030, MAT.satin('#16a34a'));
  const flDrum = makeFlowStream(tubeDrum.curve, 7, 0.0034, '#16a34a');
  drumAssy.group.add(tubeDrum.mesh, flDrum.mesh);

  g.add(wall, pedBrk, pedPivot, booster, bDiaph, bSpring, mcBody, mcCap, resTank, resBaffle, capA, capB, resOilA, resOilB, portA, portB, p1, p2, spr1, spr2, oilA, oilB, pushRod, discGrp, drumAssy.group);
  markKeepXray(g);
  g.userData = {discA, discB, drumAssy, p1, p2, pedPivot, pedPad, clevisPin, pushRod, portA, portB, resOilA, resOilB, WALL_X, PAD_CLR, HALF_DISC, PAD_W};

  const _pC = new THREE.Vector3();
  function update(S, T) {
    const hb = computeHydBrakeState(S), drumMode = S.hydMode === 'drum_park';
    discGrp.visible = !drumMode; drumAssy.group.visible = drumMode;
    // Đạp phanh từ PHẢI sang TRÁI (-X): pedPivot xoay cùng chiều KĐH (-pedalDeg) đưa mặt bàn đạp xuống-trái, dừng cách vách >26 mm (0% xuyên vách)!
    pedPivot.rotation.z = -gocBanDap(hb.x1Mm); // bàn đạp, ty đẩy, màng trợ lực và pít-tông P1 nối cứng nên cùng một hành trình
    pedPivot.updateMatrixWorld(true); clevisPin.getWorldPosition(_pC);
    const dx1 = hb.x1Mm * S_MM, dx2 = hb.x2Mm * S_MM;
    const bShift = dx1;
    bDiaph.position.set(0.118 - bShift, yMC, 0.01);
    const bSprLen = Math.max(0.005, (bDiaph.position.x - 0.002) - 0.077);
    bSpring.position.set(0.077, yMC, 0.01); bSpring.scale.y = bSprLen;
    orientLink(pushRod, [_pC.x, _pC.y, 0.01], [0.120 - bShift, yMC, 0.01], 0.0036);

    const x1 = X1_0 - dx1, x2 = X2_0 - dx2, xEnd = -0.072;
    p1.position.set(x1, yMC, 0.01); p2.position.set(x2, yMC, 0.01);
    const lenA = Math.max(0.003, (x1 - 0.0095) - (x2 + 0.0095)), lenB = Math.max(0.004, (x2 - 0.0095) - xEnd);
    spr1.position.set(x2 + 0.0095, yMC, 0.01); spr1.scale.y = lenA;
    spr2.position.set(xEnd, yMC, 0.01); spr2.scale.y = lenB;
    oilA.position.set(x2 + 0.0095 + lenA * 0.5, yMC, 0.01); oilA.scale.x = lenA;
    oilB.position.set(xEnd + lenB * 0.5, yMC, 0.01); oilB.scale.x = lenB;
    oilAMat.color.set(hb.leakA ? '#94a3b8' : '#f59e0b'); oilAMat.opacity = hb.leakA ? 0.12 : 0.50;
    const fillA = hb.leakA ? 0.18 : 1.0;
    resOilA.scale.y = fillA; resOilA.position.set(0.047, yMC + 0.029 + 0.011 * fillA, 0.01);

    const omegaB = (1 - Math.min(0.99, hb.pBBar / 92)) * 3.8;
    if (!drumMode) {
      const omegaA = (1 - Math.min(0.99, hb.pABar / 92)) * 3.8;
      discA.setClamp(hb.pABar, omegaA); discB.setClamp(hb.pBBar, omegaB);
      const hotB = Math.max(0, (hb.rotorTempC - 110) / 180), hotA = hb.leakA ? 0 : hotB;
      discA.rotMat.emissive.set('#ef4444'); discA.rotMat.emissiveIntensity = Math.min(0.75, hotA * 0.75);
      discB.rotMat.emissive.set('#ef4444'); discB.rotMat.emissiveIntensity = Math.min(0.75, hotB * 0.75);
      flA.update(T * 1.4, !hb.leakA && hb.pABar > 5, '#ea580c', 1);
      flB.update(T * 1.4, hb.pBBar > 5, '#16a34a', 1);
      leakDrops.forEach((d, i) => {
        d.visible = hb.leakA && hb.pct > 4;
        const u = (T * 1.8 + i * 0.33) % 1;
        d.position.set(-0.012, yTop + 0.066 - u * 0.058, 0.058);
      });
    } else {
      drumAssy.update(hb, omegaB);
      flDrum.update(T * 1.4, hb.pBBar > 5, '#16a34a', 1);
    }
  }
  return {group: g, update};
}
