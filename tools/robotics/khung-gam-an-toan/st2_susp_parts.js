// Cụm chi tiết CAD chuẩn cơ khí Trạm 2A: Trụ MacPherson đồng trục lò xo–giảm chấn, Ngỗng quay + Đĩa phanh, Nhíp lá sống & Mô đất cong hàm cos.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, slab} from '../kit/shapes.js';
import {tagCut} from '../kit/cad_cut.js';
import {cylX, makeCoilSpring} from './cad_chs.js';

const UP = new THREE.Vector3(0, 1, 0), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3();

/** Mô đất mấp mô biên dạng hàm cos trơn 100% khớp công thức tireLiftOverBump() (0% cắt xuyên lốp). */
export function makeCosineBump(widthX = 0.088, halfL = 0.072, baseH = 0.038) {
  const s = new THREE.Shape();
  s.moveTo(-halfL, 0);
  for (let i = 0; i <= 24; i++) {
    const z = -halfL + (2 * halfL * i) / 24;
    const y = baseH * 0.5 * (1 + Math.cos((Math.PI * z) / halfL));
    s.lineTo(z, y);
  }
  s.lineTo(halfL, 0); s.closePath();
  // Đùn theo Z của shape rồi xoay để biên dạng nằm trong mặt phẳng YZ, bề rộng theo X
  const g = new THREE.ExtrudeGeometry(s, {depth: widthX, bevelEnabled: false, curveSegments: 16});
  g.translate(0, 0, -widthX / 2);
  g.rotateY(-Math.PI / 2); // shape X (z) -> world +Z, extrude Z -> world -X
  const m = new THREE.Mesh(g, MAT.plastic('#d97706'));
  m.castShadow = true; m.receiveShadow = true; m.userData.keepXray = true;
  return m;
}

/** Cụm Ngỗng quay (Knuckle) + Đĩa phanh + Kẹp phanh lắp đồng trục trong lòng bánh xe (KNTT H23.6). */
export function makeKnuckleHub(side) {
  const g = new THREE.Group();
  const s = side; // -1 trái, +1 phải
  const disc = cylX(0.034, 0.034, 0.006, 22, MAT.steel()); disc.position.x = -s * 0.018;
  const cal = new THREE.Mesh(rbox(0.014, 0.026, 0.018, 0.003), MAT.plastic('#dc2626')); cal.position.set(-s * 0.020, 0.012, 0.024);
  const upright = new THREE.Mesh(rbox(0.018, 0.056, 0.028, 0.004), MAT.alu()); upright.position.set(-s * 0.032, 0.002, 0);
  const spindle = cylX(0.010, 0.010, 0.036, 14, MAT.anod('#475569')); spindle.position.x = -s * 0.014;
  const lowEar = new THREE.Mesh(rbox(0.018, 0.010, 0.018, 0.002), MAT.anod('#334155')); lowEar.position.set(-s * 0.034, -0.025, 0);
  const topClamp = new THREE.Mesh(rbox(0.018, 0.016, 0.022, 0.003), MAT.anod('#334155')); topClamp.position.set(-s * 0.038, 0.022, 0);
  g.add(disc, cal, upright, spindle, lowEar, topClamp);
  tagCut(g, 'sway_bar_4', null, true);
  return g;
}

/** Trụ treo MacPherson ĐỒNG TRỤC 100%: Ống giảm chấn, Cần pít-tông, Bát lò xo dưới/trên và Lò xo xoắn cùng 1 trục địa phương +Y. */
export function makeCoaxialStrut() {
  const grp = new THREE.Group();
  const tubeLen = 0.040;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.0092, 0.0092, tubeLen, 16), MAT.anod('#0284c7'));
  tube.position.y = tubeLen * 0.5;
  const botClevis = new THREE.Mesh(rbox(0.016, 0.014, 0.018, 0.002), MAT.anod('#334155'));
  botClevis.position.y = 0.005;
  const lowPerch = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.012, 0.007, 20), MAT.steel());
  lowPerch.position.y = 0.028;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 1.0, 14), MAT.alu());
  const topPerch = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.019, 0.007, 20), MAT.dark());
  const spring = makeCoilSpring(0.018, 0.0031, 6, MAT.accent());
  spring.position.y = 0.031;
  tagCut(tube, 'twin_damper_2', null, true); tagCut(rod, 'twin_damper_2', null, true);
  tagCut(spring, 'coil_spring_1', null, true); tagCut(lowPerch, 'coil_spring_1', null, true);
  tagCut(topPerch, 'coil_spring_1', null, true);
  grp.add(tube, botClevis, lowPerch, rod, topPerch, spring);
  grp.userData = {tube, rod, lowPerch, topPerch, spring, isLink: true};
  return grp;
}

/** Căn chỉnh trụ MacPherson giữa 2 điểm khớp thật (ngỗng quay pBot → ụ giảm xóc pTop) giữ ĐỒNG TRỤC 0,000°, không đâm xuyên ụ trên. */
export function orientCoaxialStrut(strut, pBot, pTop) {
  _a.set(pBot[0], pBot[1], pBot[2]); _b.set(pTop[0], pTop[1], pTop[2]);
  _d.subVectors(_b, _a);
  const L = Math.max(0.052, _d.length());
  strut.position.copy(_a);
  strut.quaternion.setFromUnitVectors(UP, _d.normalize());
  const {rod, topPerch, spring} = strut.userData;
  const rodStart = 0.036;
  rod.scale.set(1, Math.max(0.012, L - rodStart), 1);
  rod.position.y = rodStart + (L - rodStart) * 0.5;
  topPerch.position.y = L - 0.004;
  spring.scale.y = Math.max(0.018, (L - 0.007) - 0.031);
}

/** Khung phụ gầm xe (Subframe) & Thân xe trên của Treo Độc lập — nơi bắt trực tiếp càng chữ A & 2 gối cao su thanh ổn định. */
export function makeIndepChassis() {
  const g = new THREE.Group();
  const topDeck = new THREE.Mesh(rbox(0.40, 0.018, 0.14, 0.004), MAT.anod('#334155'));
  // Hai ụ tháp giảm xóc ở x = ±0.175 (nơi gối đỡ trên của trụ MacPherson bắt cứng vào)
  const towerL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.031, 0.026, 20), MAT.anod('#475569'));
  towerL.position.set(-0.175, 0.006, 0);
  const towerR = towerL.clone(); towerR.position.x = 0.175;
  // Hai trụ đứng đỡ khung phụ (subframe) đi xuống y = -0.127 để càng chữ A gần nằm ngang, bánh ít bị xê dịch ngang khi nhún
  const legL = new THREE.Mesh(rbox(0.022, 0.125, 0.096, 0.003), MAT.anod('#475569')); legL.position.set(-0.100, -0.0655, 0);
  const legR = legL.clone(); legR.position.x = 0.100;
  const subBar = new THREE.Mesh(rbox(0.236, 0.014, 0.098, 0.003), MAT.anod('#334155')); subBar.position.set(0, -0.127, 0);
  // Hai gối cao su kẹp thân thanh ổn định ngang (4) đặt trên hai tai trước khung phụ tại z = +0.090
  for (const sx of [-0.088, 0.088]) {
    const bush = new THREE.Mesh(rbox(0.018, 0.018, 0.020, 0.004), MAT.dark());
    bush.position.set(sx, -0.127, 0.090); const tai = new THREE.Mesh(rbox(0.014, 0.010, 0.038, 0.002), MAT.anod('#334155')); tai.position.set(sx, -0.127, 0.065); g.add(bush, tai);
  }
  g.add(topDeck, towerL, towerR, legL, legR, subBar);
  tagCut(g, 'sway_bar_4', null, true);
  return g;
}

/** Bó nhíp lá sống 5 tầng uốn parabol liên tục theo trục Z, khóa khít 0,0 mm vào 3 điểm: tai trước, quang nhíp cầu, cùm lắc sau. */
export function makeLiveLeafPack(span = 0.21, width = 0.022, nLeaves = 5) {
  const grp = new THREE.Group(), leaves = [];
  const lMat = MAT.anod('#475569'), half = span * 0.5;
  for (let i = 0; i < nLeaves; i++) {
    const frac = 1 - i * 0.14;
    const geo = new THREE.BoxGeometry(width, 0.0042, span * frac, 1, 1, 16);
    const m = new THREE.Mesh(geo, lMat);
    m.userData.origPos = new Float32Array(geo.attributes.position.array);
    m.userData.idx = i; m.userData.keepXray = true;
    grp.add(m); leaves.push(m);
  }
  const eyeF = cylX(0.0075, 0.0075, width * 1.15, 14, MAT.steel());
  const eyeR = eyeF.clone();
  const u1 = new THREE.Mesh(rbox(width * 1.25, 0.032, 0.005, 0.001), MAT.steel());
  const u2 = u1.clone();
  grp.add(eyeF, eyeR, u1, u2);
  tagCut(grp, 'leaf_pack_2', null, true);

  function updateArch(xRail, yAxleSeat, yFrontEye, yRearEye, zF, zR) {
    const yM = yAxleSeat + 0.018; // Lá chính trên cùng đi qua đỉnh bó nhíp trên bệ cầu
    eyeF.position.set(xRail, yFrontEye, zF);
    eyeR.position.set(xRail, yRearEye, zR);
    u1.position.set(xRail, yAxleSeat + 0.004, -0.012);
    u2.position.set(xRail, yAxleSeat + 0.004, 0.012);
    for (const lf of leaves) {
      const i = lf.userData.idx, orig = lf.userData.origPos;
      const pos = lf.geometry.attributes.position, arr = pos.array;
      for (let k = 0; k < orig.length; k += 3) {
        const z = orig[k + 2], u = z / half;
        const yCurve = yM + 0.5 * (yRearEye - yFrontEye) * u + 0.5 * (yRearEye + yFrontEye - 2 * yM) * u * u;
        arr[k] = orig[k] + xRail;
        arr[k + 1] = orig[k + 1] + yCurve - i * 0.0044;
        arr[k + 2] = z;
      }
      pos.needsUpdate = true;
      lf.geometry.computeVertexNormals();
    }
  }
  return {grp, updateArch};
}
