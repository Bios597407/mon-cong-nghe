// Bảng Điều khiển Split-Studio Chặng 5: Thanh trượt ngữ cảnh 6 Trạm, .vl-modebar 3A/3B & 6A/6B, #svgSlot Zero-DOM-Thrashing & 8 câu Kỹ sư.
import {STATION_PHASES, LAYOUT_MODES, GEAR_SPECS, PART_INFO, PREDICTIONS, DRV_QUIZ} from './drivetrain_db.js';
import {computeClutchState, computeGearboxState, computeCardanState, computeDiffState, computeVehicleMetrics} from './kinematics_sim.js';
import {renderDrivetrainSvg} from './diagrams_svg.js';
import {getContextDoNow} from './curriculum.js';

const SHORT_TAB = ['Bố trí Ô tô', 'Ly hợp', 'Hộp số', 'Các-đăng', 'Vi sai', 'Thử tải & BD'];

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
  const p = key && PART_INFO[key];
  if (!p) return '';
  return `<div class="vl-insp-h"><span>${p.code}</span><button class="vl-insp-x" id="closeInsp" aria-label="Đóng">×</button></div><h4>${p.title}</h4><p>${p.desc}</p>`;
}

export function renderStationControlsHtml(S, compact = false) {
  if (S.station === 'overview') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">${LAYOUT_MODES.map((m) => `<button class="vl-mini ${S.layoutMode === m.id ? 'on' : ''}" data-layoutm="${m.id}">${compact ? m.name.split('·')[0].trim() : m.name}</button>`).join('')}`
      + (S.layoutMode === 'awd' ? `<button class="vl-mini ${S.lowRange ? 'on' : ''}" data-a="toggle_low">⚙️ Hộp số phụ: ${S.lowRange ? '4L (×1,95)' : '4H'}</button>` : '') + `</div>`;
  }
  if (S.station === 'clutch') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">`
      + `<button class="vl-mini ${S.clutchPct <= 12 ? 'on' : ''}" data-clpct="0">🟢 Đóng chặt (0%)</button>`
      + `<button class="vl-mini ${S.clutchPct > 12 && S.clutchPct < 78 ? 'on' : ''}" data-clpct="48">🟡 Rà bán côn (48%)</button>`
      + `<button class="vl-mini ${S.clutchPct >= 78 ? 'on' : ''}" data-clpct="100">🔴 Cắt hoàn toàn (100%)</button>`
      + `<button class="vl-mini ${S.wornDisc ? 'bad' : ''}" data-a="toggle_worn">${S.wornDisc ? '🚨 Đĩa ma sát ĐANG MÒN' : '🧪 Mòn đĩa ma sát'}</button></div>`;
  }
  if (S.station === 'gearbox') {
    const mbar = `<div class="vl-modebar" role="tablist"><button class="${S.gbMode !== '2shaft' ? 'on' : ''}" data-gbmode="3shaft">⚙️ 3A · 3 trục (H22.4)</button><button class="${S.gbMode === '2shaft' ? 'on' : ''}" data-gbmode="2shaft">🔀 3B · 2 trục FF (H22.5)</button></div>`;
    return `${mbar}<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">`
      + Object.keys(GEAR_SPECS).map((k) => `<button class="vl-mini ${S.gear === k ? (k === 'R' ? 'bad' : 'on') : ''}" data-gear="${k}">${k === 'N' ? 'N (Mo)' : k === '4' ? 'Số 4 (Thẳng)' : k === 'R' ? 'Số R (Lùi)' : `Số ${k}`}</button>`).join('') + `</div>`;
  }
  if (S.station === 'cardan') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">`
      + `<button class="vl-mini ${!S.bumpOn ? 'on' : ''}" data-bump="0">🛣️ Đường phẳng (Tĩnh)</button>`
      + `<button class="vl-mini ${S.bumpOn ? 'on' : ''}" data-bump="1">⛰️ Qua mô gập ghềnh (Nhún AB)</button>`
      + `<button class="vl-mini ${S.badPhase ? 'bad' : 'on'}" data-a="toggle_phase">${S.badPhase ? '🚨 Lệch pha 90° (KHÁC TỐC)' : '🛡️ 2 Khớp đúng pha (ĐỒNG TỐC)'}</button></div>`;
  }
  if (S.station === 'differential') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">`
      + [['straight', '⬆️ Đi thẳng'], ['left', '↖️ Rẽ Trái'], ['right', '↗️ Rẽ Phải'], ['slip', '❄️ Sa lầy 1 bánh']].map(([k, l]) => `<button class="vl-mini ${S.diffMode === k ? (k === 'slip' && !S.diffLock ? 'bad' : 'on') : ''}" data-dmode="${k}">${l}</button>`).join('')
      + `<button class="vl-mini ${S.diffLock ? 'on' : ''}" data-a="toggle_lock">${S.diffLock ? '🔒 Khóa Vi sai: BẬT' : '🔓 Khóa Vi sai: Tắt'}</button>`
      + (compact ? `<button class="vl-mini on" data-a="open_diff_vid">🎬 Video 12s</button>` : '') + `</div>`;
  }
  const isAt = S.opsMode === 'auto';
  const mbar = `<div class="vl-modebar" role="tablist"><button class="${!isAt ? 'on' : ''}" data-opsmode="manual">🕹️ 6A · Số sàn (H22.7a)</button><button class="${isAt ? 'on' : ''}" data-opsmode="auto">⚡ 6B · Tự động (H22.7b)</button></div>`;
  if (isAt) {
    return `${mbar}<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">`
      + `<button class="vl-mini ${S.brakeHold ? 'on' : ''}" data-a="toggle_brake">${S.brakeHold ? '🦶 Đang đạp Phanh' : '🦶 Đạp giữ Phanh'}</button>`
      + ['P', 'R', 'N', 'D'].map((k) => `<button class="vl-mini ${S.atGear === k ? (k === 'R' ? 'bad' : 'on') : ''}" data-atgear="${k}">${k}</button>`).join('')
      + `<button class="vl-mini" data-a="hill_test">⛰️ Thử dốc 18%</button></div>`;
  }
  return `${mbar}<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">`
    + `<button class="vl-mini ${S.gear === 'N' ? 'on' : ''}" data-a="safe_start">🔑 Đưa về N (Đề máy)</button>`
    + `<button class="vl-mini" data-a="hill_test">⛰️ Thử dốc 18% (Số 4⇄1)</button>`
    + `<button class="vl-mini" data-a="reset_all">🔧 Bảo dưỡng định kì</button></div>`;
}

const slRow = (lbl, id, min, max, val, txt, step = 1) =>
  `<div class="vl-slrow"><span>${lbl}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><b class="mono">${txt}</b></div>`;

export function renderStationSlidersHtml(S) {
  if (S.station === 'overview') return slRow('Vòng tua ĐC', 'slRpm', 800, 4400, S.rpm, `${S.rpm} v/p`, 100) + slRow('Phụ tải xe', 'slLoad', 20, 100, S.loadPct, `${S.loadPct}%`);
  if (S.station === 'clutch') return slRow('Bàn đạp côn', 'slClutch', 0, 100, S.clutchPct, `${S.clutchPct}%`) + slRow('Tua bánh đà', 'slRpm', 800, 4000, S.rpm, `${S.rpm} v/p`, 100);
  if (S.station === 'gearbox') return slRow('Tua trục (I)', 'slRpm', 800, 4400, S.rpm, `${S.rpm} v/p`, 100) + slRow('Bàn đạp côn', 'slClutch', 0, 100, S.clutchPct, `${S.clutchPct}%`);
  if (S.station === 'cardan') return slRow('Góc lệch β', 'slAngle', 0, 30, S.cardanDeg, `${S.cardanDeg}°`) + slRow('Tua trục vào', 'slRpm', 800, 4000, S.rpm, `${S.rpm} v/p`, 100);
  if (S.station === 'differential') return slRow('Tua trục vào', 'slRpm', 800, 4400, S.rpm, `${S.rpm} v/p`, 100) + slRow('Tải cầu sau', 'slLoad', 20, 100, S.loadPct, `${S.loadPct}%`);
  return slRow('Độ dốc đường', 'slGrade', 0, 28, S.gradePct, `${S.gradePct}%`)
    + (S.opsMode === 'auto' ? slRow('Chân ga ĐC', 'slRpm', 800, 4400, S.rpm, `${S.rpm} v/p`, 100) : slRow('Bàn đạp côn', 'slClutch', 0, 100, S.clutchPct, `${S.clutchPct}%`));
}

export function renderDrvPanelHtml(S) {
  const cl = computeClutchState(S), gb = computeGearboxState(S), cd = computeCardanState(S), df = computeDiffState(S), vm = computeVehicleMetrics(S);
  if (S.tab === 'quiz_a4') {
    const q = DRV_QUIZ[S.qIdx];
    return `<div style="display:flex;justify-content:space-between;align-items:center"><b>Chẩn đoán Kỹ sư Truyền lực (${S.qIdx + 1}/${DRV_QUIZ.length})</b>`
      + `<div style="display:flex;gap:5px"><button class="vl-mini" data-a="q_prev">← Trước</button><button class="vl-mini" data-a="q_next">Câu tiếp →</button></div></div>`
      + `<p style="margin:4px 0;font-size:13px;font-weight:600;color:#0f172a">${q.q}</p>`
      + `<div class="vl-dopts">${q.opts.map((o, i) => `<button class="vl-dopt ${S.qPick === i ? (i === q.ans ? 'ok' : 'bad') : ''}" data-qp="${i}">${o}</button>`).join('')}</div>`
      + (S.qPick !== null ? `<div style="padding:8px 10px;border-radius:10px;background:#eff6ff;border:1px solid #93c5fd;font-size:12.2px;color:#1e3a8a"><b>Giải thích chuẩn 5 SGK:</b> ${q.exp}</div>` : '')
      + `<div style="margin-top:auto;padding-top:8px;border-top:1px dashed #cbd5e1;display:flex;justify-content:space-between;align-items:center"><span style="font-size:12px;color:#475569">Xuất phiếu báo cáo thí nghiệm in A4 cho lớp học:</span><button class="vl-btn pri" data-a="print_a4">🖨️ Xuất Phiếu A4</button></div>`;
  }
  if (S.tab === 'telemetry') {
    const ptsL = S.hist.map((h, i) => `${24 + i * 14},${132 - Math.min(100, Math.abs(h.l) * 0.25)}`).join(' ');
    const ptsR = S.hist.map((h, i) => `${24 + i * 14},${132 - Math.min(100, Math.abs(h.r) * 0.25)}`).join(' ');
    return `<svg class="vl-svg" viewBox="0 0 600 152" aria-label="Đồ thị băng ghi tốc độ bán trục Trái và Phải">
      <text x="16" y="18" font-size="12" font-weight="700" fill="#0f172a">Băng ghi Vòng tua Bánh Trái (xanh lá) &amp; Bánh Phải (cam) theo thời gian thực</text>
      <line x1="24" y1="132" x2="584" y2="132" stroke="#cbd5e1"/><line x1="24" y1="44" x2="584" y2="44" stroke="#e2e8f0" stroke-dasharray="4 3"/>
      <polyline id="polyLeft" fill="none" stroke="#16a34a" stroke-width="2.6" points="${ptsL}"/>
      <polyline id="polyRight" fill="none" stroke="#ea580c" stroke-width="2.6" points="${ptsR}"/>
    </svg>${renderStationControlsHtml(S)}`
      + `<div class="vl-metrics"><div class="hi"><small>LY HỢP (${cl.pct}%)</small><b id="lvClutch" class="mono">${Math.round(cl.engageK * 100)}% · ${cl.discTempC}°C</b></div>`
      + `<div><small>HỘP SỐ &amp; CÁC-ĐĂNG</small><b id="lvGear" class="mono">${gb.gear} (i=${gb.ratio}) · β=${cd.betaDeg}°</b></div>`
      + `<div><small>VI SAI (nL + nR = 2·n_vỏ)</small><b id="lvDiff" class="mono">L=${Math.round(df.leftRpm)} | R=${Math.round(df.rightRpm)} v/p</b></div>`
      + `<div><small>TOÀN TUYẾN &amp; CÔNG SUẤT</small><b id="lvVeh" class="mono">${vm.wheelTorqueNm} N·m · ${vm.speedKmh} km/h</b></div></div>`;
  }
  const diffVid = S.station === 'differential'
    ? `<div style="margin-top:4px;padding:7px 9px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1">`
      + `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;gap:6px"><b style="font-size:12px;color:#0f172a">🎬 Video 3D Thuyết minh Vi sai (12s · 60 / 40 / 80 v/p)</b><button class="vl-mini on" data-a="open_diff_vid">⛶ Chiếu lớn</button></div>`
      + `<video controls playsinline preload="auto" src="./bo-vi-sai-3d-12s.mp4#t=0.5" style="width:100%;max-height:132px;aspect-ratio:16/9;border-radius:8px;background:#0f172a;display:block;object-fit:contain"></video></div>`
    : '';
  return `<div id="svgSlot">${renderDrivetrainSvg(S)}</div>${renderStationControlsHtml(S)}${diffVid}`;
}

export function updateLiveDom(S) {
  if (S.tab === 'diagram' && S.station === 'cardan' && S.bumpOn) {
    const slot = document.getElementById('svgSlot');
    if (slot) slot.innerHTML = renderDrivetrainSvg(S);
  }
  const pL = document.getElementById('polyLeft'), pR = document.getElementById('polyRight');
  if (pL && pR) {
    pL.setAttribute('points', S.hist.map((h, i) => `${24 + i * 14},${132 - Math.min(100, Math.abs(h.l) * 0.25)}`).join(' '));
    pR.setAttribute('points', S.hist.map((h, i) => `${24 + i * 14},${132 - Math.min(100, Math.abs(h.r) * 0.25)}`).join(' '));
  }
  const cEl = document.getElementById('lvClutch');
  if (cEl) {
    const cl = computeClutchState(S), gb = computeGearboxState(S), cd = computeCardanState(S), df = computeDiffState(S), vm = computeVehicleMetrics(S);
    cEl.textContent = `${Math.round(cl.engageK * 100)}% · ${cl.discTempC}°C`;
    document.getElementById('lvGear').textContent = `${gb.gear} (i=${gb.ratio}) · β=${cd.betaDeg}°`;
    document.getElementById('lvDiff').textContent = `L=${Math.round(df.leftRpm)} | R=${Math.round(df.rightRpm)} v/p`;
    document.getElementById('lvVeh').textContent = `${vm.wheelTorqueNm} N·m · ${vm.speedKmh} km/h`;
  }
}

export function renderGuideHtml(S, STEPS) {
  const st = STEPS[S.step], pr = PREDICTIONS[S.station], picked = S.diagPick[S.station];
  const phs = (STATION_PHASES[S.station] || []).map(([lb, patch], idx) => {
    const act = Object.entries(patch).every(([k, v]) => S[k] === v);
    return `<button class="vl-phbtn ${act ? 'on' : ''}" data-phidx="${idx}">${lb}</button>`;
  }).join('');
  const vidBtn = S.station === 'differential' ? `<button class="vl-phbtn on" data-a="open_diff_vid" style="background:#0f172a;color:#fff;border-color:#0f172a">🎬 Video Vi sai 12s</button>` : '';
  const subBar = S.layout === '3d'
    ? `<div style="margin-top:6px">${renderStationControlsHtml(S, true)}</div>`
    : `<div class="vl-phases" style="margin-top:5px">${phs}${vidBtn}</div>`;
  return `<div><div class="vl-do"><b>THAO TÁC NGAY</b><span>${getContextDoNow(S, st)}</span></div><h3 class="vl-gt">${st.title}</h3><p class="vl-gb">${st.body}</p>${subBar}</div>`
    + `<div class="vl-diag"><div class="vl-diag-q">${pr.q}</div><div class="vl-dopts">${pr.opts.map((o, i) => `<button class="vl-dopt ${picked === i ? (i === pr.ans ? 'ok' : 'bad') : ''}" data-dp="${i}">${o}</button>`).join('')}</div></div>`
    + `<div class="vl-ctrls">${renderStationSlidersHtml(S)}`
    + `<div class="vl-acts"><button class="vl-btn" id="prevBtn" ${S.step === 0 ? 'disabled' : ''}>← Trước</button><button class="vl-btn pri" id="runBtn">${S.auto ? '⏸ Dừng' : '▶ Chạy'}</button><button class="vl-btn" id="nextBtn" ${S.step === STEPS.length - 1 ? 'disabled' : ''}>Tiếp →</button></div></div>`;
}
