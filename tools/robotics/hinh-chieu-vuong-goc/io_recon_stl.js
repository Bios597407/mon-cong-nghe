// Nhập/xuất STL-OBJ-GLB 3D, quét ảnh bản vẽ tự động bắt nét & suy luận ngược 2D → 3D.
import {meshProjectAll} from './meshproj.js';
import {loadMeshFile, exportBinarySTL} from './import3d.js';
import {reconstructFromViews} from './reconstruct.js';
import {autoVectorizeImageUrl} from './vectorizer.js';
import {analyze, UNIT, toUnits, mergeUnits} from './voxel.js';
import {CAD_BY_ID, SAMPLES} from './models.js';
import {I3} from './projector.js';
import {STEPS, stepIdx} from './curriculum_steps.js';
import {prepOf} from './state.js';

export function createIoReconStl(ctx) {
  const {S, scene, sheet, toast} = ctx;

  function applyReconSolution() {
    const res = S.recon.res, cells = res?.solutions?.[S.recon.solIdx] || res?.hull || [];
    const A = analyze(cells);
    scene.setVoxels(A, {plateOn: true});
    scene.setDrawings(A.lines);
    if (A.bb) scene.setBeamBox(A.bb);
    scene.setRayPoints({front: [], top: [], side: []});
  }

  function runReconstruct(fromDraw = true) {
    const gs = S.recon.gridSize || 4, md = sheet.multiDrawing;
    const uViews = {front: toUnits(md.front || []), top: toUnits(md.top || []), side: toUnits(md.side || [])};
    S.recon.res = reconstructFromViews(uViews, {gridSize: gs, maxSolutions: 6});
    S.recon.solIdx = 0;
    applyReconSolution();
    if (!fromDraw) {
      const span = gs * UNIT, bb = {min: [-span / 2, -span / 2, -span / 2], max: [span / 2, span / 2, span / 2]};
      sheet.set({
        views: {front: [], top: [], side: []}, bb, name: 'Suy luận từ bản vẽ → 3D', material: 'Tự suy luận',
        dims: false, guides: true, hidden: true, interactive: false, multiGrid: {size: gs}, bgImage: S.recon.bgImage, reveal: {front: 1, top: 1, side: 1},
      });
    }
    ctx.renderGuide();
  }

  function loadReconPreset(kind) {
    S.recon.gridSize = 4;
    if (kind === 'chu-l' || kind === 'ham') {
      const sample = SAMPLES.find((s) => s.id === kind) || SAMPLES[1], A = analyze(sample.cells);
      sheet.setMultiDrawing({front: mergeUnits(A.norm.front), top: mergeUnits(A.norm.top), side: mergeUnits(A.norm.side)});
    } else if (kind === 'ambig') {
      const lA = analyze([[0, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0], [1, 1, 0]]);
      sheet.setMultiDrawing({front: mergeUnits(lA.norm.front), top: mergeUnits(lA.norm.top), side: []});
    } else if (kind === 'conflict') {
      const a3 = analyze([[0, 0, 0], [1, 0, 0], [2, 0, 0]]), a2 = analyze([[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1]]);
      sheet.setMultiDrawing({front: mergeUnits(a3.norm.front), top: mergeUnits(a2.norm.top), side: []});
    }
    runReconstruct(false);
  }

  async function handleImageVectorize(dataUrl) {
    S.recon.bgImage = dataUrl;
    if (STEPS[S.step].id !== 'suyluan') ctx.enter(stepIdx('suyluan'));
    try {
      const vec = await autoVectorizeImageUrl(dataUrl, S.recon.gridSize || 4);
      S.recon.vecMsg = vec.msg;
      if (vec.ok) sheet.setMultiDrawing(vec.multi);
      runReconstruct(false);
      toast(vec.ok ? `Đã tự bắt ${vec.total} nét & dựng khối 3D!` : vec.msg, vec.ok ? 'ok' : '');
    } catch {
      S.recon.vecMsg = 'Đã đặt ảnh nền mờ để đồ lại bằng tay.';
      runReconstruct(false);
    }
  }

  function makeDemoShadedDrawingDataUrl(sampleId = 'ham') {
    const sample = SAMPLES.find((s) => s.id === sampleId) || SAMPLES[3], A = analyze(sample.cells);
    const cv = document.createElement('canvas'); cv.width = 560; cv.height = 420;
    const g = cv.getContext('2d'), grad = g.createLinearGradient(0, 0, 560, 420);
    grad.addColorStop(0, '#fcfbf7'); grad.addColorStop(0.55, '#ebe7dd'); grad.addColorStop(1, '#c9c3b5');
    g.fillStyle = grad; g.fillRect(0, 0, 560, 420);
    const cell = 48, spanY = A.gmax[1] - A.gmin[1] + 1;
    const drawV = (segs, x0, y0, flipV) => {
      for (const s of segs) {
        g.save(); g.strokeStyle = s.t === 'h' ? '#27272a' : '#09090b'; g.lineWidth = s.t === 'h' ? 2.6 : 3.4;
        if (s.t === 'h') g.setLineDash([8, 7]);
        g.beginPath(); g.moveTo(x0 + s.u0 * cell, flipV ? y0 + (spanY - s.v0) * cell : y0 + s.v0 * cell);
        g.lineTo(x0 + s.u1 * cell, flipV ? y0 + (spanY - s.v1) * cell : y0 + s.v1 * cell); g.stroke(); g.restore();
      }
    };
    drawV(mergeUnits(A.norm.front), 56, 40, true); drawV(mergeUnits(A.norm.top), 56, 212, false); drawV(mergeUnits(A.norm.side), 292, 40, true);
    return cv.toDataURL('image/png');
  }

  function refreshImport3D() {
    if (S.custom3D) {
      const cm = S.custom3D;
      scene.setCustomMesh(cm.geometry, cm.prep, S.R);
      const V = meshProjectAll(cm.prep, S.R);
      S.views = {front: V.front, top: V.top, side: V.side}; S.bb = V.bbox;
      scene.setDrawings(S.views); scene.setBeamBox(S.bb); scene.setRayPoints({front: [], top: [], side: []});
      sheet.set({views: S.views, bb: S.bb, name: `${cm.name} (${cm.ext})`, material: 'Nhập 3D', dims: S.dims, guides: S.guides, hidden: S.hidden, interactive: false, reveal: S.reveal});
    } else {
      scene.setCAD(CAD_BY_ID[S.cadId], prepOf(S.cadId), S.R);
      ctx.lq.computeCAD(); ctx.lq.sheetCAD();
    }
  }

  async function handleFile3D(file) {
    try {
      toast('Đang đọc và hàn lưới 3D…');
      const loaded = await loadMeshFile(file);
      S.custom3D = loaded; S.R = I3;
      if (STEPS[S.step].id !== 'nhap3d') ctx.enter(stepIdx('nhap3d'));
      else { refreshImport3D(); ctx.renderGuide(); }
      toast(`Đã nhập ${loaded.name}.${loaded.ext} (${loaded.tris} tam giác)`, 'ok');
    } catch (err) { toast(err.message || 'Không đọc được file 3D', 'bad'); }
  }

  function downloadCurrentSTL() {
    const buf = exportBinarySTL(scene.obj), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([buf], {type: 'application/octet-stream'}));
    a.download = `${S.custom3D?.name || S.cadId || 'vat-the'}.stl`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Đã xuất file .stl (có thể mở trong phần mềm CAD hoặc máy in 3D)', 'ok');
  }

  return {handleImageVectorize, makeDemoShadedDrawingDataUrl, refreshImport3D, handleFile3D, downloadCurrentSTL, loadReconPreset, runReconstruct, applyReconSolution};
}
