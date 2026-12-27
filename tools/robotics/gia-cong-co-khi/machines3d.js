// Cụm 3 máy cắt gọt 3D chuẩn cơ khí: Tiện (côn chuẩn tanφ, mảnh dao α/γ, ụ động), Phay (ê-tô & tay quay 3 phương), Khoan (2 me xoắn thật).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongX, alongY, ringOf} from '../kit/shapes.js';

const cylX = (r, l, f = 0.002, seg = 28) => alongX(roundCyl(r, -l / 2, l / 2, f, f, seg));
const cylY = (r, h, f = 0.002, seg = 28) => alongY(roundCyl(r, -h / 2, h / 2, f, f, seg));
const setDrag = (o, role = 'prog') => { o.traverse((x) => { x.userData.dragRole = role; }); return o; };
const tag = (o, p) => { o.traverse((x) => { if (!x.userData.part) x.userData.part = p; if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return o; };

// Tạo hình học mũi khoan ruột gà 2 rãnh xoắn ốc PHẢI thật (chuẩn Hình 8.5 SGK tr.42)
export function makeTwistDrillGeo(r, len, turns = 2.2) {
  const geo = new THREE.BoxGeometry(r * 1.92, len, r * 0.52, 2, 32, 2), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = -((y + len / 2) / len) * Math.PI * 2 * turns;
    pos.setXYZ(i, x * Math.cos(a) - z * Math.sin(a), y, x * Math.sin(a) + z * Math.cos(a));
  }
  geo.computeVertexNormals();
  return geo;
}

function makeWedgeTipGeo() {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(0.018, -0.0046); s.lineTo(0.018, -0.012); s.lineTo(0.002, -0.012); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.012, bevelEnabled: false});
  g.rotateY(-Math.PI / 2); g.translate(0.006, 0, 0);
  return g;
}

function makeTurningGeo(R0, R1, p, sd, sng) {
  const L0 = 0.01, L1 = 0.165, pts = [new THREE.Vector2(0, L0), new THREE.Vector2(R0, L0)];
  if (sng > 0.03 && sd <= 0.03) {
    const xFace = L1 - 0.006, rCut = Math.max(0.003, R0 * (1 - p * 0.90));
    if (p > 0.02) pts.push(new THREE.Vector2(R0, xFace), new THREE.Vector2(rCut, xFace), new THREE.Vector2(rCut, L1), new THREE.Vector2(0, L1));
    else pts.push(new THREE.Vector2(R0, L1), new THREE.Vector2(0, L1));
  } else if (sd > 0.03 && sng > 0.03) {
    const slope = Math.min(0.20, (sng / Math.max(0.05, sd)) * 0.11), rEnd = Math.max(0.011, R0 - 0.11 * slope);
    const xT = L1 - p * 0.11, rT = rEnd + p * 0.11 * slope;
    if (p > 0.02) pts.push(new THREE.Vector2(R0, xT), new THREE.Vector2(rT, xT), new THREE.Vector2(rEnd, L1), new THREE.Vector2(0, L1));
    else pts.push(new THREE.Vector2(R0, L1), new THREE.Vector2(0, L1));
  } else if (sd > 0.03) {
    const xCut = L1 - p * 0.11;
    if (p > 0.02) pts.push(new THREE.Vector2(R0, xCut), new THREE.Vector2(R1, xCut), new THREE.Vector2(R1, L1), new THREE.Vector2(0, L1));
    else pts.push(new THREE.Vector2(R0, L1), new THREE.Vector2(0, L1));
  } else pts.push(new THREE.Vector2(R0, L1), new THREE.Vector2(0, L1));
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.rotateZ(-Math.PI / 2);
  return geo;
}

export function buildTurningRig() {
  const g = new THREE.Group(), c45 = MAT.steel(), tipMat = new THREE.MeshStandardMaterial({color: '#eab308', metalness: 0.7, roughness: 0.25});
  const hot = new THREE.MeshStandardMaterial({color: '#ff6b1a', emissive: '#e8490f', emissiveIntensity: 1.5});
  const bed = new THREE.Mesh(rbox(0.46, 0.056, 0.14, 0.005), MAT.anod('#3f4a59')); bed.position.set(0, 0.054, -0.01);
  const hs = new THREE.Mesh(rbox(0.11, 0.14, 0.15, 0.005), MAT.dark()); hs.position.set(-0.175, 0.148, -0.01);
  const tsGrp = new THREE.Group(); tsGrp.position.set(0.126, 0.128, -0.01);
  const tsBody = new THREE.Mesh(rbox(0.072, 0.098, 0.105, 0.005), MAT.dark());
  const quill = new THREE.Mesh(cylX(0.012, 0.044, 0.001), MAT.steel()); quill.position.set(-0.040, 0.030, 0);
  const centerCone = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.022, 20), MAT.steel());
  centerCone.rotation.z = Math.PI / 2; centerCone.position.set(-0.058, 0.030, 0);
  tsGrp.add(tsBody, quill, centerCone);
  const chuck = new THREE.Group(); chuck.position.set(-0.105, 0.158, -0.01);
  const body = new THREE.Mesh(cylX(0.052, 0.030, 0.003), MAT.steel()); body.position.x = -0.005;
  const jaws = new THREE.Mesh(alongX(ringOf(3, () => { const b = rbox(0.016, 0.018, 0.020, 0.002); b.translate(0, 0.041, 0.014); return b; })), MAT.dark());
  const wpMesh = new THREE.Mesh(makeTurningGeo(0.034, 0.025, 0, 0.8, 0), c45);
  chuck.add(body, jaws, wpMesh);
  const car = new THREE.Group();
  const post = new THREE.Mesh(rbox(0.044, 0.042, 0.044, 0.004), MAT.dark()); post.position.set(0, -0.022, 0.064);
  const shank = new THREE.Mesh(rbox(0.013, 0.013, 0.052, 0.0015), MAT.steel()); shank.position.set(0, -0.006, 0.038);
  const tip = new THREE.Mesh(makeWedgeTipGeo(), tipMat);
  const sparkGeo = new THREE.TorusGeometry(0.0065, 0.0018, 7, 14, Math.PI * 1.4); sparkGeo.rotateY(Math.PI / 4);
  const spark = new THREE.Mesh(sparkGeo, hot);
  car.add(post, shank, tip, spark); setDrag(car);
  g.add(tag(bed, 'be_may'), tag(hs, 'hop_toc_do'), tag(tsGrp, 'u_dong'), tag(chuck, 'mam_cap'), tag(car, 'ban_ga_dao'));
  let lastKey = '';
  return {group: g, update(S, T) {
    const spin = T * (S.rpm / 60) * 0.48, p = S.prog, R0 = 0.034, R1 = Math.max(0.013, R0 - (0.003 + S.depth * 0.0026));
    chuck.rotation.x = spin;
    const faceMode = S.sng > 0.03 && S.sd <= 0.03, taperMode = S.sd > 0.03 && S.sng > 0.03;
    tsGrp.position.x = faceMode ? 0.155 : 0.126;
    const k = `${p.toFixed(3)}|${S.depth.toFixed(2)}|${S.sd.toFixed(2)}|${S.sng.toFixed(2)}`;
    if (k !== lastKey) { lastKey = k; wpMesh.geometry.dispose(); wpMesh.geometry = makeTurningGeo(R0, R1, p, S.sd, S.sng); }
    const slope = Math.min(0.20, (S.sng / Math.max(0.05, S.sd)) * 0.11), rEnd = Math.max(0.011, R0 - 0.11 * slope);
    const xTip = faceMode ? 0.159 : (S.sd > 0.03 ? 0.165 - p * 0.11 : 0.165);
    const zTip = faceMode ? Math.max(0.003, R0 * (1 - p * 0.90)) : taperMode ? rEnd + p * 0.11 * slope : (S.sd > 0.03 ? R1 : R0 + 0.014);
    car.position.set(-0.105 + xTip, 0.158, -0.01 + zTip);
    spark.visible = p > 0.02 && p < 0.98 && (S.sd > 0.03 || S.sng > 0.03); spark.rotation.z = T * 14;
  }};
}

function makeMillingBlock(p, depth) {
  const L = 0.08, H0 = 0.048, cutH = Math.min(0.022, 0.003 + depth * 0.0032), H1 = H0 - cutH;
  const xCut = Math.max(-L + 0.003, Math.min(L - 0.003, -L + p * (L * 2)));
  const s = new THREE.Shape(); s.moveTo(-L, 0); s.lineTo(L, 0); s.lineTo(L, H0);
  if (p > 0.02) { s.lineTo(xCut, H0); s.quadraticCurveTo(xCut, H1, xCut - 0.008, H1); s.lineTo(-L, H1); }
  else s.lineTo(-L, H0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {depth: 0.072, bevelEnabled: false});
  geo.translate(0, 0, -0.036);
  return {geo, cutTop: H1};
}

export function buildMillingRig() {
  const g = new THREE.Group(), c45 = MAT.steel(), tipMat = new THREE.MeshStandardMaterial({color: '#eab308', metalness: 0.7, roughness: 0.25});
  const col = new THREE.Mesh(rbox(0.11, 0.30, 0.12, 0.005), MAT.anod('#424d5c')); col.position.set(0, 0.176, -0.10);
  const knee = new THREE.Mesh(rbox(0.15, 0.052, 0.16, 0.004), MAT.anod('#384250')); knee.position.set(0, 0.052, -0.01);
  const head = new THREE.Mesh(rbox(0.10, 0.095, 0.15, 0.005), MAT.dark()); head.position.set(0, 0.295, -0.02);
  const cutter = new THREE.Group(); cutter.position.set(0, 0.195, 0.02);
  const arbor = new THREE.Mesh(cylY(0.015, 0.085, 0.002), MAT.steel()); arbor.position.y = 0.02;
  const body = new THREE.Mesh(cylY(0.032, 0.026, 0.002), MAT.dark()); body.position.y = -0.016;
  const teeth = new THREE.Mesh(alongY(ringOf(8, () => { const b = rbox(0.008, 0.012, 0.014, 0.001); b.translate(0, 0.029, 0); return b; })), tipMat);
  const sparkMat = new THREE.MeshStandardMaterial({color: '#ff6b1a', emissive: '#e8490f', emissiveIntensity: 1.5});
  const mSparkGeo = new THREE.TorusGeometry(0.033, 0.0018, 6, 18, Math.PI * 1.35); mSparkGeo.rotateX(Math.PI / 2);
  const millSpark = new THREE.Mesh(mSparkGeo, sparkMat); millSpark.position.y = -0.026; millSpark.visible = false;
  teeth.position.y = -0.025; cutter.add(arbor, body, teeth, millSpark);
  const tbl = new THREE.Group(); tbl.position.set(0, 0.085, 0.02);
  const top = new THREE.Mesh(rbox(0.32, 0.022, 0.14, 0.004), MAT.steel());
  const viseBase = new THREE.Mesh(rbox(0.185, 0.008, 0.108, 0.002), MAT.dark()); viseBase.position.y = 0.014;
  const jaw1 = new THREE.Mesh(rbox(0.18, 0.022, 0.014, 0.002), MAT.dark()); jaw1.position.set(0, 0.026, -0.044);
  const jaw2 = new THREE.Mesh(rbox(0.18, 0.022, 0.014, 0.002), MAT.dark()); jaw2.position.set(0, 0.026, 0.044);
  const hwX = new THREE.Mesh(cylX(0.018, 0.008, 0.002), MAT.steel()); hwX.position.set(0.168, 0, 0);
  const hwZ = new THREE.Mesh(cylY(0.018, 0.008, 0.002), MAT.steel()); hwZ.rotation.x = Math.PI / 2; hwZ.position.set(0, -0.012, 0.078);
  const blk = new THREE.Mesh(makeMillingBlock(0, 2.0).geo, c45); blk.position.y = 0.018;
  tbl.add(top, viseBase, jaw1, jaw2, hwX, hwZ, blk); setDrag(tbl);
  g.add(tag(col, 'be_may'), tag(knee, 'ban_may_phay'), head, tag(cutter, 'dao_phay'), tag(tbl, 'ban_may_phay'));
  let lastKey = '';
  return {group: g, update(S, T) {
    cutter.rotation.y = -T * (S.rpm / 60) * 0.7;
    const p = S.prog, k = `${p.toFixed(3)}|${S.depth.toFixed(2)}`;
    let cutTop = 0.048 - Math.min(0.022, 0.003 + S.depth * 0.0032);
    if (k !== lastKey) { lastKey = k; const m = makeMillingBlock(p, S.depth); blk.geometry.dispose(); blk.geometry = m.geo; cutTop = m.cutTop; }
    tbl.position.x = 0.08 - p * 0.16;
    cutter.position.y = 0.085 + 0.018 + cutTop + 0.031;
    millSpark.visible = p > 0.02 && p < 0.98 && S.depth > 0.2;
  }};
}

/** Bánh răng tay quay khoan: bán kính vòng chia và cao độ trục theo Z. Mũi khoan xuống 72 mm thì tay quay lăn đúng 72 mm trên thanh răng. */
export const R_KHOAN = 0.0156, Z_KHOAN = 0.01 - 0.0125 - 0.0035 - R_KHOAN;
export function buildDrillingRig() {
  const g = new THREE.Group(), c45 = MAT.steel(), tipMat = new THREE.MeshStandardMaterial({color: '#eab308', metalness: 0.65, roughness: 0.28});
  const base = new THREE.Mesh(rbox(0.24, 0.022, 0.22, 0.004), MAT.anod('#3f4a59')); base.position.set(0, 0.037, -0.02);
  const col = new THREE.Mesh(cylY(0.022, 0.34, 0.003), MAT.steel()); col.position.set(0, 0.205, -0.10);
  const head = new THREE.Mesh(rbox(0.10, 0.09, 0.17, 0.005), MAT.dark()); head.position.set(0, 0.325, -0.04);
  const tbl = new THREE.Mesh(rbox(0.22, 0.024, 0.16, 0.004), MAT.anod('#485363')); tbl.position.set(0, 0.095, 0.01);
  const tblArm = new THREE.Mesh(rbox(0.056, 0.026, 0.10, 0.003), MAT.dark()); tblArm.position.set(0, 0.092, -0.055);
  const vj1 = new THREE.Mesh(rbox(0.15, 0.032, 0.014, 0.002), MAT.dark()); vj1.position.set(0, 0.123, -0.050);
  const vj2 = new THREE.Mesh(rbox(0.15, 0.032, 0.014, 0.002), MAT.dark()); vj2.position.set(0, 0.123, 0.070);
  const work = new THREE.Mesh(rbox(0.13, 0.044, 0.092, 0.003), c45); work.position.set(0, 0.129, 0.01);
  const hole = new THREE.Mesh(cylY(0.014, 0.044, 0.0005), MAT.dark()); hole.position.set(0, 0.151, 0.01);
  const wheel = new THREE.Group(); wheel.position.set(0.058, 0.315, Z_KHOAN);
  const hub = new THREE.Mesh(cylX(0.010, 0.024, 0.002), MAT.steel()); hub.position.x = -0.006; wheel.add(hub);
  for (let i = 0; i < 3; i++) {
    const spoke = new THREE.Mesh(cylY(0.003, 0.055, 0.001), MAT.steel()); spoke.rotation.x = (i * Math.PI * 2) / 3;
    spoke.position.set(0, Math.cos(spoke.rotation.x) * 0.025, Math.sin(spoke.rotation.x) * 0.025); wheel.add(spoke);
  }
  const spindle = new THREE.Group(); spindle.position.set(0, 0.245, 0.01);
  const chuck = new THREE.Mesh(cylY(0.018, 0.030, 0.002), MAT.dark()); chuck.position.y = 0.026;
  const shank = new THREE.Mesh(cylY(0.006, 0.088, 0.001), MAT.steel()); shank.position.y = -0.024;
  const flutes = new THREE.Mesh(makeTwistDrillGeo(0.013, 0.076, 2.2), tipMat); flutes.position.y = -0.030;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.0128, 0.011, 20), tipMat); tip.rotation.x = Math.PI; tip.position.y = -0.0735;
  const chipMat = new THREE.MeshStandardMaterial({color: '#fbbf24', emissive: '#d97706', emissiveIntensity: 0.9});
  const chipGeo = new THREE.TorusGeometry(0.0155, 0.0016, 6, 16, Math.PI * 1.5); chipGeo.rotateX(Math.PI / 2);
  const drillChip = new THREE.Mesh(chipGeo, chipMat); drillChip.position.set(0, 0.1525, 0.01); drillChip.visible = false;
  spindle.add(chuck, shank, flutes, tip); setDrag(spindle);
  g.add(tag(base, 'be_may'), col, head, tag(wheel, 'tay_quay'), tblArm, tbl, vj1, vj2, tag(work, 'phoi_khoan'), hole, tag(spindle, 'mui_khoan'), drillChip);
  return {group: g, update(S, T) {
    const spin = T * (S.rpm / 60) * 0.65, p = S.prog;
    spindle.rotation.y = -spin * 1.4; spindle.position.y = 0.256 - p * 0.072; wheel.rotation.x = (p * 0.072) / R_KHOAN;
    const tipY = spindle.position.y - 0.079, pen = Math.max(0, Math.min(0.044, 0.151 - tipY));
    hole.visible = pen > 0.001;
    drillChip.visible = pen > 0.002 && p < 0.98; drillChip.rotation.y = -spin * 1.4;
    if (hole.visible) { hole.scale.y = Math.max(0.03, pen / 0.044); hole.position.y = 0.151 - pen / 2 + 0.0005; }
  }};
}
