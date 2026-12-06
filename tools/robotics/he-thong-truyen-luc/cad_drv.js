// Thư viện Chi tiết CAD Truyền lực Ô tô: Bánh răng X, Bánh răng Côn thật, Khớp Các-đăng chữ thập, Bánh xe có vạch góc & Luồng mô-men.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, ringOf, merge} from '../kit/shapes.js';
import {makeGear, markKeepXray} from '../kit/cad_cut.js';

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

/** Bánh răng trụ đùn sẵn hướng tâm dọc trục X (quay bằng rotation.x mà không bị lệch Euler). */
export function makeGearX(R, thick, teeth, mat = MAT.steel(), boreR = R * 0.26) {
  const m = makeGear(R, thick, teeth, mat, boreR);
  m.geometry.rotateY(Math.PI / 2);
  m.userData.keepXray = true;
  return m;
}

/** Bánh răng côn (Vành chậu / Quả dứa / Hành tinh / Bán trục) — xoay sẵn geometry theo 'x' | 'y' | 'z'. */
export function makeBevelGear(rOut, rTop, thick, teeth, mat = MAT.steel(), axis = 'y', boreR = rOut * 0.25) {
  const rMid = (rOut + rTop) * 0.5, ribW = Math.max(0.0025, rOut - rTop);
  const cone = new THREE.CylinderGeometry(Math.max(rTop, boreR + 0.001), rOut, thick, 24);
  const toothG = ringOf(teeth, () => {
    const b = rbox(Math.min(0.0045, (Math.PI * 2 * rMid) / (teeth * 2.2)), thick * 0.92, ribW * 0.72 + 0.003, 0.0005);
    b.rotateX(Math.atan2(rOut - rTop, thick));
    b.translate(0, 0, rMid * 0.88);
    return b;
  });
  const merged = merge([cone, toothG]);
  if (axis === 'x') merged.rotateZ(-Math.PI / 2);
  else if (axis === 'z') merged.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(merged, mat);
  m.castShadow = true; m.receiveShadow = true; m.userData.keepXray = true;
  return m;
}

/** Bánh xe lốp gai + mâm hợp kim + vạch sơn đánh dấu để nhìn rõ sai lệch tốc độ trái/phải. */
export function makeWheelAssy(rTire = 0.056, width = 0.026, axis = 'z') {
  const grp = new THREE.Group();
  const rRim = rTire * 0.60;
  const tire = latY([[rRim, -width / 2], [rTire, -width * 0.44], [rTire, width * 0.44], [rRim, width / 2], [rRim, -width / 2]], 26, 0, Math.PI * 2, MAT.tire());
  const rim = makeGear(rRim, width * 0.65, 5, MAT.alu(), rRim * 0.25);
  rim.geometry.rotateX(Math.PI / 2);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(rRim * 0.34, rRim * 0.34, width * 0.76, 16), MAT.dark());
  const stripe = new THREE.Mesh(rbox(0.006, 0.005, (rTire - rRim * 0.35), 0.001), MAT.accent());
  stripe.position.set(0, width * 0.48, (rRim + rTire) * 0.42);
  const stripeOpp = stripe.clone(); stripeOpp.position.y = -width * 0.48;
  const inner = new THREE.Group();
  inner.add(tire, rim, cap, stripe, stripeOpp);
  if (axis === 'z') inner.rotation.x = Math.PI / 2;
  else if (axis === 'x') inner.rotation.z = Math.PI / 2;
  markKeepXray(inner);
  grp.add(inner);
  return grp;
}

/** Khớp các-đăng chữ thập gồm 2 nạng chữ U (yoke1, yoke2) và chữ thập 4 ngõng (cross). */
export function makeUJointCross(sz = 0.018) {
  const g = new THREE.Group();
  const yMat = MAT.anod('#475569'), cMat = MAT.gold();
  const y1 = new THREE.Mesh(rbox(sz * 0.9, sz * 0.55, sz * 1.15, 0.002), yMat);
  const crossZ = new THREE.Mesh(new THREE.CylinderGeometry(sz * 0.16, sz * 0.16, sz * 1.1, 10), cMat);
  crossZ.rotation.x = Math.PI / 2;
  const crossY = new THREE.Mesh(new THREE.CylinderGeometry(sz * 0.16, sz * 0.16, sz * 1.1, 10), cMat);
  g.add(y1, crossZ, crossY);
  markKeepXray(g);
  return g;
}

export function makePipe(pts, r = 0.006, mat = MAT.satin('#64748b'), seg = 28) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new V3(p[0], p[1], p[2]))));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 10, false), mat);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return {mesh, curve};
}

export function makeFlowStream(curve, count = 12, r = 0.0042, color = '#f97316') {
  const geo = new THREE.ConeGeometry(r, r * 2.6, 8);
  geo.rotateX(Math.PI / 2);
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
