// Trích miền bóng 2D từ các nét vẽ đơn vị và kiểm tra liên thông 6 mặt trên lưới 3D.
import {ckey} from './voxel.js';

export function silhouette2D(unitMap, G = 5) {
  if (!unitMap || !unitMap.size) return {empty: true};
  const hWall = new Set(), vWall = new Set();
  for (const [k, t] of unitMap) {
    if (t !== 'v') continue;
    const [u0, v0, u1, v1] = k.split(',').map(Number);
    if (v0 === v1) hWall.add(`${Math.min(u0, u1)},${v0}`);
    else vWall.add(`${u0},${Math.min(v0, v1)}`);
  }
  const out = new Set(['-1,-1']), q = [[-1, -1]];
  const tryGo = (u, v) => {
    if (u < -1 || u > G || v < -1 || v > G) return;
    const key = `${u},${v}`;
    if (!out.has(key)) { out.add(key); q.push([u, v]); }
  };
  while (q.length) {
    const [u, v] = q.shift();
    if (!vWall.has(`${u + 1},${v}`)) tryGo(u + 1, v);
    if (!vWall.has(`${u},${v}`)) tryGo(u - 1, v);
    if (!hWall.has(`${u},${v + 1}`)) tryGo(u, v + 1);
    if (!hWall.has(`${u},${v}`)) tryGo(u, v - 1);
  }
  const cells = [];
  let uMin = Infinity, uMax = -Infinity, vMin = Infinity, vMax = -Infinity;
  for (let u = 0; u < G; u++) for (let v = 0; v < G; v++) {
    if (!out.has(`${u},${v}`)) {
      cells.push([u, v]);
      uMin = Math.min(uMin, u); uMax = Math.max(uMax, u);
      vMin = Math.min(vMin, v); vMax = Math.max(vMax, v);
    }
  }
  if (!cells.length) {
    return {empty: false, openLoop: true, cells: [], spanU: 0, spanV: 0, normUnits: new Map(), normOcc: new Set()};
  }
  const normOcc = new Set(cells.map(([u, v]) => `${u - uMin},${v - vMin}`));
  const normUnits = new Map();
  let strayOutside = 0;
  for (const [k, t] of unitMap) {
    const [a, b, c, d] = k.split(',').map(Number);
    const na = a - uMin, nb = b - vMin, nc = c - uMin, nd = d - vMin;
    normUnits.set(`${na},${nb},${nc},${nd}`, t);
    const u0 = Math.min(na, nc), v0 = Math.min(nb, nd);
    const adj = nb === nd
      ? normOcc.has(`${u0},${v0}`) || normOcc.has(`${u0},${v0 - 1}`)
      : normOcc.has(`${u0},${v0}`) || normOcc.has(`${u0 - 1},${v0}`);
    if (!adj) strayOutside++;
  }
  return {
    empty: false, openLoop: false, strayOutside,
    uMin, vMin, spanU: uMax - uMin + 1, spanV: vMax - vMin + 1,
    normOcc, normUnits,
  };
}

export function isConnected6(cells) {
  if (cells.length <= 1) return true;
  const set = new Set(cells.map((c) => ckey(...c)));
  const seen = new Set([ckey(...cells[0])]);
  const q = [cells[0]];
  const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  while (q.length) {
    const [i, j, k] = q.shift();
    for (const [di, dj, dk] of dirs) {
      const key = `${i + di},${j + dj},${k + dk}`;
      if (set.has(key) && !seen.has(key)) { seen.add(key); q.push([i + di, j + dj, k + dk]); }
    }
  }
  return seen.size === cells.length;
}
