// Thư viện Chi tiết CAD Cơ khí Động lực (0% lỗi Euler: mọi trục/bích/nạng/bánh răng côn đều xoay sẵn trên Geometry).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, ringOf, merge} from '../kit/shapes.js';
import {makeGear, makeFlange, makeCutHousing, markKeepXray, tagCut} from '../kit/cad_cut.js';

export const Y0 = 0.026;
const V2 = THREE.Vector2, V3 = THREE.Vector3;

export function latY(pts, seg = 32, phi0 = 0, phiLen = Math.PI * 2, mat = MAT.alu()) {
  const m = phiLen < Math.PI * 1.99 ? mat.clone() : mat;
  if (phiLen < Math.PI * 1.99) m.side = THREE.DoubleSide;
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new V2(Math.max(r, 0), y)), seg, phi0, phiLen);
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
}

/** Trụ xoay sẵn dọc trục X hoặc Z trên Geometry -> xoay .rotation.x / .rotation.z 100% đồng tâm không lắc Euler. */
export function cylX(rTop, rBot, len, seg = 16, mat = MAT.steel()) {
  const g = new THREE.CylinderGeometry(rTop, rBot, len, seg); g.rotateZ(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; m.userData.keepXray = true; return m;
}
export function cylZ(rTop, rBot, len, seg = 16, mat = MAT.steel()) {
  const g = new THREE.CylinderGeometry(rTop, rBot, len, seg); g.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; m.userData.keepXray = true; return m;
}
export function flangeX(r = 0.024, thick = 0.008, bolts = 6, mat = MAT.steel()) {
  const m = makeFlange(r, thick, bolts, mat); m.geometry.rotateZ(-Math.PI / 2); return m;
}
export function flangeZ(r = 0.024, thick = 0.008, bolts = 6, mat = MAT.steel()) {
  const m = makeFlange(r, thick, bolts, mat); m.geometry.rotateX(Math.PI / 2); return m;
}

export function makeGearX(R, thick, teeth, mat = MAT.steel(), boreR = R * 0.26) {
  const m = makeGear(R, thick, teeth, mat, boreR); m.geometry.rotateY(Math.PI / 2);
  m.userData.keepXray = true; return m;
}

/** Bánh răng côn chuẩn TCVN/ISO: lưng trụ tròn phẳng dày (kiểu BR bán trục/hành tinh/quả dứa), lòng chén khoét sâu & cánh răng thuôn đồng đỉnh nón! */
export function makeBevelGear(rOut, rTop, thick, teeth, mat = MAT.steel(), dir = '+y', boreR = rOut * 0.24, flatBack = true) {
  const dr = Math.max(0.002, rOut - rTop), y0 = -thick * 0.14, y1 = thick * 0.54, yBack = -thick * (flatBack ? 0.52 : 0.72);
  const axSpan = y1 - y0, L = Math.hypot(dr, axSpan), nz = axSpan / L, ny = dr / L;
  const bR = Math.min(boreR, rTop * 0.80), rBack = flatBack ? rOut * 0.94 : rOut * 0.62, rCup = Math.max(bR + 0.002, rTop * 0.88);
  const body = new THREE.LatheGeometry([
    new V2(bR, yBack), new V2(rBack, yBack), new V2(rOut, y0), new V2(rTop, y1),
    new V2(rCup, y0 - thick * 0.04), new V2(bR, y0 - thick * 0.04), new V2(bR, yBack),
  ], 36).toNonIndexed();
  body.deleteAttribute('uv');
  const kTap = Math.max(0.50, rTop / rOut), hO = Math.min(0.0092, (Math.PI * 2 * rOut) / (teeth * 2.05)), hI = hO * kTap;
  const wOB = ((Math.PI * 2 * rOut) / teeth) * 0.30, wOT = wOB * 0.44, wIB = wOB * kTap, wIT = wOT * kTap, sk = 0.0014;
  const P = [
    [-wOB, y0 - ny * sk, rOut - nz * sk], [wOB, y0 - ny * sk, rOut - nz * sk], [wOT, y0 + ny * hO, rOut + nz * hO], [-wOT, y0 + ny * hO, rOut + nz * hO],
    [-wIB, y1 - ny * sk, rTop - nz * sk], [wIB, y1 - ny * sk, rTop - nz * sk], [wIT, y1 + ny * hI, rTop + nz * hI], [-wIT, y1 + ny * hI, rTop + nz * hI],
  ];
  const idx = [0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6, 3, 2, 6, 3, 6, 7, 0, 3, 7, 0, 7, 4, 1, 5, 6, 1, 6, 2, 0, 4, 5, 0, 5, 1];
  const pos = new Float32Array(idx.length * 3);
  idx.forEach((vi, k) => { pos[k * 3] = P[vi][0]; pos[k * 3 + 1] = P[vi][1]; pos[k * 3 + 2] = P[vi][2]; });
  const oneT = new THREE.BufferGeometry(); oneT.setAttribute('position', new THREE.BufferAttribute(pos, 3)); oneT.computeVertexNormals();
  const parts = [body];
  for (let i = 0; i < teeth; i++) { const tg = oneT.clone(); tg.rotateY((i / teeth) * Math.PI * 2); parts.push(tg); }
  const merged = merge(parts);
  if (dir === '-y') merged.rotateZ(Math.PI);
  else if (dir === '+x') merged.rotateZ(-Math.PI / 2);
  else if (dir === '-x') merged.rotateZ(Math.PI / 2);
  else if (dir === '+z') merged.rotateX(Math.PI / 2);
  else if (dir === '-z') merged.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(merged, mat);
  m.castShadow = true; m.receiveShadow = true; m.userData.keepXray = true; return m;
}

/** Bánh xe lốp gai đầy đặn (đỉnh gai đúng 1.000*rTire chạm đất chuẩn) + mâm 5 chấu + vạch cam chỉ góc quay. */
export function makeWheelAssy(rTire = 0.056, width = 0.036, axis = 'z', brakeSide = 0) {
  const grp = new THREE.Group(), rRim = rTire * 0.56, rBody = rTire * 0.975, tH = rTire * 0.05, inner = new THREE.Group();
  const tire = latY([[rRim, -width / 2], [rBody, -width * 0.44], [rBody, width * 0.44], [rRim, width / 2], [rRim, -width / 2]], 32, 0, Math.PI * 2, MAT.tire());
  const tParts = [];
  for (let i = 0; i < 24; i++) {
    const b = rbox(rTire * 0.09, width * 0.86, tH, rTire * 0.010);
    b.translate(0, 0, rBody); b.rotateY((i / 24) * Math.PI * 2); tParts.push(b);
  }
  const tread = new THREE.Mesh(merge(tParts), MAT.tire());
  const rim = makeGear(rRim, width * 0.62, 5, MAT.alu(), rRim * 0.28); rim.geometry.rotateX(Math.PI / 2);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(rRim * 0.34, rRim * 0.34, width * 0.72, 18), MAT.dark());
  const markL = (rBody - rRim) * 0.80;
  const stripe = new THREE.Mesh(rbox(rTire * 0.08, 0.004, markL, 0.001), MAT.accent());
  stripe.position.set(0, width * 0.47, rRim + markL * 0.5);
  const stripeOpp = stripe.clone(); stripeOpp.position.y = -width * 0.47;
  inner.add(tire, tread, rim, cap, stripe, stripeOpp);
  if (brakeSide !== 0) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(rRim * 0.84, rRim * 0.84, 0.004, 22), MAT.steel());
    disc.position.y = brakeSide * (width * 0.50); inner.add(disc);
  }
  if (axis === 'z') inner.rotation.x = Math.PI / 2;
  else if (axis === 'x') inner.rotation.z = Math.PI / 2;
  markKeepXray(inner); grp.add(inner); return grp;
}

/** Động cơ cắt dọc có trục khuỷu + puly xoay chuẩn trục X (cylX), piston & thanh truyền chạy đồng bộ. */
export function makeEngineCut(nCyl = 4, sc = 1) {
  const grp = new THREE.Group(), len = (nCyl * 0.032 + 0.030) * sc, bh = 0.068 * sc, bd = 0.060 * sc;
  const blk = makeCutHousing(len, bh, bd, 0.005 * sc, MAT.anod('#475569'), {top: false});
  const head = new THREE.Mesh(rbox(len * 1.03, 0.017 * sc, bd * 1.03, 0.003 * sc), MAT.alu()); head.position.set(0, bh * 0.5 + 0.008 * sc, 0);
  const camCov = new THREE.Mesh(rbox(len * 0.94, 0.014 * sc, bd * 0.74, 0.004 * sc), MAT.anod('#334155')); camCov.position.set(0, bh * 0.5 + 0.022 * sc, 0);
  const sump = new THREE.Mesh(rbox(len * 0.94, 0.016 * sc, bd * 0.90, 0.004 * sc), MAT.dark()); sump.position.set(0, -bh * 0.5 - 0.006 * sc, 0);
  const crank = cylX(0.0055 * sc, 0.0055 * sc, len + 0.025 * sc, 12, MAT.steel()); crank.position.set(0.008 * sc, -bh * 0.24, 0.003 * sc);
  const pulley = cylX(0.015 * sc, 0.015 * sc, 0.007 * sc, 16, MAT.dark()); pulley.position.set(-len * 0.5 - 0.008 * sc, -bh * 0.24, 0.003 * sc);
  const fan = makeGearX(0.020 * sc, 0.004 * sc, 6, MAT.anod('#64748b'), 0.005 * sc); fan.position.set(-len * 0.5 - 0.012 * sc, 0.004 * sc, 0.003 * sc);
  grp.add(blk, head, camCov, sump, crank, pulley, fan);
  const cyls = [], RK = 0.0085 * sc, LT = 0.030 * sc, yK = -bh * 0.24;
  for (let i = 0; i < nCyl; i++) {
    const cx = (-(nCyl - 1) * 0.5 + i) * 0.030 * sc;
    const liner = latY([[0.0105 * sc, 0], [0.0125 * sc, 0], [0.0125 * sc, 0.036 * sc], [0.0105 * sc, 0.036 * sc]], 18, Math.PI * 0.28, Math.PI * 1.44, MAT.steel());
    liner.position.set(cx, -0.004 * sc, 0.003 * sc);
    const pist = new THREE.Mesh(new THREE.CylinderGeometry(0.0095 * sc, 0.0095 * sc, 0.014 * sc, 14), MAT.alu()); pist.position.set(cx, 0.012 * sc, 0.003 * sc);
    const rodG = rbox(0.0045 * sc, LT, 0.0045 * sc, 0.001 * sc); rodG.translate(0, LT / 2, 0); const rod = new THREE.Mesh(rodG, MAT.gold());
    const khuyu = new THREE.Group(); khuyu.position.set(cx, yK, 0.003 * sc); const chot = cylX(0.0032 * sc, 0.0032 * sc, 0.010 * sc, 10, MAT.gold()); chot.position.y = RK; const ma = new THREE.Mesh(rbox(0.004 * sc, RK + 0.010 * sc, 0.009 * sc, 0.001 * sc), MAT.steel()); ma.position.set(-0.006 * sc, RK * 0.5, 0); khuyu.add(chot, ma);
    grp.add(liner, pist, rod, khuyu); cyls.push({cx, pist, rod, khuyu, ph: nCyl === 3 ? (i * 2 * Math.PI) / 3 : (i === 1 || i === 2) ? Math.PI : 0});
  }
  markKeepXray(head); tagCut(grp, 'flywheel_1', null, true);
  const spin = (ang) => {
    crank.rotation.x = ang; pulley.rotation.x = ang; fan.rotation.x = ang * 1.3;
    cyls.forEach((c) => {
      const a = ang + c.ph, z = Math.sin(a) * RK, y = yK + Math.cos(a) * RK, yp = y + Math.sqrt(LT * LT - z * z); // tay quay – con trượt thật
      c.khuyu.rotation.x = a; c.pist.position.y = yp; c.rod.position.set(c.cx, y, 0.003 * sc + z); c.rod.rotation.x = Math.atan2(-z, yp - y);
    });
  };
  return {group: grp, spin, cyls, RK, LT, yK};
}

/** Nạng chữ U pre-aligned trên Geometry (flipX=true mở về -X, false mở về +X; quay quanh X chuẩn 0% Euler). */
export function makeUJointFork(sz = 0.018, phaseX = 0, flipX = false, mat = MAT.anod('#475569')) {
  const b1 = new THREE.CylinderGeometry(sz * 0.50, sz * 0.55, sz * 0.35, 14); b1.rotateZ(-Math.PI / 2); b1.translate(-sz * 0.42, 0, 0);
  const a1 = rbox(sz * 0.72, sz * 0.22, sz * 0.36, 0.001); a1.translate(0, sz * 0.48, 0);
  const a2 = rbox(sz * 0.72, sz * 0.22, sz * 0.36, 0.001); a2.translate(0, -sz * 0.48, 0);
  const geo = merge([b1, a1, a2]);
  if (flipX) geo.rotateY(Math.PI);
  if (phaseX) geo.rotateX(phaseX);
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.userData.keepXray = true; return m;
}

export function makeSpiderCross(sz = 0.018) {
  const g = new THREE.Group(), cMat = MAT.gold(), capM = MAT.steel();
  const cY = new THREE.Mesh(new THREE.CylinderGeometry(sz * 0.18, sz * 0.18, sz * 1.08, 12), cMat);
  const cZ = cylZ(sz * 0.18, sz * 0.18, sz * 1.08, 12, cMat);
  const ctr = new THREE.Mesh(new THREE.SphereGeometry(sz * 0.25, 12, 10), cMat);
  g.add(cY, cZ, ctr);
  for (const [y, z] of [[sz * 0.54, 0], [-sz * 0.54, 0]]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(sz * 0.22, sz * 0.22, sz * 0.14, 12), capM); cap.position.set(0, y, z); g.add(cap);
  }
  for (const z of [sz * 0.54, -sz * 0.54]) {
    const cap = cylZ(sz * 0.22, sz * 0.22, sz * 0.14, 12, capM); cap.position.set(0, 0, z); g.add(cap);
  }
  markKeepXray(g); return g;
}

export function makeCarSilhouette(flip = false) {
  const s = new THREE.Shape();
  s.moveTo(-0.34, 0.0); s.lineTo(0.34, 0.0); s.lineTo(0.34, 0.070); s.lineTo(0.20, 0.088);
  s.lineTo(0.11, 0.165); s.lineTo(-0.11, 0.165); s.lineTo(-0.19, 0.095); s.lineTo(-0.34, 0.072); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {depth: 0.21, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2});
  geo.translate(0, 0, -0.105); if (flip) geo.rotateY(Math.PI);
  const body = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({color: '#94a3b8', transparent: true, opacity: 0.12, roughness: 0.25, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide}));
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 26), new THREE.LineBasicMaterial({color: '#64748b', transparent: true, opacity: 0.40}));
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
    inst.visible = !!active; if (!active) { zeroAll(); return; }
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