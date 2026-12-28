// Bảng Điều hành SCADA 4 Tab, Cập nhật sống Zero-DOM-Thrashing, Cam Designer trực tiếp & Sự cố Ngẫu nhiên.
import {mocPha, CAM_PROFILES, PRODUCTS, PART_INFO, PREDICTIONS, evalCamLift, computeFactoryMetrics, AUTO_QUIZ, flowStage, phaThu} from './automation_db.js';
import {renderDiagramTab} from './diagrams_svg.js';

const vn = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n).replace('.', ',') : '—');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

function calcScopePoints(hist, m) {
  const arr = hist && hist.length > 2 ? hist : Array.from({length: 36}, (_, i) => ({v: m.vibMmS + Math.sin(i * 0.5) * 0.18, t: m.tempC + Math.cos(i * 0.3) * 1.2}));
  const N = arr.length, vPts = [], tPts = [];
  arr.forEach((pt, i) => {
    const x = 44 + (i / Math.max(1, N - 1)) * 556;
    vPts.push(`${x.toFixed(1)},${Math.max(24, Math.min(126, 126 - pt.v * (60 / 5.5))).toFixed(1)}`);
    tPts.push(`${x.toFixed(1)},${Math.max(24, Math.min(126, 126 - (pt.t - 25) * (60 / 47))).toFixed(1)}`);
  });
  return {vStr: vPts.join(' '), tStr: tPts.join(' ')};
}

function renderLiveOscilloscope(S, m) {
  const {vStr, tStr} = calcScopePoints(S.hist, m);
  return `<svg class="vl-scope" viewBox="0 0 620 148" aria-label="Màn hình sóng cảm biến IIoT thời gian thực">
    <rect width="620" height="148" rx="10" fill="#0f172a"/>
    <line x1="44" y1="66" x2="600" y2="66" stroke="#ef4444" stroke-width="1.2" stroke-dasharray="5 4"/>
    <text x="48" y="142" font-size="11.5" font-weight="700" fill="#fca5a5">- - NGƯỠNG AI BẢO TRÌ DỰ BÁO (Rung &gt; 5,5 mm/s · Nhiệt &gt; 72°C)</text>
    <line x1="44" y1="90" x2="600" y2="90" stroke="#1e293b" stroke-width="1"/><line x1="44" y1="126" x2="600" y2="126" stroke="#334155" stroke-width="1.2"/>
    <polyline id="scadaTmpLine" points="${tStr}" fill="none" stroke="#f59e0b" stroke-width="2"/>
    <polyline id="scadaVibLine" points="${vStr}" fill="none" stroke="#22d3ee" stroke-width="2.4"/>
    <text id="scadaVibTxt" x="20" y="20" font-size="11.5" font-weight="700" fill="#22d3ee">● Độ rung IIoT: ${vn(m.vibMmS, 2)} mm/s</text>
    <text id="scadaTmpTxt" x="242" y="20" font-size="11.5" font-weight="700" fill="#fbbf24">● Nhiệt trục chính: ${m.tempC} °C</text>
    <text id="scadaRiskTxt" x="478" y="20" font-size="11.5" font-weight="700" fill="${m.aiRisk > 65 ? '#f87171' : '#4ade80'}">AI: rủi ro ${m.aiRisk}%</text>
  </svg>`;
}

// Cập nhật mượt các phần tử đồ thị động tại chỗ — KHÔNG ghi đè innerHTML, triệt tiêu 100% lỗi rớt click!
export function updateLiveDom(S) {
  if (typeof document === 'undefined') return;
  const m = computeFactoryMetrics(S), p = S.prog || 0;
  const vLine = document.getElementById('scadaVibLine');
  if (vLine) {
    const {vStr, tStr} = calcScopePoints(S.hist, m);
    vLine.setAttribute('points', vStr);
    document.getElementById('scadaTmpLine')?.setAttribute('points', tStr);
    const vt = document.getElementById('scadaVibTxt'); if (vt) vt.textContent = `● Độ rung IIoT: ${vn(m.vibMmS, 2)} mm/s`;
    const tt = document.getElementById('scadaTmpTxt'); if (tt) tt.textContent = `● Nhiệt trục chính: ${m.tempC} °C`;
  }
  const cLine = document.getElementById('camCurLine'), cDot = document.getElementById('camCurDot');
  if (cLine && cDot) {
    const prof = CAM_PROFILES[S.camIdx || 0] || CAM_PROFILES[0];
    const cx = (58 + p * 312).toFixed(1), cy = (228 - evalCamLift(prof.id, p * Math.PI * 2, m.effSpanDeg) * (m.effLiftMm / 24) * 145).toFixed(1);
    cLine.setAttribute('x1', cx); cLine.setAttribute('x2', cx);
    cDot.setAttribute('cx', cx); cDot.setAttribute('cy', cy);
    const th = document.getElementById('camThetaTxt'); if (th) th.textContent = `Góc quay trục cam θ = ${Math.round(p * 360)}° (0° → 360°)`;
    const lv = document.getElementById('camLiftVal'); if (lv) lv.textContent = `s = ${vn(m.liftNow, 1)} / ${m.effLiftMm} mm (θ = ${Math.round(p * 360)}°)`;
  }
  const stg = flowStage(p, m.interchangeable === false), to = (el, on, mau) => { el.setAttribute('stroke', on ? '#ea580c' : mau); el.setAttribute('stroke-width', on ? '3' : '1.2'); };
  document.querySelectorAll('.fl-box').forEach((el, i) => to(el, stg === i, '#334155'));
  document.querySelectorAll('.fl-qc').forEach((el) => to(el, stg === 5, '#3f6212')); document.querySelectorAll('.fl-loai').forEach((el) => to(el, stg === 6, m.interchangeable ? '#0284c7' : '#dc2626'));
  const phIdx = phaThu({station: 'robot_line', prog: p});
  document.querySelectorAll('.rb-box').forEach((el, i) => { el.setAttribute('stroke', phIdx === i ? '#ea580c' : '#334155'); el.setAttribute('stroke-width', phIdx === i ? '3' : '1.4'); });
  const rTxt = document.getElementById('robPhaseTxt');
  if (rTxt) rTxt.textContent = `Chương trình G-code: ${m.prod.name} · Pha hiện tại: ${phIdx + 1}/5 · Năng suất ${m.throughput} sp/h`;
}

function renderScadaTab(S) {
  const m = computeFactoryMetrics(S);
  return `<div class="vl-sheet">
    <div class="vl-chhead"><span>🖥️ TRUNG TÂM GIÁM SÁT SÓNG IIoT &amp; DIGITAL TWIN (BÀI 13)</span><span class="mono" style="color:${S.faultM1 ? '#dc2626' : '#15803d'}">${S.dryRunTwin ? '🧪 CHẠY THỬ ẢO CPS' : S.faultM1 ? '⚠️ ĐANG RẼ NHÁNH AGV' : '🟢 ĐỒNG BỘ 1:1'}</span></div>
    ${renderLiveOscilloscope(S, m)}
    <div class="vl-metrics">
      <div><small>CÔNG SUẤT TIÊU THỤ (H13.4)</small><b class="mono">${vn(m.powerKw, 1)} kW · Nhịp ×${String(+S.speed.toFixed(2)).replace('.', ',')}</b></div>
      <div class="hi"><small>NĂNG SUẤT TOÀN XƯỞNG</small><b class="mono">${m.throughput} sản phẩm/giờ</b></div>
    </div>
    <div class="vl-chgrid" style="margin-top:4px">
      <button class="vl-chopt ${S.dryRunTwin ? 'ok' : ''}" data-a="toggle_dryrun">${S.dryRunTwin ? '🧪 Đang Chạy Thử trên Máy Ảo (Máy thực đứng yên!)' : '🧪 Chạy thử kiểm tra va chạm trên Máy ảo CPS'}</button>
      <button class="vl-chopt ${S.faultM1 ? 'bad' : ''}" data-a="toggle_fault">${S.faultM1 ? '🚨 Máy 1 đang Sự Cố (AGV đi làn vàng)' : '⚡ Giả lập Sự cố Máy 1 → Xem AI đổi lịch AGV'}</button>
      <button class="vl-chopt" data-a="random_challenge">🎲 Đố lớp: Tung Sự cố Nhà máy Ngẫu nhiên!</button>
      <button class="vl-chopt" data-a="reset_wear">🔧 Bảo dưỡng thay dao mới (Độ mòn về 10%)</button>
    </div>
    <div class="vl-fb ${m.aiRisk > 65 ? 'bad' : 'ok'}">${S.dryRunTwin
      ? 'BẢN SAO SỐ (DIGITAL TWIN): Mô phỏng trước đường chạy dao mới trên không gian mạng để tìm chỗ va chạm trước khi nạp xuống máy thật!'
      : m.aiRisk > 65 ? `AI CẢNH BÁO SỚM: ${m.vibMmS > 5.5 ? 'sóng rung đã vượt vạch đỏ' : 'dao mòn nhiều, sóng rung đang tăng dần tới vạch đỏ'}! Lập lịch thông minh đã chuyển AGV sang làn dự phòng (Hình 13.5).`
        : 'Hệ thống CPS ổn định: Dữ liệu cảm biến IIoT đang truyền hai chiều giữa Máy thực và Bản sao số.'}</div>
  </div>`;
}

function renderFlexSafetyTab(S) {
  const m = computeFactoryMetrics(S), cut = typeof S.workerX === 'number' ? S.workerX <= 0.112 : !!S.intrude;
  return `<div class="vl-sheet">
    <div class="vl-chhead"><span>⚙️ STUDIO CƠ CẤU CAM &amp; TỰ THIẾT KẾ BIÊN DẠNG (BÀI 12):</span></div>
    <div class="vl-chgrid" style="margin:4px 0">${CAM_PROFILES.map((cp, i) => `<button class="vl-chopt ${S.camIdx === i ? 'ok' : ''}" data-cam="${i}">${esc(cp.name)}</button>`).join('')}</div>
    ${S.camIdx === 3 ? `<div class="vl-slgrid" style="margin:4px 0">
      <label class="vl-slrow">Độ nâng H <input type="range" id="slCLift" min="8" max="24" value="${Math.round(S.customLift ?? 19)}"><b class="mono">${Math.round(S.customLift ?? 19)}mm</b></label>
      <label class="vl-slrow">Góc đẩy Φ <input type="range" id="slCSpan" min="110" max="310" value="${Math.round(S.customSpan ?? 200)}"><b class="mono">${Math.round(S.customSpan ?? 200)}°</b></label></div>` : ''}
    <div class="vl-chhead" style="margin-top:4px"><span>🔄 ĐỔI MÃ SẢN PHẨM &amp; QUY MÔ ĐƠN HÀNG (SO SÁNH KINH TẾ CỨNG–MỀM):</span></div>
    <div class="vl-chgrid" style="margin:4px 0">${PRODUCTS.map((pr, i) => `<button class="vl-chopt ${S.prodIdx === i ? 'ok' : ''}" data-prod="${i}">${esc(pr.name)}</button>`).join('')}</div>
    <label class="vl-slrow">Quy mô đơn hàng <input type="range" id="slLot" min="200" max="20000" step="200" value="${m.lot}"><b class="mono">${m.lot.toLocaleString('vi-VN')} sp</b></label>
    <div class="vl-chhead" style="margin-top:5px"><span>🛡️ BẢNG KIỂM ĐỊNH 4 LỚP AN TOÀN &amp; MÔI TRƯỜNG (BÀI 14):</span></div>
    <div class="vl-chgrid" style="margin:4px 0">
      <button class="vl-chopt ${S.guardOn ? 'ok' : 'bad'}" data-safe="guard">${S.guardOn ? '🛡️ Rèm quang 6 tia: BẬT' : '⚠️ Rèm quang 6 tia: ĐANG TẮT!'}</button>
      <button class="vl-chopt ${cut ? 'bad' : ''}" data-safe="intrude">${cut ? '🚶 Công nhân đang cắt tia!' : '🚶 Đưa công nhân cắt tia quang'}</button>
      <button class="vl-chopt ${S.filterOn ? 'ok' : 'bad'}" data-safe="filter">${S.filterOn ? '🌪️ Tháp lọc CO/NO: BẬT' : '💨 Tháp lọc CO/NO: ĐANG TẮT!'}</button>
      <button class="vl-chopt ${S.ppeOn ? 'ok' : 'bad'}" data-safe="ppe">${S.ppeOn ? '🥽 Mũ & kính bảo hộ: ĐỦ' : '❌ Thiếu mũ & kính bảo hộ!'}</button>
    </div>
  </div>`;
}

function renderQuizA4Tab(S) {
  const q = AUTO_QUIZ[S.qIdx];
  return `<div class="vl-sheet">
    <div class="vl-chhead"><span>Câu hỏi Kỹ sư Tự động hóa ${S.qIdx + 1}/${AUTO_QUIZ.length}</span><div><button class="vl-mini" data-a="q_prev">‹ Trước</button> <button class="vl-mini" data-a="q_next">Sau ›</button></div></div>
    <h3>${esc(q.title)}</h3>
    <div style="display:flex;flex-direction:column;gap:6px;margin:8px 0">${q.options.map((op, i) => `<button class="vl-dopt ${S.qPick === i ? (i === q.ans ? 'ok' : 'bad') : ''}" data-qp="${i}">${['A', 'B', 'C'][i]}. ${esc(op)}</button>`).join('')}</div>
    <div class="vl-fb ${S.qPick === null ? '' : S.qPick === q.ans ? 'ok' : 'bad'}">${S.qPick === null ? 'Chọn đáp án đúng theo Chương IV SGK Công nghệ 11.' : esc(q.explain)}</div>
    <div class="vl-printbox"><span>Hồ sơ Thiết kế Dây chuyền Robot &amp; Nhà máy 4.0:</span><button class="vl-mini pri" data-a="print_a4">🖨️ Xuất Phiếu Thiết Kế A4</button></div>
  </div>`;
}

export function renderStationControls(S) {
  if (S.compareMode) {
    return `<div style="display:flex;gap:4px;flex-wrap:wrap">${['Mã A·1 mẫu', 'Mã B·4 mẫu', 'Mã C·8 mẫu'].map((lb, i) => `<button class="vl-mini ${S.prodIdx === i ? 'pri' : ''}" data-prod="${i}">${lb}</button>`).join('')}</div>
      <label class="vl-slrow"><span>Lô hàng</span><input type="range" id="slLotG" min="200" max="20000" step="200" value="${S.lotSize ?? 2500}"><b class="mono">${(S.lotSize ?? 2500).toLocaleString('vi-VN')}</b></label>`;
  }
  if (S.station === 'cam') {
    return `<div style="display:flex;gap:4px;flex-wrap:wrap">${CAM_PROFILES.map((c, i) => `<button class="vl-mini ${S.camIdx === i ? 'pri' : ''}" data-cam="${i}">${i === 3 ? '✨ Tự thiết kế' : esc(c.name)}</button>`).join('')}</div>
      ${S.camIdx === 3 ? `<div class="vl-slgrid"><label class="vl-slrow"><span>Hành trình H</span><input type="range" id="slCLiftG" min="8" max="24" value="${Math.round(S.customLift ?? 19)}"><b class="mono">${Math.round(S.customLift ?? 19)} mm</b></label>
        <label class="vl-slrow"><span>Góc Φ</span><input type="range" id="slCSpanG" min="110" max="310" value="${Math.round(S.customSpan ?? 200)}"><b class="mono">${Math.round(S.customSpan ?? 200)}°</b></label></div>`
        : `<label class="vl-slrow"><span>Tốc độ cam</span><input type="range" id="slSpeed" min="30" max="220" value="${Math.round(S.speed * 100)}"><b class="mono">×${String(+S.speed.toFixed(2)).replace('.', ',')}</b></label>`}`;
  }
  if (S.station === 'robot_line') {
    return `<div style="display:flex;gap:4px;flex-wrap:wrap">${['Mã A·Trục bậc', 'Mã B·Mặt bích', 'Mã C·Vỏ hộp'].map((lb, i) => `<button class="vl-mini ${S.prodIdx === i ? 'pri' : ''}" data-prod="${i}">${lb}</button>`).join('')}</div>
      <label class="vl-slrow"><span>Nhịp Robot</span><input type="range" id="slSpeed" min="30" max="220" value="${Math.round(S.speed * 100)}"><b class="mono">×${String(+S.speed.toFixed(2)).replace('.', ',')}</b></label>`;
  }
  if (S.station === 'prod_flow') {
    return `<label class="vl-slrow"><span>Sai số phôi</span><input type="range" id="slTol" min="1" max="35" value="${Math.round(S.tolMm * 100)}"><b class="mono">±${S.tolMm.toFixed(2).replace('.', ',')} mm</b></label>
      <label class="vl-slrow"><span>Nhịp băng</span><input type="range" id="slSpeed" min="30" max="220" value="${Math.round(S.speed * 100)}"><b class="mono">×${String(+S.speed.toFixed(2)).replace('.', ',')}</b></label>`;
  }
  if (S.station === 'cps_40') {
    return `<label class="vl-slrow"><span>Độ mòn dao</span><input type="range" id="slWear" min="5" max="98" value="${Math.round(S.wear)}"><b class="mono">${Math.round(S.wear)}%</b></label>
      <div style="display:flex;gap:4px"><button class="vl-mini ${S.dryRunTwin ? 'pri' : ''}" data-a="toggle_dryrun">🧪 Thử Ảo CPS</button><button class="vl-mini ${S.faultM1 ? 'pri' : ''}" data-a="toggle_fault">${S.faultM1 ? '🚨 Khôi phục M1' : '⚡ Báo lỗi M1'}</button></div>`;
  }
  const cut = typeof S.workerX === 'number' ? S.workerX <= 0.112 : !!S.intrude;
  return `<div class="vl-slgrid hai">
    <button class="vl-mini ${S.guardOn ? 'pri' : ''}" data-safe="guard">${S.guardOn ? '🛡️ Rèm 6 tia: BẬT' : '⚠️ Rèm 6 tia: TẮT'}</button>
    <button class="vl-mini ${cut ? 'pri' : ''}" data-safe="intrude">${cut ? '🚶 Đang cắt tia!' : '🚶 Bước cắt tia'}</button>
    <button class="vl-mini ${S.filterOn ? 'pri' : ''}" data-safe="filter">${S.filterOn ? '🌪️ Lọc khí: BẬT' : '💨 Lọc khí: TẮT'}</button>
    <button class="vl-mini ${S.ppeOn ? 'pri' : ''}" data-safe="ppe">${S.ppeOn ? '🥽 PPE: ĐỦ' : '❌ Thiếu PPE'}</button></div>
    <button class="vl-mini ${S.estop ? 'pri' : ''}" data-safe="reset" ${S.estop ? '' : 'disabled'}>${S.estop ? '↺ Đặt lại, cho Robot chạy' : 'Robot đang chạy bình thường'}</button>`;
}

export function renderTopBarHtml(S, steps) {
  return steps.map((st, i) => `<button class="vl-tab ${i === S.step ? 'on' : ''} ${S.visited.has(i) ? 'done' : ''}" data-step="${i}"><b>${st.badge}</b><span>${st.label}</span></button>`).join('')
    + `<div class="vl-tools">
      <button class="vl-util cmp ${S.compareMode ? 'on' : ''}" id="cmpBtn">⚖️ Cứng vs Mềm</button>
      <button class="vl-util def" data-a="random_challenge" title="Tung tình huống sự cố đố lớp (Phím F)">🎲 Sự cố</button>
      <button class="vl-util ${S.soundOn ? 'on' : ''}" id="sndBtn">${S.soundOn ? '🔊 Loa' : '🔇 Tắt'}</button>
      <div class="vl-seg">${[['3d', '3D'], ['both', '3D+Bảng'], ['a4', 'Bảng']].map(([k, lb]) => `<button data-lay="${k}" class="${S.layout === k ? 'on' : ''}">${lb}</button>`).join('')}</div>
      <button class="vl-util eco ${S.lowSpec ? 'on' : ''}" id="ecoBtn">⚡ Máy yếu</button><button class="vl-util help" id="helpBtn">?</button></div>`;
}

export function renderGuideHtml(S, steps) {
  const st = steps[S.step], pred = PREDICTIONS[S.station], pick = S.diagPick[S.station], phs = mocPha(S);
  return `<div><div class="vl-do"><b>THAO TÁC NGAY</b><span>${st.doNow}</span></div><h2 class="vl-gt">${st.title}</h2><p class="vl-gb">${st.body}</p></div>
    <div class="vl-diag"><div class="vl-diag-q">${pred.prompt}</div>
      <div class="vl-dopts">${pred.options.map((op, i) => `<button class="vl-dopt ${pick === i ? (i === pred.ans ? 'ok' : 'bad') : ''}" data-dp="${i}">${['A', 'B', 'C'][i]}. ${op}</button>`).join('')}</div>
      ${pick !== undefined ? `<div style="margin-top:4px;font-size:11.5px;font-weight:600;color:${pick === pred.ans ? '#15803d' : '#b91c1c'}">${pred.conclusion}</div>` : ''}</div>
    <div class="vl-ctrls">
      <div class="vl-phases">${phs.map(([pv, lb]) => `<button class="vl-phbtn" data-ph="${pv}">${lb}</button>`).join('')}</div>
      <label class="vl-slrow"><span>Chu kì</span><input type="range" id="slProg" min="0" max="100" value="${Math.round(S.prog * 100)}"><b class="mono">${Math.round(S.prog * 100)}%</b></label>
      ${renderStationControls(S)}
      <div class="vl-acts"><button class="vl-btn pri" id="runBtn">${S.auto ? '❚❚ Dừng' : '▶ Chạy tự động'}</button>
        <button class="vl-btn" data-a="cycle_spd" title="Đổi tốc độ tua chậm">⏱ ×${String(+(S.speed || 1).toFixed(2)).replace('.', ',')}</button>
        <button class="vl-btn" id="prevBtn" ${S.step === 0 ? 'disabled' : ''}>‹</button><button class="vl-btn" id="nextBtn" ${S.step === steps.length - 1 ? 'disabled' : ''}>Tiếp ›</button></div></div>`;
}

export function renderInspectorHtml(key) {
  const info = key && PART_INFO[key];
  return info ? `<div class="vl-insp-h"><span>${esc(info.ref)}</span><button class="vl-insp-x" id="closeInsp" title="Đóng">×</button></div><h4>${esc(info.title)}</h4><p>${esc(info.desc)}</p>` : '';
}

export function nextChallengeCase(idx) {
  const cases = [
    [{station: 'cps_40', compareMode: false, tab: 'scada', wear: 88, faultM1: true, dryRunTwin: false}, '🚨 TÌNH HUỐNG 1: Dao Máy 1 mòn 88% rung dữ dội! Hãy xem AI đổi làn AGV & bấm Bảo dưỡng thay dao!'],
    [{station: 'prod_flow', compareMode: false, tab: 'diagram', tolMm: 0.26, prog: 0.58}, '🚨 TÌNH HUỐNG 2: Sai số vọt lên 0,26 mm! Xem Xy-lanh QC gạt phế phẩm & chỉnh lại sai số trong ±0,05 mm!'],
    [{station: 'safety_env', compareMode: false, tab: 'diagram', guardOn: true, intrude: true, workerX: 0.082, estop: true}, '🚨 TÌNH HUỐNG 3: Công nhân cắt ngang Rèm 6 tia hồng ngoại! Robot đã được lệnh dừng. Làm gì để chạy lại an toàn?'],
    [{station: 'safety_env', compareMode: false, tab: 'flex_safe', filterOn: false, ppeOn: false, workerX: 0.185, intrude: false, estop: false}, '🚨 TÌNH HUỐNG 4: Khói hàn, khí CO/NO lan ra xưởng & thiếu PPE! Hãy bật ngay hút lọc & trang bị bảo hộ!'],
  ];
  return cases[idx % cases.length];
}

export function renderAutoPanelHtml(S) {
  if (S.tab === 'scada') return renderScadaTab(S);
  if (S.tab === 'flex_safe') return renderFlexSafetyTab(S);
  if (S.tab === 'quiz_a4') return renderQuizA4Tab(S);
  return renderDiagramTab(S);
}
