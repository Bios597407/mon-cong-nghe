// Thư viện Chi tiết CAD Cơ khí Khung gầm Chặng 6 (0% xung đột Euler, khớp nối orientLink 3D chuẩn tâm cầu).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, merge} from '../kit/shapes.js';
import {makeGear, makeHelix, makeFlange, markKeepXray} from '../kit/cad_cut.js';

export const Y0 = 0.026;
const V2 = THREE.Vector2, V3 = THREE.Vector3;
const UP = new V3(0, 1, 0), _vA = new V3(), _vB = new V3(), _dir = new V3();

export function latY(pts, seg = 32, phi0 = 0, phiLen = Math.PI * 2, mat = MAT.alu()) {
  const m = phiLen < Math.PI * 1.99 ? mat.clone() : mat;
  if (phiLen < Math.PI * 1.99) m.side = THREE.DoubleSide;
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new V2(Math.max(r, 0), y)), seg, phi0, phiLen);
  const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
}

export function cylX(rTop, rBot, len, seg = 16, mat = MAT.steel()) {
  const g = new THREE.CylinderGeometry(rTop, rBot, len, seg); g.rotateZ(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; m.userData.keepXray = true; return m;
}
export function cylZ(rTop, rBot, len, seg = 16, mat = MAT.steel()) {
  const g = new THREE.CylinderGeometry(rTop, rBot, len, seg); g.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; m.userData.keepXray = true; return m;
}
export function flangeX(r = 0.022, thick = 0.007, bolts = 6, mat = MAT.steel()) {
  const m = makeFlange(r, thick, bolts, mat); m.geometry.rotateZ(-Math.PI / 2); return m;
}
export function flangeZ(r = 0.022, thick = 0.007, bolts = 6, mat = MAT.steel()) {
  const m = makeFlange(r, thick, bolts, mat); m.geometry.rotateX(Math.PI / 2); return m;
}
export function makeGearZ(R, thick, teeth, mat = MAT.steel(), boreR = R * 0.25) {
  const m = makeGear(R, thick, teeth, mat, boreR); m.userData.keepXray = true; return m;
}
export function makeGearX(R, thick, teeth, mat = MAT.steel(), boreR = R * 0.25) {
  const m = makeGear(R, thick, teeth, mat, boreR); m.geometry.rotateY(Math.PI / 2); m.userData.keepXray = true; return m;
}

/** Mặt đường nhựa phẳng trên bệ Y0, bảo đảm bánh xe chạm đất 0.0 mm & Box3.min.y === 0. */
export function makeRoadbed(w = 0.86, d = 0.36, hRoad = 0.044, stripe = true) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(rbox(w, hRoad, d, 0.004), MAT.dark());
  base.position.set(0, Y0 + hRoad * 0.5, 0); base.receiveShadow = true; base.castShadow = true; base.userData.keepXray = true;
  g.add(base);
  if (stripe) {
    const sMat = MAT.shell('#e2e8f0');
    const l1 = new THREE.Mesh(rbox(w * 0.90, 0.002, 0.010, 0.0005), sMat);
    l1.position.set(0, Y0 + hRoad + 0.0005, 0); l1.userData.keepXray = true; g.add(l1);
  }
  return g;
}

/** Thanh đòn nối khít hai tâm khớp cầu 3D pA->pB bằng Quaternion (không hở khớp, không lỗi Euler). */
export function makeLinkRod(mat = MAT.steel(), ballR = 0.0065) {
  const g = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12), mat);
  rod.castShadow = true; rod.userData.keepXray = true; rod.userData.isLink = true;
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(ballR, 12, 10), MAT.anod('#475569'));
  const b2 = b1.clone(); b1.userData.keepXray = true; b2.userData.keepXray = true;
  g.add(rod, b1, b2);
  g.userData = {rod, b1, b2};
  return g;
}
export function orientLink(linkGrp, pA, pB, r = 0.0042) {
  _vA.set(pA[0], pA[1], pA[2]); _vB.set(pB[0], pB[1], pB[2]);
  _dir.subVectors(_vB, _vA);
  const len = Math.max(0.001, _dir.length());
  const {rod, b1, b2} = linkGrp.userData;
  rod.position.copy(_vA).addScaledVector(_dir, 0.5);
  rod.quaternion.setFromUnitVectors(UP, _dir.normalize());
  rod.scale.set(r, len, r);
  b1.position.copy(_vA); b2.position.copy(_vB);
}

/** Bánh xe chuẩn cơ khí (trục quay Z hoặc X pre-aligned trên Geometry -> chỉ xoay 1 trục duy nhất!). */
export function makeChassisWheel(rTire = 0.072, width = 0.040, axis = 'z', rimColor = '#cbd5e1') {
  const grp = new THREE.Group(), spinGrp = new THREE.Group();
  const rRim = rTire * 0.56, rBody = rTire * 0.965, tH = rTire * 0.052;
  const tire = latY([[rRim, -width / 2], [rBody, -width * 0.44], [rBody, width * 0.44], [rRim, width / 2], [rRim, -width / 2]], 30, 0, Math.PI * 2, MAT.tire());
  const tParts = [];
  for (let i = 0; i < 22; i++) {
    const b = rbox(rTire * 0.09, width * 0.84, tH, rTire * 0.01);
    b.translate(0, 0, rBody); b.rotateY((i / 22) * Math.PI * 2); tParts.push(b);
  }
  const tread = new THREE.Mesh(merge(tParts), MAT.tire());
  const rim = makeGear(rRim, width * 0.56, 5, MAT.anod(rimColor), rRim * 0.28);
  rim.geometry.rotateX(Math.PI / 2);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(rRim * 0.34, rRim * 0.34, width * 0.68, 16), MAT.dark());
  const markL = (rBody - rRim) * 0.78;
  const stripe = new THREE.Mesh(rbox(rTire * 0.09, 0.004, markL, 0.001), MAT.accent());
  stripe.position.set(0, width * 0.48, rRim + markL * 0.5);
  const stripeOpp = stripe.clone(); stripeOpp.position.y = -width * 0.48;
  spinGrp.add(tire, tread, rim, cap, stripe, stripeOpp);
  const rotMat = new THREE.Matrix4();
  if (axis === 'z') rotMat.makeRotationX(Math.PI / 2);
  else if (axis === 'x') rotMat.makeRotationZ(Math.PI / 2);
  spinGrp.traverse((c) => { if (c.isMesh) { c.geometry = c.geometry.clone(); c.applyMatrix4(rotMat); } });
  markKeepXray(spinGrp);
  grp.add(spinGrp); grp.userData.spin = spinGrp;
  return grp;
}

/** Bó nhíp lá nhiều tầng (Hình 23.7a) uốn parabol + quang nhíp chữ U. */
export function makeLeafPack(span = 0.24, arch = 0.022, nLeaves = 5, width = 0.024) {
  const g = new THREE.Group(), lMat = MAT.anod('#475569'), bMat = MAT.steel();
  for (let i = 0; i < nLeaves; i++) {
    const frac = 1 - i * 0.14, L = span * frac, pts = [];
    for (let k = -8; k <= 8; k++) {
      const u = k / 8, x = u * L * 0.5, y = arch * (1 - u * u) - i * 0.0055;
      pts.push(new V3(x, y, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const leaf = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.0026, 6, false), lMat);
    leaf.scale.set(1, 1, width / 0.0052); leaf.castShadow = true; leaf.userData.keepXray = true;
    g.add(leaf);
  }
  for (const sx of [-0.012, 0.012]) {
    const ubolt = new THREE.Mesh(rbox(0.005, 0.036, width * 1.15, 0.001), bMat);
    ubolt.position.set(sx, arch - 0.012, 0); ubolt.userData.keepXray = true; g.add(ubolt);
  }
  return g;
}

/** Bóng khí nén 2 bầu (Hình 23.7a KNTT — xe buýt/xe khách). */
export function makeAirBellows(r = 0.026, h = 0.072) {
  const g = new THREE.Group();
  const prof = [[0, 0], [r * 0.9, 0], [r * 0.9, 0.06], [r * 1.15, 0.24], [r * 0.72, 0.48], [r * 1.15, 0.74], [r * 0.9, 0.94], [r * 0.9, 1], [0, 1]].map(([x, y]) => [x, y * h]);
  const bag = latY(prof, 24, 0, Math.PI * 2, MAT.tire());
  const topP = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.05, 0.007, 18), MAT.steel());
  topP.position.y = h + 0.003;
  const botP = topP.clone(); botP.position.y = -0.003;
  g.add(bag, topP, botP); markKeepXray(g);
  return g;
}

export function makeCoilSpring(R = 0.022, wireR = 0.0034, turns = 6, mat = MAT.anod('#ea580c')) {
  const m = makeHelix(R, wireR, turns, 1.0, mat);
  m.userData.keepXray = true;
  return m;
}

export function makePipe(pts, r = 0.0048, mat = MAT.satin('#64748b'), seg = 24) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new V3(p[0], p[1], p[2]))));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 10, false), mat);
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.keepXray = true;
  return {mesh, curve};
}

export function makeFlowStream(curve, count = 10, r = 0.0038, color = '#ef4444') {
  const geo = new THREE.ConeGeometry(r, r * 2.5, 8); geo.rotateX(Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({color, transparent: true, opacity: 0.94});
  const inst = new THREE.InstancedMesh(geo, mat, count);
  inst.castShadow = false; inst.frustumCulled = false; inst.userData.keepXray = true;
  const dummy = new THREE.Object3D(), tgt = new V3();
  const zeroAll = () => {
    dummy.position.set(0, 0.14, 0); dummy.scale.set(0, 0, 0); dummy.updateMatrix();
    for (let i = 0; i < count; i++) inst.setMatrixAt(i, dummy.matrix);
    inst.instanceMatrix.needsUpdate = true;
  };
  zeroAll();
  const update = (phase, active = true, colHex = null, scale = 1, rev = false) => {
    inst.visible = !!active; if (!active) { zeroAll(); return; }
    if (colHex) mat.color.set(colHex);
    for (let i = 0; i < count; i++) {
      const u = ((phase + i / count) % 1 + 1) % 1, p = curve.getPointAt(u), t = curve.getTangentAt(u);
      if (rev) t.negate();
      p.y = Math.max(Y0 + 0.008, p.y); dummy.position.copy(p); tgt.copy(p).add(t);
      dummy.up.copy(UP); dummy.lookAt(tgt); dummy.scale.setScalar(scale); dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  };
  return {mesh: inst, update};
}
