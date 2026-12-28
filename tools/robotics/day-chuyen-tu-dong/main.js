// Giao diện Split-Studio Xưởng Sản xuất Cơ khí Tự động, Robot & Nhà máy 4.0 (SGK CN11 — Chương IV, Bài 11–14).
import {STATIONS, phaThu, CAM_PROFILES, PRODUCTS, PART_INFO, computeFactoryMetrics, PREDICTIONS} from './automation_db.js';
import {autoAudio} from './auto_audio.js';
import {createFactoryScene} from './factory3d.js';
import {mountCalloutsOverlay, syncCalloutsOverlay, CALLOUT_CSS} from '../kit/callouts_ui.js';
import {getAutoCallouts} from './callouts3d.js';
import {renderAutoPanelHtml, updateLiveDom, renderTopBarHtml, renderGuideHtml, renderInspectorHtml, nextChallengeCase} from './scada_panel.js';
import {STUDIO_CSS} from './studio_css.js';
import {STEPS, openPrintAutoSheet, runSelfCheck} from './curriculum.js';

const stTag = document.createElement('style'); stTag.textContent = STUDIO_CSS + CALLOUT_CSS; document.head.appendChild(stTag);
const ST_LIST = Object.values(STATIONS).map((x) => [x.id, x.short]);
const TABS = [['diagram', '📊 Sơ đồ & Đồ thị'], ['scada', '🖥️ Sóng SCADA 4.0'], ['flex_safe', '⚙️ Cam · Lô · An toàn'], ['quiz_a4', '🖨️ Kỹ sư & A4']];
const $ = (id) => document.getElementById(id);

document.getElementById('app').innerHTML = `<div class="vl" id="vl">
  <nav class="vl-tabs" id="vlTabs"></nav>
  <section class="vl-stage vl-card" id="vlStage" aria-label="Xưởng tự động hóa 3D">
    <canvas id="gl" role="img" tabindex="0" aria-label="Xưởng sản xuất cơ khí tự động 3D: Cơ cấu Cam, Cánh tay Robot 6 bậc tự do, CNC, AGV, Digital Twin CPS và Rèm quang an toàn."></canvas>
    <aside class="vl-insp" id="inspCard" aria-live="polite"></aside>
    <div class="vl-zc"><button class="vl-zb" data-z="in" title="Phóng to (+)">+</button><button class="vl-zb" data-z="out" title="Thu nhỏ (-)">−</button>
      <button class="vl-zb" data-z="fit" title="Góc chuẩn (Esc)" style="font-size:12px">1:1</button><button class="vl-zb" id="panBtn" data-z="pan" title="Kéo di chuyển cảnh" style="font-size:14px">✥</button></div>
    <div class="vl-toast" id="toast" role="status"></div>
  </section>
  <section class="vl-paper vl-card" aria-label="Hồ sơ Tự động hóa & SCADA"><div class="vl-ph"><h3>Điều hành Tự động &amp; CPS 4.0</h3><div id="tabBar" style="display:flex;gap:4px;flex-wrap:wrap"></div></div><div class="vl-pbody" id="pBody"></div></section>
  <section class="vl-guide vl-card" id="guide"></section>
</div>
<div class="vl-modal" id="helpModal"><div class="vl-mcard"><h3>Phím tắt &amp; Mẹo giảng dạy Nhà máy Tự động 4.0</h3>
  <p style="font-size:14px;line-height:1.6;color:#334155">• <b>Bấm lên chi tiết 3D</b>: phát sáng bộ phận đó &amp; mở Thẻ Hồ sơ Kỹ thuật nổi cố định để giảng bài.<br>• <b>Nắm kéo trên 3D</b>: xoay chu kì Cam/Robot, hoặc kéo trực tiếp <b>Công nhân cắt ngang 6 tia hồng ngoại</b> (tự thích ứng mọi góc xoay camera)!<br>• <b>1–6</b>: đổi chặng &nbsp;|&nbsp; <b>Space</b>: chạy/dừng &nbsp;|&nbsp; <b>C</b>: Cứng vs Mềm &nbsp;|&nbsp; <b>F</b>: tung Sự cố ngẫu nhiên &nbsp;|&nbsp; <b>Esc</b>: góc chuẩn.</p>
  <button class="vl-btn pri" id="closeHelp">Đóng (Esc)</button></div></div>`;

const S = {
  step: 0, station: 'prod_flow', compareMode: false, prog: 0.12, auto: true,
  speed: 1.0, tolMm: 0.02, wear: 22, faultM1: false, dryRunTwin: false,
  camIdx: 0, customLift: 19, customSpan: 200, prodIdx: 0, lotSize: 2500,
  guardOn: true, intrude: false, workerX: 0.185, estop: false, filterOn: true, ppeOn: true,
  inspKey: null, hist: [], chalIdx: 0, qIdx: 0, qPick: null, tab: 'diagram', diagPick: {}, pan3d: false, soundOn: true, xrayOn: false, labelsOn: true,
  layout: (() => { try { return localStorage.getItem('at:layout') || 'both'; } catch { return 'both'; } })(),
  lowSpec: (() => { try { return localStorage.getItem('at:low') === '1'; } catch { return false; } })(),
  visited: new Set([0]),
};

const fac = createFactoryScene($('gl'));
if (S.lowSpec) fac.setLowSpec(true);
/** Mỗi trạm một góc nhìn; đổi vị trí người thì xét luôn rèm quang: cắt tia là Robot dừng và GIỮ dừng tới khi bấm Đặt lại. */
const nhin = () => fac.setView(S.compareMode ? 'compare' : S.station === 'cam' ? 'close' : S.station);
function datNguoi(x) { S.workerX = x; S.intrude = x <= 0.112; if (S.guardOn && S.intrude && !S.estop) { S.estop = true; autoAudio.alarm(); toast('🚨 Tia quang bị cắt! Mạch an toàn ra lệnh dừng Robot.', 'bad'); } else if (!S.guardOn && S.intrude) toast('⚠️ Rèm đang tắt: người vào vùng nguy hiểm mà Robot không hay biết!', 'bad'); }
let toastT = 0;
function toast(msg, kind = '') { const t = $('toast'); t.textContent = msg; t.className = `vl-toast on ${kind}`; clearTimeout(toastT); toastT = setTimeout(() => { t.className = 'vl-toast'; }, 3200); }
const syncSize = () => { const b = $('gl').getBoundingClientRect(); fac.resize(Math.round(b.width), Math.round(b.height)); };
const applyLayout = () => { $('vl').className = `vl${S.layout === '3d' ? ' l-3d' : S.layout === 'a4' ? ' l-a4' : ''}`; syncSize(); requestAnimationFrame(syncSize); };
function renderInspector() { const box = $('inspCard'), h = renderInspectorHtml(S.inspKey); box.classList.toggle('on', !!h); box.innerHTML = h; fac.dirty(); }
function updatePhaseHighlights() {
  const k = phaThu(S, computeFactoryMetrics(S).interchangeable === false);
  document.querySelectorAll('.vl-phbtn').forEach((el, i) => el.classList.toggle('on', i === k));
}
function renderTopAndOverlays() {
  $('vlTabs').innerHTML = renderTopBarHtml(S, STEPS);
  $('tabBar').innerHTML = TABS.map(([k, lb]) => `<button class="vl-tg ${S.tab === k ? 'on' : ''}" data-tab="${k}">${lb}</button>`).join('');
  renderInspector();
}
const ov = mountCalloutsOverlay($('vlStage'), (op, val) => {
  if (op === 'play') { S.auto = !S.auto; renderGuide(); fac.dirty(); }
  else if (op === 'xray') { S.xrayOn = !S.xrayOn; fac.setXray(S.xrayOn); }
  else if (op === 'labels') { S.labelsOn = S.labelsOn === false; fac.dirty(); }
  else if (op === 'station') { S.station = val; S.compareMode = false; S.inspKey = null; nhin(); syncAll(); }
  else if (op === 'inspect' && PART_INFO[val]) { S.inspKey = val; autoAudio.stepDone(); renderInspector(); }
}, {stations: ST_LIST});
function renderPaper() { $('pBody').innerHTML = renderAutoPanelHtml(S); }
function renderGuide() { $('guide').innerHTML = renderGuideHtml(S, STEPS); updatePhaseHighlights(); }
function syncAll() { renderTopAndOverlays(); renderPaper(); renderGuide(); fac.dirty(); }
function goStep(idx, tuKhung) {
  S.step = Math.max(0, Math.min(STEPS.length - 1, idx)); S.visited.add(S.step);
  const st = STEPS[S.step];
  Object.assign(S, {station: st.station, compareMode: !!st.compareMode, tab: st.tab, auto: true, inspKey: null, estop: false, intrude: false, workerX: 0.185});
  nhin(); syncAll();
  if (!tuKhung) window.BGShell?.update?.(S.step); // báo bước đang học cho phim hướng dẫn và màn hình giáo viên
}
function triggerChallenge() {
  const [patch, msg] = nextChallengeCase(S.chalIdx++);
  Object.assign(S, patch, {auto: true}); autoAudio.alarm(); nhin(); toast(msg, 'bad'); syncAll();
}

$('vl').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'closeInsp') { S.inspKey = null; renderInspector(); return; }
  if (b.dataset.step !== undefined) { goStep(+b.dataset.step); return; }
  if (b.dataset.ph !== undefined) { S.prog = +b.dataset.ph; S.auto = false; autoAudio.servoMove(2); syncAll(); return; }
  if (b.id === 'cmpBtn') { S.compareMode = !S.compareMode; if (S.compareMode) { S.station = 'cam'; S.tab = 'diagram'; } nhin(); syncAll(); return; }
  if (b.id === 'sndBtn') { S.soundOn = !S.soundOn; autoAudio.enabled = S.soundOn; renderTopAndOverlays(); return; }
  if (b.dataset.a === 'cycle_spd') { S.speed = S.speed === 1 ? 0.5 : S.speed === 0.5 ? 0.25 : 1; syncAll(); return; }
  if (b.dataset.lay) { S.layout = b.dataset.lay; try { localStorage.setItem('at:layout', S.layout); } catch {} applyLayout(); syncAll(); return; }
  if (b.id === 'ecoBtn') { S.lowSpec = !S.lowSpec; try { localStorage.setItem('at:low', S.lowSpec ? '1' : '0'); } catch {} fac.setLowSpec(S.lowSpec); renderTopAndOverlays(); return; }
  if (b.id === 'helpBtn') { $('helpModal').classList.add('on'); return; }
  if (b.dataset.st) { S.station = b.dataset.st; S.compareMode = false; S.inspKey = null; nhin(); syncAll(); return; }
  if (b.dataset.tab) { S.tab = b.dataset.tab; renderTopAndOverlays(); renderPaper(); return; }
  if (b.dataset.cam !== undefined) { S.camIdx = +b.dataset.cam; autoAudio.stepDone(); toast(`⚙️ Đã đổi sang ${CAM_PROFILES[S.camIdx].name}. Ở xưởng thật, làm và lắp cam mới mất vài giờ.`); syncAll(); return; }
  if (b.dataset.prod !== undefined) { S.prodIdx = +b.dataset.prod; autoAudio.iotPing(); toast(`🔄 Đã nạp chương trình G-code ${PRODUCTS[S.prodIdx].name} trong khoảng 0,5 phút (chưa kể thay đồ gá, dao)!`, 'ok'); syncAll(); return; }
  if (b.dataset.safe) {
    const k = b.dataset.safe;
    if (k === 'reset') { if (S.intrude) toast('Người còn trong vùng nguy hiểm, chưa đặt lại được. Hãy đưa người ra ngoài trước.', 'bad'); else { S.estop = false; S.auto = true; toast('Đã đặt lại. Robot chạy tiếp.', 'ok'); } }
    else if (k === 'guard') { S.guardOn = !S.guardOn; datNguoi(S.workerX); } else if (k === 'intrude') datNguoi(S.workerX <= 0.112 ? 0.185 : 0.082); else if (k === 'filter') S.filterOn = !S.filterOn; else S.ppeOn = !S.ppeOn;
    if (k !== 'intrude' && (!S.guardOn || !S.filterOn || !S.ppeOn)) autoAudio.alarm(); else autoAudio.stepDone(); syncAll(); return;
  }
  if (b.dataset.a === 'toggle_dryrun') { S.dryRunTwin = !S.dryRunTwin; S.station = 'cps_40'; S.compareMode = false; autoAudio.iotPing(); toast(S.dryRunTwin ? '🧪 Đang chạy thử tốc độ cao trên Digital Twin — Máy thực đứng yên an toàn!' : '🟢 Đã quay lại đồng bộ Máy thực ⇄ Máy ảo 1:1', 'ok'); syncAll(); return; }
  if (b.dataset.a === 'toggle_fault') { S.faultM1 = !S.faultM1; if (S.faultM1) autoAudio.alarm(); else autoAudio.stepDone(); toast(S.faultM1 ? '⚡ Máy 1 báo sự cố! Lập lịch AI đã rẽ AGV sang làn dự phòng vàng!' : '✅ Đã khôi phục Máy 1.', S.faultM1 ? 'bad' : 'ok'); syncAll(); return; }
  if (b.dataset.a === 'random_challenge') { triggerChallenge(); return; }
  if (b.dataset.a === 'reset_wear') { S.wear = 10; S.faultM1 = false; autoAudio.stepDone(); toast('🔧 Đã thay dao mới — sóng rung & nhiệt độ về ngưỡng xanh!', 'ok'); syncAll(); return; }
  if (b.dataset.qp !== undefined) { S.qPick = +b.dataset.qp; renderPaper(); return; }
  if (b.dataset.a === 'q_prev' || b.dataset.a === 'q_next') { S.qIdx = (S.qIdx + (b.dataset.a === 'q_next' ? 1 : 5)) % 6; S.qPick = null; renderPaper(); return; }
  if (b.dataset.a === 'print_a4') { openPrintAutoSheet(); return; }
  if (b.dataset.z) { const z = b.dataset.z; if (z === 'pan') $('panBtn').classList.toggle('on', S.pan3d = !S.pan3d); else if (z === 'fit') nhin(); else fac.zoom(z === 'in' ? 0.84 : 1.18); return; }
  if (b.dataset.dp !== undefined) {
    const i = +b.dataset.dp, p = PREDICTIONS[S.station]; S.diagPick[S.station] = i;
    Object.assign(S, p.setup, {prog: 0.05, auto: true}); if (p.setup.intrude !== undefined) { S.prog = 0.3; datNguoi(p.setup.intrude ? 0.082 : 0.185); }
    nhin(); toast(i === p.ans ? 'Dự đoán chính xác! Quan sát hệ thống 3D kiểm chứng…' : 'Hãy nhìn mô hình 3D kiểm chứng thực tế!', i === p.ans ? 'ok' : 'bad'); syncAll(); return;
  }
  if (b.id === 'runBtn') { S.auto = !S.auto; renderGuide(); return; }
  if (b.id === 'prevBtn') goStep(S.step - 1); else if (b.id === 'nextBtn') goStep(S.step + 1);
});

const khoa = () => S.station === 'safety_env' && !S.compareMode && S.estop; // Robot đang bị khoá dừng
$('vl').addEventListener('input', (e) => {
  const v = +e.target.value, id = e.target.id;
  if (id === 'slProg') { if (khoa()) { e.target.value = Math.round(S.prog * 100); return; } S.prog = v / 100; S.auto = false; e.target.nextElementSibling.textContent = `${v}%`; updatePhaseHighlights(); updateLiveDom(S); fac.dirty(); return; }
  if (id === 'slSpeed') { S.speed = v / 100; e.target.nextElementSibling.textContent = `×${String(+S.speed.toFixed(2)).replace('.', ',')}`; }
  else if (id === 'slTol') { S.tolMm = v / 100; e.target.nextElementSibling.textContent = `±${S.tolMm.toFixed(2).replace('.', ',')} mm`; }
  else if (id === 'slWear') { S.wear = v; e.target.nextElementSibling.textContent = `${v}%`; }
  else if (id === 'slCLift' || id === 'slCLiftG') { S.customLift = v; e.target.nextElementSibling.textContent = `${v} mm`; }
  else if (id === 'slCSpan' || id === 'slCSpanG') { S.customSpan = v; e.target.nextElementSibling.textContent = `${v}°`; }
  else if (id === 'slLot' || id === 'slLotG') { S.lotSize = v; e.target.nextElementSibling.textContent = id === 'slLot' ? `${v.toLocaleString('vi-VN')} sp` : v.toLocaleString('vi-VN'); }
  renderTopAndOverlays(); if (S.tab === 'diagram' || (id !== 'slCLift' && id !== 'slCSpan' && id !== 'slLot')) renderPaper();
  fac.dirty();
});
$('closeHelp').onclick = () => $('helpModal').classList.remove('on');

const gl = $('gl'); let drag = null;
gl.addEventListener('pointerdown', (e) => { gl.setPointerCapture(e.pointerId); const h = fac.pick(e.clientX, e.clientY); drag = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pan: S.pan3d || e.button === 2 || e.shiftKey, role: h?.dragRole || null, part: h?.part || ''}; gl.classList.add('drag'); });
gl.addEventListener('pointermove', (e) => {
  if (!drag) { const h = fac.pick(e.clientX, e.clientY); gl.classList.toggle('grip', !!(h && h.dragRole)); return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (drag.role === 'worker') {
    const azDir = Math.cos(fac.cam.az * Math.PI / 180) >= 0 ? 1 : -1;
    datNguoi(Math.max(0.055, Math.min(0.210, S.workerX + dx * azDir * 0.00055))); renderTopAndOverlays(); renderPaper(); renderGuide(); fac.dirty();
  } else if (drag.role === 'prog' && !khoa()) {
    const q = S.prog + (Math.abs(dx) > Math.abs(dy) ? dx : dy) / 320; S.auto = false; // cam quay tròn nên đi tiếp vòng mới; các trạm khác dừng ở đầu và cuối chu trình
    S.prog = S.station === 'cam' ? ((q % 1) + 1) % 1 : Math.max(0, Math.min(0.995, q));
    const sl = $('slProg'); if (sl) { sl.value = Math.round(S.prog * 100); sl.nextElementSibling.textContent = `${sl.value}%`; }
    updatePhaseHighlights(); updateLiveDom(S); fac.dirty();
  } else if (drag.pan) fac.pan(dx, dy); else fac.orbit(dx, dy);
  drag.x = e.clientX; drag.y = e.clientY;
});
gl.addEventListener('pointerup', (e) => {
  if (drag && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5 && drag.part && PART_INFO[drag.part]) { S.inspKey = drag.part; autoAudio.stepDone(); renderInspector(); }
  gl.classList.remove('drag'); drag = null;
});
gl.addEventListener('contextmenu', (e) => e.preventDefault());
gl.addEventListener('wheel', (e) => { e.preventDefault(); fac.zoom(Math.exp(e.deltaY * 0.0012)); }, {passive: false});
new ResizeObserver(syncSize).observe(gl.parentElement);
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input:not([type=range]),textarea,select'))) return; // đang gõ chữ thì không chạy phím tắt
  const k = e.key.toLowerCase();
  if (e.key === 'Escape') { $('helpModal').classList.remove('on'); S.inspKey = null; renderInspector(); nhin(); }
  if (e.key >= '1' && e.key <= '6') goStep(+e.key - 1);
  if (e.key === ' ') { e.preventDefault(); S.auto = !S.auto; renderGuide(); }
  if (k === 'c') $('cmpBtn')?.click();
  if (k === 'f') triggerChallenge();
});

if (window.BGShell) {
  window.BGShell.mount({id: 'day-chuyen-tu-dong', title: 'Sản xuất cơ khí tự động, Robot & Nhà máy 4.0', subject: 'Công nghệ 11', variant: 'pho-thong',
    objectives: ['Phân tích tuyến 5 giai đoạn quá trình sản xuất, cổng QC & lắp lẫn hoàn toàn (Bài 11).', 'Đối sánh kỹ thuật – kinh tế giữa tự động cứng (Cam) và tự động mềm (Robot, CNC, AGV) (Bài 12).', 'Vận hành hệ thống CPS Digital Twin, sóng SCADA IIoT/AI và rèm cảm biến quang – lọc khí thải (Bài 13–14).'],
    steps: STEPS.map((s) => ({t: s.title, note: s.body, ask: s.ask || null})), go: (i) => goStep(i, true), end: () => {}});
}

nhin(); applyLayout(); syncAll();
let lastT = performance.now(), sndCool = 0, uiCool = 0, wasPneu = false;
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; const T = now / 1000;
  if (S.auto && !khoa()) {
    S.prog = (S.prog + dt * 0.145 * S.speed) % 1;
    const sl = $('slProg'); if (sl) { sl.value = Math.round(S.prog * 100); sl.nextElementSibling.textContent = `${sl.value}%`; }
    updatePhaseHighlights();
    const pneuNow = S.station === 'prod_flow' && S.tolMm > 0.05 && S.prog > 0.67 && S.prog < 0.75;
    if (pneuNow && !wasPneu) autoAudio.pneumaticPush();
    wasPneu = pneuNow;
    if ((sndCool += dt) > 0.44) { sndCool = 0; if (S.station === 'cam' || S.compareMode) autoAudio.camTick(60 * S.speed); else if (S.station === 'cps_40') autoAudio.iotPing(); else autoAudio.servoMove(Math.floor(S.prog * 8)); }
    if ((uiCool += dt) > 0.10) {
      uiCool = 0; const m = computeFactoryMetrics(S);
      S.hist.push({v: Math.max(0.2, m.vibMmS + Math.sin(T * 7.3) * 0.32 + (S.faultM1 ? Math.cos(T * 13) * 0.65 : 0)), t: m.tempC + Math.sin(T * 2.1) * 1.4});
      if (S.hist.length > 42) S.hist.shift();
      updateLiveDom(S); // Cập nhật đồ thị trực tiếp — không đụng chạm các nút bấm!
    }
  }
  if (fac.frame(S, T, true)) syncCalloutsOverlay(ov, S, fac.toScreen, gl.getBoundingClientRect(), getAutoCallouts);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
if (new URLSearchParams(location.search).has('kiemthu')) { const r = runSelfCheck(); window.__KIEMTHU = r; toast(`KIỂM THỬ STUDIO CHẶNG 3: ${r.pass}/${r.total} ĐẠT`, r.pass === r.total ? 'ok' : 'bad'); }
