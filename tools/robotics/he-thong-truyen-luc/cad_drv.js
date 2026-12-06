// Thư viện Chi tiết CAD Cơ khí Động lực Chặng 5: Lốp gai + Phanh đĩa, Động cơ cắt dọc, Vỏ kính xe, Khớp Các-đăng 2 nạng, Bánh răng Côn chuẩn.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, ringOf, merge} from '../kit/shapes.js';
import {makeGear, makeCutHousing, markKeepXray, tagCut} from '../kit/cad_cut.js';

export const Y0 = 0.026;
const V2 = THREE.Vector2, V3 = THREE.Vector3;

export function latY(pts, seg = 32, phi0 = 0, phiLen = Math.PI * 2, mat = MAT.alu()) {
  const m = phiLen < Math.PI * 1.99 ? mat.clone() : mat;
  if (phiLen < Math.PI * 1.99) m.side = THREE.DoubleSide;
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new V2(Math.max(r, 0), y)), seg, phi0, phiLen);
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

export function makeGearX(R, thick, teeth, mat = MAT.steel(), boreR = R * 0.26) {
  const m = makeGear(R, thick, teeth, mat, boreR);
  m.geometry.rotateY(Math.PI / 2);
  m.userData.keepXray = true;
  return m;
}

export function makeBevelGear(rOut, rTop, thick, teeth, mat = MAT.steel(), axis = 'y', boreR = rOut * 0.25) {
  const rMid = (rOut + rTop) * 0.5, ribW = Math.max(0.003, rOut - rTop);
  const cone = new THREE.CylinderGeometry(Math.max(rTop, boreR + 0.001), rOut, thick, 24);
  const hub = new THREE.CylinderGeometry(boreR * 1.5, boreR * 1.5, thick * 1.25, 16);
  const toothG = ringOf(teeth, () => {
    const b = rbox(Math.min(0.0046, (Math.PI * 2 * rMid) / (teeth * 2.15)), thick * 0.94, ribW * 0.78 + 0.0035, 0.0005);
    b.rotateX(Math.atan2(rOut - rTop, thick));
    b.translate(0, 0, rMid * 0.86);
    return b;
  });
  const merged = merge([cone, hub, toothG]);
  if (axis === 'x') merged.rotateZ(-Math.PI / 2);
  else if (axis === 'z') merged.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(merged, mat);
  m.castShadow = true; m.receiveShadow = true; m.userData.keepXray = true;
  return m;
}

/** Bánh xe lốp có khối gai, mâm 5 chấu, đĩa phanh thông gió & má phanh (xoay theo trục x hoặc z). */
export function makeWheelAssy(rTire = 0.056, width = 0.026, axis = 'z', brakeSide = 0) {
  const grp = new THREE.Group();
  const rRim = rTire * 0.58, inner = new THREE.Group();
  const tire = latY([[rRim, -width / 2], [rTire * 0.96, -width * 0.46], [rTire * 0.96, width * 0.46], [rRim, width / 2], [rRim, -width / 2]], 28, 0, Math.PI * 2, MAT.tire());
  const treadG = ringOf(16, () => {
    const b = rbox(0.007, width * 0.88, 0.0045, 0.0008);
    b.translate(0, 0, rTire * 0.96);
    return b;
  });
  const tread = new THREE.Mesh(treadG, MAT.tire());
  const rim = makeGear(rRim, width * 0.62, 5, MAT.alu(), rRim * 0.28);
  rim.geometry.rotateX(Math.PI / 2);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(rRim * 0.36, rRim * 0.36, width * 0.74, 16), MAT.dark());
  const stripe = new THREE.Mesh(rbox(0.0055, width * 0.14, (rTire - rRim * 0.32) * 0.9, 0.001), MAT.accent());
  stripe.position.set(0, width * 0.48, (rRim + rTire) * 0.43);
  const stripeOpp = stripe.clone(); stripeOpp.position.y = -width * 0.48;
  inner.add(tire, tread, rim, cap, stripe, stripeOpp);
  if (brakeSide !== 0) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(rRim * 0.86, rRim * 0.86, 0.004, 22), MAT.steel());
    disc.position.y = brakeSide * (width * 0.52);
    inner.add(disc);
  }
  if (axis === 'z') inner.rotation.x = Math.PI / 2;
  else if (axis === 'x') inner.rotation.z = Math.PI / 2;
  markKeepXray(inner); grp.add(inner);
  return grp;
}

/** Động cơ 4 xi-lanh (hoặc N xi-lanh) cắt dọc mặt trước, có nắp máy, trục khuỷu, thanh truyền & piston chạy thật. */
export function makeEngineCut(nCyl = 4, sc = 1) {
  const grp = new THREE.Group();
  const len = (nCyl * 0.032 + 0.030) * sc, bh = 0.068 * sc, bd = 0.060 * sc;
  const blk = makeCutHousing(len, bh, bd, 0.005 * sc, MAT.anod('#475569'), {top: false});
  const head = new THREE.Mesh(rbox(len * 1.03, 0.017 * sc, bd * 1.03, 0.003 * sc), MAT.alu());
  head.position.set(0, bh * 0.5 + 0.008 * sc, 0);
  const camCov = new THREE.Mesh(rbox(len * 0.94, 0.014 * sc, bd * 0.74, 0.004 * sc), MAT.anod('#334155'));
  camCov.position.set(0, bh * 0.5 + 0.022 * sc, 0);
  const sump = new THREE.Mesh(rbox(len * 0.94, 0.016 * sc, bd * 0.90, 0.004 * sc), MAT.dark());
  sump.position.set(0, -bh * 0.5 - 0.006 * sc, 0);
  const crank = new THREE.Mesh(new THREE.CylinderGeometry(0.005 * sc, 0.005 * sc, len + 0.025 * sc, 12), MAT.steel());
  crank.rotation.z = Math.PI / 2; crank.position.set(0.008 * sc, -bh * 0.24, 0.003 * sc);
  const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.015 * sc, 0.015 * sc, 0.007 * sc, 16), MAT.dark());
  pulley.rotation.z = Math.PI / 2; pulley.position.set(-len * 0.5 - 0.008 * sc, -bh * 0.24, 0.003 * sc);
  const fan = makeGearX(0.020 * sc, 0.004 * sc, 6, MAT.anod('#64748b'), 0.005 * sc);
  fan.position.set(-len * 0.5 - 0.012 * sc, 0.004 * sc, 0.003 * sc);
  grp.add(blk, head, camCov, sump, crank, pulley, fan);
  const cyls = [];
  for (let i = 0; i < nCyl; i++) {
    const cx = (-(nCyl - 1) * 0.5 + i) * 0.030 * sc;
    const liner = latY([[0.0105 * sc, 0], [0.0125 * sc, 0], [0.0125 * sc, 0.036 * sc], [0.0105 * sc, 0.036 * sc]], 18, Math.PI * 0.28, Math.PI * 1.44, MAT.steel());
    liner.position.set(cx, -0.004 * sc, 0.003 * sc);
    const pist = new THREE.Mesh(new THREE.CylinderGeometry(0.0095 * sc, 0.0095 * sc, 0.014 * sc, 14), MAT.alu());
    pist.position.set(cx, 0.012 * sc, 0.003 * sc);
    const rod = new THREE.Mesh(rbox(0.0045 * sc, 0.024 * sc, 0.0045 * sc, 0.001 * sc), MAT.gold());
    rod.position.set(cx, -0.002 * sc, 0.003 * sc);
    grp.add(liner, pist, rod); cyls.push({pist, rod, ph: (i === 1 || i === 2) ? Math.PI : 0});
  }
  markKeepXray(head); markKeepXray(crank);
  tagCut(grp, 'flywheel_1', null, true);
  const spin = (w) => {
    crank.rotation.x = w; pulley.rotation.x = w; fan.rotation.x = w * 1.3;
    cyls.forEach((c) => {
      const s = Math.sin(w * 2 + c.ph);
      c.pist.position.y = (0.014 + s * 0.011) * sc;
      c.rod.position.y = (-0.002 + s * 0.006) * sc;
      c.rod.rotation.x = Math.cos(w * 2 + c.ph) * 0.24;
    });
  };
  return {group: grp, spin};
}

/** Nạng chữ U đơn (1 nửa khớp các-đăng) & Chữ thập 4 ngõng đồng thau. */
export function makeUJointFork(sz = 0.018, rotX = 0, mat = MAT.anod('#475569')) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(sz * 0.50, sz * 0.55, sz * 0.35, 14), mat);
  base.rotation.z = Math.PI / 2; base.position.x = -sz * 0.42;
  const arm1 = new THREE.Mesh(rbox(sz * 0.72, sz * 0.22, sz * 0.36, 0.001), mat); arm1.position.set(0, sz * 0.48, 0);
  const arm2 = arm1.clone(); arm2.position.y = -sz * 0.48;
  g.add(base, arm1, arm2); g.rotation.x = rotX; markKeepXray(g); return g;
}

export function makeSpiderCross(sz = 0.018) {
  const g = new THREE.Group(), cMat = MAT.gold(), capM = MAT.steel();
  const cY = new THREE.Mesh(new THREE.CylinderGeometry(sz * 0.18, sz * 0.18, sz * 1.08, 12), cMat);
  const cZ = new THREE.Mesh(new THREE.CylinderGeometry(sz * 0.18, sz * 0.18, sz * 1.08, 12), cMat); cZ.rotation.x = Math.PI / 2;
  const ctr = new THREE.Mesh(new THREE.SphereGeometry(sz * 0.25, 12, 10), cMat);
  g.add(cY, cZ, ctr);
  for (const [x, y, z, rx] of [[0, sz * 0.54, 0, 0], [0, -sz * 0.54, 0, 0], [0, 0, sz * 0.54, Math.PI / 2], [0, 0, -sz * 0.54, Math.PI / 2]]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(sz * 0.22, sz * 0.22, sz * 0.14, 12), capM);
    cap.position.set(x, y, z); cap.rotation.x = rx; g.add(cap);
  }
  markKeepXray(g); return g;
}

/** Khung dáng Ô tô bán trong suốt (silhouette thanh mảnh) để nhận diện ngay mũi/cabin/đuôi xe mà không che hệ truyền lực. */
export function makeCarSilhouette(flip = false) {
  const s = new THREE.Shape();
  s.moveTo(-0.34, 0.0); s.lineTo(0.34, 0.0); s.lineTo(0.34, 0.070);
  s.lineTo(0.20, 0.088); s.lineTo(0.11, 0.165); s.lineTo(-0.11, 0.165);
  s.lineTo(-0.19, 0.095); s.lineTo(-0.34, 0.072); s.closePath();
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: 0.21, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2}),
    new THREE.MeshPhysicalMaterial({color: '#94a3b8', transparent: true, opacity: 0.13, roughness: 0.25, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide}));
  body.geometry.translate(0, 0, -0.105);
  if (flip) body.rotation.y = Math.PI;
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry, 26), new THREE.LineBasicMaterial({color: '#64748b', transparent: true, opacity: 0.42}));
  if (flip) edge.rotation.y = Math.PI;
  const g = new THREE.Group(); g.add(body, edge); return g;
}

export function makePipe(pts, r = 0.006, mat = MAT.satin('#64748b'), seg = 28) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new V3(p[0], p[1], p[2]))));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 10, false), mat);
  mesh.castShadow = true; mesh.receiveShadow = true; return {mesh, curve};
}

export function makeFlowStream(curve, count = 12, r = 0.0042, color = '#f97316') {
  const geo = new THREE.ConeGeometry(r, r * 2.6, 8); geo.rotateX(Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({color, transparent: true, opacity: 0.94});
  const inst = new THREE.InstancedMesh(geo, mat, count);
  inst.castShadow = false; inst.frustumCulled = false; inst.userData.keepXray = true;
  const dummy = new THREE.Object3D(), tgt = new V3(), up = new V3(0, 1, 0);
  const zeroAll = () => {
    dummy.position.set(0, 0.16, 0); dummy.scale.set(0, 0, 0); dummy.updateMatrix();
    for (let i = 0; i < count; i++) inst.setMatrixAt(i, dummy.matrix);
    inst.instanceMatrix.needsUpdate = true;
  };
  zeroAll();
  const update = (phase, active = true, colHex = null, scale = 1) => {
    inst.visible = !!active;
    if (!active) { zeroAll(); return; }
    if (colHex) mat.color.set(colHex);
    for (let i = 0; i < count; i++) {
      const u = ((phase + i / count) % 1 + 1) % 1, p = curve.getPointAt(u), t = curve.getTangentAt(u);
      p.y = Math.max(Y0 + 0.010, p.y); dummy.position.copy(p); tgt.copy(p).add(t);
      dummy.up.copy(up); dummy.lookAt(tgt); dummy.scale.setScalar(scale); dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  };
  return {mesh: inst, update};
}