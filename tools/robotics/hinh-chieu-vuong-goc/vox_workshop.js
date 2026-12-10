// Xưởng ghép khối 5×5×5: đặt/gỡ khối, hoàn tác và đồng bộ 3 hình chiếu tức thì.
import {analyze, ckey, N, UNIT} from './voxel.js';
import {VK, STEPS} from './curriculum_steps.js';

export function createVoxWorkshop(ctx) {
  const {S, scene, sheet, aud} = ctx;
  const analysisNow = () => analyze([...S.cells]);

  function refreshBuild(opts = {}) {
    const A = analysisNow();
    scene.setVoxels(A, {plateOn: true, ghostTarget: opts.ghostTarget || null});
    scene.setDrawings(A.lines);
    if (A.bb) scene.setBeamBox(A.bb);
    const pts = {front: [], top: [], side: []};
    if (A.edges3.length) {
      const seen = new Map();
      for (const [a, b] of A.edges3) for (const p of [a, b]) { const k = p.join(','); if (!seen.has(k)) seen.set(k, p); }
      const arr = [...seen.values()], st = Math.max(1, Math.floor(arr.length / 10));
      for (const v of VK) pts[v] = arr.filter((_, i) => i % st === 0).slice(0, 10);
    }
    scene.setRayPoints(pts);
    return A;
  }

  function sheetBuild(A) {
    sheet.set({views: A.lines, bb: A.bb, name: 'Vật ghép từ khối', material: 'Gỗ', dims: S.dims, guides: S.guides, hidden: S.hidden, interactive: false, reveal: S.reveal, axoInset: ctx.lq.currentAxo()});
  }

  function loadSample(cells, push = true) {
    if (push) S.undo.push([...S.cells]);
    S.cells = new Set(cells.map((c) => ckey(...c)));
  }

  function afterEdit() {
    const st = STEPS[S.step];
    if (st.id === 'xuong' || st.id === 'taode') { sheetBuild(refreshBuild()); ctx.renderGuide(); }
    else if (st.id === 'thuthach' && S.chs && S.chs.c.type === 'build') {
      refreshBuild({ghostTarget: S.chs.hint >= 2 ? S.chs.A.cells : null});
      S.chs.fb = null; S.chs.tutor = null;
      scene.setTutor(null); scene.highlight3(null);
      ctx.chal.sheetChallenge(); ctx.renderGuide();
    }
  }

  function editCell(cell, add) {
    const k = ckey(...cell);
    if (add === S.cells.has(k)) return;
    S.undo.push([...S.cells]); if (S.undo.length > 60) S.undo.shift();
    if (add) S.cells.add(k); else S.cells.delete(k);
    aud.block(add);
    afterEdit();
  }

  const inGrid = (c) => c.every((x) => x >= 0 && x < N);
  function buildTarget(hit, remove) {
    if (!hit) return null;
    if (hit.part === 'vox') {
      if (remove) return {cell: hit.cell, add: false};
      const n = hit.normal.map((x) => Math.round(x));
      const c = [hit.cell[0] + n[0], hit.cell[1] + n[1], hit.cell[2] + n[2]];
      return inGrid(c) && !S.cells.has(ckey(...c)) ? {cell: c, add: true} : null;
    }
    if (hit.part === 'plate' && !remove) {
      const c = [Math.floor(hit.point[0] / UNIT + N / 2), 0, Math.floor(hit.point[2] / UNIT + N / 2)];
      return inGrid(c) && !S.cells.has(ckey(...c)) ? {cell: c, add: true} : null;
    }
    return null;
  }

  const building = () => {
    const id = STEPS[S.step].id;
    return id === 'xuong' || id === 'taode' || (id === 'thuthach' && S.chs && S.chs.c.type === 'build');
  };

  return {analysisNow, refreshBuild, sheetBuild, loadSample, editCell, afterEdit, buildTarget, building};
}
