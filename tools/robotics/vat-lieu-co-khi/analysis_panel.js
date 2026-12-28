// Bảng Phân Tích 6 Tab, Cập nhật sống Zero-DOM-Thrashing, Thẻ Hồ sơ 3D Inspector, Bộ lọc Nhóm & Đố lớp (Chương II).
import {GROUPS, MATERIALS, BY_ID} from './materials_db.js';
import {STATION_PHASES, PART_INFO, PREDICTIONS, CHALLENGES, CLASSROOM_CASES} from './part_info_db.js';
import {tensileState, gianThat, tensilePhases, evaluateChoice} from './physics.js';
import {renderCurveTab, renderTreeTab, renderMicroTab, stationSummary} from './diagrams_mat.js';

const vn = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n).replace('.', ',') : '—');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const thermStr = (m) => (m.isFgm ? 'Mặt gốm chịu ~2000°C' : m.Tmelt ? `Nóng chảy ${m.Tmelt}°C` : `Phân hủy ~${m.Tdecomp}°C (K.chảy)`);

// Cập nhật sống 60 FPS trực tiếp lên phần tử SVG/số đo — KHÔNG ghi đè innerHTML, triệt tiêu 100% lỗi rớt click!
export function updateLiveMatDom(S, mat) {
  if (typeof document === 'undefined') return;
  const masked = !!(S.mystery && !S.mCase?.solved), cmp = BY_ID[S.compareId] || BY_ID.thep_c45;
  const svg = document.querySelector('.vl-svg[data-maxs]');
  if (svg) {
    const maxS = +svg.dataset.maxs || 960, epsIn = S.station === 'tensile' ? S.prog * 0.24 : 0;
    const X = (e, m) => 58 + Math.min(1, gianThat(m, e) / +svg.dataset.xm) * 518, Y = (sg) => 268 - (Math.min(sg, maxS) / maxS) * 230;
    const tsA = tensileState(mat, epsIn, S.tempC), dotA = document.getElementById('dotCurveA');
    if (dotA) { dotA.setAttribute('cx', X(tsA.eps, mat).toFixed(1)); dotA.setAttribute('cy', Y(tsA.broken ? 0 : tsA.sigma).toFixed(1)); dotA.setAttribute('fill', tsA.broken ? '#dc2626' : '#ea580c'); }
    const dotB = document.getElementById('dotCurveB');
    if (dotB) { const tsB = tensileState(cmp, epsIn, S.tempC); dotB.setAttribute('cx', X(tsB.eps, cmp).toFixed(1)); dotB.setAttribute('cy', Y(tsB.broken ? 0 : tsB.sigma).toFixed(1)); }
    const [hA, vA] = stationSummary(S, mat), [, vB] = stationSummary(S, cmp);
    const elVA = document.getElementById('liveValA'), elHA = document.getElementById('liveHeadA'), elVB = document.getElementById('liveValB');
    if (elVA) elVA.textContent = vA;
    if (elHA) elHA.textContent = hA;
    if (elVB && S.twin && !masked) elVB.textContent = vB;
  }
}

function renderRadarTab(S, mat) {
  const masked = !!(S.mystery && !S.mCase?.solved), cmp = BY_ID[S.compareId] || BY_ID.gang_xam;
  const axes = [['Tính đúc', 'castability'], ['Rèn dập', 'forgeability'], ['Cắt gọt', 'machinability'], ['Tính hàn', 'weldability'], ['Chống gỉ', 'corrosionRes']];
  const cx = 158, cy = 172, R = 104, pt = (i, k) => { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5; return [cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k]; };
  const rings = [0.25, 0.5, 0.75, 1].map((k) => `<polygon points="${axes.map((_, i) => pt(i, k).map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#e2e8f0"/>`).join('');
  const spokes = axes.map(([lb], i) => `<line x1="${cx}" y1="${cy}" x2="${pt(i, 1)[0].toFixed(1)}" y2="${pt(i, 1)[1].toFixed(1)}" stroke="#cbd5e1"/><text x="${pt(i, 1.22)[0].toFixed(1)}" y="${(pt(i, 1.22)[1] + 4).toFixed(1)}" text-anchor="middle" font-size="11.6" font-weight="700" fill="#1e293b">${lb}</text>`).join('');
  const colA = masked ? '#475569' : mat.curveColor, lbA = masked ? `Mẫu Bí Ẩn #${(S.mCase?.idx || 0) + 1}` : mat.short;
  const poly = (m, col, op, dash) => `<polygon points="${axes.map(([, k], i) => pt(i, m[k]).map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="${col}" fill-opacity="${op}" stroke="${col}" stroke-width="2.5" ${dash ? 'stroke-dasharray="6 4"' : ''}/>`;
  const rows = [
    ['Khối lượng riêng ρ', `${vn(mat.rho, 2)} g/cm³`, `${vn(cmp.rho, 2)} g/cm³`],
    ['Giới hạn nhiệt', thermStr(mat), thermStr(cmp)],
    ['Bền kéo σbk / Nén σbn', `${mat.sigmaU} / ${mat.sigmaComp} MPa`, `${cmp.sigmaU} / ${cmp.sigmaComp} MPa`],
    ['Độ cứng (SGK tr.75)', mat.hardness, cmp.hardness],
    ['Từ tính / Dẫn điện', `${mat.magnetic ? 'Hút' : 'Không'} / ${mat.polymerMatrix ? 'Dẫn yếu' : mat.conductive ? 'Dẫn' : 'Cách'}`, `${cmp.magnetic ? 'Hút' : 'Không'} / ${cmp.polymerMatrix ? 'Dẫn yếu' : cmp.conductive ? 'Dẫn' : 'Cách'}`],
  ];
  return `<svg class="vl-svg" viewBox="0 0 600 332">${rings}${spokes}${poly(cmp, cmp.curveColor, 0.08, true)}${poly(mat, colA, 0.24, false)}
    <foreignObject x="322" y="12" width="268" height="310"><div xmlns="http://www.w3.org/1999/xhtml" style="font:500 11.6px/1.36 'Be Vietnam Pro',sans-serif;color:#1e293b">
      <div style="margin-bottom:5px;font-weight:700"><span style="color:${colA}">■ ${esc(lbA)}</span> vs <span style="color:${cmp.curveColor}">┈ ${esc(cmp.short)}</span></div>
      <table style="width:100%;border-collapse:collapse">${rows.map(([k, a, b]) => `<tr style="border-top:1px solid #e2e8f0"><td style="padding:5px 0;color:#475569">${k}</td><td style="padding:5px 4px;font-weight:700;text-align:right;color:${colA}">${esc(a)}</td><td style="padding:5px 0;text-align:right;color:${cmp.curveColor}">${esc(b)}</td></tr>`).join('')}</table>
    </div></foreignObject></svg>
    <div style="font-size:11.6px;color:#475569;margin:2px 0 6px">Năm trục trên hình là điểm so sánh minh hoạ từ 0 đến 100, không phải số đo. Bảng bên phải là giá trị tiêu biểu, thực tế thay đổi theo mác và cách xử lí.</div>
    <div class="vl-cmpbar"><span>Chọn Mẫu B đối sánh:</span>${MATERIALS.map((m) => `<button class="vl-mini ${S.compareId === m.id ? 'on' : ''}" data-cmp="${m.id}">${esc(m.short)}</button>`).join('')}</div>`;
}

function renderForensicTab(S) {
  const mc = S.mCase, tools = [['magnet', '🧲 Nam châm'], ['led', '💡 Đèn LED dẫn điện'], ['scale', '⚖️ Cân tỉ trọng ρ'], ['hammer_heat', '🔨 Búa · Độ cứng · Nhiệt']];
  const cluesHtml = Object.entries(mc.clues).map(([, c]) => `<div>• <b>${esc(c.label)}:</b> ${esc(c.text)}</div>`).join('') || '<i>Chưa đo manh mối nào — hãy bấm 4 dụng cụ khám nghiệm phía trên và chạy thử trên máy 3D!</i>';
  const real = BY_ID[mc.secretId], pick = mc.guessId ? BY_ID[mc.guessId] : null;
  const guessRes = pick ? (mc.solved ? {ok: true, msg: `🎉 PHÁ ÁN CHÍNH XÁC! Mẫu ẩn danh là ${real.name} (${real.formula} · ${real.hardness}).`} : {ok: false, msg: `CHƯA ĐÚNG (${pick.short}): Kiểm tra kỹ Từ tính, Dẫn điện LED, Tỉ trọng ρ và Thử búa/nhiệt!`}) : null;
  return `<div class="vl-sheet">
    <div class="vl-chhead"><span>🕵️ PHÒNG GIÁM ĐỊNH MẪU ẨN DANH #${mc.idx + 1} (SGK tr.24 &amp; tr.28)</span><button class="vl-mini pri" data-a="mys_next">Đổi mẫu bí ẩn khác ›</button></div>
    <p class="vl-chreq">Toàn bộ tên mẫu đã được khóa kín trên mọi tab! Hãy dùng 4 dụng cụ đo manh mối kết hợp thử kéo/rèn/nhiệt trên 3D để định danh:</p>
    <div style="display:flex;flex-wrap:wrap;gap:5px">${tools.map(([k, lb]) => `<button class="vl-mini ${mc.clues[k] ? 'on' : ''}" data-probe="${k}">${lb}</button>`).join('')}</div>
    <div class="vl-fb" style="margin:4px 0;background:#fff">${cluesHtml}</div>
    <div class="vl-chgrid">${MATERIALS.map((m) => `<button class="vl-chopt ${mc.guessId === m.id ? (m.id === mc.secretId ? 'ok' : 'bad') : ''}" data-guess="${m.id}"><i style="background:${m.badge}"></i>${esc(m.short)}</button>`).join('')}</div>
    ${guessRes ? `<div class="vl-fb ${guessRes.ok ? 'ok' : 'bad'}">${esc(guessRes.msg)}</div>` : ''}
  </div>`;
}

function renderSheetTab(S, mat) {
  const masked = !!(S.mystery && !S.mCase?.solved);
  const ch = CHALLENGES[S.chalIdx], res = S.chalPick ? evaluateChoice(ch, S.chalPick) : null;
  return `<div class="vl-sheet">
    <div class="vl-chhead"><span>Bài toán Kỹ sư Chọn Vật liệu ${S.chalIdx + 1}/${CHALLENGES.length}</span><div><button class="vl-mini" data-a="ch_prev">‹ Trước</button> <button class="vl-mini" data-a="ch_next">Sau ›</button></div></div>
    <h3>${esc(ch.part)}</h3><p class="vl-chreq"><b>Yêu cầu kỹ thuật – kinh tế:</b> ${esc(ch.req)}</p>
    <div class="vl-chgrid">${MATERIALS.map((m) => `<button class="vl-chopt ${S.chalPick === m.id ? (m.id === ch.best ? 'ok' : 'bad') : ''}" data-pick="${m.id}"><i style="background:${m.badge}"></i>${esc(m.short)}</button>`).join('')}</div>
    <div class="vl-fb ${res ? (res.ok ? 'ok' : 'bad') : ''}">${res ? esc(res.message) : `Hãy chọn vật liệu tối ưu nhất${masked ? '' : ` (trên máy A đang gắn: ${mat.name})`}.`}</div>
    <div class="vl-printbox"><span>Tổng hợp 12 Vật liệu &amp; Bài tập thực hành Chương II:</span><button class="vl-mini pri" data-a="print_a4">🖨️ Xuất Phiếu Học Tập A4</button></div>
  </div>`;
}

export function renderTopStepsBarHtml(S, steps) {
  return steps.map((st, i) => `<button class="vl-tab ${i === S.step ? 'on' : ''} ${S.visited.has(i) ? 'done' : ''}" data-step="${i}"><b>${st.badge}</b><span>${st.label}</span></button>`).join('')
    + `<div class="vl-tools">
      <button class="vl-util twin ${S.twin ? 'on' : ''}" id="twinBtn">⚖️ Đấu đôi 3D</button>
      <button class="vl-util mys ${S.mystery ? 'on' : ''}" id="mysBtn">🕵️ Giám định Mù</button>
      <button class="vl-util" data-a="incident" title="Tung tình huống sự cố vật liệu đố lớp (Phím F)">🎲 Sự cố</button>
      <button class="vl-util ${S.soundOn ? 'on' : ''}" id="sndBtn">${S.soundOn ? '🔊 Loa' : '🔇 Tắt'}</button>
      <div class="vl-seg">${[['3d', '3D'], ['both', '3D+Bảng'], ['a4', 'Bảng']].map(([k, lb]) => `<button data-lay="${k}" class="${S.layout === k ? 'on' : ''}">${lb}</button>`).join('')}</div>
      <button class="vl-util eco ${S.lowSpec ? 'on' : ''}" id="ecoBtn">⚡ Máy yếu</button><button class="vl-util help" id="helpBtn">?</button></div>`;
}

export function renderTopOverlayHtml(S) {
  if (S.mystery && !S.mCase?.solved) {
    return `<span class="vl-chip b">🕵️ ĐANG KHÁM NGHIỆM MẪU ẨN DANH #${S.mCase.idx + 1} (Tên đã khóa kín — Hãy thử 5 trạm &amp; 4 dụng cụ!)</span>`;
  }
  const grp = S.grpFilter || 'all', list = grp === 'all' ? MATERIALS : MATERIALS.filter((m) => m.group === grp);
  return `<div class="vl-matstrip">
      ${Object.entries(GROUPS).map(([gk, glb]) => `<button class="vl-chip ${grp === gk ? 'on' : ''}" data-grp="${gk}" style="height:26px;font-size:11.5px;flex:none">${glb}</button>`).join('')}
      ${S.twin ? `<button class="vl-chip b" data-a="toggle_slot" style="height:26px;font-size:11.5px;flex:none" title="Chọn nạp mẫu vào Máy trái A hoặc Máy phải B">🎯 Nạp: <b>${S.pickSlot === 'B' ? 'Máy B' : 'Máy A'}</b> ⇄</button>` : ''}
    </div>
    <div class="vl-matstrip">
      ${list.map((m) => `<button class="vl-chip ${S.matId === m.id ? 'on' : S.twin && S.compareId === m.id ? 'b' : ''}" data-mat="${m.id}" style="height:26px;font-size:11.5px;flex:none"><i class="dot" style="background:${m.badge}"></i>${esc(m.short)}${S.matId === m.id ? ' [A]' : S.twin && S.compareId === m.id ? ' [B]' : ''}</button>`).join('')}
    </div>`;
}

export const phasesOf = (S) => (S.station === 'tensile' && !S.mystery ? tensilePhases(BY_ID[S.matId], S.twin ? BY_ID[S.compareId] : null) : STATION_PHASES[S.station] || []);
export function renderGuideHtml(S, steps) {
  const st = steps[S.step], pred = PREDICTIONS[S.station], pick = S.diagPick[S.station], phs = phasesOf(S);
  const isPinned = S.pinned.includes(S.matId), maxT = S.station === 'smart' || S.station === 'corrode' ? 85 : S.station === 'cast' ? 330 : 680;
  return `<div><div class="vl-do"><b>THAO TÁC NGAY</b><span>${st.doNow}</span></div><h2 class="vl-gt">${st.title}</h2><p class="vl-gb">${st.body}</p></div>
    <div class="vl-diag"><div class="vl-diag-q">${pred.prompt}</div>
      <div class="vl-dopts">${pred.options.map((op, i) => `<button class="vl-dopt ${pick === i ? (i === pred.ans ? 'ok' : 'bad') : ''}" data-dp="${i}">${['A', 'B', 'C'][i]}. ${op}</button>`).join('')}</div>
      ${pick !== undefined ? `<div style="margin-top:4px;font-size:11.5px;font-weight:600;color:${pick === pred.ans ? '#15803d' : '#b91c1c'}">${pred.conclusion}</div>` : ''}</div>
    <div class="vl-ctrls">
      <div class="vl-phases">${phs.map(([pv, lb]) => `<button class="vl-phbtn" data-ph="${pv}">${lb}</button>`).join('')}</div>
      <label class="vl-slrow">Mức tải <input type="range" id="slProg" min="0" max="100" value="${Math.round(S.prog * 100)}"><b class="mono">${Math.round(S.prog * 100)}%</b></label>
      <label class="vl-slrow">Nhiệt độ <input type="range" id="slTemp" min="20" max="${20 + maxT}" value="${Math.min(20 + maxT, Math.round(S.tempC))}"><b class="mono">${Math.round(S.tempC)}°C</b></label>
      <div class="vl-acts"><button class="vl-btn pri" id="runBtn">${S.auto ? '❚❚ Dừng' : '▶ Chạy 3D'}</button>
        <button class="vl-btn" data-a="cycle_spd" title="Đổi tốc độ tua chậm">⏱ ×${S.speed || 1}</button>
        <button class="vl-btn ${isPinned ? 'on' : ''}" id="pinBtn">📌 ${isPinned ? 'Bỏ' : 'Ghim'}</button>
        <button class="vl-btn" id="prevBtn" ${S.step === 0 ? 'disabled' : ''}>‹</button><button class="vl-btn" id="nextBtn" ${S.step === steps.length - 1 ? 'disabled' : ''}>Tiếp ›</button></div></div>`;
}

export function renderInspectorHtml(S) {
  const k = S.inspKey; if (!k) return '';
  if (PART_INFO[k]) { const info = PART_INFO[k]; return `<div class="vl-insp-h"><span>${esc(info.ref)}</span><button class="vl-insp-x" id="closeInsp">×</button></div><h4>${esc(info.title)}</h4><p>${esc(info.desc)}</p>`; }
  const masked = !!(S.mystery && !S.mCase?.solved);
  const mId = k === 'rig_a' ? (masked ? null : S.matId) : k === 'rig_b' ? S.compareId : k.startsWith('mat_') ? k.slice(4) : null;
  if (k === 'rig_a' && masked) return `<div class="vl-insp-h"><span>Giám định Mù</span><button class="vl-insp-x" id="closeInsp">×</button></div><h4>🕵️ Mẫu Ẩn Danh #${S.mCase.idx + 1}</h4><p>Danh tính đang được giấu kín! Hãy dùng 4 công cụ ở Tab Giám định kết hợp 5 trạm thử để phá án.</p>`;
  const m = mId && BY_ID[mId]; if (!m) return '';
  return `<div class="vl-insp-h"><span>${esc(m.lesson)}</span><button class="vl-insp-x" id="closeInsp">×</button></div><h4>${esc(m.name)}</h4><p><b>${esc(m.formula)}</b> · ρ = ${vn(m.rho, 2)} g/cm³ · σbk = ${m.sigmaU} MPa · Độ cứng ${esc(m.hardness)}.<br>${esc(m.uses)}</p>`;
}

export function nextMaterialIncident(idx) { return CLASSROOM_CASES[idx % CLASSROOM_CASES.length]; }

// Kết quả ba phép thử tay trên bàn nguội cho từng mẫu: uốn thanh Ø4 · dũa · đập búa
const BAN_NGUOI = {
  gang_xam: ['Khó uốn, gãy giòn đột ngột', 'Khó dũa lớp vỏ cứng, mạt vụn', 'Nứt vỡ, mặt gãy xám'],
  thep_c45: ['Nặng tay hơn nhôm, uốn xong giữ cong', 'Khó dũa hơn nhôm và đồng', 'Đầu thanh bẹp ít, không vỡ'],
  thep_inox: ['Nặng tay, uốn xong giữ cong', 'Khó dũa, bề mặt cứng dần khi dũa', 'Đầu thanh bẹp, không vỡ'],
  hop_kim_nhom: ['Dễ uốn cong bằng tay', 'Dễ dũa, ăn phoi nhanh', 'Đầu thanh bẹp nhanh, không vỡ'],
  hop_kim_dong: ['Uốn dẻo êm', 'Dễ dũa', 'Bẹp dẻo tốt, không vỡ'],
  nhua_nhiet_deo: ['Rất dễ uốn', 'Rất dễ dũa, mạt dính', 'Lún mềm, tiếng trầm'],
  nhua_nhiet_ran: ['Hầu như không uốn, gãy giòn', 'Dễ dũa, mạt thành bột', 'Nứt vỡ giòn'],
  cao_su: ['Uốn rất dễ, buông tay thì thẳng lại', 'Không dũa được, mặt cao su lún theo dũa', 'Nảy búa, không vỡ'],
  nano_cnt: ['Mẫu nghiên cứu, không thử trên bàn nguội', 'Lớp phủ nano cứng hơn dũa thép', 'Không đập, tránh hỏng lớp phủ'],
  composite: ['Cứng, uốn quá mức thì nứt gãy lớp', 'Không dũa khô trong lớp: bụi sợi carbon có hại', 'Nứt tách lớp'],
  fgm: ['Hầu như không uốn được bằng tay', 'Mặt gốm cứng hơn dũa thép', 'Mặt gốm có thể sứt, không đập'],
  nitinol: ['Uốn cong được khi nguội, hơ nóng thì thẳng lại', 'Khó dũa', 'Đầu thanh bẹp ít, không vỡ'],
};

function renderBenchPracticeTab(S, mat) {
  const masked = !!(S.mystery && !S.mCase?.solved);
  const lb = masked ? `Mẫu Bí Ẩn #${(S.mCase?.idx || 0) + 1}` : mat.name;
  const [handBend, hardFile, hammerHit] = BAN_NGUOI[mat.id], gion = mat.brittle > 0.6; // giòn khi hệ số > 0,6, cùng ngưỡng với 5 trạm 3D
  const cd5 = [
    ['Gang xám', 'Xám tối, mặt gãy hạt thô · Nặng (7,2)', 'Khó uốn (giòn) · Khó dũa vỏ', 'Nứt vỡ giòn trên đe'],
    ['Thép C45', 'Trắng xám ánh kim · Nặng (7,85)', 'Khó uốn hơn nhôm · Khó dũa', 'Bẹp đầu ít, tiếng đanh vang'],
    ['Hợp kim nhôm', 'Trắng bạc sáng · Nhẹ (2,72)', 'Dễ uốn cong · Dễ ăn dũa', 'Đầu thanh bẹp dẹt nhanh'],
    ['Hợp kim đồng', 'Vàng đồng / đỏ · Nặng (8,55)', 'Uốn dẻo êm · Dễ dũa vừa', 'Biến dạng dẻo tốt, không nứt'],
    ['Nhựa thông dụng', 'Màu đa dạng · Rất nhẹ (~1,2)', 'Rất dễ uốn · Rất dễ dũa', 'Lún mềm hoặc nứt nhẹ, tiếng trầm'],
  ];
  return `<div class="vl-sheet">
    <div class="vl-chhead"><span>🔨 BÀI 5 SGK CÁNH DIỀU (tr.25 · Bảng 5.1) — Thực hành Ê-tô, Dũa nguội &amp; Uốn thanh Ø4×200 mm</span></div>
    <svg class="vl-svg" viewBox="0 0 600 118" aria-label="Mô phỏng kẹp ê-tô dũa kim loại, uốn tay và đập búa trên đe">
      <rect x="18" y="64" width="84" height="22" rx="5" fill="#334155"/><rect x="34" y="42" width="52" height="24" rx="3" fill="#475569"/>
      <rect x="86" y="48" width="128" height="8" rx="3" fill="${masked ? '#64748b' : mat.badge}"/>
      <rect x="122" y="24" width="110" height="11" rx="2" transform="rotate(14 122 24)" fill="#94a3b8" stroke="#0f172a"/>
      <text x="115" y="108" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">1. Kẹp Ê-tô &amp; Dũa nguội</text>
      <path d="M268 74 Q326 ${gion ? 68 : 34} 384 74" fill="none" stroke="${masked ? '#64748b' : mat.badge}" stroke-width="7" stroke-linecap="round"/>
      <text x="326" y="108" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">2. Lực tay uốn thanh Ø4 mm</text>
      <path d="M446 76 H564 L548 96 H462 Z" fill="#1e293b"/><rect x="488" y="66" width="38" height="10" rx="3" fill="${masked ? '#64748b' : mat.badge}"/>
      <rect x="496" y="22" width="28" height="18" rx="3" fill="#ea580c"/><line x1="510" y1="40" x2="510" y2="64" stroke="#78350f" stroke-width="5"/>
      <text x="505" y="112" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">3. Đập búa nguội trên đe</text>
    </svg>
    <div class="vl-fb ok" style="margin:2px 0"><b>Đang thử trên bàn nguội (${esc(lb)}):</b> • <b>Uốn tay:</b> ${handBend} &nbsp;|&nbsp; • <b>Dũa:</b> ${hardFile} &nbsp;|&nbsp; • <b>Đập búa:</b> ${hammerHit}</div>
    <table style="width:100%;border-collapse:collapse;font-size:11.5px;background:#fff;border:1px solid #cbd5e1">
      <tr style="background:#f1f5f9;text-align:left"><th style="padding:5px 7px">Mẫu Ø4×200 (Bảng 5.1)</th><th style="padding:5px 7px">a) Màu sắc · Mặt gãy · ρ</th><th style="padding:5px 7px">b) Uốn tay &amp; Dũa nguội</th><th style="padding:5px 7px">c) Đập búa biến dạng</th></tr>
      ${cd5.map((r) => `<tr style="border-top:1px solid #e2e8f0"><td style="padding:4px 7px;font-weight:700">${r[0]}</td><td style="padding:4px 7px">${r[1]}</td><td style="padding:4px 7px">${r[2]}</td><td style="padding:4px 7px">${r[3]}</td></tr>`).join('')}
    </table></div>`;
}

export function renderAnalysisHtml(S) {
  const mat = BY_ID[S.matId] || MATERIALS[1];
  if (S.tab === 'tree') return renderTreeTab(S);
  if (S.tab === 'micro') return renderMicroTab(S, mat);
  if (S.tab === 'radar') return renderRadarTab(S, mat);
  if (S.tab === 'bench_cd') return renderBenchPracticeTab(S, mat);
  if (S.tab === 'forensic') return renderForensicTab(S);
  if (S.tab === 'sheet') return renderSheetTab(S, mat);
  return renderCurveTab(S, mat);
}
