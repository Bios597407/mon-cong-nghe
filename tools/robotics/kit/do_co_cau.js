// Dụng cụ đo cơ cấu, chỉ dùng khi kiểm thử: tự tìm mọi cặp bánh răng, bánh côn, thanh răng, thanh nối đang hiện trong cảnh rồi đo thẳng trên hình 3D.
import * as THREE from 'three';
import {damRang, damCon, vongChia, vongDinh, HE} from './banh_rang.js';

const V = (a) => new THREE.Vector3(...a), TRUC = {x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1]}, R0 = {x: [0, 1, 0], y: [0, 0, 1], z: [0, 1, 0]}, R1 = {x: [0, 0, 1], y: [1, 0, 0], z: [-1, 0, 0]};
export const dangHien = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
export function tim(root, dk) { const L = []; root.traverse((o) => { if (dk(o) && dangHien(o)) L.push(o); }); return L; }

/** Mọi cặp bánh trụ trục song song, chồng nhau theo bề dày và đủ gần để chạm răng. dam: độ đâm vào nhau (m); lech: sai khoảng cách trục (m). */
export function capBanhTru(root) {
  root.updateMatrixWorld(true); const L = tim(root, (o) => o.userData.rang), kq = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const A = L[i], B = L[j], a = A.userData.rang, b = B.userData.rang, M = A.matrixWorld.clone().invert().multiply(B.matrixWorld), c = new THREE.Vector3().setFromMatrixPosition(M), n = V(TRUC[b.truc]).transformDirection(M);
    const ax = V(TRUC[a.truc]), e0 = V(R0[a.truc]), e1 = V(R1[a.truc]); if (Math.abs(n.dot(ax)) < 0.999) continue;
    const doc = Math.abs(c.dot(ax)), kc = Math.hypot(c.dot(e0), c.dot(e1)); if (doc > (a.day + b.day) / 2 - 1e-4) continue;
    if (kc > vongDinh(a.z, a.m) + vongDinh(b.z, b.m) + 2e-4 || kc < 1e-4) continue;
    const t = V(R0[b.truc]).transformDirection(M), goc = Math.atan2(t.dot(e1), t.dot(e0));
    const {xau} = damRang({z: a.z, m: a.m, y: 0, zz: 0, goc: 0}, {z: b.z, m: b.m, y: c.dot(e0), zz: c.dot(e1), goc});
    kq.push({ten: `z${a.z}–z${b.z} (${a.truc})`, dam: Math.abs(a.m / b.m - 1) > 0.002 ? 9 : xau, lech: Math.abs(kc - vongChia(a.z, a.m) - vongChia(b.z, b.m)), A, B});
  }
  return kq;
}
/** Mọi cặp bánh côn chung đỉnh. */
export function capBanhCon(root) {
  root.updateMatrixWorld(true); const L = tim(root, (o) => o.userData.con), kq = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const A = L[i], B = L[j], a = A.userData.con, b = B.userData.con; if (a.z !== b.zDoi || b.z !== a.zDoi) continue;
    const pa = new THREE.Vector3().setFromMatrixPosition(A.matrixWorld), pb = new THREE.Vector3().setFromMatrixPosition(B.matrixWorld), na = V(a.truc).transformDirection(A.matrixWorld), nb = V(b.truc).transformDirection(B.matrixWorld);
    if (Math.abs(na.dot(nb)) > 0.02 || pa.distanceTo(pb) > 0.004) continue; const T = na.clone().cross(nb).normalize();
    const g = (m, r, c) => { const t = V(r).transformDirection(m); return Math.atan2(t.dot(T), t.dot(c)); }; // chỗ ăn khớp của bánh này nằm về phía trục bánh kia
    kq.push({ten: `côn z${a.z}–z${b.z}`, dam: Math.abs(a.m / b.m - 1) > 0.002 ? 9 : damCon(a.z, b.z, a.m, g(A.matrixWorld, a.rang0, nb), g(B.matrixWorld, b.rang0, na)), lech: pa.distanceTo(pb), A, B});
  }
  return kq;
}
/** Bánh trụ lăn trên thanh răng: dam ở đây là độ lệch pha răng tính theo chiều dài (m). */
export function capThanhRang(root) {
  root.updateMatrixWorld(true); const kq = [];
  for (const R of tim(root, (o) => o.userData.thanh)) for (const G of tim(root, (o) => o.userData.rang)) {
    const r = R.userData.thanh, g = G.userData.rang, M = R.matrixWorld.clone().invert().multiply(G.matrixWorld), c = new THREE.Vector3().setFromMatrixPosition(M), n = V(TRUC[g.truc]).transformDirection(M), Rg = vongChia(g.z, g.m), p = Math.PI * r.m;
    if (Math.abs(n.z) < 0.999 || Math.abs(c.z) > (r.day + g.day) / 2 || c.y > Rg + 2 * r.m || c.y < 0 || Math.abs(c.x) > (r.n * p) / 2) continue;
    const t = V(R0[g.truc]).transformDirection(M), th = Math.atan2(t.x, -t.y), x = c.x + Rg * th, tam = r.n % 2 ? 0 : p / 2; let e = (x - tam - p / 2) / p; e -= Math.round(e);
    // bước góc răng bánh = bước thanh răng nên chỉ cần một răng
    kq.push({ten: `thanh răng–z${g.z}`, dam: Math.abs(r.m / g.m - 1) > 0.002 ? 9 : Math.abs(e * p), lech: Math.abs(c.y - Rg), A: G, B: R});
  }
  return kq;
}
export const moiCap = (root) => [...capBanhTru(root), ...capBanhCon(root), ...capThanhRang(root)];
/** Chiều dài mọi thanh nối hai đầu khớp cầu. */
export function thanhNoi(root) {
  root.updateMatrixWorld(true); const a = new THREE.Vector3(), b = new THREE.Vector3();
  return tim(root, (o) => o.userData.rod && o.userData.b1 && o.userData.b2 && !o.userData.tia && !o.userData.ongLong).map((o) => ({o, dai: o.userData.b1.getWorldPosition(a).distanceTo(o.userData.b2.getWorldPosition(b))}));
}
export const viTri = (o) => o.getWorldPosition(new THREE.Vector3());
export const HO_RANG = HE.ho;
