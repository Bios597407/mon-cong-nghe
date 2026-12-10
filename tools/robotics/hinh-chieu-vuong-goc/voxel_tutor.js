// Hằng số lưới khối ghép 5×5×5 (20 mm/ô) & Bộ giải thích Gia sư từng đoạn đơn vị trên bản vẽ.
export const N = 5;
export const UNIT = 20;
export const ckey = (i, j, k) => `${i},${j},${k}`;
export const parseKey = (s) => s.split(',').map(Number);

export const gx = (i) => (i - N / 2) * UNIT;
export const gy = (j) => (j - N / 2) * UNIT;
export const gz = (k) => (k - N / 2) * UNIT;

const creaseQ = (a, b, c, d) => {
  const n = a + b + c + d;
  return n === 1 || n === 3 || (n === 2 && ((a && d) || (b && c)));
};

export function explainUnit(A, view, nkey) {
  if (!A.bb) return {edges: [], edge: null, hidden: false, occ: [], cols: [false, false], ray: null};
  const has = (i, j, k) => A.set.has(ckey(i, j, k));
  const [a, b, c, d] = nkey.split(',').map(Number);
  const off = {front: [A.gmin[0], A.gmin[1]], top: [A.gmin[0], A.gmin[2]], side: [A.gmin[2], A.gmin[1]]}[view];
  const u0 = Math.min(a, c) + off[0], v0 = Math.min(b, d) + off[1], horiz = b === d;
  const dAx = view === 'front' ? 2 : view === 'top' ? 1 : 0;
  const lo = A.gmin[dAx] - 1, hi = A.gmax[dAx] + 2;
  const edges = [];
  for (let t = lo; t <= hi; t++) {
    let q, a3, b3;
    if (view === 'front') {
      if (horiz) { const i = u0, j = v0, k = t; q = [has(i, j - 1, k - 1), has(i, j, k - 1), has(i, j - 1, k), has(i, j, k)]; a3 = [gx(i), gy(j), gz(k)]; b3 = [gx(i + 1), gy(j), gz(k)]; }
      else { const i = u0, j = v0, k = t; q = [has(i - 1, j, k - 1), has(i, j, k - 1), has(i - 1, j, k), has(i, j, k)]; a3 = [gx(i), gy(j), gz(k)]; b3 = [gx(i), gy(j + 1), gz(k)]; }
    } else if (view === 'top') {
      if (horiz) { const i = u0, k = v0, j = t; q = [has(i, j - 1, k - 1), has(i, j, k - 1), has(i, j - 1, k), has(i, j, k)]; a3 = [gx(i), gy(j), gz(k)]; b3 = [gx(i + 1), gy(j), gz(k)]; }
      else { const i = u0, k = v0, j = t; q = [has(i - 1, j - 1, k), has(i, j - 1, k), has(i - 1, j, k), has(i, j, k)]; a3 = [gx(i), gy(j), gz(k)]; b3 = [gx(i), gy(j), gz(k + 1)]; }
    } else {
      if (horiz) { const k = u0, j = v0, i = t; q = [has(i - 1, j - 1, k), has(i, j - 1, k), has(i - 1, j, k), has(i, j, k)]; a3 = [gx(i), gy(j), gz(k)]; b3 = [gx(i), gy(j), gz(k + 1)]; }
      else { const k = u0, j = v0, i = t; q = [has(i - 1, j, k - 1), has(i, j, k - 1), has(i - 1, j, k), has(i, j, k)]; a3 = [gx(i), gy(j), gz(k)]; b3 = [gx(i), gy(j + 1), gz(k)]; }
    }
    if (creaseQ(...q)) edges.push({d: t, a3, b3});
  }
  edges.sort((p, r) => (view === 'side' ? p.d - r.d : r.d - p.d));
  const colCells = (side) => {
    const out = [];
    for (let t = A.gmin[dAx]; t <= A.gmax[dAx]; t++) {
      let cell;
      if (view === 'front') cell = horiz ? [u0, v0 - 1 + side, t] : [u0 - 1 + side, v0, t];
      else if (view === 'top') cell = horiz ? [u0, t, v0 - 1 + side] : [u0 - 1 + side, t, v0];
      else cell = horiz ? [t, v0 - 1 + side, u0] : [t, v0, u0 - 1 + side];
      if (has(...cell)) out.push(cell);
    }
    return out;
  };
  const c0 = colCells(0), c1 = colCells(1);
  const e = edges[0] || null;
  const inFront = (cell) => (view === 'front' ? cell[2] >= e.d : view === 'top' ? cell[1] >= e.d : cell[0] <= e.d - 1);
  const occ = e ? [...c0.filter(inFront), ...c1.filter(inFront)] : [];
  const hidden = !!e && c0.some(inFront) && c1.some(inFront);
  let ray = null;
  if (e) {
    const m = [(e.a3[0] + e.b3[0]) / 2, (e.a3[1] + e.b3[1]) / 2, (e.a3[2] + e.b3[2]) / 2];
    const w = {front: [0, 0, 1], top: [0, 1, 0], side: [-1, 0, 0]}[view];
    const far = view === 'front' ? A.bb.max[2] + 30 - m[2] : view === 'top' ? A.bb.max[1] + 30 - m[1] : m[0] - (A.bb.min[0] - 30);
    let len = far;
    if (hidden) {
      const lim = occ.map((cl) => (view === 'front' ? gz(cl[2] + 1) - m[2] : view === 'top' ? gy(cl[1] + 1) - m[1] : m[0] - gx(cl[0])));
      len = Math.max(...lim);
    }
    ray = {a: m, b: [m[0] + w[0] * len, m[1] + w[1] * len, m[2] + w[2] * len], blocked: hidden};
  }
  return {edges, edge: e, hidden, occ, cols: [c0.length > 0, c1.length > 0], ray};
}
