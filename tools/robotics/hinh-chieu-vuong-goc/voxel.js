// Khối lập phương ghép (Xưởng khối, Thử thách): tính 3 hình chiếu CHÍNH XÁC trên lưới, không lấy mẫu.
import {N, UNIT, ckey, parseKey, gx, gy, gz, explainUnit} from './voxel_tutor.js';

export {N, UNIT, ckey, parseKey, gx, gy, gz, explainUnit};

export function analyze(cells) {
  const S = new Set(cells.map((c) => (Array.isArray(c) ? ckey(...c) : c)));
  const list = [...S].map(parseKey);
  const has = (i, j, k) => S.has(ckey(i, j, k));
  const empty = {front: new Map(), top: new Map(), side: new Map()};
  if (!list.length) return {cells: list, unit: empty, lines: {front: [], top: [], side: []}, edges3: [], bb: null, norm: empty};
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (const c of list) for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], c[a]); mx[a] = Math.max(mx[a], c[a]); }

  const fK = new Map(), tJ = new Map(), sI = new Map();
  for (const [i, j, k] of list) {
    const a = `${i},${j}`, b = `${i},${k}`, c = `${k},${j}`;
    fK.set(a, Math.max(fK.get(a) ?? -Infinity, k));
    tJ.set(b, Math.max(tJ.get(b) ?? -Infinity, j));
    sI.set(c, Math.min(sI.get(c) ?? Infinity, i));
  }
  const occF = (i, j, d) => (fK.get(`${i},${j}`) ?? -Infinity) >= d;
  const occT = (i, k, d) => (tJ.get(`${i},${k}`) ?? -Infinity) >= d;
  const occS = (k, j, d) => (sI.get(`${k},${j}`) ?? Infinity) <= d - 1;

  const unit = {front: new Map(), top: new Map(), side: new Map()};
  const put = (view, u0, v0, u1, v1, t) => {
    const m = unit[view], key = `${u0},${v0},${u1},${v1}`;
    if (m.get(key) !== 'v') m.set(key, t);
  };
  const crease = (a, b, c, d) => {
    const n = a + b + c + d;
    return n === 1 || n === 3 || (n === 2 && ((a && d) || (b && c)));
  };
  const edges3 = [];

  for (let i = mn[0]; i <= mx[0]; i++) for (let j = mn[1]; j <= mx[1] + 1; j++) for (let k = mn[2]; k <= mx[2] + 1; k++) {
    if (!crease(has(i, j - 1, k - 1), has(i, j, k - 1), has(i, j - 1, k), has(i, j, k))) continue;
    edges3.push([[gx(i), gy(j), gz(k)], [gx(i + 1), gy(j), gz(k)]]);
    put('front', i, j, i + 1, j, occF(i, j - 1, k) && occF(i, j, k) ? 'h' : 'v');
    put('top', i, k, i + 1, k, occT(i, k - 1, j) && occT(i, k, j) ? 'h' : 'v');
  }
  for (let j = mn[1]; j <= mx[1]; j++) for (let i = mn[0]; i <= mx[0] + 1; i++) for (let k = mn[2]; k <= mx[2] + 1; k++) {
    if (!crease(has(i - 1, j, k - 1), has(i, j, k - 1), has(i - 1, j, k), has(i, j, k))) continue;
    edges3.push([[gx(i), gy(j), gz(k)], [gx(i), gy(j + 1), gz(k)]]);
    put('front', i, j, i, j + 1, occF(i - 1, j, k) && occF(i, j, k) ? 'h' : 'v');
    put('side', k, j, k, j + 1, occS(k - 1, j, i) && occS(k, j, i) ? 'h' : 'v');
  }
  for (let k = mn[2]; k <= mx[2]; k++) for (let i = mn[0]; i <= mx[0] + 1; i++) for (let j = mn[1]; j <= mx[1] + 1; j++) {
    if (!crease(has(i - 1, j - 1, k), has(i, j - 1, k), has(i - 1, j, k), has(i, j, k))) continue;
    edges3.push([[gx(i), gy(j), gz(k)], [gx(i), gy(j), gz(k + 1)]]);
    put('top', i, k, i, k + 1, occT(i - 1, k, j) && occT(i, k, j) ? 'h' : 'v');
    put('side', k, j, k + 1, j, occS(k, j - 1, i) && occS(k, j, i) ? 'h' : 'v');
  }

  const off = {front: [mn[0], mn[1]], top: [mn[0], mn[2]], side: [mn[2], mn[1]]};
  const nrm = {};
  for (const v of ['front', 'top', 'side']) {
    nrm[v] = new Map();
    const [ou, ov] = off[v];
    for (const [k, t] of unit[v]) { const [a, b, c, d] = k.split(',').map(Number); nrm[v].set(`${a - ou},${b - ov},${c - ou},${d - ov}`, t); }
  }

  const toW = {front: (u, v) => [gx(u), gy(v)], top: (u, v) => [gx(u), gz(v)], side: (u, v) => [gz(u), gy(v)]};
  const lines = {};
  for (const v of ['front', 'top', 'side']) lines[v] = mergeUnits(unit[v]).map((s) => ({t: s.t, a: toW[v](s.u0, s.v0), b: toW[v](s.u1, s.v1), p3: null, src: null}));

  const bb = {min: [gx(mn[0]), gy(mn[1]), gz(mn[2])], max: [gx(mx[0] + 1), gy(mx[1] + 1), gz(mx[2] + 1)]};
  return {cells: list, unit, norm: nrm, lines, edges3, bb, gmin: mn, gmax: mx, set: S};
}

export function mergeUnits(m) {
  const H = new Map(), Vt = new Map();
  for (const [k, t] of m) {
    const [u0, v0, u1, v1] = k.split(',').map(Number);
    if (v0 === v1) { const g = `${v0}|${t}`; if (!H.has(g)) H.set(g, []); H.get(g).push(Math.min(u0, u1)); }
    else { const g = `${u0}|${t}`; if (!Vt.has(g)) Vt.set(g, []); Vt.get(g).push(Math.min(v0, v1)); }
  }
  const out = [];
  for (const [g, arr] of H) {
    const [v, t] = g.split('|'); arr.sort((a, b) => a - b);
    let s = arr[0], p = arr[0];
    for (let i = 1; i <= arr.length; i++) {
      if (i < arr.length && arr[i] === p + 1) { p = arr[i]; continue; }
      out.push({t, u0: s, v0: +v, u1: p + 1, v1: +v}); if (i < arr.length) { s = arr[i]; p = arr[i]; }
    }
  }
  for (const [g, arr] of Vt) {
    const [u, t] = g.split('|'); arr.sort((a, b) => a - b);
    let s = arr[0], p = arr[0];
    for (let i = 1; i <= arr.length; i++) {
      if (i < arr.length && arr[i] === p + 1) { p = arr[i]; continue; }
      out.push({t, u0: +u, v0: s, u1: +u, v1: p + 1}); if (i < arr.length) { s = arr[i]; p = arr[i]; }
    }
  }
  return out;
}

export function toUnits(segs) {
  const m = new Map();
  for (const s of segs) {
    if (s.v0 === s.v1) { const a = Math.min(s.u0, s.u1), b = Math.max(s.u0, s.u1); for (let u = a; u < b; u++) { const k = `${u},${s.v0},${u + 1},${s.v0}`; if (m.get(k) !== 'v') m.set(k, s.t); } }
    else if (s.u0 === s.u1) { const a = Math.min(s.v0, s.v1), b = Math.max(s.v0, s.v1); for (let v = a; v < b; v++) { const k = `${s.u0},${v},${s.u0},${v + 1}`; if (m.get(k) !== 'v') m.set(k, s.t); } }
  }
  return m;
}

export function compareUnits(student, target) {
  const right = [], wrongType = [], extra = [], missing = [];
  for (const [k, t] of student) { const tt = target.get(k); if (tt === undefined) extra.push(k); else if (tt !== t) wrongType.push(k); else right.push(k); }
  for (const [k] of target) if (!student.has(k)) missing.push(k);
  return {ok: !wrongType.length && !extra.length && !missing.length, right, wrongType, extra, missing};
}

export function sameViews(a, b) {
  return ['front', 'top', 'side'].every((v) => compareUnits(a.norm[v], b.norm[v]).ok);
}

export function box(i0, i1, j0, j1, k0, k1) {
  const out = [];
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) out.push([i, j, k]);
  return out;
}
export const without = (cells, rm) => { const R = new Set(rm.map((c) => ckey(...c))); return cells.filter((c) => !R.has(ckey(...c))); };
export const union = (...parts) => { const m = new Map(); for (const p of parts) for (const c of p) m.set(ckey(...c), c); return [...m.values()]; };
