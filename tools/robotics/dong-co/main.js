import {E, pressure, liftIn, liftEx, strokeIdx, STROKES, cycleWork, otto, coTiaLua} from './kin.js';
import {UNITS, ORDER} from './cum.js';
import {createAssembly} from '../kit/lap.js';
import {mountCalloutsOverlay, syncCalloutsOverlay} from '../kit/callouts_ui.js';
import {runEngineSelfCheck} from './lecture_data.js';
import {STUDIO_CSS} from './studio_css.js';
import {createStrokeWheel, createPVIndicator, createValvePressureHud} from './charts_hud.js';
import {createWaveAudio} from './wave_audio.js';
import {ENGINE_VIEWS, getEngineCallouts} from './callouts3d.js';
import {createEngineStage} from './engine_stage.js';
import {SHELL_HTML, buildPV, ENGINE_STEPS, BUOC, renderTopBarHtml, renderGuideHtml, renderPaperShellHtml, renderInspectorHtml} from './engine_panel.js';

const vn = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');
const vnInt = (x) => Math.round(x).toLocaleString('vi-VN');
const mod = (a, m) => ((a % m) + m) % m;

document.head.insertAdjacentHTML('beforeend', `<style>${STUDIO_CSS}</style>`);
document.getElementById('app').innerHTML = SHELL_HTML;

const S = {
  psi: 345, rpm: 20, eps: 9.0, play: true, auto: true, spark: true, real: false, knock: false,
  holdStroke: false, sys: null, mode: 'cut', xrayOn: false, view: 'whole', tab: 'cockpit',
  step: 0, goc: 'whole', doneSteps: new Set([0]), quizAns: {}, a4Open: new Set(),
  insp: 'pitong', labels: true, labelsOn: true, audio: false, lowSpec: false,
  stalled: false, coast: 0, gasK: 1, W: 0, imep: 0, T: 0,
};

const $ = (id) => document.getElementById(id);
const [stageEl, topEl, guideEl, bodyEl, helpOv] = ['vlStage', 'vlTabs', 'vlGuide', 'vlBody', 'helpOv'].map($);
const aud = createWaveAudio();
let wheelHud = null, pvHud = null, vpHud = null;
const updateMetrics = () => { const r = cycleWork({eps: S.eps, spark: S.spark}); S.W = S.knock ? r.W * 0.72 : r.W; S.imep = r.imep; };

const stg = createEngineStage(stageEl, $('cv'), (part) => {
  if (!part) return; // bấm chỗ trống thì giữ nguyên chi tiết đang soi
  aud.click();
  if (lap.on) { if (lap.has(part)) lap.click(part); return; }
  soi(part);
}, (d) => { S.play = false; S.stalled = false; S.psi = mod(S.psi + d, 720); if ($('pause')?.classList.contains('on')) renderGuide(); });
// soi một chi tiết: đang ở thẻ khác thì mở thẻ có khung soi
function soi(id) { S.insp = id; if (S.tab !== 'cockpit') { S.tab = 'cockpit'; renderTop(); renderPaper(); } else veSoi(); }
let soiCu = ''; function veSoi() { const ib = $('engInspBody'), h = renderInspectorHtml(S.insp, S, vn, vnInt); if (ib && (h !== soiCu || !ib.childElementCount)) { soiCu = h; ib.innerHTML = h; } }

const lap = createAssembly({
  units: UNITS, order: ORDER, title: 'Lắp ráp 15 cụm chi tiết', kicker: 'Thứ tự & lối vào dụng cụ',
  io: {pose: stg.posePart, ghost: (id, g) => stg.ghostPart(id, g), flash: stg.eng.flash, done: () => aud.stepDone()},
  exit: () => { lap.stop(); stg.eng.hideFx(false); nhin('whole'); renderAll(); },
});

const ov = mountCalloutsOverlay(stageEl, (op, val) => {
  aud.click();
  if (op === 'play') S.play = !S.play;
  else if (op === 'xray') S.mode = S.mode === 'glass' ? 'cut' : 'glass';
  else if (op === 'labels') S.labels = !S.labels;
  else if (op === 'inspect') soi(val);
  else if (op === 'view') nhin(val);
  else if (op === 'mode') S.mode = val;
  else if (op === 'spark') { S.spark = !S.spark; S.stalled = false; S.coast = S.spark ? 0 : 12; updateMetrics(); }
  else if (op === 'real') S.real = !S.real;
  else if (op === 'stroke') { S.psi = Number(val) + 25; S.play = false; S.stalled = false; }
  S.auto = S.play; S.xrayOn = S.mode === 'glass'; S.labelsOn = S.labels;
  if (S.goc === 'xich' && (op === 'mode' || op === 'real' || op === 'stroke')) nhin(op === 'real' ? 'pha' : 'whole'); // các nút này cần nhìn mặt cắt phía trước
  stg.eng.look(S.mode, S.sys);
  renderGuide();
});

function nhin(k) { S.goc = S.view = k; stg.focus(k); }
function goStep(i, tuKhung) {
  const n = Math.max(0, Math.min(ENGINE_STEPS.length - 1, i)), b = BUOC[n];
  if (lap.on) { lap.stop(); stg.eng.hideFx(false); }
  S.step = n; S.doneSteps.add(n); Object.assign(S, {sys: null, stalled: false, spark: true, real: false, knock: false}, b.dat); updateMetrics(); S.tab = b.bang; nhin(b.nhin); renderAll();
  if (!tuKhung) window.BGShell?.update?.(n); // báo bước đang học cho phim hướng dẫn và màn hình giáo viên
}

function renderTop() { topEl.innerHTML = renderTopBarHtml(S); } function renderGuide() { guideEl.innerHTML = renderGuideHtml(S); }
function renderPaper() {
  bodyEl.innerHTML = renderPaperShellHtml(S, vn, vnInt);
  wheelHud = pvHud = vpHud = null;
  if (S.tab === 'cockpit') {
    const c = {chart: '#f8f6f2', line: '#dcd6cc', or: '#e3562a'};
    wheelHud = createStrokeWheel(document.getElementById('svgWheel'), '#18202c', (deg) => { S.psi = deg; S.play = false; renderGuide(); });
    pvHud = createPVIndicator(document.getElementById('svgPV'), 190, 126, c);
    vpHud = createValvePressureHud(document.getElementById('svgVP'), 190, 126, c);
  }
}
function renderAll() { S.auto = S.play; S.xrayOn = S.mode === 'glass'; S.labelsOn = S.labels; renderTop(); renderGuide(); renderPaper(); stg.eng.look(S.mode, S.sys); }

function updateHud() {
  const ch = strokeIdx(S.psi), st = STROKES[ch], psi = Math.round(mod(S.psi, 720));
  const li = liftIn(S.psi, S.real) * E.lift * 1000, le = liftEx(S.psi, S.real) * E.lift * 1000;
  const pow = S.play && S.spark ? (S.W * (S.rpm / 120)) / 1000 : 0;
  const sl = document.getElementById('slPsi'), out = document.getElementById('outPsi');
  if (sl && document.activeElement !== sl) sl.value = String(psi);
  if (out) out.textContent = `${psi}°`;
  if (S.tab !== 'cockpit') return;
  if ((S.T - (updateHud.t || 0)) > 0.15 || S.T < updateHud.t) { updateHud.t = S.T; veSoi(); }
  const set = (id, txt) => { const el = document.getElementById(id); if (el && el.textContent !== txt) el.textContent = txt; };
  set('hudStroke', st.t); set('hudAng', `${psi}°`);
  set('hudValves', `${li > 0.1 ? `Nạp ${vn(li, 1)}` : 'Đóng'} / ${le > 0.1 ? `Thải ${vn(le, 1)}` : 'Đóng'}`);
  set('hudSpk', !S.spark ? 'Đã tắt' : coTiaLua(psi) ? 'ĐANG BẬT ⚡' : S.knock ? 'Kích nổ!' : 'Chưa bật');
  set('hudW', `${vn(S.W, 1)} J`); set('hudPow', `${vn(pow, 2)} kW · ${vn(S.imep, 1)} bar`);
  set('hudEta', `${Math.round(otto(S.eps) * 100)} %`);
  wheelHud?.update(psi, st.c);
  const pv = buildPV(S.psi, S.eps, S.spark, vn, S.knock);
  pvHud?.update(pv.d, pv.cx, pv.cy, st.c, pv.peak);
  vpHud?.update(psi, S.real, S.eps, S.spark, S.knock, (a) => pressure(a, {eps: S.eps, spark: S.spark, knock: S.knock}), liftIn, liftEx);
}

topEl.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'helpBtn') { helpOv.classList.add('on'); return; }
  if (b.dataset.tab) { S.tab = b.dataset.tab; renderTop(); renderPaper(); return; }
  if (b.dataset.act === 'audio') { S.audio = !S.audio; aud.setOn(S.audio); renderTop(); }
  else if (b.dataset.act === 'low') { S.lowSpec = !S.lowSpec; stg.setQuality(S.lowSpec); renderTop(); }
  else if (b.dataset.act === 'asm') {
    if (lap.on) { lap.stop(); stg.eng.hideFx(false); nhin('whole'); }
    else { S.play = false; S.sys = null; S.mode = 'cut'; stg.eng.hideFx(true); lap.start(); stg.focus('asm'); }
    renderAll();
  }
});

guideEl.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  aud.click();
  if (b.dataset.step != null) { goStep(Number(b.dataset.step)); return; }
  if (b.dataset.q != null) { const qi = Number(b.dataset.q); S.quizAns[S.step] = qi; if (qi === ENGINE_STEPS[S.step]?.ask?.a) aud.stepDone(); renderGuide(); return; }
  const act = b.dataset.act;
  if (act === 'play') { S.play = !S.play; if (S.play && S.stalled) { S.stalled = false; S.spark = true; } }
  else if (act === 'prevK') { S.psi = mod((strokeIdx(S.psi) - 1) * 180 + 25, 720); S.play = false; }
  else if (act === 'nextK') { S.psi = mod((strokeIdx(S.psi) + 1) * 180 + 25, 720); S.play = false; }
  else if (act === 'knock') { S.knock = !S.knock; updateMetrics(); if (S.knock) aud.alarm(); }
  else if (act === 'reset') { Object.assign(S, {psi: 345, rpm: 20, eps: 9.0, play: true, spark: true, real: false, knock: false, sys: null, mode: 'cut', stalled: false}); updateMetrics(); nhin('whole'); renderAll(); return; }
  renderGuide();
});

guideEl.addEventListener('input', (e) => {
  if (e.target.id === 'slPsi') { S.psi = Number(e.target.value); S.play = false; document.getElementById('outPsi').textContent = `${Math.round(S.psi)}°`; }
  else if (e.target.id === 'slRpm') { S.rpm = Number(e.target.value); document.getElementById('outRpm').textContent = `${S.rpm} vg/ph`; }
  else if (e.target.id === 'slEps') { S.eps = Number(e.target.value); S.knock = S.eps >= 11.2; updateMetrics(); document.getElementById('outEps').textContent = vn(S.eps, 1); }
});

bodyEl.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.sys != null) { S.sys = b.dataset.sys || null; stg.eng.look(S.mode, S.sys); renderPaper(); }
  else if (b.dataset.act === 'print') { window.print(); }
  else if (b.dataset.qa) {
    const [qi, oi, ans] = b.dataset.qa.split(':').map(Number);
    b.parentElement.querySelectorAll('button').forEach((x, idx) => x.classList.toggle('ok', idx === ans) || x.classList.toggle('bad', idx === oi && oi !== ans));
    if (oi === ans) { S.a4Open.add(qi); b.closest('.eng-qitem')?.classList.add('open'); aud.stepDone(); }
  }
});

helpOv.onclick = (e) => { if (e.target === helpOv || e.target.id === 'helpClose') helpOv.classList.remove('on'); };
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input:not([type=range]),textarea,select')) return; // đang gõ chữ thì không chạy phím tắt
  if (e.code === 'Space') { e.preventDefault(); S.play = !S.play; renderGuide(); }
  else if (['1', '2', '3', '4'].includes(e.key)) { S.psi = (Number(e.key) - 1) * 180 + 25; S.play = false; renderGuide(); }
});

updateMetrics(); renderAll();
window.BGShell?.mount({
  id: 'dong-co-4-ki', title: 'Động cơ xăng 4 kì · Wave Alpha 110', subject: 'Công nghệ 11',
  steps: ENGINE_STEPS.map((s) => ({t: s.t, note: s.d, ask: s.ask || null})),
  go: (i) => goStep(i, true), end: () => {},
});

let lastTs = performance.now();
function loop(ts) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (ts - lastTs) / 1000), prevCh = strokeIdx(S.psi);
  lastTs = ts; S.T += dt;
  if (lap.on) { lap.step(dt); lap.draw(); } else if (S.play && !S.stalled) {
    const speed = S.spark ? S.rpm : S.rpm * Math.max(0, S.coast / 12);
    S.psi = mod(S.psi + speed * 6 * dt, 720);
    if (!S.spark) {
      S.coast = Math.max(0, S.coast - dt * 1.4);
      if (S.coast <= 0) { S.stalled = true; S.play = false; renderGuide(); }
    }
  }
  const curCh = strokeIdx(S.psi);
  if (S.play && !lap.on && prevCh !== curCh) {
    if (curCh === 2 && S.spark) aud.fire(S.rpm, S.knock);
    else if (!S.spark) aud.coastTick(S.rpm);
  }
  stg.eng.update(S);
  stg.frame(S, lap.on, dt);
  S.auto = S.play; S.xrayOn = S.mode === 'glass'; S.labelsOn = S.labels;
  syncCalloutsOverlay(ov, S, stg.toScreen, stageEl.getBoundingClientRect(), () => getEngineCallouts(S, lap.on));
  updateHud();
}
requestAnimationFrame(loop);

window.ENGINE = S;
window.ENGINE_VIEWS = ENGINE_VIEWS;
window.SIM_SHOWN = true;
window.LIVE = {step: goStep, S, man: stg.toScreen};
if (new URLSearchParams(location.search).has('kiemthu')) { console.log(JSON.stringify(runEngineSelfCheck())); }
