// Sơ đồ Nguyên lí Kỹ thuật SVG (Trạm 1–3 · viewBox 680x260, mọi chữ >= 11.5px, 0% đè chữ) chuẩn 5 PDF SGK.
import {computeTireState, computeSuspState, computeSteerState} from './kinematics_sim.js';

export function renderSvgPartA(S) {
  if (S.station === 'wheel_tire') {
    const ts = computeTireState(S);
    if (S.wheelMode === 'x_rotate') {
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ đảo lốp chữ X Hình 23.8">
        <defs><marker id="ax" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ea580c"/></marker></defs>
        <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT Hình 23.8 — Quy trình Đảo lốp chữ X định kì mỗi 10.000 km</text>
        <rect x="210" y="54" width="260" height="162" rx="18" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
        <text x="340" y="46" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0284c7">▲ HƯỚNG XE CHẠY (CẦU TRƯỚC)</text>
        <rect x="176" y="70" width="28" height="48" rx="6" fill="#ea580c"/><rect x="476" y="70" width="28" height="48" rx="6" fill="#0284c7"/>
        <rect x="176" y="156" width="28" height="48" rx="6" fill="#16a34a"/><rect x="476" y="156" width="28" height="48" rx="6" fill="#9333ea"/>
        <path d="M210 96 L466 178" stroke="#ea580c" stroke-width="2.6" marker-end="url(#ax)"/>
        <path d="M470 96 L214 178" stroke="#0284c7" stroke-width="2.6" marker-end="url(#ax)"/>
        <text x="120" y="98" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Trước Trái</text>
        <text x="560" y="98" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Trước Phải</text>
        <text x="120" y="184" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Sau Trái</text>
        <text x="560" y="184" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Sau Phải</text>
        <text x="340" y="242" text-anchor="middle" font-size="11.5" font-weight="600" fill="#334155">Đảo chéo giúp mòn đều mặt hoa lốp &amp; Thay lốp khi gai mòn tới vạch TWI 1,6 mm</text></svg>`;
    }
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Mặt cắt 7 lớp lốp không săm Hình 23.4">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT Hình 23.4 — Mặt cắt 7 lớp Lốp không săm (${ts.bar} bar · Nhiên liệu +${ts.fuelExtraPct}%)</text>
      <path d="M120 198 V108 Q120 48 250 48 Q380 48 380 108 V198" fill="none" stroke="#1e293b" stroke-width="18"/>
      <path d="M132 198 V112 Q132 62 250 62 Q368 62 368 112 V198" fill="none" stroke="#d97706" stroke-width="9"/>
      <path d="M142 198 V116 Q142 74 250 74 Q358 74 358 116 V198" fill="none" stroke="#eab308" stroke-width="8"/>
      <path d="M150 198 V120 Q150 84 250 84 Q350 84 350 120 V198" fill="none" stroke="#64748b" stroke-width="5"/>
      <circle cx="136" cy="196" r="10" fill="#d97706" stroke="#78350f" stroke-width="2"/><circle cx="364" cy="196" r="10" fill="#d97706" stroke="#78350f" stroke-width="2"/>
      <rect x="116" y="206" width="268" height="22" rx="4" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
      <rect x="242" y="198" width="16" height="26" rx="2" fill="#eab308"/>
      <text x="415" y="58" font-size="11.5" font-weight="700" fill="#0f172a">1. Lớp hoa lốp (bám đường, thoát nước)</text>
      <text x="415" y="82" font-size="11.5" font-weight="700" fill="#b45309">2. Lớp lót bảo vệ (đai thép)</text>
      <text x="415" y="106" font-size="11.5" font-weight="700" fill="#a16207">3. Các lớp sợi mành (chịu lực chính)</text>
      <text x="415" y="130" font-size="11.5" font-weight="700" fill="#334155">4. Lớp lót trong (kín hơi thay săm)</text>
      <text x="415" y="154" font-size="11.5" font-weight="700" fill="#0f172a">5. Lớp thành bên bảo vệ hông lốp</text>
      <text x="415" y="178" font-size="11.5" font-weight="700" fill="#dc2626">6. Tanh lốp &amp; 7. Đệm tanh (neo vào vành)</text>
      <text x="415" y="208" font-size="11.5" font-weight="700" fill="${ts.bar < 1.85 ? '#dc2626' : '#16a34a'}">Áp suất: ${ts.bar} bar · Tuổi thọ: −${ts.lifeLossPct}%</text>
      <text x="250" y="248" text-anchor="middle" font-size="11.5" fill="#475569">Vành liền đĩa (H23.3a con vs H23.3b tải) &amp; Van khí</text></svg>`;
  }
  if (S.station === 'suspension') {
    const sp = computeSuspState(S);
    if (sp.mode === 'damper_cut') {
      const pts = [];
      for (let i = 0; i <= 54; i++) {
        const t = i / 54, y = 165 - Math.exp(-(sp.worn ? 0.5 : 3.6) * t) * Math.cos(t * Math.PI * 6) * 44;
        pts.push(`${345 + t * 300},${y.toFixed(1)}`);
      }
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Cắt bổ giảm chấn ống kép và đồ thị tắt dần">
        <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H23.7b &amp; CD tr.118 — Giảm chấn Ống kép &amp; Dập tắt Dao động</text>
        <rect x="64" y="54" width="160" height="176" rx="8" fill="#f8fafc" stroke="#334155" stroke-width="2.5"/>
        <rect x="92" y="64" width="104" height="154" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
        <rect x="136" y="34" width="16" height="92" fill="#94a3b8"/>
        <rect x="98" y="116" width="92" height="22" rx="3" fill="#eab308" stroke="#854d0e"/>
        <rect x="102" y="202" width="84" height="14" rx="2" fill="#ea580c"/>
        <text x="242" y="76" font-size="11.5" font-weight="700" fill="#0f172a">Ống dự trữ</text>
        <text x="242" y="102" font-size="11.5" font-weight="700" fill="#0284c7">Ống công tác</text>
        <text x="242" y="132" font-size="11.5" font-weight="700" fill="#b45309">Van pít-tông</text>
        <text x="242" y="212" font-size="11.5" font-weight="700" fill="#c2410c">Van đáy (Foot)</text>
        <rect x="332" y="54" width="324" height="176" rx="10" fill="#fff" stroke="#cbd5e1"/>
        <text x="494" y="74" text-anchor="middle" font-size="11.5" font-weight="700" fill="${sp.worn ? '#dc2626' : '#16a34a'}">${sp.worn ? 'HỎNG XÌ DẦU: Dao động bồng bềnh!' : 'TỐT: Tắt nhanh qua van tiết lưu → Nhiệt'}</text>
        <line x1="345" y1="165" x2="645" y2="165" stroke="#94a3b8" stroke-dasharray="4 3"/>
        <polyline fill="none" stroke="${sp.worn ? '#dc2626' : '#16a34a'}" stroke-width="3" points="${pts.join(' ')}"/></svg>`;
    }
    const isDep = sp.mode !== 'indep';
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="So sánh treo độc lập và treo phụ thuộc">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">${isDep ? 'KNTT H23.5b &amp; CD H25.2a — Hệ thống Treo Phụ thuộc (Cầu cứng)' : 'KNTT H23.5a, H23.6 &amp; CD H25.2b — Treo Độc lập + Thanh ổn định (4)'}</text>
      <rect x="90" y="204" width="500" height="14" rx="4" fill="#334155"/><path d="M126 204 Q158 176 190 204 Z" fill="#d97706"/>
      <rect x="138" y="${isDep ? 130 : 122}" width="36" height="62" rx="6" fill="#1e293b"/>
      <rect x="506" y="${isDep ? 148 : 142}" width="36" height="62" rx="6" fill="#1e293b"/>
      ${isDep ? `<line x1="174" y1="158" x2="506" y2="178" stroke="#475569" stroke-width="10"/>
        <rect x="200" y="68" width="280" height="24" rx="6" transform="rotate(-3 340 80)" fill="#64748b"/>
        <rect x="190" y="106" width="300" height="26" rx="6" fill="rgba(255,255,255,0.92)"/>
        <text x="340" y="123" text-anchor="middle" font-size="11.5" font-weight="700" fill="#dc2626">Dầm cầu cứng (1) kéo cả hai bánh nghiêng góc ${sp.axleTiltDeg}°</text>`
        : `<rect x="210" y="68" width="260" height="24" rx="6" fill="#334155"/>
        <line x1="210" y1="90" x2="174" y2="152" stroke="#ea580c" stroke-width="5"/><line x1="470" y1="90" x2="506" y2="172" stroke="#ea580c" stroke-width="5"/>
        <path d="M174 166 H506" stroke="#dc2626" stroke-width="4" stroke-dasharray="6 3"/>
        <rect x="184" y="106" width="312" height="26" rx="6" fill="rgba(255,255,255,0.92)"/>
        <text x="340" y="123" text-anchor="middle" font-size="11.5" font-weight="700" fill="#16a34a">Hai bánh độc lập + Thanh ổn định (4) giữ thân xe êm (${sp.bodyRollDeg}°)</text>`}
      <text x="340" y="244" text-anchor="middle" font-size="11.5" font-weight="600" fill="#475569">3 bộ phận (H23.6): 1. Bộ phận đàn hồi (lò xo/nhíp/khí nén) · 2. Giảm chấn · 3. Bộ phận liên kết</text></svg>`;
  }
  const st = computeSteerState(S), pit = S.steerMode === 'pitman_11';
  if (pit) {
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Hình thang lái 11 chi tiết Hình 25.3">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">CD Hình 25.3 — Đòn quay đứng &amp; Hình thang lái Ackermann 11 CT (δ_in=${st.degIn}° &gt; δ_out=${st.degOut}°)</text>
      <rect x="92" y="54" width="26" height="58" rx="6" transform="rotate(${st.leftDeg.toFixed(1)} 105 83)" fill="#1e293b"/>
      <rect x="562" y="54" width="26" height="58" rx="6" transform="rotate(${st.rightDeg.toFixed(1)} 575 83)" fill="#1e293b"/>
      <line x1="120" y1="83" x2="560" y2="83" stroke="#64748b" stroke-width="7"/>
      <line x1="120" y1="83" x2="165" y2="132" stroke="#ea580c" stroke-width="5"/>
      <line x1="560" y1="83" x2="515" y2="132" stroke="#ea580c" stroke-width="5"/>
      <line x1="165" y1="132" x2="515" y2="132" stroke="#0284c7" stroke-width="5"/>
      <rect x="268" y="42" width="44" height="30" rx="5" fill="#334155"/><line x1="290" y1="72" x2="165" y2="132" stroke="#d97706" stroke-width="4"/>
      <line x1="105" y1="83" x2="${st.raw < 0 ? 22 : 658}" y2="210" stroke="#16a34a" stroke-dasharray="5 3" stroke-width="1.8"/>
      <line x1="575" y1="83" x2="${st.raw < 0 ? 22 : 658}" y2="210" stroke="#16a34a" stroke-dasharray="5 3" stroke-width="1.8"/>
      <text x="340" y="162" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">3. Cơ cấu lái · 4–5. Đòn đứng &amp; kéo dọc · 8–10. Đòn bên, đòn ngang &amp; dầm cầu</text>
      <rect x="170" y="170" width="340" height="22" rx="4" fill="rgba(255,255,255,0.94)"/>
      <text x="340" y="185" text-anchor="middle" font-size="11.5" font-weight="600" fill="#166534">cot δ_ngoài − cot δ_trong = B/L (${st.kBL}) · Bán kính quay: ${st.turnRadiusM} m</text>
      <text x="340" y="236" text-anchor="middle" font-size="11.5" fill="#475569">Hai đường tâm trục bánh trước cắt nhau tại Tâm quay tức thời O trên đường tâm cầu sau</text></svg>`;
  }
  return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ hệ thống lái Hình 24.5">
    <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H24.5 — Trợ lực lái Thủy lực (Bơm 1 · Van 3 · Pít-tông 5 · Thanh răng 7)</text>
    <rect x="86" y="64" width="26" height="58" rx="6" transform="rotate(${st.leftDeg.toFixed(1)} 99 93)" fill="#1e293b"/>
    <rect x="568" y="64" width="26" height="58" rx="6" transform="rotate(${st.rightDeg.toFixed(1)} 581 93)" fill="#1e293b"/>
    <rect x="210" y="76" width="260" height="30" rx="5" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>
    <rect x="214" y="79" width="110" height="24" fill="${st.raw < -1 && !st.hpsOff ? '#ef4444' : '#93c5fd'}"/>
    <rect x="356" y="79" width="110" height="24" fill="${st.raw > 1 && !st.hpsOff ? '#ef4444' : '#93c5fd'}"/>
    <rect x="${332 + st.rackShiftMm * 0.4}" y="77" width="16" height="28" fill="#eab308"/>
    <line x1="114" y1="93" x2="210" y2="91" stroke="#334155" stroke-width="4"/><line x1="470" y1="91" x2="566" y2="93" stroke="#334155" stroke-width="4"/>
    <line x1="99" y1="93" x2="${st.raw < 0 ? 18 : 662}" y2="215" stroke="#16a34a" stroke-dasharray="5 3" stroke-width="1.6"/>
    <line x1="581" y1="93" x2="${st.raw < 0 ? 18 : 662}" y2="215" stroke="#16a34a" stroke-dasharray="5 3" stroke-width="1.6"/>
    <text x="340" y="148" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">δ_Trái = ${st.leftDeg}° | δ_Phải = ${st.rightDeg}° · Đảm bảo cot δ_ngoài − cot δ_trong = B/L (${st.kBL})</text>
    <text x="340" y="176" text-anchor="middle" font-size="11.5" font-weight="600" fill="#c2410c">Áp suất khoang trợ lực: Trái ${st.pLeftBar} bar | Phải ${st.pRightBar} bar · Lực tay lái: ${st.handForceN} N</text>
    <text x="340" y="236" text-anchor="middle" font-size="11.5" fill="#166534">Hai đường tâm trục bánh trước cắt nhau tại Tâm quay tức thời O trên đường tâm cầu sau</text></svg>`;
}
