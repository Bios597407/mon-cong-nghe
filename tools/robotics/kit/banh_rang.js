// Bánh răng trụ răng thân khai tính theo mô-đun, để hai bánh ăn khớp đúng: đỉnh răng này nằm trong rãnh răng kia, không đâm vào nhau.
import * as THREE from 'three';
import {MAT} from './stage.js';
import {slab, hole} from './shapes.js';

const AP = (20 * Math.PI) / 180, inv = (a) => Math.tan(a) - a, INV = inv(AP), TAU = Math.PI * 2;
export const HE = {dinh: 0.8, chan: 1.08, ho: 0.07}; // chiều cao đỉnh, chân răng và khe hở cạnh răng, tính theo mô-đun

export const vongChia = (z, m) => (z * m) / 2;
export const vongDinh = (z, m) => vongChia(z, m) + HE.dinh * m;
/** Nửa góc bề dày răng ở bán kính r (0 nếu ngoài đỉnh răng, vô cực nếu trong chân răng). */
export function nuaRang(z, m, r) {
  const R = vongChia(z, m), rb = R * Math.cos(AP), rf = R - HE.chan * m;
  if (r > R + HE.dinh * m + 1e-9) return 0; if (r <= rf) return Infinity;
  const g = Math.PI / (2 * z) - (HE.ho * m) / (4 * R) + INV - inv(Math.acos(Math.min(1, rb / Math.max(r, rb))));
  return Math.max(0, g);
}
/** Bánh răng trục X. Khi rotation.x = 0 có một răng nằm đúng hướng +Y; góc tính từ +Y sang +Z. */
export function rangX(z, m, day, mat = MAT.steel(), lo = 0.009) {
  const R = vongChia(z, m), rf = R - HE.chan * m, ra = R + HE.dinh * m, rb = R * Math.cos(AP), r0 = Math.max(rf + 1e-7, rb), s = new THREE.Shape(), pts = [];
  for (let i = 0; i < z; i++) {
    const c = Math.PI / 2 + (i * TAU) / z, L = [], b = Math.PI / z;
    L.push([rf, b * 0.98]); if (rf < rb) L.push([rf, nuaRang(z, m, rb)]);
    for (let k = 0; k <= 4; k++) { const r = r0 + ((ra - r0) * k) / 4; L.push([r, nuaRang(z, m, r)]); }
    for (const [r, g] of L) pts.push([r, c - g]); for (const [r, g] of L.reverse()) pts.push([r, c + g]);
  }
  pts.forEach(([r, a], i) => s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)); s.closePath(); if (lo > 0.001) s.holes.push(hole(0, 0, lo, 18));
  const g = slab(s, day, Math.min(0.0004, day * 0.1), 2); g.rotateY(Math.PI / 2);
  const o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = true; o.userData.keepXray = true; o.userData.rang = {z, m, day, truc: 'x'}; return o;
}
/** Góc của bánh B để răng lọt đúng rãnh bánh A đang ở góc a. huong: hướng từ tâm A tới tâm B; gan: góc B hiện có, trả về nghiệm gần nó nhất. */
export function gocKhop(a, zA, zB, huong, gan = 0) {
  const b = huong + Math.PI + (Math.PI - zA * (a - huong)) / zB, p = TAU / zB; return b + Math.round((gan - b) / p) * p;
}
export const huongTu = (yA, zA, yB, zB) => Math.atan2(zB - zA, yB - yA);
/** Độ đâm sâu lớn nhất (mét) giữa răng hai bánh đang ăn khớp; 0 là không chạm vào nhau. */
export function damRang(A, B) { // {z, m, y, zz, goc}
  let xau = 0; const d = Math.hypot(B.y - A.y, B.zz - A.zz);
  for (const [P, Q] of [[A, B], [B, A]]) {
    const ra = vongDinh(P.z, P.m), R = vongChia(P.z, P.m), h = Math.atan2(Q.zz - P.zz, Q.y - P.y);
    for (let i = 0; i < P.z; i++) for (let k = 0; k <= 6; k++) { const r = R * 0.9 + ((ra - R * 0.9) * k) / 6; if (r > ra) continue; const g = nuaRang(P.z, P.m, r); if (!Number.isFinite(g)) continue;
      for (const s of [-1, -0.5, 0, 0.5, 1]) { const t = P.goc + (i * TAU) / P.z + s * g; if (Math.cos(t - h) < 0.6) continue;
        const y = P.y + r * Math.cos(t) - Q.y, zz = P.zz + r * Math.sin(t) - Q.zz, rq = Math.hypot(y, zz), n = nuaRang(Q.z, Q.m, rq); if (!n) continue; const p = TAU / Q.z; let f = Math.atan2(zz, y) - Q.goc; f -= Math.round(f / p) * p; const s2 = n === Infinity ? vongChia(Q.z, Q.m) - HE.chan * Q.m - rq : Math.min((n - Math.abs(f)) * rq, vongDinh(Q.z, Q.m) - rq); if (s2 > xau) xau = s2; } }
  }
  return {xau, d};
}

/* ---- Các dạng khác, dùng chung cho mọi bài ----
   Góc luôn đo từ hướng gốc theo chiều dương của phép quay: trục X đo từ +Y sang +Z, trục Y đo từ +Z sang +X, trục Z đo từ +Y sang −X. */
export function rangZ(z, m, day, mat, lo) { const o = rangX(z, m, day, mat, lo); o.geometry.rotateY(-Math.PI / 2); o.userData.rang.truc = 'z'; return o; }
export function rangY(z, m, day, mat, lo) { const o = rangZ(z, m, day, mat, lo); o.geometry.rotateX(Math.PI / 2); o.userData.rang.truc = 'y'; return o; }
export const huongZ = (xA, yA, xB, yB) => Math.atan2(-(xB - xA), yB - yA);
export const huongY = (xA, zA, xB, zB) => Math.atan2(xB - xA, zB - zA);
/** Pha tổng quát: s = ±1 là chiều răng chạy qua chỗ ăn khớp khi góc tăng, h là hướng nhìn từ tâm bánh tới chỗ ăn khớp. */
export function gocKhopTQ(a, zA, sA, hA, zB, sB, hB, gan = 0) { const b = hB + (sB * (sA * zA * (a - hA) + Math.PI)) / zB, p = TAU / zB; return b + Math.round((gan - b) / p) * p; }

/** Bánh răng côn răng thẳng, đỉnh nón ở gốc toạ độ. truc: hướng từ đỉnh nón ra lưng bánh; goc: hướng có răng số 0. zDoi: số răng bánh ăn khớp (hai trục vuông góc). */
export function rangCon({z, zDoi, m, b, truc = [0, 1, 0], goc = [0, 0, 1], lo = 0.006, lung = 0.004, mat = MAT.steel()}) {
  const V = THREE.Vector3, a = new V(...truc).normalize(), e1 = new V(...goc).normalize(), e2 = new V().crossVectors(a, e1), d = Math.atan2(z, zDoi), cd = Math.cos(d), sd = Math.sin(d);
  const R = vongChia(z, m), t1 = R / sd, t2 = t1 - b, zv = z / cd, Rv = R / cd, ring = [], hs = [-1.08, -0.45, 0, 0.45, HE.dinh];
  for (let i = 0; i < z; i++) { const c = (i * TAU) / z, nua = hs.map((k) => { const h = k * m, rr = Rv + h, rb = Rv * Math.cos(AP), g = Math.max(0, Math.PI / (2 * zv) - (HE.ho * m) / (4 * Rv) + INV - inv(Math.acos(Math.min(1, rb / Math.max(rr, rb))))); return [h, (g * rr) / (R + h * cd)]; });
    ring.push([-1.08 * m, c - Math.PI / z]); for (const [h, g] of nua) ring.push([h, c - g]); for (const [h, g] of nua.slice().reverse()) ring.push([h, c + g]); }
  const N = ring.length, P = [], I = [], diem = (t, h, f) => { const k = t / t1, hh = h * k, ax = t * cd - hh * sd, r = t * sd + hh * cd; P.push(...a.clone().multiplyScalar(ax).addScaledVector(e1, Math.cos(f) * r).addScaledVector(e2, Math.sin(f) * r).toArray()); }, tron = (ax, r, f) => P.push(...a.clone().multiplyScalar(ax).addScaledVector(e1, Math.cos(f) * r).addScaledVector(e2, Math.sin(f) * r).toArray());
  ring.forEach(([h, f]) => diem(t1, h, f)); ring.forEach(([h, f]) => diem(t2, h, f)); const axL = t1 * cd + lung, rL = Math.max(lo + 0.001, R - 1.3 * m), axT = t2 * cd; ring.forEach(([, f]) => tron(axL, rL, f)); ring.forEach(([, f]) => tron(axL, lo, f)); ring.forEach(([, f]) => tron(axT, Math.min(lo, t2 * sd * 0.8), f));
  const noi = (A, B) => { for (let i = 0; i < N; i++) { const j = (i + 1) % N; I.push(A + i, A + j, B + j, A + i, B + j, B + i); } }; noi(0, N); noi(2 * N, 0); noi(3 * N, 2 * N); noi(N, 4 * N); noi(4 * N, 3 * N);
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((g.attributes.position.count) * 2), 2));
  const mt = mat.clone(); mt.side = THREE.DoubleSide; const o = new THREE.Mesh(g, mt); o.castShadow = o.receiveShadow = true; o.userData.keepXray = true; o.userData.con = {z, zDoi, m, b, R, d, truc: a.toArray(), rang0: e1.toArray()}; return o;
}
/** Độ đâm sâu giữa hai bánh răng côn ăn khớp: xét trên hai bánh trụ tương đương. gA, gB: độ lệch góc của răng số 0 so với chỗ ăn khớp, đã nhân chiều chạy s. */
export function damCon(zA, zB, m, gA, gB) {
  const dA = Math.atan2(zA, zB), dB = Math.PI / 2 - dA, vA = zA / Math.cos(dA), vB = zB / Math.cos(dB), RA = vongChia(vA, m), RB = vongChia(vB, m); let xau = 0;
  const xet = (vP, RP, zP, cP, gP, vQ, RQ, zQ, cQ, gQ) => { const ra = RP + HE.dinh * m, D = RP + RQ; for (let i = 0; i < zP; i++) for (let k = 0; k <= 6; k++) { const r = RP * 0.93 + ((ra - RP * 0.93) * k) / 6, nua = nuaRang(vP, m, r); if (!Number.isFinite(nua)) continue;
    for (const s of [-1, 0, 1]) { let t = gP + (i * TAU) / zP; t = Math.atan2(Math.sin(t), Math.cos(t)); if (Math.abs(t) > 0.7) continue; const tt = t * cP + s * nua, x = D - r * Math.cos(tt), y = r * Math.sin(tt), rq = Math.hypot(x, y); if (rq > RQ + HE.dinh * m) continue; const pq = Math.atan2(y, x) / cQ; const buoc = TAU / zQ; let u = pq - gQ; u -= Math.round(u / buoc) * buoc; const nq = nuaRang(vQ, m, rq); const sau = Number.isFinite(nq) ? (nq - Math.abs(u * cQ)) * rq : RQ - HE.chan * m - rq; xau = Math.max(xau, sau); } } };
  xet(vA, RA, zA, Math.cos(dA), gA, vB, RB, zB, Math.cos(dB), gB); xet(vB, RB, zB, Math.cos(dB), gB, vA, RA, zA, Math.cos(dA), gA); return xau;
}
/** Thanh răng dọc trục X, răng hướng +Y, đường chia ở y = 0; tại x = 0 là giữa một răng. */
export function thanhRang(n, m, day, lung = 0.006, mat = MAT.steel()) {
  const s = new THREE.Shape(), p = Math.PI * m, ta = Math.tan(AP), L = (n * p) / 2, h1 = HE.dinh * m, h2 = HE.chan * m, w = p / 4 - (HE.ho * m) / 4; s.moveTo(-L, -h2 - lung); s.lineTo(-L, -h2);
  for (let i = 0; i < n; i++) { const c = -L + (i + 0.5) * p; s.lineTo(c - w - h2 * ta, -h2); s.lineTo(c - w + h1 * ta, h1); s.lineTo(c + w - h1 * ta, h1); s.lineTo(c + w + h2 * ta, -h2); }
  s.lineTo(L, -h2); s.lineTo(L, -h2 - lung); s.closePath(); const o = new THREE.Mesh(slab(s, day, Math.min(0.0003, day * 0.05), 2), mat); o.castShadow = o.receiveShadow = true; o.userData.keepXray = true; o.userData.thanh = {n, m, day}; return o;
}
/** Như gocKhopTQ nhưng không làm tròn theo bước răng: góc bánh B chạy liền mạch theo góc bánh A. */
export const theoRang = (a, zA, sA, hA, zB, sB, hB) => hB + (sB * (sA * zA * (a - hA) + Math.PI)) / zB;
/** Cặp bánh trụ ăn khớp ngoài, h là hướng từ tâm A tới tâm B. */
export const theoTru = (a, zA, zB, h) => theoRang(a, zA, 1, h, zB, -1, h + Math.PI);
