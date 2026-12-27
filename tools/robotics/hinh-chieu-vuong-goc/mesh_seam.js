// Lưới 3D ghép từ nhiều khối kín áp mặt vào nhau (xuất từ CAD chưa hợp khối): bỏ các nét nối không có thật trên vật liền khối.
// Mỗi cạnh được chia tại đỉnh của khối bên cạnh, rồi thử vật liệu quanh trung điểm từng đoạn: hai bên phẳng nhau hoặc đặc kín thì không phải cạnh.
const TIA = [0.5411961, 0.3826834, 0.7487817];

// số vòng quấn quanh điểm p: lớn hơn 0 là trong vật liệu; hai mặt áp nhau tự triệt tiêu
function quan(P, T, p) {
  let w = 0;
  const [dx, dy, dz] = TIA;
  for (let f = 0; f < T.length; f += 3) {
    const a = T[f] * 3, b = T[f + 1] * 3, c = T[f + 2] * 3;
    const e1x = P[b] - P[a], e1y = P[b + 1] - P[a + 1], e1z = P[b + 2] - P[a + 2], e2x = P[c] - P[a], e2y = P[c + 1] - P[a + 1], e2z = P[c + 2] - P[a + 2];
    const hx = dy * e2z - dz * e2y, hy = dz * e2x - dx * e2z, hz = dx * e2y - dy * e2x, det = e1x * hx + e1y * hy + e1z * hz;
    if (Math.abs(det) < 1e-12) continue;
    const sx = p[0] - P[a], sy = p[1] - P[a + 1], sz = p[2] - P[a + 2], u = (sx * hx + sy * hy + sz * hz) / det;
    if (u < 0 || u > 1) continue;
    const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (dx * qx + dy * qy + dz * qz) / det;
    if (v < 0 || u + v > 1) continue;
    if ((e2x * qx + e2y * qy + e2z * qz) / det > 0) w += det < 0 ? 1 : -1;
  }
  return w;
}

export function boNetNoi(edges, P, T, diag, kin) {
  const feat = edges.filter((e) => e.feat);
  if (!kin || feat.length * T.length > 2.4e7) return edges; // lưới hở thì không biết đâu là trong vật; lưới quá nặng thì giữ nguyên
  const at = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], eps = diag * 1e-5, r = diag * 2e-3, out = edges.filter((e) => !e.feat);
  const dinh = [...new Set(feat.flatMap((e) => [e.i, e.j]))];
  for (const e of feat) {
    const a = at(e.i), b = at(e.j), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
    if (L < 1e-9) continue;
    const u = d.map((x) => x / L), cat = [[0, e.i], [L, e.j]];
    if (L > r * 6) for (const k of dinh) {
      const p = at(k), q = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], t = q[0] * u[0] + q[1] * u[1] + q[2] * u[2];
      if (t > eps * 10 && t < L - eps * 10 && Math.hypot(q[0] - t * u[0], q[1] - t * u[1], q[2] - t * u[2]) < eps * 5) cat.push([t, k]);
    }
    cat.sort((x, y) => x[0] - y[0]);
    const g = Math.abs(u[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    let n1 = [u[1] * g[2] - u[2] * g[1], u[2] * g[0] - u[0] * g[2], u[0] * g[1] - u[1] * g[0]]; const l1 = Math.hypot(...n1); n1 = n1.map((x) => x / l1);
    const n2 = [u[1] * n1[2] - u[2] * n1[1], u[2] * n1[0] - u[0] * n1[2], u[0] * n1[1] - u[1] * n1[0]];
    for (let s = 0; s + 1 < cat.length; s++) {
      const [t0, i] = cat[s], [t1, j] = cat[s + 1];
      if (t1 - t0 < eps * 10) continue;
      const tm = (t0 + t1) / 2, occ = [];
      for (let k = 0; k < 16; k++) { const q = ((k + 0.5) / 16) * 2 * Math.PI, c = Math.cos(q) * r, z = Math.sin(q) * r; occ.push(quan(P, T, [0, 1, 2].map((x) => a[x] + u[x] * tm + n1[x] * c + n2[x] * z)) > 0); }
      const dac = occ.filter(Boolean).length, doi = occ.filter((x, k) => x !== occ[(k + 1) % 16]).length;
      if (dac === 0 || dac === 16 || (doi === 2 && Math.abs(dac - 8) <= 1)) continue;
      out.push({...e, i, j});
    }
  }
  return out;
}
