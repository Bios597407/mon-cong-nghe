// Khung HTML gốc, khởi tạo trạng thái S, cache chuẩn bị hình học & tính hướng chiếu chính tối ưu.
import {prepare, allOrientations, frontScore, I3} from './projector.js';
import {DEFAULT_STOCK, PRESET_JOBS} from './machining.js';
import {DIM_CHALLENGE} from './dimcheck.js';
import {CAD_BY_ID} from './models.js';
import {STORE} from './curriculum_steps.js';

export const APP_HTML = `
<div class="cv" id="cv">
  <nav class="cv-tabs" id="vlTabs" aria-label="Các chặng của bài"><div class="cv-tools vl-tools"><button class="cv-util vl-util help" id="helpBtn" type="button">❓ Chú giải</button></div></nav>
  <section class="cv-stage cv-card" aria-label="Cảnh 3D">
    <canvas id="gl" role="img" tabindex="0" aria-label="Cảnh 3D: hộp ba mặt phẳng chiếu P1, P2, P3 và vật thể cơ khí. Kéo chuột hoặc chạm để xoay, cuộn để thu phóng."></canvas>
    <div class="cv-ov tl" id="ovL"></div>
    <div class="cv-ov tr" id="ovR"></div>
    <div class="cv-pin" id="pin3d"></div>
    <div class="cv-zc" id="zc3d"></div>
    <div class="cv-coach" id="coach"></div>
    <div class="cv-toast" id="toast" role="status" aria-live="polite"></div>
  </section>
  <section class="cv-paper cv-card" aria-label="Bản vẽ kĩ thuật">
    <div class="cv-ph" id="ph"><h3>Bản vẽ kĩ thuật · A4</h3></div>
    <div class="cv-sw"><div class="cv-sb" id="sheet"></div><div class="cv-zc" id="zcA4"></div></div>
    <div class="cv-leg" id="legBar">
      <span data-tip="Đường bao hoặc cạnh nhìn thấy trực tiếp không bị che khuất"><svg viewBox="0 0 28 8"><line x1="1" y1="4" x2="27" y2="4" stroke="#111827" stroke-width="2.4"/></svg>Nét liền: thấy</span>
      <span data-tip="Cạnh hoặc mặt lỗ nằm khuất phía sau vật thể theo hướng nhìn"><svg viewBox="0 0 28 8"><line x1="1" y1="4" x2="27" y2="4" stroke="#475569" stroke-width="1.4" stroke-dasharray="5 3"/></svg>Nét đứt: khuất</span>
      <span data-tip="Đường trục tâm của lỗ trụ tròn hoặc trục đối xứng"><svg viewBox="0 0 28 8"><line x1="1" y1="4" x2="27" y2="4" stroke="#b45309" stroke-width="1" stroke-dasharray="9 2 2 2"/></svg>Gạch chấm: tâm</span>
    </div>
  </section>
  <section class="cv-guide cv-card" id="guide" aria-live="polite"></section>
</div>
<div class="cv-drop" id="dropHint">Thả file 3D (.stl, .obj, .glb) hoặc ảnh bản vẽ vào đây</div>
<div class="cv-qrmodal" id="qrModal"><div class="cv-qrcard" id="qrCard"></div></div>
<div class="cv-qrmodal" id="helpModal"><div class="cv-helpcard" id="helpCard"></div></div>
<div class="cv-htip" id="hoverTip"></div>
<input type="file" id="in3d" accept=".stl,.obj,.glb,.gltf" hidden>
<input type="file" id="inImg" accept="image/*" hidden>`;

export function createInitialState() {
  return {
    step: 0, cadId: 'gia-chu-l', R: I3, views: null, bb: null,
    unfold: 0, unfoldGoal: 0, xray: 0, rays: true, hidden: true, dims: false, guides: false,
    reveal: {front: 0, top: 0, side: 0}, beam: null, shone: {front: false, top: false, side: false},
    focus: null, sel: null, quiz: null,
    cells: new Set(), tool: 'add', undo: [], hoverCell: null, ch: 0, chs: null, customChallenge: null,
    custom3D: null, recon: {res: null, solIdx: 0, bgImage: null, gridSize: 4, vecMsg: ''},
    cut: {plane: 'front', pos: 0, mode: 'full', labelOff: (() => {
      const def = {front: [[0, 0], [0, 0]], top: [[0, 0], [0, 0]], side: [[0, 0], [0, 0]]};
      try { const raw = JSON.parse(localStorage.getItem('cvg:cut-labels:v1') || 'null'); if (raw && raw.front && raw.top && raw.side) return raw; } catch {}
      return def;
    })()},
    teach: {title: 'Bài kiểm tra 15 phút · Hình chiếu vuông góc', school: '', cls: '10A1', type: 'draw', miss: 'top'},
    axoOn: false, axoMode: 'iso', axoHidden: false, axoQuizAns: null,
    mach: {presetId: 'chi-tiet-khoan-vat', stock: {...DEFAULT_STOCK}, ops: PRESET_JOBS[1].ops.map((o) => ({...o})), prep: null},
    dimCh: {selectedIds: [...DIM_CHALLENGE.brokenPreset.on], variantOf: {...DIM_CHALLENGE.brokenPreset.variantOf}, audit: null},
    slicer: {data: null, progress: 0.45, playing: false, showSheet: true, source: 'cad'},
    arena: {host: null, state: null, player: null, roomCode: '', studentName: 'Học sinh 1', pack: [], idx: 0, score: 0, answered: {}},
    tipsOn: true, viewMenu: false, pan3d: false, speed: 1, soundOn: true, labels3dOn: true,
    layout: (() => { try { return localStorage.getItem('cvg:layout') || 'both'; } catch { return 'both'; } })(),
    lowSpec: (() => {
      try { const saved = localStorage.getItem('cvg:lowspec'); if (saved !== null) return saved === '1'; } catch {}
      return !!(typeof navigator !== 'undefined' && navigator.deviceMemory && navigator.deviceMemory <= 4);
    })(),
    prog: (() => { try { return JSON.parse(localStorage.getItem(STORE) || '{}'); } catch { return {}; } })(),
    visited: new Set([0]),
  };
}

export const prepCache = {};
export const bestCache = {};
export const prepOf = (id) => prepCache[id] || (prepCache[id] = prepare(CAD_BY_ID[id].solid));
export const saveProg = (S) => { try { localStorage.setItem(STORE, JSON.stringify(S.prog)); } catch {} };

export function bestScore(id) {
  if (bestCache[id]) return Promise.resolve(bestCache[id]);
  const prep = prepOf(id), O = allOrientations();
  let best = -Infinity, bestR = I3, i = 0;
  return new Promise((ok) => {
    const tick = () => {
      const t0 = performance.now();
      while (i < O.length && performance.now() - t0 < 25) {
        const s = frontScore(prep, O[i]).score;
        if (s > best + 1) { /* bằng điểm thì giữ tư thế ban đầu của vật */ best = s; bestR = O[i]; }
        i++;
      }
      if (i < O.length) setTimeout(tick, 0);
      else { bestCache[id] = {best, R: bestR}; ok(bestCache[id]); }
    };
    tick();
  });
}
