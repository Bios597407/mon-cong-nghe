// Giao diện Split-Studio Chặng 4: Động cơ 2 kì, Diesel & Các hệ thống Động cơ đốt trong (SGK CN11 Chương V–VI, Bài 15–20).
import {PART_INFO, PREDICTIONS, SYS_QUIZ} from './systems_db.js';
import {phaBam, phaDang, vn} from './pha.js';
import {computeLubeMetrics, computeCoolingMetrics, computeFuelAndIgnMetrics} from './thermo_sim.js';
import {engAudio} from './engine_audio.js';
import {createSystemsScene} from './powertrain3d.js';
import {mountCalloutsOverlay, syncCalloutsOverlay} from './callouts_ui.js';
import {renderTopBarHtml, renderInspectorHtml, renderSysPanelHtml, updateLiveDom, renderGuideHtml, predKeyOf} from './analysis_panel.js';
import {STUDIO_CSS} from './studio_css.js';
import {STEPS, openPrintSystemsSheet, runSelfCheck} from './curriculum.js';

const stTag = document.createElement('style'); stTag.textContent = STUDIO_CSS; document.head.appendChild(stTag);
const TABS = [['diagram', '📐 Sơ đồ chuẩn 5 sách'], ['telemetry', '📈 Băng ghi Nhiệt – Áp suất'], ['quiz_a4', '🖨️ Kỹ sư & Phiếu A4']];
const $ = (id) => document.getElementById(id);

document.getElementById('app').innerHTML = `<div class="vl" id="vl">
  <nav class="vl-tabs" id="vlTabs" aria-label="Các chặng bài học"></nav>
  <section class="vl-stage vl-card" id="vlStage" aria-label="Phòng thí nghiệm Động cơ đốt trong 3D">
    <canvas id="gl" role="img" tabindex="0" aria-label="Mô phỏng 3D cắt dọc Hệ thống cơ khí động lực, Động cơ xăng 2 kì vs Diesel 4 kì, Bôi trơn cưỡng bức, Làm mát van hằng nhiệt, Phun xăng EFI - Common Rail và Khởi động - Đánh lửa CDI."></canvas>
    <aside class="vl-insp" id="inspCard" aria-live="polite"></aside>
    <div class="vl-zc"><button class="vl-zb" data-z="in" title="Phóng to (+)">+</button><button class="vl-zb" data-z="out" title="Thu nhỏ (−)">−</button>
      <button class="vl-zb" data-z="fit" title="Góc chuẩn (Esc)" style="font-size:12px">1:1</button><button class="vl-zb" id="panBtn" data-z="pan" title="Kéo di chuyển cảnh" style="font-size:14px">✥</button></div>
    <div class="vl-toast" id="toast" role="status"></div>
  </section>
  <section class="vl-paper vl-card" aria-label="Sơ đồ nguyên lí & Băng ghi thông số"><div class="vl-ph"><h3>Hồ sơ Nguyên lí &amp; Chẩn đoán</h3><div id="tabBar" style="display:flex;gap:4px;flex-wrap:wrap"></div></div><div class="vl-pbody" id="pBody"></div></section>
  <section class="vl-guide vl-card" id="guide"></section>
</div>
<div class="vl-modal" id="helpModal"><div class="vl-mcard"><h3>Hướng dẫn Thực hành Phòng Lab 3D Cắt dọc</h3>
  <p style="font-size:14px;line-height:1.6;color:#334155">• <b>Nhãn gióng 3D</b>: Bấm trực tiếp vào bất kỳ thẻ tên nào trên cảnh 3D hoặc bấm lên chi tiết máy để đọc Hồ sơ Kĩ thuật.<br>• <b>Chế độ quan sát</b>: Dùng thanh <b>×0.25 / ×0.5 / ×1.0</b> để chạy chậm xem pít-tông, van bi &amp; van hằng nhiệt đóng/mở; bấm <b>🔪 Nhìn xuyên</b> để soi sâu bên trong thân máy.<br>• <b>Phím tắt</b>: <b>1–6</b> đổi chặng · <b>Space</b> dừng/chạy · <b>F</b> tung sự cố bắt bệnh · <b>Esc</b> góc chuẩn.</p>
  <button class="vl-btn pri" id="closeHelp">Đóng (Esc)</button></div></div>`;

const S = {
  step: 0, station: 'power_sys', prog: 0.12, auto: true, speed: 0.5, rpm: 2400, loadPct: 65,
  machIdx: 0, govOff: false, engMode: '2t', dieselEps: 18, subCyc: 'cycles',
  oilTemp: 76, filterClog: false, overPress: false, coolMode: 'water', coolTemp: 86, stuckThermostat: false,
  fuelType: 'diesel', swapFilters: false, cranking: false, killSwitch: false,
  st6Mode: 'starter', startSeq: 'auto', battNomV: 12.6, ignType: 'cdi', startBoost: false, advDeg: 15, egrPct: 18, sootPct: 28, regenOn: false,
  inspKey: null, hist: Array.from({length: 14}, (_, i) => ({p: 3.3 + Math.sin(i * 0.6) * 0.1, t: 85 + Math.cos(i * 0.4) * 1.2})), faultIdx: 0, qIdx: 0, qPick: null, tab: 'diagram', diagPick: {}, pan3d: false, soundOn: true,
  xrayOn: false, labelsOn: true,
  layout: (() => { try { return localStorage.getItem('htdc:layout') || 'both'; } catch { return 'both'; } })(),
  lowSpec: (() => { try { return localStorage.getItem('htdc:low') === '1'; } catch { return false; } })(),
  visited: new Set([0]),
};

const scn = createSystemsScene($('gl'));
if (S.lowSpec) scn.setLowSpec(true);
let toastT = 0;
function toast(msg, kind = '') { const t = $('toast'); t.textContent = msg; t.className = `vl-toast on ${kind}`; clearTimeout(toastT); toastT = setTimeout(() => { t.className = 'vl-toast'; }, 3400); }
const chuTien = () => (S.station === 'two_diesel' ? `${Math.round(S.prog * 720)}°` : `${Math.round(S.prog * 100)}%`);
const syncSize = () => { const b = $('gl').getBoundingClientRect(); if (scn.resize(Math.round(b.width), Math.round(b.height))) scn.frame(S, performance.now() / 1000, S.auto); scn.dirty(); }; // đổi cỡ thì vẽ lại ngay, không để lộ khung trống
function applyLayout() {
  const r = $('vl'); r.classList.remove('l-3d', 'l-a4'); if (S.layout === '3d') r.classList.add('l-3d'); if (S.layout === 'a4') r.classList.add('l-a4');
  syncSize(); requestAnimationFrame(syncSize);
}
function renderInspector() { const box = $('inspCard'), h = renderInspectorHtml(S.inspKey); box.classList.toggle('on', !!h); box.innerHTML = h; scn.dirty(); }
function updatePhaseHighlights() { const k = phaDang(S); document.querySelectorAll('.vl-phbtn').forEach((el, i) => el.classList.toggle('on', i === k)); }
function renderTopAndOverlays() {
  $('vlTabs').innerHTML = renderTopBarHtml(S, STEPS);
  $('tabBar').innerHTML = TABS.map(([k, lb2]) => `<button class="vl-tg ${S.tab === k ? 'on' : ''}" data-tab="${k}">${lb2}</button>`).join('');
  renderInspector();
}
const curView = () => (S.station === 'ign_start' ? (S.st6Mode || 'starter') : S.station);
function syncAll() { renderTopAndOverlays(); $('pBody').innerHTML = renderSysPanelHtml(S); $('guide').innerHTML = renderGuideHtml(S, STEPS); updatePhaseHighlights(); scn.dirty(); }
function goStep(idx, tuKhung = false) {
  S.step = Math.max(0, Math.min(STEPS.length - 1, idx)); S.visited.add(S.step);
  const st = STEPS[S.step]; Object.assign(S, {station: st.station, tab: st.tab, auto: true, inspKey: null});
  scn.setView(curView()); syncAll();
  if (!tuKhung) window.BGShell?.update?.(S.step); // báo bước đang học cho phim hướng dẫn và màn hình giáo viên
}

const ov = mountCalloutsOverlay($('vlStage'), (op, val) => {
  if (op === 'play') { S.auto = !S.auto; $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); }
  else if (op === 'spd') { S.speed = +val; S.auto = true; scn.dirty(); }
  else if (op === 'xray') { S.xrayOn = !S.xrayOn; scn.setXray(S.xrayOn); }
  else if (op === 'labels') { S.labelsOn = S.labelsOn === false; scn.dirty(); }
  else if (op === 'inspect' && PART_INFO[val]) { S.inspKey = val; engAudio.stepDone(); renderInspector(); }
});

const FAULTS = [
  [{step: 2, station: 'lube', filterClog: true, tab: 'diagram'}, '🚨 SỰ CỐ: Bầu lọc dầu (6) tắc bẩn! Quan sát Van an toàn lọc (5) tự mở nối tắt cứu trục khuỷu!'],
  [{step: 3, station: 'cool', coolMode: 'water', stuckThermostat: true, coolTemp: 96, tab: 'diagram'}, '🚨 SỰ CỐ: Van hằng nhiệt (4) kẹt đóng ở tải nặng → Nước không ra két (5) gây sôi bọt!'],
  [{step: 4, station: 'fuel', fuelType: 'diesel', swapFilters: true, tab: 'diagram'}, '🚨 SỰ CỐ: Lắp ngược Bầu lọc thô ⇄ Lọc tinh trên động cơ Diesel làm kẹt xước Vòi phun!'],
  [{step: 5, station: 'ign_start', st6Mode: 'exhaust_egr', sootPct: 88, regenOn: false, tab: 'diagram'}, '🚨 SỰ CỐ: Lọc hạt muội DPF nghẹt đầy 88%! Bấm [Tái sinh đốt muội DPF] đốt sạch ở 615°C!'],
];
function triggerFault() { const [p, msg] = FAULTS[S.faultIdx++ % FAULTS.length]; Object.assign(S, p, {auto: true}); S.visited.add(S.step); scn.setView(curView()); engAudio.alarm(); toast(msg, 'bad'); syncAll(); window.BGShell?.update?.(S.step); }

$('vl').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'closeInsp') { S.inspKey = null; renderInspector(); return; }
  if (b.dataset.step !== undefined) { goStep(+b.dataset.step); return; }
  if (b.dataset.ph !== undefined) { phaBam(S, +b.dataset.ph); engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.st) { S.station = b.dataset.st; S.inspKey = null; scn.setView(curView()); syncAll(); return; }
  if (b.dataset.tab) { S.tab = b.dataset.tab; renderTopAndOverlays(); $('pBody').innerHTML = renderSysPanelHtml(S); return; }
  if (b.dataset.lay) { S.layout = b.dataset.lay; try { localStorage.setItem('htdc:layout', S.layout); } catch {} applyLayout(); syncAll(); return; }
  if (b.id === 'sndBtn') { S.soundOn = !S.soundOn; engAudio.enabled = S.soundOn; renderTopAndOverlays(); return; }
  if (b.id === 'ecoBtn') { S.lowSpec = !S.lowSpec; try { localStorage.setItem('htdc:low', S.lowSpec ? '1' : '0'); } catch {} scn.setLowSpec(S.lowSpec); renderTopAndOverlays(); return; }
  if (b.id === 'helpBtn') { $('helpModal').classList.add('on'); return; }
  if (b.dataset.mach !== undefined) { S.machIdx = +b.dataset.mach; engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.scyc) { S.subCyc = b.dataset.scyc; engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.cmode) { S.coolMode = S.coolMode === 'air' ? 'water' : 'air'; engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.ct !== undefined) { S.coolMode = 'water'; S.coolTemp = +b.dataset.ct; S.stuckThermostat = false; engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.ft) { S.fuelType = b.dataset.ft; S.swapFilters = false; engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.s6mode) { S.st6Mode = b.dataset.s6mode; S.inspKey = null; scn.setView(curView()); engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.sseq) { S.startSeq = 'auto'; S.cranking = false; S.prog = 0.06; S.auto = true; engAudio.starterCrank(); syncAll(); return; }
  if (b.dataset.igntype) { S.ignType = b.dataset.igntype; engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.a === 'toggle_gov') { S.govOff = !S.govOff; S.machIdx = 2; syncAll(); return; }
  if (b.dataset.a === 'toggle_clog') { S.filterClog = !S.filterClog; if (S.filterClog) engAudio.alarm(); syncAll(); return; }
  if (b.dataset.a === 'toggle_overp') { S.overPress = !S.overPress; if (S.overPress) engAudio.alarm(); syncAll(); return; }
  if (b.dataset.a === 'reset_all') { Object.assign(S, {filterClog: false, overPress: false, stuckThermostat: false, swapFilters: false, oilTemp: 76, coolTemp: 86, sootPct: 24, regenOn: false}); engAudio.stepDone(); toast('🔧 Đã bảo dưỡng toàn bộ lọc, van hằng nhiệt & dầu mới!', 'ok'); syncAll(); return; }
  if (b.dataset.a === 'toggle_stuck') { S.stuckThermostat = !S.stuckThermostat; if (S.stuckThermostat) engAudio.alarm(); syncAll(); return; }
  if (b.dataset.a === 'toggle_swap') { S.swapFilters = !S.swapFilters; if (S.swapFilters) engAudio.alarm(); syncAll(); return; }
  if (b.dataset.a === 'toggle_crank') { const hold = S.startSeq !== 'auto' && S.cranking; S.startSeq = 'manual'; S.cranking = !hold; if (S.cranking) engAudio.starterCrank(); syncAll(); return; }
  if (b.dataset.a === 'toggle_kill') { S.killSwitch = !S.killSwitch; syncAll(); return; }
  if (b.dataset.a === 'toggle_boost') { S.startBoost = !S.startBoost; engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.a === 'toggle_regen') { S.regenOn = !S.regenOn; if (S.regenOn) S.auto = true; engAudio.stepDone(); syncAll(); return; }
  if (b.dataset.a === 'clog_dpf') { S.regenOn = false; S.sootPct = 88; engAudio.alarm(); syncAll(); return; }
  if (b.dataset.a === 'random_fault') { triggerFault(); return; }
  if (b.dataset.qp !== undefined) { S.qPick = +b.dataset.qp; $('pBody').innerHTML = renderSysPanelHtml(S); return; }
  if (b.dataset.a === 'q_prev' || b.dataset.a === 'q_next') { S.qIdx = (S.qIdx + (b.dataset.a === 'q_next' ? 1 : SYS_QUIZ.length - 1)) % SYS_QUIZ.length; S.qPick = null; $('pBody').innerHTML = renderSysPanelHtml(S); return; }
  if (b.dataset.a === 'print_a4') { openPrintSystemsSheet(S); return; }
  if (b.dataset.z) {
    if (b.dataset.z === 'in') scn.zoom(0.84); else if (b.dataset.z === 'out') scn.zoom(1.18);
    else if (b.dataset.z === 'fit') scn.setView(curView()); else { S.pan3d = !S.pan3d; $('panBtn').classList.toggle('on', S.pan3d); } return;
  }
  if (b.dataset.dp !== undefined) {
    const i = +b.dataset.dp, pk = predKeyOf(S), p = PREDICTIONS[pk]; S.diagPick[pk] = i; Object.assign(S, p.setup);
    toast(i === p.ans ? '✅ Chẩn đoán chính xác! Quan sát mô hình 3D kiểm chứng.' : '💡 Hãy quan sát đường đi trên mô hình 3D & sơ đồ SGK!', i === p.ans ? 'ok' : 'bad'); syncAll(); return;
  }
  if (b.id === 'runBtn') { S.auto = !S.auto; $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); return; }
  if (b.id === 'prevBtn') goStep(S.step - 1); else if (b.id === 'nextBtn') goStep(S.step + 1);
});

$('vl').addEventListener('input', (e) => {
  const v = +e.target.value, id = e.target.id, lbEl = e.target.nextElementSibling;
  if (id === 'slProg') { S.prog = v / 100; S.auto = false; if (S.startSeq === 'manual') Object.assign(S, {startSeq: 'auto', cranking: false}); lbEl.textContent = chuTien(); updatePhaseHighlights(); updateLiveDom(S); scn.dirty(); return; }
  if (id === 'slLoad') { S.loadPct = v; lbEl.textContent = `${v}%`; } else if (id === 'slRpm') { S.rpm = v; lbEl.textContent = `${v} v/p`; }
  else if (id === 'slEps') { S.dieselEps = v; lbEl.textContent = `${v}:1`; } else if (id === 'slCoolT') { S.coolMode = 'water'; S.coolTemp = v; lbEl.textContent = `${v}°C`; }
  else if (id === 'slOilT') { S.oilTemp = v; lbEl.textContent = `${v}°C`; } else if (id === 'slBattV') { S.battNomV = v; lbEl.textContent = vn(`${v.toFixed(1)} V`); }
  else if (id === 'slEgr') { S.egrPct = v; lbEl.textContent = `${v}%`; } else if (id === 'slSoot') { S.sootPct = v; if (v >= 80) S.regenOn = false; lbEl.textContent = `${v}%`; }
  if (id === 'slLoad' && $('lvNmay')) $('lvNmay').textContent = `${computeFuelAndIgnMetrics(S).nMay} v/p`;
  renderTopAndOverlays(); $('pBody').innerHTML = renderSysPanelHtml(S); updatePhaseHighlights(); scn.dirty();
});
$('closeHelp').onclick = () => $('helpModal').classList.remove('on');
const gl = $('gl'); let drag = null;
gl.addEventListener('pointerdown', (e) => { gl.setPointerCapture(e.pointerId); const h = scn.pick(e.clientX, e.clientY); drag = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pan: S.pan3d || e.button === 2 || e.shiftKey, role: h?.dragRole || null, part: h?.part || ''}; gl.classList.add('drag'); });
gl.addEventListener('pointermove', (e) => {
  if (!drag) { const h = scn.pick(e.clientX, e.clientY); gl.classList.toggle('grip', !!(h && h.dragRole)); return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (drag.role === 'prog') {
    const di = (Math.abs(dx) > Math.abs(dy) ? dx : dy) / 320;
    if (S.station === 'cool') { S.coolMode = 'water'; drag.t = Math.max(40, Math.min(108, (drag.t ?? S.coolTemp) + di * 90)); S.coolTemp = Math.round(drag.t); }
    else { S.prog = (((S.prog + di) % 1) + 1) % 1; S.auto = false; }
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
new ResizeObserver(syncSize).observe($('vlStage'));
addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input:not([type=range]),textarea,select')) return; // đang gõ chữ thì không chạy phím tắt
  if (e.key === 'Escape') { $('helpModal').classList.remove('on'); S.inspKey = null; renderInspector(); scn.setView(curView()); }
  if (e.key >= '1' && e.key <= '6') goStep(+e.key - 1);
  if (e.key === ' ') { e.preventDefault(); S.auto = !S.auto; $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); }
  if (e.key.toLowerCase() === 'f') triggerFault();
});

if (window.BGShell) {
  window.BGShell.mount({id: 'he-thong-dong-co', title: 'Động cơ 2 kì, Diesel & Các hệ thống Động cơ đốt trong', subject: 'Công nghệ 11', variant: 'pho-thong',
    objectives: ['Trình bày sơ đồ khối hệ thống cơ khí động lực (Bài 15).', 'Phân biệt nguyên lí làm việc động cơ xăng 2 kì (360°) và Diesel 4 kì (720°) (Bài 18).', 'Giải thích cấu tạo, nguyên lí Bôi trơn, Làm mát, EFI – Common Rail, Khởi động điện, Đánh lửa & Khí thải EGR/DOC/DPF (Bài 20).'],
    steps: STEPS.map((s) => ({t: s.title, note: s.body, ask: s.ask || null})), go: (i) => goStep(i, true), end: () => {}});
}

applyLayout(); syncAll(); window.LIVE = {step: goStep, S, man: scn.toScreen, sync: syncAll, scn};
let lastT = performance.now(), sndCool = 0, uiCool = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; const T = now / 1000;
  if (S.auto) {
    S.prog = (S.prog + dt * 0.14 * (S.speed || 0.5)) % 1;
    const sl = $('slProg'); if (sl) { sl.value = Math.round(S.prog * 100); sl.nextElementSibling.textContent = chuTien(); }
    updatePhaseHighlights();
    if ((sndCool += dt) > 0.55) { sndCool = 0; if (S.station === 'two_diesel') engAudio.pulse2T(); else if (S.station === 'ign_start' && S.st6Mode === 'ignition' && !S.killSwitch) engAudio.sparkSnap(); }
    if ((uiCool += dt) > 0.12) {
      if (S.regenOn && S.st6Mode === 'exhaust_egr') { // muội cháy dần chứ không biến mất ngay
        S.sootPct = Math.max(6, S.sootPct - 1); const x = $('slSoot'); if (x) { x.value = S.sootPct; x.nextElementSibling.textContent = `${S.sootPct}%`; }
        if (S.sootPct <= 6) { S.regenOn = false; toast('Đã đốt sạch muội, lọc DPF thông trở lại', 'ok'); syncAll(); }
      }
      uiCool = 0; const lb = computeLubeMetrics(S), cl = computeCoolingMetrics(S);
      S.hist.push({p: lb.mainGalleryBar + Math.sin(T * 5) * 0.08, t: cl.effectiveTemp + Math.cos(T * 2.4) * 0.7});
      if (S.hist.length > 40) S.hist.shift();
      updateLiveDom(S);
    }
  }
  if (scn.frame(S, T, S.auto)) syncCalloutsOverlay(ov, S, scn.toScreen, gl.getBoundingClientRect());
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop); if (new URLSearchParams(location.search).has('kiemthu')) { const r = runSelfCheck(); window.__KIEMTHU = r; toast(`KIỂM THỬ CHẶNG 4: ${r.pass}/${r.total} ĐẠT`, 'ok'); }