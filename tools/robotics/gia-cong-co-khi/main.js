// Giao diện Split-Studio Xưởng Gia công Cơ khí & Quy trình Mặt bích (SGK CN11 — Chương III, Bài 7–10).
import {STATIONS, PART_INFO, FLANGE_STEPS, DEFECT_CASES, computeCutting, PREDICTIONS, PROC_QUIZ} from './process_db.js';
import {shopAudio} from './shop_audio.js';
import {createShopScene} from './shop3d.js';
import {mountCalloutsOverlay, syncCalloutsOverlay, CALLOUT_CSS} from '../kit/callouts_ui.js';
import {getShopCallouts} from './callouts3d.js';
import {renderShopPanelHtml, renderStationSliders, soTruot} from './blueprint_panel.js';
import {STUDIO_CSS} from './studio_css.js';
import {STEPS, openPrintShopSheet, runSelfCheck} from './curriculum.js';

const stTag = document.createElement('style'); stTag.textContent = STUDIO_CSS + CALLOUT_CSS; document.head.appendChild(stTag);
const ST_LIST = Object.values(STATIONS).map((x) => [x.id, x.short]);
const TABS = [['blueprint', '📐 Bản vẽ TCVN'], ['vectors', '🧭 Vectơ & Sơ đồ'], ['defect', '🔧 Quy trình & Phế phẩm'], ['quiz_a4', '🖨️ Kỹ sư & A4']];
const $ = (id) => document.getElementById(id);

document.getElementById('app').innerHTML = `<div class="vl" id="vl">
  <nav class="vl-tabs" id="vlTabs"></nav>
  <section class="vl-stage vl-card" id="vlStage" aria-label="Xưởng cơ khí 3D">
    <canvas id="gl" role="img" tabindex="0" aria-label="Xưởng gia công cơ khí 3D: Tiện, Phay, Khoan, Đúc cát, Hàn và Mặt bích 8 bước. Kéo để xoay hoặc di chuyển dao, bấm chi tiết máy để soi thông số."></canvas>
    <div class="vl-insp" id="partCard" role="dialog" aria-label="Thông tin chi tiết máy"></div>
    <div class="vl-zc"><button class="vl-zb" data-z="in" title="Phóng to (+)">+</button><button class="vl-zb" data-z="out" title="Thu nhỏ (-)">−</button><button class="vl-zb" data-z="fit" title="Góc chuẩn (Esc)" style="font-size:12px">1:1</button><button class="vl-zb" id="panBtn" data-z="pan" title="Kéo di chuyển cảnh" style="font-size:14px">✥</button></div>
    <div class="vl-toast" id="toast" role="status"></div>
  </section>
  <section class="vl-paper vl-card" aria-label="Bản vẽ & Thông số"><div class="vl-ph"><h3>Hồ sơ Công nghệ · TCVN</h3><div id="tabBar" style="display:flex;gap:4px;flex-wrap:wrap"></div></div><div class="vl-pbody" id="pBody"></div></section>
  <section class="vl-guide vl-card" id="guide"></section>
</div>
<div class="vl-modal" id="helpModal"><div class="vl-mcard"><h3>Phím tắt &amp; Mẹo giảng dạy Xưởng Cơ Khí</h3><p style="font-size:14px;line-height:1.6;color:#334155">• <b>Bấm vào chi tiết máy 3D</b> để hiện tên &amp; chức năng chuẩn SGK.<br>• <b>Kéo trực tiếp</b> bàn xe dao / bàn phay / mũi khoan / mỏ hàn trên 3D.<br>• <b>Bấm nét vẽ 2D TCVN</b> bên phải để nhảy thẳng tới Bước Mặt bích.<br>• <b>1 – 6</b>: đổi 6 chặng &nbsp;|&nbsp; <b>Space</b>: chạy/dừng &nbsp;|&nbsp; <b>C</b>: Đối sánh &nbsp;|&nbsp; <b>Esc</b>: góc chuẩn.</p><button class="vl-btn pri" id="closeHelp">Đóng (Esc)</button></div></div>`;

const S = {
  step: 0, station: 'turning', compareMode: true, defectId: 'none', prog: 0.35, auto: false, speed: 1,
  rpm: 800, sd: 0.8, sng: 0.0, sk: 0.25, depth: 2.0, amp: 145, weldIdx: 0, fStep: 8, qIdx: 0, qPick: null,
  tab: 'vectors', diagPick: {}, pan3d: false, soundOn: true, selPart: '', xrayOn: false, labelsOn: true,
  layout: (() => { try { return localStorage.getItem('gc:layout') || 'both'; } catch { return 'both'; } })(),
  lowSpec: (() => { try { return localStorage.getItem('gc:low') === '1'; } catch { return false; } })(),
  visited: new Set([0]),
};

const shop = createShopScene($('gl'));
if (S.lowSpec) shop.setLowSpec(true);
let toastT = 0;
function toast(msg, kind = '') { const t = $('toast'); t.textContent = msg; t.className = `vl-toast on ${kind}`; clearTimeout(toastT); toastT = setTimeout(() => { t.className = 'vl-toast'; }, 3200); }
function setInspect(key = '') {
  S.selPart = key && PART_INFO[key] ? key : ''; shop.setHighlight(S.selPart);
  const c = $('partCard'); if (!S.selPart) { c.className = 'vl-insp'; return; }
  const [hd, rest] = PART_INFO[S.selPart].split(/:\s*(.+)/);
  c.innerHTML = `<div class="vl-insp-hd"><div><div class="vl-insp-k">Giải phẫu 3D · ${STATIONS[S.station].short}</div><div class="vl-insp-t">${hd}</div></div><button class="vl-insp-x" data-a="close_insp" title="Đóng">×</button></div><p class="vl-insp-b">${rest || hd}</p><div class="vl-insp-m">${computeCutting(S).summary}</div>`;
  c.className = 'vl-insp on';
}
const syncSize = () => { const b = $('gl').getBoundingClientRect(); shop.resize(Math.round(b.width), Math.round(b.height)); };
function applyLayout() { $('vl').className = `vl${S.layout === '3d' ? ' l-3d' : S.layout === 'a4' ? ' l-a4' : ''}`; syncSize(); requestAnimationFrame(syncSize); }
function renderTopAndOverlays() {
  $('vlTabs').innerHTML = STEPS.map((st, i) => `<button class="vl-tab ${i === S.step ? 'on' : ''} ${S.visited.has(i) ? 'done' : ''}" data-step="${i}"><b>${st.badge}</b><span>${st.label}</span></button>`).join('')
    + `<div class="vl-tools">
      <button class="vl-util cmp ${S.compareMode ? 'on' : ''}" id="cmpBtn">⚖️ Đối sánh Tiện–Phay</button>
      <button class="vl-util def ${S.defectId !== 'none' ? 'on' : ''}" id="defBtn">🔧 Phế phẩm</button>
      <button class="vl-util ${S.soundOn ? 'on' : ''}" id="sndBtn">${S.soundOn ? '🔊 Loa' : '🔇 Tắt'}</button>
      <div class="vl-seg">${[['3d', '3D'], ['both', '3D+Bản vẽ'], ['a4', 'Bản vẽ']].map(([k, lb]) => `<button data-lay="${k}" class="${S.layout === k ? 'on' : ''}">${lb}</button>`).join('')}</div>
      <button class="vl-util eco ${S.lowSpec ? 'on' : ''}" id="ecoBtn">⚡ Máy yếu</button><button class="vl-util help" id="helpBtn">?</button></div>`;
  $('tabBar').innerHTML = TABS.map(([k, lb]) => `<button class="vl-tg ${S.tab === k ? 'on' : ''}" data-tab="${k}">${lb}</button>`).join('');
}
const ov = mountCalloutsOverlay($('vlStage'), (op, val) => {
  if (op === 'play') { if (S.prog >= 0.98) S.prog = 0; S.auto = !S.auto; renderGuide(); shop.dirty(); }
  else if (op === 'xray') { S.xrayOn = !S.xrayOn; shop.setXray(S.xrayOn); }
  else if (op === 'labels') { S.labelsOn = S.labelsOn === false; shop.dirty(); }
  else if (op === 'fl_prev' || op === 'fl_next') { S.fStep = Math.max(0, Math.min(8, S.fStep + (op === 'fl_next' ? 1 : -1))); S.prog = 0.5; shopAudio.stepDone(); nhinMB(); syncAll(); }
  else if (op === 'station') doiTram(val);
  else if (op === 'inspect' && PART_INFO[val]) { shopAudio.stepDone(); setInspect(S.selPart === val ? '' : val); }
}, {stations: ST_LIST});
function renderPaper() { $('pBody').innerHTML = renderShopPanelHtml(S); }
function renderGuide() {
  const st = STEPS[S.step], pred = PREDICTIONS[S.station], pick = S.diagPick[S.station];
  const sub3d = S.layout === '3d' && S.station === 'casting' ? `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:5px"><button class="vl-mini ${!S.forgeMode ? 'on' : ''}" data-fmode="">🔥 Đúc cát</button><button class="vl-mini ${S.forgeMode === 'free' ? 'on' : ''}" data-fmode="free">⚒️ Rèn tự do</button><button class="vl-mini ${S.forgeMode === 'die' ? 'on' : ''}" data-fmode="die">🗜️ Rèn khuôn</button></div>` : '';
  $('guide').innerHTML = `<div><div class="vl-do"><b>THAO TÁC NGAY</b><span>${st.doNow}</span></div><h2 class="vl-gt">${st.title}</h2><p class="vl-gb">${st.body}</p>${sub3d}</div>
    <div class="vl-diag"><div class="vl-diag-q">${pred.prompt}</div>
      <div class="vl-dopts">${pred.options.map((op, i) => `<button class="vl-dopt ${pick === i ? (i === pred.ans ? 'ok' : 'bad') : ''}" data-dp="${i}">${['A', 'B', 'C'][i]}. ${op}</button>`).join('')}</div>
      ${pick !== undefined ? `<div style="margin-top:4px;font-size:11.5px;font-weight:600;color:${pick === pred.ans ? '#15803d' : '#b91c1c'}">${pred.conclusion}</div>` : ''}</div>
    <div class="vl-ctrls">
      <label class="vl-slrow"><span>Hành trình</span><input type="range" id="slProg" min="0" max="100" value="${Math.round(S.prog * 100)}"><b>${Math.round(S.prog * 100)}%</b></label>
      ${renderStationSliders(S)}
      <div class="vl-acts"><button class="vl-btn pri" id="runBtn">${S.auto ? '❚❚ Dừng' : '▶ Chạy 3D'}</button>
        <button class="vl-btn" data-a="cycle_spd" title="Đổi tốc độ tua chậm">⏱ ×${S.speed || 1}</button>
        <button class="vl-btn" id="prevBtn" ${S.step === 0 ? 'disabled' : ''}>‹</button><button class="vl-btn" id="nextBtn" ${S.step === STEPS.length - 1 ? 'disabled' : ''}>Tiếp ›</button></div></div>`;
}
/** Góc nhìn mặt bích: bước tiện nhìn chếch từ phía đầu phôi để thấy mặt đang cắt, bước khoan nhìn thẳng. */
const nhinMB = () => shop.setView(S.fStep >= 1 && S.fStep <= 6 ? 'tienMB' : 'close');
const doiTram = (st) => { S.station = st; S.compareMode = false; S.prog = 0.25; S.auto = false; if (st === 'milling' && S.sd < 0.1) S.sd = 0.6; setInspect(''); if (st === 'flange') nhinMB(); else shop.setView('close'); syncAll(); };
const xemLoi = (id) => { S.station = 'flange'; S.compareMode = false; S.defectId = id; const d = DEFECT_CASES[id]; if (d.buoc) { S.fStep = d.buoc; S.prog = 0.9; S.auto = false; } if (d.ok) shopAudio.stepDone(); else shopAudio.alarm(); nhinMB(); };
function syncAll() { renderTopAndOverlays(); renderPaper(); renderGuide(); shop.dirty(); }
function goStep(idx, tuKhung) {
  S.step = Math.max(0, Math.min(STEPS.length - 1, idx)); S.visited.add(S.step);
  const st = STEPS[S.step];
  Object.assign(S, {station: st.station, compareMode: !!st.compareMode, defectId: st.defectId || 'none', fStep: st.fStep ?? S.fStep, tab: st.tab, prog: st.station === 'flange' ? 0.55 : 0.35, auto: false});
  setInspect(''); if (st.station === 'flange') nhinMB(); else shop.setView(S.compareMode ? 'compare' : S.station === 'welding' ? 'close' : 'hero'); syncAll();
  if (!tuKhung) window.BGShell?.update?.(S.step); // báo bước đang học cho phim hướng dẫn và màn hình giáo viên
}

$('vl').addEventListener('click', (e) => {
  const fHit = e.target.closest('[data-fstep]');
  if (fHit) { S.station = 'flange'; S.compareMode = false; S.fStep = +fHit.dataset.fstep; shopAudio.stepDone(); nhinMB(); toast(`Bản vẽ 2D → ${FLANGE_STEPS[S.fStep].name}`); syncAll(); return; }
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.a === 'close_insp') { setInspect(''); return; }
  if (b.dataset.step !== undefined) { goStep(+b.dataset.step); return; }
  if (b.id === 'cmpBtn') { S.compareMode = !S.compareMode; if (S.compareMode) S.station = 'turning'; setInspect(''); shop.setView(S.compareMode ? 'compare' : 'hero'); syncAll(); return; }
  if (b.id === 'defBtn') { S.tab = 'defect'; xemLoi(S.defectId === 'none' ? 'unclamp_early' : 'none'); syncAll(); return; }
  if (b.id === 'sndBtn') { S.soundOn = !S.soundOn; shopAudio.enabled = S.soundOn; renderTopAndOverlays(); return; }
  if (b.dataset.a === 'cycle_spd') { S.speed = S.speed === 1 ? 0.5 : S.speed === 0.5 ? 0.25 : 1; renderGuide(); return; }
  if (b.dataset.lay) { S.layout = b.dataset.lay; try { localStorage.setItem('gc:layout', S.layout); } catch {} applyLayout(); syncAll(); return; }
  if (b.id === 'ecoBtn') { S.lowSpec = !S.lowSpec; try { localStorage.setItem('gc:low', S.lowSpec ? '1' : '0'); } catch {} shop.setLowSpec(S.lowSpec); renderTopAndOverlays(); return; }
  if (b.id === 'helpBtn') { $('helpModal').classList.add('on'); return; }
  if (b.dataset.st) { doiTram(b.dataset.st); return; }
  if (b.dataset.cprog) { S.prog = +b.dataset.cprog; S.auto = false; syncAll(); return; }
  if (b.dataset.fmode !== undefined) { S.station = 'casting'; S.forgeMode = b.dataset.fmode; S.prog = 0.45; S.auto = true; shopAudio.stepDone(); syncAll(); return; }
  if (b.dataset.tab) { S.tab = b.dataset.tab; renderTopAndOverlays(); renderPaper(); return; }
  if (b.dataset.weld !== undefined) { S.station = 'welding'; S.weldIdx = +b.dataset.weld; syncAll(); return; }
  if (b.dataset.def) { xemLoi(b.dataset.def); toast(DEFECT_CASES[S.defectId].name, DEFECT_CASES[S.defectId].ok ? 'ok' : 'bad'); syncAll(); return; }
  if (b.dataset.a === 'fl_prev' || b.dataset.a === 'fl_next') { S.fStep = Math.max(0, Math.min(8, S.fStep + (b.dataset.a === 'fl_next' ? 1 : -1))); S.prog = 0.5; shopAudio.stepDone(); nhinMB(); syncAll(); return; }
  if (b.dataset.qp !== undefined) { S.qPick = +b.dataset.qp; renderPaper(); return; }
  if (b.dataset.a === 'q_prev' || b.dataset.a === 'q_next') { S.qIdx = (S.qIdx + (b.dataset.a === 'q_next' ? 1 : PROC_QUIZ.length - 1)) % PROC_QUIZ.length; S.qPick = null; renderPaper(); return; }
  if (b.dataset.a === 'print_a4') { openPrintShopSheet(); return; }
  if (b.dataset.z) { const z = b.dataset.z; if (z === 'in') shop.zoom(0.84); else if (z === 'out') shop.zoom(1.18); else if (z === 'fit') { if (S.station === 'flange') nhinMB(); else shop.setView(S.compareMode ? 'compare' : 'close'); } else { S.pan3d = !S.pan3d; $('panBtn').classList.toggle('on', S.pan3d); } return; }
  if (b.dataset.dp !== undefined) {
    const i = +b.dataset.dp, p = PREDICTIONS[S.station]; S.diagPick[S.station] = i;
    Object.assign(S, p.setup, {prog: 0, auto: true});
    if (S.station === 'welding') S.amp = 225;
    if (S.station === 'flange') nhinMB(); else shop.setView(S.compareMode ? 'compare' : 'close'); toast(i === p.ans ? 'Dự đoán chuẩn! Đang chạy kiểm chứng 3D…' : 'Xem máy 3D chạy kiểm chứng ngay!', i === p.ans ? 'ok' : 'bad'); syncAll(); return;
  }
  if (b.id === 'runBtn') { if (S.prog >= 0.98) S.prog = 0; S.auto = !S.auto; renderGuide(); return; }
  if (b.id === 'prevBtn') goStep(S.step - 1); else if (b.id === 'nextBtn') goStep(S.step + 1);
});

$('guide').addEventListener('input', (e) => {
  const v = +e.target.value, id = e.target.id;
  if (id === 'slProg') { S.prog = v / 100; S.auto = false; e.target.nextElementSibling.textContent = `${v}%`; }
  else if (id === 'slRpm') S.rpm = v; else if (id === 'slDepth') S.depth = v / 10; else if (id === 'slSd') S[S.station === 'drilling' ? 'sk' : 'sd'] = v / 100; else if (id === 'slSng') S.sng = v / 100; else if (id === 'slAmp') S.amp = v;
  if (id !== 'slProg') $('guide').querySelectorAll('input[type=range]').forEach((r) => { if (r.id !== 'slProg') r.nextElementSibling.textContent = soTruot(S, r.id); }); // đổi n thì lượng tiến bàn phay cũng đổi theo
  renderTopAndOverlays(); renderPaper(); shop.dirty();
});
$('closeHelp').onclick = () => $('helpModal').classList.remove('on');

const gl = $('gl'); let drag = null;
gl.addEventListener('pointerdown', (e) => { gl.setPointerCapture(e.pointerId); const h = shop.pick(e.clientX, e.clientY); drag = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pan: S.pan3d || e.button === 2 || e.shiftKey, role: h?.dragRole || null, part: h?.part || ''}; gl.classList.add('drag'); });
gl.addEventListener('pointermove', (e) => {
  if (!drag) { const h = shop.pick(e.clientX, e.clientY); gl.classList.toggle('grip', !!(h && h.dragRole)); return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (drag.role === 'prog') {
    const downMode = S.station === 'drilling' || (S.station === 'flange' && S.fStep >= 7);
    const leftMode = !S.compareMode && (S.station === 'turning' || S.station === 'milling' || S.station === 'flange');
    const dp = downMode ? dy / 150 : leftMode ? -dx / 160 : (Math.abs(dx) > Math.abs(dy) ? -dx : dy) / 160;
    S.prog = Math.max(0, Math.min(1, S.prog + dp)); S.auto = false;
    const sl = $('slProg'); if (sl) { sl.value = Math.round(S.prog * 100); sl.nextElementSibling.textContent = `${sl.value}%`; }
    renderTopAndOverlays(); renderPaper(); shop.dirty();
  } else if (drag.pan) shop.pan(dx, dy); else shop.orbit(dx, dy);
  drag.x = e.clientX; drag.y = e.clientY;
});
gl.addEventListener('pointerup', (e) => {
  if (drag && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5) {
    if (drag.part && PART_INFO[drag.part]) { shopAudio.stepDone(); setInspect(S.selPart === drag.part ? '' : drag.part); }
    else setInspect('');
  }
  gl.classList.remove('drag'); drag = null;
});
gl.addEventListener('contextmenu', (e) => e.preventDefault());
gl.addEventListener('wheel', (e) => { e.preventDefault(); shop.zoom(Math.exp(e.deltaY * 0.0012)); }, {passive: false});
new ResizeObserver(syncSize).observe(gl.parentElement);
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input:not([type=range]),textarea,select'))) return; // đang gõ chữ thì không chạy phím tắt
  const k = e.key.toLowerCase();
  if (e.key === 'Escape') { $('helpModal').classList.remove('on'); setInspect(''); if (S.station === 'flange') nhinMB(); else shop.setView(S.compareMode ? 'compare' : 'close'); }
  if (e.key >= '1' && e.key <= '6') goStep(+e.key - 1);
  if (e.key === ' ') { e.preventDefault(); S.auto = !S.auto; renderGuide(); }
  if (k === 'c') $('cmpBtn')?.click();
});

if (window.BGShell) {
  window.BGShell.mount({id: 'gia-cong-co-khi', title: 'Gia công cơ khí & Quy trình Mặt bích', subject: 'Công nghệ 11', variant: 'pho-thong',
    objectives: ['Phân biệt gia công không phoi & có phoi (Bài 7).', 'Giải thích chuyển động chính – tiến dao của Tiện, Phay, Khoan, Đúc, Hàn (Bài 8).', 'Lập quy trình 8 bước gia công Mặt bích thép C45 và phòng tránh phế phẩm (Bài 9–10).'],
    steps: STEPS.map((s) => ({t: s.title, note: s.body, ask: s.ask || null})), go: (i) => goStep(i, true), end: () => {}});
}

if (S.compareMode) shop.setView('compare');
applyLayout(); syncAll();
let lastT = performance.now(), sndCool = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; const T = now / 1000;
  if (S.auto) {
    S.prog = Math.min(1, S.prog + dt * 0.22 * (S.speed || 1)); if (S.prog >= 1) { S.auto = false; renderGuide(); }
    const sl = $('slProg'); if (sl) { sl.value = Math.round(S.prog * 100); sl.nextElementSibling.textContent = `${sl.value}%`; }
    if ((sndCool += dt) > 0.28) { sndCool = 0; if (S.station === 'welding') shopAudio.weldArc(); else shopAudio.cutTick(S.rpm, computeCutting(S).overload); }
    renderPaper();
  }
  const anim = S.auto || S.compareMode || S.station === 'turning' || S.station === 'milling' || S.station === 'drilling' || (S.station === 'flange' && S.fStep >= 1);
  if (shop.frame(S, T, anim)) syncCalloutsOverlay(ov, S, shop.toScreen, gl.getBoundingClientRect(), getShopCallouts);
  if (S.selPart) { const anc = shop.partAnchor(S.selPart), ic = $('partCard'), r = gl.getBoundingClientRect(); if (anc && ic) { const [sx, sy] = shop.toScreen(anc); ic.style.left = `${Math.max(10, Math.min(r.width - 300, sx - r.left + 14))}px`; ic.style.top = `${Math.max(60, Math.min(r.height - 150, sy - r.top - 24))}px`; } }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
if (new URLSearchParams(location.search).has('kiemthu')) { const r = runSelfCheck(); window.__KIEMTHU = r; toast(`KIỂM THỬ STUDIO CHẶNG 2: ${r.pass}/${r.total} ĐẠT`, r.pass === r.total ? 'ok' : 'bad'); }
