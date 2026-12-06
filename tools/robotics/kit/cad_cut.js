// Thư viện CAD Cắt dọc dùng chung (vỏ cắt viền đỏ kỹ thuật, xi-lanh cắt 250°, bánh răng, mặt bích, lò xo & X-ray giữ lõi).
import * as THREE from 'three';
import {MAT, xray} from './stage.js';
import {rbox, slab, hole, merge} from './shapes.js';

const V2 = THREE.Vector2, V3 = THREE.Vector3;

/** Gắn nhãn bộ phận (part), vai trò kéo (dragRole) và cờ giữ đặc khi X-quang (keepXray). */
export function tagCut(obj, part = '', dragRole = null, keepXray = false) {
  obj.traverse((x) => {
    if (!x.isMesh) return;
    x.castShadow = true; x.receiveShadow = true;
    if (part && !x.userData.part) x.userData.part = part;
    if (dragRole) x.userData.dragRole = dragRole;
    if (keepXray) x.userData.keepXray = true;
  });
  return obj;
}

/** Khóa toàn bộ mesh con không bị làm mờ khi bật chế độ Nhìn xuyên (X-ray). */
export function markKeepXray(obj) {
  obj.traverse((x) => { if (x.isMesh) x.userData.keepXray = true; });
  return obj;
}

/** Tạo hộp vỏ cắt dọc mở mặt trước (+Z) kèm viền mặt cắt đỏ kỹ thuật #b91c1c. */
export function makeCutHousing(w, h, d, wall = 0.005, mat = MAT.anod('#475569'), {top = true, bottom = true, left = true, right = true, back = true} = {}) {
  const g = new THREE.Group(), cMat = MAT.plastic('#b91c1c'), rad = Math.min(0.002, wall * 0.4);
  const addP = (px, py, pz, sw, sh, sd, mt, keep = false) => {
    const m = new THREE.Mesh(rbox(sw, sh, sd, rad), mt);
    m.position.set(px, py, pz); m.castShadow = true; m.receiveShadow = true;
    if (keep) m.userData.keepXray = true;
    g.add(m);
  };
  if (back) addP(0, 0, -d / 2 + wall / 2, w, h, wall, mat);
  if (left) { addP(-w / 2 + wall / 2, 0, 0, wall, h, d, mat); addP(-w / 2 + wall / 2, 0, d / 2, wall * 1.05, h, 0.0018, cMat, true); }
  if (right) { addP(w / 2 - wall / 2, 0, 0, wall, h, d, mat); addP(w / 2 - wall / 2, 0, d / 2, wall * 1.05, h, 0.0018, cMat, true); }
  if (bottom) { addP(0, -h / 2 + wall / 2, 0, w, wall, d, mat); addP(0, -h / 2 + wall / 2, d / 2, w, wall * 1.05, 0.0018, cMat, true); }
  if (top) { addP(0, h / 2 - wall / 2, 0, w, wall, d, mat); addP(0, h / 2 - wall / 2, d / 2, w, wall * 1.05, 0.0018, cMat, true); }
  return g;
}

/** Tạo ống xi-lanh / buồng trụ đứng cắt hở mặt trước (252°) kèm 2 gờ mặt cắt đỏ. */
export function makeCutCylChamber(rOut, rIn, h, mat = MAT.anod('#475569'), phiStart = Math.PI * 0.30, phiLen = Math.PI * 1.40) {
  const g = new THREE.Group(), cMat = MAT.plastic('#b91c1c');
  const prof = [[rIn, -h / 2], [rOut, -h / 2], [rOut, h / 2], [rIn, h / 2], [rIn, -h / 2]].map(([r, y]) => new V2(r, y));
  const lm = mat.clone(); lm.side = THREE.DoubleSide;
  const wall = new THREE.Mesh(new THREE.LatheGeometry(prof, 28, phiStart, phiLen), lm);
  wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
  const wThick = Math.max(0.002, rOut - rIn), rMid = (rIn + rOut) * 0.5;
  for (const ang of [phiStart, phiStart + phiLen]) {
    const cap = new THREE.Mesh(rbox(wThick, h, 0.002, 0.0004), cMat);
    cap.position.set(Math.sin(ang) * rMid, 0, Math.cos(ang) * rMid);
    cap.rotation.y = ang - Math.PI / 2; cap.userData.keepXray = true;
    g.add(cap);
  }
  return g;
}

/** Tạo bánh răng thân khai 2D đùn khối (slab) có lỗ trục, tự động giữ đặc khi X-quang. */
export function makeGear(R, thick, teeth, mat = MAT.steel(), boreR = R * 0.28) {
  const s = new THREE.Shape(), n = teeth * 4, rOut = R + Math.min(0.005, R * 0.16), rIn = R - Math.min(0.002, R * 0.07);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, k = i % 4, rr = k === 1 || k === 2 ? rOut : rIn;
    const da = k === 1 ? 0.08 : k === 2 ? -0.08 : 0, ang = a + da * ((Math.PI * 2) / n);
    i ? s.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr) : s.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
  }
  s.closePath();
  if (boreR > 0.001) s.holes.push(hole(0, 0, boreR, 16));
  const m = new THREE.Mesh(slab(s, thick, Math.min(0.0007, thick * 0.2), 4), mat);
  m.castShadow = true; m.receiveShadow = true; m.userData.keepXray = true;
  return m;
}

/** Tạo mặt bích tròn có vòng bu-lông lục giác bằng merge(). */
export function makeFlange(r = 0.015, thick = 0.005, bolts = 4, mat = MAT.steel()) {
  const parts = [new THREE.CylinderGeometry(r, r, thick, 20)];
  for (let i = 0; i < bolts; i++) {
    const a = (i / bolts) * Math.PI * 2, b = new THREE.CylinderGeometry(r * 0.16, r * 0.16, thick * 1.5, 6);
    b.translate(Math.cos(a) * r * 0.72, 0, Math.sin(a) * r * 0.72);
    parts.push(b);
  }
  const m = new THREE.Mesh(merge(parts), mat); m.castShadow = true; m.userData.keepXray = true;
  return m;
}

/** Tạo cuộn xoắn ốc / lò xo dẫn nhiệt hình ống mượt. */
export function makeHelix(R, wireR, turns, height, mat = MAT.steel()) {
  const pts = [], steps = Math.round(Math.max(40, turns * 18));
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, a = u * turns * Math.PI * 2;
    pts.push(new V3(Math.cos(a) * R, u * height, Math.sin(a) * R));
  }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps, wireR, 8, false), mat);
  m.castShadow = true; m.userData.keepXray = true;
  return m;
}

/** Gắn các dải mặt cắt đỏ #b91c1c lên vỏ khuôn/hộp cắt có sẵn. */
export function makeCutStrips(rects) {
  const g = new THREE.Group(), cMat = MAT.plastic('#b91c1c');
  for (const [px, py, pz, sw, sh, sd] of rects) {
    const m = new THREE.Mesh(rbox(sw, sh, sd, 0.0005), cMat);
    m.position.set(px, py, pz); m.userData.keepXray = true;
    g.add(m);
  }
  return g;
}

/** Bật/tắt chế độ Nhìn xuyên X-ray cho toàn bộ scene, tự động giữ lõi keepXray & vệt mặt cắt đỏ. */
export function applyXray(root, on, keepFn = null) {
  xray(root, on ? 0.72 : 0, (o) => !!o.userData.keepXray || (keepFn ? keepFn(o) : false));
}
