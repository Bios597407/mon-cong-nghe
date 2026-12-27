// Bộ máy chiếu tự động cho khối CAD (hộp, lăng trụ, lỗ trụ): tính nét thấy, nét khuất, đường tâm của 3 hình chiếu.
import {
  STEP, RING_R, dot, add, sub, mul, cross, len, norm,
  VIEW, VIEW_KEYS, AXIS, AXV, I3, mat3mul, apply3, applyT, ROT_Y, ROT_X, matKey,
  allOrientations, insideLocal, bboxLocal, prepare, featureEdges,
} from './proj_geom.js';

export {
  VIEW, VIEW_KEYS, I3, mat3mul, apply3, ROT_Y, ROT_X, matKey,
  allOrientations, insideLocal, bboxLocal, prepare, featureEdges,
};

const MARCH = 0.35;
const NUDGE = 0.06;
const COVER = 0.15;

function d2seg(p, a, b) {
  const vx = b[0] - a[0], vy = b[1] - a[1], L2 = vx * vx + vy * vy;
  let t = L2 ? ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / L2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - a[0] - t * vx, p[1] - a[1] - t * vy);
}

export function projectView(prep, R, viewKey) {
  const {S} = prep;
  const {w, U, V} = VIEW[viewKey];
  const inW = (p) => insideLocal(S, applyT(R, p));
  const bb = prep.bbox;
  let maxAlong = -Infinity;
  for (let i = 0; i < 8; i++) {
    const c = apply3(R, [i & 1 ? bb.max[0] : bb.min[0], i & 2 ? bb.max[1] : bb.min[1], i & 4 ? bb.max[2] : bb.min[2]]);
    maxAlong = Math.max(maxAlong, dot(c, w));
  }
  const hidden = (q0) => {
    for (let t = 0.25; ; t += MARCH) {
      const q = add(q0, mul(w, t));
      if (dot(q, w) > maxAlong + 0.5) return false;
      if (inW(q)) return true;
    }
  };
  const P2 = (p) => [dot(p, U), dot(p, V)];

  const tracks = [];
  for (const c of prep.cands) {
    const e = apply3(R, c.e);
    if (Math.abs(dot(e, w)) > 0.995) continue;
    const a = apply3(R, c.a), b = apply3(R, c.b);
    const types = c.smp.map((s) => {
      if (!s.crease) return null;
      const p = apply3(R, s.p), emp = apply3(R, s.emp);
      return hidden(add(p, mul(emp, NUDGE))) ? 'h' : 'v';
    });
    tracks.push({src: `c${c.id}`, a, b, n: c.n, types});
  }
  (S.sub || []).forEach((P, ci) => {
    if (P.k !== 'cyl') return;
    const A = apply3(R, AXV[P.axis]);
    if (Math.abs(dot(A, w)) > 0.995) return;
    const u = norm(cross(A, w));
    const s0l = [...P.c], s1l = [...P.c];
    s0l[AXIS[P.axis]] = P.t[0]; s1l[AXIS[P.axis]] = P.t[1];
    const s0 = apply3(R, s0l), s1 = apply3(R, s1l);
    for (const sg of [1, -1]) {
      const off = mul(u, sg * P.r), a = add(s0, off), b = add(s1, off);
      const L = len(sub(b, a)), n = Math.max(2, Math.ceil(L / STEP));
      const types = [];
      for (let i = 0; i < n; i++) {
        const p = add(a, mul(sub(b, a), (i + 0.5) / n));
        const out = mul(u, sg * RING_R);
        if (!(inW(add(p, out)) && !inW(sub(p, out)))) { types.push(null); continue; }
        types.push(hidden(sub(p, mul(u, sg * NUDGE))) ? 'h' : 'v');
      }
      tracks.push({src: `l${ci}${sg > 0 ? 'p' : 'm'}`, a, b, n, types});
    }
  });

  const runs = (tr, want) => {
    const out = [];
    let i0 = -1;
    for (let i = 0; i <= tr.n; i++) {
      const on = i < tr.n && tr.types[i] === want;
      if (on && i0 < 0) i0 = i;
      if (!on && i0 >= 0) {
        const t0 = i0 === 0 ? 0 : i0 / tr.n, t1 = i === tr.n ? 1 : i / tr.n;
        const p0 = add(tr.a, mul(sub(tr.b, tr.a), t0)), p1 = add(tr.a, mul(sub(tr.b, tr.a), t1));
        out.push({t: want, a: P2(p0), b: P2(p1), p3: [p0, p1], src: tr.src});
        i0 = -1;
      }
    }
    return out;
  };
  const vis = tracks.flatMap((tr) => runs(tr, 'v'));

  const keptH = [];
  for (const tr of tracks) {
    if (!tr.types.includes('h')) continue;
    const t2 = {...tr, types: tr.types.slice()};
    for (let i = 0; i < tr.n; i++) {
      if (t2.types[i] !== 'h') continue;
      const p = P2(add(tr.a, mul(sub(tr.b, tr.a), (i + 0.5) / tr.n)));
      if (vis.some((L) => d2seg(p, L.a, L.b) < COVER) || keptH.some((L) => d2seg(p, L.a, L.b) < COVER)) t2.types[i] = null;
    }
    keptH.push(...runs(t2, 'h'));
  }

  const cen = [];
  (S.sub || []).forEach((P, ci) => {
    if (P.k !== 'cyl') return;
    const A = apply3(R, AXV[P.axis]);
    const cl = [...P.c];
    cl[AXIS[P.axis]] = (P.t[0] + P.t[1]) / 2;
    const c3 = apply3(R, cl), c2 = P2(c3), ext = P.r + 4;
    if (Math.abs(dot(A, w)) > 0.995) {
      cen.push({t: 'c', a: [c2[0] - ext, c2[1]], b: [c2[0] + ext, c2[1]], p3: null, r: P.r, src: `k${ci}`});
      cen.push({t: 'c', a: [c2[0], c2[1] - ext], b: [c2[0], c2[1] + ext], p3: null, r: P.r, src: `k${ci}`});
    } else {
      const h = (P.t[1] - P.t[0]) / 2 + 4;
      cen.push({t: 'c', a: P2(add(c3, mul(A, -h))), b: P2(add(c3, mul(A, h))), p3: null, r: P.r, src: `k${ci}`});
    }
  });

  return [...vis, ...keptH, ...cen];
}

export function bboxWorld(prep, R) {
  const bb = prep.bbox, mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < 8; i++) {
    const c = apply3(R, [i & 1 ? bb.max[0] : bb.min[0], i & 2 ? bb.max[1] : bb.min[1], i & 4 ? bb.max[2] : bb.min[2]]);
    for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], c[k]); mx[k] = Math.max(mx[k], c[k]); }
  }
  return {min: mn, max: mx};
}

export function projectAll(prep, R = I3) {
  return {front: projectView(prep, R, 'front'), top: projectView(prep, R, 'top'), side: projectView(prep, R, 'side'), bbox: bboxWorld(prep, R)};
}

// Hình chiếu đứng phải nói lên hình dạng đặc trưng của vật (chữ L, chữ U, mặt vát…): đo phần hình bao khác với hình chữ nhật, từ 0 đến 1.
function hinhBaoKhuyet(prep, R, n = 22, m = 14) {
  const {min, max} = bboxWorld(prep, R), at = (k, i, c) => min[k] + (max[k] - min[k]) * ((i + 0.5) / c);
  let dac = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) if (insideLocal(prep.S, applyT(R, [at(0, i, n), at(1, j, n), at(2, k, m)]))) { dac++; break; }
  return Math.round((1 - dac / (n * n)) * 50) / 50;
}

export function frontScore(prep, R) {
  const L = projectView(prep, R, 'front');
  let v = 0, h = 0;
  for (const l of L) {
    const d = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]);
    if (l.t === 'v') v += d; else if (l.t === 'h') h += d;
  }
  const kh = hinhBaoKhuyet(prep, R);
  return {v, h, kh, score: v - 1.5 * h + 600 * kh};
}
