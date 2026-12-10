// Xưởng gia công phôi thép (nguyên công phay, vát, khoan) và Thẩm định ghi kích thước chuẩn TCVN.
import {prepare, projectAll, I3} from './projector.js';
import {PRESET_JOBS, buildMachinedSolid} from './machining.js';
import {DIM_CHALLENGE, auditDimensions} from './dimcheck.js';
import {CAD_BY_ID} from './models.js';
import {STEPS} from './curriculum_steps.js';
import {prepOf} from './state.js';

export const MACH_OPS_CATALOG = [
  {uid: 'stepL', label: 'Phay bậc trái 30×28', match: (o) => o.k === 'stepL', make: () => ({k: 'stepL', w: 30, h: 28}), conflict: 'chamferL'},
  {uid: 'stepR', label: 'Phay bậc phải 26×24', match: (o) => o.k === 'stepR', make: () => ({k: 'stepR', w: 26, h: 24}), conflict: 'chamferR'},
  {uid: 'slotTop', label: 'Rãnh U đỉnh 36×22', match: (o) => o.k === 'slotTop', make: () => ({k: 'slotTop', w: 36, h: 22})},
  {uid: 'slotBot', label: 'Rãnh thoát đáy 40×12', match: (o) => o.k === 'slotBot', make: () => ({k: 'slotBot', w: 40, h: 12})},
  {uid: 'chamferL', label: 'Vát trái C14×45°', match: (o) => o.k === 'chamferL', make: () => ({k: 'chamferL', c: 14}), conflict: 'stepL'},
  {uid: 'chamferR', label: 'Vát phải C18×45°', match: (o) => o.k === 'chamferR', make: () => ({k: 'chamferR', c: 18}), conflict: 'stepR'},
  {uid: 'drillZ', label: 'Khoan ngang Ø22', match: (o) => o.k === 'drillZ', make: () => ({k: 'drillZ', x: 16, y: 8, d: 22})},
  {uid: 'blindY', label: 'Lỗ tịt đứng Ø16 sâu 24', match: (o) => o.k === 'drillY' && o.blind > 0, make: () => ({k: 'drillY', x: -35, z: 0, d: 16, blind: 24})},
  {uid: 'thruY', label: 'Lỗ xuyên đứng Ø14', match: (o) => o.k === 'drillY' && !o.blind && o.x > 0, make: () => ({k: 'drillY', x: 34, z: 0, d: 14, blind: 0})},
];

export function createLabsMachDim(ctx) {
  const {S, scene, sheet, toast, aud} = ctx;

  function hasMachOp(uid) {
    const it = MACH_OPS_CATALOG.find((x) => x.uid === uid);
    return it ? S.mach.ops.some(it.match) : false;
  }
  function sheetMachined() {
    sheet.set({
      views: S.views, bb: S.bb, name: `Phôi gia công (${S.mach.ops.length} nguyên công)`, material: 'Thép C45',
      dims: S.dims, guides: S.guides, hidden: S.hidden, interactive: true, reveal: S.reveal, axoInset: ctx.lq.currentAxo(),
    });
  }
  function refreshMachining() {
    const solid = buildMachinedSolid(S.mach.stock, S.mach.ops);
    S.mach.prep = prepare(solid);
    scene.setMachined(S.mach.stock, S.mach.ops, S.mach.prep, S.R);
    const V = projectAll(S.mach.prep, S.R);
    S.views = {front: V.front, top: V.top, side: V.side}; S.bb = V.bbox;
    scene.setDrawings(S.views); scene.setBeamBox(S.bb); scene.setRayPoints({front: [], top: [], side: []});
    sheetMachined();
  }
  function toggleMachOp(uid) {
    const it = MACH_OPS_CATALOG.find((x) => x.uid === uid); if (!it) return;
    S.mach.presetId = '';
    const idx = S.mach.ops.findIndex(it.match);
    if (idx >= 0) S.mach.ops.splice(idx, 1);
    else {
      if (it.conflict) { const cf = MACH_OPS_CATALOG.find((x) => x.uid === it.conflict); if (cf) S.mach.ops = S.mach.ops.filter((o) => !cf.match(o)); }
      S.mach.ops.push(it.make());
    }
    aud.mach(); refreshMachining();
  }
  function loadMachPreset(id) {
    const jb = PRESET_JOBS.find((x) => x.id === id) || PRESET_JOBS[0];
    S.mach.presetId = jb.id; S.mach.stock = {...jb.stock}; S.mach.ops = jb.ops.map((o) => ({...o}));
    aud.mach(); refreshMachining();
  }

  function refreshDimCheck() {
    if (S.cadId !== DIM_CHALLENGE.modelId || !S.views || scene.mode !== 'cad') {
      S.cadId = DIM_CHALLENGE.modelId; S.R = I3;
      scene.setCAD(CAD_BY_ID[S.cadId], prepOf(S.cadId), S.R); ctx.lq.computeCAD();
    }
    const au = S.dimCh.audit;
    sheet.set({
      views: S.views, bb: S.bb, name: DIM_CHALLENGE.name, material: 'Thép C45',
      dims: false, guides: false, hidden: true, interactive: false, reveal: {front: 1, top: 1, side: 1},
      dimChallenge: {
        slots: DIM_CHALLENGE.slots, selectedIds: S.dimCh.selectedIds, variantOf: S.dimCh.variantOf,
        badIds: au ? au.issues.map((x) => x.id).filter(Boolean) : [], goodIds: au ? au.goodIds : [],
      },
    });
  }
  function toggleDimSlot(dimId) {
    if (STEPS[S.step].id !== 'kichthuoc') return;
    const slot = DIM_CHALLENGE.slots.find((s) => s.id === dimId); if (!slot) return;
    S.dimCh.audit = null;
    const idx = S.dimCh.selectedIds.indexOf(dimId);
    if (slot.kind === 'dia') {
      if (idx < 0) { S.dimCh.selectedIds.push(dimId); S.dimCh.variantOf[dimId] = slot.variants[0]; }
      else {
        const vi = slot.variants.indexOf(S.dimCh.variantOf[dimId] || slot.variants[0]);
        if (vi + 1 < slot.variants.length) S.dimCh.variantOf[dimId] = slot.variants[vi + 1];
        else S.dimCh.selectedIds.splice(idx, 1);
      }
    } else if (idx >= 0) S.dimCh.selectedIds.splice(idx, 1);
    else S.dimCh.selectedIds.push(dimId);
    aud.click(); refreshDimCheck(); ctx.renderGuide();
  }
  function runDimAudit() {
    const au = auditDimensions(S.dimCh.selectedIds, S.dimCh.variantOf);
    S.dimCh.audit = au; refreshDimCheck(); ctx.renderGuide();
    if (au.ok) aud.ok(); else aud.bad();
    toast(au.ok ? 'Chuẩn TCVN 100%!' : `Phát hiện ${au.issues.length} điểm sai/thiếu theo TCVN`, au.ok ? 'ok' : 'bad');
  }
  function loadDimPreset(mode) {
    if (mode === 'broken') { S.dimCh.selectedIds = [...DIM_CHALLENGE.brokenPreset.on]; S.dimCh.variantOf = {...DIM_CHALLENGE.brokenPreset.variantOf}; S.dimCh.audit = null; refreshDimCheck(); }
    else if (mode === 'empty') { S.dimCh.selectedIds = []; S.dimCh.variantOf = {}; S.dimCh.audit = null; refreshDimCheck(); }
    else if (mode === 'clean') { S.dimCh.selectedIds = DIM_CHALLENGE.slots.filter((s) => s.good).map((s) => s.id); S.dimCh.variantOf = {vdia_t: 'Ø20', hdia_s: 'Ø18'}; runDimAudit(); }
  }

  return {hasMachOp, toggleMachOp, loadMachPreset, refreshMachining, sheetMachined, refreshDimCheck, toggleDimSlot, runDimAudit, loadDimPreset};
}
