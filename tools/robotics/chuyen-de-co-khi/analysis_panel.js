// Bảng Phân tích, Thanh Chuyển chế độ con (1A/1B · 2A/2B · 3A/3B/3C), Băng ghi Telemetry & Câu hỏi Kỹ sư Phòng Lab số 9 (Đồng bộ 1:1 3D ⇄ 2D).
import {STATION_PHASES, PART_INFO, PREDICTIONS, CD_QUIZ} from './chuyende_db.js';
import {computeProjectState, computeCncState, computePrint3dState, LAYER_RANGE, gioPhut} from './kinematics_cd.js';
import {renderCdDiagramSvg} from './diagrams_cd_svg.js';

const vn = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n).replace('.', ',') : '—');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
export const getActiveModeKey = (S) => (S.station === 'cd1_project' ? (S.projMode || 'hyd_arm') : S.station === 'cd2_cnc' ? (S.cncMode || 'mill_3axis') : (S.printMode || 'fdm'));

function renderModeSwitchBar(S) {
  if (S.station === 'cd1_project') {
    const m = S.projMode || 'hyd_arm';
    return `<div class="vl-modebar c2">
      <button class="${m === 'hyd_arm' ? 'on' : ''}" data-pmode="hyd_arm">1A · Tay gắp thủy lực (KNTT)</button>
      <button class="${m === 'sanitizer_pedal' ? 'on' : ''}" data-pmode="sanitizer_pedal">1B · Sát khuẩn đạp chân (CD)</button>
    </div>`;
  }
  if (S.station === 'cd2_cnc') {
    const m = S.cncMode || 'mill_3axis';
    return `<div class="vl-modebar c2">
      <button class="${m === 'mill_3axis' ? 'on' : ''}" data-cmode="mill_3axis">2A · Phay CNC 3 trục (KNTT)</button>
      <button class="${m === 'lathe_revolve' ? 'on' : ''}" data-cmode="lathe_revolve">2B · Tiện CNC 2 trục (CD)</button>
    </div>`;
  }
  const m = S.printMode || 'fdm';
  return `<div class="vl-modebar c3">
    <button class="${m === 'fdm' ? 'on' : ''}" data-prmode="fdm">3A · Đùn sợi FDM</button>
    <button class="${m === 'sla' ? 'on' : ''}" data-prmode="sla">3B · Quang hoá SLA</button>
    <button class="${m === 'sls' ? 'on' : ''}" data-prmode="sls">3C · Thiêu kết SLS</button>
  </div>`;
}

function renderMetricsHtml(S) {
  if (S.station === 'cd1_project') {
    const p = computeProjectState(S);
    return p.mode !== 'sanitizer_pedal'
      ? `<div class="vl-metrics"><div><small>KHUẾCH ĐẠI LỰC PASCAL (D₂=${vn(p.D2, 1)}mm)</small><b class="mono">F₁ = ${p.F1} N → F₂ = ${vn(p.F2, 1)} N (×${vn(p.gain, 2)})</b></div>
        <div class="hi"><small>BẢO TOÀN THỂ TÍCH A₁s₁ = A₂s₂</small><b class="mono">s₁ = ${vn(p.s1LiftMm, 1)} mm ⇄ s₂ = ${vn(p.s2LiftMm, 1)} mm</b></div></div>`
      : `<div class="vl-metrics"><div><small>HÀNH TRÌNH BÀN ĐẠP → CẦN ÉP</small><b class="mono">Đạp ${vn(p.pedalDropMm, 1)} mm → Ép ${vn(p.rodDropMm, 1)} mm</b></div>
        <div class="hi"><small>TRẠNG THÁI LỌ SÁT KHUẨN</small><b>${p.sprayOn ? 'ĐANG PHUN SÁT KHUẨN · Không chạm tay!' : 'Lò xo (2) giữ van đóng kín'}</b></div></div>`;
  }
  if (S.station === 'cd2_cnc') {
    const c = computeCncState(S);
    return `<div class="vl-metrics"><div><small>CHẾ ĐỘ CẮT ${c.mode === 'mill_3axis' ? 'PHAY 3 TRỤC' : 'TIỆN 2 TRỤC X–Z'}</small><b class="mono">Vc = ${vn(c.vcMmin, 1)} m/ph · n = ${c.nRpm} vg/ph</b></div>
      <div class="hi"><small>LỆNH ĐANG THỰC THI (${c.blk.n})</small><b class="mono">${esc(c.blk.cmd)}</b></div></div>`;
  }
  const pr = computePrint3dState(S);
  return `<div class="vl-metrics"><div><small>TIẾN ĐỘ IN (HÌNH GỘP 16 LỚP)</small><b class="mono">Lớp ${pr.curLayer}/${pr.totalLayers} · Cao ${vn(pr.builtHmm, 0)}/48 mm</b></div>
    <div class="hi"><small>IN CẢ VẬT · ${pr.realLayers} LỚP THẬT</small><b class="mono">khoảng ${gioPhut(pr.estMin)} · ${pr.massG} g</b></div></div>`;
}

function renderTelemetrySvg(S) {
  const arr = S.hist || []; // chỉ vẽ số đo thật, chưa chạy thì để trống
  const pts = (k) => arr.map((pt, i) => `${(48 + (i / Math.max(1, arr.length - 1)) * 596).toFixed(1)},${Math.max(28, Math.min(206, 206 - pt[k] * 4.2)).toFixed(1)}`).join(' ');
  const lb = S.station === 'cd1_project' ? (S.projMode === 'sanitizer_pedal' ? ['Bàn đạp đi xuống (mm)', 'Cần ép hạ xuống (mm)'] : ['Hành trình bơm tay s₁ (mm)', 'Hành trình xi-lanh nâng s₂ (mm)'])
    : S.station === 'cd2_cnc' ? [S.cncMode === 'lathe_revolve' ? 'Toạ độ X của dao (Ø)' : 'Toạ độ X của dao', 'Toạ độ Z của dao']
      : ['Chiều cao vật in (mm)', 'Tiến độ trong từng lớp'];
  return `<svg class="vl-svg" viewBox="0 0 680 245" aria-label="Băng ghi thông số động học Chuyên đề 11">
    <rect width="680" height="245" rx="10" fill="#0f172a"/>
    <line x1="48" y1="118" x2="644" y2="118" stroke="#1e293b"/><line x1="48" y1="206" x2="644" y2="206" stroke="#334155"/>
    <polyline points="${pts('a')}" fill="none" stroke="#38bdf8" stroke-width="2.6"/>
    <polyline points="${pts('b')}" fill="none" stroke="#fb923c" stroke-width="2.4"/>
    <text x="48" y="24" font-size="12" font-weight="700" fill="#38bdf8">● ${lb[0]}</text>
    <text x="364" y="24" font-size="12" font-weight="700" fill="#fb923c">● ${lb[1]}</text>
    <text x="346" y="232" text-anchor="middle" font-size="11.5" fill="#94a3b8">Bấm Chạy để ghi: đường vẽ chạy từ phải sang trái theo thời gian</text>
  </svg>`;
}

export function renderCdPanelHtml(S) {
  if (S.tab === 'quiz_a4') {
    const q = CD_QUIZ[S.qIdx || 0];
    return `<div style="display:flex;flex-direction:column;gap:8px">
      <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:12.5px;color:#0369a1">CÂU HỎI KỸ SƯ CHUYÊN ĐỀ ${(S.qIdx || 0) + 1}/${CD_QUIZ.length}</b>
        <div style="display:flex;gap:5px"><button class="vl-mini" data-a="q_prev">‹ Trước</button><button class="vl-mini" data-a="q_next">Sau ›</button></div></div>
      <div style="font-size:13.5px;font-weight:700;line-height:1.4">${esc(q.q)}</div>
      <div class="vl-dopts">${q.opts.map((op, i) => `<button class="vl-dopt ${S.qPick === i ? (i === q.ans ? 'ok' : 'bad') : ''}" data-qp="${i}">${['A', 'B', 'C'][i]}. ${esc(op)}</button>`).join('')}</div>
      <div style="padding:8px 10px;border-radius:10px;background:${S.qPick === null ? '#f8fafc' : S.qPick === q.ans ? '#f0fdf4' : '#fef2f2'};border:1px solid #cbd5e1;font-size:12px;line-height:1.45">${S.qPick === null ? 'Chọn đáp án đúng theo 2 cuốn SGK Chuyên đề học tập Công nghệ 11.' : esc(q.exp)}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:10px;background:#eff6ff;border:1px solid #bfdbfe"><b style="font-size:12px;color:#1e3a8a">Phiếu Báo cáo Dự án &amp; Thực hành CNC – In 3D:</b><button class="vl-mini on" data-a="print_a4">🖨️ In Phiếu Chuyên đề A4</button></div>
    </div>`;
  }
  return `${renderModeSwitchBar(S)}<div id="svgSlot">${S.tab === 'telemetry' ? renderTelemetrySvg(S) : renderCdDiagramSvg(S)}</div><div id="metSlot">${renderMetricsHtml(S)}</div>`;
}

export function updateLiveDom(S) {
  if (typeof document === 'undefined' || S.tab === 'quiz_a4') return;
  const sEl = document.getElementById('svgSlot'), mEl = document.getElementById('metSlot');
  if (sEl) sEl.innerHTML = S.tab === 'telemetry' ? renderTelemetrySvg(S) : renderCdDiagramSvg(S);
  if (mEl) mEl.innerHTML = renderMetricsHtml(S);
  const sl = document.getElementById('slProg');
  if (sl) { const v = Math.max(0, Math.min(100, Math.round((S.prog || 0) * 100))); sl.value = v; if (sl.nextElementSibling) sl.nextElementSibling.textContent = `${v}%`; }
  const sp = document.getElementById('slPedal');
  if (sp) { const pv = Math.max(0, Math.min(100, Math.round(S.pedalPct ?? 75))); sp.value = pv; if (sp.nextElementSibling) sp.nextElementSibling.textContent = `${pv}%`; }
}

function renderContextControls(S) {
  if (S.station === 'cd1_project') {
    if ((S.projMode || 'hyd_arm') !== 'sanitizer_pedal') {
      return `<label class="vl-slrow"><span>Tỉ số D₂/D₁</span><input type="range" id="slRatio" min="100" max="200" step="5" value="${Math.round((S.cylRatio ?? 1.4) * 100)}"><b class="mono">${vn(S.cylRatio ?? 1.4, 2)}×</b></label>
        <label class="vl-slrow"><span>Lực tay F₁</span><input type="range" id="slF1" min="8" max="45" value="${Math.round(S.handForceN ?? 18)}"><b class="mono">${Math.round(S.handForceN ?? 18)} N</b></label>`;
    }
    return `<label class="vl-slrow"><span>Nhấn bàn đạp</span><input type="range" id="slPedal" min="0" max="100" value="${Math.round(S.pedalPct ?? 75)}"><b class="mono">${Math.round(S.pedalPct ?? 75)}%</b></label>
      <div style="display:flex;gap:5px"><button class="vl-mini ${S.pedalLink !== 'lever' ? 'on' : ''}" data-plink="direct">Trực tiếp H4.2b</button><button class="vl-mini ${S.pedalLink === 'lever' ? 'on' : ''}" data-plink="lever">Đòn bẩy đôi H4.2a</button></div>`;
  }
  if (S.station === 'cd2_cnc') {
    const pf = Math.round(S.feedPct ?? 100), fRow = `<label class="vl-slrow" style="flex:1"><span>Tiến dao ${S.cncMode === 'lathe_revolve' ? '(mm/vg)' : '(mm/ph)'}</span><input type="range" id="slFeed" min="50" max="150" step="10" value="${pf}"><b class="mono">F × ${pf}%</b></label>`;
    return `<label class="vl-slrow"><span>Trục chính n</span><input type="range" id="slRpm" min="800" max="5600" step="100" value="${Math.round(S.spindleRpm ?? 2800)}"><b class="mono">${Math.round(S.spindleRpm ?? 2800)} vg/ph</b></label>
      <div style="display:flex;gap:5px;align-items:center">${fRow}<button class="vl-mini ${S.coolantOn !== false ? 'on' : ''}" data-a="toggle_cool">💧 M08</button></div>`;
  }
  const m = S.printMode || 'fdm', [h0, h1, hc] = LAYER_RANGE[m], pr = computePrint3dState(S), h = pr.layerHmm;
  return `<label class="vl-slrow"><span>Chiều dày lớp</span><input type="range" id="slLayerH" min="${h0 * 100}" max="${h1 * 100}" step="${m === 'fdm' ? 5 : 1}" value="${Math.round((h ?? hc) * 100)}"><b class="mono">${vn(h, 2)} mm</b></label>
    ${m === 'fdm' ? `<label class="vl-slrow"><span>Điền đầy</span><input type="range" id="slInfill" min="20" max="100" step="10" value="${Math.round(S.infillPct ?? 40)}"><b class="mono">${Math.round(S.infillPct ?? 40)}%</b></label>` : ''}
    <label class="vl-slrow"><span>Tốc độ ${m === 'fdm' ? 'in' : 'laser'}</span><input type="range" id="slPrSpd" min="20" max="120" step="5" value="${Math.round(S.printSpeed ?? 55)}"><b class="mono">${m === 'fdm' ? `${Math.round(S.printSpeed ?? 55)} mm/s` : `${vn(pr.quetMs / 1000, 1)} m/s`}</b></label>`;
}

export function renderTopBarHtml(S, steps) {
  return steps.map((st, i) => `<button class="vl-tab ${i === S.step ? 'on' : ''} ${S.visited.has(i) ? 'done' : ''}" data-step="${i}"><b>${st.badge}</b><span>${st.label}</span></button>`).join('')
    + `<div class="vl-tools">
      <button class="vl-util warn" data-a="random_fault" title="Tung tình huống đố lớp (phím F)">🎲 Tình huống</button>
      <button class="vl-util ${S.soundOn ? 'on' : ''}" id="sndBtn">${S.soundOn ? '🔊 Loa' : '🔇 Tắt'}</button>
      <div class="vl-seg">${[['3d', '3D'], ['both', '3D + Sơ đồ'], ['a4', 'Sơ đồ']].map(([k, lb]) => `<button data-lay="${k}" class="${S.layout === k ? 'on' : ''}">${lb}</button>`).join('')}</div>
      <button class="vl-util eco ${S.lowSpec ? 'on' : ''}" id="ecoBtn">⚡ Máy yếu</button><button class="vl-util" id="helpBtn">❓ Trợ giúp</button></div>`;
}

export function renderGuideHtml(S, steps) {
  const st = steps[S.step], mKey = getActiveModeKey(S), pred = PREDICTIONS[mKey] || PREDICTIONS[S.station];
  const pick = S.diagPick[mKey], phs = STATION_PHASES[mKey] || STATION_PHASES[S.station] || [];
  const progPct = Math.max(0, Math.min(100, Math.round((S.prog || 0) * 100)));
  return `<div><div class="vl-do"><b>THAO TÁC NGAY</b><span>${st.doNow}</span></div><h2 class="vl-gt">${st.title}</h2><p class="vl-gb">${st.body}</p></div>
    <div class="vl-diag"><div class="vl-diag-q">${pred.prompt}</div>
      <div class="vl-dopts">${pred.options.map((op, i) => `<button class="vl-dopt ${pick === i ? (i === pred.ans ? 'ok' : 'bad') : ''}" data-dp="${i}">${['A', 'B', 'C'][i]}. ${op}</button>`).join('')}</div>
      ${pick !== undefined ? `<div style="margin-top:4px;font-size:11.5px;font-weight:600;color:${pick === pred.ans ? '#15803d' : '#b91c1c'}">${pred.conclusion}</div>` : ''}</div>
    <div class="vl-ctrls">
      <div class="vl-phases">${phs.map(([lb, o], i) => `<button class="vl-phbtn ${!S.auto && Object.entries(o).every(([k, v]) => (k === 'prog' ? Math.abs(S.prog - v) < 0.012 : (S[k] ?? 'direct') === v)) ? 'on' : ''}" data-phidx="${i}">${lb}</button>`).join('')}</div>
      ${mKey === 'sanitizer_pedal' ? '' : `<label class="vl-slrow"><span>Tiến trình</span><input type="range" id="slProg" min="0" max="100" value="${progPct}"><b class="mono">${progPct}%</b></label>`}
      ${renderContextControls(S)}
      <div class="vl-acts"><button class="vl-btn pri" id="runBtn">${S.auto ? '❚❚ Dừng' : '▶ Chạy'}</button>
        <button class="vl-btn" data-a="cycle_spd" title="Đổi tốc độ tua chậm">⏱ ×${String(+(S.speed || 1).toFixed(2)).replace('.', ',')}</button>
        <button class="vl-btn" id="prevBtn" ${S.step === 0 ? 'disabled' : ''}>‹</button><button class="vl-btn" id="nextBtn" ${S.step === steps.length - 1 ? 'disabled' : ''}>Tiếp ›</button></div></div>`;
}

export function renderInspectorHtml(key) {
  const info = key && PART_INFO[key];
  return info ? `<div class="vl-insp-h"><span>${esc(info.ref)}</span><button class="vl-insp-x" id="closeInsp" title="Đóng">×</button></div><h4>${esc(info.title)}</h4><p>${esc(info.desc)}</p>` : '';
}
