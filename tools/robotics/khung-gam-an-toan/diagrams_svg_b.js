// Sơ đồ Nguyên lí Kỹ thuật SVG (Trạm 4–6 · viewBox 680x260, mọi chữ >= 11.5px, 0% đè chữ) chuẩn 5 PDF SGK.
import {computeHydBrakeState, computeAirAbsState, computeElecSafetyState} from './kinematics_sim.js';
import {renderSvgPartA} from './diagrams_svg.js';

export function renderChassisSvg(S) {
  if (S.station === 'wheel_tire' || S.station === 'suspension' || S.station === 'steering') return renderSvgPartA(S);
  if (S.station === 'hyd_brake') {
    const hb = computeHydBrakeState(S);
    if (S.hydMode === 'drum_park') {
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ phanh tang trống và phanh đỗ Hình 25.1 Cánh Diều">
        <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H25.2 (4) &amp; CD H25.1 (4–5) — Cơ cấu Phanh Tang trống &amp; Phanh đỗ</text>
        <circle cx="240" cy="134" r="82" fill="#f8fafc" stroke="#334155" stroke-width="4"/>
        <rect x="206" y="76" width="68" height="22" rx="4" fill="#94a3b8" stroke="#334155"/>
        <path d="M192 98 Q170 134 196 184" fill="none" stroke="#d97706" stroke-width="11"/>
        <path d="M288 98 Q310 134 284 184" fill="none" stroke="#d97706" stroke-width="11"/>
        <line x1="196" y1="126" x2="284" y2="126" stroke="#475569" stroke-width="2.5" stroke-dasharray="4 3"/>
        <circle cx="212" cy="186" r="7" fill="#334155"/><circle cx="268" cy="186" r="7" fill="#334155"/>
        <path d="M284 176 L355 204" stroke="#dc2626" stroke-width="3.5"/>
        <text x="372" y="82" font-size="11.5" font-weight="700" fill="#0f172a">• Xi lanh bánh xe (2 pít-tông đẩy bung 2 guốc)</text>
        <text x="372" y="114" font-size="11.5" font-weight="700" fill="#b45309">• Hai guốc &amp; Má phanh ma sát (Bung: ${hb.pct}%)</text>
        <text x="372" y="146" font-size="11.5" font-weight="700" fill="#475569">• Lò xo kéo hồi &amp; Hai chốt tựa cố định</text>
        <text x="372" y="178" font-size="11.5" font-weight="700" fill="${hb.parkOn ? '#dc2626' : '#16a34a'}">• Cần &amp; Cáp phanh đỗ (5): ${hb.parkOn ? 'ĐANG KHÓA CỨNG!' : 'Nhả tự do'}</text>
        <text x="372" y="210" font-size="11.5" fill="#334155">Áp lực dòng B: ${hb.pBBar} bar · Lực ép: ${hb.clampKN} kN</text></svg>`;
    }
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ hệ thống phanh thủy lực 2 dòng Hình 25.3">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H25.3 &amp; CD H25.1 — Phanh Thủy lực 2 dòng Khoang A/B (Bàn đạp ${hb.pct}%)</text>
      <rect x="40" y="64" width="44" height="100" rx="6" fill="#334155"/><text x="62" y="182" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">1. Bàn đạp</text>
      <rect x="116" y="42" width="166" height="28" rx="5" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
      <text x="199" y="60" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">Bình dầu 2 ngăn + Lỗ bù áp</text>
      <rect x="108" y="82" width="182" height="46" rx="6" fill="#f8fafc" stroke="#475569" stroke-width="2"/>
      <rect x="${120 + hb.x1Mm * 0.8}" y="87" width="24" height="36" rx="3" fill="#eab308"/>
      <rect x="${202 + hb.x2Mm * 0.8}" y="87" width="24" height="36" rx="3" fill="#0284c7"/>
      <path d="M172 128 V178 H450" fill="none" stroke="${hb.leakA ? '#94a3b8' : '#ea580c'}" stroke-width="3.5" stroke-dasharray="${hb.leakA ? '6 4' : 'none'}"/>
      <path d="M254 128 V212 H450" fill="none" stroke="#16a34a" stroke-width="3.5"/>
      <rect x="106" y="136" width="186" height="22" rx="4" fill="rgba(255,255,255,0.92)"/>
      <text x="199" y="151" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">2. Xi lanh chính (3: P1 | 4: P2)</text>
      <rect x="450" y="152" width="190" height="40" rx="8" fill="${hb.leakA ? '#fef2f2' : '#fff7ed'}" stroke="${hb.leakA ? '#dc2626' : '#ea580c'}"/>
      <text x="545" y="176" text-anchor="middle" font-size="11.5" font-weight="700" fill="${hb.leakA ? '#dc2626' : '#c2410c'}">Dòng A (Đĩa 9): ${hb.leakA ? 'RÒ RỈ 0 bar!' : `${hb.pABar} bar`}</text>
      <rect x="450" y="196" width="190" height="40" rx="8" fill="#f0fdf4" stroke="#16a34a"/>
      <text x="545" y="220" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">Dòng B (Cứu phanh): ${hb.pBBar} bar</text>
      <text x="170" y="244" font-size="11.5" font-weight="600" fill="#334155">Lực kẹp: ${hb.clampKN} kN · Nhiệt đĩa: ${hb.rotorTempC}°C</text></svg>`;
  }
  if (S.station === 'air_abs') {
    const ab = computeAirAbsState(S);
    if (S.airMode === 'abs_wet') {
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Đường cong bám mặt đường và độ trượt ABS">
        <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT tr.132 &amp; CD tr.116 — Đường cong Hệ số bám μ(λ) &amp; Điều biến ABS (70 km/h ướt)</text>
        <rect x="52" y="44" width="330" height="176" rx="8" fill="#fff" stroke="#cbd5e1"/>
        <rect x="92" y="52" width="54" height="162" fill="rgba(22,163,74,0.12)" stroke="#16a34a" stroke-dasharray="4 3"/>
        <text x="119" y="70" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">ABS 15–20%</text>
        <path d="M58 205 Q102 68 128 74 Q210 92 368 148" fill="none" stroke="#0284c7" stroke-width="3.5"/>
        <circle cx="${ab.absOn ? 118 : 356}" cy="${ab.absOn ? 76 : 144}" r="7" fill="${ab.absOn ? '#16a34a' : '#dc2626'}"/>
        <text x="220" y="238" text-anchor="middle" font-size="11.5" font-weight="600" fill="#475569">Độ trượt λ: 0% (Lăn tự do) → 18% (Đỉnh bám) → 100% (Bó cứng)</text>
        <rect x="404" y="44" width="246" height="82" rx="10" fill="#fef2f2" stroke="#ef4444"/>
        <text x="527" y="72" text-anchor="middle" font-size="12" font-weight="700" fill="#991b1b">Tắt ABS (Bó cứng λ=100%)</text>
        <text x="527" y="98" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b91c1c">Dừng: ${ab.stopDistLock} m · Mất lái ${ab.yawLossDeg || 28}°</text>
        <rect x="404" y="138" width="246" height="82" rx="10" fill="#f0fdf4" stroke="#22c55e"/>
        <text x="527" y="166" text-anchor="middle" font-size="12" font-weight="700" fill="#166534">Bật ABS (Xung 15 Hz · λ=18%)</text>
        <text x="527" y="192" text-anchor="middle" font-size="11.5" font-weight="700" fill="#15803d">Dừng: ${ab.stopDistAbs} m · Giữ lái tránh vật cản!</text></svg>`;
    }
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ nguyên lí hệ thống phanh khí nén 12 chi tiết Hình 25.4">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT Hình 25.4 — Hệ thống Phanh Khí nén 12 chi tiết (Áp bình ${ab.tankBar} · Bầu ${ab.chamberBar} bar)</text>
      <rect x="34" y="64" width="124" height="52" rx="8" fill="#f1f5f9" stroke="#475569" stroke-width="1.8"/>
      <text x="96" y="94" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">1. Máy nén khí</text>
      <rect x="34" y="136" width="124" height="58" rx="8" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/>
      <text x="96" y="168" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">3. 2 Bình chứa (${ab.tankBar}b)</text>
      <rect x="192" y="96" width="136" height="56" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
      <text x="260" y="128" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">4–5. Van PP &amp; Bàn đạp</text>
      <rect x="360" y="48" width="126" height="56" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="1.8"/>
      <text x="423" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#991b1b">7. Bầu màng (${ab.chamberBar}b)</text>
      <circle cx="556" cy="144" r="56" fill="#f8fafc" stroke="#334155" stroke-width="3"/>
      <path d="M524 114 Q508 144 528 178" fill="none" stroke="#d97706" stroke-width="9"/>
      <path d="M588 114 Q604 144 584 178" fill="none" stroke="#d97706" stroke-width="9"/>
      <rect x="548" y="100" width="16" height="22" rx="4" transform="rotate(${ab.sCamDeg} 556 111)" fill="#ea580c"/>
      <text x="556" y="226" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">8. Cam S (${ab.sCamDeg}°) · 9–12. Guốc</text>
      <path d="M96 116 V136 M158 152 L192 124 M328 118 L360 78 M486 76 L548 108" fill="none" stroke="#0284c7" stroke-width="2.5"/>
      <text x="240" y="232" text-anchor="middle" font-size="11.5" font-weight="600" fill="#475569">Lưu ý KNTT tr.134: Khí nén không tự chỉnh khe hở → Chỉnh định kì!</text></svg>`;
  }
  const es = computeElecSafetyState(S);
  if (S.elecMode === 'tablo_50m') {
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Đèn báo Tablo và bài toán 50 m">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">CD H26.4–26.5, Bảng 27.1 &amp; KNTT H25.1 — Đèn báo Tablo &amp; Bài toán 50 m (${es.speedKmh} km/h)</text>
      <rect x="34" y="42" width="194" height="50" rx="8" fill="#fef2f2" stroke="#dc2626"/><text x="131" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#991b1b">ĐỎ: (( ! )) BRAKE / Nước / Đai</text><text x="131" y="82" text-anchor="middle" font-size="11.5" fill="#b91c1c">Nguy hiểm — Dừng xe ngay!</text>
      <rect x="244" y="42" width="194" height="50" rx="8" fill="#fffbeb" stroke="#d97706"/><text x="341" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">VÀNG: ABS / Áp suất lốp</text><text x="341" y="82" text-anchor="middle" font-size="11.5" fill="#b45309">Cần kiểm tra sớm</text>
      <rect x="454" y="42" width="194" height="50" rx="8" fill="#f0fdf4" stroke="#16a34a"/><text x="551" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">XANH: Chiếu gần / Hành trình</text><text x="551" y="82" text-anchor="middle" font-size="11.5" fill="#15803d">Hoạt động bình thường</text>
      <rect x="34" y="112" width="614" height="106" rx="10" fill="#f8fafc" stroke="#94a3b8"/>
      <text x="341" y="134" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Chuỗi Theo dõi (H26.5): Cảm biến → Xử lí tín hiệu → Hiển thị · Chu kì BD xe con: 5.000–10.000 km / 6 tháng</text>
      <rect x="64" y="154" width="${Math.min(260, es.reactM * 7)}" height="22" fill="#f59e0b"/>
      <rect x="${64 + Math.min(260, es.reactM * 7)}" y="154" width="${Math.min(300, es.brakeM * 7)}" height="22" fill="${es.safe50m ? '#16a34a' : '#dc2626'}"/>
      <line x1="414" y1="146" x2="414" y2="188" stroke="#0f172a" stroke-width="2.5" stroke-dasharray="4 3"/>
      <text x="414" y="204" text-anchor="middle" font-size="11.5" font-weight="700" fill="${es.safe50m ? '#166534' : '#dc2626'}">Mốc 50 m (H25.1) · Tổng dừng = ${es.reactM} + ${es.brakeM} = ${es.totalStopM} m</text></svg>`;
  }
  return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ cung cấp điện và khởi động Bendix Hình 26.2 và 30.1">
    <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">CD H26.2 &amp; Sách cũ H30.1 — Cung cấp điện (${es.battV}V) &amp; Khởi động Bendix</text>
    <rect x="38" y="64" width="118" height="60" rx="8" fill="#1e293b"/><text x="97" y="98" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">1. Ắc quy 12V</text>
    <rect x="190" y="64" width="136" height="60" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><text x="258" y="90" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">4. Khóa: ${es.ign}</text><text x="258" y="110" text-anchor="middle" font-size="11.5" fill="#78350f">3. Điều chỉnh điện</text>
    <rect x="360" y="54" width="150" height="80" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/><text x="435" y="84" text-anchor="middle" font-size="11.5" font-weight="700" fill="#991b1b">5–6. Đề &amp; Bendix</text><text x="435" y="108" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b91c1c">${es.bendixEngaged ? 'GÀI BÁNH ĐÀ (8)' : 'RÚT TÁCH TỰ DO'}</text>
    <circle cx="586" cy="96" r="44" fill="#cbd5e1" stroke="#334155" stroke-width="3"/><text x="586" y="100" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">8. Bánh đà</text>
    <rect x="38" y="160" width="602" height="58" rx="10" fill="#e0f2fe" stroke="#0284c7"/>
    <text x="339" y="185" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">2. Máy phát (${es.altCharging ? 'Đang nạp 14,2V' : 'Chờ nổ'}) · H26.3: Đèn pha/cốt, sương mù, xi-nhan, dừng đỗ, Hazard, hậu &amp; phanh, biển số</text>
    <text x="339" y="206" text-anchor="middle" font-size="11.5" fill="#1e293b">Trước khi nổ: Ắc quy cấp điện · Khi động cơ nổ: Máy phát qua bộ ổn áp nạp lại ắc quy &amp; nuôi phụ tải</text></svg>`;
}
