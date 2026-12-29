// Giao diện Split-Studio Phòng Lab số 9: Chuyên đề Học tập Công nghệ 11 (7 Không gian Cơ khí 3D Độc lập · Đồng bộ tức thì 1:1 3D ⇄ 2D).
import {STATION_PHASES, PART_INFO, PREDICTIONS, CD_QUIZ, GOC, CASES} from './chuyende_db.js';
import {pedalWaveFromProg, computeProjectState, computeCncState, computePrint3dState, LAYER_RANGE} from './kinematics_cd.js';
import {cdAudio} from './cd_audio.js';
import {createChuyenDeScene} from './chuyende3d.js';
import {getCdCallouts} from './callouts3d.js';
import {mountCalloutsOverlay, syncCalloutsOverlay} from '../kit/callouts_ui.js';
import {getActiveModeKey, renderTopBarHtml, renderInspectorHtml, renderCdPanelHtml, updateLiveDom, renderGuideHtml} from './analysis_panel.js';
import {STUDIO_CSS} from './studio_css.js'; import {capNhatThanh} from '../kit/thanh.js';
import {STEPS, openPrintCdSheet, runSelfCheck} from './curriculum.js';

const stTag = document.createElement('style'); stTag.textContent = STUDIO_CSS; document.head.appendChild(stTag);
const TABS = [['diagram', '📐 Sơ đồ'], ['telemetry', '📈 Băng ghi'], ['quiz_a4', '🖨️ Kỹ sư & Phiếu A4']];
const $ = (id) => document.getElementById(id);

document.getElementById('app').innerHTML = `<div class="vl" id="vl">
  <nav class="vl-tabs" id="vlTabs" aria-label="Các chặng Chuyên đề Công nghệ 11"></nav>
  <section class="vl-stage vl-card" id="vlStage" aria-label="Phòng thí nghiệm Chuyên đề Cơ khí 3D">
    <canvas id="gl" role="img" tabindex="0" aria-label="Mô phỏng 3D Chuyên đề học tập Công nghệ 11: Tay gắp thủy lực Pascal, Dụng cụ sát khuẩn đạp chân, Trung tâm Phay CNC 3 trục ATC, Máy Tiện CNC 2 trục X–Z Revolve và In 3D FDM – SLA – SLS."></canvas>
    <aside class="vl-insp" id="inspCard" aria-live="polite"></aside>
    <div class="vl-zc"><button class="vl-zb" data-z="in" title="Phóng to (+)">+</button><button class="vl-zb" data-z="out" title="Thu nhỏ (−)">−</button><button class="vl-zb" data-z="fit" title="Góc chuẩn (Esc)" style="font-size:12px">1:1</button><button class="vl-zb" id="panBtn" data-z="pan" title="Kéo di chuyển cảnh" style="font-size:14px">✥</button></div>
    <div class="vl-toast" id="toast" role="status"></div>
  </section>
  <section class="vl-paper vl-card" aria-label="Sơ đồ nguyên lí, G-code và Cắt lớp"><div class="vl-ph"><h3>Hồ sơ Chuyên đề CN11</h3><div id="tabBar" style="display:flex;gap:4px;flex-wrap:wrap"></div></div><div class="vl-pbody" id="pBody"></div></section>
  <section class="vl-guide vl-card" id="guide"></section>
</div>
<div class="vl-modal" id="helpModal"><div class="vl-mcard"><h3>Hướng dẫn Thực hành Chuyên đề Công nghệ 11 (KNTT &amp; Cánh Diều)</h3><p style="font-size:14px;line-height:1.6;color:#334155">• <b>7 máy 3D</b>: hàng nút bên phải đổi giữa <b>1A/1B</b> (tay gắp thủy lực, sát khuẩn đạp chân), <b>2A/2B</b> (phay CNC, tiện CNC) và <b>3A/3B/3C</b> (in 3D FDM, SLA, SLS).<br>• <b>Thao tác</b>: bấm từng dòng <b>G-code</b> để máy chạy đúng lệnh đó; bấm chi tiết hoặc nhãn để mở hồ sơ; bấm <b>🔪 Nhìn xuyên</b> để soi bên trong.<br>• <b>Phím tắt</b>: <b>1–6</b> đổi bước · <b>Space</b> dừng/chạy · <b>F</b> tình huống đố lớp · <b>Esc</b> góc chuẩn.</p><button class="vl-btn pri" id="closeHelp">Đóng (Esc)</button></div></div>`;

const S = {
  step: 0, station: 'cd1_project', prog: 0.02, auto: true, speed: 0.5,
  ...GOC, projMode: 'hyd_arm', cncMode: 'mill_3axis', printMode: 'fdm', nozzleTempC: 210,
  inspKey: null, hist: [], faultIdx: 0, qIdx: 0, qPick: null, diagPick: {},
  pan3d: false, soundOn: true, xrayOn: false, labelsOn: true,
  layout: (() => { try { return localStorage.getItem('cd11:layout') || 'both'; } catch { return 'both'; } })(),
  lowSpec: (() => { try { return localStorage.getItem('cd11:low') === '1'; } catch { return false; } })(),
  visited: new Set([0]),
};

const scn = createChuyenDeScene($('gl'));
if (S.lowSpec) scn.setLowSpec(true);
let toastT = 0;
function toast(msg, kind = '') { const t = $('toast'); t.textContent = msg; t.className = `vl-toast on ${kind}`; clearTimeout(toastT); toastT = setTimeout(() => { t.className = 'vl-toast'; }, 3400); }
const syncSize = () => { const b = $('gl').getBoundingClientRect(); if (scn.resize(Math.round(b.width), Math.round(b.height))) scn.frame(S, performance.now() / 1000, true); scn.dirty(); }; // đổi cỡ thì vẽ lại ngay, không để lộ khung trống
function applyLayout() {
  const r = $('vl'); r.classList.remove('l-3d', 'l-a4'); if (S.layout === '3d') r.classList.add('l-3d'); if (S.layout === 'a4') r.classList.add('l-a4');
  syncSize(); requestAnimationFrame(syncSize);
}
function renderInspector() { const box = $('inspCard'), h = renderInspectorHtml(S.inspKey); box.classList.toggle('on', !!h); box.innerHTML = h; scn.dirty(); }
function renderTopAndOverlays() {
  $('vlTabs').innerHTML = renderTopBarHtml(S, STEPS);
  $('tabBar').innerHTML = TABS.map(([k, lb]) => `<button class="vl-tg ${S.tab === k ? 'on' : ''}" data-tab="${k}">${lb}</button>`).join('');
  renderInspector();
}
function syncAll() { renderTopAndOverlays(); $('pBody').innerHTML = renderCdPanelHtml(S); $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); }
function toggleAuto() { S.auto = !S.auto; S.dungO = 0; updateLiveDom(S); $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); }
const BUOC = {hyd_arm: 0, sanitizer_pedal: 1, mill_3axis: 2, lathe_revolve: 3, fdm: 4, sla: 4, sls: 5};
/** Vừa đổi máy: góc nhìn, bước đang học và thông số mặc định theo đúng máy đó. */
function doiMay(giuSo = false) {
  const k = getActiveModeKey(S), cu = S.step; S.dungO = 0; S.hist.length = 0;
  if (!giuSo) { if (k === 'mill_3axis') S.spindleRpm = 2800; if (k === 'lathe_revolve') S.spindleRpm = 1800; if (LAYER_RANGE[k]) S.layerHmm = LAYER_RANGE[k][2]; }
  S.step = BUOC[k]; S.visited.add(S.step); scn.setView(k);
  if (S.step !== cu) window.BGShell?.update?.(S.step);
}
function goStep(idx, tuKhung = false) {
  S.step = Math.max(0, Math.min(STEPS.length - 1, idx)); S.visited.add(S.step);
  const st = STEPS[S.step];
  Object.assign(S, {station: st.station, tab: st.tab, auto: true, prog: st.station === 'cd3_print3d' ? 0.3 : 0.02, inspKey: null});
  for (const k of ['projMode', 'cncMode', 'printMode']) if (st[k]) S[k] = st[k];
  if (S.projMode === 'sanitizer_pedal') S.pedalPct = Math.round(pedalWaveFromProg(S.prog) * 100);
  doiMay(); syncAll(); if (!tuKhung) window.BGShell?.update?.(S.step); // báo bước đang học cho phim hướng dẫn và màn hình giáo viên
}

const ov = mountCalloutsOverlay($('vlStage'), (op, val) => {
  if (op === 'play') toggleAuto();
  else if (op === 'xray') { S.xrayOn = !S.xrayOn; scn.setXray(S.xrayOn); }
  else if (op === 'labels') { S.labelsOn = S.labelsOn === false; scn.dirty(); }
  else if (op === 'inspect' && PART_INFO[val]) { S.inspKey = val; cdAudio.stepDone(); renderInspector(); }
}, {hang: true});

function triggerCase() { const [p, msg] = CASES[S.faultIdx++ % CASES.length]; Object.assign(S, GOC, {auto: true}, p); doiMay(true); cdAudio.alarm(); toast(msg, p.coolantOn === false ? 'bad' : 'ok'); syncAll(); window.BGShell?.update?.(S.step); }

$('vl').addEventListener('click', (e) => {
  const gln = e.target.closest('[data-gline]');
  if (gln) {
    const idx = +gln.dataset.gline, lst = computeCncState(S).progList, n = lst.length - 1; // chạy đúng lệnh vừa bấm rồi dừng
    S.dungO = Math.max(0.0005, idx / n - 1e-6); S.prog = idx ? (idx - 0.995) / n : 0; S.auto = true;
    cdAudio.cncCut(S.spindleRpm); toast(`${lst[idx].n}: ${lst[idx].desc}`, 'ok'); syncAll(); return;
  }
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'closeInsp') { S.inspKey = null; renderInspector(); return; }
  if (b.dataset.step !== undefined) { goStep(+b.dataset.step); return; }
  if (b.dataset.phidx !== undefined) { const it = (STATION_PHASES[getActiveModeKey(S)] || STATION_PHASES[S.station] || [])[+b.dataset.phidx]; if (it) { const cu = getActiveModeKey(S); Object.assign(S, it[1]); S.auto = false; S.dungO = 0; if (getActiveModeKey(S) !== cu) doiMay(); cdAudio.click(); syncAll(); } return; }
  if (b.dataset.tab) { S.tab = b.dataset.tab; renderTopAndOverlays(); $('pBody').innerHTML = renderCdPanelHtml(S); return; }
  if (b.dataset.lay) { S.layout = b.dataset.lay; try { localStorage.setItem('cd11:layout', S.layout); } catch {} applyLayout(); syncAll(); return; }
  if (b.dataset.a === 'cycle_spd') { S.speed = S.speed === 1 ? 0.5 : S.speed === 0.5 ? 0.25 : 1; $('guide').innerHTML = renderGuideHtml(S, STEPS); return; }
  if (b.id === 'sndBtn') { S.soundOn = !S.soundOn; cdAudio.enabled = S.soundOn; renderTopAndOverlays(); return; }
  if (b.id === 'ecoBtn') { S.lowSpec = !S.lowSpec; try { localStorage.setItem('cd11:low', S.lowSpec ? '1' : '0'); } catch {} scn.setLowSpec(S.lowSpec); renderTopAndOverlays(); return; }
  if (b.id === 'helpBtn') { $('helpModal').classList.add('on'); return; }
  if (b.dataset.pmode) { S.projMode = b.dataset.pmode; doiMay(); cdAudio.hydPush(); syncAll(); return; }
  if (b.dataset.plink) { S.pedalLink = b.dataset.plink; S.auto = false; cdAudio.click(); syncAll(); return; }
  if (b.dataset.cmode) { S.cncMode = b.dataset.cmode; S.prog = 0.02; doiMay(); cdAudio.cncCut(S.spindleRpm); syncAll(); return; }
  if (b.dataset.prmode) { S.printMode = b.dataset.prmode; doiMay(); cdAudio.laserPulse(); syncAll(); return; }
  if (b.dataset.a === 'toggle_cool') { S.coolantOn = S.coolantOn === false; cdAudio.click(); syncAll(); return; }
  if (b.dataset.a === 'random_fault') { triggerCase(); return; }
  if (b.dataset.qp !== undefined) { S.qPick = +b.dataset.qp; $('pBody').innerHTML = renderCdPanelHtml(S); return; }
  if (b.dataset.a === 'q_prev' || b.dataset.a === 'q_next') { S.qIdx = (S.qIdx + (b.dataset.a === 'q_next' ? 1 : CD_QUIZ.length - 1)) % CD_QUIZ.length; S.qPick = null; $('pBody').innerHTML = renderCdPanelHtml(S); return; }
  if (b.dataset.a === 'print_a4') { openPrintCdSheet(S); return; }
  if (b.dataset.z) { const z = b.dataset.z; if (z === 'in') scn.zoom(0.84); else if (z === 'out') scn.zoom(1.18); else if (z === 'fit') scn.setView(getActiveModeKey(S)); else { S.pan3d = !S.pan3d; $('panBtn').classList.toggle('on', S.pan3d); } return; }
  if (b.dataset.dp !== undefined) {
    const i = +b.dataset.dp, mKey = getActiveModeKey(S), p = PREDICTIONS[mKey] || PREDICTIONS[S.station];
    S.diagPick[mKey] = i; Object.assign(S, p.setup); S.dungO = 0; scn.setView(getActiveModeKey(S));
    toast(i === p.ans ? '✅ Dự đoán đúng!' : '💡 Chưa đúng, xem mô hình và sơ đồ để kiểm chứng!', i === p.ans ? 'ok' : 'bad');
    syncAll(); return;
  }
  if (b.id === 'runBtn') { toggleAuto(); return; }
  if (b.id === 'prevBtn') goStep(S.step - 1); else if (b.id === 'nextBtn') goStep(S.step + 1);
});

$('vl').addEventListener('input', (e) => {
  const v = +e.target.value, id = e.target.id;
  if (id === 'slProg') {
    S.prog = v / 100; S.auto = false; S.dungO = 0;
    if (S.station === 'cd1_project' && S.projMode === 'sanitizer_pedal') S.pedalPct = Math.round(pedalWaveFromProg(S.prog) * 100);
  } else if (id === 'slRatio') S.cylRatio = v / 100;
  else if (id === 'slF1') S.handForceN = v;
  else if (id === 'slPedal') { S.pedalPct = v; S.auto = false; if (v > 65) cdAudio.pedalSpray(); }
  else if (id === 'slRpm') S.spindleRpm = v;
  else if (id === 'slFeed') S.feedPct = v;
  else if (id === 'slLayerH') S.layerHmm = v / 100;
  else if (id === 'slInfill') S.infillPct = v;
  else if (id === 'slPrSpd') S.printSpeed = v;
  renderTopAndOverlays(); $('pBody').innerHTML = renderCdPanelHtml(S); capNhatThanh($('guide'), renderGuideHtml(S, STEPS)); scn.dirty();
});
$('closeHelp').onclick = () => $('helpModal').classList.remove('on');

const gl = $('gl'); let drag = null;
// Chỗ nắm kéo: trúng cơ cấu, hoặc lệch tối đa 16 px (ngón tay và bàn tay AR không chính xác như chuột)
const timVai = (x, y, h) => { if (h?.dragRole) return h.dragRole; for (let i = 0; i < 8; i++) { const r = scn.pick(x + 16 * Math.cos(i * Math.PI / 4), y + 16 * Math.sin(i * Math.PI / 4))?.dragRole; if (r) return r; } return null; };
gl.addEventListener('pointerdown', (e) => { gl.setPointerCapture(e.pointerId); const h = scn.pick(e.clientX, e.clientY); drag = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pan: S.pan3d || e.button === 2 || e.shiftKey, role: timVai(e.clientX, e.clientY, h), part: h?.part || '', p0: S.prog, dap0: S.pedalPct}; gl.classList.add('drag'); });
gl.addEventListener('pointermove', (e) => {
  if (!drag) { const h = scn.pick(e.clientX, e.clientY); gl.classList.toggle('grip', !!(h && h.dragRole)); return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y, X = e.clientX - drag.x0, Y = e.clientY - drag.y0; if (Math.hypot(X, Y) >= 5) drag.di = true;
  if (!drag.di) return;
  if (drag.pan) scn.pan(dx, dy);
  else if (drag.role === 'prog') {
    if (S.projMode === 'sanitizer_pedal' && S.station === 'cd1_project') S.pedalPct = Math.max(0, Math.min(100, Math.round(drag.dap0 + Y * 0.6)));
    else S.prog = Math.max(0, Math.min(1, drag.p0 + (X - Y) * 0.0022));
    if (S.auto) { S.auto = false; S.dungO = 0; $('guide').innerHTML = renderGuideHtml(S, STEPS); } updateLiveDom(S); scn.dirty();
  } else scn.orbit(dx, dy);
  drag.x = e.clientX; drag.y = e.clientY;
});
gl.addEventListener('pointerup', (e) => { if (drag && !drag.di && drag.part && PART_INFO[drag.part]) { S.inspKey = drag.part; cdAudio.stepDone(); renderInspector(); } gl.classList.remove('drag'); drag = null; });
gl.addEventListener('contextmenu', (e) => e.preventDefault());
gl.addEventListener('wheel', (e) => { e.preventDefault(); scn.zoom(Math.exp(e.deltaY * 0.0012)); }, {passive: false});
new ResizeObserver(syncSize).observe($('vlStage'));
addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input:not([type=range]),textarea,select')) return;
  if (e.key === 'Escape') { $('helpModal').classList.remove('on'); S.inspKey = null; renderInspector(); scn.setView(getActiveModeKey(S)); }
  if (e.key >= '1' && e.key <= '6') goStep(+e.key - 1);
  if (e.key === ' ') { e.preventDefault(); toggleAuto(); }
  if (e.key.toLowerCase() === 'f') triggerCase();
});

if (window.BGShell) {
  window.BGShell.mount({id: 'chuyen-de-co-khi', title: 'Chuyên đề CN11: Thủy lực, CAD/CAM–CNC & In 3D', subject: 'Công nghệ 11', variant: 'chuyen-de',
    objectives: ['Thiết kế Tay gắp thủy lực Pascal, bánh răng–thanh răng (KNTT Bài 4) & Dụng cụ sát khuẩn đạp chân H4.2a/b (CD Bài 4).', 'Giải phẫu vòng điều khiển phản hồi kín MCU–Encoder, Phay 3 trục ATC (X–Y–Z) & Tiện 2 trục Revolve (X–Z).', 'Thực hành cắt lớp Slicer (Wall + Infill %) và đối sánh 3 công nghệ In 3D FDM – SLA – SLS (Chuyên đề 3).'],
    steps: STEPS.map((s) => ({t: s.title, note: s.body, ask: s.ask || null})), go: (i) => goStep(i, true), end: () => {}});
}

applyLayout(); doiMay(); syncAll(); window.LIVE = {step: goStep, S, man: scn.toScreen, sync: syncAll, scn};
let lastT = performance.now(), uiCool = 0, sndCool = 0;
function sampleTel() {
  if (S.station === 'cd1_project') { const p = computeProjectState(S); return p.mode === 'sanitizer_pedal' ? {a: p.pedalDropMm, b: p.rodDropMm} : {a: p.s1LiftMm * 0.5, b: p.s2LiftMm * 0.5}; }
  if (S.station === 'cd2_cnc') { const c = computeCncState(S); return c.mode === 'lathe_revolve' ? {a: c.latheXdiaMm * 0.5, b: (c.latheZmm + 70) * 0.4} : {a: (c.xMm + 62) * 0.42, b: c.zMm + 8}; }
  const pr = computePrint3dState(S); return {a: pr.builtHmm * 0.8, b: pr.layerU * 36};
}
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; const T = now / 1000;
  if (S.auto) {
    const toi = S.prog + dt * 0.15 * (S.speed || 0.5);
    if (S.dungO && toi >= S.dungO) { S.prog = S.dungO; toggleAuto(); } else S.prog = toi % 1; // bấm một dòng G-code: chạy hết lệnh đó thì dừng
    if (S.station === 'cd1_project' && S.projMode === 'sanitizer_pedal') S.pedalPct = Math.round(pedalWaveFromProg(S.prog) * 100);
    if ((sndCool += dt) > 0.52 && S.auto) { sndCool = 0; if (S.station === 'cd2_cnc') cdAudio.cncCut(S.spindleRpm); else if (S.station === 'cd3_print3d') cdAudio.laserPulse(); else cdAudio.hydPush(); }
    if ((uiCool += dt) > 0.12) { uiCool = 0; S.hist.push(sampleTel()); if (S.hist.length > 36) S.hist.shift(); }
    updateLiveDom(S);
  }
  if (scn.frame(S, T, true)) syncCalloutsOverlay(ov, S, scn.toScreen, gl.getBoundingClientRect(), getCdCallouts);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
if (new URLSearchParams(location.search).has('kiemthu')) { const r = runSelfCheck(); window.__KIEMTHU = r; toast(`KIỂM THỬ LAB CHUYÊN ĐỀ 11: ${r.pass}/${r.total} ĐẠT`, r.pass === r.total ? 'ok' : 'bad'); }
