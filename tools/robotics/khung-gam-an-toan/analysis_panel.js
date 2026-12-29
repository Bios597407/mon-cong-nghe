// Bảng Điều khiển Split-Studio Chặng 6: Thanh trượt riêng đúng ngữ cảnh 100% cho mọi trạm & 4 mô-đun 6A–6D.
import {STATION_PHASES, PART_INFO, PREDICTIONS, CHS_QUIZ} from './chassis_db.js';
import {computeTireState, computeSuspState, computeSteerState, computeHydBrakeState, computeAirAbsState, computeElecSafetyState} from './kinematics_sim.js';
import {renderChassisSvg} from './diagrams_svg_b.js';
import {getContextDoNow} from './curriculum.js'; import {vn, vnHtml} from '../kit/vn.js';

const SHORT_TAB = ['Bánh & Lốp', 'Treo', 'Lái', 'Phanh dầu', 'Khí nén & ABS', 'Điện & An toàn'];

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
  return p ? `<div class="vl-insp-h"><span>${p.code}</span><button class="vl-insp-x" id="closeInsp" aria-label="Đóng">×</button></div><h4>${p.title}</h4><p>${p.desc}</p>` : '';
}

export function renderStationControlsHtml(S) {
  if (S.station === 'wheel_tire') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">`
      + `<button class="vl-mini ${S.wheelMode !== 'x_rotate' && S.rimType !== 'truck_steel' ? 'on' : ''}" data-wmode="car_alloy">🛞 Lốp 7 lớp · Vành con (H23.3a)</button>`
      + `<button class="vl-mini ${S.wheelMode !== 'x_rotate' && S.rimType === 'truck_steel' ? 'on' : ''}" data-wmode="truck_steel">🚛 Vành thép Xe tải (H23.3b)</button>`
      + `<button class="vl-mini ${S.wheelMode === 'x_rotate' ? 'on' : ''}" data-wmode="x_rotate">🔀 Đảo lốp chữ X 10.000 km (H23.8)</button></div>`;
  }
  if (S.station === 'suspension') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">`
      + [['indep', '🚗 Độc lập MacPherson'], ['dep_leaf', '🚛 Phụ thuộc Nhíp lá'], ['dep_air', '🚌 Phụ thuộc Khí nén'], ['damper_cut', '🔪 Cắt bổ Giảm chấn Ống kép']].map(([k, lb]) => `<button class="vl-mini ${S.suspMode === k ? 'on' : ''}" data-smode="${k}">${lb}</button>`).join('')
      + `<button class="vl-mini ${S.wornDamper ? 'bad' : ''}" data-a="toggle_damper">${S.wornDamper ? '🚨 Giảm chấn ĐANG XÌ DẦU' : '🧪 Thử Giảm chấn Hỏng'}</button></div>`;
  }
  if (S.station === 'steering') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">`
      + `<button class="vl-mini ${S.steerMode !== 'pitman_11' ? 'on' : ''}" data-stmode="rack_hps">⚙️ Trợ lực Thủy lực (KNTT H24.5)</button>`
      + `<button class="vl-mini ${S.steerMode === 'pitman_11' ? 'on' : ''}" data-stmode="pitman_11">📐 Đòn quay &amp; Hình thang 11 CT (CD H25.3)</button>`
      + `<button class="vl-mini ${S.hpsOff ? 'bad' : ''}" data-a="toggle_hps">${S.hpsOff ? '🚨 Hỏng Bơm Trợ lực (Lái nặng!)' : '🧪 Ngắt Bơm Trợ lực'}</button></div>`;
  }
  if (S.station === 'hyd_brake') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">`
      + `<button class="vl-mini ${S.hydMode !== 'drum_park' ? 'on' : ''}" data-hmode="disc_cut">💿 Phanh Đĩa + Xi lanh kép (H25.3)</button>`
      + `<button class="vl-mini ${S.hydMode === 'drum_park' ? 'on' : ''}" data-hmode="drum_park">⭕ Phanh Tang trống &amp; Phanh đỗ</button>`
      + (S.hydMode === 'drum_park' ? '' : `<button class="vl-mini ${S.leakCircuitA ? 'bad' : ''}" data-a="toggle_leak">${S.leakCircuitA ? '🚨 Rò Khoang A (Còn B)' : '🧪 Giả lập Rò dầu Khoang A'}</button>`)
      + (S.hydMode !== 'drum_park' ? '' : `<button class="vl-mini ${S.parkOn ? 'on' : ''}" data-a="toggle_park">${S.parkOn ? '🅿️ Phanh đỗ: ĐANG KÉO' : '🅿️ Kéo Phanh đỗ'}</button>`)
      + (S.hydMode === 'drum_park' ? '' : `<button class="vl-mini ${S.hillFade ? 'bad' : ''}" data-a="toggle_hill">${S.hillFade ? '🔥 Đổ đèo quá nhiệt (H25.7)' : '⛰️ Thử Đổ đèo rà phanh'}</button>`) + '</div>';
  }
  if (S.station === 'air_abs') {
    return `<div style="display:flex;gap:5px;flex-wrap:wrap">`
      + `<button class="vl-mini ${S.airMode !== 'abs_wet' ? 'on' : ''}" data-amode="pneumatic_12">💨 Phanh Khí nén S-Cam 12 CT (H25.4)</button>`
      + `<button class="vl-mini ${S.airMode === 'abs_wet' ? 'on' : ''}" data-amode="abs_wet">🌧️ Sa bàn Phanh: So sánh ABS</button>`
      + (S.airMode !== 'abs_wet' ? '' : `<button class="vl-mini ${S.absOn !== false ? 'on' : 'bad'}" data-a="toggle_abs">${S.absOn !== false ? '🛡️ ABS: ĐANG BẬT (15 Hz)' : '⛔ ABS: ĐANG TẮT (Bó cứng)'}</button>`)
      + (S.airMode === 'abs_wet' ? `<button class="vl-mini ${S.wetRoad !== false ? 'bad' : 'on'}" data-a="toggle_wet">${S.wetRoad !== false ? '🌧️ Đường Mưa ướt' : '☀️ Đường Nhựa khô'}</button>` : '') + `</div>`;
  }
  const es = computeElecSafetyState(S);
  const bar = `<div class="vl-modebar">`
    + [['bendix_supply', '⚡ 6A · Điện & Đề'], ['ext_lights', '💡 6B · Đèn & Tablo'], ['cockpit_srs', '🛡️ 6C · Đai & SRS'], ['safety_50m', '🛣️ 6D · 50m & Đèo']].map(([k, lb]) => `<button class="${es.mode === k ? 'on' : ''}" data-emode="${k}">${lb}</button>`).join('') + `</div>`;
  if (es.mode === 'bendix_supply') {
    return bar + `<div style="display:flex;gap:5px;flex-wrap:wrap">`
      + [['AUTO_CRANK', '▶ Đề nổ tự trả (OFF→START→ON)'], ['OFF', '🔒 Khóa OFF'], ['START', '🔑 Giữ START (Soi Bendix)'], ['ON', '⚡ ON Máy nổ & Nạp']].map(([k, lb]) => `<button class="vl-mini ${S.ignState === k ? 'on' : ''}" data-ign="${k}">${lb}</button>`).join('') + `</div>`;
  }
  if (es.mode === 'ext_lights') {
    const cam = S.lightCam || 'ext_lights';
    return bar + `<div style="display:flex;gap:4px;flex-wrap:wrap">`
      + [['off', '🌑 Tắt'], ['low', '🔉 Cốt (50 m)'], ['high', '🔆 Pha (100 m)']].map(([k, lb]) => `<button class="vl-mini ${es.beam === k ? 'on' : ''}" data-beam="${k}">${lb}</button>`).join('')
      + `<button class="vl-mini ${es.fogOn ? 'on' : ''}" data-a="toggle_fog">🌫️ Sương mù</button>`
      + `<button class="vl-mini ${es.hazardOn ? 'on' : ''}" data-a="toggle_hazard">⚠️ Hazard</button>`
      + `<button class="vl-mini ${es.brakeLightOn ? 'bad' : ''}" data-a="toggle_bklamp">🛑 Đèn phanh</button>`
      + [['ext_lights', '🎥 Toàn xe'], ['ext_lights_front', '🎥 Đầu (1–3)'], ['ext_lights_rear', '🎥 Đuôi (4–6)']].map(([k, lb]) => `<button class="vl-mini ${cam === k ? 'on' : ''}" data-lcam="${k}">${lb}</button>`).join('') + `</div>`;
  }
  if (es.mode === 'cockpit_srs') {
    return bar + `<div style="display:flex;gap:5px;flex-wrap:wrap">`
      + `<button class="vl-mini ${es.seatbeltOn ? 'on' : 'bad'}" data-a="toggle_belt">${es.seatbeltOn ? '✅ Đai 3 điểm: ĐÃ THẮT' : '🚨 Đai 3 điểm: ĐANG BỎ ĐAI'}</button>`
      + `<button class="vl-mini ${es.crashTest ? 'bad' : 'on'}" data-a="toggle_crash">${es.crashTest ? '💥 Đang thử Va chạm SRS' : '🛡️ Bấm thử Va chạm & Túi khí'}</button>`
      + `<button class="vl-mini" data-a="replay_srs">🔄 Phát chậm 0→120 ms</button></div>`;
  }
  return bar + `<div style="display:flex;gap:5px;flex-wrap:wrap">`
    + `<button class="vl-mini ${es.roadScene !== 'downhill_gear' ? 'on' : ''}" data-rscene="headon_50m">🚗🚚 Đối đầu 50 m (H25.1)</button>`
    + `<button class="vl-mini ${es.roadScene === 'downhill_gear' ? 'on' : ''}" data-rscene="downhill_gear">⛰️ Đổ đèo Dốc dài (H25.7)</button>`
    + (es.roadScene === 'downhill_gear'
      ? `<button class="vl-mini ${es.lowGearOn ? 'on' : 'bad'}" data-a="toggle_lowgear">${es.lowGearOn ? `⚙️ Số thấp Phanh động cơ (${es.downhillBrakeC}°C)` : `🔥 Rà phanh Số cao (${es.downhillBrakeC}°C!)`}</button>`
      : `<button class="vl-mini ${es.wet ? 'bad' : 'on'}" data-a="toggle_wet">${es.wet ? '🌧️ Đường Mưa trơn (μ=0,42)' : '☀️ Đường Nhựa khô (μ=0,75)'}</button>`) + `</div>`;
}

export function renderStationSlidersHtml(S) {
  const row = (label, id, min, max, step, val, txt, bad = false) => `<div class="vl-slrow"><span>${label}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><b class="mono" style="${bad ? 'color:#dc2626' : ''}">${txt}</b></div>`;
  if (S.station === 'wheel_tire') {
    const tMm = +(S.treadMm ?? 7.2);
    return row('Áp suất lốp', 'slTire', 1.4, 3.0, 0.05, S.tireBar, vn(`${computeTireState(S).barThuc} bar`), S.tireBar < 1.85) + row('Độ sâu gai (TWI)', 'slTread', 1.0, 8.0, 0.2, tMm, `${tMm.toFixed(1).replace('.', ',')} mm`, tMm <= 1.65);
  }
  if (S.station === 'suspension') {
    const pPct = Math.round(((S.prog ?? 0.25) % 1) * 100);
    return row('Chiều cao gờ / Hành trình', 'slBump', 10, 55, 1, S.bumpMm, `${S.bumpMm} mm`)
      + row('Vị trí chu kì (Kéo tay)', 'slProg', 0, 100, 1, pPct, `${pPct}%`);
  }
  if (S.station === 'steering') return row('Góc đánh lái', 'slSteer', -35, 35, 1, S.steerDeg, S.steerDeg === 0 ? 'Thẳng' : `${S.steerDeg < 0 ? 'Trái' : 'Phải'} ${Math.abs(S.steerDeg)}°`);
  if (S.station === 'hyd_brake') return row('Đạp bàn đạp phanh', 'slBrake', 0, 100, 1, S.brakePct, `${S.brakePct}%`, S.leakCircuitA);
  if (S.station === 'air_abs') {
    if (S.airMode === 'abs_wet') {
      const pPct = Math.round(((S.prog ?? 0.5) % 1) * 100);
      return row('Tốc độ thử phanh', 'slSpeed', 40, 100, 5, S.speedKmh, `${S.speedKmh} km/h`) + row('Tiến trình sa bàn', 'slProg', 0, 100, 1, pPct, `${pPct}%`);
    }
    const bar = +(S.airTankBar ?? 8.4);
    return row('Bàn đạp phanh khí', 'slBrake', 0, 100, 1, S.brakePct, `${S.brakePct}%`) + row('Áp suất bình khí', 'slAirBar', 5.0, 10.0, 0.2, bar, `${bar.toFixed(1).replace('.', ',')} bar`);
  }
  const es = computeElecSafetyState(S);
  if (es.mode === 'bendix_supply') {
    return row('Tua máy (Khi nổ ON)', 'slEngRpm', 800, 3600, 100, es.engRpm, `${es.engRpm} v/p`)
      + row('Điện áp Ắc quy nghỉ', 'slBattNom', 9.6, 12.8, 0.2, es.battNom, `${es.battNom.toFixed(1).replace('.', ',')} V`, es.weakBatt);
  }
  if (es.mode === 'ext_lights') return row('Độ tối đường (Ngày→Đêm)', 'slNight', 0, 100, 5, es.nightPct, `${es.nightPct}%`);
  if (es.mode === 'cockpit_srs') {
    return row('Tốc độ va chạm thử', 'slImpact', 20, 70, 2, es.impactKmh, `${es.impactKmh} km/h`, es.impactKmh >= 50)
      + row('Tua chậm va chạm', 'slCrashMs', 0, 120, 2, es.crashMs, `${es.crashMs} ms`);
  }
  if (es.roadScene === 'downhill_gear') {
    const pPct = Math.round(((S.prog ?? 0.35) % 1) * 100);
    return row('Độ dốc đèo (H25.7)', 'slSlope', 6, 14, 1, es.slopeDeg, `${es.slopeDeg}°`, !es.lowGearOn) + row('Tiến trình đổ đèo', 'slProg', 0, 100, 1, pPct, `${pPct}%`);
  }
  return row('Tốc độ xe (H25.1)', 'slSpeed', 30, 110, 5, es.speedKmh, `${es.speedKmh} km/h`, es.speedKmh >= 80)
    + row('Thời gian phản xạ', 'slReact', 0.5, 1.5, 0.1, es.reactSec, vn(`${es.reactSec.toFixed(1)} s`));
}

export const renderChsPanelHtml = (S) => vnHtml(panelHtml(S));
function panelHtml(S) {
  const ts = computeTireState(S), sp = computeSuspState(S), st = computeSteerState(S);
  const hb = computeHydBrakeState(S), ab = computeAirAbsState(S), es = computeElecSafetyState(S);
  if (S.tab === 'quiz_a4') {
    const q = CHS_QUIZ[S.qIdx];
    return `<div style="display:flex;justify-content:space-between;align-items:center"><b>Chẩn đoán Kỹ sư Khung gầm &amp; An toàn (${S.qIdx + 1}/${CHS_QUIZ.length})</b>`
      + `<div style="display:flex;gap:5px"><button class="vl-mini" data-a="q_prev">← Trước</button><button class="vl-mini" data-a="q_next">Câu tiếp →</button></div></div>`
      + `<p style="margin:4px 0;font-size:13px;font-weight:600;color:#0f172a">${q.q}</p>`
      + `<div class="vl-dopts">${q.opts.map((o, i) => `<button class="vl-dopt ${S.qPick === i ? (i === q.ans ? 'ok' : 'bad') : ''}" data-qp="${i}">${o}</button>`).join('')}</div>`
      + (S.qPick !== null ? `<div style="padding:8px 10px;border-radius:10px;background:#eff6ff;border:1px solid #93c5fd;font-size:12.2px;color:#1e3a8a"><b>Giải thích chuẩn 5 PDF SGK:</b> ${q.exp}</div>` : '')
      + `<div style="margin-top:auto;padding-top:8px;border-top:1px dashed #cbd5e1;display:flex;justify-content:space-between;align-items:center"><span style="font-size:12px;color:#475569">Xuất phiếu báo cáo thí nghiệm in A4 cho lớp học:</span><button class="vl-btn pri" data-a="print_a4">🖨️ Xuất Phiếu A4</button></div>`;
  }
  if (S.tab === 'telemetry') {
    const chartTitle = S.station === 'hyd_brake' ? 'Băng ghi Áp suất Khoang A (cam) &amp; Khoang B cứu phanh (xanh) [0–95 bar]'
      : S.station === 'air_abs' ? (S.airMode === 'abs_wet' ? 'Băng ghi Xung áp suất phanh/ABS 15 Hz (cam) &amp; Vận tốc xe giảm tốc (xanh)' : 'Băng ghi Áp suất Bình chứa (xanh) &amp; Bầu phanh S-Cam (cam)')
      : S.station === 'steering' ? 'Băng ghi Góc đánh lái Bánh trong δ_in (cam) &amp; Bánh ngoài δ_out (xanh)'
      : S.station === 'elec_safety' ? 'Băng ghi Điện áp Mạng điện (cam) &amp; Quãng dừng / Độ phồng SRS (xanh)'
      : 'Băng ghi Dao động Cầu xe (cam) &amp; Đáp ứng Thân xe (xanh) thời gian thực';
    const ptsW = S.hist.map((h, i) => `${24 + i * 14},${92 - Math.max(-36, Math.min(36, h.w))}`).join(' ');
    const ptsB = S.hist.map((h, i) => `${24 + i * 14},${92 - Math.max(-36, Math.min(36, h.b))}`).join(' ');
    return `<svg class="vl-svg" viewBox="0 0 600 152" aria-label="Băng ghi thông số kỹ thuật thời gian thực theo từng trạm">
      <text x="16" y="18" font-size="12" font-weight="700" fill="#0f172a">${chartTitle}</text>
      <line x1="24" y1="92" x2="584" y2="92" stroke="#cbd5e1" stroke-dasharray="4 3"/>
      <polyline id="polyWheel" fill="none" stroke="#ea580c" stroke-width="2.6" points="${ptsW}"/>
      <polyline id="polyBody" fill="none" stroke="#16a34a" stroke-width="2.6" points="${ptsB}"/>
    </svg>${renderStationControlsHtml(S)}`
      + `<div class="vl-metrics"><div class="hi"><small>LỐP &amp; TREO (${ts.barThuc} BAR · GAI ${ts.treadMm} mm)</small><b id="lvTireSusp" class="mono">Nhiên liệu +${ts.fuelExtraPct}% · Nghiêng ${sp.axleTiltDeg}°</b></div>`
      + `<div><small>LÁI ACKERMANN</small><b id="lvSteer" class="mono">trong ${st.degIn}° · ngoài ${st.degOut}° (${st.handForceN} N)</b></div>`
      + `<div><small>PHANH THỦY LỰC &amp; KHÍ NÉN</small><b id="lvBrake" class="mono">A/B=${hb.pABar}/${hb.pBBar}b · ABS=${ab.stopDistAbs}m</b></div>`
      + `<div><small>ĐIỆN &amp; AN TOÀN 50 M</small><b id="lvSafe" class="mono">${es.battV}V (${es.ign}) · Dừng ${es.totalStopM} m</b></div></div>`;
  }
  return `<div id="svgSlot">${renderChassisSvg(S)}</div>${renderStationControlsHtml(S)}`;
}

export function updateLiveDom(S) {
  const esNow = S.station === 'elec_safety' ? computeElecSafetyState(S) : null;
  if (S.tab === 'diagram' && (S.station === 'suspension' || S.station === 'hyd_brake' || S.station === 'air_abs'
    || (esNow && (esNow.autoCrank || esNow.mode === 'safety_50m' || (esNow.mode === 'cockpit_srs' && esNow.crashTest))))) {
    const slot = document.getElementById('svgSlot');
    if (slot) slot.innerHTML = vnHtml(renderChassisSvg(S));
  }
  const slP = document.getElementById('slProg'), slB = document.getElementById('slBrake'), slM = document.getElementById('slCrashMs');
  if (slP && document.activeElement !== slP) { const pPct = Math.round(((S.prog ?? 0.25) % 1) * 100); slP.value = String(pPct); if (slP.nextElementSibling) slP.nextElementSibling.textContent = `${pPct}%`; }
  if (slB && document.activeElement !== slB) { slB.value = String(S.brakePct); if (slB.nextElementSibling) slB.nextElementSibling.textContent = `${S.brakePct}%`; }
  if (slM && document.activeElement !== slM && esNow) { slM.value = String(esNow.crashMs); if (slM.nextElementSibling) slM.nextElementSibling.textContent = `${esNow.crashMs} ms`; }
  const pW = document.getElementById('polyWheel'), pB = document.getElementById('polyBody');
  if (pW && pB) {
    pW.setAttribute('points', S.hist.map((h, i) => `${24 + i * 14},${92 - Math.max(-36, Math.min(36, h.w))}`).join(' '));
    pB.setAttribute('points', S.hist.map((h, i) => `${24 + i * 14},${92 - Math.max(-36, Math.min(36, h.b))}`).join(' '));
  }
  const el = document.getElementById('lvTireSusp');
  if (el) {
    const ts = computeTireState(S), sp = computeSuspState(S), st = computeSteerState(S), hb = computeHydBrakeState(S), ab = computeAirAbsState(S), es = esNow || computeElecSafetyState(S);
    el.textContent = vn(`Nhiên liệu +${ts.fuelExtraPct}% · Nghiêng ${sp.axleTiltDeg}°`);
    document.getElementById('lvSteer').textContent = vn(`trong ${st.degIn}° · ngoài ${st.degOut}° (${st.handForceN} N)`);
    document.getElementById('lvBrake').textContent = vn(`A/B=${hb.pABar}/${hb.pBBar}b · ABS=${ab.stopDistAbs}m`);
    document.getElementById('lvSafe').textContent = vn(`${es.battV}V (${es.ign}) · Dừng ${es.totalStopM} m`);
  }
}

export const renderGuideHtml = (S, STEPS) => vnHtml(guideHtml(S, STEPS));
function guideHtml(S, STEPS) {
  const st = STEPS[S.step], pr = PREDICTIONS[S.station], picked = S.diagPick[S.station];
  const phs = (STATION_PHASES[S.station] || []).map(([lb, patch], idx) => {
    const act = Object.entries(patch).every(([k, v]) => S[k] === v);
    return `<button class="vl-phbtn ${act ? 'on' : ''}" data-phidx="${idx}">${lb}</button>`;
  }).join('');
  const bottomRow = S.layout === '3d' ? `<div style="margin-top:5px;display:flex;flex-direction:column;gap:4px">${renderStationControlsHtml(S)}</div>` : `<div class="vl-phases" style="margin-top:5px">${phs}</div>`;
  return `<div><div class="vl-do"><b>THAO TÁC NGAY</b><span>${getContextDoNow(S, st)}</span></div><h3 class="vl-gt">${st.title}</h3><p class="vl-gb">${st.body}</p>${bottomRow}</div>`
    + `<div class="vl-diag"><div class="vl-diag-q">${pr.q}</div><div class="vl-dopts">${pr.opts.map((o, i) => `<button class="vl-dopt ${picked === i ? (i === pr.ans ? 'ok' : 'bad') : ''}" data-dp="${i}">${o}</button>`).join('')}</div></div>`
    + `<div class="vl-ctrls">${renderStationSlidersHtml(S)}`
    + `<div class="vl-acts"><button class="vl-btn" id="prevBtn" ${S.step === 0 ? 'disabled' : ''}>← Trước</button><button class="vl-btn pri" id="runBtn">${S.auto ? '⏸ Dừng' : '▶ Chạy'}</button><button class="vl-btn" id="nextBtn" ${S.step === STEPS.length - 1 ? 'disabled' : ''}>Tiếp →</button></div></div>`;
}
