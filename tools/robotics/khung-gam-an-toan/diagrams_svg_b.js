// Sơ đồ Nguyên lí Kỹ thuật SVG (Trạm 4–6 · viewBox 680x260, mọi chữ >= 11.5px, 0% đè chữ) chuẩn 5 PDF SGK & nguyên lý thủy-khí.
import {computeHydBrakeState, computeAirAbsState, computeElecSafetyState} from './kinematics_sim.js';
import {renderSvgPartA} from './diagrams_svg.js';

export function renderChassisSvg(S) {
  if (S.station === 'wheel_tire' || S.station === 'suspension' || S.station === 'steering') return renderSvgPartA(S);
  if (S.station === 'hyd_brake') {
    const hb = computeHydBrakeState(S);
    if (S.hydMode === 'drum_park') {
      const hydR = Math.min(1, hb.pBBar / 90), eff = Math.max(hydR, hb.parkOn ? 1 : 0);
      const piv = eff * 3.1, pOut = hydR * 6.5, stShift = hb.parkOn ? -4.5 : 0, lvRot = hb.parkOn ? 10 : 0;
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ phanh tang trống 360 độ và cơ cấu cần ép phanh đỗ Hình 25.1">
        <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H25.2 (4) &amp; CD H25.1 (4–5) — Tang trống 360° &amp; Đòn bẩy Phanh đỗ cơ khí</text>
        <circle cx="145" cy="138" r="82" fill="#f8fafc" stroke="#334155" stroke-width="8"/>
        <circle cx="145" cy="138" r="76" fill="none" stroke="#94a3b8" stroke-width="1"/>
        <rect x="116" y="76" width="58" height="18" rx="3" fill="#334155"/>
        <rect x="${(136 - pOut).toFixed(1)}" y="79" width="${(18 + pOut * 2).toFixed(1)}" height="12" fill="#22c55e"/>
        <rect x="${(106 - pOut).toFixed(1)}" y="79" width="14" height="12" rx="2" fill="#e2e8f0" stroke="#334155"/>
        <rect x="${(170 + pOut).toFixed(1)}" y="79" width="14" height="12" rx="2" fill="#e2e8f0" stroke="#334155"/>
        <g transform="rotate(${(-piv).toFixed(2)} 123 192)"><path d="M104 90 A70 70 0 0 0 108 186" fill="none" stroke="#64748b" stroke-width="8"/><path d="M97 96 A73.2 73.2 0 0 0 100 180" fill="none" stroke="#d97706" stroke-width="5.5"/></g>
        <g transform="rotate(${piv.toFixed(2)} 167 192)">
          <path d="M186 90 A70 70 0 0 1 182 186" fill="none" stroke="#64748b" stroke-width="8"/>
          <path d="M193 96 A73.2 73.2 0 0 1 190 180" fill="none" stroke="#d97706" stroke-width="5.5"/>
          <line x1="182" y1="100" x2="${(176 - lvRot).toFixed(1)}" y2="164" stroke="#dc2626" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="182" cy="100" r="3.5" fill="#eab308"/>
        </g>
        <rect x="${(103 + stShift).toFixed(1)}" y="124" width="80" height="6" rx="2" fill="#0284c7"/>
        <path d="M106 110 L116 105 L126 115 L136 105 L146 115 L156 105 L166 115 L176 105 L184 110" fill="none" stroke="#475569" stroke-width="2"/>
        <circle cx="123" cy="192" r="6" fill="#ea580c" stroke="#7c2d12" stroke-width="1.5"/><circle cx="167" cy="192" r="6" fill="#ea580c" stroke="#7c2d12" stroke-width="1.5"/>
        <path d="M${(176 - lvRot).toFixed(1)} 164 Q224 202 262 190" fill="none" stroke="${hb.parkOn ? '#dc2626' : '#334155'}" stroke-width="3"/>
        <line x1="262" y1="190" x2="${hb.parkOn ? 282 : 296}" y2="${hb.parkOn ? 156 : 186}" stroke="${hb.parkOn ? '#dc2626' : '#334155'}" stroke-width="5" stroke-linecap="round"/>
        <text x="304" y="64" font-size="11.5" font-weight="700" fill="#0f172a">• Vành trống gang 360°: má ép sát 0,0 mm khi phanh</text>
        <text x="304" y="94" font-size="11.5" font-weight="700" fill="#15803d">• Xi lanh trên: dầu xanh đẩy 2 pít-tông bung đầu guốc</text>
        <text x="304" y="124" font-size="11.5" font-weight="700" fill="#0369a1">• Thanh ngang &amp; Đòn bẩy đỏ bung cơ khí 2 guốc</text>
        <text x="304" y="154" font-size="11.5" font-weight="700" fill="${hb.parkOn ? '#dc2626' : '#475569'}">• Phanh đỗ (5): ${hb.parkOn ? 'ĐANG KÉO CÁP — KHÓA CỨNG!' : 'Đang nhả cáp tự do'}</text>
        <text x="304" y="188" font-size="11.5" font-weight="700" fill="#b45309">Áp dòng B: ${hb.pBBar} bar · Tổng lực ép guốc: ${hb.clampKN} kN</text>
        <text x="304" y="214" font-size="11.5" fill="#334155">${hb.status}</text></svg>`;
    }
    // Trạm 4A ĐÚNG CHIỀU KNTT H25.3 (Phải → Trái): Bàn đạp (1) bên PHẢI đạp sang TRÁI -> Trợ lực -> P1 -> Khoang A -> P2 -> Khoang B -> 4 bánh chéo X bên TRÁI!
    const pedRot = (hb.pedalDeg * 0.72).toFixed(1);
    const p1R = 540 - hb.x1Mm * 2.0, p2R = 466 - hb.x2Mm * 2.0; // P1 rộng 20 + chuôi trái 18 = 38; 540-38-36 = 466!
    const hOilA = hb.leakA ? 4 : 18;
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ phanh thủy lực 2 dòng chéo 4 bánh đúng hướng Phải sang Trái Hình 25.3">
      <text x="340" y="19" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H25.3 — Phanh 2 dòng chéo X (Đạp Phải → Trái ${hb.pct}% · ${hb.portClosed ? 'Đã bịt lỗ bù' : 'Lỗ bù mở'})</text>
      <g transform="rotate(${pedRot} 624 58)">
        <path d="M624 58 L626 104 L646 142" fill="none" stroke="#334155" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="639" y="135" width="20" height="12" rx="3" transform="rotate(-24 649 141)" fill="#ea580c"/>
      </g>
      <circle cx="624" cy="58" r="4.5" fill="#eab308"/>
      <line x1="${(625 - hb.pedalDeg * 0.52).toFixed(1)}" y1="104" x2="594" y2="104" stroke="#475569" stroke-width="3.5"/>
      <text x="636" y="174" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">1. Bàn đạp</text>
      <ellipse cx="574" cy="104" rx="20" ry="34" fill="#e2e8f0" stroke="#334155" stroke-width="2"/>
      <line x1="${(578 - hb.x1Mm * 0.25).toFixed(1)}" y1="72" x2="${(578 - hb.x1Mm * 0.25).toFixed(1)}" y2="136" stroke="#1e293b" stroke-width="3"/>
      <text x="582" y="160" text-anchor="middle" font-size="11.5" font-weight="600" fill="#334155">Trợ lực</text>
      <rect x="404" y="42" width="136" height="26" rx="4" fill="#fef9c3" stroke="#d97706" stroke-width="1.6"/>
      <rect x="406" y="48" width="64" height="18" fill="#f59e0b"/><rect x="474" y="${66 - hOilA}" width="64" height="${hOilA}" fill="#f59e0b"/>
      <line x1="472" y1="44" x2="472" y2="68" stroke="#1e293b" stroke-width="3.5"/>
      <text x="472" y="37" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">Bình dầu 2 ngăn (Vách chắn)</text>
      <line x1="518" y1="68" x2="518" y2="84" stroke="#d97706" stroke-width="3.5"/><line x1="444" y1="68" x2="444" y2="84" stroke="#d97706" stroke-width="3.5"/>
      <rect x="348" y="84" width="204" height="44" rx="6" fill="#f8fafc" stroke="#334155" stroke-width="2"/>
      <rect x="${p2R.toFixed(1)}" y="88" width="${Math.max(2, (p1R - 20) - p2R).toFixed(1)}" height="36" fill="${hb.leakA ? '#f1f5f9' : '#fed7aa'}"/>
      <rect x="352" y="88" width="${Math.max(4, (p2R - 20) - 352).toFixed(1)}" height="36" fill="#bbf7d0"/>
      <rect x="${(p1R - 20).toFixed(1)}" y="88" width="20" height="36" rx="2" fill="#d97706"/><line x1="${(p1R - 19).toFixed(1)}" y1="88" x2="${(p1R - 19).toFixed(1)}" y2="124" stroke="#0f172a" stroke-width="3"/>
      <line x1="${(p1R - 38).toFixed(1)}" y1="106" x2="${(p1R - 20).toFixed(1)}" y2="106" stroke="#334155" stroke-width="5"/>
      <rect x="${(p2R - 20).toFixed(1)}" y="88" width="20" height="36" rx="2" fill="#0284c7"/><line x1="${(p2R - 19).toFixed(1)}" y1="88" x2="${(p2R - 19).toFixed(1)}" y2="124" stroke="#0f172a" stroke-width="3"/>
      <path d="M480 128 V180 H302 M302 180 V102 H262 M302 180 V212 H136" fill="none" stroke="${hb.leakA ? '#94a3b8' : '#ea580c'}" stroke-width="2.8" stroke-dasharray="${hb.leakA ? '5 4' : 'none'}"/>
      <path d="M384 128 V160 H284 M284 160 V62 H136 M284 160 V212 H262" fill="none" stroke="#16a34a" stroke-width="2.8"/>
      <rect x="342" y="132" width="214" height="20" rx="5" fill="rgba(255,255,255,0.92)"/>
      <text x="449" y="146" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">2. Xi lanh kép (4: P2 nổi ← 3: P1 chuôi)</text>
      <rect x="18" y="42" width="118" height="38" rx="6" fill="#f0fdf4" stroke="#16a34a"/><text x="77" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">Trước Trái (B: ${hb.pBBar}b)</text>
      <rect x="144" y="84" width="118" height="38" rx="6" fill="${hb.leakA ? '#fef2f2' : '#fff7ed'}" stroke="${hb.leakA ? '#dc2626' : '#ea580c'}"/><text x="203" y="107" text-anchor="middle" font-size="11.5" font-weight="700" fill="${hb.leakA ? '#dc2626' : '#c2410c'}">Trước Phải (A: ${hb.pABar}b)</text>
      <rect x="18" y="192" width="118" height="38" rx="6" fill="${hb.leakA ? '#fef2f2' : '#fff7ed'}" stroke="${hb.leakA ? '#dc2626' : '#ea580c'}"/><text x="77" y="215" text-anchor="middle" font-size="11.5" font-weight="700" fill="${hb.leakA ? '#dc2626' : '#c2410c'}">Sau Trái (A: ${hb.pABar}b)</text>
      <rect x="144" y="192" width="118" height="38" rx="6" fill="#f0fdf4" stroke="#16a34a"/><text x="203" y="215" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">Sau Phải (B: ${hb.pBBar}b)</text>
      <text x="140" y="156" text-anchor="middle" font-size="11.5" font-weight="700" fill="${hb.leakA ? '#dc2626' : '#0f172a'}">${hb.leakA ? (hb.p1TouchesP2 ? 'Chuôi P1 ĐÃ ĐỤNG P2 → Ép B!' : 'Bàn đạp hẫng: P1 tiến tới P2') : 'Mạch chéo X cân bằng 4 bánh'}</text>
      <text x="480" y="246" text-anchor="middle" font-size="11.5" fill="#334155">Đạp Phải → Trái · Kẹp 2 pít-tông đối xứng · Lực ${hb.clampKN} kN</text></svg>`;
  }
  if (S.station === 'air_abs') {
    const ab = computeAirAbsState(S);
    if (S.airMode === 'abs_wet') {
      const u = Math.max(0, Math.min(1, S.prog ?? 0.60));
      const phaseTxt = u < 0.22 ? 'Đang chạy đà lăn bánh tới Vạch phanh 0 m' : u < 0.90 ? 'Đang phanh gấp &amp; bẻ góc bánh trước né cọc' : 'Đã dừng hẳn (v = 0, ω = 0)';
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Đường cong bám mặt đường và độ trượt ABS">
        <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT tr.132 &amp; CD tr.116 — Đường cong Bám μ(λ) (${ab.speedKmh} km/h ${ab.wet ? 'đường ướt' : 'đường khô'})</text>
        <rect x="46" y="42" width="332" height="172" rx="8" fill="#fff" stroke="#cbd5e1"/>
        <rect x="88" y="50" width="54" height="156" fill="rgba(22,163,74,0.12)" stroke="#16a34a" stroke-dasharray="4 3"/>
        <text x="115" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">ABS 15–20%</text>
        <path d="M54 200 Q98 66 124 72 Q208 90 364 148" fill="none" stroke="#0284c7" stroke-width="3.5"/>
        <circle cx="${ab.absOn ? 115 : 352}" cy="${ab.absOn ? 73 : 144}" r="7.5" fill="${ab.absOn ? '#16a34a' : '#dc2626'}"/>
        <text x="212" y="232" text-anchor="middle" font-size="11.5" font-weight="600" fill="#475569">Độ trượt λ: 0% (Lăn) → 18% (Đỉnh bám) → 100% (Khóa cứng)</text>
        <text x="340" y="251" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">Trạng thái sa bàn (${Math.round(u * 100)}%): ${phaseTxt}</text>
        <rect x="396" y="42" width="258" height="82" rx="10" fill="#fef2f2" stroke="${!ab.absOn ? '#dc2626' : '#fca5a5'}" stroke-width="${!ab.absOn ? 2.6 : 1.2}"/>
        <text x="525" y="66" text-anchor="middle" font-size="11.5" font-weight="700" fill="#991b1b">Tắt ABS: Khóa bánh ω=0 (λ=100%)</text>
        <text x="525" y="88" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b91c1c">Dừng: ${ab.stopDistLock} m · Văng ${ab.yawLossNoAbs}°</text>
        <text x="525" y="109" text-anchor="middle" font-size="11.5" fill="#7f1d1d">Dù bẻ góc bánh trước vẫn trượt đâm cọc!</text>
        <rect x="396" y="132" width="258" height="82" rx="10" fill="#f0fdf4" stroke="${ab.absOn ? '#16a34a' : '#86efac'}" stroke-width="${ab.absOn ? 2.6 : 1.2}"/>
        <text x="525" y="156" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">Bật ABS: Xung 15 Hz · ω(t) ∝ v(t)</text>
        <text x="525" y="178" text-anchor="middle" font-size="11.5" font-weight="700" fill="#15803d">Dừng: ${ab.stopDistAbs} m · Giữ lái tránh cọc!</text>
        <text x="525" y="199" text-anchor="middle" font-size="11.5" fill="#14532d">Bánh dừng quay hẳn ngay khi xe dừng (v=0)</text></svg>`;
    }
    const k = ab.pct / 100, pushX = k * 14, pivS = k * 3.2, pedAng = (-34 + k * 29).toFixed(1), spY = (114 + k * 16).toFixed(1);
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ nguyên lí phanh khí nén 12 chi tiết S-Cam Hình 25.4">
      <text x="340" y="19" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H25.4 — Phanh Khí nén 2 dòng S-Cam 12 CT (Đạp ${ab.pct}% · Bầu ${ab.chamberBar}b · Cam ${ab.sCamDeg}°)</text>
      <rect x="20" y="40" width="104" height="36" rx="6" fill="#f1f5f9" stroke="#475569" stroke-width="1.8"/><text x="72" y="62" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">1. Máy nén khí</text>
      <rect x="18" y="118" width="44" height="36" rx="5" fill="#e2e8f0" stroke="#475569" stroke-width="1.6"/><text x="40" y="140" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">Chia</text>
      <rect x="78" y="98" width="84" height="32" rx="11" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/><text x="120" y="118" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">3. Bình 1</text>
      <rect x="78" y="144" width="84" height="32" rx="11" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/><text x="120" y="164" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">3. Bình 2</text>
      <path d="M72 76 V90 H40 V118 M62 126 H78 M62 154 H78 M162 114 H184 M162 160 H184" fill="none" stroke="#0284c7" stroke-width="2.4"/>
      <text x="246" y="36" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">5. Bàn đạp khí (${ab.pct}%)</text>
      <line x1="196" y1="90" x2="296" y2="90" stroke="#475569" stroke-width="3"/>
      <g transform="rotate(${pedAng} 202 88)"><rect x="200" y="81" width="82" height="8" rx="3" fill="#1e293b"/><rect x="204" y="79" width="76" height="3" rx="1" fill="#ea580c"/></g>
      <circle cx="202" cy="88" r="4.5" fill="#eab308"/>
      <line x1="246" y1="${(72 + k * 14).toFixed(1)}" x2="246" y2="${spY}" stroke="#334155" stroke-width="4.5" stroke-linecap="round"/>
      <rect x="184" y="96" width="124" height="76" rx="7" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
      <rect x="224" y="${spY}" width="44" height="11" rx="3" fill="#ea580c"/>
      <text x="246" y="148" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">4. Van PP 2 dòng</text>
      <text x="246" y="165" text-anchor="middle" font-size="11.5" font-weight="700" fill="${k <= 0.08 ? '#0284c7' : '#16a34a'}">${k <= 0.08 ? '↓ Cửa xả khí mở!' : '→ Mở cấp khí 2 cầu'}</text>
      <path d="M308 114 H336 V68 H356 M308 148 H336 V188 H366" fill="none" stroke="#0284c7" stroke-width="2.6"/>
      <rect x="366" y="172" width="108" height="32" rx="6" fill="#f0f9ff" stroke="#0284c7"/><text x="420" y="192" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">6. Bầu phanh Cầu 2</text>
      <rect x="356" y="46" width="64" height="44" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="1.8"/>
      <line x1="${(372 + pushX).toFixed(1)}" y1="48" x2="${(372 + pushX).toFixed(1)}" y2="88" stroke="#1e293b" stroke-width="4"/>
      <line x1="${(374 + pushX).toFixed(1)}" y1="68" x2="${(542 + pushX * 0.9).toFixed(1)}" y2="68" stroke="#475569" stroke-width="4"/>
      <text x="388" y="106" text-anchor="middle" font-size="11.5" font-weight="700" fill="#991b1b">7. Bầu màng</text>
      <line x1="560" y1="112" x2="${(542 + pushX * 0.9).toFixed(1)}" y2="68" stroke="#ea580c" stroke-width="6" stroke-linecap="round"/>
      <text x="484" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">Tay đòn R_arm</text>
      <circle cx="560" cy="152" r="56" fill="#f8fafc" stroke="#334155" stroke-width="6"/>
      <g transform="rotate(${(-pivS).toFixed(2)} 544 192)"><path d="M532 114 A46 46 0 0 0 536 188" fill="none" stroke="#64748b" stroke-width="7"/><path d="M527 120 A50 50 0 0 0 530 182" fill="none" stroke="#d97706" stroke-width="5"/><circle cx="543" cy="113" r="5" fill="#1e293b"/></g>
      <g transform="rotate(${pivS.toFixed(2)} 576 192)"><path d="M588 114 A46 46 0 0 1 584 188" fill="none" stroke="#64748b" stroke-width="7"/><path d="M593 120 A50 50 0 0 1 590 182" fill="none" stroke="#d97706" stroke-width="5"/><circle cx="577" cy="113" r="5" fill="#1e293b"/></g>
      <ellipse cx="560" cy="113" rx="12" ry="16" transform="rotate(${(28 + ab.sCamDeg * 1.4).toFixed(1)} 560 113)" fill="#eab308" stroke="#854d0e" stroke-width="1.8"/>
      <circle cx="544" cy="192" r="5" fill="#ea580c"/><circle cx="576" cy="192" r="5" fill="#ea580c"/>
      <text x="560" y="222" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">8. Cam S tì 2 con lăn · 11. Trống 360°</text>
      <text x="340" y="248" text-anchor="middle" font-size="11.5" font-weight="600" fill="#475569">${k <= 0.08 ? 'Nhả phanh: khí bầu phanh xả ra cửa đáy van (4) · Chỉnh định kì tay đòn R_arm!' : 'Đang đạp phanh: van (4) đóng cửa xả, mở khí sang 2 cầu · Chỉnh định kì tay đòn R_arm!'}</text></svg>`;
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
