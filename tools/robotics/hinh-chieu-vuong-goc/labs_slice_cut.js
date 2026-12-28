// Mô-đun Dao cắt ảo (Hình cắt A–A / B–B / C–C) và Cắt lớp Z-Slicer + Đầu phun In 3D.
import {prepare, projectAll} from './projector.js';
import {CUT_DEF, computeSectionResult} from './section.js';
import {buildMachinedSolid} from './machining.js';
import {sliceObjectZ, samplePrintState} from './slicer3d.js';
import {CAD_BY_ID} from './models.js';
import {prepOf} from './state.js';

export function createLabsSliceCut(ctx) {
  const {S, scene, sheet} = ctx;
  let lastSliceLayer = -1;

  function refreshSlicerVisuals(forceSheet = false) {
    if (!S.slicer.data) return;
    const st3d = samplePrintState(S.slicer.data, S.slicer.progress);
    scene.setPrint3D(st3d);
    if (forceSheet || st3d.layerIdx !== lastSliceLayer) {
      lastSliceLayer = st3d.layerIdx;
      const nm = S.slicer.source === 'mach' ? 'Phôi gia công' : CAD_BY_ID[S.cadId].name;
      sheet.set({
        views: S.slicer.showSheet ? {front: [], top: [], side: []} : S.views, bb: S.bb,
        name: `${nm} · Z-Slicer (${S.slicer.data.layerCount} lớp)`, material: 'Nhựa PLA (In 3D)',
        dims: !S.slicer.showSheet, guides: false, hidden: true, interactive: false, reveal: {front: 1, top: 1, side: 1},
        sliceSheet: S.slicer.showSheet ? {layers: S.slicer.data.layers, bbox: S.bb, activeIdx: st3d.layerIdx} : null,
      });
    }
  }

  function rebuildSlicer() {
    let prep;
    if (S.slicer.source === 'mach') {
      if (!S.mach.prep) S.mach.prep = prepare(buildMachinedSolid(S.mach.stock, S.mach.ops));
      prep = S.mach.prep;
      scene.setMachined(S.mach.stock, S.mach.ops, prep, S.R);
      const V = projectAll(prep, S.R);
      S.views = {front: V.front, top: V.top, side: V.side}; S.bb = V.bbox;
      scene.setDrawings(S.views); scene.setBeamBox(S.bb);
    } else {
      prep = prepOf(S.cadId);
      scene.setCAD(CAD_BY_ID[S.cadId], prep, S.R);
      ctx.lq.computeCAD();
    }
    S.slicer.data = sliceObjectZ({prep, R: S.R, bbox: S.bb, layerCount: 20});
    lastSliceLayer = -1;
    refreshSlicerVisuals(true);
  }

  function refreshSection() {
    const prep = prepOf(S.cadId), def = CUT_DEF[S.cut.plane], ax = def.axis;
    S.cut.pos = Math.max(S.bb.min[ax] + 2, Math.min(S.bb.max[ax] - 2, S.cut.pos));
    const res = computeSectionResult({prep, R: S.R, baseViews: S.views, bbox: S.bb, planeKey: S.cut.plane, pos: S.cut.pos, mode: S.cut.mode});
    if (S.dims && res.cutMark?.code === 'B') res.cutMark.a[0] -= 11; // chừa chỗ cho kích thước chiều cao
    scene.setSection3D({planeKey: S.cut.plane, pos: S.cut.pos, hatch3D: res.hatch3D, contour3D: res.contour3D});
    scene.setDrawings(res.views);
    sheet.set({
      views: res.views, hatch: res.hatch, cutMark: res.cutMark ? {...res.cutMark, labelOff: S.cut.labelOff[S.cut.plane]} : null,
      viewLabels: {[S.cut.plane]: `${def.code}–${def.code} · ${res.title}`},
      bb: S.bb, name: `${CAD_BY_ID[S.cadId].name} (${res.title})`, material: 'Thép (gạch 45°)',
      dims: S.dims, guides: S.guides, hidden: true, interactive: false, reveal: S.reveal,
    });
  }

  function setCutPos(pos) {
    S.cut.pos = Math.round(pos);
    refreshSection();
    const cr = ctx.$('cutRange');
    if (cr) {
      cr.value = Math.round(S.cut.pos);
      const lb = cr.closest('.cv-sl');
      if (lb) lb.firstChild.textContent = `${CUT_DEF[S.cut.plane].label} · vị trí ${Math.round(S.cut.pos)} mm `;
    }
  }

  const saveCutLabels = () => { try { localStorage.setItem('cvg:cut-labels:v1', JSON.stringify(S.cut.labelOff)); } catch {} };

  function setCutLabelOff(idx, dx, dy) {
    const clamp = (v) => Math.max(-180, Math.min(180, Math.round(v * 10) / 10));
    S.cut.labelOff[S.cut.plane][idx] = [clamp(dx), clamp(dy)];
    saveCutLabels();
    refreshSection();
  }

  function resetCutLabels() {
    S.cut.labelOff[S.cut.plane] = [[0, 0], [0, 0]];
    saveCutLabels();
    refreshSection();
  }

  return {rebuildSlicer, refreshSlicerVisuals, refreshSection, setCutPos, setCutLabelOff, resetCutLabels};
}
