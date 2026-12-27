// Phương pháp hình chiếu vuông góc · Công nghệ 10 · Studio chia đôi: cảnh 3D & tờ A4 kĩ thuật (hình chiếu: TCVN 7582-2, ghi kích thước: TCVN 7583-1).
import {decodeCells} from './teacher.js';
import {CAD_BY_ID, CHALLENGES, VIEW_NAME} from './models.js';
import {createScene3D} from './scene3d.js';
import {createSheet} from './sheet.js';
import {STUDIO_CSS} from './studio_css.js';
import {mountProjCallouts, syncProjCallouts} from './callouts3d_proj.js';
import {createProjAudio} from './proj_audio.js';
import {STEPS, CHANG, stepIdx} from './curriculum_steps.js';
import {APP_HTML, createInitialState, prepOf} from './state.js';
import {createTopbarUI} from './topbar_ui.js';
import {createLinkQuiz} from './link_quiz.js';
import {createVoxWorkshop} from './vox_workshop.js';
import {createTutorLogic} from './tutor_logic.js';
import {createTutorChallenge} from './tutor_challenge.js';
import {createLabsMachDim} from './labs_mach_dim.js';
import {createLabsSliceCut} from './labs_slice_cut.js';
import {createIoReconStl} from './io_recon_stl.js';
import {createArenaQrUI} from './arena_qr_ui.js';
import {createGuideRenderer} from './guide_adv.js';
import {createActions} from './actions.js';
import {bindInteractions} from './interactions3d.js';
import {createSelfTest} from './self_test.js';

const style = document.createElement('style'); style.textContent = STUDIO_CSS; document.head.appendChild(style);
document.getElementById('app').innerHTML = APP_HTML;
const $ = (id) => document.getElementById(id);
const canvas = $('gl'), stageEl = $('cv').querySelector('.cv-stage'), coach = $('coach');
const S = createInitialState(), aud = createProjAudio(), scene = createScene3D(canvas);
if (S.lowSpec) scene.setLowSpec(true);
const projOv = mountProjCallouts(stageEl);

let toastT = 0, coachAt = null, getDrag = () => null, FRAMES = 0, lastNow = 0;
function toast(msg, kind = '') { const t = $('toast'); t.textContent = msg; t.className = `cv-toast on ${kind}`; clearTimeout(toastT); toastT = setTimeout(() => { t.className = 'cv-toast'; }, 2600); }
function setCoach(text, p3) { coachAt = text ? p3 : null; coach.textContent = text || ''; coach.style.display = text ? 'block' : 'none'; }
function placeCoach() { if (!coachAt) return; const [x, y] = scene.toScreen(coachAt), r = stageEl.getBoundingClientRect(); coach.style.left = `${x - r.left}px`; coach.style.top = `${y - r.top}px`; }

const ctx = {$, S, scene, canvas, toast, aud, setCoach, CHALLENGES, DIR: {front: 'A · từ trước tới', top: 'B · từ trên xuống', side: 'C · từ trái sang'}, setDragRef: (fn) => { getDrag = fn; }};
ctx.sheet = createSheet($('sheet'), {
  onHover: (h) => ctx.lq.onSheetHover(h),
  onTap: (h) => ctx.lq.onSheetTap(h),
  onDimClick: (dimId) => ctx.md.toggleDimSlot(dimId),
  onTip: (msg, cx, cy) => ctx.ui.showHoverTip(msg, cx, cy),
  onZoom: () => { const l = $('zlabA4'); if (l) l.textContent = `${Math.round(ctx.sheet.zoom * 100)}%`; },
  onDraw: () => { if (S.chs) { S.chs.fb = null; S.chs.tutor = null; scene.setTutor(null); scene.highlight3(null); ctx.sheet.setFeedback(null); } },
  onMultiDraw: () => ctx.io.runReconstruct(),
  onCutPosDrag: (pos) => ctx.sc.setCutPos(pos),
  onCutLabelDrag: (idx, dx, dy) => ctx.sc.setCutLabelOff(idx, dx, dy),
});

ctx.ui = createTopbarUI(ctx);
ctx.renderTabs = ctx.ui.renderTabs;
ctx.lq = createLinkQuiz(ctx);
ctx.vox = createVoxWorkshop(ctx);
ctx.tu = createTutorLogic(ctx);
ctx.chal = createTutorChallenge(ctx);
ctx.md = createLabsMachDim(ctx);
ctx.sc = createLabsSliceCut(ctx);
ctx.io = createIoReconStl(ctx);
ctx.ar = createArenaQrUI(ctx);
ctx.renderGuide = createGuideRenderer(ctx);
const {enter, act} = createActions(ctx);
ctx.enter = enter; ctx.act = act;
bindInteractions(ctx);

new ResizeObserver(() => { const r = stageEl.getBoundingClientRect(); scene.resize(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height))); }).observe(stageEl);

function stepAnim(now) {
  const dt = Math.min(0.1, lastNow ? (now - lastNow) / 1000 : 1 / 60); lastNow = now;
  let anim = ctx.lq.tickBeam(now);
  const d = getDrag();
  if (Math.abs(S.unfoldGoal - S.unfold) > 0.05 && !(d && d.plane)) {
    S.unfold += (S.unfoldGoal - S.unfold) * (1 - Math.exp(-dt * 7 * (S.speed || 1)));
    if (Math.abs(S.unfoldGoal - S.unfold) < 0.1) S.unfold = S.unfoldGoal;
    anim = true; if (STEPS[S.step].id === 'trai') ctx.renderGuide();
  }
  if (STEPS[S.step].id === 'in3d' && S.slicer.playing && S.slicer.data) {
    S.slicer.progress = Math.min(1, S.slicer.progress + dt * 0.12 * (S.speed || 1));
    ctx.sc.refreshSlicerVisuals(false);
    const sr = $('sliceRange');
    if (sr) {
      sr.value = Math.round(S.slicer.progress * 100);
      const curL = Math.min(S.slicer.data.layerCount, Math.floor(S.slicer.progress * S.slicer.data.layerCount) + 1);
      const lb = sr.closest('.cv-sl'); if (lb) lb.firstChild.textContent = `Tiến độ đắp lớp ${Math.round(S.slicer.progress * 100)}% (Lớp ${curL}/${S.slicer.data.layerCount}) `;
    }
    if (S.slicer.progress >= 1) { S.slicer.playing = false; aud.ok(); ctx.renderGuide(); toast('Đã đắp xong 20/20 lớp in 3D!', 'ok'); }
    anim = true;
  }
  return anim;
}

function loop(now) {
  FRAMES++;
  const anim = stepAnim(now), v = scene.vis;
  v.unfold = S.unfold; v.xray = S.xray; v.rays = S.rays; v.focus = S.focus; v.hidden = S.hidden; v.reveal = S.reveal;
  scene.frame(anim || !!coachAt);
  syncProjCallouts(projOv, S, scene, STEPS[S.step].id);
  placeCoach();
  requestAnimationFrame(loop);
}

ctx.getFrames = () => FRAMES;
ctx.stepAnim = stepAnim;
const stTest = createSelfTest(ctx);

const q = new URLSearchParams(location.search);
scene.setCAD(CAD_BY_ID[S.cadId], prepOf(S.cadId), S.R); ctx.lq.computeCAD();
let startStep = Math.max(0, Math.min(STEPS.length - 1, (+q.get('buoc') || 1) - 1));
if (q.has('id')) { const byId = stepIdx(q.get('id')); if (byId >= 0) startStep = byId; }
if (q.has('de')) {
  const dec = decodeCells(q.get('de'));
  if (dec) { CHALLENGES[0] = {...CHALLENGES[0], name: 'Đề của Giáo viên', type: dec.type, miss: dec.miss, title: dec.type === 'draw' ? `Vẽ ${VIEW_NAME[dec.miss]}` : 'Dựng lại vật thể', cells: dec.cells}; S.ch = 0; startStep = stepIdx('thuthach'); }
}
if (q.has('thu')) S.ch = Math.max(0, Math.min(11, +q.get('thu') - 1));
ctx.ui.applyLayoutClass(); enter(startStep, true);
if (q.has('phong')) ctx.ar.startArenaPlayer(q.get('phong'), q.get('ten') || 'Học sinh');
requestAnimationFrame(loop);

if (window.BGShell?.mount) {
  try {
    window.BGShell.mount({
      id: 'hinh-chieu-vuong-goc', title: 'Phương pháp hình chiếu vuông góc', subject: 'Công nghệ 10', variant: 'pho-thong',
      steps: STEPS.map((s) => ({t: s.t, note: CHANG[s.c], ask: s.ask})), go: (i) => enter(i, true),
      objectives: [
        'Trình bày được nguyên lí phương pháp hình chiếu vuông góc theo góc chiếu thứ nhất (TCVN 7582-2:2006).',
        'Xác định được vị trí, hướng chiếu, hình chiếu trục đo, mặt cắt – hình cắt và quy tắc ghi kích thước TCVN.',
        'Đọc, vẽ, gia công phôi ảo, cắt lớp in 3D và suy luận hai chiều giữa bản vẽ 2D và vật thể 3D.',
      ],
      credit: 'Bộ môn Công nghệ 10 · Thiết kế & Vẽ kĩ thuật. Hình chiếu do máy tính trực tiếp từ hình khối theo TCVN 7582-2 / ISO 128.',
    });
    window.BGShell.update(S.step);
  } catch (e) { console.error(e); }
}
window.CV = {S, enter, act, scene, sheet: ctx.sheet};
stTest.bootUrlModes(q);
