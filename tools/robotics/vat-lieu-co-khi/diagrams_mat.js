// Sơ đồ Kỹ thuật & Kính hiển vi Kim tương 500×: Đồ thị σ–ε 2 chấm A/B + Auto-Scale, Cây Phân loại SGK H3.2–5.2 & 12 Vi cấu trúc (khóa kín Giám định Mù).
import {MATERIALS, BY_ID} from './materials_db.js';
import {tensileState, gianThat, buildStressCurve, forgeState, castState, corrosionState, smartBendState} from './physics.js';

const vn = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n).replace('.', ',') : '—');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

export function stationSummary(S, mat) {
  if (S.station === 'forge') { const fs = forgeState(mat, S.prog, S.tempC); return [fs.verdict, fs.shattered ? 'VỠ VỤN GIÒN (Cấm rèn)' : `Độ dẹt: ${Math.round(fs.flatRatio * 100)}% · ${mat.hardness}`]; }
  if (S.station === 'cast') { const cs = castState(mat, S.prog, S.tempC); return [cs.defect, cs.charred ? 'PHÂN HỦY HÓA THAN' : `Điền khuôn: ${Math.round(cs.fill * 100)}%`]; }
  if (S.station === 'corrode') { const cr = corrosionState(mat, S.prog, S.tempC); return [cr.status, `${cr.hours} giờ · Hao (minh hoạ) ${vn(cr.massLossPct, 1)}%`]; }
  if (S.station === 'smart') { const sm = smartBendState(mat, S.prog, S.tempC); return [sm.note, `${sm.snapped ? 'ĐÃ GÃY GIÒN' : 'Góc uốn ' + vn(sm.angleDeg, 0) + '°'} · ${Math.round(S.tempC)}°C`]; }
  const ts = tensileState(mat, S.prog * 0.24, S.tempC);
  return [ts.phase, `σ = ${ts.broken ? '0 (ĐÃ ĐỨT)' : vn(ts.sigma, 0) + ' MPa'} · ε = ${vn(ts.dispPct, 1)}%`];
}

/** Trục hoành vừa đủ cho mẫu A và các mẫu đang so: 24%, 48%, 96%; có cao su ở máy A thì 750%. */
export const X_MAX = (a, ...b) => (a.isRubber ? 7.5 : [0.24, 0.48, 0.96].find((x) => [a, ...b.filter((m) => !m.isRubber)].every((m) => m.realElongPct / 100 < x)) || 0.96);
export function renderCurveTab(S, mat) {
  const masked = !!(S.mystery && !S.mCase?.solved);
  const softOnly = !S.twin && !S.pinned.length && mat.sigmaU <= 80;
  const maxS = S.zoomSoft || softOnly ? 80 : 960;
  const W = 600, H = 316, x0 = 58, x1 = 576, y0 = 268, y1 = 38;
  const twinOn = !!S.twin && !masked, cmp = BY_ID[S.compareId] || BY_ID.thep_c45;
  const cmpSet = new Set(masked ? [] : S.pinned); if (twinOn) cmpSet.add(cmp.id); cmpSet.delete(mat.id);
  // Trục hoành là độ giãn THẬT. Cao su giãn tới 750% nên có thang riêng; vật liệu khác vẽ trên thang đó chỉ là vạch sát trục đứng.
  const xm = X_MAX(mat, ...[...cmpSet].map((id) => BY_ID[id]).filter(Boolean)), GX = (t) => x0 + t * (x1 - x0), X = (e, m = mat) => x0 + Math.min(1, gianThat(m, e) / xm) * (x1 - x0), Y = (sg) => y0 - (Math.min(sg, maxS) / maxS) * (y0 - y1);
  const gridY = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const val = Math.round(t * maxS), y = y0 - t * (y0 - y1);
    return `<line x1="${x0}" y1="${y.toFixed(1)}" x2="${x1}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-dasharray="${t ? '3 3' : ''}"/><text x="${x0 - 7}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11.5" fill="#64748b">${val}</text>`;
  }).join('');
  const gridX = [0, 0.25, 0.5, 0.75, 1].map((p) => `<line x1="${GX(p).toFixed(1)}" y1="${y1}" x2="${GX(p).toFixed(1)}" y2="${y0}" stroke="#eef2f6"/><text x="${GX(p).toFixed(1)}" y="${y0 + 16}" text-anchor="middle" font-size="11.5" fill="#64748b">${Math.round(p * xm * 100)}%</text>`).join('');
  const drawPath = (m, dashed, anonLabel = '', k = 0) => {
    const pts = buildStressCurve(m, S.tempC, 96).filter(([e]) => gianThat(m, e) <= xm + 1e-9), d = pts.map(([e, sg], i) => `${i ? 'L' : 'M'}${X(e, m).toFixed(1)} ${Y(sg).toFixed(1)}`).join('');
    let tip = [0, 0]; for (const pt of pts) if (pt[1] > 0) tip = pt;
    const col = anonLabel ? '#475569' : m.curveColor, lb = anonLabel || m.short;
    const atRight = X(tip[0], m) > x1 - 115;
    const lx = atRight ? Math.min(x1 - 4, X(tip[0], m) - 6) : Math.max(x0 + 4, X(tip[0], m) + 6);
    const ly = Math.max(y1 + 14, Y(tip[1]) + (atRight ? 15 : -5)) + (mat.isRubber ? k * 14 : 0);
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${dashed ? 2.3 : 3.3}" ${dashed ? 'stroke-dasharray="7 4" opacity="0.85"' : ''}/>`
      + `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${atRight ? 'end' : 'start'}" font-size="11.5" font-weight="700" fill="${col}">${esc(lb)}</text>`;
  };
  const pinnedSvg = [...cmpSet].filter((id) => BY_ID[id]).map((id, k) => drawPath(BY_ID[id], true, '', k)).join('');
  const epsIn = S.station === 'tensile' ? S.prog * 0.24 : 0;
  const tsA = tensileState(mat, epsIn, S.tempC), tsB = tensileState(cmp, epsIn, S.tempC);
  const [headA, valA] = stationSummary(S, mat), [, valB] = stationSummary(S, cmp);
  const titleLabel = masked ? `🕵️ Mẫu Ẩn Danh #${(S.mCase?.idx || 0) + 1} (Đỉnh bền ${mat.sigmaU} MPa)` : `${mat.name} (σbk = ${mat.sigmaU} MPa · ${mat.hardness})`;

  return `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
      <span style="font-size:11.8px;font-weight:700;color:#334155">${esc(titleLabel)}</span>
      <button class="vl-mini ${S.zoomSoft ? 'pri' : ''}" data-a="toggle_zoom_y" title="Phóng đại thang ứng suất 0–80 MPa cho Cao su & Nhựa">🔍 ${S.zoomSoft ? 'Thang 80 MPa (Đang bật)' : 'Phóng mẫu mềm (80 MPa)'}</button>
    </div>
    <svg class="vl-svg" data-maxs="${maxS}" data-xm="${xm}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fffdf8"/><rect x="${x0}" y="${y1}" width="${x1 - x0}" height="${y0 - y1}" fill="#f8fafc"/>
      ${gridY}${gridX}<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="#1e293b" stroke-width="1.7"/><line x1="${x0}" y1="${y1}" x2="${x0}" y2="${y0}" stroke="#1e293b" stroke-width="1.7"/>
      <text x="${x0}" y="23" font-size="12.5" font-weight="700" fill="#16181d">Đồ thị Kéo Ứng suất σ (MPa = N/mm²) – Biến dạng ε (%)</text>
      <text x="${x1}" y="${y0 + 34}" text-anchor="end" font-size="11.5" font-weight="600" fill="#475569">Độ giãn dài ε (0% → ${Math.round(xm * 100)}%)</text>
      ${pinnedSvg}${drawPath(mat, false, masked ? `Mẫu Bí Ẩn #${(S.mCase?.idx || 0) + 1}` : '')}
      ${twinOn ? `<circle id="dotCurveB" cx="${X(tsB.eps, cmp).toFixed(1)}" cy="${Y(tsB.broken ? 0 : tsB.sigma).toFixed(1)}" r="5.5" fill="#fff" stroke="${cmp.curveColor}" stroke-width="3"/>` : ''}
      <circle id="dotCurveA" cx="${X(tsA.eps).toFixed(1)}" cy="${Y(tsA.broken ? 0 : tsA.sigma).toFixed(1)}" r="6" fill="${tsA.broken ? '#dc2626' : '#ea580c'}" stroke="#fff" stroke-width="2"/>
    </svg>
    <div class="vl-metrics">
      <div><small>${masked ? 'TRẠNG THÁI MẪU ẨN DANH' : `MẪU A · ${esc(mat.short.toUpperCase())}`}</small><b id="liveValA" class="mono">${esc(valA)}</b><span id="liveHeadA" style="display:block;font-size:11.5px;color:#475569;margin-top:2px">${esc(headA)}</span></div>
      <div class="hi"><small>${twinOn ? `ĐẤU ĐÔI MẪU B · ${esc(cmp.short.toUpperCase())}` : 'ĐẶC TRƯNG CƠ TÍNH'}</small><b id="liveValB" class="mono">${esc(twinOn ? valB : `σbn = ${mat.sigmaComp} MPa · ${mat.hardness}`)}</b><span style="display:block;font-size:11.5px;color:#475569;margin-top:2px">${twinOn ? 'Đang chịu tải đồng thời trên Máy phải B' : 'Bấm ⚖️ Đấu đôi 3D để so trực tiếp 2 mẫu'}</span></div>
    </div>`;
}

export function renderTreeTab(S) {
  const masked = !!(S.mystery && !S.mCase?.solved);
  const cols = [
    ['1. KL & HỢP KIM (H4.2)', '#dbeafe', '#1d4ed8', ['gang_xam', 'thep_c45', 'thep_inox', 'hop_kim_nhom', 'hop_kim_dong']],
    ['2. PHI KIM LOẠI (H5.2)', '#dcfce7', '#15803d', ['nhua_nhiet_deo', 'nhua_nhiet_ran', 'cao_su']],
    ['3. VẬT LIỆU MỚI (Bài 6)', '#f3e8ff', '#7e22ce', ['nano_cnt', 'composite', 'fgm', 'nitinol']],
  ];
  return `<svg class="vl-svg" viewBox="0 0 660 336" aria-label="Sơ đồ cây phân loại Vật liệu cơ khí Hình 3.2, 4.2, 5.2">
    <rect width="660" height="336" fill="#fffdf8"/>
    <rect x="200" y="10" width="260" height="28" rx="8" fill="#0f172a"/><text x="330" y="29" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">VẬT LIỆU CƠ KHÍ (Hình 3.2 tr.19)</text>
    <path d="M330 38 V50 M114 50 H546 M114 50 V60 M330 50 V60 M546 50 V60" stroke="#334155" stroke-width="1.8" fill="none"/>
    ${cols.map(([title, bg, bd, ids], ci) => {
      const cx = 114 + ci * 216;
      return `<rect x="${cx - 100}" y="60" width="200" height="26" rx="6" fill="${bg}" stroke="${bd}" stroke-width="1.5"/>
        <text x="${cx}" y="77" text-anchor="middle" font-size="11.5" font-weight="800" fill="${bd}">${title}</text>
        ${ids.map((id, ri) => {
          const m = BY_ID[id], y = 96 + ri * 45, onA = !masked && S.matId === id, onB = !masked && S.twin && S.compareId === id;
          return `<g class="vl-tnode" data-mat="${id}" style="cursor:pointer">
            <rect x="${cx - 98}" y="${y}" width="196" height="38" rx="7" fill="${onA ? '#fff7ed' : onB ? '#eff6ff' : '#fff'}" stroke="${onA ? '#ea580c' : onB ? '#2563eb' : '#cbd5e1'}" stroke-width="${onA || onB ? 2.4 : 1.2}"/>
            <circle cx="${cx - 84}" cy="${y + 19}" r="5" fill="${m.badge}"/>
            <text x="${cx - 72}" y="${y + 16}" font-size="11.5" font-weight="700" fill="#0f172a">${esc(m.short)}${onA ? ' [A]' : onB ? ' [B]' : ''}</text>
            <text x="${cx - 72}" y="${y + 31}" font-size="11.5" fill="#475569">${esc(m.id === 'thep_c45' ? '~42 HRC (tôi, ram)' : m.hardness.split(' (')[0])} · ρ=${vn(m.rho, 2)}</text>
          </g>`;
        }).join('')}`;
    }).join('')}
  </svg><div class="vl-fb" style="margin:0">💡 <b>Bấm trực tiếp vào bất kì ô vật liệu nào trên Sơ đồ cây</b> để nạp ngay mẫu đó lên bàn thí nghiệm 3D (đang chọn nạp vào: <b>${S.pickSlot === 'B' ? 'Máy phải B' : 'Máy trái A'}</b>)!</div>`;
}

// Ba tổ chức xem được bằng kính hiển vi quang học có thước 50 μm; FGM vẽ theo bề dày thật 10 mm; còn lại là sơ đồ nguyên tử, phân tử
const THANG = {graphite_flake: '50 μm (500×)', pearlite_ferrite: '50 μm (500×)', carbon_fiber: '50 μm (500×)', fgm_gradient: 'Bề dày thành khoảng 10 mm'};

export function renderMicroTab(S, mat) {
  const masked = !!(S.mystery && !S.mCase?.solved), p = S.prog, T = S.tempC;
  let inner = '', mechNote = '';
  if (mat.microType === 'graphite_flake') {
    inner = [[70, 95, 130, 120], [140, 195, 215, 165], [90, 225, 165, 250], [200, 105, 255, 138], [135, 135, 195, 150]].map(([a, b, c, d]) => `<path d="M${a} ${b} Q${(a + c) / 2} ${b - 18} ${c} ${d}" stroke="#1e293b" stroke-width="6" stroke-linecap="round" fill="none"/>`).join('')
      + (p > 0.03 ? `<path d="M128 122 L145 142 L194 150 L214 166" stroke="#dc2626" stroke-width="${2 + p * 6}" stroke-dasharray="6 3" fill="none"/>` : '');
    mechNote = 'Tấm than chì xẻ nền kim loại gây nứt giòn nhanh → mặt gãy xám, chịu nén cao nhưng cấm rèn.';
  } else if (mat.microType === 'pearlite_ferrite') {
    const sx = 1 + p * 0.42, sy = 1 / Math.sqrt(sx);
    inner = [[105, 115], [165, 105], [220, 125], [120, 175], [185, 170], [235, 190], [140, 235], [205, 235]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${28 * sx}" ry="${24 * sy}" fill="${i % 2 ? '#e2e8f0' : '#cbd5e1'}" stroke="#475569" stroke-width="1.6"/>`).join('');
    mechNote = 'Hạt tinh thể Ferrite – Pearlite trượt dẻo kéo dài đồng bộ → vừa bền vừa dai.';
  } else if (mat.microType === 'austenite_alloy') {
    inner = `<rect x="44" y="64" width="240" height="20" rx="6" fill="#0d9488"/><text x="164" y="78" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">Màng thụ động bảo vệ bề mặt</text>`
      + [[105, 138], [170, 138], [230, 138], [135, 198], [200, 198]].map(([x, y]) => `<polygon points="${x},${y - 24} ${x + 22},${y - 11} ${x + 22},${y + 11} ${x},${y + 24} ${x - 22},${y + 11} ${x - 22},${y - 11}" fill="#ecfeff" stroke="#0f766e" stroke-width="1.8"/>`).join('');
    mechNote = 'Màng oxit thụ động kín khít ngăn acid và muối ăn mòn lõi kim loại.';
  } else if (mat.microType === 'cu_alloy' || mat.microType === 'al_alloy') {
    const isCu = mat.microType === 'cu_alloy';
    inner = Array.from({length: 16}, (_, i) => `<circle cx="${86 + (i % 4) * 52}" cy="${98 + Math.floor(i / 4) * 46}" r="15" fill="${isCu ? '#fef3c7' : '#f1f5f9'}" stroke="${isCu ? '#d97706' : '#0284c7'}" stroke-width="2"/>`).join('');
    mechNote = isCu ? 'Mạng lập phương tâm mặt ánh vàng–đỏ, dẻo dai, dẫn điện/nhiệt cao & ma sát ổ trượt nhỏ.' : 'Mạng tinh thể nhẹ (~2,72 g/cm³), dẫn nhiệt tốt, rất dẻo dễ cán ép.';
  } else if (mat.microType === 'polymer_chain' || mat.microType === 'rubber_elastomer') {
    const isRub = mat.microType === 'rubber_elastomer', amp = Math.max(4, 28 * (1 - Math.min(1, p * 2.0)));
    inner = [110, 165, 220].map((y) => `<path d="M56 ${y} C106 ${y - amp}, 146 ${y + amp}, 174 ${y} C202 ${y - amp}, 232 ${y + amp}, 272 ${y}" stroke="${isRub ? '#16a34a' : '#0891b2'}" stroke-width="4" fill="none"/>`).join('')
      + (isRub ? `<circle cx="146" cy="138" r="5" fill="#eab308"/><circle cx="202" cy="192" r="5" fill="#eab308"/>` : '');
    mechNote = isRub ? 'Cầu lưu huỳnh giữ các cuộn cao phân tử giãn 700–800% rồi tự co đàn hồi về gốc!' : (T >= 220 ? 'Từ 220 °C: các mạch thẳng trượt rời chảy mềm → TÁI CHẾ ĐƯỢC!' : 'Các mạch cao phân tử thẳng lặp lại, cách điện, nhẹ.');
  } else if (mat.microType === 'thermoset_net') {
    const ch = T >= (mat.Tdecomp || 320);
    inner = Array.from({length: 4}, (_, r) => `<line x1="64" y1="${92 + r * 52}" x2="264" y2="${92 + r * 52}" stroke="${ch ? '#1c1917' : '#92400e'}" stroke-width="4"/>`).join('')
      + Array.from({length: 4}, (_, c) => `<line x1="${88 + c * 52}" y1="84" x2="${88 + c * 52}" y2="256" stroke="${ch ? '#1c1917' : '#b45309'}" stroke-width="3.5"/>`).join('');
    mechNote = ch ? 'Quá nhiệt >320 °C: mạng khâu không gian KHÔNG chảy lỏng mà phân hủy hóa than!' : 'Mạng khâu không gian 3D cứng giòn, không thể nóng chảy tái sinh (SGK tr.27).';
  } else if (mat.microType === 'cnt_hex') {
    inner = Array.from({length: 15}, (_, i) => { const x = 78 + (i % 5) * 42, y = 108 + Math.floor(i / 5) * 52; return `<polygon points="${x},${y - 16} ${x + 14},${y - 8} ${x + 14},${y + 8} ${x},${y + 16} ${x - 14},${y + 8} ${x - 14},${y - 8}" fill="none" stroke="#4f46e5" stroke-width="2.2"/><circle cx="${x}" cy="${y - 16}" r="3" fill="#ea580c"/>`; }).join('');
    mechNote = 'Mạng lục giác cỡ nanômét (10⁻⁹ m — Hình 6.2) siêu nhẹ – siêu bền, lớp phủ nano WC cứng ~1400 HV.';
  } else if (mat.microType === 'carbon_fiber') {
    inner = [96, 134, 172, 210, 244].map((y) => `<rect x="52" y="${y - 8}" width="224" height="16" rx="4" fill="#1e293b"/><line x1="56" y1="${y - 2}" x2="272" y2="${y - 2}" stroke="#94a3b8" stroke-width="2"/>`).join('');
    mechNote = 'Sợi carbon chịu kéo siêu cao (có dẫn điện) liên kết trong nền polymer (cách điện).';
  } else if (mat.microType === 'fgm_gradient') {
    inner = `<defs><linearGradient id="fgmG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="50%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#334155"/></linearGradient></defs><rect x="52" y="74" width="224" height="196" rx="10" fill="url(#fgmG)"/>`
      + Array.from({length: 18}, (_, i) => `<circle cx="${74 + (i % 6) * 36}" cy="${98 + Math.floor(i / 6) * 64}" r="${12 - Math.floor(i / 6) * 3}" fill="${i < 6 ? '#fff' : '#475569'}" opacity="0.7"/>`).join('');
    mechNote = 'Thành phần biến thiên liên tục Gốm 2000 °C → Kim loại trên 10 mm, khử bong tách lớp!';
  } else {
    const hot = T >= (mat.Af || 55), skew = hot ? 0 : Math.round(6 + p * 18);
    inner = Array.from({length: 9}, (_, i) => { const cx = 92 + (i % 3) * 58, cy = 104 + Math.floor(i / 3) * 54, s = (i % 2 ? 1 : -1) * skew; return `<polygon points="${cx - 18 + s},${cy - 18} ${cx + 18 + s},${cy - 18} ${cx + 18 - s},${cy + 18} ${cx - 18 - s},${cy + 18}" fill="${hot ? '#ffedd5' : '#e0f2fe'}" stroke="${hot ? '#ea580c' : '#0284c7'}" stroke-width="2"/>`; }).join('');
    mechNote = hot ? `Đun nước ${Math.round(T)} °C (>55 °C): Mạng lật sang Austenite đối xứng → tự duỗi thẳng!` : `Ở ${Math.round(T)} °C (<55 °C): Mạng Martensite song tinh giữ góc uốn.`;
  }
  const dispTitle = masked ? `🕵️ Mẫu Ẩn Danh #${(S.mCase?.idx || 0) + 1}` : mat.name;
  const dispSub = masked ? 'Đang khóa tên mẫu — hãy quan sát hạt vi mô & thử 4 dụng cụ Giám định!' : `${mat.formula} · ${mat.lesson}`;
  return `<svg class="vl-svg" viewBox="0 0 600 340"><rect width="600" height="340" fill="#fffdf8"/>
    <defs><clipPath id="lens"><circle cx="160" cy="170" r="122"/></clipPath></defs>
    <circle cx="160" cy="170" r="128" fill="#e2e8f0" stroke="#1e293b" stroke-width="3"/><g clip-path="url(#lens)"><rect x="30" y="40" width="260" height="260" fill="#fff"/>${inner}</g>
    ${THANG[mat.microType] ? `<line x1="112" y1="268" x2="208" y2="268" stroke="#16181d" stroke-width="2.5"/>` : ''}<text x="160" y="${THANG[mat.microType] ? 285 : 281}" text-anchor="middle" font-size="11.5" font-weight="700" paint-order="stroke" stroke="#fff" stroke-width="4">${THANG[mat.microType] || 'Sơ đồ cấu trúc, phóng rất lớn'}</text>
    <foreignObject x="310" y="28" width="278" height="300"><div xmlns="http://www.w3.org/1999/xhtml" style="font:500 12.4px/1.45 'Be Vietnam Pro',sans-serif;color:#1e293b">
      <div style="font-size:14.5px;font-weight:800;color:${masked ? '#334155' : mat.badge};margin-bottom:3px">${esc(dispTitle)}</div>
      <div style="font-size:11.6px;font-weight:600;color:#475569;margin-bottom:8px">${esc(dispSub)}</div>
      <p style="margin:0 0 8px"><b>Cấu trúc vi mô:</b> ${esc(masked ? 'Quan sát hình dạng pha tinh thể / mạch phân tử bên kính hiển vi để suy luận nhóm vật liệu.' : mat.microDesc)}</p>
      <p style="margin:0 0 8px;padding:8px 10px;border-radius:10px;background:#f1f5f9"><b>Cơ chế vật lí lúc thử:</b> ${esc(mechNote)}</p>
      <p style="margin:0;color:#475569"><b>Ứng dụng SGK:</b> ${esc(masked ? '(Mở khóa sau khi phá án thành công ở Tab Giám định)' : mat.uses)}</p></div></foreignObject></svg>`;
}
