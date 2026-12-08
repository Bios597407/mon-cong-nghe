// Giao diện Split-Studio Phòng Lab số 9: Chuyên đề Học tập Công nghệ 11 (Hoàn tất 100% KNTT & Cánh Diều).
import {STATIONS, STATION_PHASES, PART_INFO, PREDICTIONS, GCODE_MILL, CD_QUIZ} from './chuyende_db.js';
import {computeProjectState, computeCncState, computePrint3dState} from './kinematics_cd.js';
import {cdAudio} from './cd_audio.js';
import {createChuyenDeScene} from './chuyende3d.js';
import {getCdCallouts} from './callouts3d.js';
import {mountCalloutsOverlay, syncCalloutsOverlay} from '../kit/callouts_ui.js';
import {renderTopBarHtml, renderInspectorHtml, renderCdPanelHtml, updateLiveDom, renderGuideHtml} from './analysis_panel.js';
import {STUDIO_CSS} from './studio_css.js';
import {STEPS, openPrintCdSheet, runSelfCheck} from './curriculum.js';

const stTag = document.createElement('style'); stTag.textContent = STUDIO_CSS; document.head.appendChild(stTag);
const ST_LIST = Object.values(STATIONS).map((x) => [x.id, `${x.badge}·${x.short}`]);
const TABS = [['diagram', '📐 Sơ đồ & G-code'], ['telemetry', '📈 Băng ghi Động học'], ['quiz_a4', '🖨️ Kỹ sư & Phiếu A4']];
const $ = (id) => document.getElementById(id);

document.getElementById('app').innerHTML = `<div class="vl" id="vl">
  <nav class="vl-tabs" id="vlTabs" aria-label="Các chặng Chuyên đề Công nghệ 11"></nav>
  <section class="vl-stage vl-card" id="vlStage" aria-label="Phòng thí nghiệm Chuyên đề Cơ khí 3D">
    <canvas id="gl" role="img" tabindex="0" aria-label="Mô phỏng 3D Chuyên đề học tập Công nghệ 11: Tay gắp thủy lực Pascal, Dụng cụ sát khuẩn đạp chân, Trung tâm Phay CNC 3 trục ATC, Máy Tiện CNC Revolve và In 3D FDM – SLA – SLS."></canvas>
    <aside class="vl-insp" id="inspCard" aria-live="polite"></aside>
    <div class="vl-zc"><button class="vl-zb" data-z="in" title="Phóng to (+)">+</button><button class="vl-zb" data-z="out" title="Thu nhỏ (−)">−</button><button class="vl-zb" data-z="fit" title="Góc chuẩn (Esc)" style="font-size:12px">1:1</button><button class="vl-zb" id="panBtn" data-z="pan" title="Kéo di chuyển cảnh" style="font-size:14px">✥</button></div>
    <div class="vl-toast" id="toast" role="status"></div>
  </section>
  <section class="vl-paper vl-card" aria-label="Sơ đồ nguyên lí, G-code và Cắt lớp"><div class="vl-ph"><h3>Hồ sơ Chuyên đề CN11</h3><div id="tabBar" style="display:flex;gap:4px;flex-wrap:wrap"></div></div><div class="vl-pbody" id="pBody"></div></section>
  <section class="vl-guide vl-card" id="guide"></section>
</div>
<div class="vl-modal" id="helpModal"><div class="vl-mcard"><h3>Hướng dẫn Thực hành Chuyên đề Công nghệ 11 (KNTT &amp; Cánh Diều)</h3><p style="font-size:14px;line-height:1.6;color:#334155">• <b>7 Không gian Cơ khí 3D</b>: Chuyển đổi trực tiếp <b>1A/1B</b> (Tay gắp thủy lực ⇄ Sát khuẩn đạp chân), <b>2A/2B</b> (Phay CNC 3 trục ATC ⇄ Tiện CNC Revolve) và <b>3A/3B/3C</b> (In 3D FDM ⇄ SLA ⇄ SLS).<br>• <b>Tương tác trực tiếp</b>: Bấm dòng lệnh <b>G-code N10–N80</b> để nhảy tọa độ dao; bấm chi tiết 3D để mở Thẻ Giải phẫu; bấm <b>🔪 Nhìn xuyên</b> để soi buồng máy.<br>• <b>Phím tắt</b>: <b>1–6</b> đổi chặng · <b>Space</b> dừng/chạy · <b>F</b> tình huống thực tế · <b>Esc</b> góc chuẩn.</p><button class="vl-btn pri" id="closeHelp">Đóng (Esc)</button></div></div>`;

const S = {
  step: 0, station: 'cd1_project', prog: 0.25, auto: true, speed: 0.5,
  projMode: 'hyd_arm', cylRatio: 1.4, handForceN: 18, pedalPct: 75, pedalLink: 'direct',
  cncMode: 'mill_3axis', spindleRpm: 2400, feedMmMin: 360, coolantOn: true,
  printMode: 'fdm', layerHmm: 0.20, nozzleTempC: 210, printSpeed: 55,
  inspKey: null, hist: Array.from({length: 18}, () => ({a: 18, b: 12})), faultIdx: 0, qIdx: 0, qPick: null, tab: 'diagram', diagPick: {},
  pan3d: false, soundOn: true, xrayOn: false, labelsOn: true,
  layout: (() => { try { return localStorage.getItem('cd11:layout') || 'both'; } catch { return 'both'; } })(),
  lowSpec: (() => { try { return localStorage.getItem('cd11:low') === '1'; } catch { return false; } })(),
  visited: new Set([0]),
};

const scn = createChuyenDeScene($('gl'));
if (S.lowSpec) scn.setLowSpec(true);
let toastT = 0;
function toast(msg, kind = '') { const t = $('toast'); t.textContent = msg; t.className = `vl-toast on ${kind}`; clearTimeout(toastT); toastT = setTimeout(() => { t.className = 'vl-toast'; }, 3400); }
const activeViewKey = () => (S.station === 'cd1_project' ? S.projMode : S.station === 'cd2_cnc' ? S.cncMode : S.printMode);
const syncSize = () => { const b = $('gl').getBoundingClientRect(); scn.resize(Math.round(b.width), Math.round(b.height)); scn.dirty(); };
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
function goStep(idx) {
  S.step = Math.max(0, Math.min(STEPS.length - 1, idx)); S.visited.add(S.step);
  const st = STEPS[S.step];
  Object.assign(S, {station: st.station, tab: st.tab, auto: true, prog: 0.22, inspKey: null});
  if (st.projMode) S.projMode = st.projMode;
  if (st.cncMode) S.cncMode = st.cncMode;
  if (st.printMode) S.printMode = st.printMode;
  scn.setView(activeViewKey()); syncAll();
}

const ov = mountCalloutsOverlay($('vlStage'), (op, val) => {
  if (op === 'play') { S.auto = !S.auto; $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); }
  else if (op === 'xray') { S.xrayOn = !S.xrayOn; scn.setXray(S.xrayOn); }
  else if (op === 'labels') { S.labelsOn = S.labelsOn === false; scn.dirty(); }
  else if (op === 'station') { S.station = val; S.inspKey = null; scn.setView(activeViewKey()); syncAll(); }
  else if (op === 'inspect' && PART_INFO[val]) { S.inspKey = val; cdAudio.stepDone(); renderInspector(); }
}, {stations: ST_LIST});

const CASES = [
  [{station: 'cd1_project', projMode: 'hyd_arm', cylRatio: 1.8, handForceN: 25, prog: 0.44, tab: 'diagram'}, '🧪 TÌNH HUỐNG 1: Tăng D₂/D₁ = 1,80× → Lực kẹp/nâng khuếch đại ×3,24 lần (F₂ = 81 N)!'],
  [{station: 'cd1_project', projMode: 'sanitizer_pedal', pedalLink: 'lever', pedalPct: 90, auto: false, tab: 'diagram'}, '🧪 TÌNH HUỐNG 2: Cơ cấu đòn bẩy H4.2a giúp giảm lực đạp chân xuống 1,45 lần khi phun sát khuẩn!'],
  [{station: 'cd2_cnc', cncMode: 'mill_3axis', coolantOn: false, spindleRpm: 4800, prog: 0.65, tab: 'diagram'}, '🚨 TÌNH HUỐNG 3: Phay tốc độ cao 4800 vg/ph nhưng quên bật tưới nguội M08 — hãy bật ngay 💧 M08!'],
  [{station: 'cd3_print3d', printMode: 'sls', layerHmm: 0.10, prog: 0.72, tab: 'diagram'}, '🧪 TÌNH HUỐNG 4: In bánh răng kim loại phức tạp bằng Thiêu kết bột SLS (Δh = 0,10 mm, không cần support)!'],
];
function triggerCase() { const [p, msg] = CASES[S.faultIdx++ % CASES.length]; Object.assign(S, p); scn.setView(activeViewKey()); cdAudio.alarm(); toast(msg, p.coolantOn === false ? 'bad' : 'ok'); syncAll(); }

$('vl').addEventListener('click', (e) => {
  const gln = e.target.closest('[data-gline]');
  if (gln) { const idx = +gln.dataset.gline; S.station = 'cd2_cnc'; S.prog = idx / (GCODE_MILL.length - 1); S.auto = false; cdAudio.cncCut(S.spindleRpm); toast(`Đã nhảy tới lệnh ${GCODE_MILL[idx].n}: ${GCODE_MILL[idx].cmd}`, 'ok'); syncAll(); return; }
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'closeInsp') { S.inspKey = null; renderInspector(); return; }
  if (b.dataset.step !== undefined) { goStep(+b.dataset.step); return; }
  if (b.dataset.phidx !== undefined) { const it = (STATION_PHASES[S.station] || [])[+b.dataset.phidx]; if (it) { Object.assign(S, it[1]); if (it[1].pedalPct !== undefined) S.auto = false; scn.setView(activeViewKey()); cdAudio.click(); syncAll(); } return; }
  if (b.dataset.tab) { S.tab = b.dataset.tab; renderTopAndOverlays(); $('pBody').innerHTML = renderCdPanelHtml(S); return; }
  if (b.dataset.lay) { S.layout = b.dataset.lay; try { localStorage.setItem('cd11:layout', S.layout); } catch {} applyLayout(); syncAll(); return; }
  if (b.dataset.a === 'cycle_spd') { S.speed = S.speed === 1 ? 0.5 : S.speed === 0.5 ? 0.25 : 1; $('guide').innerHTML = renderGuideHtml(S, STEPS); return; }
  if (b.id === 'sndBtn') { S.soundOn = !S.soundOn; cdAudio.enabled = S.soundOn; renderTopAndOverlays(); return; }
  if (b.id === 'ecoBtn') { S.lowSpec = !S.lowSpec; try { localStorage.setItem('cd11:low', S.lowSpec ? '1' : '0'); } catch {} scn.setLowSpec(S.lowSpec); renderTopAndOverlays(); return; }
  if (b.id === 'helpBtn') { $('helpModal').classList.add('on'); return; }
  if (b.dataset.pmode) { S.projMode = b.dataset.pmode; scn.setView(activeViewKey()); cdAudio.hydPush(); syncAll(); return; }
  if (b.dataset.plink) { S.pedalLink = b.dataset.plink; S.auto = false; cdAudio.click(); syncAll(); return; }
  if (b.dataset.cmode) { S.cncMode = b.dataset.cmode; scn.setView(activeViewKey()); cdAudio.cncCut(S.spindleRpm); syncAll(); return; }
  if (b.dataset.prmode) { S.printMode = b.dataset.prmode; scn.setView(activeViewKey()); cdAudio.laserPulse(); syncAll(); return; }
  if (b.dataset.a === 'toggle_cool') { S.coolantOn = S.coolantOn === false; cdAudio.click(); syncAll(); return; }
  if (b.dataset.a === 'random_fault') { triggerCase(); return; }
  if (b.dataset.qp !== undefined) { S.qPick = +b.dataset.qp; $('pBody').innerHTML = renderCdPanelHtml(S); return; }
  if (b.dataset.a === 'q_prev' || b.dataset.a === 'q_next') { S.qIdx = (S.qIdx + (b.dataset.a === 'q_next' ? 1 : CD_QUIZ.length - 1)) % CD_QUIZ.length; S.qPick = null; $('pBody').innerHTML = renderCdPanelHtml(S); return; }
  if (b.dataset.a === 'print_a4') { openPrintCdSheet(S); return; }
  if (b.dataset.z) { const z = b.dataset.z; if (z === 'in') scn.zoom(0.84); else if (z === 'out') scn.zoom(1.18); else if (z === 'fit') scn.setView(activeViewKey()); else { S.pan3d = !S.pan3d; $('panBtn').classList.toggle('on', S.pan3d); } return; }
  if (b.dataset.dp !== undefined) { const i = +b.dataset.dp, p = PREDICTIONS[S.station]; S.diagPick[S.station] = i; Object.assign(S, p.setup); scn.setView(activeViewKey()); toast(i === p.ans ? '✅ Dự đoán chuẩn xác!' : '💡 Quan sát cơ cấu 3D & sơ đồ kiểm chứng!', i === p.ans ? 'ok' : 'bad'); syncAll(); return; }
  if (b.id === 'runBtn') { S.auto = !S.auto; $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); return; }
  if (b.id === 'prevBtn') goStep(S.step - 1); else if (b.id === 'nextBtn') goStep(S.step + 1);
});

$('vl').addEventListener('input', (e) => {
  const v = +e.target.value, id = e.target.id;
  if (id === 'slProg') { S.prog = v / 100; S.auto = false; }
  else if (id === 'slRatio') S.cylRatio = v / 100;
  else if (id === 'slF1') S.handForceN = v;
  else if (id === 'slPedal') { S.pedalPct = v; S.auto = false; if (v > 65) cdAudio.pedalSpray(); }
  else if (id === 'slRpm') S.spindleRpm = v;
  else if (id === 'slFeed') S.feedMmMin = v;
  else if (id === 'slLayerH') S.layerHmm = v / 100;
  else if (id === 'slPrSpd') S.printSpeed = v;
  syncAll();
});
$('closeHelp').onclick = () => $('helpModal').classList.remove('on');

const gl = $('gl'); let drag = null;
gl.addEventListener('pointerdown', (e) => { gl.setPointerCapture(e.pointerId); const h = scn.pick(e.clientX, e.clientY); drag = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pan: S.pan3d || e.button === 2 || e.shiftKey, role: h?.dragRole || null, part: h?.part || ''}; gl.classList.add('drag'); });
gl.addEventListener('pointermove', (e) => {
  if (!drag) { const h = scn.pick(e.clientX, e.clientY); gl.classList.toggle('grip', !!(h && h.dragRole)); return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (drag.role === 'prog') {
    if (S.station === 'cd1_project' && S.projMode === 'sanitizer_pedal') { S.pedalPct = Math.max(0, Math.min(100, S.pedalPct + dy * 0.45)); }
    else { S.prog = Math.max(0, Math.min(1, S.prog + (dx - dy) * 0.003)); }
    S.auto = false; updateLiveDom(S); scn.dirty();
  } else if (drag.pan) scn.pan(dx, dy); else scn.orbit(dx, dy);
  drag.x = e.clientX; drag.y = e.clientY;
});
gl.addEventListener('pointerup', (e) => { if (drag && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5 && drag.part && PART_INFO[drag.part]) { S.inspKey = drag.part; cdAudio.stepDone(); renderInspector(); } gl.classList.remove('drag'); drag = null; });
gl.addEventListener('contextmenu', (e) => e.preventDefault());
gl.addEventListener('wheel', (e) => { e.preventDefault(); scn.zoom(Math.exp(e.deltaY * 0.0012)); }, {passive: false});
new ResizeObserver(syncSize).observe($('vlStage'));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { $('helpModal').classList.remove('on'); S.inspKey = null; renderInspector(); scn.setView(activeViewKey()); }
  if (e.key >= '1' && e.key <= '6') goStep(+e.key - 1);
  if (e.key === ' ') { e.preventDefault(); S.auto = !S.auto; $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); }
  if (e.key.toLowerCase() === 'f') triggerCase();
});

if (window.BGShell) {
  window.BGShell.mount({id: 'chuyen-de-co-khi', title: 'Chuyên đề CN11: Thủy lực, CAD/CAM–CNC & In 3D', subject: 'Công nghệ 11', variant: 'chuyen-de',
    objectives: ['Thiết kế dự án Tay gắp thủy lực Pascal (KNTT Bài 4) & Dụng cụ lấy dung dịch sát khuẩn đạp chân (CD Bài 4).', 'Giải phẫu vòng điều khiển phản hồi kín máy CNC, lệnh G-code, Phay 3 trục ATC & Tiện CNC Revolve (Chuyên đề 2).', 'Phân biệt nguyên lí bồi đắp từng lớp, trạng thái vật liệu và kết cấu đỡ của In 3D FDM – SLA – SLS (Chuyên đề 3).'],
    steps: STEPS.map((s) => ({t: s.title, note: s.body, ask: s.ask || null})), go: (i) => goStep(i), end: () => {}});
}

applyLayout(); syncAll();
let lastT = performance.now(), uiCool = 0, sndCool = 0;
function sampleTel() {
  if (S.station === 'cd1_project') { const p = computeProjectState(S); return p.mode !== 'sanitizer_pedal' ? {a: Math.min(40, p.F2 * 0.45), b: p.s2LiftMm * 1.3} : {a: p.footForceN * 0.8, b: p.rodDropMm}; }
  if (S.station === 'cd2_cnc') { const c = computeCncState(S); return {a: Math.min(40, c.vcMmin * 0.35), b: 18 + c.xMm * 0.35}; }
  const pr = computePrint3dState(S); return {a: pr.builtHmm * 0.75, b: (pr.curLayer / pr.totalLayers) * 36};
}
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; const T = now / 1000;
  if (S.auto) {
    S.prog = (S.prog + dt * 0.16 * (S.speed || 0.5)) % 1;
    if ((sndCool += dt) > 0.52) { sndCool = 0; if (S.station === 'cd2_cnc') cdAudio.cncCut(S.spindleRpm); else if (S.station === 'cd3_print3d') cdAudio.laserPulse(); else cdAudio.hydPush(); }
    if ((uiCool += dt) > 0.12) { uiCool = 0; S.hist.push(sampleTel()); if (S.hist.length > 36) S.hist.shift(); updateLiveDom(S); }
  }
  if (scn.frame(S, T, true)) syncCalloutsOverlay(ov, S, scn.toScreen, gl.getBoundingClientRect(), getCdCallouts);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
if (new URLSearchParams(location.search).has('kiemthu')) { const r = runSelfCheck(); window.__KIEMTHU = r; toast(`KIỂM THỬ LAB CHUYÊN ĐỀ 11: ${r.pass}/${r.total} ĐẠT`, r.pass === r.total ? 'ok' : 'bad'); }
