// Suy luận ngược vật thể 3D (khối ghép trên lưới) từ bản vẽ 2 hoặc 3 hình chiếu vuông góc.
import {analyze, compareUnits, ckey} from './voxel.js';
import {silhouette2D, isConnected6} from './recon_sil.js';

export {silhouette2D, isConnected6};

const VN = {front: 'hình chiếu đứng', top: 'hình chiếu bằng', side: 'hình chiếu cạnh'};

export function reconstructFromViews(unitViews, {gridSize = 5, maxSolutions = 6, timeoutMs = 180, requireConnected = true} = {}) {
  const S = {
    front: silhouette2D(unitViews.front, gridSize),
    top: silhouette2D(unitViews.top, gridSize),
    side: silhouette2D(unitViews.side, gridSize),
  };
  const active = ['front', 'top', 'side'].filter((v) => !S[v].empty);
  if (active.length < 2) {
    return {status: 'need_more', message: 'Hãy vẽ ít nhất 2 hình chiếu (khép kín đường bao ngoài) để máy suy luận khối 3D.', solutions: []};
  }
  for (const v of active) {
    if (S[v].openLoop) return {status: 'open_loop', view: v, message: `Đường bao trên ${VN[v]} chưa khép kín bằng nét liền đậm, chưa tạo thành miền đặc.`, solutions: []};
    if (S[v].strayOutside > 0) return {status: 'stray', view: v, message: `Trên ${VN[v]} có ${S[v].strayOutside} đoạn nét nằm rời bên ngoài đường bao vật thể.`, solutions: []};
  }

  if (!S.front.empty && !S.top.empty && S.front.spanU !== S.top.spanU) {
    return {status: 'conflict_dim', axis: 'L', message: `Mâu thuẫn chiều dài L: hình chiếu đứng rộng ${S.front.spanU} ô nhưng hình chiếu bằng rộng ${S.top.spanU} ô.`, solutions: []};
  }
  if (!S.front.empty && !S.side.empty && S.front.spanV !== S.side.spanV) {
    return {status: 'conflict_dim', axis: 'H', message: `Mâu thuẫn chiều cao H: hình chiếu đứng cao ${S.front.spanV} ô nhưng hình chiếu cạnh cao ${S.side.spanV} ô.`, solutions: []};
  }
  if (!S.top.empty && !S.side.empty && S.top.spanV !== S.side.spanU) {
    return {status: 'conflict_dim', axis: 'W', message: `Mâu thuẫn chiều rộng W: hình chiếu bằng sâu ${S.top.spanV} ô nhưng hình chiếu cạnh rộng ${S.side.spanU} ô.`, solutions: []};
  }

  const L = !S.front.empty ? S.front.spanU : S.top.spanU;
  const H = !S.front.empty ? S.front.spanV : S.side.spanV;
  const W = !S.top.empty ? S.top.spanV : S.side.spanU;

  const hull = [];
  for (let i = 0; i < L; i++) for (let j = 0; j < H; j++) for (let k = 0; k < W; k++) {
    if (!S.front.empty && !S.front.normOcc.has(`${i},${j}`)) continue;
    if (!S.top.empty && !S.top.normOcc.has(`${i},${k}`)) continue;
    if (!S.side.empty && !S.side.normOcc.has(`${k},${j}`)) continue;
    hull.push([i, j, k]);
  }
  if (!hull.length) return {status: 'conflict_hull', message: 'Ba miền bóng chiếu không có phần giao 3D chung.', solutions: []};

  const rays = [], idxOf = new Map(hull.map((c, idx) => [ckey(...c), idx]));
  const addRays = (view, occ, makeCells) => {
    if (S[view].empty) return;
    for (const uv of occ) {
      const [u, v] = uv.split(',').map(Number);
      const idxs = makeCells(u, v).map((c) => idxOf.get(ckey(...c))).filter((x) => x !== undefined);
      if (!idxs.length) {
        rays.missing = `Mâu thuẫn miền chiếu: ô (${u + 1}, ${v + 1}) trên ${VN[view]} bị rỗng hoàn toàn khi đối chiếu sang hình chiếu kia.`;
        return;
      }
      rays.push(idxs);
    }
  };
  addRays('front', S.front.normOcc || [], (i, j) => Array.from({length: W}, (_, k) => [i, j, k]));
  if (rays.missing) return {status: 'conflict_hull', message: rays.missing, solutions: []};
  addRays('top', S.top.normOcc || [], (i, k) => Array.from({length: H}, (_, j) => [i, j, k]));
  if (rays.missing) return {status: 'conflict_hull', message: rays.missing, solutions: []};
  addRays('side', S.side.normOcc || [], (k, j) => Array.from({length: L}, (_, i) => [i, j, k]));
  if (rays.missing) return {status: 'conflict_hull', message: rays.missing, solutions: []};

  const matchesTarget = (cells) => {
    if (requireConnected && !isConnected6(cells)) return false;
    const A = analyze(cells);
    if (!A.bb) return false;
    return active.every((v) => compareUnits(A.norm[v], S[v].normUnits).ok);
  };

  const parent = hull.map((_, i) => i);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const unite = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[a] = b; };

  const forcedZero = new Set();
  const applyNoEdgeConstraint = (view, uSpan, vSpan, depthSpan, getCell) => {
    if (S[view].empty) return;
    const U = S[view].normUnits;
    for (let u = 0; u <= uSpan; u++) for (let v = 0; v < vSpan; v++) {
      if (U.has(`${u},${v},${u},${v + 1}`)) continue;
      for (let d = 0; d < depthSpan; d++) {
        const i1 = idxOf.get(ckey(...getCell(u - 1, v, d))), i2 = idxOf.get(ckey(...getCell(u, v, d)));
        if (i1 !== undefined && i2 !== undefined) unite(i1, i2);
        else if (i1 !== undefined) forcedZero.add(i1);
        else if (i2 !== undefined) forcedZero.add(i2);
      }
    }
    for (let u = 0; u < uSpan; u++) for (let v = 0; v <= vSpan; v++) {
      if (U.has(`${u},${v},${u + 1},${v}`)) continue;
      for (let d = 0; d < depthSpan; d++) {
        const i1 = idxOf.get(ckey(...getCell(u, v - 1, d))), i2 = idxOf.get(ckey(...getCell(u, v, d)));
        if (i1 !== undefined && i2 !== undefined) unite(i1, i2);
        else if (i1 !== undefined) forcedZero.add(i1);
        else if (i2 !== undefined) forcedZero.add(i2);
      }
    }
  };
  applyNoEdgeConstraint('front', L, H, W, (i, j, k) => [i, j, k]);
  applyNoEdgeConstraint('top', L, W, H, (i, k, j) => [i, j, k]);
  applyNoEdgeConstraint('side', W, H, L, (k, j, i) => [i, j, k]);

  const compMap = new Map();
  for (let i = 0; i < hull.length; i++) {
    const r = find(i);
    if (!compMap.has(r)) compMap.set(r, []);
    compMap.get(r).push(i);
  }
  const comps = [...compMap.values()];
  const compOf = new Int32Array(hull.length);
  comps.forEach((arr, ci) => arr.forEach((idx) => { compOf[idx] = ci; }));
  const state = new Int8Array(comps.length).fill(-1);
  for (const z of forcedZero) state[compOf[z]] = 0;

  const rayComps = rays.map((idxs) => [...new Set(idxs.map((x) => compOf[x]))]);
  const propagate = (st) => {
    let changed = true;
    while (changed) {
      changed = false;
      for (const rc of rayComps) {
        let ones = 0, unk = -1, nUnk = 0;
        for (const c of rc) {
          if (st[c] === 1) { ones++; break; }
          if (st[c] === -1) { unk = c; nUnk++; }
        }
        if (ones > 0) continue;
        if (nUnk === 0) return false;
        if (nUnk === 1) { st[unk] = 1; changed = true; }
      }
    }
    return true;
  };

  const solutions = [], tStart = Date.now();
  let timedOut = false;
  if (propagate(state)) {
    const free = [];
    for (let c = 0; c < comps.length; c++) if (state[c] === -1) free.push(c);
    free.sort((a, b) => comps[b].length - comps[a].length);
    const dfs = (pos, st) => {
      if (solutions.length >= maxSolutions) return;
      if (Date.now() - tStart > timeoutMs) { timedOut = true; return; }
      while (pos < free.length && st[free[pos]] !== -1) pos++;
      if (pos >= free.length) {
        const chosen = [];
        for (let c = 0; c < comps.length; c++) if (st[c] === 1) for (const idx of comps[c]) chosen.push(hull[idx]);
        if (chosen.length && matchesTarget(chosen)) solutions.push(chosen);
        return;
      }
      const c = free[pos];
      for (const val of [1, 0]) {
        const next = st.slice();
        next[c] = val;
        if (propagate(next)) dfs(pos + 1, next);
        if (solutions.length >= maxSolutions || timedOut) return;
      }
    };
    dfs(0, state);
  }

  const ox = Math.floor((gridSize - L) / 2), oz = Math.floor((gridSize - W) / 2);
  const centerSol = (cells) => cells.map(([i, j, k]) => [i + ox, j, k + oz]);
  if (!solutions.length) {
    return {
      status: 'conflict_lines', hull: centerSol(hull),
      message: 'Không có vật thể 3D liền khối nào thoả mãn đồng thời các nét liền và nét đứt đã vẽ. Đang hiện khối bao giao tối đa để đối chiếu.',
      solutions: [],
    };
  }
  const centered = solutions.map(centerSol);
  if (centered.length === 1) {
    return {status: 'unique', message: `Xác định duy nhất 1 vật thể (${centered[0].length} khối, kích thước ${L} × ${W} × ${H} ô).`, solutions: centered};
  }
  return {status: 'ambiguous', message: `Bản vẽ mơ hồ: có ít nhất ${centered.length} vật thể 3D khác nhau cùng khớp các hình chiếu này! Bấm từng nghiệm để so sánh.`, solutions: centered};
}
