// Hệ thống Sơ đồ Kỹ thuật & Đồ thị động chuẩn 100% PDF gốc Chương IV: Đồ thị Cam, Điểm hòa vốn, Chu trình 5 pha, H11.2, H13.2–13.3 & H14.3a/b/c (Font >= 11.5px).
import {CAM_PROFILES, evalCamLift, computeFactoryMetrics, flowStage} from './automation_db.js';

const vn = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n).replace('.', ',') : '—');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

export function renderDiagramTab(S) {
  const m = computeFactoryMetrics(S), p = S.prog || 0;
  if (S.compareMode) {
    const xLot = 68 + ((m.lot - 200) / 19800) * 260;
    const yFn = (cost) => Math.max(58, Math.min(228, 228 - ((cost - 80) / 700) * 165));
    const h0 = 120 + m.batches * 45 + 200 * 0.010, h1 = 120 + m.batches * 45 + 20000 * 0.010;
    const s0 = 140 + m.batches * 2 + 200 * 0.030, s1 = 140 + m.batches * 2 + 20000 * 0.030;
    const softWins = m.softCostM < m.hardCostM, hoa = Math.abs(m.softCostM - m.hardCostM) < 1;
    return `<svg class="vl-svg" viewBox="0 0 680 315" aria-label="Đồ thị Kinh tế Đối sánh Tự động Cứng và Tự động Mềm, số liệu giả định">
      <rect width="680" height="315" fill="#fffdf8"/>
      <text x="16" y="23" font-size="13" font-weight="700">Bài toán Kinh tế – Kỹ thuật: Tự động Cứng (Cam) vs Tự động Mềm (Robot–CNC)</text>
      <line x1="68" y1="228" x2="346" y2="228" stroke="#334155" stroke-width="1.5"/><line x1="68" y1="54" x2="68" y2="236" stroke="#334155" stroke-width="1.5"/>
      <line x1="68" y1="${yFn(h0).toFixed(1)}" x2="328" y2="${yFn(h1).toFixed(1)}" stroke="#ea580c" stroke-width="2.8"/>
      <line x1="68" y1="${yFn(s0).toFixed(1)}" x2="328" y2="${yFn(s1).toFixed(1)}" stroke="#2563eb" stroke-width="2.8"/>
      <line x1="${xLot.toFixed(1)}" y1="56" x2="${xLot.toFixed(1)}" y2="228" stroke="#0f172a" stroke-width="1.3" stroke-dasharray="4 3"/>
      <circle cx="${xLot.toFixed(1)}" cy="${yFn(m.hardCostM).toFixed(1)}" r="5" fill="#ea580c"/><circle cx="${xLot.toFixed(1)}" cy="${yFn(m.softCostM).toFixed(1)}" r="5" fill="#2563eb"/>
      <text x="68" y="47" font-size="11.5" font-weight="700" fill="#334155">Tổng chi phí (triệu đ) · Đổi ${m.batches} mẫu</text>
      <text x="206" y="250" text-anchor="middle" font-size="11.5" font-weight="700">Sản lượng N = ${m.lot.toLocaleString('vi-VN')} sp (200 → 20.000)</text>
      <text x="68" y="274" font-size="11.5" font-weight="700" fill="#ea580c">— Cam cứng: ${vn(m.hardCostM, 1)} tr.đ</text>
      <text x="68" y="295" font-size="11.5" font-weight="700" fill="#2563eb">— Robot–CNC mềm: ${vn(m.softCostM, 1)} tr.đ</text>
      <rect x="372" y="46" width="292" height="252" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="386" y="70" font-size="12" font-weight="700" fill="#0f172a">Kết luận Kỹ sư trưởng:</text>
      <text x="386" y="94" font-size="11.5" font-weight="700" fill="${softWins ? '#1d4ed8' : '#c2410c'}">${hoa ? '= HOÀ VỐN: HAI CÁCH NGANG NHAU' : softWins ? '✓ CHỌN DÂY CHUYỀN TỰ ĐỘNG MỀM' : '✓ CHỌN DÂY CHUYỀN TỰ ĐỘNG CỨNG'}</text>
      <text x="386" y="118" font-size="11.5" fill="#334155">• Đổi mẫu Cam cứng: ~${m.prod.camChangeMin} phút/lần</text>
      <text x="386" y="138" font-size="11.5" fill="#334155">• Nạp chương trình: ${vn(m.prod.cncChangeMin, 1)} phút (chưa kể đồ gá)</text>
      <line x1="386" y1="154" x2="648" y2="154" stroke="#e2e8f0"/>
      <text x="386" y="176" font-size="11.5" fill="#475569">• Dưới điểm hoà vốn (nhiều mẫu, loạt nhỏ):</text>
      <text x="394" y="196" font-size="11.5" font-weight="700" fill="#2563eb">Tự động Mềm có lợi hơn</text>
      <text x="386" y="220" font-size="11.5" fill="#475569">• Trên điểm hoà vốn (1 mẫu, loạt lớn):</text>
      <text x="394" y="240" font-size="11.5" font-weight="700" fill="#ea580c">Tự động Cứng có lợi hơn</text>
      <text x="386" y="274" font-size="11.5" font-weight="700" fill="#15803d">Điểm hoà vốn: N ≈ ${m.breakEvenLot.toLocaleString('vi-VN')} sp (số giả định)</text>
    </svg><div class="vl-metrics"><div><small>CHI PHÍ DỰ TÍNH (${m.lot.toLocaleString('vi-VN')} SP)</small><b>Cứng ${vn(m.hardCostM, 1)} tr · Mềm ${vn(m.softCostM, 1)} tr</b></div>
      <div class="hi"><small>PHƯƠNG ÁN TỐI ƯU</small><b>${hoa ? 'Ngang nhau (đúng điểm hoà vốn)' : softWins ? 'Tự động Mềm (dưới điểm hoà vốn)' : 'Tự động Cứng (trên điểm hoà vốn)'}</b></div></div>`;
  }
  if (S.station === 'cam') {
    const prof = CAM_PROFILES[S.camIdx || 0] || CAM_PROFILES[0];
    const ptsP = [], ptsB = [];
    for (let i = 0; i <= 64; i++) {
      const u = i / 64, x = 58 + u * 312, v = evalCamLift(prof.id, u * Math.PI * 2, m.effSpanDeg);
      ptsP.push(`${x.toFixed(1)},${(228 - v * (m.effLiftMm / 24) * 145).toFixed(1)}`);
      ptsB.push(`${x.toFixed(1)},${(162 - (v - 0.5) * (m.effLiftMm / 24) * 96).toFixed(1)}`);
    }
    const curX = 58 + p * 312, curYP = 228 - evalCamLift(prof.id, p * Math.PI * 2, m.effSpanDeg) * (m.effLiftMm / 24) * 145;
    return `<svg class="vl-svg" viewBox="0 0 680 315" aria-label="Đồ thị hành trình Cơ cấu Cam Hình 12.4">
      <rect width="680" height="315" fill="#fffdf8"/>
      <text x="16" y="23" font-size="13" font-weight="700">Đồ thị Động học Cam (Hình 12.4 SGK tr.61) · ${esc(prof.name)} (H = ${m.effLiftMm} mm, Φ = ${m.effSpanDeg}°)</text>
      <line x1="58" y1="228" x2="380" y2="228" stroke="#334155" stroke-width="1.5"/><line x1="58" y1="64" x2="58" y2="240" stroke="#334155" stroke-width="1.5"/>
      <polyline points="${ptsB.join(' ')}" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3"/>
      <polyline points="${ptsP.join(' ')}" fill="none" stroke="#ea580c" stroke-width="3"/>
      <line id="camCurLine" x1="${curX.toFixed(1)}" y1="68" x2="${curX.toFixed(1)}" y2="228" stroke="#dc2626" stroke-width="1.3" stroke-dasharray="3 3"/>
      <circle id="camCurDot" cx="${curX.toFixed(1)}" cy="${curYP.toFixed(1)}" r="5.5" fill="#dc2626"/>
      <text x="58" y="56" font-size="11.5" font-weight="700" fill="#ea580c">Độ nâng s (mm) — Cam phẳng lò xo hồi vị</text>
      <text id="camThetaTxt" x="214" y="252" text-anchor="middle" font-size="11.5" font-weight="700">Góc quay trục cam θ = ${Math.round(p * 360)}° (0° → 360°)</text>
      <text x="58" y="278" font-size="11.5" fill="#2563eb">- - Đường xanh: rãnh Cam trụ (Hình 12.4b)</text>
      <rect x="394" y="48" width="272" height="248" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="408" y="70" font-size="12" font-weight="700" fill="#1e293b">Khép kín lực cơ cấu Cam:</text>
      <text x="408" y="94" font-size="11.5" fill="#334155">• <tspan font-weight="700">Cam phẳng hở (12.4a):</tspan> bắt buộc</text>
      <text x="416" y="112" font-size="11.5" fill="#334155">có <tspan font-weight="700">lò xo hồi vị</tspan> ép con lăn bám</text>
      <text x="416" y="130" font-size="11.5" fill="#334155">sát biên dạng cam.</text>
      <text x="408" y="154" font-size="11.5" fill="#334155">• <tspan font-weight="700">Cam trụ rãnh chìm (12.4b):</tspan></text>
      <text x="416" y="172" font-size="11.5" fill="#334155">2 thành rãnh cưỡng bức chốt</text>
      <text x="416" y="190" font-size="11.5" fill="#334155">lăn đi–về khác mặt phẳng.</text>
      <line x1="408" y1="206" x2="650" y2="206" stroke="#e2e8f0"/>
      <text x="408" y="228" font-size="11.5" font-weight="700" fill="#b91c1c">Đổi sản phẩm: dừng ~${m.prod.camChangeMin} phút</text>
      <text x="408" y="248" font-size="11.5" fill="#475569">chế tạo &amp; lắp lại cam thép mới!</text>
      <text x="408" y="276" font-size="11.5" font-weight="700" fill="#2563eb">✨ Bấm "Tự thiết kế" chỉnh H &amp; Φ!</text>
    </svg><div class="vl-metrics"><div><small>ĐỘ NÂNG CẦN TỨC THỜI</small><b id="camLiftVal" class="mono">s = ${vn(m.liftNow, 1)} / ${m.effLiftMm} mm (θ = ${Math.round(p * 360)}°)</b></div>
      <div class="hi"><small>BẢN CHẤT BÀI 12</small><b>Biên dạng cơ khí cố định · Linh hoạt thấp</b></div></div>`;
  }
  if (S.station === 'prod_flow') {
    // Khớp 100% nguyên bản Hình 11.2 SGK tr.54 với toàn bộ chữ >= 11.5px rõ nét.
    const rej = !m.interchangeable, stg = flowStage(p, rej);
    const rows = [
      [62, '1. Công nghệ chế tạo phôi (đúc, rèn, dập, hàn,...)', '#fed7aa', true, 126],
      [126, '2. Gia công tạo hình (tiện, phay, mài H11.4,...)', '#bae6fd', true, 190],
      [190, '3. Xử lí và bảo vệ (nhiệt luyện, mạ, sơn, anod,...)', '#bbf7d0', true, 254],
      [288, '4. Lắp ráp sản phẩm (Lắp lẫn hoàn toàn)', '#e9d5ff', true, 352],
      [352, '5. Đóng gói sản phẩm', '#fde68a', false, 380],
    ];
    return `<svg class="vl-svg" data-flowstg="${stg}" viewBox="0 0 680 392" aria-label="Sơ đồ Quá trình sản xuất cơ khí Hình 11.2">
      <defs><marker id="fArr" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="5" orient="auto"><path d="M0 0 L8 3 L0 6 Z" fill="#334155"/></marker></defs>
      <rect width="680" height="392" fill="#fffdf8"/>
      <text x="16" y="21" font-size="13" font-weight="700">Sơ đồ tổng quát Quá trình Sản xuất Cơ khí (Chuẩn Hình 11.2 SGK tr.54)</text>
      <rect x="275" y="28" width="130" height="24" rx="5" fill="#a3e635" stroke="#3f6212" stroke-width="1.2"/>
      <text x="340" y="44" text-anchor="middle" font-size="11.5" font-weight="700">Vật liệu</text>
      <line x1="340" y1="52" x2="340" y2="61" stroke="#334155" stroke-width="1.2" marker-end="url(#fArr)"/>
      <rect class="fl-loai" x="16" y="62" width="98" height="316" rx="8" fill="${rej ? '#fee2e2' : '#cbe7ee'}" stroke="${stg === 6 ? '#ea580c' : rej ? '#dc2626' : '#0284c7'}" stroke-width="${stg === 6 ? 3 : 1.5}"/>
      <text x="54" y="220" text-anchor="middle" font-size="11.5" font-weight="700" fill="${rej ? '#991b1b' : '#0f172a'}" transform="rotate(-90 54 220)">Phế phẩm và phế liệu</text>
      <text x="76" y="220" text-anchor="middle" font-size="11.5" fill="#334155" transform="rotate(-90 76 220)">(Không đạt &amp; không sửa được)</text>
      ${rows.map(([y, lb, col, hasQc, nextY], i) => `<rect class="fl-box" data-fi="${i}" x="164" y="${y}" width="352" height="25" rx="5" fill="${col}" stroke="${stg === i ? '#ea580c' : '#334155'}" stroke-width="${stg === i ? 2.6 : 1.2}"/>
        <text x="340" y="${y + 17}" text-anchor="middle" font-size="11.5" font-weight="700">${lb}</text>
        ${hasQc ? `<polygon ${i === 1 ? 'class="fl-qc"' : ''} points="340,${y + 27} 402,${y + 39} 340,${y + 51} 278,${y + 39}" fill="#bef264" stroke="${stg === 5 && i === 1 ? '#ea580c' : '#3f6212'}" stroke-width="${stg === 5 && i === 1 ? 3 : 1.2}"/>
          <text x="340" y="${y + 43}" text-anchor="middle" font-size="11.5" font-weight="700">Kiểm tra</text>
          <line x1="340" y1="${y + 51}" x2="340" y2="${nextY - 1}" stroke="#334155" stroke-width="1.2" marker-end="url(#fArr)"/>
          <text x="350" y="${y + 61}" font-size="11.5" font-weight="700" fill="#15803d">Đạt</text>
          <line x1="278" y1="${y + 39}" x2="116" y2="${y + 39}" stroke="${rej && i === 1 ? '#dc2626' : '#64748b'}" stroke-width="${rej && i === 1 ? 2.2 : 1.2}" marker-end="url(#fArr)"/>
          <path d="M402 ${y + 39} H566 V${y + 12} H518" fill="none" stroke="#475569" stroke-width="1.2" marker-end="url(#fArr)"/>
          <text x="574" y="${y + 43}" font-size="11.5" fill="#475569">Chưa đạt</text>` : ''}`).join('')}
      <rect x="265" y="255" width="150" height="22" rx="5" fill="#fed7aa" stroke="#9a3412" stroke-width="1.2"/>
      <text x="340" y="270" text-anchor="middle" font-size="11.5" font-weight="700">Chi tiết máy</text>
      <line x1="340" y1="277" x2="340" y2="287" stroke="#334155" stroke-width="1.2" marker-end="url(#fArr)"/>
    </svg><div class="vl-metrics"><div><small>SAI SỐ ĐO ĐƯỢC Ở CỔNG LASER</small><b class="mono">${vn(S.tolMm, 2)} mm (cho phép ±0,05 mm)</b></div>
      <div class="hi"><small>TRẠM LẮP RÁP SỐ 4–5</small><b style="color:${m.interchangeable ? '#15803d' : '#b91c1c'}">${m.interchangeable ? 'Lắp lẫn hoàn toàn tự động!' : 'Không lắp lẫn được, phải loại'}</b></div></div>`;
  }
  if (S.station === 'cps_40') {
    return `<svg class="vl-svg" viewBox="0 0 680 310" aria-label="Sơ đồ CPS và IIoT-BigData-AI Hình 13.2 & 13.3">
      <defs><marker id="iArr" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="5" orient="auto"><path d="M0 0 L8 3 L0 6 Z" fill="#0284c7"/></marker></defs>
      <rect width="680" height="310" fill="#fffdf8"/>
      <text x="16" y="23" font-size="13" font-weight="700">Quy trình Dữ liệu 4.0 (Hình 13.2) &amp; Vòng lặp Vật lí – Không gian mạng CPS (Hình 13.3)</text>
      <rect x="18" y="216" width="276" height="50" rx="8" fill="#bae6fd" stroke="#0284c7" stroke-width="1.6"/>
      <text x="156" y="237" text-anchor="middle" font-size="12" font-weight="700">1. IoT / IIoT (Thu thập dữ liệu)</text><text x="156" y="256" text-anchor="middle" font-size="11.5">Cảm biến nhiệt độ, độ rung, công suất</text>
      <rect x="18" y="136" width="276" height="50" rx="8" fill="#cbd5e1" stroke="#334155" stroke-width="1.6"/>
      <text x="156" y="157" text-anchor="middle" font-size="12" font-weight="700">2. Big Data (Lưu trữ, phân tích)</text><text x="156" y="176" text-anchor="middle" font-size="11.5">Xử lí dữ liệu lớn trạng thái tức thời</text>
      <rect x="18" y="56" width="276" height="50" rx="8" fill="#fecdd3" stroke="#e11d48" stroke-width="1.6"/>
      <text x="156" y="77" text-anchor="middle" font-size="12" font-weight="700">3. AI (Học từ dữ liệu đã có)</text><text x="156" y="96" text-anchor="middle" font-size="11.5">Dự báo bảo trì &amp; Lập lịch AGV thông minh</text>
      <line x1="156" y1="216" x2="156" y2="189" stroke="#0284c7" stroke-width="2.5" marker-end="url(#iArr)"/>
      <line x1="156" y1="136" x2="156" y2="109" stroke="#0284c7" stroke-width="2.5" marker-end="url(#iArr)"/>
      <rect x="312" y="56" width="350" height="210" rx="12" fill="#f0f9ff" stroke="#7dd3fc" stroke-width="1.6"/>
      <text x="487" y="80" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0369a1">Hệ thống CPS Hai chiều (Hình 13.3 tr.66)</text>
      <rect x="328" y="104" width="132" height="70" rx="8" fill="#e2e8f0" stroke="#334155" stroke-width="1.6"/>
      <text x="394" y="134" text-anchor="middle" font-size="11.5" font-weight="700">Máy vật lí</text><text x="394" y="154" text-anchor="middle" font-size="11.5">(Máy thực)</text>
      <rect x="514" y="104" width="132" height="70" rx="8" fill="#cffafe" stroke="#0891b2" stroke-width="1.6" stroke-dasharray="5 3"/>
      <text x="580" y="134" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0e7490">Máy không gian</text><text x="580" y="154" text-anchor="middle" font-size="11.5" fill="#0e7490">mạng (Máy ảo)</text>
      <path d="M462 125 Q487 107 510 125" fill="none" stroke="#0284c7" stroke-width="2.3" marker-end="url(#iArr)"/>
      <path d="M510 155 Q487 173 462 155" fill="none" stroke="#e11d48" stroke-width="2.3" marker-end="url(#iArr)"/>
      <text x="487" y="206" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">${S.dryRunTwin ? '🧪 Đang Chạy Thử Ảo (Dry-Run) trên Digital Twin!' : 'Trao đổi dữ liệu 2 chiều + Mô phỏng VR/AR/CAD-CAM'}</text>
      <text x="487" y="238" text-anchor="middle" font-size="11.5" font-weight="700" fill="${m.aiRisk > 65 ? '#dc2626' : '#15803d'}">${m.aiRisk > 65 ? 'AI CẢNH BÁO ĐỎ: Rẽ nhánh AGV sang làn vàng!' : 'AI Đánh giá: Hệ thống ổn định · Mở Tab SCADA xem sóng!'}</text>
    </svg><div class="vl-metrics"><div><small>THÔNG SỐ IIoT TRỰC TUYẾN</small><b id="cpsLiveTxt" class="mono">${vn(m.powerKw, 1)} kW · ${vn(m.vibMmS, 2)} mm/s · ${m.tempC}°C</b></div>
      <div class="hi"><small>AI DỰ BÁO SỰ CỐ</small><b class="mono" style="color:${m.aiRisk > 65 ? '#b91c1c' : '#15803d'}">Rủi ro: ${m.aiRisk}%</b></div></div>`;
  }
  if (S.station === 'safety_env') {
    const cut = typeof S.workerX === 'number' ? S.workerX <= 0.112 : !!S.intrude;
    return `<svg class="vl-svg" viewBox="0 0 680 305" aria-label="Cảnh báo An toàn Hình 14.3 & Bảo vệ môi trường">
      <rect width="680" height="305" fill="#fffdf8"/>
      <text x="16" y="23" font-size="13" font-weight="700">Nhận diện Biển Cảnh báo Nguy hiểm (Chuẩn Hình 14.3a, b, c SGK tr.69) &amp; Môi trường</text>
      <g transform="translate(18,0)">
        <polygon points="95,44 154,144 36,144" fill="#facc15" stroke="#16181d" stroke-width="3.2" stroke-linejoin="round"/>
        <rect x="64" y="131" width="54" height="5" fill="#16181d"/>
        <path d="M98 94 Q112 84 126 94 Q112 104 98 94 Z" fill="#fff" stroke="#16181d" stroke-width="2.2"/><circle cx="112" cy="94" r="3.5" fill="#16181d"/>
        <path d="M84 131 L104 99 M84 131 L95 92 M84 131 L78 96 M84 131 L68 106 M84 131 L109 112" stroke="#16181d" stroke-width="2"/>
        <text x="95" y="165" text-anchor="middle" font-size="11.5" font-weight="700">H14.3a: Tia văng / bức xạ</text><text x="95" y="183" text-anchor="middle" font-size="11.5" fill="#475569">(chiếu vào mắt khi hàn/mài)</text>
      </g>
      <g transform="translate(44,0)">
        <rect x="224" y="46" width="144" height="98" rx="5" fill="#facc15" stroke="#16181d" stroke-width="3"/>
        <rect x="232" y="52" width="128" height="22" fill="#16181d"/><text x="296" y="68" text-anchor="middle" font-size="12.2" font-weight="800" fill="#facc15">CAUTION</text>
        <rect x="238" y="126" width="116" height="9" fill="#16181d"/><rect x="242" y="106" width="16" height="20" fill="#16181d"/><rect x="334" y="110" width="14" height="16" fill="#16181d"/>
        <line x1="258" y1="115" x2="334" y2="115" stroke="#16181d" stroke-width="4.5"/><circle cx="304" cy="87" r="6" fill="#16181d"/>
        <path d="M300 94 L288 114 L298 122 M296 96 L278 108 M288 114 L274 123 M302 104 L315 92" fill="none" stroke="#16181d" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M268 105 A9 9 0 1 1 268 124" fill="none" stroke="#16181d" stroke-width="1.8"/>
        <text x="296" y="165" text-anchor="middle" font-size="11.5" font-weight="700">H14.3b: Cuốn vào trục quay</text><text x="296" y="183" text-anchor="middle" font-size="11.5" fill="#475569">(trục tiện, khoan, bộ phận quay)</text>
      </g>
      <g transform="translate(72,0)">
        <circle cx="495" cy="95" r="46" fill="#fff" stroke="#dc2626" stroke-width="6.5"/>
        <circle cx="495" cy="95" r="27" fill="#16181d"/><circle cx="495" cy="95" r="8" fill="#fff"/>
        <path d="M495 68 L489 77 L497 83 L491 88" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/>
        <line x1="463" y1="63" x2="527" y2="127" stroke="#dc2626" stroke-width="6.5"/>
        <text x="495" y="165" text-anchor="middle" font-size="11.5" font-weight="700">H14.3c: Cấm đá mài nứt</text><text x="495" y="183" text-anchor="middle" font-size="11.5" fill="#475569">(nguy cơ vỡ văng tốc độ cao)</text>
      </g>
      <rect x="20" y="198" width="640" height="88" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="36" y="220" font-size="12" font-weight="700" fill="#1e293b">Tương tác trực tiếp trên 3D: Nắm kéo Công nhân cắt qua Rèm 6 tia hồng ngoại!</text>
      <text x="36" y="244" font-size="11.5" fill="#334155">• <tspan font-weight="700">Khí thải:</tspan> bụi oxide kim loại, khí CO, NO → Chụp hút + tháp hai lớp (lọc bụi, xúc tác)</text>
      <text x="36" y="266" font-size="11.5" fill="#334155">• <tspan font-weight="700">An toàn Robot:</tspan> Rèm quang ra lệnh dừng ~0,02 s, đặt đủ xa để Robot kịp dừng + mũ, kính PPE</text>
    </svg><div class="vl-metrics"><div><small>CHẤT LƯỢNG KHÔNG KHÍ XƯỞNG</small><b class="mono" style="color:${S.filterOn ? '#15803d' : '#b91c1c'}">${S.filterOn ? 'Đã lọc sạch (AQI 28, số minh hoạ)' : 'Ô NHIỄM CO/NO (AQI 188, số minh hoạ)'}</b></div>
      <div class="hi"><small>RÈM CẢM BIẾN QUANG 6 TIA</small><b style="color:${m.unsafe ? '#b91c1c' : '#15803d'}">${S.guardOn && cut ? 'ĐÃ CẮT TIA → KHÓA DỪNG ROBOT!' : m.unsafe ? 'CẢNH BÁO MẤT AN TOÀN!' : 'Đủ rèm, lọc khí, PPE'}</b></div></div>`;
  }
  const phIdx = p < 0.20 ? 0 : p < 0.38 ? 1 : p < 0.62 ? 2 : p < 0.82 ? 3 : 4;
  return `<svg class="vl-svg" data-robph="${phIdx}" viewBox="0 0 680 300" aria-label="Sơ đồ Chu trình 5 pha Dây chuyền tự động mềm có Robot">
    <defs><marker id="rArr" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="5" orient="auto"><path d="M0 0 L8 3 L0 6 Z" fill="#2563eb"/></marker></defs>
    <rect width="680" height="300" fill="#fffdf8"/>
    <text x="16" y="23" font-size="13" font-weight="700">Chu trình Khép kín 5 Pha trên Dây chuyền Tự động Mềm (Hình 12.2–12.7 &amp; Hình 19.3)</text>
    ${[
      [14, '1. Gắp phôi thô', 'Robot hỗ trợ', '#dbeafe'],
      [146, '2. Nạp vào CNC', 'Mở cửa trượt', '#e0e7ff'],
      [278, '3. Phay số CNC', 'Trục bậc / bích', '#fae8ff'],
      [410, '4. Lấy & Đặt AGV', 'Robot chức năng', '#ffedd5'],
      [542, '5. AGV Chở kho', 'Quét LiDAR 360°', '#dcfce7'],
    ].map(([x, t1, t2, c], i) => `<rect class="rb-box" data-ri="${i}" x="${x}" y="66" width="120" height="74" rx="9" fill="${c}" stroke="${phIdx === i ? '#ea580c' : '#334155'}" stroke-width="${phIdx === i ? 3 : 1.4}"/>
      <text x="${x + 60}" y="95" text-anchor="middle" font-size="11.5" font-weight="700">${t1}</text>
      <text x="${x + 60}" y="117" text-anchor="middle" font-size="11.5" fill="#475569">${t2}</text>
      ${i < 4 ? `<line x1="${x + 120}" y1="103" x2="${x + 144}" y2="103" stroke="#2563eb" stroke-width="2" marker-end="url(#rArr)"/>` : ''}`).join('')}
    <rect x="14" y="168" width="648" height="48" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
    <text id="robPhaseTxt" x="338" y="197" text-anchor="middle" font-size="12" font-weight="700" fill="#92400e">Chương trình G-code: ${esc(m.prod.name)} · Pha hiện tại: ${phIdx + 1}/5 · Năng suất ${m.throughput} sp/h</text>
    <text x="338" y="252" text-anchor="middle" font-size="11.5" font-weight="700" fill="#15803d">Xem dao phay rãnh then trên trục, khoét lỗ mặt bích hoặc phay hốc vỏ hộp trong buồng CNC!</text>
  </svg><div class="vl-metrics"><div><small>NẠP CHƯƠNG TRÌNH MẪU MỚI</small><b class="mono">~0,5 phút, chưa kể đồ gá (Làm lại cam: ~${m.prod.camChangeMin} phút)</b></div>
    <div class="hi"><small>ĐIỀU KHIỂN</small><b>Máy tính điều khiển số, đổi mẫu là đổi chương trình</b></div></div>`;
}
