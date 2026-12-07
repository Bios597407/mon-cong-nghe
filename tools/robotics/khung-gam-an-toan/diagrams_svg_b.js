// Sơ đồ Nguyên lí Kỹ thuật SVG (Trạm 4–6 · viewBox 680x260, mọi chữ >= 11.5px, 0% đè chữ) chuẩn 5 PDF SGK.
import {computeHydBrakeState, computeAirAbsState, computeElecSafetyState} from './kinematics_sim.js';
import {renderSvgPartA} from './diagrams_svg.js';

export function renderChassisSvg(S) {
  if (S.station === 'wheel_tire' || S.station === 'suspension' || S.station === 'steering') return renderSvgPartA(S);
  if (S.station === 'hyd_brake') {
    const hb = computeHydBrakeState(S);
    if (S.hydMode === 'drum_park') {
      const piv = Math.min(1, (hb.pBBar / 95) + (hb.parkOn ? 0.65 : 0)) * 5.5;
      const pOut = (hb.pBBar / 95) * 6;
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ phanh tang trống xoay 2 chốt tựa và phanh đỗ Hình 25.1">
        <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H25.2 (4) &amp; CD H25.1 (4–5) — Tang trống xoay 2 chốt tựa &amp; Phanh đỗ</text>
        <circle cx="215" cy="134" r="80" fill="#f8fafc" stroke="#334155" stroke-width="4"/>
        <rect x="184" y="74" width="62" height="20" rx="3" fill="#475569"/>
        <rect x="${(172 - pOut).toFixed(1)}" y="78" width="16" height="12" rx="2" fill="#cbd5e1" stroke="#334155"/>
        <rect x="${(242 + pOut).toFixed(1)}" y="78" width="16" height="12" rx="2" fill="#cbd5e1" stroke="#334155"/>
        <g transform="rotate(${(-piv).toFixed(1)} 192 184)"><path d="M174 88 Q144 134 192 184" fill="none" stroke="#64748b" stroke-width="8"/><path d="M167 98 Q140 134 176 174" fill="none" stroke="#d97706" stroke-width="5"/></g>
        <g transform="rotate(${piv.toFixed(1)} 238 184)"><path d="M256 88 Q286 134 238 184" fill="none" stroke="#64748b" stroke-width="8"/><path d="M263 98 Q290 134 254 174" fill="none" stroke="#d97706" stroke-width="5"/></g>
        <path d="M172 114 L182 108 L192 120 L202 108 L212 120 L222 108 L232 120 L242 108 L258 114" fill="none" stroke="#475569" stroke-width="2"/>
        <circle cx="192" cy="184" r="6.5" fill="#ea580c" stroke="#7c2d12" stroke-width="1.5"/><circle cx="238" cy="184" r="6.5" fill="#ea580c" stroke="#7c2d12" stroke-width="1.5"/>
        <path d="M250 172 Q295 198 336 188" fill="none" stroke="${hb.parkOn ? '#dc2626' : '#334155'}" stroke-width="3"/>
        <line x1="336" y1="188" x2="368" y2="${hb.parkOn ? 156 : 184}" stroke="${hb.parkOn ? '#dc2626' : '#334155'}" stroke-width="5" stroke-linecap="round"/>
        <text x="382" y="72" font-size="11.5" font-weight="700" fill="#0f172a">• Xi lanh bánh xe: 2 pít-tông đẩy bung đỉnh guốc</text>
        <text x="382" y="102" font-size="11.5" font-weight="700" fill="#b45309">• Guốc thép + Má ma sát xoay quanh 2 chốt cam</text>
        <text x="382" y="132" font-size="11.5" font-weight="700" fill="#475569">• Lò xo xoắn hồi vị kéo 2 guốc khép khi nhả</text>
        <text x="382" y="162" font-size="11.5" font-weight="700" fill="${hb.parkOn ? '#dc2626' : '#16a34a'}">• Cần &amp; Cáp phanh đỗ (5): ${hb.parkOn ? 'ĐANG KHÓA CỨNG!' : 'Nhả tự do'}</text>
        <text x="382" y="198" font-size="11.5" fill="#334155">Áp dòng B: ${hb.pBBar} bar · Lực ép: ${hb.clampKN} kN</text></svg>`;
    }
    const p1x = 148 + hb.x1Mm * (hb.leakA ? 1.15 : 0.72), p2x = Math.max(p1x + 28, 224 + hb.x2Mm * 0.72);
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ phanh thủy lực 2 dòng độc lập Khoang A và Khoang B Hình 25.3">
      <text x="340" y="19" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H25.3 &amp; CD H25.1 — Phanh Thủy lực 2 dòng Độc lập A/B (Đạp ${hb.pct}%)</text>
      <rect x="28" y="64" width="24" height="84" rx="5" fill="#334155"/><text x="40" y="166" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">1. Đạp</text>
      <ellipse cx="96" cy="102" rx="28" ry="38" fill="#e2e8f0" stroke="#334155" stroke-width="2"/><line x1="96" y1="68" x2="96" y2="136" stroke="#475569" stroke-width="3" stroke-dasharray="4 2"/>
      <text x="96" y="156" text-anchor="middle" font-size="11.5" font-weight="600" fill="#334155">Trợ lực</text>
      <rect x="144" y="40" width="160" height="24" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
      <text x="224" y="56" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">Bình dầu 2 ngăn + 2 Lỗ bù áp</text>
      <line x1="184" y1="64" x2="184" y2="80" stroke="#d97706" stroke-width="5"/><line x1="264" y1="64" x2="264" y2="80" stroke="#d97706" stroke-width="5"/>
      <rect x="134" y="80" width="184" height="44" rx="6" fill="#f8fafc" stroke="#334155" stroke-width="2"/>
      <rect x="${(p1x + 22).toFixed(1)}" y="84" width="${Math.max(4, p2x - p1x - 22).toFixed(1)}" height="36" fill="${hb.leakA ? '#e2e8f0' : '#fed7aa'}"/>
      <rect x="${(p2x + 22).toFixed(1)}" y="84" width="${Math.max(4, 314 - p2x - 22).toFixed(1)}" height="36" fill="#bbf7d0"/>
      <rect x="${p1x.toFixed(1)}" y="84" width="22" height="36" rx="2" fill="#eab308"/><rect x="${p2x.toFixed(1)}" y="84" width="22" height="36" rx="2" fill="#0284c7"/>
      <line x1="${(p1x + 24).toFixed(1)}" y1="102" x2="${(p2x - 2).toFixed(1)}" y2="102" stroke="#475569" stroke-width="2.5" stroke-dasharray="3 2"/>
      <line x1="${(p2x + 24).toFixed(1)}" y1="102" x2="314" y2="102" stroke="#475569" stroke-width="2.5" stroke-dasharray="3 2"/>
      <text x="226" y="142" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">2. Xi lanh chính (3: P1 · 4: P2 + 2 lò xo)</text>
      <path d="M196 124 V178 H410" fill="none" stroke="${hb.leakA ? '#94a3b8' : '#ea580c'}" stroke-width="3.2" stroke-dasharray="${hb.leakA ? '6 4' : 'none'}"/>
      <path d="M276 124 V222 H410" fill="none" stroke="#16a34a" stroke-width="3.2"/>
      <rect x="410" y="152" width="242" height="44" rx="8" fill="${hb.leakA ? '#fef2f2' : '#fff7ed'}" stroke="${hb.leakA ? '#dc2626' : '#ea580c'}"/>
      <circle cx="436" cy="174" r="14" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><rect x="424" y="162" width="12" height="12" fill="${hb.leakA ? '#94a3b8' : '#ea580c'}"/>
      <text x="546" y="172" text-anchor="middle" font-size="11.5" font-weight="700" fill="${hb.leakA ? '#dc2626' : '#c2410c'}">Dòng A (Đĩa 1): ${hb.leakA ? 'RÒ 0 bar — MỞ!' : `${hb.pABar} bar (Kẹp)`}</text>
      <text x="546" y="188" text-anchor="middle" font-size="11.5" fill="#475569">${hb.leakA ? 'Đĩa A vẫn quay tự do' : 'Kẹp chặt bình thường'}</text>
      <rect x="410" y="202" width="242" height="44" rx="8" fill="#f0fdf4" stroke="#16a34a"/>
      <circle cx="436" cy="224" r="14" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><rect x="424" y="212" width="12" height="12" fill="#16a34a"/>
      <text x="546" y="222" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">Dòng B (Cứu phanh): ${hb.pBBar} bar</text>
      <text x="546" y="238" text-anchor="middle" font-size="11.5" fill="#15803d">Lực kẹp ${hb.clampKN} kN · Nhiệt ${hb.rotorTempC}°C</text></svg>`;
  }
  if (S.station === 'air_abs') {
    const ab = computeAirAbsState(S);
    if (S.airMode === 'abs_wet') {
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Đường cong bám mặt đường và độ trượt ABS">
        <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT tr.132 &amp; CD tr.116 — Đường cong Bám μ(λ) &amp; Điều biến ABS (${ab.speedKmh} km/h ${ab.wet ? 'ướt' : 'khô'})</text>
        <rect x="52" y="44" width="330" height="176" rx="8" fill="#fff" stroke="#cbd5e1"/>
        <rect x="92" y="52" width="54" height="162" fill="rgba(22,163,74,0.12)" stroke="#16a34a" stroke-dasharray="4 3"/>
        <text x="119" y="70" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">ABS 15–20%</text>
        <path d="M58 205 Q102 68 128 74 Q210 92 368 148" fill="none" stroke="#0284c7" stroke-width="3.5"/>
        <circle cx="${ab.absOn ? 118 : 356}" cy="${ab.absOn ? 76 : 144}" r="7" fill="${ab.absOn ? '#16a34a' : '#dc2626'}"/>
        <text x="220" y="238" text-anchor="middle" font-size="11.5" font-weight="600" fill="#475569">Độ trượt λ: 0% (Lăn tự do) → 18% (Đỉnh bám) → 100% (Bó cứng)</text>
        <rect x="404" y="44" width="246" height="82" rx="10" fill="#fef2f2" stroke="#ef4444"/>
        <text x="527" y="72" text-anchor="middle" font-size="12" font-weight="700" fill="#991b1b">Tắt ABS (Bó cứng λ=100%)</text>
        <text x="527" y="98" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b91c1c">Dừng: ${ab.stopDistLock} m · Văng ngang ${ab.yawLossNoAbs}°</text>
        <rect x="404" y="138" width="246" height="82" rx="10" fill="#f0fdf4" stroke="#22c55e"/>
        <text x="527" y="166" text-anchor="middle" font-size="12" font-weight="700" fill="#166534">Bật ABS (Xung 15 Hz · λ=18%)</text>
        <text x="527" y="192" text-anchor="middle" font-size="11.5" font-weight="700" fill="#15803d">Dừng: ${ab.stopDistAbs} m · Đánh lái tránh cọc!</text></svg>`;
    }
    const pushX = (ab.pct / 100) * 14, pivS = (ab.pct / 100) * 5.2;
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ nguyên lí phanh khí nén 12 chi tiết S-Cam Hình 25.4">
      <text x="340" y="19" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H25.4 — Phanh Khí nén S-Cam 12 CT (2 Bình ${ab.tankBar}b · Bầu ${ab.chamberBar}b · Cam ${ab.sCamDeg}°)</text>
      <rect x="26" y="44" width="108" height="40" rx="6" fill="#f1f5f9" stroke="#475569" stroke-width="1.8"/><text x="80" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">1. Máy nén khí</text>
      <rect x="26" y="106" width="108" height="34" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/><text x="80" y="127" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">3. Bình khí 1</text>
      <rect x="26" y="152" width="108" height="34" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/><text x="80" y="173" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">3. Bình khí 2</text>
      <path d="M80 84 V106 M20 123 H26 M20 169 H26 M20 123 V169 M134 123 H178 V116 M134 169 H188 V136" fill="none" stroke="#0284c7" stroke-width="2.4"/>
      <rect x="174" y="88" width="112" height="50" rx="7" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/><text x="230" y="110" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">4–5. Van PP</text><text x="230" y="128" text-anchor="middle" font-size="11.5" fill="#78350f">&amp; Bàn đạp</text>
      <path d="M286 112 H334 V68 H352" fill="none" stroke="#0284c7" stroke-width="2.8"/>
      <rect x="352" y="46" width="66" height="44" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="1.8"/>
      <line x1="${(370 + pushX).toFixed(1)}" y1="48" x2="${(370 + pushX).toFixed(1)}" y2="88" stroke="#1e293b" stroke-width="4"/>
      <line x1="${(372 + pushX).toFixed(1)}" y1="68" x2="${(526 + pushX * 0.8).toFixed(1)}" y2="68" stroke="#475569" stroke-width="4"/>
      <text x="385" y="106" text-anchor="middle" font-size="11.5" font-weight="700" fill="#991b1b">7. Bầu màng</text>
      <line x1="548" y1="112" x2="${(526 + pushX * 0.8).toFixed(1)}" y2="68" stroke="#ea580c" stroke-width="6" stroke-linecap="round"/>
      <text x="470" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">Tay đòn R_arm</text>
      <circle cx="548" cy="150" r="54" fill="#f8fafc" stroke="#334155" stroke-width="3"/>
      <g transform="rotate(${(-pivS).toFixed(1)} 532 188)"><path d="M522 118 Q498 150 532 188" fill="none" stroke="#64748b" stroke-width="7"/><path d="M517 124 Q495 150 524 182" fill="none" stroke="#d97706" stroke-width="4.5"/><circle cx="526" cy="116" r="4.5" fill="#334155"/></g>
      <g transform="rotate(${pivS.toFixed(1)} 564 188)"><path d="M574 118 Q598 150 564 188" fill="none" stroke="#64748b" stroke-width="7"/><path d="M579 124 Q601 150 572 182" fill="none" stroke="#d97706" stroke-width="4.5"/><circle cx="570" cy="116" r="4.5" fill="#334155"/></g>
      <rect x="541" y="102" width="14" height="22" rx="4" transform="rotate(${ab.sCamDeg} 548 113)" fill="#eab308" stroke="#854d0e"/>
      <circle cx="532" cy="188" r="5" fill="#ea580c"/><circle cx="564" cy="188" r="5" fill="#ea580c"/>
      <text x="548" y="224" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">8. Cam S · 9–10. Guốc/Má · 12. Chốt</text>
      <text x="242" y="236" text-anchor="middle" font-size="11.5" font-weight="600" fill="#475569">Lưu ý KNTT tr.134: Khí nén S-Cam không tự chỉnh khe → Chỉnh định kì tay đòn!</text></svg>`;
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
