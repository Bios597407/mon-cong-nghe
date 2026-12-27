// Bánh răng trụ răng thân khai tính theo mô-đun, để hai bánh ăn khớp đúng: đỉnh răng này nằm trong rãnh răng kia, không đâm vào nhau.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {slab, hole} from '../kit/shapes.js';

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
  const R = vongChia(z, m), rf = R - HE.chan * m, ra = R + HE.dinh * m, rb = R * Math.cos(AP), r0 = Math.max(rf, rb), s = new THREE.Shape(), pts = [];
  for (let i = 0; i < z; i++) {
    const c = Math.PI / 2 + (i * TAU) / z, L = [], b = Math.PI / z;
    L.push([rf, b * 0.98]); if (rf < rb) L.push([rf, nuaRang(z, m, rb)]);
    for (let k = 0; k <= 4; k++) { const r = r0 + ((ra - r0) * k) / 4; L.push([r, nuaRang(z, m, r)]); }
    for (const [r, g] of L) pts.push([r, c - g]); for (const [r, g] of L.reverse()) pts.push([r, c + g]);
  }
  pts.forEach(([r, a], i) => s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)); s.closePath(); if (lo > 0.001) s.holes.push(hole(0, 0, lo, 18));
  const g = slab(s, day, Math.min(0.0004, day * 0.1), 2); g.rotateY(Math.PI / 2);
  const o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = true; o.userData.keepXray = true; o.userData.rang = {z, m, day}; return o;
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
