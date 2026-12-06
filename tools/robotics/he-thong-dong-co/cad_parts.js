// Thư viện Chi tiết Máy Cắt bổ CAD Công nghiệp (Mặt cắt đỏ kỹ thuật, Mặt bích bu-lông, Lathe, Xupap, Dòng chảy đường cong).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, slab, hole, merge} from '../kit/shapes.js';

export const Y0 = 0.026;
const V2 = THREE.Vector2, V3 = THREE.Vector3;

export function tagPart(obj, part, dragRole = null) {
  obj.traverse((x) => { if (x.isMesh) { if (part) x.userData.part = part; if (dragRole) x.userData.dragRole = dragRole; } });
  return obj;
}

export function latY(pts, seg = 40, phi0 = 0, phiLen = Math.PI * 2, mat = MAT.alu()) {
  const m = phiLen < Math.PI * 1.99 ? mat.clone() : mat;
  if (phiLen < Math.PI * 1.99) m.side = THREE.DoubleSide;
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new V2(Math.max(r, 0), y)), seg, phi0, phiLen);
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

export function makeCutHousing(w, h, d, wall = 0.006, mat = MAT.anod('#64748b'), showTop = true) {
  const g = new THREE.Group(), cMat = MAT.plastic('#b91c1c');
  const addP = (px, py, pz, sw, sh, sd, mt) => {
    const m = new THREE.Mesh(rbox(sw, sh, sd, Math.min(0.002, wall * 0.4)), mt);
    m.position.set(px, py, pz); m.castShadow = true; m.receiveShadow = true; g.add(m);
  };
  addP(0, 0, -d / 2 + wall / 2, w, h, wall, mat);
  addP(-w / 2 + wall / 2, 0, 0, wall, h, d, mat); addP(-w / 2 + wall / 2, 0, d / 2, wall * 1.05, h, 0.002, cMat);
  addP(w / 2 - wall / 2, 0, 0, wall, h, d, mat); addP(w / 2 - wall / 2, 0, d / 2, wall * 1.05, h, 0.002, cMat);
  addP(0, -h / 2 + wall / 2, 0, w, wall, d, mat); addP(0, -h / 2 + wall / 2, d / 2, w, wall * 1.05, 0.002, cMat);
  if (showTop) { addP(0, h / 2 - wall / 2, 0, w, wall, d, mat); addP(0, h / 2 - wall / 2, d / 2, w, wall * 1.05, 0.002, cMat); }
  return g;
}

export function makeFlange(r = 0.015, thick = 0.005, bolts = 4, mat = MAT.steel()) {
  const parts = [new THREE.CylinderGeometry(r, r, thick, 20)];
  for (let i = 0; i < bolts; i++) {
    const a = (i / bolts) * Math.PI * 2, b = new THREE.CylinderGeometry(r * 0.16, r * 0.16, thick * 1.5, 6);
    b.translate(Math.cos(a) * r * 0.72, 0, Math.sin(a) * r * 0.72);
    parts.push(b);
  }
  const m = new THREE.Mesh(merge(parts), mat); m.castShadow = true; return m;
}

export function makeGear(R, thick, teeth, mat = MAT.steel(), boreR = R * 0.28) {
  const s = new THREE.Shape(), n = teeth * 4, rOut = R + Math.min(0.0055, R * 0.16), rIn = R - Math.min(0.0022, R * 0.07);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, k = i % 4, rr = k === 1 || k === 2 ? rOut : rIn;
    const da = k === 1 ? 0.08 : k === 2 ? -0.08 : 0, ang = a + da * ((Math.PI * 2) / n);
    i ? s.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr) : s.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
  }
  s.closePath();
  if (boreR > 0.001) s.holes.push(hole(0, 0, boreR, 18));
  const m = new THREE.Mesh(slab(s, thick, Math.min(0.0008, thick * 0.22), 4), mat);
  m.castShadow = true; m.receiveShadow = true; return m;
}

export function makeHelix(R, wireR, turns, height, mat = MAT.steel()) {
  const pts = [], steps = Math.max(48, turns * 18);
  for (let i = 0; i <= steps; i++) { const u = i / steps, a = u * turns * Math.PI * 2; pts.push(new V3(Math.cos(a) * R, u * height, Math.sin(a) * R)); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps, wireR, 8, false), mat);
  m.castShadow = true; return m;
}

export function makePiston({r = 0.032, h = 0.042, bowl = false, skirtExtra = 0, mat = MAT.anod('#d4d8dd')} = {}) {
  const g = new THREE.Group(), yBot = -0.012 - skirtExtra, yTop = h - 0.012;
  const prof = bowl
    ? [[0.001, yBot], [r - 0.003, yBot], [r - 0.003, yTop - 0.014], [r - 0.0005, yTop - 0.012], [r - 0.0005, yTop - 0.0015], [r - 0.002, yTop], [r * 0.56, yTop], [r * 0.50, yTop - 0.011], [r * 0.16, yTop - 0.011], [0.001, yTop - 0.005]]
    : [[0.001, yBot], [r - 0.003, yBot], [r - 0.003, yTop - 0.015], [r - 0.0005, yTop - 0.013], [r - 0.0005, yTop - 0.0015], [r - 0.002, yTop], [0, yTop]];
  g.add(latY(prof, 40, bowl ? Math.PI * 0.12 : 0, bowl ? Math.PI * 1.76 : Math.PI * 2, mat));
  for (let i = 0; i < 3; i++) {
    const rg = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0009, 6, 32), MAT.dark());
    rg.rotation.x = Math.PI / 2; rg.position.y = yTop - 0.005 - i * 0.0038; g.add(rg);
  }
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0052, r * 1.55, 16), MAT.steel()); pin.rotation.x = Math.PI / 2; g.add(pin);
  g.traverse((x) => { if (x.isMesh) x.userData.keepXray = true; }); return g;
}

export function makeConRod(L = 0.082, rb = 0.013, rs = 0.0085, thick = 0.009) {
  const s = new THREE.Shape(), wB = 0.0068, wS = 0.0046;
  s.absarc(0, 0, rb, Math.PI * 1.05, Math.PI * 1.95, false); s.lineTo(wS, L - rs * 0.4);
  s.absarc(0, L, rs, -Math.PI * 0.2, Math.PI * 1.2, false); s.lineTo(-wB, rb * 0.4); s.closePath();
  s.holes.push(hole(0, 0, rb * 0.56, 16), hole(0, L, rs * 0.58, 16));
  const m = new THREE.Mesh(slab(s, thick, Math.min(0.001, thick * 0.2), 16), MAT.steel());
  m.castShadow = true; m.userData.keepXray = true; return m;
}

export function makeCrankThrow(R = 0.022, zSpan = 0.024) {
  const g = new THREE.Group(), st = MAT.steel(), webM = MAT.anod('#64748b');
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0072, zSpan, 18), st); pin.rotation.x = Math.PI / 2; pin.position.set(0, R, 0); g.add(pin);
  const ws = new THREE.Shape(); ws.absarc(0, 0, R + 0.011, 0.25, Math.PI - 0.25, false); ws.lineTo(-0.013, -0.008);
  ws.absarc(0, 0, R + 0.014, Math.PI + 0.4, Math.PI * 2 - 0.4, false); ws.closePath();
  const wg = slab(ws, 0.007, 0.001, 16);
  for (const z of [-zSpan * 0.45, zSpan * 0.45]) { const w = new THREE.Mesh(wg, webM); w.position.z = z; w.castShadow = true; g.add(w); }
  const jnl = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, zSpan * 1.75, 18), st); jnl.rotation.x = Math.PI / 2; g.add(jnl);
  g.traverse((x) => { if (x.isMesh) x.userData.keepXray = true; }); return g;
}

export function poseSliderCrank(angRad, R, L, yc, z, crankGrp, rodMesh, pistonGrp) {
  crankGrp.rotation.z = -angRad;
  const cx = R * Math.sin(angRad), cy = yc + R * Math.cos(angRad), py = cy + Math.sqrt(Math.max(1e-6, L * L - cx * cx));
  pistonGrp.position.set(0, py, z); rodMesh.position.set(cx, cy, z); rodMesh.rotation.z = Math.atan2(cx, py - cy);
}

export function makePoppetValve(headR = 0.012, stemL = 0.052, col = '#2563eb') {
  const g = new THREE.Group();
  g.add(latY([[0, -0.002], [headR, -0.002], [headR, 0.0], [0.0032, 0.004], [0.0022, 0.008], [0.0022, stemL], [0, stemL]], 24, 0, Math.PI * 2, MAT.steel()));
  const band = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.85, headR * 0.98, 0.0024, 18), MAT.plastic(col)); band.position.y = 0.0015;
  const ret = new THREE.Mesh(new THREE.CylinderGeometry(0.0068, 0.0068, 0.003, 14), MAT.anod('#475569')); ret.position.y = stemL - 0.006;
  g.add(band, ret); g.traverse((x) => { if (x.isMesh) x.userData.keepXray = true; }); return g;
}

export function makeCheckValve({r = 0.014, len = 0.044, ballCol = '#ef4444', sprCol = '#eab308'} = {}) {
  const g = new THREE.Group(), half = len / 2;
  g.add(latY([[r, -half], [r + 0.0028, -half], [r + 0.0028, half], [r, half]], 24, Math.PI * 0.2, Math.PI * 1.55, MAT.anod('#64748b')));
  g.add(latY([[r * 0.42, -half], [r, -half], [r, -half + 0.006], [r * 0.46, -half + 0.006]], 20, 0, Math.PI * 2, MAT.gold()));
  const ballR = r * 0.62, ball = new THREE.Mesh(new THREE.SphereGeometry(ballR, 16, 12), MAT.glossy(ballCol)); ball.userData.keepXray = true;
  const sprLen = len - 0.012, spr = makeHelix(r * 0.48, 0.0014, 4, sprLen, MAT.glossy(sprCol)); spr.userData.keepXray = true;
  g.add(ball, spr);
  const setOpen = (k) => {
    const by = -half + 0.006 + ballR * 0.75 + Math.max(0, Math.min(1, k)) * (len * 0.32);
    ball.position.y = by; spr.position.y = by + ballR * 0.7; spr.scale.y = Math.max(0.006, half - 0.002 - (by + ballR * 0.7)) / sprLen;
  };
  setOpen(0); return {group: g, setOpen};
}

export function makePipe(pts, r = 0.008, mat = MAT.satin('#64748b'), seg = 40) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new V3(p[0], p[1], p[2]))));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 12, false), mat);
  mesh.castShadow = true; mesh.receiveShadow = true; return {mesh, curve};
}

export function makeFlowStream(curve, count = 16, r = 0.0042, color = '#38bdf8') {
  const geo = new THREE.ConeGeometry(r, r * 2.8, 8); geo.rotateX(Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({color, transparent: true, opacity: 0.94});
  const inst = new THREE.InstancedMesh(geo, mat, count);
  inst.castShadow = false; inst.frustumCulled = false; inst.userData.keepXray = true;
  const dummy = new THREE.Object3D(), tgt = new V3(), up = new V3(0, 1, 0);
  const zeroAll = () => { dummy.position.set(0, 0.16, 0); dummy.scale.set(0, 0, 0); dummy.updateMatrix(); for (let i = 0; i < count; i++) inst.setMatrixAt(i, dummy.matrix); inst.instanceMatrix.needsUpdate = true; };
  zeroAll();
  const update = (phase, active = true, colHex = null, scale = 1) => {
    inst.visible = !!active; if (!active) { zeroAll(); return; } if (colHex) mat.color.set(colHex);
    for (let i = 0; i < count; i++) {
      const u = ((phase + i / count) % 1 + 1) % 1, p = curve.getPointAt(u), t = curve.getTangentAt(u);
      p.y = Math.max(Y0 + 0.012, p.y); dummy.position.copy(p); tgt.copy(p).add(t);
      dummy.up.copy(up); dummy.lookAt(tgt); dummy.scale.setScalar(scale); dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  };
  return {mesh: inst, update};
}

export function makeBelt(x1, y1, r1, x2, y2, r2, z, rad = 0.003, mat = MAT.rubber()) {
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1e-4, ba = Math.atan2(dy, dx), phi = Math.acos(Math.max(-0.98, Math.min(0.98, (r1 - r2) / d)));
  const pts = [], arc = (cx, cy, r, a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push(new V3(cx + r * Math.cos(a), cy + r * Math.sin(a), z)); } };
  arc(x1, y1, r1, ba + phi, ba + Math.PI * 2 - phi, 14); arc(x2, y2, r2, ba - phi, ba + phi, 12);
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 48, rad, 8, true), mat);
  m.castShadow = true; m.userData.keepXray = true; return m;
}
