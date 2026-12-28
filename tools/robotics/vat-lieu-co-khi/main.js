// Studio Vật liệu Cơ khí & Vật liệu Mới Pro (12 mẫu chuẩn SGK, Đấu đôi A/B đồng bộ, Sơ đồ cây H3.2–5.2, Giám định Mù kín 100% & Zero-Thrashing).
import {MATERIALS, BY_ID} from './materials_db.js';
import {PREDICTIONS, CHALLENGES} from './part_info_db.js';
import {tensileState, forgeState, smartBendState} from './physics.js';
import {audio, createMysteryCase, runMysteryProbe, checkMysteryGuess} from './forensics_audio.js';
import {createLabScene} from './lab3d.js';
import {mountCalloutsOverlay, syncCalloutsOverlay, CALLOUT_CSS} from '../kit/callouts_ui.js';
import {getMaterialCallouts} from './callouts3d.js';
import {phasesOf, renderAnalysisHtml, updateLiveMatDom, renderTopStepsBarHtml, renderTopOverlayHtml, renderGuideHtml, renderInspectorHtml, nextMaterialIncident} from './analysis_panel.js';
import {STUDIO_CSS} from './studio_css.js';
import {STEPS, openPrintWorksheet, runSelfCheck} from './curriculum.js';

const stTag = document.createElement('style'); stTag.textContent = STUDIO_CSS + CALLOUT_CSS; document.head.appendChild(stTag);
const ST_LIST = [['tensile', '1·Kéo σ–ε'], ['forge', '2·Búa rèn'], ['cast', '3·Đúc/Tái chế'], ['corrode', '4·Ăn mòn'], ['smart', '5·Nhớ hình/FGM']];
const TABS = [['curve', '📈 σ–ε'], ['tree', '🌳 Cây SGK'], ['micro', '🔬 Vi mô'], ['radar', '🕸️ Radar'], ['bench_cd', '🔨 B5·Cánh Diều'], ['forensic', '🕵️ Giám định'], ['sheet', '🖨️ Kỹ sư·A4']];
const $ = (id) => document.getElementById(id);

document.getElementById('app').innerHTML = `<div class="vl" id="vl">
  <nav class="vl-tabs" id="vlTabs"></nav>
  <section class="vl-stage vl-card has-matov" id="vlStage" aria-label="Phòng thí nghiệm 3D">
    <canvas id="gl" role="img" tabindex="0" aria-label="Phòng thí nghiệm Vật liệu cơ khí 3D: Máy kéo đứt, Búa rèn, Đúc khuôn cát, Phun muối ăn mòn và Khò nhiệt nhớ hình Nitinol."></canvas>
    <div class="vl-ov tl" id="matOv"></div>
    <aside class="vl-insp" id="inspCard" aria-live="polite"></aside>
    <div class="vl-zc"><button class="vl-zb" data-z="in" title="Phóng to (+)">+</button><button class="vl-zb" data-z="out" title="Thu nhỏ (-)">−</button>
      <button class="vl-zb" data-z="fit" title="Góc nhìn chuẩn (Esc)" style="font-size:12px">1:1</button><button class="vl-zb" id="panBtn" data-z="pan" title="Kéo di chuyển cảnh" style="font-size:14px">✥</button></div>
    <div class="vl-toast" id="toast" role="status"></div>
  </section>
  <section class="vl-paper vl-card" aria-label="Phân tích kỹ thuật"><div class="vl-ph"><h3>Phân tích Vật liệu · SGK CN11</h3><div id="tabBar" style="display:flex;gap:4px;flex-wrap:wrap"></div></div><div class="vl-pbody" id="pBody"></div></section>
  <section class="vl-guide vl-card" id="guide"></section>
</div>
<div class="vl-modal" id="helpModal"><div class="vl-mcard"><h3>Phím tắt &amp; Điều khiển Thực hành Vật liệu 3D</h3>
  <p style="font-size:14px;line-height:1.6;color:#334155">• <b>Bấm lên chi tiết máy / mẫu 3D</b>: phát sáng &amp; mở Thẻ Hồ sơ Kỹ thuật nổi cố định.<br>• <b>Shift + Bấm lên khay 3D</b> (hoặc đổi nút 🎯 Nạp cho B): gán mẫu cho Máy phải B.<br>• <b>Q/W/E/T/Y</b>: 5 trạm &nbsp;|&nbsp; <b>Space</b>: chạy/dừng &nbsp;|&nbsp; <b>D</b>: Đấu đôi 3D &nbsp;|&nbsp; <b>G</b>: tung Sự cố đố lớp &nbsp;|&nbsp; <b>Esc</b>: góc chuẩn.</p>
  <button class="vl-btn pri" id="closeHelp">Đóng (Esc)</button></div></div>`;

const S = {
  step: 0, matId: 'gang_xam', compareId: 'thep_c45', grpFilter: 'all', pickSlot: 'A', zoomSoft: false,
  twin: true, mystery: false, mCase: createMysteryCase(0), station: 'tensile', prog: 0, auto: false, speed: 1, tempC: 25,
  tab: 'curve', pinned: ['thep_c45'], inspKey: null, incIdx: 0, diagPick: {}, chalIdx: 0, chalPick: null, pan3d: false, soundOn: true, xrayOn: false, labelsOn: true,
  layout: (() => { try { return localStorage.getItem('vl:layout') || 'both'; } catch { return 'both'; } })(),
  lowSpec: (() => { try { return localStorage.getItem('vl:low') === '1'; } catch { return false; } })(),
  visited: new Set([0]),
};

const lab = createLabScene($('gl'));
if (S.lowSpec) lab.setLowSpec(true);
let toastT = 0;
function toast(msg, kind = '') { const t = $('toast'); t.textContent = msg; t.className = `vl-toast on ${kind}`; clearTimeout(toastT); toastT = setTimeout(() => { t.className = 'vl-toast'; }, 3000); }
const syncSize = () => { const b = $('gl').getBoundingClientRect(); lab.resize(Math.round(b.width), Math.round(b.height)); };
const applyLayout = () => { $('vl').className = `vl${S.layout === '3d' ? ' l-3d' : S.layout === 'a4' ? ' l-a4' : ''}`; syncSize(); requestAnimationFrame(syncSize); };
const activeMatId = () => (S.mystery ? S.mCase.secretId : S.matId);
const maxTempFor = (st) => (st === 'smart' || st === 'corrode' ? 105 : st === 'cast' ? 350 : 700);
function renderInspector() { const box = $('inspCard'), h = renderInspectorHtml(S); box.classList.toggle('on', !!h); box.innerHTML = h; lab.dirty(); }
function updatePhaseHighlights() {
  const phs = phasesOf(S), du = S.station === 'tensile' && !S.mystery ? 0.003 : 0.04;
  document.querySelectorAll('.vl-phbtn').forEach((el, i) => { const n = phs[i + 1] ? phs[i + 1][0] : 2; el.classList.toggle('on', S.prog >= phs[i][0] - (i ? du : 1) && S.prog < n - du); });
}
function renderTopAndOverlays() {
  const showMat = !(S.mystery && !S.mCase?.solved);
  $('vlTabs').innerHTML = renderTopStepsBarHtml(S, STEPS);
  $('matOv').style.display = showMat ? 'flex' : 'none';
  $('matOv').innerHTML = showMat ? renderTopOverlayHtml(S) : '';
  $('vlStage').classList.toggle('has-matov', showMat);
  $('tabBar').innerHTML = TABS.map(([k, lb]) => `<button class="vl-tg ${S.tab === k ? 'on' : ''}" data-tab="${k}">${lb}</button>`).join('');
  renderInspector();
}
const ov = mountCalloutsOverlay($('vlStage'), (op, val) => {
  if (op === 'play') { if (S.prog >= 0.98) S.prog = 0; S.auto = !S.auto; renderGuide(); lab.dirty(); }
  else if (op === 'xray') { S.xrayOn = !S.xrayOn; lab.setXray(S.xrayOn); }
  else if (op === 'labels') { S.labelsOn = S.labelsOn === false; lab.dirty(); }
  else if (op === 'station') switchStation(val);
  else if (op === 'inspect' && val) { S.inspKey = val; audio.probe(true); renderInspector(); }
}, {extraTopEl: $('matOv'), stations: ST_LIST});
const switchStation = (st) => { S.station = st; S.prog = 0; S.auto = false; S.inspKey = null; S.tempC = Math.min(S.tempC, maxTempFor(st)); lab.setView(S.twin ? 'twin' : 'close'); syncAll(); };
const renderPaper = () => { $('pBody').innerHTML = renderAnalysisHtml({...S, matId: activeMatId()}); };
const renderGuide = () => { $('guide').innerHTML = renderGuideHtml(S, STEPS); updatePhaseHighlights(); };
const syncAll = () => { renderTopAndOverlays(); renderPaper(); renderGuide(); lab.dirty(); };
function selectMaterial(id, forceB = false) {
  if (S.mystery && !S.mCase.solved) return;
  if ((forceB || S.pickSlot === 'B') && S.twin) S.compareId = id; else S.matId = id;
  S.prog = 0; S.auto = false; syncAll();
}
function goStep(idx, tuKhung) {
  S.step = Math.max(0, Math.min(STEPS.length - 1, idx)); S.visited.add(S.step); const st = STEPS[S.step];
  Object.assign(S, {station: st.station, matId: st.matId, compareId: st.compareId, twin: !!st.twin && !st.mystery, mystery: !!st.mystery, pinned: [...st.pin], tab: st.tab, prog: 0, auto: false, inspKey: null, grpFilter: 'all', tempC: st.station === 'cast' && st.matId === 'nhua_nhiet_deo' ? 235 : 25});
  lab.setView(S.twin ? 'twin' : st.station === 'smart' || st.station === 'forge' ? 'close' : 'hero'); syncAll();
  if (!tuKhung) window.BGShell?.update?.(S.step); // báo bước đang học cho phim hướng dẫn và màn hình giáo viên
}

$('vl').addEventListener('click', (e) => {
  const tNode = e.target.closest('.vl-tnode'); if (tNode) { selectMaterial(tNode.dataset.mat, e.shiftKey); toast(`🌳 Đã nạp từ Sơ đồ cây: ${BY_ID[tNode.dataset.mat].name}`); return; }
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'closeInsp') { S.inspKey = null; renderInspector(); return; }
  if (b.dataset.step !== undefined) { goStep(+b.dataset.step); return; }
  if (b.dataset.ph !== undefined) { S.prog = +b.dataset.ph; S.auto = false; syncAll(); return; }
  if (b.dataset.grp) { S.grpFilter = b.dataset.grp; renderTopAndOverlays(); return; }
  if (b.dataset.a === 'toggle_slot') { S.pickSlot = S.pickSlot === 'A' ? 'B' : 'A'; syncAll(); return; }
  if (b.dataset.a === 'toggle_zoom_y') { S.zoomSoft = !S.zoomSoft; renderPaper(); return; }
  if (b.dataset.a === 'incident') { const [p, msg] = nextMaterialIncident(S.incIdx++); Object.assign(S, p, {mystery: false, auto: false}); audio.alarm(); lab.setView('twin'); toast(msg, 'bad'); syncAll(); return; }
  if (b.id === 'twinBtn') { S.twin = !S.twin; if (S.twin) S.mystery = false; else S.pickSlot = 'A'; lab.setView(S.twin ? 'twin' : 'hero'); syncAll(); return; }
  if (b.id === 'mysBtn') { S.mystery = !S.mystery; if (S.mystery) { S.twin = false; S.tab = 'forensic'; S.prog = 0; S.inspKey = null; toast('🕵️ Giám định Mù: Toàn bộ tên mẫu đã khóa kín — hãy đo 4 manh mối!'); } syncAll(); return; }
  if (b.id === 'sndBtn') { S.soundOn = !S.soundOn; audio.enabled = S.soundOn; renderTopAndOverlays(); return; }
  if (b.dataset.a === 'cycle_spd') { S.speed = S.speed === 1 ? 0.5 : S.speed === 0.5 ? 0.25 : 1; renderGuide(); return; }
  if (b.dataset.lay) { S.layout = b.dataset.lay; try { localStorage.setItem('vl:layout', S.layout); } catch {} applyLayout(); syncAll(); return; }
  if (b.id === 'ecoBtn') { S.lowSpec = !S.lowSpec; try { localStorage.setItem('vl:low', S.lowSpec ? '1' : '0'); } catch {} lab.setLowSpec(S.lowSpec); renderTopAndOverlays(); return; }
  if (b.id === 'helpBtn') { $('helpModal').classList.add('on'); return; }
  if (b.dataset.mat) { selectMaterial(b.dataset.mat, e.shiftKey); return; }
  if (b.dataset.cmp) { S.compareId = b.dataset.cmp; S.twin = true; syncAll(); return; }
  if (b.dataset.tab) { S.tab = b.dataset.tab; renderTopAndOverlays(); renderPaper(); return; }
  if (b.dataset.probe) { runMysteryProbe(S.mCase, b.dataset.probe); renderPaper(); return; }
  if (b.dataset.guess) { const r = checkMysteryGuess(S.mCase, b.dataset.guess); toast(r.msg, r.ok ? 'ok' : 'bad'); syncAll(); return; }
  if (b.dataset.a === 'mys_next') { S.mCase = createMysteryCase(S.mCase.idx + 1); S.prog = 0; S.inspKey = null; syncAll(); return; }
  if (b.dataset.pick) { S.chalPick = b.dataset.pick; renderPaper(); return; }
  if (b.dataset.a === 'ch_prev' || b.dataset.a === 'ch_next') { S.chalIdx = (S.chalIdx + (b.dataset.a === 'ch_next' ? 1 : CHALLENGES.length - 1)) % CHALLENGES.length; S.chalPick = null; renderPaper(); return; }
  if (b.dataset.a === 'print_a4') { openPrintWorksheet(); return; }
  if (b.dataset.z) { const z = b.dataset.z; if (z === 'pan') $('panBtn').classList.toggle('on', S.pan3d = !S.pan3d); else if (z === 'fit') lab.setView(S.twin ? 'twin' : 'hero'); else lab.zoom(z === 'in' ? 0.84 : 1.18); return; }
  if (b.dataset.dp !== undefined) {
    const i = +b.dataset.dp, p = PREDICTIONS[S.station]; S.diagPick[S.station] = i;
    Object.assign(S, {matId: p.setup.matId, compareId: p.setup.compareId, twin: true, mystery: false, tempC: p.setup.tempC, prog: 0, auto: true});
    lab.setView('twin'); toast(i === p.ans ? 'Dự đoán chuẩn! Đang đấu đôi 3D kiểm chứng…' : 'Xem Đấu đôi 3D kiểm chứng ngay!', i === p.ans ? 'ok' : 'bad'); syncAll(); return;
  }
  if (b.id === 'runBtn') { if (S.prog >= 0.98) S.prog = 0; S.auto = !S.auto; renderGuide(); return; }
  if (b.id === 'pinBtn') { S.pinned = S.pinned.includes(S.matId) ? S.pinned.filter((x) => x !== S.matId) : [...S.pinned.slice(-2), S.matId]; syncAll(); return; }
  if (b.id === 'prevBtn') goStep(S.step - 1); else if (b.id === 'nextBtn') goStep(S.step + 1);
});

$('vl').addEventListener('input', (e) => {
  if (e.target.id === 'slProg') { S.prog = e.target.value / 100; S.auto = false; e.target.nextElementSibling.textContent = `${e.target.value}%`; updatePhaseHighlights(); if (S.tab === 'curve') updateLiveMatDom({...S, matId: activeMatId()}, BY_ID[activeMatId()]); else renderPaper(); lab.dirty(); }
  if (e.target.id === 'slTemp') { S.tempC = +e.target.value; e.target.nextElementSibling.textContent = `${e.target.value}°C`; renderPaper(); lab.dirty(); }
});
$('closeHelp').onclick = () => $('helpModal').classList.remove('on');

const gl = $('gl'); let drag = null, moved = false;
gl.addEventListener('pointerdown', (e) => { gl.setPointerCapture(e.pointerId); const hit = lab.pick(e.clientX, e.clientY); drag = {x: e.clientX, y: e.clientY, shift: e.shiftKey, pan: S.pan3d || e.button === 2, role: hit?.dragRole || null, part: hit?.part || ''}; moved = false; gl.classList.add('drag'); });
gl.addEventListener('pointermove', (e) => {
  if (!drag) { const h = lab.pick(e.clientX, e.clientY); gl.classList.toggle('grip', !!(h && h.dragRole)); return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 4) moved = true;
  if (drag.role === 'prog') {
    const delta = S.station === 'tensile' ? -dy : S.station === 'cast' ? (dx + dy) * 0.75 : dy; // Thuận tay tự nhiên cho cả 5 trạm!
    S.prog = Math.max(0, Math.min(1, S.prog + delta / 175)); S.auto = false;
    const sl = $('slProg'); if (sl) { sl.value = Math.round(S.prog * 100); sl.nextElementSibling.textContent = `${sl.value}%`; }
    updatePhaseHighlights(); if (S.tab === 'curve') updateLiveMatDom({...S, matId: activeMatId()}, BY_ID[activeMatId()]); else renderPaper(); lab.dirty();
  } else if (drag.role === 'temp') {
    S.tempC = Math.max(20, Math.min(maxTempFor(S.station), S.tempC - dy * 0.55));
    const sl = $('slTemp'); if (sl) { sl.value = Math.round(S.tempC); sl.nextElementSibling.textContent = `${sl.value}°C`; } renderPaper(); lab.dirty();
  } else if (drag.pan) lab.pan(dx, dy); else lab.orbit(dx, dy);
  drag.x = e.clientX; drag.y = e.clientY;
});
gl.addEventListener('pointerup', () => {
  gl.classList.remove('drag');
  if (drag && !moved && drag.part) { if (!S.mystery && drag.part.startsWith('mat_')) { const id = drag.part.slice(4); selectMaterial(id, drag.shift); toast(`Đã nạp ${BY_ID[id].name} vào Máy ${drag.shift || S.pickSlot === 'B' ? 'B' : 'A'}`); } else audio.probe(true); S.inspKey = drag.part; renderInspector(); }
  drag = null;
});
gl.addEventListener('contextmenu', (e) => e.preventDefault());
gl.addEventListener('wheel', (e) => { e.preventDefault(); lab.zoom(Math.exp(e.deltaY * 0.0012)); }, {passive: false});
new ResizeObserver(syncSize).observe($('vlStage'));
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input:not([type=range]),textarea,select'))) return; // đang gõ chữ thì không chạy phím tắt
  const k = e.key.toLowerCase(), stMap = {q: 'tensile', w: 'forge', e: 'cast', t: 'corrode', y: 'smart'};
  if (e.key === 'Escape') { $('helpModal').classList.remove('on'); S.inspKey = null; renderInspector(); lab.setView(S.twin ? 'twin' : 'hero'); }
  if (stMap[k]) switchStation(stMap[k]);
  if (e.key === ' ') { e.preventDefault(); S.auto = !S.auto; renderGuide(); lab.dirty(); }
  if (k === 'd') $('twinBtn')?.click(); if (k === 'p') $('pinBtn')?.click(); if (k === 'g') document.querySelector('[data-a="incident"]')?.click();
});
window.BGShell?.mount({id: 'vat-lieu-co-khi', title: 'Vật liệu cơ khí & Vật liệu mới', subject: 'Công nghệ 11', variant: 'pho-thong',
  objectives: ['Phân loại 3 nhóm vật liệu cơ khí (Hình 3.2 tr.19).', 'So sánh kim loại đen, kim loại màu (Al, Cu) & phi kim (nhựa dẻo, nhựa rắn, cao su) (Bài 4–5).', 'Giải thích vật liệu Nano, Composite, biến thiên FGM 2000 °C & nhớ hình Nitinol 55 °C (Bài 6).'],
  steps: STEPS.map((s) => ({t: s.title, note: s.body, ask: s.ask})), go: (i) => goStep(i, true), end: () => {}});

applyLayout(); syncAll();
let lastT = performance.now(), brkA = false, brkB = false, skCnt = 0, recA = false, recB = false;
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; const T = now / 1000;
  const mA = BY_ID[activeMatId()], mB = S.twin && !S.mystery ? BY_ID[S.compareId] : null;
  if (S.auto) {
    S.prog = Math.min(1, S.prog + dt * 0.22 * (S.speed || 1));
    if (S.prog >= 1) { S.auto = false; renderPaper(); renderGuide(); }
    else {
      const sl = $('slProg'); if (sl) { sl.value = Math.round(S.prog * 100); sl.nextElementSibling.textContent = `${sl.value}%`; }
      updatePhaseHighlights(); updateLiveMatDom({...S, matId: activeMatId()}, mA); // Zero-DOM-Thrashing!
    }
  }
  if (S.prog < 0.02) { brkA = brkB = recA = recB = false; skCnt = 0; }
  if (S.station === 'tensile') { const aN = tensileState(mA, S.prog * 0.24, S.tempC).broken, bN = mB ? tensileState(mB, S.prog * 0.24, S.tempC).broken : false; if (aN && !brkA) audio.snap(mA.brittle > 0.6); if (bN && !brkB) audio.snap(mB.brittle > 0.6); brkA = aN; brkB = bN; }
  else if (S.station === 'forge') { const sk = Math.floor(S.prog * 6); if (sk > skCnt && S.prog > 0.05) { const fA = forgeState(mA, S.prog, S.tempC), fB = mB ? forgeState(mB, S.prog, S.tempC) : null; if (fA.shattered || fB?.shattered) audio.snap(true); else audio.hammer(mA); } skCnt = sk; }
  else if (S.station === 'smart') { const rA = smartBendState(mA, S.prog, S.tempC).recovered && mA.shapeMemory, rB = mB ? smartBendState(mB, S.prog, S.tempC).recovered && mB.shapeMemory : false; if ((rA && !recA) || (rB && !recB)) audio.recover(); recA = rA; recB = rB; }
  const anim = S.auto || !!S.inspKey || (S.station === 'corrode' && S.prog > 0.02) || (S.station === 'smart' && S.tempC > 42);
  if (lab.frame({...S, matId: activeMatId()}, T, anim)) syncCalloutsOverlay(ov, S, lab.toScreen, gl.getBoundingClientRect(), getMaterialCallouts);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
if (new URLSearchParams(location.search).has('kiemthu')) { const r = runSelfCheck(); window.__KIEMTHU = r; toast(`KIỂM THỬ STUDIO CHẶNG 1 PRO: ${r.pass}/${r.total} ĐẠT`, r.pass === r.total ? 'ok' : 'bad'); }
