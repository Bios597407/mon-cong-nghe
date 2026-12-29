// Bảng Hồ sơ Kĩ thuật, Đồ thị Sóng Nhiệt – Áp suất, Bảng Đối sánh 5 Sách & Chẩn đoán Kỹ sư (Zero-DOM-Thrashing).
import {MACHINES_DB, ENGINE_CMP, PART_INFO, PREDICTIONS, SYS_QUIZ} from './systems_db.js';
import {computeTwoStrokeState, computeDiesel4State, computeLubeMetrics, computeCoolingMetrics, computeFuelAndIgnMetrics, computeStartIgnExhState} from './thermo_sim.js';
import {renderSystemDiagramSvg} from './diagrams_svg.js';
import {phaList, phaKey, vn, vnHtml} from './pha.js';
import {getContextDoNow} from './curriculum.js';

const SHORT_TAB = ['Hệ ĐL (B15)', '2 Kì & Diesel', 'Bôi trơn', 'Làm mát', 'EFI & Diesel', 'Đề · Lửa · EGR'];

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

export function renderStationControlsHtml(S, compact = false) {
  if (S.station === 'power_sys') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">${MACHINES_DB.map((m, i) => `<button class="vl-mini ${S.machIdx === i ? 'on' : ''}" data-mach="${i}">${m.name}</button>`).join('')}`
      + `<button class="vl-mini ${S.govOff ? 'bad' : ''}" data-a="toggle_gov">${S.govOff ? '⚠️ Đã tắt Bộ điều tốc' : '🛡️ Bộ điều tốc: BẬT'}</button></div>`;
  }
  if (S.station === 'two_diesel') {
    const modeBtns = `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:${compact ? 0 : 4}px">`
      + `<button class="vl-mini ${S.subCyc !== 'valves' ? 'on' : ''}" data-scyc="cycles">🔄 Bài 18: 2 kì vs Diesel 4 kì</button>`
      + `<button class="vl-mini ${S.subCyc === 'valves' ? 'on' : ''}" data-scyc="valves">⚙️ Bài 19: Xupap treo vs Đặt</button></div>`;
    if (S.subCyc === 'valves' || compact) return modeBtns;
    return `${modeBtns}<table class="vl-tbl"><tr><th>Tiêu chí đối sánh</th><th>Xăng 2 kì (360°)</th><th>Xăng 4 kì (720°)</th><th>Diesel 4 kì (720°)</th></tr>`
      + ENGINE_CMP.map((r) => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('') + `</table>`;
  }
  if (S.station === 'lube') {
    return `<div style="display:flex;gap:6px;flex-wrap:wrap">`
      + `<button class="vl-mini ${S.filterClog ? 'bad' : ''}" data-a="toggle_clog">${S.filterClog ? '🚨 Bầu lọc (6) ĐANG TẮC' : '🧪 Giả lập Tắc bầu lọc (6)'}</button>`
      + `<button class="vl-mini ${S.overPress ? 'bad' : ''}" data-a="toggle_overp">${S.overPress ? '🚨 Quá áp > 5,2 bar (Mở van 4)' : '🧪 Giả lập Quá áp đường dầu'}</button>`
      + `<button class="vl-mini" data-a="reset_all">🔧 Thay dầu &amp; lọc mới</button></div>`;
  }
  if (S.station === 'cool') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">`
      + `<button class="vl-mini ${S.coolMode !== 'air' && S.coolTemp < 80 ? 'on' : ''}" data-ct="52">❄️ &lt;80°C</button>`
      + `<button class="vl-mini ${S.coolMode !== 'air' && S.coolTemp >= 80 && S.coolTemp <= 95 ? 'on' : ''}" data-ct="88">🌤️ 80–95°C</button>`
      + `<button class="vl-mini ${S.coolMode !== 'air' && S.coolTemp > 95 ? 'on' : ''}" data-ct="99">🔥 &gt;95°C</button>`
      + `<button class="vl-mini ${S.stuckThermostat ? 'bad' : ''}" data-a="toggle_stuck">${S.stuckThermostat ? '🚨 Van (4) KẸT!' : '🧪 Kẹt van (4)'}</button>`
      + `<button class="vl-mini ${S.coolMode === 'air' ? 'on' : ''}" data-cmode="air">🌬️ Làm mát gió (H20.4)</button></div>`;
  }
  if (S.station === 'fuel') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">`
      + `<button class="vl-mini ${S.fuelType === 'carb' ? 'on' : ''}" data-ft="carb">🍯 Chế hòa khí (H20.5)</button>`
      + `<button class="vl-mini ${S.fuelType === 'efi' ? 'on' : ''}" data-ft="efi">⛽ Phun xăng EFI (H20.6)</button>`
      + `<button class="vl-mini ${S.fuelType === 'diesel' ? 'on' : ''}" data-ft="diesel">🚛 Diesel Common Rail (H20.7)</button>`
      + (S.fuelType === 'diesel' ? `<button class="vl-mini ${S.swapFilters ? 'bad' : ''}" data-a="toggle_swap">${S.swapFilters ? '🚨 Đã đổi Thô⇄Tinh!' : '🧪 Đổi Lọc thô⇄Tinh'}</button>` : '') + `</div>`;
  }
  const st6 = computeStartIgnExhState(S);
  const mbar = `<div class="vl-modebar" role="tablist" aria-label="3 Không gian mô phỏng Trạm 6">`
    + `<button class="${st6.mode === 'starter' ? 'on' : ''}" data-s6mode="starter">⚡ 6A · Đề H20.8</button>`
    + `<button class="${st6.mode === 'ignition' ? 'on' : ''}" data-s6mode="ignition">🔥 6B · Đánh lửa</button>`
    + `<button class="${st6.mode === 'exhaust_egr' ? 'on' : ''}" data-s6mode="exhaust_egr">🌿 6C · Khí thải</button></div>`;
  if (st6.mode === 'starter') {
    const manualHold = !st6.autoCrank && S.cranking;
    return `${mbar}<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">`
      + `<button class="vl-mini ${st6.autoCrank ? 'on' : ''}" data-sseq="auto">🔄 Chu trình đề tự trả</button>`
      + `<button class="vl-mini ${manualHold ? 'on' : ''}" data-a="toggle_crank">${manualHold ? '🔓 Nhả Khóa đề (8)' : '🔑 Giữ Khóa đề (8)'}</button></div>`;
  }
  if (st6.mode === 'ignition') {
    const isDist = st6.ignType === 'dist_4';
    return `${mbar}<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">`
      + `<button class="vl-mini ${!isDist ? 'on' : ''}" data-igntype="cdi">⚡ CDI Điện tử (H29.2)</button>`
      + `<button class="vl-mini ${isDist ? 'on' : ''}" data-igntype="dist_4">🔄 Chia điện 4 Bugi (H20.10)</button>`
      + (!isDist
        ? `<button class="vl-mini ${S.killSwitch ? 'bad' : ''}" data-a="toggle_kill">${S.killSwitch ? '⛔ Đã đóng (4) nối mát' : '⚡ Đóng khóa (4) tắt máy'}</button>`
        : `<button class="vl-mini ${S.startBoost ? 'on' : ''}" data-a="toggle_boost">${S.startBoost ? '🚀 Đang đóng (4) nối tắt R' : '🚀 Khóa (4) hỗ trợ đề'}</button>`) + `</div>`;
  }
  return `${mbar}<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">`
    + `<button class="vl-mini ${S.regenOn ? 'on' : ''}" data-a="toggle_regen">${S.regenOn ? '🔥 Đang đốt muội DPF 615°C' : '🔥 Tái sinh đốt muội DPF'}</button>`
    + `<button class="vl-mini ${st6.dpfClogged ? 'bad' : ''}" data-a="clog_dpf">${st6.dpfClogged ? '🚨 Lọc DPF ĐANG NGHẸT!' : '🧪 Giả lập Nghẹt DPF 88%'}</button></div>`;
}

const slRow = (lbl, id, min, max, val, txt, step = 1) =>
  `<div class="vl-slrow"><span>${lbl}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><b class="mono">${vn(txt)}</b></div>`;

export function renderStationSlidersHtml(S) {
  const pct = Math.round(S.prog * 100);
  if (S.station === 'power_sys') return slRow('Phụ tải máy', 'slLoad', 15, 100, S.loadPct, `${S.loadPct}%`) + (S.machIdx === 2 ? `<div class="vl-slrow"><span>Tốc độ máy</span><small style="flex:1;font-size:11.5px;color:#475569">${S.govOff ? 'trôi theo phụ tải' : 'bộ điều tốc giữ'}</small><b class="mono" id="lvNmay">${computeFuelAndIgnMetrics(S).nMay} v/p</b></div>` : slRow('Tua nguồn ĐL', 'slRpm', 1000, 3600, S.rpm, `${S.rpm} v/p`, 100));
  if (S.station === 'two_diesel') {
    return slRow('Góc khuỷu φ', 'slProg', 0, 100, pct, `${Math.round(S.prog * 720)}°`)
      + (S.subCyc === 'valves' ? slRow('Vòng tua máy', 'slRpm', 800, 3600, S.rpm, `${S.rpm} v/p`, 100) : slRow('Tỉ số nén ε', 'slEps', 14, 22, S.dieselEps, `${S.dieselEps}:1`));
  }
  if (S.station === 'lube') return slRow('T_dầu (H20.2)', 'slOilT', 50, 105, S.oilTemp, `${S.oilTemp}°C`) + slRow('Tua bơm dầu', 'slRpm', 800, 3600, S.rpm, `${S.rpm} v/p`, 100);
  if (S.station === 'cool') return slRow('T_nước (H20.3)', 'slCoolT', 40, 108, S.coolTemp, `${S.coolTemp}°C`) + slRow('Tua bơm/quạt', 'slRpm', 800, 3600, S.rpm, `${S.rpm} v/p`, 100);
  if (S.station === 'fuel') return slRow('Bướm ga / Tải', 'slLoad', 15, 100, S.loadPct, `${S.loadPct}%`) + slRow('Vòng tua máy', 'slRpm', 800, 3800, S.rpm, `${S.rpm} v/p`, 100);
  const st6 = computeStartIgnExhState(S);
  if (st6.mode === 'starter') return slRow('Ắc quy (7)', 'slBattV', 9.6, 12.8, st6.battNom, `${st6.battNom.toFixed(1)} V`, 0.2) + slRow('Tiến trình đề', 'slProg', 0, 100, pct, `${pct}%`);
  if (st6.mode === 'ignition') return slRow('Tua đánh lửa', 'slRpm', 600, 3800, S.rpm, `${S.rpm} v/p`, 100) + slRow('Góc chia lửa', 'slProg', 0, 100, pct, `${pct}%`);
  return slRow('Mở van EGR', 'slEgr', 0, 45, st6.egrPct, `${st6.egrPct}%`) + slRow('Muội lọc DPF', 'slSoot', 0, 100, st6.sootPct, `${st6.sootPct}%`, 2);
}

export const renderSysPanelHtml = (S) => vnHtml(veHoSo(S));
function veHoSo(S) {
  const lb = computeLubeMetrics(S), cl = computeCoolingMetrics(S), fm = computeFuelAndIgnMetrics(S);
  const t2 = computeTwoStrokeState(S.prog * 720), d4 = computeDiesel4State(S.prog * 720, S.dieselEps);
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
      <line x1="24" y1="132" x2="584" y2="132" stroke="#cbd5e1"/><line x1="24" y1="44" x2="584" y2="44" stroke="#fecaca" stroke-dasharray="4 3"/><text x="584" y="39" text-anchor="end" font-size="11.5" fill="#b91c1c">vạch đỏ: 5,5 bar và 110°C</text>
      <polyline id="polyPress" fill="none" stroke="#ea580c" stroke-width="2.6" points="${ptsP}"/>
      <polyline id="polyTemp" fill="none" stroke="#0284c7" stroke-width="2.6" points="${ptsT}"/>
    </svg>${renderStationControlsHtml(S)}`
      + `<div class="vl-metrics"><div class="hi"><small>ÁP SUẤT ĐƯỜNG DẦU CHÍNH (10)</small><b id="lvOilP" class="mono">${lb.mainGalleryBar} bar (${lb.coolerShare > 0.5 ? 'Qua két 8' : 'Thẳng'})</b></div>`
      + `<div><small>NHIỆT ĐỘ NƯỚC &amp; VAN HẰNG NHIỆT (4)</small><b id="lvCoolT" class="mono">${cl.effectiveTemp}°C · Két ${Math.round(cl.radShare * 100)}%</b></div>`
      + `<div><small>PHUN NHIÊN LIỆU</small><b id="lvFuel" class="mono">${fm.railBar} bar · Xung ${fm.pulseMs} ms</b></div>`
      + `<div><small>CHU TRÌNH 2 KÌ vs DIESEL</small><b id="lvCyc" class="mono">2K: ${t2.pBar} bar | Diesel: ${d4.pBar} bar</b></div></div>`;
  }
  return `<div id="svgSlot">${renderSystemDiagramSvg(S)}</div>${renderStationControlsHtml(S)}`;
}

export function updateLiveDom(S) {
  if (S.tab === 'diagram' && (S.station === 'two_diesel' || S.station === 'ign_start')) {
    const slot = document.getElementById('svgSlot');
    if (slot) slot.innerHTML = vnHtml(renderSystemDiagramSvg(S));
  }
  const pEl = document.getElementById('polyPress'), tEl = document.getElementById('polyTemp');
  if (pEl && tEl) {
    pEl.setAttribute('points', S.hist.map((h, i) => `${24 + i * 13.5},${132 - Math.min(100, h.p * 16)}`).join(' '));
    tEl.setAttribute('points', S.hist.map((h, i) => `${24 + i * 13.5},${132 - Math.min(105, (h.t - 30) * 1.1)}`).join(' '));
  }
  const o1 = document.getElementById('lvOilP');
  if (o1) {
    const lb = computeLubeMetrics(S), cl = computeCoolingMetrics(S), fm = computeFuelAndIgnMetrics(S);
    const t2 = computeTwoStrokeState(S.prog * 720), d4 = computeDiesel4State(S.prog * 720, S.dieselEps);
    o1.textContent = vn(`${lb.mainGalleryBar} bar (${lb.coolerShare > 0.5 ? 'Qua két 8' : 'Thẳng'})`);
    document.getElementById('lvCoolT').textContent = `${cl.effectiveTemp}°C · Két ${Math.round(cl.radShare * 100)}%`;
    document.getElementById('lvFuel').textContent = vn(`${fm.railBar} bar · Xung ${fm.pulseMs} ms`);
    document.getElementById('lvCyc').textContent = vn(`2K: ${t2.pBar} bar | Diesel: ${d4.pBar} bar`);
  }
}

export const predKeyOf = (S) => (phaKey(S) === 'valves' ? 'valves' : S.station !== 'ign_start' ? S.station : S.st6Mode === 'ignition' ? 'ign_6b' : S.st6Mode === 'exhaust_egr' ? 'ign_6c' : 'ign_start');

export function renderGuideHtml(S, STEPS) {
  const st = STEPS[S.step], pk = predKeyOf(S), pr = PREDICTIONS[pk], picked = S.diagPick[pk];
  const phs = phaList(S).map(([, lb], i) => `<button class="vl-phbtn" data-ph="${i}">${lb}</button>`).join('');
  const subBar = S.layout === '3d'
    ? `<div style="margin-top:6px">${renderStationControlsHtml(S, true)}</div>`
    : `<div class="vl-phases" style="margin-top:5px">${phs}</div>`;
  return `<div><div class="vl-do"><b>THAO TÁC NGAY</b><span>${getContextDoNow(S, st)}</span></div><h3 class="vl-gt">${st.title}</h3><p class="vl-gb">${st.body}</p>${subBar}</div>`
    + `<div class="vl-diag"><div class="vl-diag-q">${pr.q}</div><div class="vl-dopts">${pr.opts.map((o, i) => `<button class="vl-dopt ${picked === i ? (i === pr.ans ? 'ok' : 'bad') : ''}" data-dp="${i}">${o}</button>`).join('')}</div></div>`
    + `<div class="vl-ctrls">${renderStationSlidersHtml(S)}`
    + `<div class="vl-acts"><button class="vl-btn" id="prevBtn" ${S.step === 0 ? 'disabled' : ''}>← Trước</button><button class="vl-btn pri" id="runBtn">${S.auto ? '⏸ Dừng' : '▶ Chạy'}</button><button class="vl-btn" id="nextBtn" ${S.step === STEPS.length - 1 ? 'disabled' : ''}>Tiếp →</button></div></div>`;
}
