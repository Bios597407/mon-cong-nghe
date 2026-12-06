// Bảng Hồ sơ Kĩ thuật, Đồ thị Sóng Nhiệt – Áp suất, Bảng Đối sánh 5 Sách & Chẩn đoán Kỹ sư (Zero-DOM-Thrashing).
import {STATION_PHASES, MACHINES_DB, ENGINE_CMP, PART_INFO, PREDICTIONS, SYS_QUIZ} from './systems_db.js';
import {computeTwoStrokeState, computeDiesel4State, computeLubeMetrics, computeCoolingMetrics, computeFuelAndIgnMetrics} from './thermo_sim.js';
import {renderSystemDiagramSvg} from './diagrams_svg.js';

const SHORT_TAB = ['Hệ ĐL (B15)', '2 Kì & Diesel', 'Bôi trơn', 'Làm mát', 'EFI & Diesel', 'Đề & Đánh lửa'];

export function renderTopBarHtml(S, STEPS) {
  const lay = [['3d', '3D'], ['both', '3D + Sơ đồ'], ['a4', 'Hồ sơ']].map(([k, l]) => `<button class="${S.layout === k ? 'on' : ''}" data-lay="${k}">${l}</button>`).join('');
  return STEPS.map((st, i) => `<button class="vl-tab ${S.step === i ? 'on' : ''} ${S.visited.has(i) && S.step !== i ? 'done' : ''}" data-step="${i}" title="${st.title}"><b>${S.visited.has(i) && S.step !== i ? '✓' : i + 1}</b><span>${SHORT_TAB[i]}</span></button>`).join('')
    + `<div class="vl-tools"><div class="vl-seg">${lay}</div>`
    + `<button class="vl-util warn" data-a="random_fault" title="Tung sự cố thực tế để học sinh bắt bệnh">⚠️ Sự cố</button>`
    + `<button class="vl-util ${S.soundOn ? 'on' : ''}" id="sndBtn">${S.soundOn ? '🔊 Loa' : '🔇 Tắt'}</button>`
    + `<button class="vl-util eco ${S.lowSpec ? 'on' : ''}" id="ecoBtn">⚡ Máy yếu</button>`
    + `<button class="vl-util" id="helpBtn">❓ Trợ giúp</button></div>`;
}

export function renderInspectorHtml(key) {
  const p = key && PART_INFO[key]; if (!p) return '';
  return `<div class="vl-insp-h"><span>${p.code}</span><button class="vl-insp-x" id="closeInsp" aria-label="Đóng">×</button></div><h4>${p.title}</h4><p>${p.desc}</p>`;
}

function renderStationControlsHtml(S) {
  if (S.station === 'power_sys') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">${MACHINES_DB.map((m, i) => `<button class="vl-mini ${S.machIdx === i ? 'on' : ''}" data-mach="${i}">${m.name}</button>`).join('')}`
      + `<button class="vl-mini ${S.govOff ? 'bad' : ''}" data-a="toggle_gov">${S.govOff ? '⚠️ Đã tắt Bộ điều tốc' : '🛡️ Bộ điều tốc: BẬT (50 Hz)'}</button></div>`;
  }
  if (S.station === 'two_diesel') {
    const modeBtns = `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:4px">`
      + `<button class="vl-mini ${S.subCyc !== 'valves' ? 'on' : ''}" data-scyc="cycles">🔄 Bài 18: Xăng 2 kì (360°) vs Diesel 4 kì (720°)</button>`
      + `<button class="vl-mini ${S.subCyc === 'valves' ? 'on' : ''}" data-scyc="valves">⚙️ Bài 19: Phối khí Xupap treo (H19.6) vs Xupap đặt (H19.7)</button></div>`;
    if (S.subCyc === 'valves') return modeBtns;
    return `${modeBtns}<table class="vl-tbl"><tr><th>Tiêu chí đối sánh</th><th>Xăng 2 kì (360°)</th><th>Xăng 4 kì (720°)</th><th>Diesel 4 kì (720°)</th></tr>`
      + ENGINE_CMP.map((r) => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('') + `</table>`;
  }
  if (S.station === 'lube') {
    return `<div style="display:flex;gap:6px;flex-wrap:wrap">`
      + `<button class="vl-mini ${S.filterClog ? 'bad' : ''}" data-a="toggle_clog">${S.filterClog ? '🚨 Bầu lọc (6) ĐANG TẮC' : '🧪 Giả lập Tắc bầu lọc (6)'}</button>`
      + `<button class="vl-mini ${S.overPress ? 'bad' : ''}" data-a="toggle_overp">${S.overPress ? '🚨 Quá áp > 5,2 bar (Mở van 4)' : '🧪 Giả lập Quá áp đường dầu'}</button>`
      + `<button class="vl-mini" data-a="reset_all">🔧 Bảo dưỡng thay dầu &amp; lọc mới</button></div>`;
  }
  if (S.station === 'cool') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">`
      + `<button class="vl-mini ${S.coolMode !== 'air' && S.coolTemp < 80 ? 'on' : ''}" data-ct="52">❄️ Nước &lt;80°C</button>`
      + `<button class="vl-mini ${S.coolMode !== 'air' && S.coolTemp >= 80 && S.coolTemp <= 95 ? 'on' : ''}" data-ct="88">🌤️ Nước 80–95°C</button>`
      + `<button class="vl-mini ${S.coolMode !== 'air' && S.coolTemp > 95 ? 'on' : ''}" data-ct="99">🔥 Nước &gt;95°C</button>`
      + `<button class="vl-mini ${S.stuckThermostat ? 'bad' : ''}" data-a="toggle_stuck">${S.stuckThermostat ? '🚨 Van (4) KẸT!' : '🧪 Kẹt van (4)'}</button>`
      + `<button class="vl-mini ${S.coolMode === 'air' ? 'on' : ''}" data-cmode="air">🌬️ Làm mát gió (H20.4)</button></div>`;
  }
  if (S.station === 'fuel') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">`
      + `<button class="vl-mini ${S.fuelType === 'carb' ? 'on' : ''}" data-ft="carb">🍯 Bộ chế hòa khí (H20.5 · CD H21.1)</button>`
      + `<button class="vl-mini ${S.fuelType === 'efi' ? 'on' : ''}" data-ft="efi">⛽ Phun xăng EFI (H20.6)</button>`
      + `<button class="vl-mini ${S.fuelType === 'diesel' ? 'on' : ''}" data-ft="diesel">🚛 Diesel tích áp (H20.7 · CD H21.4)</button>`
      + (S.fuelType === 'diesel' ? `<button class="vl-mini ${S.swapFilters ? 'bad' : ''}" data-a="toggle_swap">${S.swapFilters ? '🚨 Đã đổi Lọc thô⇄Tinh!' : '🧪 Đổi Lọc thô⇄Tinh'}</button>` : '') + `</div>`;
  }
  return `<div style="display:flex;gap:6px;flex-wrap:wrap">`
    + `<button class="vl-mini ${S.cranking ? 'on' : ''}" data-a="toggle_crank">${S.cranking ? '🔑 Khóa đề (8) ĐANG ĐÓNG (Ăn khớp bánh đà)' : '🔑 Bấm Đóng khóa đề (8) gài khớp 1 chiều'}</button>`
    + `<button class="vl-mini ${S.killSwitch ? 'bad' : ''}" data-a="toggle_kill">${S.killSwitch ? '⛔ Đã nối mát WN (Tắt tia lửa)' : '⚡ Bật/Tắt khóa điện nối mát WN'}</button></div>`;
}

export function renderSysPanelHtml(S) {
  const lb = computeLubeMetrics(S), cl = computeCoolingMetrics(S), fm = computeFuelAndIgnMetrics(S);
  const t2 = computeTwoStrokeState(S.prog * 360), d4 = computeDiesel4State(S.prog * 720, S.dieselEps);
  if (S.tab === 'quiz_a4') {
    const q = SYS_QUIZ[S.qIdx];
    return `<div style="display:flex;justify-content:space-between;align-items:center"><b>Chẩn đoán Kỹ sư Động lực (${S.qIdx + 1}/${SYS_QUIZ.length})</b>`
      + `<div style="display:flex;gap:5px"><button class="vl-mini" data-a="q_prev">← Trước</button><button class="vl-mini" data-a="q_next">Câu tiếp →</button></div></div>`
      + `<p style="margin:4px 0;font-size:13px;font-weight:600;color:#0f172a">${q.q}</p>`
      + `<div class="vl-dopts">${q.opts.map((o, i) => `<button class="vl-dopt ${S.qPick === i ? (i === q.ans ? 'ok' : 'bad') : ''}" data-qp="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join('')}</div>`
      + (S.qPick !== null ? `<div style="padding:8px 10px;border-radius:10px;background:#eff6ff;border:1px solid #93c5fd;font-size:12.2px;color:#1e3a8a"><b>Giải thích chuẩn SGK:</b> ${q.exp}</div>` : '')
      + `<div style="margin-top:auto;padding-top:8px;border-top:1px dashed #cbd5e1;display:flex;justify-content:space-between;align-items:center"><span style="font-size:12px;color:#475569">Xuất phiếu báo cáo thí nghiệm in A4 cho lớp học:</span><button class="vl-btn pri" data-a="print_a4">🖨️ Xuất Phiếu A4</button></div>`;
  }
  if (S.tab === 'telemetry') {
    const ptsP = S.hist.map((h, i) => `${24 + i * 13.5},${132 - Math.min(100, h.p * 16)}`).join(' ');
    const ptsT = S.hist.map((h, i) => `${24 + i * 13.5},${132 - Math.min(105, (h.t - 30) * 1.1)}`).join(' ');
    return `<svg class="vl-svg" viewBox="0 0 600 152" aria-label="Đồ thị băng ghi áp suất dầu và nhiệt độ nước theo thời gian thực">
      <text x="16" y="18" font-size="12" font-weight="700" fill="#0f172a">Băng ghi Áp suất dầu chính (bar · cam) &amp; Nhiệt độ nước áo máy (°C · xanh)</text>
      <line x1="24" y1="132" x2="584" y2="132" stroke="#cbd5e1"/><line x1="24" y1="44" x2="584" y2="44" stroke="#fecaca" stroke-dasharray="4 3"/>
      <polyline id="polyPress" fill="none" stroke="#ea580c" stroke-width="2.6" points="${ptsP}"/>
      <polyline id="polyTemp" fill="none" stroke="#0284c7" stroke-width="2.6" points="${ptsT}"/>
    </svg>${renderStationControlsHtml(S)}`
      + `<div class="vl-metrics"><div class="hi"><small>ÁP SUẤT ĐƯỜNG DẦU CHÍNH (10)</small><b id="lvOilP" class="mono">${lb.mainGalleryBar} bar (${lb.coolerShare > 0.5 ? 'Qua két 8' : 'Thẳng'})</b></div>`
      + `<div><small>NHIỆT ĐỘ NƯỚC &amp; VAN HẰNG NHIỆT (4)</small><b id="lvCoolT" class="mono">${cl.effectiveTemp}°C · Két ${Math.round(cl.radShare * 100)}%</b></div>`
      + `<div><small>PHUN NHIÊN LIỆU &amp; TẦN SỐ</small><b id="lvFuel" class="mono">${fm.railBar} bar · Xung ${fm.pulseMs} ms · ${fm.genHz} Hz</b></div>`
      + `<div><small>CHU TRÌNH 2 KÌ vs DIESEL</small><b id="lvCyc" class="mono">2K: ${t2.pBar} bar | Diesel: ${d4.pBar} bar</b></div></div>`;
  }
  return `${renderSystemDiagramSvg(S)}${renderStationControlsHtml(S)}`;
}

export function updateLiveDom(S) {
  const pEl = document.getElementById('polyPress'), tEl = document.getElementById('polyTemp');
  if (pEl && tEl) {
    pEl.setAttribute('points', S.hist.map((h, i) => `${24 + i * 13.5},${132 - Math.min(100, h.p * 16)}`).join(' '));
    tEl.setAttribute('points', S.hist.map((h, i) => `${24 + i * 13.5},${132 - Math.min(105, (h.t - 30) * 1.1)}`).join(' '));
  }
  const o1 = document.getElementById('lvOilP');
  if (o1) {
    const lb = computeLubeMetrics(S), cl = computeCoolingMetrics(S), fm = computeFuelAndIgnMetrics(S);
    const t2 = computeTwoStrokeState(S.prog * 360), d4 = computeDiesel4State(S.prog * 720, S.dieselEps);
    o1.textContent = `${lb.mainGalleryBar} bar (${lb.coolerShare > 0.5 ? 'Qua két 8' : 'Thẳng'})`;
    document.getElementById('lvCoolT').textContent = `${cl.effectiveTemp}°C · Két ${Math.round(cl.radShare * 100)}%`;
    document.getElementById('lvFuel').textContent = `${fm.railBar} bar · Xung ${fm.pulseMs} ms · ${fm.genHz} Hz`;
    document.getElementById('lvCyc').textContent = `2K: ${t2.pBar} bar | Diesel: ${d4.pBar} bar`;
  }
}

export function renderGuideHtml(S, STEPS) {
  const st = STEPS[S.step], pr = PREDICTIONS[S.station], picked = S.diagPick[S.station];
  const phs = (STATION_PHASES[S.station] || []).map(([p, lb]) => `<button class="vl-phbtn" data-ph="${p}">${lb}</button>`).join('');
  return `<div><div class="vl-do"><b>THAO TÁC NGAY</b><span>${st.doNow}</span></div><h3 class="vl-gt">${st.title}</h3><p class="vl-gb">${st.body}</p><div class="vl-phases" style="margin-top:5px">${phs}</div></div>`
    + `<div class="vl-diag"><div class="vl-diag-q">${pr.q}</div><div class="vl-dopts">${pr.opts.map((o, i) => `<button class="vl-dopt ${picked === i ? (i === pr.ans ? 'ok' : 'bad') : ''}" data-dp="${i}">${o}</button>`).join('')}</div></div>`
    + `<div class="vl-ctrls">`
    + `<div class="vl-slrow"><span>Chu kì φ</span><input type="range" id="slProg" min="0" max="100" value="${Math.round(S.prog * 100)}"><b class="mono">${Math.round(S.prog * 100)}%</b></div>`
    + `<div class="vl-slrow"><span>T_nước (H20.3)</span><input type="range" id="slCoolT" min="40" max="108" value="${S.coolTemp}"><b class="mono">${S.coolTemp}°C</b></div>`
    + `<div class="vl-slrow"><span>T_dầu / Tải</span><input type="range" id="slOilT" min="50" max="105" value="${S.oilTemp}"><b class="mono">${S.oilTemp}°C</b></div>`
    + `<div class="vl-acts"><button class="vl-btn" id="prevBtn" ${S.step === 0 ? 'disabled' : ''}>← Trước</button><button class="vl-btn pri" id="runBtn">${S.auto ? '⏸ Dừng' : '▶ Chạy'}</button><button class="vl-btn" id="nextBtn" ${S.step === STEPS.length - 1 ? 'disabled' : ''}>Tiếp →</button></div></div>`;
}
