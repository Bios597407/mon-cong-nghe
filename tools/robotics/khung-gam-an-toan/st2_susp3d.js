// Trạm 2A CAD 3D: Hệ thống Treo Độc lập MacPherson đồng trục + Thanh ổn định (H23.6, H25.2b) & Phụ thuộc Nhíp lá / Khí nén (H23.5b, H23.7a, H25.2a).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylX, makeRoadbed, makeChassisWheel, makeAirBellows, makeLinkRod, orientLink} from './cad_chs.js';
import {computeSuspState} from './kinematics_sim.js';
import {makeCosineBump, makeKnuckleHub, makeCoaxialStrut, orientCoaxialStrut, makeIndepChassis, makeLiveLeafPack} from './st2_susp_parts.js';

// Thanh cứng: tìm góc tay đòn thanh ổn định sao cho thanh nối đứng giữ đúng chiều dài
const TAY_OD = 0.078, Z_OD = 0.090, NOI_OD = 0.0545;
function gocOnDinh(x, y0, E) { let a = -1.3, b = 1.3; const kc = (f) => Math.hypot(x - E[0], y0 + TAY_OD * Math.sin(f) - E[1], Z_OD - TAY_OD * Math.cos(f) - E[2]); for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (kc(m) > NOI_OD) a = m; else b = m; } return (a + b) / 2; }

export function buildSuspAssemblies() {
  const g = new THREE.Group();
  const hRoad = 0.036, yTop = Y0 + hRoad, R = 0.068, trackX = 0.245, railX = 0.148;
  g.add(makeRoadbed(0.86, 0.38, hRoad, true));

  // Mô đất mấp mô hàm cos trượt mượt dưới bánh trái theo zBump (0% cắt xuyên lốp!)
  const bump = makeCosineBump(0.088, 0.072, 0.038);
  bump.position.set(-trackX, yTop, 0);
  g.add(bump);

  // ==================== 1) TREO ĐỘC LẬP MACPHERSON + CÀNG CHỮ A + THANH ỔN ĐỊNH ====================
  const indepGrp = new THREE.Group();
  const bodyI = makeIndepChassis(); bodyI.position.set(0, yTop + 0.162, 0);
  // Hai bánh xe lắp ĐÚNG TRỤC X (mặt hoa lốp quay ra trước/sau, moay-ơ đồng trục cầu xe!)
  const wL = makeChassisWheel(R, 0.038, 'x', '#cbd5e1'), wR = makeChassisWheel(R, 0.038, 'x', '#cbd5e1');
  const knL = makeKnuckleHub(-1), knR = makeKnuckleHub(1);
  tagCut(wL, 'rim_disc_1', null, true); tagCut(wR, 'rim_disc_1', null, true);
  // Càng chữ A (Lower Wishbone): mỗi bên 2 nhánh nối từ khung phụ (z=±0.038) tới rô-tuyn dưới ngỗng quay
  const aLF = makeLinkRod(MAT.anod('#475569'), 0.0055), aLR = makeLinkRod(MAT.anod('#475569'), 0.0055);
  const aRF = makeLinkRod(MAT.anod('#475569'), 0.0055), aRR = makeLinkRod(MAT.anod('#475569'), 0.0055);
  const strutL = makeCoaxialStrut(), strutR = makeCoaxialStrut();
  // Thanh ổn định ngang màu đỏ (4): thân giữa kẹp cứng vào 2 gối cao su trên khung phụ + 2 tay đòn + 2 thanh liên kết đứng
  const swayBar = cylX(0.0046, 0.0046, 0.264, 14, MAT.plastic('#dc2626')); swayBar.userData.part = 'sway_bar_4';
  const swArmL = makeLinkRod(MAT.plastic('#dc2626'), 0.0048), swArmR = makeLinkRod(MAT.plastic('#dc2626'), 0.0048);
  const swEndL = makeLinkRod(MAT.steel(), 0.0042), swEndR = makeLinkRod(MAT.steel(), 0.0042);
  [aLF, aLR, aRF, aRR, swArmL, swArmR, swEndL, swEndR].forEach((x) => tagCut(x, 'sway_bar_4', null, true));
  indepGrp.add(bodyI, wL, wR, knL, knR, aLF, aLR, aRF, aRR, strutL, strutR, swayBar, swArmL, swArmR, swEndL, swEndR);

  // ==================== 2) TREO PHỤ THUỘC CẦU CỨNG (NHÍP LÁ & KHÍ NÉN) ====================
  const depGrp = new THREE.Group();
  // Khung xe sát-xi 2 dầm dọc thép hộp (x=±0.148) + 2 thanh ngang + tai treo nhíp trước/sau (0% bay lơ lửng!)
  const bodyD = new THREE.Group();
  const railL = new THREE.Mesh(rbox(0.024, 0.022, 0.260, 0.003), MAT.anod('#334155')); railL.position.set(-railX, 0, 0);
  const railR = railL.clone(); railR.position.x = railX;
  const crossF = new THREE.Mesh(rbox(railX * 2 + 0.02, 0.018, 0.026, 0.003), MAT.anod('#475569')); crossF.position.set(0, 0, -0.105);
  const crossR = crossF.clone(); crossR.position.z = 0.105;
  const crossM = new THREE.Mesh(rbox(railX * 2, 0.016, 0.032, 0.003), MAT.anod('#475569')); crossM.position.set(0, 0.002, 0);
  bodyD.add(railL, railR, crossF, crossR, crossM);
  for (const sx of [-railX, railX]) {
    for (const sz of [-0.105, 0.105]) {
      const hgr = new THREE.Mesh(rbox(0.024, 0.024, 0.020, 0.003), MAT.steel());
      hgr.position.set(sx, -0.018, sz); bodyD.add(hgr);
    }
  }
  tagCut(bodyD, 'leaf_pack_2', null, true);

  // Dầm cầu cứng + bầu vi sai + 2 tang trống phanh + 2 bánh xe lắp ĐÚNG TRỤC X
  const axleGrp = new THREE.Group();
  const axleTube = cylX(0.012, 0.012, trackX * 2 - 0.02, 16, MAT.steel());
  const axleBowl = new THREE.Mesh(new THREE.SphereGeometry(0.030, 16, 12), MAT.anod('#475569'));
  const drumL = cylX(0.032, 0.032, 0.018, 18, MAT.anod('#64748b')); drumL.position.x = -trackX + 0.030;
  const drumR = drumL.clone(); drumR.position.x = trackX - 0.030;
  const wdL = makeChassisWheel(R, 0.040, 'x', '#94a3b8'), wdR = makeChassisWheel(R, 0.040, 'x', '#94a3b8');
  wdL.position.x = -trackX; wdR.position.x = trackX;
  tagCut(wdL, 'rim_disc_1', null, true); tagCut(wdR, 'rim_disc_1', null, true);
  axleGrp.add(axleTube, axleBowl, drumL, drumR, wdL, wdR);

  // Cụm Nhíp lá (cùm lắc shackle sau + lá nhíp nối khít khung & cầu)
  const leafGrp = new THREE.Group();
  const leafL = makeLiveLeafPack(0.21, 0.022, 5), leafR = makeLiveLeafPack(0.21, 0.022, 5);
  const shackleL = makeLinkRod(MAT.gold(), 0.0048), shackleR = makeLinkRod(MAT.gold(), 0.0048);
  leafGrp.add(leafL.grp, leafR.grp, shackleL, shackleR);

  // Cụm Treo Khí nén (2 bóng khí nén co giãn khít cầu–khung + 2 thanh giằng dọc + 1 thanh Panhard ngang)
  const airGrp = new THREE.Group();
  const airL = makeAirBellows(0.024, 1.0), airR = makeAirBellows(0.024, 1.0);
  const radL = makeLinkRod(MAT.anod('#475569'), 0.0052), radR = makeLinkRod(MAT.anod('#475569'), 0.0052);
  const panhard = makeLinkRod(MAT.plastic('#dc2626'), 0.0052);
  tagCut(airL, 'leaf_pack_2', null, true); tagCut(airR, 'leaf_pack_2', null, true);
  tagCut(radL, 'sway_bar_4', null, true); tagCut(radR, 'sway_bar_4', null, true); tagCut(panhard, 'sway_bar_4', null, true);
  airGrp.add(airL, airR, radL, radR, panhard);

  // Hai giảm chấn thủy lực nghiêng bắt từ bệ cầu lên thanh ngang khung xe
  const ddL = makeLinkRod(MAT.anod('#0284c7'), 0.006), ddR = makeLinkRod(MAT.anod('#0284c7'), 0.006);
  tagCut(ddL, 'twin_damper_2', null, true); tagCut(ddR, 'twin_damper_2', null, true);
  const ongL = makeLinkRod(MAT.anod('#0369a1'), 0.005), ongR = makeLinkRod(MAT.anod('#0369a1'), 0.005); // ống ngoài dài cố định, cần trượt ra vào: giảm chấn dài ngắn theo nhún
  ddL.userData.ongLong = ddR.userData.ongLong = true;
  for (const sx of [-0.115, 0.115]) { const tai = new THREE.Mesh(rbox(0.012, 0.078, 0.014, 0.002), MAT.anod('#334155')); tai.position.set(sx, -0.050, -0.105); airGrp.userData.tai = airGrp.userData.tai || []; airGrp.userData.tai.push(tai); bodyD.add(tai); }
  depGrp.add(bodyD, axleGrp, leafGrp, airGrp, ddL, ddR, ongL, ongR);

  markKeepXray(g); g.add(indepGrp, depGrp);
  g.userData = {strutL, strutR, bodyI, wL, wR, bump, yTop, R, trackX}; // Phục vụ kiểm toán cơ học 3D tự động

  function update(S, T) {
    const sp = computeSuspState(S, T);
    const isIndep = sp.mode === 'indep', isAir = sp.mode === 'dep_air';
    indepGrp.visible = isIndep; depGrp.visible = !isIndep;
    // Cập nhật vị trí & chiều cao mô đất hàm cos khớp 100% computeSuspState()
    bump.scale.y = Math.max(0.25, sp.hBumpM / 0.038);
    bump.position.set(-trackX, yTop, sp.zBump);
    const hL = sp.wheelLM, hR = sp.wheelRM;

    if (isIndep) {
      const yL = yTop + R + hL, yR = yTop + R + hR;
      const by = yTop + 0.194 + sp.osc * (sp.worn ? 0.012 : 0.003), subY = by - 0.127;
      bodyI.position.y = by;
      // Càng chữ A dài không đổi: khi bánh nhún, đầu càng đi theo cung tròn nên bánh xê dịch ngang vài milimét
      const L2 = 0.107 ** 2 + 0.024 ** 2, xCang = (y) => 0.104 + Math.sqrt(L2 - (subY - (y - 0.025)) ** 2) + 0.034, xL = -xCang(yL), xR = xCang(yR);
      wL.position.set(xL, yL, 0); wR.position.set(xR, yR, 0);
      knL.position.set(xL, yL, 0); knR.position.set(xR, yR, 0);
      wL.userData.spin.rotation.x = wR.userData.spin.rotation.x = -sp.zBump / R; // xe tiến về −Z, mô đất lùi về +Z: bánh lăn không trượt
      orientLink(aLF, [-0.104, subY, 0.038], [xL + 0.034, yL - 0.025, 0], 0.0048);
      orientLink(aLR, [-0.104, subY, -0.038], [xL + 0.034, yL - 0.025, 0], 0.0048);
      orientLink(aRF, [0.104, subY, 0.038], [xR - 0.034, yR - 0.025, 0], 0.0048);
      orientLink(aRR, [0.104, subY, -0.038], [xR - 0.034, yR - 0.025, 0], 0.0048);
      // Trụ MacPherson ĐỒNG TRỤC nối từ kẹp ngỗng quay tới đáy ụ giảm xóc trên (không đâm xuyên ụ!)
      orientCoaxialStrut(strutL, [xL + 0.038, yL + 0.018, 0], [-0.175, by + 0.006, 0]);
      orientCoaxialStrut(strutR, [xR - 0.038, yR + 0.018, 0], [0.175, by + 0.006, 0]);
      // Thanh ổn định: hai tay đòn quay quanh thân thanh; hai bên quay lệch nhau thì thân thanh bị xoắn và ghì thân xe lại
      swayBar.position.set(0, subY, Z_OD);
      for (const [s, x, y, tay, noi] of [[-1, xL, yL, swArmL, swEndL], [1, xR, yR, swArmR, swEndR]]) {
        const E = [x - s * 0.038, y + 0.014, 0.012], f = gocOnDinh(s * 0.172, subY, E), dau = [s * 0.172, subY + TAY_OD * Math.sin(f), Z_OD - TAY_OD * Math.cos(f)];
        orientLink(tay, [s * 0.132, subY, Z_OD], dau, 0.0042); orientLink(noi, dau, E, 0.0032);
      }
    } else {
      leafGrp.visible = !isAir; airGrp.visible = isAir;
      const tilt = sp.tiltRad; // Khớp 100.00% số đo hiển thị trên nhãn/SVG!
      const yAxC = yTop + R + (hL + hR) * 0.5;
      axleGrp.position.set(0, yAxC, 0);
      axleGrp.rotation.set(0, 0, -tilt); let xC = 0;
      wdL.userData.spin.rotation.x = wdR.userData.spin.rotation.x = -sp.zBump / R; airGrp.userData.tai.forEach((t) => { t.visible = isAir; });
      const by = yTop + 0.174 + (hL + hR) * 0.35 + sp.osc * (sp.worn ? 0.014 : 0.003);
      const roll = -tilt * 0.68;
      bodyD.position.set(0, by, 0); bodyD.rotation.z = roll;
      // Tọa độ bệ cầu & tai treo khung tại x = ±railX (đúng dấu lượng giác rotation.z = -tilt)
      const axYL = yAxC + Math.sin(tilt) * railX + 0.012, axYR = yAxC - Math.sin(tilt) * railX + 0.012;
      const frYL = by + Math.sin(-roll) * railX - 0.026, frYR = by - Math.sin(-roll) * railX - 0.026;
      if (!isAir) {
        leafL.updateArch(-railX, axYL, frYL, frYL - 0.018, -0.105, 0.105);
        leafR.updateArch(railX, axYR, frYR, frYR - 0.018, -0.105, 0.105);
        orientLink(shackleL, [-railX, frYL + 0.006, 0.105], [-railX, frYL - 0.018, 0.105], 0.004);
        orientLink(shackleR, [railX, frYR + 0.006, 0.105], [railX, frYR - 0.018, 0.105], 0.004);
      } else {
        const hAirL = Math.max(0.036, (frYL + 0.018) - axYL), hAirR = Math.max(0.036, (frYR + 0.018) - axYR);
        airL.position.set(-railX, axYL, 0); airL.scale.set(1, hAirL, 1);
        airR.position.set(railX, axYR, 0); airR.scale.set(1, hAirR, 1);
        // Hai thanh giằng dọc truyền lực kéo/phanh + 1 thanh Panhard ngang giữ tâm cầu
        const LG = 0.107, LP = 0.2955, yGL = frYL - 0.062, yGR = frYR - 0.062, zL = -0.105 + Math.sqrt(LG * LG - (yGL - axYL + 0.014) ** 2), zR = -0.105 + Math.sqrt(LG * LG - (yGR - axYR + 0.014) ** 2);
        const yP = [frYL + 0.008, axYR - 0.006], xP = -railX + 0.006 + Math.sqrt(LP * LP - (yP[0] - yP[1]) ** 2);
        xC = xP - (railX - 0.012); axleGrp.position.set(xC, yAxC, (zL + zR) / 2); axleGrp.rotation.y = (zL - zR) / 0.23; // cầu xê dịch vài milimét theo các thanh giằng dài không đổi
        orientLink(radL, [-0.115, yGL, -0.105], [-0.115, axYL - 0.014, zL], 0.0046);
        orientLink(radR, [0.115, yGR, -0.105], [0.115, axYR - 0.014, zR], 0.0046);
        orientLink(panhard, [-railX + 0.006, yP[0], 0.036], [xP, yP[1], 0.036], 0.0044);
      }
      for (const [s, dd, ong] of [[-1, ddL, ongL], [1, ddR, ongR]]) {
        const tr = [s * 0.092, by - s * Math.sin(-roll) * 0.092 - 0.006, -0.028], d = [s * 0.168 + xC, yAxC - s * Math.sin(tilt) * 0.168 + 0.010, -0.028], l = Math.hypot(tr[0] - d[0], tr[1] - d[1]), k = 0.066 / l;
        orientLink(dd, tr, d, 0.0032); orientLink(ong, d, [d[0] + (tr[0] - d[0]) * k, d[1] + (tr[1] - d[1]) * k, -0.028], 0.0062);
      }
    }
  }
  return {group: g, update};
}
