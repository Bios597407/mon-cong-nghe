// Sơ đồ Nguyên lí Kỹ thuật SVG (Trạm 1–3 · viewBox 680x260, mọi chữ >= 11.5px, 0% đè chữ) chuẩn 5 PDF SGK.
import {computeTireState, computeSuspState, computeSteerState} from './kinematics_sim.js';

export function renderSvgPartA(S) {
  if (S.station === 'wheel_tire') {
    const ts = computeTireState(S);
    if (S.wheelMode === 'x_rotate') {
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ đảo lốp chữ X 2 chiều Hình 23.8">
        <defs>
          <marker id="axO" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ea580c"/></marker>
          <marker id="axB" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#0284c7"/></marker>
        </defs>
        <text x="340" y="21" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT Hình 23.8 — Đảo lốp chữ X 2 chiều định kì mỗi 10.000 km</text>
        <path d="M235 52 Q340 36 445 52 L462 72 V202 Q462 216 444 216 H236 Q218 216 218 202 V72 Z" fill="#f8fafc" stroke="#64748b" stroke-width="2"/>
        <path d="M250 78 Q340 66 430 78 L420 104 H260 Z" fill="#dbeafe" stroke="#60a5fa" stroke-width="1.4"/>
        <text x="340" y="61" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0284c7">▲ ĐẦU XE (CẦU TRƯỚC)</text>
        <rect x="184" y="72" width="28" height="48" rx="6" fill="#ea580c"/><rect x="468" y="72" width="28" height="48" rx="6" fill="#0284c7"/>
        <rect x="184" y="156" width="28" height="48" rx="6" fill="#0284c7"/><rect x="468" y="156" width="28" height="48" rx="6" fill="#ea580c"/>
        <path d="M222 100 L458 176" stroke="#ea580c" stroke-width="2.8" marker-start="url(#axO)" marker-end="url(#axO)"/>
        <path d="M458 100 L222 176" stroke="#0284c7" stroke-width="2.8" marker-start="url(#axB)" marker-end="url(#axB)"/>
        <text x="122" y="100" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">Trước Trái ↔</text>
        <text x="558" y="100" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">↔ Trước Phải</text>
        <text x="122" y="184" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">Sau Trái ↔</text>
        <text x="558" y="184" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">↔ Sau Phải</text>
        <text x="340" y="242" text-anchor="middle" font-size="11.5" font-weight="600" fill="#334155">Hoán đổi chéo 2 chiều: Trước Trái ↔ Sau Phải &amp; Trước Phải ↔ Sau Trái giúp 4 lốp mòn đều</text></svg>`;
    }
    const twiCol = ts.wornTwi || ts.bar < 1.85 ? '#dc2626' : '#16a34a';
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Mặt cắt chữ U 7 lớp lốp không săm Hình 23.4">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H23.4 — Mặt cắt chữ U Lốp 7 lớp (${ts.barThuc} bar · Gai ${ts.treadMm} mm · Xăng +${ts.fuelExtraPct}%)</text>
      <path d="M138 192 C110 160 112 96 146 66 Q244 44 342 66 C376 96 378 160 350 192" fill="none" stroke="#1e293b" stroke-width="18" stroke-linecap="round"/>
      <path d="M168 58 Q244 43 320 58" fill="none" stroke="#d97706" stroke-width="7"/>
      <path d="M144 192 C122 160 124 102 154 74 Q244 56 334 74 C364 102 366 160 344 192" fill="none" stroke="#eab308" stroke-width="6"/>
      <path d="M150 192 C131 162 133 108 160 82 Q244 65 328 82 C355 108 357 162 338 192" fill="none" stroke="#475569" stroke-width="4.5"/>
      <polygon points="145,188 134,188 132,158" fill="#ea580c"/><polygon points="343,188 354,188 356,158" fill="#ea580c"/>
      <circle cx="140" cy="193" r="8" fill="#d97706" stroke="#78350f" stroke-width="2"/><circle cx="348" cy="193" r="8" fill="#d97706" stroke="#78350f" stroke-width="2"/>
      <path d="M124 186 V202 H178 L200 220 H288 L310 202 H364 V186" fill="none" stroke="#64748b" stroke-width="7" stroke-linejoin="round"/>
      <rect x="239" y="196" width="10" height="34" rx="2" fill="#eab308" stroke="#854d0e"/>
      <text x="244" y="142" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">Khoang khí nén (${ts.barThuc} bar)</text>
      <text x="244" y="160" text-anchor="middle" font-size="11.5" fill="#475569">Lòng vành trũng &amp; Van (3)</text>
      <text x="396" y="56" font-size="11.5" font-weight="700" fill="#0f172a">1. Hoa lốp &amp; TWI (${ts.treadMm} mm)</text>
      <text x="396" y="80" font-size="11.5" font-weight="700" fill="#b45309">2. Đai thép (chỉ phủ vùng đỉnh)</text>
      <text x="396" y="104" font-size="11.5" font-weight="700" fill="#a16207">3. Các lớp sợi mành (chịu lực chính)</text>
      <text x="396" y="128" font-size="11.5" font-weight="700" fill="#334155">4. Lớp lót trong (kín hơi thay săm)</text>
      <text x="396" y="152" font-size="11.5" font-weight="700" fill="#0f172a">5. Thành bên bảo vệ hông lốp</text>
      <text x="396" y="176" font-size="11.5" font-weight="700" fill="#dc2626">6. Tanh thép &amp; 7. Đệm tanh tam giác</text>
      <text x="392" y="206" font-size="11.5" font-weight="700" fill="${twiCol}">${ts.wornTwi ? 'Mòn TWI 1,6 mm — Thay lốp!' : ts.status} · Thọ −${ts.lifeLossPct}%</text>
      <text x="244" y="248" text-anchor="middle" font-size="11.5" fill="#475569">Vành hợp kim con (H23.3a) vs Vành thép lòng sâu tải (H23.3b)</text></svg>`;
  }
  if (S.station === 'suspension') {
    const sp = computeSuspState(S);
    if (sp.mode === 'damper_cut') {
      const pts = [];
      for (let i = 0; i <= 54; i++) {
        const t = i / 54, y = 165 - Math.exp(-(sp.worn ? 0.5 : 3.6) * t) * Math.cos(t * Math.PI * 6) * 44;
        pts.push(`${370 + t * 276},${y.toFixed(1)}`);
      }
      const isComp = sp.strokeDir === 'compress', py = Math.round(126 - sp.damperStrokeMm * 0.55);
      const resH = Math.round(140 * sp.reserveFill), resY = 216 - resH;
      const dirTxt = isComp ? 'HÀNH TRÌNH NÉN (Đi xuống: dầu ra ống dự trữ)' : 'HÀNH TRÌNH TRẢ (Đi lên: hút dầu, cản mạnh 1,8×)';
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Cắt bổ giảm chấn ống kép và đồ thị tắt dần">
        <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H23.7b &amp; CD tr.118 — Giảm chấn Ống kép · ${dirTxt}</text>
        <rect x="24" y="52" width="144" height="170" rx="8" fill="#f8fafc" stroke="#334155" stroke-width="2.5"/>
        <rect x="27" y="${resY}" width="24" height="${resH}" fill="${sp.worn ? '#cbd5e1' : '#7dd3fc'}"/>
        <rect x="141" y="${resY}" width="24" height="${resH}" fill="${sp.worn ? '#cbd5e1' : '#7dd3fc'}"/>
        <rect x="52" y="60" width="88" height="156" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
        <rect x="54" y="62" width="84" height="${Math.max(8, py - 62)}" fill="${sp.worn ? '#e2e8f0' : (!isComp ? '#fca5a5' : '#bae6fd')}"/>
        <rect x="54" y="${py + 18}" width="84" height="${Math.max(8, 200 - (py + 18))}" fill="${sp.worn ? '#e2e8f0' : (isComp ? '#fdba74' : '#bae6fd')}"/>
        <rect x="89" y="34" width="14" height="${py - 32}" fill="#64748b"/>
        <rect x="56" y="${py}" width="80" height="18" rx="2" fill="#eab308" stroke="#854d0e"/>
        <rect x="72" y="${py}" width="6" height="18" fill="#1e293b"/><rect x="114" y="${py}" width="6" height="18" fill="#1e293b"/>
        <rect x="60" y="202" width="72" height="12" rx="2" fill="#ea580c"/>
        <text x="178" y="74" font-size="11.5" font-weight="700" fill="#0369a1">Đệm khí &amp; Ống dự trữ</text>
        <text x="178" y="102" font-size="11.5" font-weight="700" fill="#0f172a">Ống công tác (đầy dầu)</text>
        <text x="178" y="132" font-size="11.5" font-weight="700" fill="#b45309">Pít-tông (lỗ tiết lưu)</text>
        <text x="178" y="164" font-size="11.5" font-weight="700" fill="${isComp ? '#c2410c' : '#dc2626'}">${isComp ? '↑ Dầu lên · → Ra đáy' : '↓ Dầu xuống · ← Hút về'}</text>
        <text x="178" y="212" font-size="11.5" font-weight="700" fill="#c2410c">Van đáy (Foot Valve)</text>
        <rect x="358" y="52" width="300" height="170" rx="10" fill="#fff" stroke="#cbd5e1"/>
        <text x="508" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="${sp.worn ? '#dc2626' : '#16a34a'}">${sp.worn ? 'XÌ DẦU: Dao động bồng bềnh!' : `TỐT: Tỏa nhiệt ${sp.heatW} W → Tắt nhanh`}</text>
        <line x1="370" y1="165" x2="646" y2="165" stroke="#94a3b8" stroke-dasharray="4 3"/>
        <polyline fill="none" stroke="${sp.worn ? '#dc2626' : '#16a34a'}" stroke-width="3" points="${pts.join(' ')}"/></svg>`;
    }
    const isDep = sp.mode !== 'indep', isAir = sp.mode === 'dep_air';
    const dyL = Math.round(sp.wheelL * 0.85), yWL = 138 - dyL, yWR = 138;
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="So sánh treo độc lập và treo phụ thuộc">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">${isDep ? (isAir ? 'KNTT H23.7a — Treo Phụ thuộc Khí nén + Thanh dẫn hướng' : 'KNTT H23.5b &amp; CD H25.2a — Treo Phụ thuộc Nhíp lá (Cầu cứng)') : 'KNTT H23.5a, H23.6 &amp; CD H25.2b — MacPherson đồng trục + Thanh ổn định (4)'}</text>
      <rect x="84" y="204" width="512" height="14" rx="4" fill="#334155"/>
      <path d="M118 204 Q152 ${204 - Math.max(10, dyL + 6)} 186 204 Z" fill="#d97706"/>
      <rect x="134" y="${yWL}" width="36" height="66" rx="6" fill="#1e293b"/>
      <rect x="510" y="${yWR}" width="36" height="66" rx="6" fill="#1e293b"/>
      ${isDep ? `<line x1="170" y1="${yWL + 33}" x2="510" y2="${yWR + 33}" stroke="#475569" stroke-width="9"/>
        <circle cx="340" cy="${Math.round((yWL + yWR) * 0.5 + 33)}" r="15" fill="#64748b"/>
        <rect x="188" y="62" width="304" height="22" rx="5" transform="rotate(${(-sp.bodyRollDeg).toFixed(1)} 340 73)" fill="#334155"/>
        ${isAir ? `<ellipse cx="220" cy="${Math.round((yWL + 108) * 0.5)}" rx="16" ry="22" fill="#1e293b"/><ellipse cx="460" cy="123" rx="16" ry="22" fill="#1e293b"/><line x1="205" y1="84" x2="465" y2="${yWR + 28}" stroke="#dc2626" stroke-width="3.5"/>`
          : `<path d="M196 90 Q224 ${yWL + 26} 252 90" fill="none" stroke="#475569" stroke-width="6"/><path d="M428 90 Q456 ${yWR + 26} 484 90" fill="none" stroke="#475569" stroke-width="6"/>`}
        <line x1="262" y1="84" x2="236" y2="${yWL + 28}" stroke="#0284c7" stroke-width="5"/><line x1="418" y1="84" x2="444" y2="${yWR + 28}" stroke="#0284c7" stroke-width="5"/>
        <rect x="184" y="104" width="312" height="22" rx="6" fill="rgba(255,255,255,0.92)" stroke="#fecaca"/>
        <text x="340" y="119" text-anchor="middle" font-size="11.5" font-weight="700" fill="#dc2626">Dầm cầu cứng nghiêng ${sp.axleTiltDeg}° · Thân xe nghiêng ${sp.bodyRollDeg}°</text>`
        : `<rect x="200" y="60" width="280" height="20" rx="5" fill="#334155"/><rect x="256" y="80" width="168" height="44" rx="4" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
        <line x1="256" y1="118" x2="174" y2="${yWL + 46}" stroke="#475569" stroke-width="6"/><line x1="424" y1="118" x2="506" y2="${yWR + 46}" stroke="#475569" stroke-width="6"/>
        <line x1="224" y1="74" x2="178" y2="${yWL + 16}" stroke="#0284c7" stroke-width="7"/><line x1="224" y1="74" x2="178" y2="${yWL + 16}" stroke="#ea580c" stroke-width="14" stroke-dasharray="4 4"/>
        <line x1="456" y1="74" x2="502" y2="${yWR + 16}" stroke="#0284c7" stroke-width="7"/><line x1="456" y1="74" x2="502" y2="${yWR + 16}" stroke="#ea580c" stroke-width="14" stroke-dasharray="4 4"/>
        <line x1="205" y1="128" x2="475" y2="128" stroke="#dc2626" stroke-width="4"/>
        <circle cx="276" cy="128" r="5" fill="#0f172a"/><circle cx="404" cy="128" r="5" fill="#0f172a"/>
        <text x="340" y="106" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">Thân xe nghiêng ${sp.bodyRollDeg}°</text>`}
      <text x="340" y="244" text-anchor="middle" font-size="11.5" font-weight="600" fill="#475569">3 bộ phận (H23.6): 1. Đàn hồi (lò xo/nhíp/khí nén) · 2. Giảm chấn · 3. Liên kết &amp; Ổn định</text></svg>`;
  }
  const st = computeSteerState(S), pit = S.steerMode === 'pitman_11';
  // Hình học đồng dạng chuẩn B/L = 1,48/2,65 cho sơ đồ mặt bằng Ackermann 2D (góc tia vuông góc 90,00° với 2 bánh!)
  const yF = 70, Lsvg = 114, yR = yF + Lsvg, Bsvg = Lsvg * st.kBL; // yR = 184, Bsvg = 63.67 px
  const xC = st.raw < -2 ? 430 : st.raw > 2 ? 250 : 340; // Dịch xe lệch phải/trái để hiện trọn giao điểm Tâm O trong khung 680 px!
  const xL = xC - Bsvg * 0.5, xR = xC + Bsvg * 0.5;
  const hasTurn = Math.abs(st.raw) > 1.5;
  const sgn = st.raw < 0 ? -1 : 1;
  const xO = hasTurn ? xC + sgn * (Bsvg * 0.5 + Lsvg / Math.tan((st.degIn * Math.PI) / 180)) : xC;
  const clipRay = (x0, y0) => {
    if (!hasTurn) return [x0, y0];
    if (xO >= 22 && xO <= 658) return [xO, yR];
    const tx = ((xO < 22 ? 22 : 658) - x0) / (xO - x0);
    return [x0 + (xO - x0) * tx, y0 + (yR - y0) * tx];
  };
  const [rxL, ryL] = clipRay(xL, yF), [rxR, ryR] = clipRay(xR, yF);
  const showO = hasTurn && xO >= 22 && xO <= 658;
  const raysSvg = hasTurn ? `<line x1="${xL.toFixed(1)}" y1="${yF}" x2="${rxL.toFixed(1)}" y2="${ryL.toFixed(1)}" stroke="#16a34a" stroke-dasharray="5 3" stroke-width="1.8"/>
    <line x1="${xR.toFixed(1)}" y1="${yF}" x2="${rxR.toFixed(1)}" y2="${ryR.toFixed(1)}" stroke="#16a34a" stroke-dasharray="5 3" stroke-width="1.8"/>
    <line x1="${xL.toFixed(1)}" y1="${yR}" x2="${Math.max(22, Math.min(658, xO)).toFixed(1)}" y2="${yR}" stroke="#16a34a" stroke-dasharray="3 3" stroke-width="1.4"/>
    ${showO ? `<circle cx="${xO.toFixed(1)}" cy="${yR}" r="5.5" fill="#eab308" stroke="#166534" stroke-width="2"/><text x="${xO.toFixed(1)}" y="${yR + 18}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">Tâm O (90°)</text>` : ''}` : '';

  if (pit) {
    // Hình thang lái hội tụ chuẩn 11 chi tiết CD H25.3 + sơ đồ mặt bằng Ackermann 90° bên cạnh
    const aL = st.leftDeg * Math.PI / 180, aR = st.rightDeg * Math.PI / 180, tAng = 0.27;
    const pLx = xL + Math.sin(tAng - aL) * 26, pLy = yF + Math.cos(tAng - aL) * 26;
    const pRx = xR - Math.sin(tAng + aR) * 26, pRy = yF + Math.cos(tAng + aR) * 26;
    const bx = st.raw < -2 ? 32 : 430;
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Hình thang lái 11 chi tiết CD Hình 25.3">
      <text x="340" y="19" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">CD H25.3 — Đòn quay đứng &amp; Hình thang Ackermann 11 CT (δ_trong=${st.degIn}° &gt; δ_ngoài=${st.degOut}°)</text>
      <line x1="${xL.toFixed(1)}" y1="${yR}" x2="${xR.toFixed(1)}" y2="${yR}" stroke="#94a3b8" stroke-width="4"/>
      <rect x="${(xL - 7).toFixed(1)}" y="${yR - 16}" width="14" height="32" rx="3" fill="#475569"/><rect x="${(xR - 7).toFixed(1)}" y="${yR - 16}" width="14" height="32" rx="3" fill="#475569"/>
      <line x1="${xL.toFixed(1)}" y1="${yF}" x2="${xR.toFixed(1)}" y2="${yF}" stroke="#64748b" stroke-width="5"/>
      <line x1="${xL.toFixed(1)}" y1="${yF}" x2="${pLx.toFixed(1)}" y2="${pLy.toFixed(1)}" stroke="#ea580c" stroke-width="3.5"/>
      <line x1="${xR.toFixed(1)}" y1="${yF}" x2="${pRx.toFixed(1)}" y2="${pRy.toFixed(1)}" stroke="#ea580c" stroke-width="3.5"/>
      <line x1="${pLx.toFixed(1)}" y1="${pLy.toFixed(1)}" x2="${pRx.toFixed(1)}" y2="${pRy.toFixed(1)}" stroke="#0284c7" stroke-width="3.5"/>
      <rect x="${(xL + 10).toFixed(1)}" y="${yF + 40}" width="18" height="22" rx="3" fill="#1e293b"/>
      <line x1="${(xL + 19).toFixed(1)}" y1="${yF + 40}" x2="${(xL + 16).toFixed(1)}" y2="${yF}" stroke="#d97706" stroke-width="3"/>
      <circle cx="${(xL + 19).toFixed(1)}" cy="${yF + 82}" r="12" fill="none" stroke="#1e293b" stroke-width="3"/>
      <line x1="${(xL + 19).toFixed(1)}" y1="${yF + 62}" x2="${(xL + 19).toFixed(1)}" y2="${yF + 70}" stroke="#475569" stroke-width="3"/>
      <rect x="${(xL - 8).toFixed(1)}" y="${yF - 18}" width="16" height="36" rx="4" transform="rotate(${st.leftDeg.toFixed(1)} ${xL.toFixed(1)} ${yF})" fill="#1e293b"/>
      <rect x="${(xR - 8).toFixed(1)}" y="${yF - 18}" width="16" height="36" rx="4" transform="rotate(${st.rightDeg.toFixed(1)} ${xR.toFixed(1)} ${yF})" fill="#1e293b"/>
      ${raysSvg}
      <rect x="${bx}" y="38" width="232" height="104" rx="8" fill="rgba(255,255,255,0.92)" stroke="#cbd5e1"/>
      <text x="${bx + 10}" y="58" font-size="11.5" font-weight="700" fill="#0f172a">1–2. Vành &amp; Trục lái · 3. Hộp lái</text>
      <text x="${bx + 10}" y="78" font-size="11.5" font-weight="700" fill="#c2410c">4–6. Đòn đứng, kéo dọc, ngang</text>
      <text x="${bx + 10}" y="98" font-size="11.5" font-weight="700" fill="#0369a1">7–10. Chốt, đòn bên (hội tụ), cầu</text>
      <text x="${bx + 10}" y="122" font-size="11.5" font-weight="700" fill="#166534">B/L = ${st.kBL} · R = ${st.turnRadiusM} m</text>
      <text x="340" y="244" text-anchor="middle" font-size="11.5" fill="#475569">Hai đường vuông góc trục bánh trước cắt chính xác tại Tâm quay tức thời O trên cầu sau</text></svg>`;
  }
  const shiftPx = st.rackShiftMm * 0.22;
  const isL = st.raw < -1 && !st.hpsOff, isR = st.raw > 1 && !st.hpsOff;
  const infoX = st.raw < -2 ? 22 : 458;
  return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ trợ lực lái thủy lực KNTT Hình 24.5 và tâm Ackermann">
    <text x="340" y="19" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H24.5 — Trợ lực Thủy lực (Bơm 1 · Van 3 · Pít-tông 5 · Răng 6–7) &amp; Tâm O</text>
    <line x1="${xL.toFixed(1)}" y1="${yR}" x2="${xR.toFixed(1)}" y2="${yR}" stroke="#94a3b8" stroke-width="4"/>
    <rect x="${(xL - 7).toFixed(1)}" y="${yR - 16}" width="14" height="32" rx="3" fill="#475569"/><rect x="${(xR - 7).toFixed(1)}" y="${yR - 16}" width="14" height="32" rx="3" fill="#475569"/>
    <rect x="${(xC - 56).toFixed(1)}" y="${yF + 14}" width="112" height="18" rx="4" fill="#e2e8f0" stroke="#475569" stroke-width="1.6"/>
    <rect x="${(xC + 2).toFixed(1)}" y="${yF + 16}" width="${Math.max(4, 24 + shiftPx).toFixed(1)}" height="14" fill="${isL ? '#ef4444' : '#93c5fd'}"/>
    <rect x="${(xC + 30 + shiftPx).toFixed(1)}" y="${yF + 16}" width="${Math.max(4, 24 - shiftPx).toFixed(1)}" height="14" fill="${isR ? '#ef4444' : '#93c5fd'}"/>
    <rect x="${(xC + 24 + shiftPx).toFixed(1)}" y="${yF + 15}" width="7" height="16" fill="#eab308"/>
    <circle cx="${(xC - 26).toFixed(1)}" cy="${yF + 23}" r="7" fill="#d97706" stroke="#78350f"/>
    <rect x="${(xC - 34).toFixed(1)}" y="${yF + 34}" width="16" height="18" rx="3" fill="#0284c7"/>
    <circle cx="${(xC - 26).toFixed(1)}" cy="${yF + 74}" r="12" fill="none" stroke="#1e293b" stroke-width="3"/>
    <line x1="${(xC - 26).toFixed(1)}" y1="${yF + 52}" x2="${(xC - 26).toFixed(1)}" y2="${yF + 62}" stroke="#475569" stroke-width="3"/>
    <rect x="${(xL - 8).toFixed(1)}" y="${yF - 18}" width="16" height="36" rx="4" transform="rotate(${st.leftDeg.toFixed(1)} ${xL.toFixed(1)} ${yF})" fill="#1e293b"/>
    <rect x="${(xR - 8).toFixed(1)}" y="${yF - 18}" width="16" height="36" rx="4" transform="rotate(${st.rightDeg.toFixed(1)} ${xR.toFixed(1)} ${yF})" fill="#1e293b"/>
    ${raysSvg}
    <rect x="${infoX}" y="38" width="200" height="96" rx="8" fill="rgba(255,255,255,0.92)" stroke="#cbd5e1"/>
    <text x="${infoX + 10}" y="58" font-size="11.5" font-weight="700" fill="#0f172a">δ_Trái=${st.leftDeg}° · δ_Phải=${st.rightDeg}°</text>
    <text x="${infoX + 10}" y="78" font-size="11.5" font-weight="700" fill="#c2410c">Áp T:${st.pLeftBar}b · P:${st.pRightBar}b</text>
    <text x="${infoX + 10}" y="98" font-size="11.5" font-weight="700" fill="#0369a1">Thanh răng: ${st.rackShiftMm > 0 ? '+' : ''}${st.rackShiftMm} mm</text>
    <text x="${infoX + 10}" y="118" font-size="11.5" font-weight="700" fill="#166534">Lực: ${st.handForceN} N${hasTurn ? ` · R=${st.turnRadiusM} m` : ''}</text>
    <text x="340" y="244" text-anchor="middle" font-size="11.5" fill="#166534">${st.raw < -1 ? 'Rẽ trái → dầu đẩy pít-tông &amp; thanh răng sang PHẢI → 2 bánh xoay TRÁI cắt Tâm O (90°)' : st.raw > 1 ? 'Rẽ phải → dầu đẩy pít-tông &amp; thanh răng sang TRÁI → 2 bánh xoay PHẢI cắt Tâm O (90°)' : 'Đi thẳng → van phân phối cân bằng, dầu tuần hoàn hồi về bơm · Hai bánh song song 0°'}</text></svg>`;
}
