// Hình học khối CAD, ma trận xoay 90° & lọc cạnh thật cho bộ máy chiếu vuông góc.
export const STEP = 0.5;
export const RING_R = 0.3;
export const RING_N = 32;

export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export const VIEW = {
  front: {w: [0, 0, 1], U: [1, 0, 0], V: [0, 1, 0]},
  top: {w: [0, 1, 0], U: [1, 0, 0], V: [0, 0, 1]},
  side: {w: [-1, 0, 0], U: [0, 0, 1], V: [0, 1, 0]},
};
export const VIEW_KEYS = ['front', 'top', 'side'];
export const AXIS = {x: 0, y: 1, z: 2};
export const AXV = {x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1]};

export const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
export const mat3mul = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
export const apply3 = (M, p) => [dot(M[0], p), dot(M[1], p), dot(M[2], p)];
export const applyT = (M, p) => [
  M[0][0] * p[0] + M[1][0] * p[1] + M[2][0] * p[2],
  M[0][1] * p[0] + M[1][1] * p[1] + M[2][1] * p[2],
  M[0][2] * p[0] + M[1][2] * p[1] + M[2][2] * p[2],
];
export const ROT_Y = [[0, 0, 1], [0, 1, 0], [-1, 0, 0]];
export const ROT_X = [[1, 0, 0], [0, 0, -1], [0, 1, 0]];
export const matKey = (M) => M.map((r) => r.join(',')).join(';');

export function allOrientations() {
  const out = [], seen = new Set(), q = [I3];
  while (q.length) {
    const M = q.shift(), k = matKey(M);
    if (seen.has(k)) continue;
    seen.add(k); out.push(M);
    q.push(mat3mul(ROT_Y, M), mat3mul(ROT_X, M));
  }
  return out;
}

function inPoly(x, y, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function inPrim(P, p) {
  if (P.k === 'box') return p[0] > P.min[0] && p[0] < P.max[0] && p[1] > P.min[1] && p[1] < P.max[1] && p[2] > P.min[2] && p[2] < P.max[2];
  if (P.k === 'prism') return p[2] > P.z[0] && p[2] < P.z[1] && inPoly(p[0], p[1], P.poly);
  if (P.k === 'cyl') {
    const a = AXIS[P.axis], t = p[a];
    if (t <= P.t[0] || t >= P.t[1]) return false;
    let d2 = 0;
    for (let i = 0; i < 3; i++) if (i !== a) d2 += (p[i] - P.c[i]) ** 2;
    return d2 < P.r * P.r;
  }
  return false;
}
export const insideLocal = (S, p) => S.add.some((P) => inPrim(P, p)) && !(S.sub || []).some((P) => inPrim(P, p));

export function bboxLocal(S) {
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  const put = (p) => { for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], p[i]); mx[i] = Math.max(mx[i], p[i]); } };
  for (const P of S.add) {
    if (P.k === 'box') { put(P.min); put(P.max); }
    else if (P.k === 'prism') for (const [x, y] of P.poly) { put([x, y, P.z[0]]); put([x, y, P.z[1]]); }
  }
  return {min: mn, max: mx};
}

function candidates(S) {
  const segs = [];
  const seg = (a, b, tag) => segs.push({a, b, tag});
  const boxEdges = (mn, mx, tag) => {
    const c = (i, j, k) => [i ? mx[0] : mn[0], j ? mx[1] : mn[1], k ? mx[2] : mn[2]];
    for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) seg(c(0, j, k), c(1, j, k), tag);
    for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) seg(c(i, 0, k), c(i, 1, k), tag);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) seg(c(i, j, 0), c(i, j, 1), tag);
  };
  const all = [...S.add.map((P) => ['+', P]), ...(S.sub || []).map((P) => ['-', P])];
  all.forEach(([sgn, P], pi) => {
    const tag = `${sgn}${pi}`;
    if (P.k === 'box') boxEdges(P.min, P.max, tag);
    else if (P.k === 'prism') {
      const n = P.poly.length;
      for (let i = 0; i < n; i++) {
        const [x0, y0] = P.poly[i], [x1, y1] = P.poly[(i + 1) % n];
        seg([x0, y0, P.z[0]], [x1, y1, P.z[0]], tag);
        seg([x0, y0, P.z[1]], [x1, y1, P.z[1]], tag);
        seg([x0, y0, P.z[0]], [x0, y0, P.z[1]], tag);
      }
    } else if (P.k === 'cyl') {
      const a = AXIS[P.axis], o = [0, 1, 2].filter((i) => i !== a), N = 72;
      for (const t of P.t) {
        for (let i = 0; i < N; i++) {
          const pt = (q) => { const p = [...P.c]; p[a] = t; p[o[0]] += P.r * Math.cos(q); p[o[1]] += P.r * Math.sin(q); return p; };
          seg(pt((i / N) * 2 * Math.PI), pt(((i + 1) / N) * 2 * Math.PI), tag + 'r');
        }
      }
    }
  });
  return segs;
}

function ring(S, p, e) {
  const t = Math.abs(e[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const a = norm(cross(e, t)), b = cross(e, a);
  const occ = [];
  let emp = [0, 0, 0];
  for (let i = 0; i < RING_N; i++) {
    const q = ((i + 0.5) / RING_N) * 2 * Math.PI, d = add(mul(a, Math.cos(q)), mul(b, Math.sin(q)));
    const o = insideLocal(S, add(p, mul(d, RING_R)));
    occ.push(o);
    if (!o) emp = add(emp, d);
  }
  const cnt = occ.filter(Boolean).length;
  let tr = 0;
  for (let i = 0; i < RING_N; i++) if (occ[i] !== occ[(i + 1) % RING_N]) tr++;
  const flat = tr === 2 && Math.abs(cnt - RING_N / 2) <= 1;
  return {crease: cnt > 0 && cnt < RING_N && !flat, emp: len(emp) > 1e-6 ? norm(emp) : [0, 0, 0]};
}

export function prepare(S) {
  const cands = candidates(S).map((c, id) => {
    const d = sub(c.b, c.a), L = len(d), e = norm(d);
    const n = Math.max(2, Math.ceil(L / STEP));
    const smp = [];
    for (let i = 0; i < n; i++) {
      const p = add(c.a, mul(d, (i + 0.5) / n));
      smp.push({p, ...ring(S, p, e)});
    }
    return {id, a: c.a, b: c.b, e, n, smp, tag: c.tag};
  });
  return {S, cands, bbox: bboxLocal(S)};
}

export function featureEdges(prep) {
  const out = [];
  for (const c of prep.cands) {
    let i0 = -1;
    for (let i = 0; i <= c.n; i++) {
      const on = i < c.n && c.smp[i].crease;
      if (on && i0 < 0) i0 = i;
      if (!on && i0 >= 0) {
        const t0 = i0 === 0 ? 0 : i0 / c.n, t1 = i === c.n ? 1 : i / c.n;
        out.push([add(c.a, mul(sub(c.b, c.a), t0)), add(c.a, mul(sub(c.b, c.a), t1))]);
        i0 = -1;
      }
    }
  }
  return out;
}
