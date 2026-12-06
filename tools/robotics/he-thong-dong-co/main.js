// Giao diện Split-Studio Chặng 4: Động cơ 2 kì, Diesel & Các hệ thống Động cơ đốt trong (SGK CN11 Chương V–VI, Bài 15–20).
import {STATIONS, STATION_PHASES, PART_INFO, PREDICTIONS, SYS_QUIZ} from './systems_db.js';
import {computeLubeMetrics, computeCoolingMetrics, computeFuelAndIgnMetrics} from './thermo_sim.js';
import {engAudio} from './engine_audio.js';
import {createSystemsScene, anchorOf} from './powertrain3d.js';
import {renderTopBarHtml, renderInspectorHtml, renderSysPanelHtml, updateLiveDom, renderGuideHtml} from './analysis_panel.js';
import {STUDIO_CSS} from './studio_css.js';
import {STEPS, openPrintSystemsSheet, runSelfCheck} from './curriculum.js';

const stTag = document.createElement('style'); stTag.textContent = STUDIO_CSS; document.head.appendChild(stTag);
const TABS = [['diagram', '📐 Sơ đồ chuẩn 5 sách'], ['telemetry', '📈 Băng ghi Nhiệt – Áp suất'], ['quiz_a4', '🖨️ Kỹ sư & Phiếu A4']];
const $ = (id) => document.getElementById(id);

document.getElementById('app').innerHTML = `<div class="vl" id="vl">
  <nav class="vl-tabs" id="vlTabs" aria-label="Các chặng bài học"></nav>
  <section class="vl-stage vl-card" aria-label="Phòng thí nghiệm Động cơ đốt trong 3D">
    <canvas id="gl" role="img" tabindex="0" aria-label="Mô phỏng 3D Hệ thống cơ khí động lực, Động cơ xăng 2 kì vs Diesel 4 kì, Bôi trơn cưỡng bức, Làm mát van hằng nhiệt, Phun xăng EFI - Common Rail và Khởi động - Đánh lửa CDI."></canvas>
    <div class="vl-ov tl" id="topOv"></div><div class="vl-ov bl" id="stOv"></div>
    <aside class="vl-insp" id="inspCard" aria-live="polite"></aside>
    <div class="vl-pin"><i>!</i><span>Bấm lên bất kì chi tiết 3D nào để phát sáng &amp; đọc Hồ sơ Kĩ thuật; nắm kéo Pít-tông / Van hằng nhiệt / Bánh răng đề ngay trên 3D!</span></div>
    <div class="vl-zc"><button class="vl-zb" data-z="in" title="Phóng to (+)">+</button><button class="vl-zb" data-z="out" title="Thu nhỏ (−)">−</button>
      <button class="vl-zb" data-z="fit" title="Góc chuẩn (Esc)" style="font-size:12px">1:1</button><button class="vl-zb" id="panBtn" data-z="pan" title="Kéo di chuyển cảnh" style="font-size:14px">✥</button></div>
    <div class="vl-coach" id="coach"></div><div class="vl-toast" id="toast" role="status"></div>
  </section>
  <section class="vl-paper vl-card" aria-label="Sơ đồ nguyên lí & Băng ghi thông số"><div class="vl-ph"><h3>Hồ sơ Nguyên lí &amp; Chẩn đoán</h3><div id="tabBar" style="display:flex;gap:4px;flex-wrap:wrap"></div></div><div class="vl-pbody" id="pBody"></div></section>
  <section class="vl-guide vl-card" id="guide"></section>
</div>
<div class="vl-modal" id="helpModal"><div class="vl-mcard"><h3>Hướng dẫn Thực hành Hệ thống Động cơ đốt trong</h3>
  <p style="font-size:14px;line-height:1.6;color:#334155">• <b>Đối chiếu chuẩn 5 cuốn PDF</b>: Kết nối tri thức (Hình 15.2, 18.4, 20.2–20.10), Cánh Diều (Hình 21.2, 21.4 Common Rail, 22.2–22.3) và Sách Cũ (Hình 29.2 CDI).<br>• <b>Bấm lên chi tiết 3D</b>: xem cấu tạo &amp; nguyên lí từng van/bơm.<br>• <b>Phím tắt</b>: <b>1–6</b> đổi chặng · <b>Space</b> dừng/chạy · <b>F</b> tung sự cố bắt bệnh · <b>Esc</b> góc chuẩn.</p>
  <button class="vl-btn pri" id="closeHelp">Đóng (Esc)</button></div></div>`;

const S = {
  step: 0, station: 'power_sys', prog: 0.1, auto: true, speed: 1.0, rpm: 2400, loadPct: 65,
  machIdx: 0, govOff: false, engMode: '2t', dieselEps: 18,
  oilTemp: 76, filterClog: false, overPress: false,
  coolTemp: 86, stuckThermostat: false,
  fuelType: 'diesel', swapFilters: false, cranking: false, killSwitch: false,
  inspKey: null, hist: [], faultIdx: 0, qIdx: 0, qPick: null, tab: 'diagram', diagPick: {}, pan3d: false, soundOn: true,
  layout: (() => { try { return localStorage.getItem('htdc:layout') || 'both'; } catch { return 'both'; } })(),
  lowSpec: (() => { try { return localStorage.getItem('htdc:low') === '1'; } catch { return false; } })(),
  visited: new Set([0]),
};

const scn = createSystemsScene($('gl'));
if (S.lowSpec) scn.setLowSpec(true);
let toastT = 0;
function toast(msg, kind = '') { const t = $('toast'); t.textContent = msg; t.className = `vl-toast on ${kind}`; clearTimeout(toastT); toastT = setTimeout(() => { t.className = 'vl-toast'; }, 3400); }
function applyLayout() {
  const r = $('vl'); r.classList.remove('l-3d', 'l-a4'); if (S.layout === '3d') r.classList.add('l-3d'); if (S.layout === 'a4') r.classList.add('l-a4');
  setTimeout(() => { const b = $('gl').getBoundingClientRect(); scn.resize(Math.round(b.width), Math.round(b.height)); }, 40);
}
function renderInspector() { const box = $('inspCard'), h = renderInspectorHtml(S.inspKey); box.classList.toggle('on', !!h); box.innerHTML = h; scn.dirty(); }
function updatePhaseHighlights() {
  const phs = STATION_PHASES[S.station] || [];
  document.querySelectorAll('.vl-phbtn').forEach((el, i) => { const n = phs[i + 1] ? phs[i + 1][0] : 1.01; el.classList.toggle('on', S.prog >= phs[i][0] - 0.04 && S.prog < n - 0.04); });
}
function renderTopAndOverlays() {
  const lb = computeLubeMetrics(S), cl = computeCoolingMetrics(S), fm = computeFuelAndIgnMetrics(S);
  $('vlTabs').innerHTML = renderTopBarHtml(S, STEPS);
  const badge = S.station === 'lube' ? `${lb.mainGalleryBar} bar · T_dầu ${S.oilTemp}°C`
    : S.station === 'cool' ? `T_nước ${cl.effectiveTemp}°C · Qua két ${Math.round(cl.radShare * 100)}%`
    : S.station === 'fuel' ? `Áp suất Rail ${fm.railBar} bar · Xung ${fm.pulseMs} ms` : `${S.rpm} v/p · ${fm.genHz} Hz`;
  $('topOv').innerHTML = `<span class="vl-chip b">${STATIONS[S.station].name} · <span class="mono">${badge}</span></span>`;
  $('stOv').innerHTML = Object.values(STATIONS).map((x) => `<button class="vl-chip ${S.station === x.id ? 'on' : ''}" data-st="${x.id}">${x.short}</button>`).join('');
  $('tabBar').innerHTML = TABS.map(([k, lb2]) => `<button class="vl-tg ${S.tab === k ? 'on' : ''}" data-tab="${k}">${lb2}</button>`).join('');
  renderInspector();
}
function syncAll() { renderTopAndOverlays(); $('pBody').innerHTML = renderSysPanelHtml(S); $('guide').innerHTML = renderGuideHtml(S, STEPS); updatePhaseHighlights(); scn.dirty(); }
function goStep(idx) {
  S.step = Math.max(0, Math.min(STEPS.length - 1, idx)); S.visited.add(S.step);
  const st = STEPS[S.step]; Object.assign(S, {station: st.station, tab: st.tab, auto: true, inspKey: null});
  scn.setView('hero'); syncAll();
}
const FAULTS = [
  [{station: 'lube', filterClog: true, tab: 'diagram'}, '🚨 SỰ CỐ: Bầu lọc dầu (6) tắc bẩn! Quan sát Van an toàn lọc (5) tự mở cứu trục khuỷu!'],
  [{station: 'cool', stuckThermostat: true, coolTemp: 96, tab: 'telemetry'}, '🚨 SỰ CỐ: Van hằng nhiệt (4) kẹt đóng ở tải nặng → Nước không ra két (5) gây sôi nước!'],
  [{station: 'fuel', fuelType: 'diesel', swapFilters: true, tab: 'diagram'}, '🚨 SỰ CỐ: Lắp ngược Bầu lọc thô ⇄ Lọc tinh trên động cơ Diesel làm kẹt xước Vòi phun!'],
];
function triggerFault() { const [p, msg] = FAULTS[S.faultIdx++ % FAULTS.length]; Object.assign(S, p, {auto: true}); engAudio.alarm(); toast(msg, 'bad'); syncAll(); }

$('vl').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'closeInsp') { S.inspKey = null; renderInspector(); return; }
  if (b.dataset.step !== undefined) { goStep(+b.dataset.step); return; }
  if (b.dataset.ph !== undefined) { S.prog = +b.dataset.ph; S.auto = false; engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.st) { S.station = b.dataset.st; S.inspKey = null; scn.setView('hero'); syncAll(); return; }
  if (b.dataset.tab) { S.tab = b.dataset.tab; renderTopAndOverlays(); $('pBody').innerHTML = renderSysPanelHtml(S); return; }
  if (b.dataset.lay) { S.layout = b.dataset.lay; try { localStorage.setItem('htdc:layout', S.layout); } catch {} applyLayout(); renderTopAndOverlays(); return; }
  if (b.id === 'sndBtn') { S.soundOn = !S.soundOn; engAudio.enabled = S.soundOn; renderTopAndOverlays(); return; }
  if (b.id === 'ecoBtn') { S.lowSpec = !S.lowSpec; try { localStorage.setItem('htdc:low', S.lowSpec ? '1' : '0'); } catch {} scn.setLowSpec(S.lowSpec); renderTopAndOverlays(); return; }
  if (b.id === 'helpBtn') { $('helpModal').classList.add('on'); return; }
  if (b.dataset.mach !== undefined) { S.machIdx = +b.dataset.mach; engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.scyc) { S.subCyc = b.dataset.scyc; engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.cmode) { S.coolMode = S.coolMode === 'air' ? 'water' : 'air'; engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.ct !== undefined) { S.coolMode = 'water'; S.coolTemp = +b.dataset.ct; S.stuckThermostat = false; engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.ft) { S.fuelType = b.dataset.ft; S.swapFilters = false; engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.a === 'toggle_gov') { S.govOff = !S.govOff; S.machIdx = 2; syncAll(); return; }
  if (b.dataset.a === 'toggle_clog') { S.filterClog = !S.filterClog; if (S.filterClog) engAudio.alarm(); syncAll(); return; }
  if (b.dataset.a === 'toggle_overp') { S.overPress = !S.overPress; if (S.overPress) engAudio.alarm(); syncAll(); return; }
  if (b.dataset.a === 'reset_all') { Object.assign(S, {filterClog: false, overPress: false, stuckThermostat: false, swapFilters: false, oilTemp: 76, coolTemp: 86}); engAudio.stepDone(); toast('🔧 Đã bảo dưỡng toàn bộ lọc, van hằng nhiệt & dầu mới!', 'ok'); syncAll(); return; }
  if (b.dataset.a === 'toggle_stuck') { S.stuckThermostat = !S.stuckThermostat; if (S.stuckThermostat) engAudio.alarm(); syncAll(); return; }
  if (b.dataset.a === 'toggle_swap') { S.swapFilters = !S.swapFilters; if (S.swapFilters) engAudio.alarm(); syncAll(); return; }
  if (b.dataset.a === 'toggle_crank') { S.cranking = !S.cranking; if (S.cranking) engAudio.starterCrank(); syncAll(); return; }
  if (b.dataset.a === 'toggle_kill') { S.killSwitch = !S.killSwitch; syncAll(); return; }
  if (b.dataset.a === 'random_fault') { triggerFault(); return; }
  if (b.dataset.qp !== undefined) { S.qPick = +b.dataset.qp; $('pBody').innerHTML = renderSysPanelHtml(S); return; }
  if (b.dataset.a === 'q_prev' || b.dataset.a === 'q_next') { S.qIdx = (S.qIdx + (b.dataset.a === 'q_next' ? 1 : SYS_QUIZ.length - 1)) % SYS_QUIZ.length; S.qPick = null; $('pBody').innerHTML = renderSysPanelHtml(S); return; }
  if (b.dataset.a === 'print_a4') { openPrintSystemsSheet(S); return; }
  if (b.dataset.z) {
    if (b.dataset.z === 'in') scn.zoom(0.84); else if (b.dataset.z === 'out') scn.zoom(1.18);
    else if (b.dataset.z === 'fit') scn.setView('hero'); else { S.pan3d = !S.pan3d; $('panBtn').classList.toggle('on', S.pan3d); } return;
  }
  if (b.dataset.dp !== undefined) {
    const i = +b.dataset.dp, p = PREDICTIONS[S.station]; S.diagPick[S.station] = i; Object.assign(S, p.setup);
    toast(i === p.ans ? '✅ Chẩn đoán chính xác! Quan sát mô hình 3D kiểm chứng.' : '💡 Hãy quan sát đường đi trên mô hình 3D & sơ đồ SGK!', i === p.ans ? 'ok' : 'bad'); syncAll(); return;
  }
  if (b.id === 'runBtn') { S.auto = !S.auto; $('guide').innerHTML = renderGuideHtml(S, STEPS); return; }
  if (b.id === 'prevBtn') goStep(S.step - 1); else if (b.id === 'nextBtn') goStep(S.step + 1);
});

$('vl').addEventListener('input', (e) => {
  const v = +e.target.value, id = e.target.id;
  if (id === 'slProg') { S.prog = v / 100; S.auto = false; e.target.nextElementSibling.textContent = `${v}%`; updatePhaseHighlights(); if (S.tab === 'diagram') $('pBody').innerHTML = renderSysPanelHtml(S); else updateLiveDom(S); scn.dirty(); return; }
  if (id === 'slCoolT') { S.coolTemp = v; e.target.nextElementSibling.textContent = `${v}°C`; }
  if (id === 'slOilT') { S.oilTemp = v; S.loadPct = Math.min(100, Math.max(20, v - 5)); e.target.nextElementSibling.textContent = `${v}°C`; }
  renderTopAndOverlays(); $('pBody').innerHTML = renderSysPanelHtml(S); scn.dirty();
});
$('closeHelp').onclick = () => $('helpModal').classList.remove('on');

const gl = $('gl'); let drag = null;
gl.addEventListener('pointerdown', (e) => { gl.setPointerCapture(e.pointerId); const h = scn.pick(e.clientX, e.clientY); drag = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pan: S.pan3d || e.button === 2 || e.shiftKey, role: h?.dragRole || null, part: h?.part || ''}; gl.classList.add('drag'); });
gl.addEventListener('pointermove', (e) => {
  if (!drag) { const h = scn.pick(e.clientX, e.clientY); gl.classList.toggle('grip', !!(h && h.dragRole)); return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (drag.role === 'prog') {
    S.prog = (((S.prog + (Math.abs(dx) > Math.abs(dy) ? dx : dy) / 180) % 1) + 1) % 1; S.auto = false;
    if (S.station === 'cool') S.coolTemp = Math.round(45 + S.prog * 60);
    if (S.station === 'ign_start') S.cranking = S.prog > 0.45;
    syncAll();
  } else if (drag.pan) scn.pan(dx, dy); else scn.orbit(dx, dy);
  drag.x = e.clientX; drag.y = e.clientY;
});
gl.addEventListener('pointerup', (e) => {
  if (drag && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5 && drag.part && PART_INFO[drag.part]) { S.inspKey = drag.part; engAudio.stepDone(); renderInspector(); }
  gl.classList.remove('drag'); drag = null;
});
gl.addEventListener('contextmenu', (e) => e.preventDefault());
gl.addEventListener('wheel', (e) => { e.preventDefault(); scn.zoom(Math.exp(e.deltaY * 0.0012)); }, {passive: false});
addEventListener('resize', () => { const r = gl.getBoundingClientRect(); scn.resize(Math.round(r.width), Math.round(r.height)); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { $('helpModal').classList.remove('on'); S.inspKey = null; renderInspector(); scn.setView('hero'); }
  if (e.key >= '1' && e.key <= '6') goStep(+e.key - 1);
  if (e.key === ' ') { e.preventDefault(); S.auto = !S.auto; $('guide').innerHTML = renderGuideHtml(S, STEPS); }
  if (e.key.toLowerCase() === 'f') triggerFault();
});

if (window.BGShell) {
  window.BGShell.mount({id: 'he-thong-dong-co', title: 'Động cơ 2 kì, Diesel & Các hệ thống Động cơ đốt trong', subject: 'Công nghệ 11', variant: 'pho-thong',
    objectives: ['Trình bày sơ đồ khối hệ thống cơ khí động lực (Bài 15).', 'Phân biệt nguyên lí làm việc động cơ xăng 2 kì (360°) và Diesel 4 kì (720°) (Bài 18).', 'Giải thích cấu tạo, nguyên lí các hệ thống Bôi trơn, Làm mát van hằng nhiệt, Phun xăng EFI – Diesel Common Rail, Khởi động điện & Đánh lửa CDI (Bài 20).'],
    steps: STEPS.map((s) => ({t: s.title, note: s.body, ask: s.ask || null})), go: (i) => goStep(i), end: () => {}});
}

applyLayout(); syncAll();
let lastT = performance.now(), sndCool = 0, uiCool = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; const T = now / 1000;
  if (S.auto) {
    S.prog = (S.prog + dt * 0.16 * S.speed) % 1;
    const sl = $('slProg'); if (sl) { sl.value = Math.round(S.prog * 100); sl.nextElementSibling.textContent = `${sl.value}%`; }
    updatePhaseHighlights();
    if ((sndCool += dt) > 0.48) { sndCool = 0; if (S.station === 'two_diesel') engAudio.pulse2T(); else if (S.station === 'ign_start' && !S.killSwitch) engAudio.sparkSnap(); }
    if ((uiCool += dt) > 0.11) {
      uiCool = 0; const lb = computeLubeMetrics(S), cl = computeCoolingMetrics(S);
      S.hist.push({p: lb.mainGalleryBar + Math.sin(T * 5) * 0.08, t: cl.effectiveTemp + Math.cos(T * 2.4) * 0.7});
      if (S.hist.length > 40) S.hist.shift();
      if (S.station === 'two_diesel' && S.tab === 'diagram') $('pBody').innerHTML = renderSysPanelHtml(S); else updateLiveDom(S);
    }
  }
  scn.frame(S, T, true);
  const c = $('coach'), st = STEPS[S.step], pAnc = S.inspKey ? scn.partAnchor(S.inspKey) : null, anc = pAnc || anchorOf(S.station);
  if (anc && S.layout !== 'a4') { const [x, y] = scn.toScreen(anc), r = gl.getBoundingClientRect(); c.textContent = pAnc && PART_INFO[S.inspKey] ? `📍 ${PART_INFO[S.inspKey].title}` : st.coach; c.style.left = `${x - r.left}px`; c.style.top = `${y - r.top}px`; c.style.display = 'block'; } else c.style.display = 'none';
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
if (new URLSearchParams(location.search).has('kiemthu')) { const r = runSelfCheck(); window.__KIEMTHU = r; toast(`KIỂM THỬ CHẶNG 4: ${r.pass}/${r.total} ĐẠT`, 'ok'); }
