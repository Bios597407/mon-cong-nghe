// Bảng Kỹ Thuật 4 Tab: Bản vẽ TCVN (tcvn_drawing.js), Sơ đồ Cắt/Góc dao/Phay đĩa/Khoan/Đúc/Hàn (Hình 8.2–8.10, 17.2b), Phế phẩm & A4.
import {STATIONS, TOOL_ANGLES, WELD_JOINTS, FLANGE_STEPS, DEFECT_CASES, computeCutting, PROC_QUIZ} from './process_db.js';
import {renderBlueprintTab} from './tcvn_drawing.js';

const vn = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n).replace('.', ',') : '—');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

function renderVectorsTab(S) {
  const cut = computeCutting(S), info = STATIONS[S.station];
  if (S.station === 'turning') {
    const dx = Math.min(155, S.sd * 88), dy = Math.min(92, S.sng * 52);
    const conePts = S.sng > 0.03 && S.sd > 0.03 ? '22,108 140,108 196,126 196,166 140,184 22,184' : '22,108 196,108 196,184 22,184';
    return `<svg class="vl-svg" viewBox="0 0 600 320">
      <defs><marker id="vArr" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="5" orient="auto"><path d="M0 0 L8 3 L0 6 Z" fill="#e3562a"/></marker></defs>
      <rect width="600" height="320" fill="#fffdf8"/>
      <text x="16" y="22" font-size="13" font-weight="700">Chuyển động Tiện (Hình 8.8) &amp; Các mặt – góc của dao (Hình 17.2b SGK cũ)</text>
      <polygon points="${conePts}" fill="#fed7aa" stroke="#334155" stroke-width="1.8"/>
      <line x1="14" y1="146" x2="210" y2="146" stroke="#475569" stroke-width="1" stroke-dasharray="10 3 2 3"/>
      <path d="M84 94 Q104 76 120 98" fill="none" stroke="#e3562a" stroke-width="2.5" marker-end="url(#vArr)"/>
      <text x="34" y="72" font-size="12" font-weight="700" fill="#e3562a">Phôi quay n=${Math.round(S.rpm)} (Vc=${vn(cut.Vc, 1)} m/ph)</text>
      <line x1="355" y1="216" x2="${(355 - dx).toFixed(1)}" y2="216" stroke="#2563eb" stroke-width="3.4"/>
      <line x1="355" y1="216" x2="355" y2="${(216 - dy).toFixed(1)}" stroke="#16a34a" stroke-width="3.4"/>
      <line x1="355" y1="216" x2="${(355 - dx).toFixed(1)}" y2="${(216 - dy).toFixed(1)}" stroke="#e3562a" stroke-width="3.8" marker-end="url(#vArr)"/>
      <text x="218" y="236" font-size="11.8" font-weight="700" fill="#2563eb">Dọc Sd = ${vn(S.sd, 2)}</text>
      <text x="275" y="155" font-size="11.8" font-weight="700" fill="#16a34a">Ngang Sng = ${vn(S.sng, 2)}</text>
      <text x="208" y="96" font-size="13" font-weight="800" fill="#e3562a">Sch = ${vn(cut.Sch, 2)} mm/vg (${vn(cut.coneDeg, 0)}°)</text>
      <!-- Sơ đồ chuẩn Hình 17.2b: Phôi tròn + Phoi uốn cong + Góc α, β, γ -->
      <rect x="392" y="42" width="196" height="245" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="404" y="61" font-size="11.5" font-weight="700" fill="#1e293b">Hình 17.2b · Góc dao tiện:</text>
      <circle cx="446" cy="156" r="42" fill="#fed7aa" stroke="#334155" stroke-width="1.7"/>
      <path d="M446 126 A30 30 0 0 1 476 156" fill="none" stroke="#e3562a" stroke-width="2" marker-end="url(#vArr)"/>
      <path d="M488 156 Q506 142 504 114 Q514 114 514 142 Q510 156 492 160 Z" fill="#f97316" stroke="#9a3412" stroke-width="1"/>
      <polygon points="488,156 576,179.6 576,208 495.3,208" fill="#cbd5e1" stroke="#1e293b" stroke-width="1.8"/>
      <line x1="488" y1="112" x2="488" y2="225" stroke="#64748b" stroke-width="1" stroke-dasharray="4 3"/>
      <line x1="488" y1="156" x2="576" y2="156" stroke="#64748b" stroke-width="1" stroke-dasharray="4 3"/>
      <text x="424" y="160" font-size="11.5" font-weight="700">Phôi</text><text x="514" y="122" font-size="11.5" font-weight="700" fill="#c2410c">Phoi</text>
      <text x="543" y="170" font-size="11.5" font-weight="700" fill="#15803d">γ=${TOOL_ANGLES.gamma}°</text>
      <text x="512" y="188" font-size="11.5" font-weight="700" fill="#1e293b">β=${TOOL_ANGLES.beta}°</text>
      <text x="491" y="222" font-size="11.5" font-weight="700" fill="#2563eb">α=${TOOL_ANGLES.alpha}°</text>
      <text x="400" y="248" font-size="11.5" fill="#334155">Trước: thoát phoi · Sau: α</text>
      <text x="400" y="266" font-size="11.5" font-weight="700" fill="#e3562a">Chiều sâu cắt t = ${vn(S.depth, 1)} mm</text>
    </svg><div class="vl-metrics"><div><small>TRẠNG THÁI CẮT</small><b>${esc(cut.summary)}</b></div><div class="hi"><small>CẢNH BÁO DAO</small><b>${cut.overload ? 'QUÁ TẢI LỰC CẮT!' : 'Chế độ cắt an toàn'}</b></div></div>`;
  }
  if (S.station === 'milling' || S.station === 'drilling') {
    const teethSvg = Array.from({length: 8}, (_, i) => {
      const a = (i * Math.PI) / 4, x1 = 270 + Math.cos(a) * 66, y1 = 128 + Math.sin(a) * 66;
      const x2 = 270 + Math.cos(a + 0.24) * 52, y2 = 128 + Math.sin(a + 0.24) * 52;
      return `<polygon points="${x1.toFixed(1)},${y1.toFixed(1)} ${(x1 - Math.sin(a) * 10).toFixed(1)},${(y1 + Math.cos(a) * 10).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" fill="#facc15" stroke="#1e293b" stroke-width="1.2"/>`;
    }).join('');
    const tPx = Math.round(14 + S.depth * 4.5);
    const millSvg = `<text x="16" y="24" font-size="13.2" font-weight="700">Sơ đồ Phay nghịch bằng dao phay đĩa (Hình 8.10 SGK tr.44) · mô hình 3D dùng dao phay mặt đầu</text>
      <path d="M72 ${194} H270 Q318 ${194} 334 ${194 - tPx} H532 V266 H72 Z" fill="#bae6fd" stroke="#1e293b" stroke-width="2"/>
      <path d="M72 ${194 - tPx} H334 Q318 194 270 194 H72 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="1" stroke-dasharray="4 3"/>
      <circle cx="270" cy="128" r="56" fill="#94a3b8" stroke="#1e293b" stroke-width="2"/><circle cx="270" cy="128" r="14" fill="#fffdf8" stroke="#1e293b" stroke-width="1.5"/>${teethSvg}
      <path d="M242 58 Q208 72 210 100" fill="none" stroke="#e3562a" stroke-width="2.8" marker-end="url(#mArr)"/><text x="196" y="50" font-size="12.5" font-weight="700" fill="#e3562a">Dao phay đĩa quay n (V=${vn(cut.Vc, 0)} m/ph)</text>
      <line x1="435" y1="234" x2="305" y2="234" stroke="#e3562a" stroke-width="3.5" marker-end="url(#mArr)"/><text x="315" y="254" font-size="12.8" font-weight="700" fill="#e3562a">Phôi tiến S = ${vn(cut.feedMmin, 2)} m/ph</text>
      <line x1="94" y1="${194 - tPx}" x2="94" y2="194" stroke="#16181d" stroke-width="1.3" marker-start="url(#mArr)" marker-end="url(#mArr)"/><text x="104" y="${192 - tPx / 2}" font-size="12.5" font-weight="700">t = ${vn(S.depth, 1)} mm</text>`;
    const drillSvg = `<text x="16" y="24" font-size="13.2" font-weight="700">Thông số chế độ cắt khi Khoan đứng (Hình 8.5 SGK tr.42)</text>
      <path d="M135 140 H232 V214 L295 252 L358 214 V140 H455 V278 H135 Z" fill="#bae6fd" stroke="#1e293b" stroke-width="2"/>
      <polygon points="232,48 358,48 358,204 295,242 232,204" fill="#cbd5e1" stroke="#1e293b" stroke-width="2"/>
      <path d="M232 95 L358 62 M232 142 L358 109 M232 189 L358 156" stroke="#334155" stroke-width="3"/>
      <path d="M376 82 Q295 106 216 82" fill="none" stroke="#2563eb" stroke-width="2.8" marker-end="url(#mArr)"/><text x="386" y="88" font-size="13.5" font-weight="700" fill="#2563eb">Vc = ${vn(cut.Vc, 0)} m/ph</text>
      <line x1="295" y1="242" x2="424" y2="242" stroke="#475569" stroke-width="1"/><line x1="295" y1="252" x2="424" y2="252" stroke="#475569" stroke-width="1"/>
      <line x1="414" y1="216" x2="414" y2="240" stroke="#e3562a" stroke-width="2.5" marker-end="url(#mArr)"/><text x="464" y="247" font-size="13" font-weight="700" fill="#e3562a">S = ${vn(cut.Sd, 2)} mm/vg (118°)</text>`;
    return `<svg class="vl-svg" viewBox="0 0 600 305"><defs><marker id="mArr" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L8 3 L0 6 Z" fill="#e3562a"/></marker></defs><rect width="600" height="305" fill="#fffdf8"/>${S.station === 'milling' ? millSvg : drillSvg}</svg>
      <div class="vl-metrics"><div><small>NGUYÊN LÍ CHUYỂN ĐỘNG</small><b>${esc(info.mainMotion)}</b></div><div class="hi"><small>THÔNG SỐ ĐO</small><b>${esc(cut.summary)}</b></div></div>`;
  }
  if (S.station === 'casting') {
    const fm = S.forgeMode || '';
    const modeBar = `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:4px">`
      + `<button class="vl-mini ${!fm ? 'on' : ''}" data-fmode="">🔥 Đúc khuôn cát (KNTT H8.2)</button>`
      + `<button class="vl-mini ${fm === 'free' ? 'on' : ''}" data-fmode="free">⚒️ Rèn tự do (Cánh Diều H7.5)</button>`
      + `<button class="vl-mini ${fm === 'die' ? 'on' : ''}" data-fmode="die">🗜️ Rèn khuôn (Cánh Diều H7.6)</button></div>`;
    if (fm) {
      const isDie = fm === 'die', ep = Math.max(0, (S.prog - 0.25) / 0.75), hBep = 28 * (1 - 0.45 * ep), rBep = 56 / Math.sqrt(1 - 0.45 * ep); // búa chạm rồi phôi mới bẹp và phình ra
      return `${modeBar}<svg class="vl-svg" viewBox="0 0 600 220"><rect width="600" height="220" fill="#fffdf8"/>
        <text x="18" y="24" font-size="13" font-weight="700">${isDie ? 'Hình 7.6 SGK Cánh Diều tr.33 — Rèn khuôn: biến dạng trong lòng khuôn, chính xác hơn' : 'Hình 7.5 SGK Cánh Diều tr.33 — Rèn tự do: biến dạng ra các hướng, thiết bị đơn giản'}</text>
        <circle cx="62" cy="112" r="26" fill="#94a3b8" stroke="#334155" stroke-width="1.8"/><text x="62" y="162" text-anchor="middle" font-size="11.5" font-weight="700">a) Phôi</text>
        <circle cx="172" cy="112" r="26" fill="#fb923c" stroke="#c2410c" stroke-width="2"/><text x="172" y="162" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">b) Nung nóng</text>
        <rect x="272" y="124" width="108" height="28" rx="3" fill="#334155"/><rect x="${(326 - rBep / 2).toFixed(1)}" y="${(124 - hBep).toFixed(1)}" width="${rBep.toFixed(1)}" height="${hBep.toFixed(1)}" rx="4" fill="#f97316"/>
        ${isDie ? '<path d="M272 124 V104 H284 V124 Z M380 124 V104 H368 V124 Z" fill="#334155"/>' : ''}
        <rect x="${isDie ? 286 : 282}" y="${(124 - hBep - 26 - 18 * Math.max(0, 1 - S.prog / 0.25)).toFixed(1)}" width="${isDie ? 80 : 88}" height="26" rx="3" fill="#64748b" stroke="#0f172a"/><text x="326" y="172" text-anchor="middle" font-size="11.5" font-weight="700">c) Ngoại lực P (${isDie ? 'Lòng khuôn' : 'Đe phẳng'})</text>
        <rect x="448" y="102" width="114" height="${isDie ? 28 : 22}" rx="${isDie ? 8 : 3}" fill="#cbd5e1" stroke="#1e293b" stroke-width="2"/><text x="505" y="162" text-anchor="middle" font-size="11.5" font-weight="700">d) Sản phẩm rèn</text>
      </svg><div class="vl-fb" style="margin:0;font-size:11.6px"><b>Đối sánh Cánh Diều tr.33 &amp; Bài 10 tr.46:</b> Rèn tự do linh hoạt cho đơn chiếc; Rèn khuôn cho năng suất &amp; độ chính xác cao. Dự án <i>Gia công giá treo đồ trang trí</i> (Bài 10 CD): Vạch dấu → Cắt phôi → Dũa biên dạng → Khoan lỗ → Taro/Ghép nối.</div>`;
    }
    return `${modeBar}<svg class="vl-svg" viewBox="0 0 600 280"><defs><marker id="cArr" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="5" orient="auto"><path d="M0 0 L8 3 L0 6 Z" fill="#475569"/></marker></defs>
      <rect width="600" height="280" fill="#fffdf8"/><text x="18" y="25" font-size="13.5" font-weight="700">Sơ đồ Quá trình Đúc gang trong khuôn cát (Hình 8.2 SGK tr.40)</text>
      <rect x="20" y="55" width="155" height="54" rx="6" fill="#dbeafe" stroke="#3b82f6"/><text x="97" y="79" text-anchor="middle" font-size="11.5" font-weight="700">Chuẩn bị mẫu &amp;</text><text x="97" y="96" text-anchor="middle" font-size="11.5" font-weight="700">vật liệu làm khuôn</text>
      <rect x="205" y="55" width="115" height="54" rx="6" fill="#dbeafe" stroke="#3b82f6"/><text x="262" y="86" text-anchor="middle" font-size="12" font-weight="700">Làm khuôn</text>
      <rect x="20" y="165" width="155" height="54" rx="6" fill="#fef3c7" stroke="#d97706"/><text x="97" y="196" text-anchor="middle" font-size="11.5" font-weight="700">Chuẩn bị vật liệu nấu</text>
      <rect x="205" y="165" width="115" height="54" rx="6" fill="#fef3c7" stroke="#d97706"/><text x="262" y="188" text-anchor="middle" font-size="11.5" font-weight="700">Nấu chảy</text><text x="262" y="204" text-anchor="middle" font-size="11.5" font-weight="700">vật liệu</text>
      <rect x="355" y="55" width="105" height="54" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="407" y="86" text-anchor="middle" font-size="12" font-weight="700">Khuôn đúc</text>
      <rect x="488" y="55" width="96" height="54" rx="6" fill="#fde68a" stroke="#b45309"/><text x="536" y="86" text-anchor="middle" font-size="12" font-weight="700">Sản phẩm đúc</text>
      <rect x="488" y="145" width="96" height="62" rx="6" fill="#f1f5f9" stroke="#64748b"/><text x="536" y="172" text-anchor="middle" font-size="11.5">Vật liệu nguội,</text><text x="536" y="188" text-anchor="middle" font-size="11.5">dỡ khuôn</text>
      <path d="M175 82 H203 M320 82 H353 M460 82 H486 M175 192 H203" stroke="#475569" stroke-width="1.8" marker-end="url(#cArr)"/>
      <path d="M320 192 H407 V111" fill="none" stroke="#e3562a" stroke-width="2.2" marker-end="url(#cArr)"/><text x="398" y="214" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">Rót kim loại lỏng vào khuôn</text>
    </svg><div class="vl-fb" style="margin:0;font-size:11.8px"><b>Tổng hợp Bài 7 (tr.37–39):</b> • <i>Không phoi:</i> đúc, rèn, dập, cán, kéo, ép, hàn &nbsp;|&nbsp; • <i>Có phoi:</i> tiện, phay, khoan, doa, mài &nbsp;|&nbsp; • <i>Gia công khác (Hình 7.5):</i> <b>Tia lửa điện (EDM), Tia nước, Siêu âm, Tia Laser</b>.</div>`;
  }
  if (S.station === 'welding') {
    const j = S.weldIdx || 0;
    const jSvg = [
      '<rect x="65" y="10" width="90" height="16" fill="#cbd5e1" stroke="#334155"/><rect x="125" y="26" width="90" height="16" fill="#cbd5e1" stroke="#334155"/><path d="M155 12 Q165 18 155 26 Z" fill="#dc2626"/><path d="M125 26 Q115 34 125 42 Z" fill="#dc2626"/>',
      '<rect x="55" y="20" width="84" height="18" fill="#cbd5e1" stroke="#334155"/><rect x="147" y="20" width="84" height="18" fill="#cbd5e1" stroke="#334155"/><path d="M135 20 Q143 10 151 20 L143 37 Z" fill="#dc2626"/>',
      '<rect x="70" y="34" width="146" height="16" fill="#cbd5e1" stroke="#334155"/><rect x="135" y="4" width="16" height="30" fill="#cbd5e1" stroke="#334155"/><path d="M135 22 L122 34 H135 Z" fill="#dc2626"/><path d="M151 22 L164 34 H151 Z" fill="#dc2626"/>',
      '<rect x="85" y="4" width="16" height="28" fill="#cbd5e1" stroke="#334155"/><rect x="85" y="32" width="111" height="16" fill="#cbd5e1" stroke="#334155"/><path d="M101 20 L113 32 H101 Z" fill="#dc2626"/><path d="M85 25 Q75 32 85 39 L92 32 Z" fill="#dc2626"/>',
      '<rect x="126" y="14" width="16" height="36" fill="#cbd5e1" stroke="#334155"/><rect x="142" y="14" width="16" height="36" fill="#cbd5e1" stroke="#334155"/><path d="M126 14 Q142 2 158 14 Z" fill="#dc2626"/>',
    ][j];
    return `<div class="vl-sheet"><div class="vl-chhead"><span>5 KIỂU LIÊN KẾT HÀN HÌNH 8.4 SGK tr.41 (Bấm chọn để đổi 3D)</span></div>
      <div class="vl-chgrid" style="margin:6px 0">${WELD_JOINTS.map((w, i) => `<button class="vl-chopt ${j === i ? 'ok' : ''}" data-weld="${i}">${esc(w.name)}</button>`).join('')}</div>
      <svg viewBox="0 0 286 58" style="width:100%;max-height:74px;background:#fffdf8;border:1px solid #cbd5e1;border-radius:8px">${jSvg}</svg>
      <div class="vl-fb ok"><b>${esc(WELD_JOINTS[j].name)}:</b> ${esc(WELD_JOINTS[j].desc)}</div>
      <div class="vl-fb" style="font-size:11.8px"><b>Đối sánh Bài 8 (tr.41–42):</b> <b>Hàn hồ quang</b> (nhiệt tia lửa hồ quang) · <b>Hàn hơi/khí</b> (cháy C₂H₂/C₃H₈ + O₂, hàn tấm mỏng Hình 8.3b) · <b>Hàn MAG / TIG</b> (hồ quang trong khí bảo vệ).</div>
      <div class="vl-fb ${cut.overload ? 'bad' : ''}"><b>Cường độ dòng hàn I:</b> ${cut.amp} A · Độ cong vênh nhiệt: <b>${vn(cut.warpDeg, 1)}°</b> — ${esc(cut.summary)}</div></div>`;
  }
  const st = FLANGE_STEPS[S.fStep] || FLANGE_STEPS[0];
  return `<div class="vl-sheet"><h3>${esc(st.name)} (${esc(st.fig)})</h3>
    <div class="vl-fb">• <b>Thiết bị &amp; Dao cắt:</b> ${esc(st.machine)} — <b>${esc(st.tool)}</b> (${esc(st.setup)})</div>
    <div class="vl-fb ok">${esc(st.note)}</div></div>`;
}

function renderDefectTab(S) {
  const st = FLANGE_STEPS[S.fStep] || FLANGE_STEPS[0], df = DEFECT_CASES[S.defectId || 'none'];
  return `<div class="vl-sheet"><div class="vl-chhead"><span>TRÌNH TỰ 8 BƯỚC MẶT BÍCH (BẢNG 9.1 SGK tr.46–47)</span><span>Bước ${st.step}/8</span></div>
    <div style="display:flex;flex-wrap:wrap;gap:5px;margin:6px 0">${FLANGE_STEPS.map((x) => `<button class="vl-mini ${S.fStep === x.step ? 'pri' : ''}" data-fstep="${x.step}">B${x.step}</button>`).join('')}</div>
    <div class="vl-fb" style="margin:0 0 8px"><b>${esc(st.name)}</b> (${esc(st.machine)} · ${esc(st.tool)}): ${esc(st.note)}</div>
    <div class="vl-chhead"><span>🔧 THỬ GÂY LỖI CÔNG NGHỆ ĐỂ XEM PHẾ PHẨM 3D:</span></div>
    <div class="vl-chgrid" style="margin:6px 0">${Object.values(DEFECT_CASES).map((d) => `<button class="vl-chopt ${S.defectId === d.id ? (d.ok ? 'ok' : 'bad') : ''}" data-def="${d.id}">${esc(d.name)}</button>`).join('')}</div>
    <div class="vl-fb ${df.ok ? 'ok' : 'bad'}">${esc(df.msg)}</div></div>`;
}

function renderQuizA4Tab(S) {
  const q = PROC_QUIZ[S.qIdx];
  return `<div class="vl-sheet"><div class="vl-chhead"><span>Câu hỏi Kỹ sư ${S.qIdx + 1}/${PROC_QUIZ.length}</span><div><button class="vl-mini" data-a="q_prev">‹ Trước</button> <button class="vl-mini" data-a="q_next">Sau ›</button></div></div>
    <h3>${esc(q.title)}</h3>
    <div style="display:flex;flex-direction:column;gap:6px;margin:8px 0">${q.options.map((op, i) => `<button class="vl-dopt ${S.qPick === i ? (i === q.ans ? 'ok' : 'bad') : ''}" data-qp="${i}">${['A', 'B', 'C'][i]}. ${esc(op)}</button>`).join('')}</div>
    <div class="vl-fb ${S.qPick === null ? '' : S.qPick === q.ans ? 'ok' : 'bad'}">${S.qPick === null ? 'Chọn đáp án chuẩn theo SGK Công nghệ 11.' : esc(q.explain)}</div>
    <div class="vl-printbox"><span>Bảng 9.1 Mặt bích &amp; Chốt Hình 9.11 (Ø25/Ø20):</span><button class="vl-mini pri" data-a="print_a4">🖨️ Xuất Phiếu Quy Trình A4</button></div></div>`;
}

/** Chữ số cạnh từng thanh trượt, dùng chung cho lúc vẽ và lúc đang kéo. */
export const soTruot = (S, id) => ({slRpm: `${Math.round(S.rpm)} vg/ph`, slDepth: `${vn(S.depth, 1)} mm`, slSng: `${vn(S.sng, 1)} mm/vg`, slAmp: `${S.amp} A`,
  slSd: S.station === 'milling' && !S.compareMode ? `${vn(computeCutting(S).feedMmin, 2)} m/ph` : S.station === 'drilling' ? `${vn(computeCutting(S).Sd, 2)} mm/vg` : `${vn(S.sd, 1)} mm/vg`})[id];

export function renderStationSliders(S) {
  if (S.compareMode || S.station === 'turning') {
    return `<div class="vl-slgrid">
      <label class="vl-slrow"><span>Tốc độ n</span><input type="range" id="slRpm" min="200" max="1800" step="50" value="${Math.round(S.rpm)}"><b>${soTruot(S, 'slRpm')}</b></label>
      <label class="vl-slrow"><span>Sâu cắt t</span><input type="range" id="slDepth" min="5" max="50" value="${Math.round(S.depth * 10)}"><b>${soTruot(S, 'slDepth')}</b></label>
      <label class="vl-slrow"><span>Dọc Sd</span><input type="range" id="slSd" min="0" max="180" value="${Math.round(S.sd * 100)}"><b>${soTruot(S, 'slSd')}</b></label>
      <label class="vl-slrow"><span>Ngang Sng</span><input type="range" id="slSng" min="0" max="180" value="${Math.round(S.sng * 100)}"><b>${soTruot(S, 'slSng')}</b></label></div>`;
  }
  if (S.station === 'milling') {
    return `<div class="vl-slgrid">
      <label class="vl-slrow"><span>Dao n</span><input type="range" id="slRpm" min="200" max="1800" step="50" value="${Math.round(S.rpm)}"><b>${soTruot(S, 'slRpm')}</b></label>
      <label class="vl-slrow"><span>Sâu cắt t</span><input type="range" id="slDepth" min="5" max="50" value="${Math.round(S.depth * 10)}"><b>${soTruot(S, 'slDepth')}</b></label></div>
      <label class="vl-slrow"><span>Bàn tiến S</span><input type="range" id="slSd" min="10" max="180" value="${Math.round(S.sd * 100)}"><b>${soTruot(S, 'slSd')}</b></label>`;
  }
  if (S.station === 'drilling') {
    return `<label class="vl-slrow"><span>Tốc độ n</span><input type="range" id="slRpm" min="200" max="1800" step="50" value="${Math.round(S.rpm)}"><b>${soTruot(S, 'slRpm')}</b></label>
      <label class="vl-slrow"><span>Chạy dao S</span><input type="range" id="slSd" min="5" max="60" value="${Math.round(computeCutting(S).Sd * 100)}"><b>${soTruot(S, 'slSd')}</b></label>`;
  }
  if (S.station === 'casting') {
    return `<div class="vl-slgrid hai">${(S.forgeMode ? [['0.05', '1·Nung nóng'], ['0.25', '2·Búa chạm'], ['0.6', '3·Đang ép'], ['1', '4·Xong']] : [['0.17', '1·Đóng khuôn'], ['0.45', '2·Rót gang'], ['0.76', '3·Đông đặc'], ['0.96', '4·Dỡ khuôn']]).map(([p, lb]) => `<button class="vl-mini" data-cprog="${p}">${lb}</button>`).join('')}</div>`;
  }
  if (S.station === 'welding') {
    return `<label class="vl-slrow"><span>Dòng hàn I</span><input type="range" id="slAmp" min="80" max="250" step="5" value="${S.amp}"><b>${S.amp} A</b></label>
      <div style="display:flex;gap:4px;flex-wrap:wrap">${['1·Chồng', '2·Giáp', '3·Chữ T', '4·Góc', '5·Mép'].map((lb, i) => `<button class="vl-mini ${S.weldIdx === i ? 'pri' : ''}" data-weld="${i}">${lb}</button>`).join('')}</div>`;
  }
  return `<div style="display:flex;gap:5px;align-items:center"><button class="vl-mini" data-a="fl_prev">‹ Bước trước</button><b style="font-size:12px;flex:1;text-align:center">Bước ${S.fStep}/8</b><button class="vl-mini" data-a="fl_next">Bước tiếp ›</button></div>
    <label class="vl-slrow"><span>Tốc độ n</span><input type="range" id="slRpm" min="200" max="1800" step="50" value="${Math.round(S.rpm)}"><b>${soTruot(S, 'slRpm')}</b></label>`;
}

export function renderShopPanelHtml(S) {
  if (S.tab === 'vectors') return renderVectorsTab(S);
  if (S.tab === 'defect') return renderDefectTab(S);
  if (S.tab === 'quiz_a4') return renderQuizA4Tab(S);
  return renderBlueprintTab(S);
}
