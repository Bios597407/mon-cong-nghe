// Giao diện Split-Studio Chặng 5: Ô tô & Hệ thống Truyền lực (SGK CN11 Chương VII, Bài 21–22 KNTT · Chủ đề 7 CD · Bài 32–34 SC).
import {STATION_PHASES, GEAR_SPECS, PART_INFO, PREDICTIONS, DRV_QUIZ} from './drivetrain_db.js';
import {computeCardanState, computeDiffState, computeVehicleMetrics} from './kinematics_sim.js';
import {drvAudio} from './drivetrain_audio.js';
import {createDrivetrainScene} from './drivetrain3d.js';
import {getStationCallouts} from './callouts3d.js';
import {mountCalloutsOverlay, syncCalloutsOverlay} from '../kit/callouts_ui.js';
import {renderTopBarHtml, renderInspectorHtml, renderDrvPanelHtml, updateLiveDom, renderGuideHtml} from './analysis_panel.js';
import {renderDrivetrainSvg} from './diagrams_svg.js';
import {STUDIO_CSS} from './studio_css.js';
import {STEPS, openPrintDrivetrainSheet, runSelfCheck} from './curriculum.js';
import {renderModalsHtml, syncDiffModalDom} from './diff_media_ui.js';
import {vn, vnHtml} from '../kit/vn.js';

const stTag = document.createElement('style'); stTag.textContent = STUDIO_CSS; document.head.appendChild(stTag);
const TABS = [['diagram', '📐 Sơ đồ chuẩn 5 sách'], ['telemetry', '📈 Băng ghi Vi sai – Tốc độ'], ['quiz_a4', '🖨️ Kỹ sư & Phiếu A4']];
const $ = (id) => document.getElementById(id);

document.getElementById('app').innerHTML = `<div class="vl" id="vl">
  <nav class="vl-tabs" id="vlTabs" aria-label="Các chặng bài học"></nav>
  <section class="vl-stage vl-card" id="vlStage" aria-label="Phòng thí nghiệm Hệ thống Truyền lực 3D">
    <canvas id="gl" role="img" tabindex="0" aria-label="Mô phỏng 3D cắt dọc Hệ thống Truyền lực Ô tô: FR, FF, 4WD, EV, Xe máy, Ly hợp ma sát 1 đĩa, Hộp số sàn 3 trục 4 cấp + số lùi, Các-đăng chữ thập & Khớp trượt then hoa, Truyền lực chính & Bộ Vi sai."></canvas>
    <aside class="vl-insp" id="inspCard" aria-live="polite"></aside>
    <div class="vl-zc"><button class="vl-zb" data-z="in" title="Phóng to (+)">+</button><button class="vl-zb" data-z="out" title="Thu nhỏ (−)">−</button>
      <button class="vl-zb" data-z="fit" title="Góc chuẩn (Esc)" style="font-size:12px">1:1</button><button class="vl-zb" id="panBtn" data-z="pan" title="Kéo di chuyển cảnh" style="font-size:14px">✥</button></div>
    <div class="vl-toast" id="toast" role="status"></div>
  </section>
  <section class="vl-paper vl-card" aria-label="Sơ đồ nguyên lí & Băng ghi thông số"><div class="vl-ph"><h3>Hồ sơ Nguyên lí &amp; Chẩn đoán</h3><div id="tabBar" style="display:flex;gap:4px;flex-wrap:wrap"></div></div><div class="vl-pbody" id="pBody"></div></section>
  <section class="vl-guide vl-card" id="guide"></section>
</div>${renderModalsHtml()}`;

const S = {
  step: 0, station: 'overview', prog: 0.12, auto: true, speed: 0.5, rpm: 2200, loadPct: 60,
  layoutMode: 'fr', lowRange: false, clutchPct: 0, wornDisc: false,
  gear: '2', gbMode: '3shaft', grindWarn: false, opsMode: 'manual', atGear: 'D', brakeHold: false,
  cardanDeg: 14, bumpOn: false, badPhase: false, diffMode: 'straight', diffLock: false, diffMedia: 'gif', gradePct: 12,
  inspKey: null, banKinh: 5, hist: [], faultIdx: 0, qIdx: 0, qPick: null, tab: 'diagram', diagPick: {},
  pan3d: false, soundOn: true, xrayOn: false, labelsOn: true,
  layout: (() => { try { return localStorage.getItem('httl:layout') || 'both'; } catch { return 'both'; } })(),
  lowSpec: (() => { try { return localStorage.getItem('httl:low') === '1'; } catch { return false; } })(),
  visited: new Set([0]),
};

const scn = createDrivetrainScene($('gl')); if (S.lowSpec) scn.setLowSpec(true); let toastT = 0;
function toast(msg, kind = '') { const t = $('toast'); t.textContent = msg; t.className = `vl-toast on ${kind}`; clearTimeout(toastT); toastT = setTimeout(() => { t.className = 'vl-toast'; }, 3400); }
const syncSize = () => { const b = $('gl').getBoundingClientRect(); if (scn.resize(Math.round(b.width), Math.round(b.height))) scn.frame(S, performance.now() / 1000, S.auto, 0); scn.dirty(); }; // đổi cỡ thì vẽ lại ngay, không để lộ khung trống
function applyLayout() { const r = $('vl'); r.classList.remove('l-3d', 'l-a4'); if (S.layout === '3d' || S.layout === 'a4') r.classList.add(`l-${S.layout}`); syncSize(); requestAnimationFrame(syncSize); }
function renderInspector() { const box = $('inspCard'), h = renderInspectorHtml(S.inspKey); box.classList.toggle('on', !!h); box.innerHTML = h; scn.dirty(); }
function renderTopAndOverlays() { $('vlTabs').innerHTML = renderTopBarHtml(S, STEPS); $('tabBar').innerHTML = TABS.map(([k, lb]) => `<button class="vl-tg ${S.tab === k ? 'on' : ''}" data-tab="${k}">${lb}</button>`).join(''); renderInspector(); }
function syncAll() { renderTopAndOverlays(); $('pBody').innerHTML = renderDrvPanelHtml(S); $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); }
function goStep(idx, tuKhung = false) {
  S.step = Math.max(0, Math.min(STEPS.length - 1, idx)); S.visited.add(S.step); const st = STEPS[S.step];
  Object.assign(S, {station: st.station, tab: st.tab, auto: true, inspKey: null, grindWarn: false});
  if (st.station !== 'clutch') { S.clutchPct = 0; S.wornDisc = false; }
  if ((st.station === 'cardan' || st.station === 'differential' || st.station === 'dyno_ops') && (S.gear === 'N' || S.gear === 'R')) S.gear = '2';
  scn.setView(S.station); syncAll(); if (!tuKhung) window.BGShell?.update?.(S.step); // báo bước đang học cho phim hướng dẫn và màn hình giáo viên
}

const ov = mountCalloutsOverlay($('vlStage'), (op, val) => {
  if (op === 'play') { S.auto = !S.auto; $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); }
  else if (op === 'spd') { S.speed = +val; S.auto = true; scn.dirty(); }
  else if (op === 'xray') { S.xrayOn = !S.xrayOn; scn.setXray(S.xrayOn); }
  else if (op === 'labels') { S.labelsOn = S.labelsOn === false; scn.dirty(); }
  else if (op === 'inspect' && PART_INFO[val]) { S.inspKey = val; drvAudio.stepDone(); renderInspector(); }
}, {hang: true, chu: vn});

const FAULTS = [
  [{step: 1, station: 'clutch', clutchPct: 0, wornDisc: true, tab: 'diagram'}, '🚨 SỰ CỐ: Đĩa ma sát (2) mòn trơ! Nhả hết bàn đạp nhưng ly hợp vẫn trượt & nóng > 200°C!'],
  [{step: 3, station: 'cardan', cardanDeg: 24, badPhase: true, bumpOn: true, tab: 'diagram'}, '🚨 SỰ CỐ: Hai khớp các-đăng lắp lệch pha 90° → trục ra lúc nhanh lúc chậm, xe rung giật!'],
  [{step: 4, station: 'differential', diffMode: 'slip', diffLock: false, tab: 'telemetry'}, '🚨 SỰ CỐ: Bánh phải quay trơn trên bùn, nhanh gấp đôi vỏ vi sai; bánh trái đứng im! Bấm [Khóa Vi sai / TCS]!'],
  [{step: 5, station: 'dyno_ops', opsMode: 'manual', gear: '4', gradePct: 22, clutchPct: 0, tab: 'diagram'}, '🚨 SỰ CỐ: Leo dốc 22% bằng Số 4 nên đuối máy! Hãy về Số 1 hoặc chuyển Tự động D!'],
];
// Mỗi sự cố chỉ có một chỗ hỏng: trả các chỗ hỏng khác về bình thường, nếu không thì đĩa mòn làm sai cả lực kéo khi leo dốc
function triggerFault() { const [p, msg] = FAULTS[S.faultIdx++ % FAULTS.length]; Object.assign(S, {clutchPct: 0, wornDisc: false, badPhase: false, bumpOn: false, cardanDeg: 14, diffLock: false, gear: '2', inspKey: null, grindWarn: false}, p, {auto: true}); S.visited.add(S.step); scn.setView(S.station); drvAudio.alarm(); toast(msg, 'bad'); syncAll(); window.BGShell?.update?.(S.step); }

$('vl').addEventListener('click', (e) => {
  const b = e.target.closest('button,[data-gear],[data-atgear]'); if (!b) return;
  if (b.id === 'closeInsp') { S.inspKey = null; renderInspector(); return; }
  if (b.dataset.step !== undefined) { goStep(+b.dataset.step); return; }
  if (b.dataset.phidx !== undefined) {
    const it = (STATION_PHASES[S.station] || [])[+b.dataset.phidx];
    if (it) { Object.assign(S, it[1]); S.auto = true; drvAudio.shiftClick(); syncAll(); } return;
  }
  if (b.dataset.tab) { S.tab = b.dataset.tab; renderTopAndOverlays(); $('pBody').innerHTML = renderDrvPanelHtml(S); return; }
  if (b.dataset.lay) { S.layout = b.dataset.lay; try { localStorage.setItem('httl:layout', S.layout); } catch {} applyLayout(); syncAll(); return; }
  if (b.id === 'sndBtn') { S.soundOn = !S.soundOn; drvAudio.enabled = S.soundOn; renderTopAndOverlays(); return; }
  if (b.id === 'ecoBtn') { S.lowSpec = !S.lowSpec; try { localStorage.setItem('httl:low', S.lowSpec ? '1' : '0'); } catch {} scn.setLowSpec(S.lowSpec); renderTopAndOverlays(); return; }
  if (b.id === 'helpBtn') { $('helpModal').classList.add('on'); return; }
  if (b.dataset.layoutm) { S.layoutMode = b.dataset.layoutm; drvAudio.shiftClick(); syncAll(); return; }
  if (b.dataset.clpct !== undefined) { S.clutchPct = +b.dataset.clpct; drvAudio.shiftClick(); syncAll(); return; }
  if (b.dataset.gbmode) { S.gbMode = b.dataset.gbmode; drvAudio.shiftClick(); syncAll(); return; }
  if (b.dataset.opsmode) { S.opsMode = b.dataset.opsmode; S.grindWarn = false; drvAudio.shiftClick(); syncAll(); return; }
  if (b.dataset.atgear) {
    const k = b.dataset.atgear;
    if ((k === 'P' || k === 'R' || S.atGear === 'P') && k !== S.atGear && !S.brakeHold) { S.grindWarn = true; drvAudio.gearGrind(); toast('⛔ CẢNH BÁO (KNTT tr.120): Đạp giữ Phanh dừng hẳn xe trước khi chuyển P/R!', 'bad'); syncAll(); return; }
    S.atGear = k; S.grindWarn = false; drvAudio.shiftClick(); syncAll(); return;
  }
  if (b.dataset.gear) {
    const k = b.dataset.gear, vm = computeVehicleMetrics(S);
    if (k === 'R' && S.station === 'dyno_ops' && vm.speedKmh > 2 && S.clutchPct < 70) { S.grindWarn = true; drvAudio.gearGrind(); toast('⛔ CẢNH BÁO (KNTT tr.120): Phải dừng hẳn xe & đạp côn mới được vào số R!', 'bad'); syncAll(); return; }
    S.gear = k; S.grindWarn = false; drvAudio.shiftClick(); syncAll(); return;
  }
  if (b.dataset.bump !== undefined) { S.bumpOn = b.dataset.bump === '1'; if (S.bumpOn && S.cardanDeg < 8) S.cardanDeg = 16; drvAudio.stepDone(); syncAll(); return; }
  if (b.dataset.dmode) { S.diffMode = b.dataset.dmode; drvAudio.shiftClick(); syncAll(); return; }
  if (b.dataset.a === 'toggle_low') { S.lowRange = !S.lowRange; drvAudio.lockClick(); syncAll(); return; }
  if (b.dataset.a === 'toggle_worn') { S.wornDisc = !S.wornDisc; if (S.wornDisc) drvAudio.alarm(); syncAll(); return; }
  if (b.dataset.a === 'toggle_phase') { S.badPhase = !S.badPhase; if (S.badPhase) drvAudio.alarm(); syncAll(); return; }
  if (b.dataset.a === 'toggle_lock') { S.diffLock = !S.diffLock; drvAudio.lockClick(); syncAll(); return; }
  if (b.dataset.a === 'toggle_brake') { S.brakeHold = !S.brakeHold; S.grindWarn = false; drvAudio.lockClick(); syncAll(); return; }
  if (b.dataset.a === 'safe_start') { Object.assign(S, {gear: 'N', atGear: 'P', brakeHold: true, grindWarn: false, clutchPct: 100}); drvAudio.stepDone(); toast('✅ Cần số ở trung gian N / P — Sẵn sàng đề máy an toàn!', 'ok'); syncAll(); return; }
  if (b.dataset.a === 'hill_test') { Object.assign(S, S.opsMode === 'auto' ? {gradePct: 18, atGear: 'D', brakeHold: false, grindWarn: false} : {gradePct: 18, clutchPct: 0, grindWarn: false, gear: S.gear === '1' ? '4' : '1'}); drvAudio.shiftClick(); syncAll(); return; }
  if (b.dataset.a === 'reset_all') { Object.assign(S, {wornDisc: false, badPhase: false, diffLock: false, grindWarn: false, clutchPct: 0, gear: '2', gradePct: 10, brakeHold: false}); drvAudio.stepDone(); toast('🔧 Đã bảo dưỡng toàn bộ hệ thống truyền lực!', 'ok'); syncAll(); return; }
  if (b.dataset.a === 'random_fault') { triggerFault(); return; }
  if (b.dataset.qp !== undefined) { S.qPick = +b.dataset.qp; $('pBody').innerHTML = renderDrvPanelHtml(S); return; }
  if (b.dataset.a === 'q_prev' || b.dataset.a === 'q_next') { S.qIdx = (S.qIdx + (b.dataset.a === 'q_next' ? 1 : DRV_QUIZ.length - 1)) % DRV_QUIZ.length; S.qPick = null; $('pBody').innerHTML = renderDrvPanelHtml(S); return; }
  if (b.dataset.a === 'print_a4') { openPrintDrivetrainSheet(S); return; }
  if (b.dataset.dmedia) { S.diffMedia = b.dataset.dmedia; syncDiffModalDom(S, b.dataset.dmedia === 'mp4'); $('pBody').innerHTML = renderDrvPanelHtml(S); return; }
  if (b.dataset.a === 'open_diff_vid') { $('vidModal').classList.add('on'); syncDiffModalDom(S, S.diffMedia === 'mp4'); return; }
  if (b.dataset.z) {
    if (b.dataset.z === 'in') scn.zoom(0.84); else if (b.dataset.z === 'out') scn.zoom(1.18);
    else if (b.dataset.z === 'fit') scn.setView(S.station); else { S.pan3d = !S.pan3d; $('panBtn').classList.toggle('on', S.pan3d); } return;
  }
  if (b.dataset.dp !== undefined) {
    const i = +b.dataset.dp, p = PREDICTIONS[S.station]; S.diagPick[S.station] = i; Object.assign(S, p.setup);
    toast(i === p.ans ? '✅ Chẩn đoán chính xác! Quan sát mô hình 3D kiểm chứng.' : '💡 Hãy quan sát dòng truyền lực trên mô hình 3D & sơ đồ!', i === p.ans ? 'ok' : 'bad'); syncAll(); return;
  }
  if (b.id === 'runBtn') { S.auto = !S.auto; $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); return; }
  if (b.id === 'prevBtn') goStep(S.step - 1); else if (b.id === 'nextBtn') goStep(S.step + 1);
});

$('vl').addEventListener('input', (e) => {
  const v = +e.target.value, id = e.target.id, lb = e.target.nextElementSibling;
  if (id === 'slClutch') { S.clutchPct = v; lb.textContent = `${v}%`; }
  else if (id === 'slRpm') { S.rpm = v; lb.textContent = `${v} v/p`; }
  else if (id === 'slLoad') { S.loadPct = v; lb.textContent = `${v}%`; }
  else if (id === 'slAngle') { S.cardanDeg = v; lb.textContent = `${v}°`; }
  else if (id === 'slCua') { S.banKinh = v; lb.textContent = `${v} m`; if (S.diffMode === 'straight') { S.diffMode = 'left'; S.diffLock = false; } } // kéo bán kính cua khi đang đi thẳng thì xe rẽ trái
  else if (id === 'slGrade') { S.gradePct = v; lb.textContent = `${v}%`; }
  const slot = $('svgSlot');
  if (S.tab === 'diagram' && slot) slot.innerHTML = vnHtml(renderDrivetrainSvg(S)); else $('pBody').innerHTML = renderDrvPanelHtml(S);
  scn.dirty();
});
$('closeHelp').onclick = () => $('helpModal').classList.remove('on');
const closeVid = () => { $('vidModal').classList.remove('on'); const v = $('diffVidEl'); if (v) v.pause(); };
$('closeVid').onclick = closeVid;
$('vidModal').addEventListener('click', (e) => { if (e.target === $('vidModal')) closeVid(); else { const dm = e.target.closest('[data-dmedia]')?.dataset.dmedia; if (dm) { S.diffMedia = dm; syncDiffModalDom(S, dm === 'mp4'); $('pBody').innerHTML = renderDrvPanelHtml(S); } } });

const gl = $('gl'); let drag = null;
// Chỗ nắm kéo: trúng chi tiết kéo được, hoặc lệch tối đa 16 px (ngón tay và bàn tay AR không chính xác như chuột)
const timVai = (x, y, h) => { if (h?.dragRole) return h.dragRole; for (let i = 0; i < 8; i++) { const r = scn.pick(x + 16 * Math.cos(i * Math.PI / 4), y + 16 * Math.sin(i * Math.PI / 4))?.dragRole; if (r) return r; } return null; };
gl.addEventListener('pointerdown', (e) => { gl.setPointerCapture(e.pointerId); const h = scn.pick(e.clientX, e.clientY); drag = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pan: S.pan3d || e.button === 2 || e.shiftKey, role: timVai(e.clientX, e.clientY, h), part: h?.part || '', con0: S.clutchPct, goc0: S.cardanDeg}; gl.classList.add('drag'); });
gl.addEventListener('pointermove', (e) => {
  if (!drag) { const h = scn.pick(e.clientX, e.clientY); gl.classList.toggle('grip', !!(h && h.dragRole)); return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) >= 5) drag.di = true; // đã kéo đi thì thả ra không tính là bấm
  if (drag.role === 'clutch') { S.clutchPct = Math.max(0, Math.min(100, Math.round(drag.con0 + (e.clientX - drag.x0) * 0.6))); syncAll(); }
  else if (drag.role === 'cardan') { S.cardanDeg = Math.max(0, Math.min(24, Math.round(drag.goc0 + (e.clientY - drag.y0) * 0.25))); // tính từ lúc bấm, kéo chậm vẫn ăn
    syncAll(); }
  else if (drag.pan) scn.pan(dx, dy); else scn.orbit(dx, dy);
  drag.x = e.clientX; drag.y = e.clientY;
});
gl.addEventListener('pointerup', (e) => { if (drag && !drag.di && drag.part && PART_INFO[drag.part]) { S.inspKey = drag.part; drvAudio.stepDone(); renderInspector(); } gl.classList.remove('drag'); drag = null; });
gl.addEventListener('contextmenu', (e) => e.preventDefault());
gl.addEventListener('wheel', (e) => { e.preventDefault(); scn.zoom(Math.exp(e.deltaY * 0.0012)); }, {passive: false});
new ResizeObserver(syncSize).observe($('vlStage'));
addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input:not([type=range]),textarea,select')) return; // đang gõ chữ thì không chạy phím tắt
  if (e.key === 'Escape') { $('helpModal').classList.remove('on'); closeVid(); S.inspKey = null; renderInspector(); scn.setView(S.station); }
  if (e.key >= '1' && e.key <= '6') goStep(+e.key - 1);
  if (e.key === ' ') { e.preventDefault(); S.auto = !S.auto; $('guide').innerHTML = renderGuideHtml(S, STEPS); scn.dirty(); }
  if (e.key.toLowerCase() === 'f') triggerFault();
});

if (window.BGShell) {
  window.BGShell.mount({id: 'he-thong-truyen-luc', title: 'Ô tô & Hệ thống Truyền lực', subject: 'Công nghệ 11', variant: 'pho-thong',
    objectives: ['Trình bày cấu tạo chung ô tô và 4/6 bố trí hệ thống truyền lực (Bài 21–24).', 'Giải thích nguyên lí ly hợp ma sát 1 đĩa, hộp số 3 trục đồng tốc & số lùi R (Bài 22).', 'Phân tích truyền lực các-đăng chữ thập, khớp trượt then hoa và nguyên lí bộ vi sai bánh răng côn.'],
    steps: STEPS.map((s) => ({t: s.title, note: s.body, ask: s.ask || null})), go: (i) => goStep(i, true), end: () => {}});
}

const qs = new URLSearchParams(location.search);
applyLayout(); if (qs.get('tram') === 'vi-sai') goStep(4); else syncAll(); window.LIVE = {step: goStep, S, man: scn.toScreen, sync: syncAll, scn};
let lastT = performance.now(), uiCool = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; const T = now / 1000;
  if (S.auto) {
    S.prog = (S.prog + dt * 0.16 * (S.speed || 0.5)) % 1;
    if ((uiCool += dt) > 0.12) {
      uiCool = 0; const df = computeDiffState(S), cd = computeCardanState(S, T * 5);
      S.hist.push({l: Math.abs(df.leftRpm) * cd.rOut, r: Math.abs(df.rightRpm) * cd.rOut}); // các-đăng lắp lệch pha thì cả hai bánh cùng giật
      if (S.hist.length > 40) S.hist.shift();
      updateLiveDom(S);
    }
  }
  if (scn.frame(S, T, S.auto, dt)) syncCalloutsOverlay(ov, S, scn.toScreen, gl.getBoundingClientRect(), getStationCallouts);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
if (qs.has('kiemthu')) { const r = runSelfCheck(); window.__KIEMTHU = r; toast(`KIỂM THỬ CHẶNG 5: ${r.pass}/${r.total} ĐẠT`, 'ok'); }
