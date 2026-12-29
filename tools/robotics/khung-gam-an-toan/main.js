// Giao diện Split-Studio Chặng 6: Khung gầm, Trang bị điện & Hệ thống An toàn Ô tô (Hoàn tất 100% SGK Công nghệ 11).
import {STATION_PHASES, PART_INFO, PREDICTIONS, CHS_QUIZ, GOC, FAULTS} from './chassis_db.js';
import {computeSuspState, computeSteerState, computeHydBrakeState, computeAirAbsState, computeElecSafetyState} from './kinematics_sim.js';
import {chsAudio} from './chassis_audio.js';
import {createChassisScene} from './chassis3d.js';
import {getStationCallouts} from './callouts3d.js';
import {mountCalloutsOverlay, syncCalloutsOverlay} from '../kit/callouts_ui.js';
import {renderTopBarHtml, renderInspectorHtml, renderChsPanelHtml, updateLiveDom, renderGuideHtml} from './analysis_panel.js';
import {STUDIO_CSS} from './studio_css.js';
import {vn} from '../kit/vn.js'; import {capNhatThanh} from '../kit/thanh.js';
import {STEPS, openPrintChassisSheet, runSelfCheck} from './curriculum.js';

const stTag = document.createElement('style'); stTag.textContent = STUDIO_CSS; document.head.appendChild(stTag);
const TABS = [['diagram', '📐 Sơ đồ chuẩn 5 sách'], ['telemetry', '📈 Băng ghi Dao động – Phanh'], ['quiz_a4', '🖨️ Kỹ sư & Phiếu A4']];
const $ = (id) => document.getElementById(id);

document.getElementById('app').innerHTML = `<div class="vl" id="vl">
  <nav class="vl-tabs" id="vlTabs" aria-label="Các trạm thực hành Chặng 6"></nav>
  <section class="vl-stage vl-card" id="vlStage" aria-label="Phòng thí nghiệm Khung gầm và An toàn 3D">
    <canvas id="gl" role="img" tabindex="0" aria-label="Mô phỏng 3D Khung gầm, Điện và An toàn Ô tô: Lốp 7 lớp, Treo Độc lập/Phụ thuộc, Giảm chấn ống kép, Lái Trợ lực Ackermann, Phanh Thủy lực kép, Phanh Khí nén S-Cam, ABS, Bendix & Tablo."></canvas>
    <aside class="vl-insp" id="inspCard" aria-live="polite"></aside>
    <div class="vl-zc"><button class="vl-zb" data-z="in" title="Phóng to (+)">+</button><button class="vl-zb" data-z="out" title="Thu nhỏ (−)">−</button>
      <button class="vl-zb" data-z="fit" title="Góc chuẩn (Esc)" style="font-size:12px">1:1</button><button class="vl-zb" id="panBtn" data-z="pan" title="Kéo di chuyển cảnh" style="font-size:14px">✥</button></div>
    <div class="vl-toast" id="toast" role="status"></div>
  </section>
  <section class="vl-paper vl-card" aria-label="Sơ đồ nguyên lí và Băng ghi"><div class="vl-ph"><h3>Hồ sơ Nguyên lí &amp; An toàn</h3><div id="tabBar" style="display:flex;gap:4px;flex-wrap:wrap"></div></div><div class="vl-pbody" id="pBody"></div></section>
  <section class="vl-guide vl-card" id="guide"></section>
</div>
<div class="vl-modal" id="helpModal"><div class="vl-mcard"><h3>Hướng dẫn Thực hành Chặng 6 (Bài 23–27 SGK)</h3>
  <p style="font-size:14px;line-height:1.6;color:#334155">• <b>Nhãn gióng 3D</b>: Bấm trực tiếp vào thẻ tên hoặc chi tiết cơ khí 3D để xem giải phẫu và mã hình chuẩn 5 PDF SGK.<br>• <b>Thao tác nhanh</b>: Kéo thanh Áp suất lốp, Góc đánh lái Ackermann, Bàn đạp phanh / Tốc độ 50 m; bấm <b>🔪 Nhìn xuyên</b> để xem chi tiết bên trong.<br>• <b>Phím tắt</b>: <b>1–6</b> đổi trạm · <b>Space</b> dừng/chạy · <b>F</b> tung sự cố bắt bệnh · <b>Esc</b> góc chuẩn.</p>
  <button class="vl-btn pri" id="closeHelp">Đóng (Esc)</button></div></div>`;

const S = {
  step: 0, station: 'wheel_tire', prog: 0.25, auto: true, speed: 0.5,
  wheelMode: 'cutaway_7', rimType: 'car_alloy', tireBar: 2.3, treadMm: 7.2, wornTwi: false,
  suspMode: 'indep', bumpMm: 38, wornDamper: false,
  steerMode: 'rack_hps', steerDeg: -24, hpsOff: false,
  hydMode: 'disc_cut', brakePct: 65, leakCircuitA: false, parkOn: false, hillFade: false,
  airMode: 'pneumatic_12', airTankBar: 8.4, absOn: true, wetRoad: true,
  elecMode: 'bendix_supply', ignState: 'START', engRpm: 1800, battNominalV: 12.6, lightBeam: 'low', lightsOn: true, nightPct: 80, lightCam: 'ext_lights', fogOn: false, hazardOn: true, brakeLightOn: false,
  seatbeltOn: true, crashTest: false, impactKmh: 50, crashMs: 56, roadScene: 'headon_50m', lowGearOn: true, slopeDeg: 10, tabloPick: 1, speedKmh: 60, reactSec: 1.0,
  inspKey: null, hist: Array.from({length: 14}, () => ({w: 0, b: 0})), faultIdx: 0, qIdx: 0, qPick: null, tab: 'diagram', diagPick: {},
  pan3d: false, soundOn: true, xrayOn: false, labelsOn: true,
  layout: (() => { try { return localStorage.getItem('kgat:layout') || 'both'; } catch { return 'both'; } })(),
  lowSpec: (() => { try { return localStorage.getItem('kgat:low') === '1'; } catch { return false; } })(),
  visited: new Set([0]),
};

const scn = createChassisScene($('gl'));
if (S.lowSpec) scn.setLowSpec(true);
let toastT = 0;
function toast(msg, kind = '') { const t = $('toast'); t.textContent = msg; t.className = `vl-toast on ${kind}`; clearTimeout(toastT); toastT = setTimeout(() => { t.className = 'vl-toast'; }, 3400); }
const GOCNHIN = () => (S.station === 'elec_safety' ? (S.elecMode === 'ext_lights' ? S.lightCam || 'ext_lights' : S.elecMode) : S.station === 'suspension' && S.suspMode === 'damper_cut' ? 'damper_cut' : S.station);
const syncSize = () => { const b = $('gl').getBoundingClientRect(); if (scn.resize(Math.round(b.width), Math.round(b.height))) scn.frame(S, performance.now() / 1000, S.auto); scn.dirty(); }; // đổi cỡ thì vẽ lại ngay, không để lộ khung trống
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
function syncAll() { renderTopAndOverlays(); $('pBody').innerHTML = renderChsPanelHtml(S); $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); }
function goStep(idx, tuKhung = false) {
  S.step = Math.max(0, Math.min(STEPS.length - 1, idx)); S.visited.add(S.step);
  const st = STEPS[S.step];
  Object.assign(S, {station: st.station, tab: st.tab, auto: true, prog: 0.02, inspKey: null});
  if (st.station === 'hyd_brake' || (st.station === 'air_abs' && S.airMode === 'pneumatic_12')) S.brakePct = 4; else if (st.station === 'air_abs') vaoSaBan();
  scn.setView(GOCNHIN()); syncAll(); if (!tuKhung) window.BGShell?.update?.(S.step); // báo bước đang học cho phim hướng dẫn và màn hình giáo viên
}
function vaoSaBan() { S.brakePct = 92; S.speedKmh = Math.max(40, Math.min(100, S.speedKmh)); }

const ov = mountCalloutsOverlay($('vlStage'), (op, val) => {
  if (op === 'play') { S.auto = !S.auto; $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); }
  else if (op === 'xray') { S.xrayOn = !S.xrayOn; scn.setXray(S.xrayOn); }
  else if (op === 'labels') { S.labelsOn = S.labelsOn === false; scn.dirty(); }
  else if (op === 'inspect' && PART_INFO[val]) { S.inspKey = val; chsAudio.stepDone(); renderInspector(); }
}, {hang: true, chu: vn});

function triggerFault() { const [p, msg] = FAULTS[S.faultIdx++ % FAULTS.length]; Object.assign(S, GOC, p, {auto: true, prog: 0.05}); S.visited.add(S.step); scn.setView(GOCNHIN()); chsAudio.alarm(); toast(msg, 'bad'); syncAll(); window.BGShell?.update?.(S.step); }

$('vl').addEventListener('click', (e) => {
  const tb = e.target.closest('[data-tablo]');
  if (tb) { S.tabloPick = +tb.dataset.tablo; if (S.tabloPick >= 6) chsAudio.alarm(); else chsAudio.click(); $('pBody').innerHTML = renderChsPanelHtml(S); return; }
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'closeInsp') { S.inspKey = null; renderInspector(); return; }
  if (b.dataset.step !== undefined) { goStep(+b.dataset.step); return; }
  if (b.dataset.phidx !== undefined) { const it = (STATION_PHASES[S.station] || [])[+b.dataset.phidx]; if (it) { Object.assign(S, it[1]); if (it[1].elecMode || it[1].suspMode) scn.setView(GOCNHIN()); S.auto = it[1].brakePct === undefined || S.airMode === 'abs_wet'; if (S.station === 'air_abs' && S.airMode === 'pneumatic_12') chsAudio.airHiss(); else if (it[1].ignState === 'START') chsAudio.starter(); else chsAudio.click(); syncAll(); } return; }
  if (b.dataset.tab) { S.tab = b.dataset.tab; renderTopAndOverlays(); $('pBody').innerHTML = renderChsPanelHtml(S); return; }
  if (b.dataset.lay) { S.layout = b.dataset.lay; try { localStorage.setItem('kgat:layout', S.layout); } catch {} applyLayout(); syncAll(); return; }
  if (b.id === 'sndBtn') { S.soundOn = !S.soundOn; chsAudio.enabled = S.soundOn; renderTopAndOverlays(); return; }
  if (b.id === 'ecoBtn') { S.lowSpec = !S.lowSpec; try { localStorage.setItem('kgat:low', S.lowSpec ? '1' : '0'); } catch {} scn.setLowSpec(S.lowSpec); renderTopAndOverlays(); return; }
  if (b.id === 'helpBtn') { $('helpModal').classList.add('on'); return; }
  if (b.dataset.wmode) { if (b.dataset.wmode === 'x_rotate') S.wheelMode = 'x_rotate'; else { S.wheelMode = 'cutaway_7'; S.rimType = b.dataset.wmode; } chsAudio.click(); syncAll(); return; }
  if (b.dataset.smode) { S.suspMode = b.dataset.smode; scn.setView(GOCNHIN()); chsAudio.click(); syncAll(); return; }
  if (b.dataset.stmode) { S.steerMode = b.dataset.stmode; chsAudio.click(); syncAll(); return; }
  if (b.dataset.hmode) { S.hydMode = b.dataset.hmode; chsAudio.click(); syncAll(); return; }
  if (b.dataset.amode) { S.airMode = b.dataset.amode; if (S.airMode === 'abs_wet') { S.prog = 0.05; vaoSaBan(); } if (S.airMode === 'pneumatic_12') chsAudio.airHiss(); else chsAudio.click(); syncAll(); return; }
  if (b.dataset.emode) { S.elecMode = b.dataset.emode; if (S.elecMode === 'safety_50m' || (S.elecMode === 'cockpit_srs' && S.crashTest)) S.prog = 0.05; scn.setView(S.elecMode === 'ext_lights' ? (S.lightCam || 'ext_lights') : S.elecMode); chsAudio.click(); syncAll(); return; }
  if (b.dataset.lcam) { S.lightCam = b.dataset.lcam; scn.setView(S.lightCam); chsAudio.click(); syncAll(); return; }
  if (b.dataset.ign) { S.ignState = b.dataset.ign; if (S.ignState === 'AUTO_CRANK') { S.prog = 0.02; S.auto = true; chsAudio.starter(); } else if (S.ignState === 'START') chsAudio.starter(); else chsAudio.click(); syncAll(); return; }
  if (b.dataset.beam) { S.lightBeam = b.dataset.beam; S.lightsOn = S.lightBeam !== 'off'; if (S.lightBeam === 'low') S.tabloPick = 1; chsAudio.click(); syncAll(); return; }
  if (b.dataset.rscene) { S.roadScene = b.dataset.rscene; S.prog = 0.05; S.auto = true; chsAudio.click(); syncAll(); return; }
  const TOG = {toggle_damper: 'wornDamper', toggle_hps: 'hpsOff', toggle_park: 'parkOn', toggle_fog: 'fogOn', toggle_hazard: 'hazardOn', toggle_wet: 'wetRoad'};
  if (TOG[b.dataset.a]) { S[TOG[b.dataset.a]] = !S[TOG[b.dataset.a]]; if (b.dataset.a === 'toggle_damper' && S.wornDamper) { S.suspMode = 'damper_cut'; scn.setView('damper_cut'); } chsAudio.click(); syncAll(); return; }
  if (b.dataset.a === 'toggle_leak') { S.leakCircuitA = !S.leakCircuitA; if (S.leakCircuitA) chsAudio.alarm(); syncAll(); return; }
  if (b.dataset.a === 'toggle_hill') { S.hillFade = !S.hillFade; if (S.hillFade) chsAudio.alarm(); else chsAudio.click(); syncAll(); return; }
  if (b.dataset.a === 'toggle_abs') { S.absOn = S.absOn === false; S.prog = 0.05; chsAudio.absPulse(); syncAll(); return; }
  if (b.dataset.a === 'toggle_bklamp') { S.brakeLightOn = !S.brakeLightOn; if (S.brakeLightOn) S.tabloPick = 0; chsAudio.click(); syncAll(); return; }
  if (b.dataset.a === 'toggle_belt') { S.seatbeltOn = !S.seatbeltOn; if (!S.seatbeltOn) { S.tabloPick = 6; chsAudio.alarm(); } else chsAudio.click(); syncAll(); return; }
  if (b.dataset.a === 'toggle_lowgear') { S.lowGearOn = !S.lowGearOn; if (!S.lowGearOn) chsAudio.alarm(); else chsAudio.click(); syncAll(); return; }
  if (b.dataset.a === 'toggle_crash' || b.dataset.a === 'replay_srs') { S.crashTest = b.dataset.a === 'replay_srs' ? true : !S.crashTest; if (S.crashTest) { S.prog = 0.02; S.crashMs = 4; S.auto = true; chsAudio.alarm(); } syncAll(); return; }
  if (b.dataset.a === 'random_fault') { triggerFault(); return; }
  if (b.dataset.qp !== undefined) { S.qPick = +b.dataset.qp; $('pBody').innerHTML = renderChsPanelHtml(S); return; }
  if (b.dataset.a === 'q_prev' || b.dataset.a === 'q_next') { S.qIdx = (S.qIdx + (b.dataset.a === 'q_next' ? 1 : CHS_QUIZ.length - 1)) % CHS_QUIZ.length; S.qPick = null; $('pBody').innerHTML = renderChsPanelHtml(S); return; }
  if (b.dataset.a === 'print_a4') { openPrintChassisSheet(S); return; }
  if (b.dataset.z) { if (b.dataset.z === 'in') scn.zoom(0.84); else if (b.dataset.z === 'out') scn.zoom(1.18); else if (b.dataset.z === 'fit') scn.setView(GOCNHIN()); else { S.pan3d = !S.pan3d; $('panBtn').classList.toggle('on', S.pan3d); } return; }
  if (b.dataset.dp !== undefined) { const i = +b.dataset.dp, p = PREDICTIONS[S.station]; S.diagPick[S.station] = i; Object.assign(S, p.setup); if (p.setup.elecMode) scn.setView(p.setup.elecMode); toast(i === p.ans ? '✅ Chẩn đoán chính xác!' : '💡 Quan sát mô hình 3D & sơ đồ để kiểm chứng!', i === p.ans ? 'ok' : 'bad'); syncAll(); return; }
  if (b.id === 'runBtn') { S.auto = !S.auto; $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); return; }
  if (b.id === 'prevBtn') goStep(S.step - 1); else if (b.id === 'nextBtn') goStep(S.step + 1);
});

$('vl').addEventListener('input', (e) => {
  const v = +e.target.value, id = e.target.id;
  const SL = {slTire: 'tireBar', slTread: 'treadMm', slBump: 'bumpMm', slSteer: 'steerDeg', slAirBar: 'airTankBar', slSpeed: 'speedKmh', slReact: 'reactSec', slEngRpm: 'engRpm', slBattNom: 'battNominalV', slNight: 'nightPct', slImpact: 'impactKmh', slSlope: 'slopeDeg'};
  if (SL[id]) S[SL[id]] = v;
  else if (id === 'slProg') { S.prog = v / 100; S.auto = false; }
  else if (id === 'slBrake') { S.brakePct = v; S.auto = false; }
  else if (id === 'slCrashMs') { S.crashMs = v; S.crashTest = true; S.auto = false; }
  renderTopAndOverlays(); $('pBody').innerHTML = renderChsPanelHtml(S); capNhatThanh($('guide'), renderGuideHtml(S, STEPS)); scn.dirty();
});
$('closeHelp').onclick = () => $('helpModal').classList.remove('on');
const gl = $('gl'); let drag = null;
// Chỗ nắm kéo: trúng bàn đạp, hoặc lệch tối đa 16 px (ngón tay và bàn tay AR không chính xác như chuột)
const timVai = (x, y, h) => { if (h?.dragRole) return h.dragRole; for (let i = 0; i < 8; i++) { const r = scn.pick(x + 16 * Math.cos(i * Math.PI / 4), y + 16 * Math.sin(i * Math.PI / 4))?.dragRole; if (r) return r; } return null; };
gl.addEventListener('pointerdown', (e) => { gl.setPointerCapture(e.pointerId); const h = scn.pick(e.clientX, e.clientY); drag = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pan: S.pan3d || e.button === 2 || e.shiftKey, role: timVai(e.clientX, e.clientY, h), part: h?.part || '', dap0: S.brakePct}; gl.classList.add('drag'); });
gl.addEventListener('pointermove', (e) => {
  if (!drag) { const h = scn.pick(e.clientX, e.clientY); gl.classList.toggle('grip', !!(h && h.dragRole)); return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) >= 5) drag.di = true;
  if (drag.role === 'brake') {
    const sgn = S.station === 'hyd_brake' ? -1 : 1;
    S.brakePct = Math.max(0, Math.min(100, Math.round(drag.dap0 + ((e.clientX - drag.x0) * sgn + e.clientY - drag.y0) * 0.5)));
    S.auto = false; syncAll();
  }
  else if (drag.pan) scn.pan(dx, dy); else scn.orbit(dx, dy);
  drag.x = e.clientX; drag.y = e.clientY;
});
gl.addEventListener('pointerup', (e) => { if (drag && !drag.di && drag.part && PART_INFO[drag.part]) { S.inspKey = drag.part; chsAudio.stepDone(); renderInspector(); } gl.classList.remove('drag'); drag = null; });
gl.addEventListener('contextmenu', (e) => e.preventDefault());
gl.addEventListener('wheel', (e) => { e.preventDefault(); scn.zoom(Math.exp(e.deltaY * 0.0012)); }, {passive: false});
new ResizeObserver(syncSize).observe($('vlStage'));
addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input:not([type=range]),textarea,select')) return;
  if (e.key === 'Escape') { $('helpModal').classList.remove('on'); S.inspKey = null; renderInspector(); scn.setView(GOCNHIN()); }
  if (e.key >= '1' && e.key <= '6') goStep(+e.key - 1);
  if (e.key === ' ') { e.preventDefault(); S.auto = !S.auto; $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); }
  if (e.key.toLowerCase() === 'f') triggerFault();
});

if (window.BGShell) {
  window.BGShell.mount({id: 'khung-gam-an-toan', title: 'Khung gầm, Trang bị điện & An toàn Ô tô', subject: 'Công nghệ 11', variant: 'pho-thong',
    objectives: ['Giải phẫu lốp 7 lớp, đảo lốp chữ X, hệ thống treo Độc lập/Phụ thuộc & giảm chấn (Bài 23).', 'Phân tích trợ lực lái thủy lực, hình thang lái Ackermann & phanh thủy lực/khí nén/ABS (Bài 24–25).', 'Vận dụng sơ đồ điện ô tô, khởi động Bendix, đèn cảnh báo Tablo và quy tắc an toàn 50 m (Bài 26–27).'],
    steps: STEPS.map((s) => ({t: s.title, note: s.body, ask: s.ask || null})), go: (i) => goStep(i, true), end: () => {}});
}

applyLayout(); syncAll(); window.LIVE = {step: goStep, S, man: scn.toScreen, sync: syncAll, scn};
let lastT = performance.now(), uiCool = 0, hissed = false;
function sampleTelemetry(T) {
  if (S.station === 'hyd_brake') { const h = computeHydBrakeState(S); return {w: (h.pABar / 95) * 34, b: (h.pBBar / 95) * 34 - 2}; }
  if (S.station === 'air_abs') {
    const ab = computeAirAbsState(S);
    if (S.airMode !== 'abs_wet') return {w: (ab.chamberBar / 8) * 34, b: (ab.tankBar / 10) * 34};
    const u = S.prog ?? 0.5, brk = u >= 0.22, tau = brk ? Math.min(1, (u - 0.22) / 0.68) : 0;
    return {w: brk && tau < 1 ? (ab.absOn ? 18 + Math.sin(T * 45) * 14 : 32) : 0, b: (1 - tau) * 34};
  }
  if (S.station === 'steering') { const st = computeSteerState(S); return {w: st.degIn, b: st.degOut}; }
  if (S.station === 'elec_safety') { const es = computeElecSafetyState(S); return {w: (es.battV - 10) * 7, b: Math.min(35, (es.totalStopM / 70) * 34)}; }
  const sp = computeSuspState(S, T); return {w: sp.wheelL * 0.6, b: sp.osc * (sp.worn ? 28 : 12)};
}
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; const T = now / 1000;
  if (S.auto) {
    S.prog = (S.prog + dt * 0.22 * (S.speed || 0.5)) % 1;
    if (S.station === 'elec_safety' && S.elecMode === 'cockpit_srs' && S.crashTest) S.crashMs = Math.round(S.prog * 120);
    if (S.station === 'hyd_brake' || (S.station === 'air_abs' && S.airMode === 'pneumatic_12')) {
      const p = S.prog, cyc = p < 0.42 ? (p / 0.42) : p < 0.52 ? 1 : p < 0.90 ? (1 - (p - 0.52) / 0.38) : 0;
      S.brakePct = Math.round(cyc * 94);
      if (S.station === 'air_abs' && p >= 0.52 && p < 0.65 && !hissed) { hissed = true; chsAudio.airHiss(); }
      if (p < 0.48) hissed = false;
    }
    if ((uiCool += dt) > 0.12) { uiCool = 0; S.hist.push(sampleTelemetry(T)); if (S.hist.length > 40) S.hist.shift(); updateLiveDom(S); }
  }
  if (scn.frame(S, T, S.auto)) syncCalloutsOverlay(ov, S, scn.toScreen, gl.getBoundingClientRect(), getStationCallouts);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
if (new URLSearchParams(location.search).has('kiemthu')) { const r = runSelfCheck(); window.__KIEMTHU = r; toast(`KIỂM THỬ CHẶNG 6: ${r.pass}/${r.total} ĐẠT`, 'ok'); }
