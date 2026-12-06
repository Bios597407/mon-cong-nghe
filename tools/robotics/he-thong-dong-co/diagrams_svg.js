// Bộ Sơ đồ Nguyên lí Chuẩn 5 Cuốn Sách PDF (Hình 15.2, 18.4, 19.6–7, 20.2–20.8, Cánh Diều H21.1–22.3 & Sách Cũ H29.2).
import {MACHINES_DB} from './systems_db.js';
import {computeTwoStrokeState, computeDiesel4State, computeLubeMetrics, computeCoolingMetrics, computeFuelAndIgnMetrics} from './thermo_sim.js';

export function renderSystemDiagramSvg(S) {
  if (S.station === 'power_sys') {
    const m = MACHINES_DB[S.machIdx || 0], fm = computeFuelAndIgnMetrics(S);
    return `<svg class="vl-svg" viewBox="0 0 640 245" role="img" aria-label="Sơ đồ hệ thống cơ khí động lực Hình 15.2 SGK">
      <text x="320" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">Hình 15.2 SGK tr.75 — Sơ đồ khối Hệ thống Cơ khí động lực (${m.name})</text>
      <g transform="translate(24,46)"><rect width="176" height="120" rx="16" fill="#ecfeff" stroke="#0891b2" stroke-width="2.2"/>
        <text x="88" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#155e75">1. NGUỒN ĐỘNG LỰC</text>
        <text x="88" y="62" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0f172a">${m.src}</text>
        <text x="88" y="92" text-anchor="middle" font-size="11.5" fill="#0e7490">Ga điều tốc: ${fm.govThrottle}% · ${S.rpm} v/p</text></g>
      <path d="M202 106 H228" stroke="#0284c7" stroke-width="4" marker-end="url(#arB)"/>
      <g transform="translate(232,46)"><rect width="176" height="120" rx="16" fill="#eff6ff" stroke="#2563eb" stroke-width="2.2"/>
        <text x="88" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#1e3a8a">2. HỆ THỐNG TRUYỀN LỰC</text>
        <text x="88" y="62" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0f172a">${m.trans}</text>
        <text x="88" y="92" text-anchor="middle" font-size="11.5" fill="#1d4ed8">Biến đổi mô-men M &amp; tốc độ</text></g>
      <path d="M410 106 H436" stroke="#4f46e5" stroke-width="4" marker-end="url(#arB)"/>
      <g transform="translate(440,46)"><rect width="176" height="120" rx="16" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2.2"/>
        <text x="88" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#4c1d95">3. MÁY CÔNG TÁC</text>
        <text x="88" y="62" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0f172a">${m.work}</text>
        <text x="88" y="92" text-anchor="middle" font-size="11.5" font-weight="700" fill="${fm.genHz === 50 ? '#15803d' : '#dc2626'}">${S.machIdx === 2 ? `Tần số điện: ${fm.genHz} Hz` : `Phụ tải công tác: ${S.loadPct}%`}</text></g>
      <rect x="24" y="184" width="592" height="44" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="320" y="211" text-anchor="middle" font-size="11.8" font-weight="600" fill="#334155">Chu trình năng lượng: Nhiệt năng nhiên liệu → Cơ năng trục khuỷu → Truyền lực cơ/thủy → Công có ích tại máy công tác</text>
      <defs><marker id="arB" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2563eb"/></marker></defs>
    </svg>`;
  }
  if (S.station === 'two_diesel') {
    if (S.subCyc === 'valves') {
      const lift = Math.round(Math.max(0, Math.cos(S.prog * Math.PI * 2)) * 16);
      return `<svg class="vl-svg" viewBox="0 0 640 245" role="img" aria-label="Đối sánh Cơ cấu phối khí Xupap treo Hình 19.6 và Xupap đặt Hình 19.7">
        <text x="320" y="20" text-anchor="middle" font-size="12.6" font-weight="700" fill="#0f172a">Bài 19 (KNTT H19.6–19.7 tr.96 &amp; Cánh Diều H19.8) — Xupap treo vs Xupap đặt (n_cam = 1/2 n_khuỷu)</text>
        <rect x="18" y="32" width="292" height="198" rx="12" fill="#fff7ed" stroke="#ea580c" stroke-width="1.6"/>
        <text x="164" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">HÌNH 19.6: CƠ CẤU XUPAP TREO (OHV)</text>
        <circle cx="94" cy="186" r="22" fill="#fde68a" stroke="#b45309" stroke-width="2"/><text x="94" y="190" text-anchor="middle" font-size="11.5" font-weight="700">Cam</text>
        <line x1="94" y1="${162 - lift}" x2="94" y2="${84 - lift}" stroke="#ea580c" stroke-width="5"/><text x="84" y="130" text-anchor="end" font-size="11.5" font-weight="700">Đũa đẩy</text>
        <line x1="88" y1="${84 - lift}" x2="188" y2="${84 + lift}" stroke="#334155" stroke-width="5" stroke-linecap="round"/><circle cx="138" cy="84" r="5" fill="#0f172a"/>
        <text x="142" y="70" text-anchor="middle" font-size="11.5" font-weight="700">Cần mở (Cò mổ)</text>
        <line x1="188" y1="${86 + lift}" x2="188" y2="${138 + lift}" stroke="#16a34a" stroke-width="4"/><line x1="174" y1="${138 + lift}" x2="202" y2="${138 + lift}" stroke="#16a34a" stroke-width="5"/>
        <text x="206" y="124" font-size="11.5" font-weight="700" fill="#15803d">Xupap đi xuống</text>
        <text x="164" y="218" text-anchor="middle" font-size="11.5" fill="#7c2d12">Buồng cháy gọn · Tỉ số nén cao · Đũa đẩy lên → Xupap xuống</text>
        <rect x="330" y="32" width="292" height="198" rx="12" fill="#eff6ff" stroke="#2563eb" stroke-width="1.6"/>
        <text x="476" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">HÌNH 19.7: CƠ CẤU XUPAP ĐẶT (SV)</text>
        <circle cx="448" cy="186" r="22" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/><text x="448" y="190" text-anchor="middle" font-size="11.5" font-weight="700">Cam</text>
        <rect x="438" y="${142 - lift}" width="20" height="20" rx="3" fill="#64748b"/><text x="428" y="156" text-anchor="end" font-size="11.5" font-weight="700">Con đội</text>
        <line x1="448" y1="${142 - lift}" x2="448" y2="${92 - lift}" stroke="#0284c7" stroke-width="4"/><line x1="434" y1="${92 - lift}" x2="462" y2="${92 - lift}" stroke="#0284c7" stroke-width="5"/>
        <text x="472" y="106" font-size="11.5" font-weight="700" fill="#0369a1">Xupap đặt trong thân máy</text>
        <text x="476" y="218" text-anchor="middle" font-size="11.5" fill="#1e3a8a">Cấu tạo đơn giản: Không cần đũa đẩy &amp; cần mở</text>
      </svg>`;
    }
    const t2 = computeTwoStrokeState(S.prog * 360), d4 = computeDiesel4State(S.prog * 720, S.dieselEps);
    return `<svg class="vl-svg" viewBox="0 0 640 245" role="img" aria-label="Đối sánh chu trình Xăng 2 kì Hình 18.4 và Diesel 4 kì">
      <text x="320" y="20" text-anchor="middle" font-size="12.6" font-weight="700" fill="#0f172a">Đối sánh trực tiếp: Xăng 2 kì (Hình 18.4 · 360°) ⇄ Diesel 4 kì (ε = ${S.dieselEps}:1 · 720°)</text>
      <rect x="18" y="32" width="292" height="198" rx="12" fill="#fff7ed" stroke="#ea580c" stroke-width="1.6"/>
      <text x="164" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">ĐỘNG CƠ XĂNG 2 KÌ (φ = ${Math.round(t2.deg)}°/360°)</text>
      <rect x="122" y="64" width="84" height="90" rx="4" fill="#fff" stroke="#334155" stroke-width="2"/>
      <rect x="126" y="${72 + (1 - t2.yNorm) * 46}" width="76" height="28" rx="3" fill="#fdba74" stroke="#9a3412" stroke-width="1.8"/>
      <rect x="98" y="112" width="24" height="56" rx="4" fill="${t2.trfOpen ? '#bae6fd' : '#e2e8f0'}" stroke="#0284c7"/>
      <rect x="206" y="102" width="28" height="14" fill="${t2.exhOpen ? '#fca5a5' : '#e2e8f0'}" stroke="#dc2626"/>
      <rect x="206" y="136" width="28" height="12" fill="${t2.inlOpen ? '#bbf7d0' : '#e2e8f0'}" stroke="#16a34a"/>
      <text x="90" y="108" text-anchor="end" font-size="11.5" font-weight="700" fill="#0369a1">Quét: ${t2.trfOpen ? 'MỞ' : 'Đóng'}</text>
      <text x="240" y="113" font-size="11.5" font-weight="700" fill="#b91c1c">Thải: ${t2.exhOpen ? 'MỞ' : 'Đóng'}</text>
      <text x="240" y="146" font-size="11.5" font-weight="700" fill="#15803d">Nạp: ${t2.inlOpen ? 'MỞ' : 'Đóng'}</text>
      <text x="164" y="188" text-anchor="middle" font-size="11.5" font-weight="600" fill="#7c2d12">p = ${t2.pBar} bar · Không xupap · Nén các-te</text>
      <text x="164" y="212" text-anchor="middle" font-size="11.5" fill="#334155">${t2.phase.slice(0, 42)}</text>
      <rect x="330" y="32" width="292" height="198" rx="12" fill="#eff6ff" stroke="#2563eb" stroke-width="1.6"/>
      <text x="476" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">DIESEL 4 KÌ (φ = ${Math.round(d4.deg)}°/720° · Kì ${d4.stroke})</text>
      <rect x="434" y="64" width="84" height="90" rx="4" fill="${d4.inject ? '#fef08a' : '#fff'}" stroke="#1e293b" stroke-width="2"/>
      <rect x="438" y="${72 + (1 - d4.yNorm) * 46}" width="76" height="26" rx="3" fill="#93c5fd" stroke="#1e3a8a" stroke-width="1.8"/>
      <line x1="454" y1="54" x2="454" y2="${d4.inOpen ? 71 : 64}" stroke="#16a34a" stroke-width="4"/><line x1="498" y1="54" x2="498" y2="${d4.exOpen ? 71 : 64}" stroke="#dc2626" stroke-width="4"/>
      <polygon points="476,64 470,76 482,76" fill="${d4.inject ? '#ea580c' : '#94a3b8'}"/>
      <text x="476" y="188" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e40af">p = ${d4.pBar} bar · T = ${d4.tempC}°C · Khí nạp sạch</text>
      <text x="476" y="212" text-anchor="middle" font-size="11.5" fill="#334155">${d4.inject ? '🔥 Vòi phun sương cao áp tự bốc cháy!' : d4.phase.slice(0, 42)}</text>
    </svg>`;
  }
  if (S.station === 'lube') {
    const lb = computeLubeMetrics(S);
    return `<svg class="vl-svg" viewBox="0 0 640 245" role="img" aria-label="Sơ đồ hệ thống bôi trơn cưỡng bức Hình 20.2 SGK">
      <text x="320" y="20" text-anchor="middle" font-size="12.6" font-weight="700" fill="#0f172a">Hình 20.2 SGK tr.100 — Sơ đồ Hệ thống Bôi trơn cưỡng bức (${lb.mainGalleryBar} bar)</text>
      <rect x="180" y="194" width="290" height="38" rx="8" fill="#fde68a" stroke="#b45309" stroke-width="2"/><text x="325" y="218" text-anchor="middle" font-size="11.8" font-weight="700" fill="#78350f">(1) Các-te dầu &amp; (2) Phao lưới lọc · T_dầu = ${S.oilTemp}°C</text>
      <rect x="214" y="136" width="96" height="38" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><text x="262" y="159" text-anchor="middle" font-size="11.5" font-weight="700">(3) Bơm dầu</text>
      <rect x="322" y="136" width="154" height="38" rx="8" fill="${lb.reliefPumpOpen ? '#fee2e2' : '#f1f5f9'}" stroke="${lb.reliefPumpOpen ? '#dc2626' : '#64748b'}" stroke-width="1.8"/><text x="399" y="159" text-anchor="middle" font-size="11.5" font-weight="700" fill="${lb.reliefPumpOpen ? '#b91c1c' : '#475569'}">(4) Van an toàn: ${lb.reliefPumpOpen ? 'MỞ XẢ' : 'Đóng'}</text>
      <rect x="74" y="126" width="124" height="48" rx="8" fill="${S.filterClog ? '#fee2e2' : '#dcfce7'}" stroke="${S.filterClog ? '#dc2626' : '#16a34a'}" stroke-width="2"/><text x="136" y="147" text-anchor="middle" font-size="11.5" font-weight="700">(6) Bầu lọc tinh</text><text x="136" y="164" text-anchor="middle" font-size="11.5" fill="${S.filterClog ? '#b91c1c' : '#166534'}">${S.filterClog ? 'TẮC → Mở van (5)!' : 'Sạch · Van (5) đóng'}</text>
      <rect x="18" y="42" width="118" height="60" rx="8" fill="${lb.coolerShare > 0.5 ? '#dbeafe' : '#f8fafc'}" stroke="#0284c7" stroke-width="2"/><text x="77" y="66" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">(8) Két mát dầu</text><text x="77" y="86" text-anchor="middle" font-size="11.5">Qua két: ${Math.round(lb.coolerShare * 100)}%</text>
      <rect x="148" y="48" width="126" height="44" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="1.8"/><text x="211" y="74" text-anchor="middle" font-size="11.5" font-weight="700">(7) Van khống chế</text>
      <rect x="288" y="42" width="330" height="54" rx="10" fill="#ecfccb" stroke="#4d7c0f" stroke-width="2.2"/><text x="453" y="65" text-anchor="middle" font-size="12" font-weight="700" fill="#365314">(9) Đồng hồ ${lb.mainGalleryBar} bar → (10) ĐƯỜNG DẦU CHÍNH</text><text x="453" y="84" text-anchor="middle" font-size="11.5" fill="#3f6212">Nhánh (11) Trục khuỷu · (12) Trục cam · (13) Đũa đẩy → (14) Hồi</text>
      <path d="M262 194 V174 M214 155 H198 M136 126 V92 H288 M540 96 V194" fill="none" stroke="#d97706" stroke-width="3.2"/>
    </svg>`;
  }
  if (S.station === 'cool') {
    if (S.coolMode === 'air') {
      return `<svg class="vl-svg" viewBox="0 0 640 245" role="img" aria-label="Sơ đồ hệ thống làm mát bằng không khí Hình 20.4 SGK">
        <text x="320" y="22" text-anchor="middle" font-size="12.6" font-weight="700" fill="#0f172a">Hình 20.4 KNTT tr.102 &amp; Cánh Diều tr.93 — Hệ thống Làm mát bằng không khí có Quạt gió &amp; Tấm hướng gió</text>
        <rect x="44" y="84" width="76" height="92" rx="10" fill="#dbeafe" stroke="#0284c7" stroke-width="2"/><text x="82" y="134" text-anchor="middle" font-size="11.5" font-weight="700">1. Quạt gió</text>
        <path d="M120 74 H520 Q568 74 584 176 H120" fill="#f8fafc" stroke="#475569" stroke-width="2"/>
        ${[196, 308, 420].map((cx, i) => `<g><circle cx="${cx}" cy="138" r="36" fill="#e2e8f0" stroke="#1e293b" stroke-width="2"/><circle cx="${cx}" cy="138" r="24" fill="#fff" stroke="#334155"/><path d="M${cx - 26} 82 Q${cx - 6} 96 ${cx + 10} 102" fill="none" stroke="#0284c7" stroke-width="3"/><text x="${cx}" y="142" text-anchor="middle" font-size="11.5" font-weight="700">XL ${i + 1}</text></g>`).join('')}
        <text x="310" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">4. Vỏ bọc + 3. Tấm hướng gió phân phối đều gió qua 2. Cánh tản nhiệt → 5. Cửa thoát gió</text>
        <text x="320" y="216" text-anchor="middle" font-size="11.8" fill="#334155">Cấu tạo gọn nhẹ, không lo rò rỉ nước làm mát — phổ biến trên xe máy &amp; động cơ tĩnh tại cỡ nhỏ</text>
      </svg>`;
    }
    const cl = computeCoolingMetrics(S);
    return `<svg class="vl-svg" viewBox="0 0 640 245" role="img" aria-label="Sơ đồ hệ thống làm mát bằng nước Hình 20.3 SGK">
      <text x="320" y="20" text-anchor="middle" font-size="12.6" font-weight="700" fill="#0f172a">Hình 20.3 SGK tr.101 — Hệ thống Làm mát tuần hoàn cưỡng bức (T = ${cl.effectiveTemp}°C)</text>
      <rect x="30" y="52" width="134" height="162" rx="10" fill="${cl.radShare > 0 ? '#dbeafe' : '#f1f5f9'}" stroke="#0284c7" stroke-width="2.2"/>
      <text x="97" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#0369a1">(5) KÉT NƯỚC</text>
      <text x="97" y="104" text-anchor="middle" font-size="11.5">(6) Giàn ống: ${Math.round(cl.radShare * 100)}%</text>
      <text x="97" y="132" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e40af">(7) Quạt: ${cl.fanRpm} v/p</text>
      <circle cx="246" cy="68" r="28" fill="${cl.boiling ? '#fee2e2' : '#fef3c7'}" stroke="${cl.boiling ? '#dc2626' : '#d97706'}" stroke-width="2.5"/>
      <text x="246" y="65" text-anchor="middle" font-size="11.5" font-weight="700">(4) VAN</text><text x="246" y="81" text-anchor="middle" font-size="11.5" font-weight="700">HẰNG NHIỆT</text>
      <path d="M218 68 H164" stroke="${cl.radShare > 0 ? '#ef4444' : '#cbd5e1'}" stroke-width="${cl.radShare > 0 ? 5 : 2}"/>
      <path d="M246 96 V176" stroke="${cl.bypassShare > 0 ? '#f97316' : '#cbd5e1'}" stroke-width="${cl.bypassShare > 0 ? 5 : 2}" stroke-dasharray="${cl.bypassShare > 0 ? 'none' : '4 3'}"/>
      <text x="256" y="140" font-size="11.5" font-weight="700" fill="#9a3412">(8) Ống tắt: ${Math.round(cl.bypassShare * 100)}%</text>
      <rect x="206" y="176" width="104" height="38" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/><text x="258" y="199" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">(10) Bơm nước</text>
      <rect x="356" y="52" width="252" height="162" rx="12" fill="${cl.boiling ? '#fecaca' : '#e0f2fe'}" stroke="#0369a1" stroke-width="2.2"/>
      <text x="482" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#0c4a6e">(1) ÁO NƯỚC THÂN MÁY &amp; (2) NẮP MÁY</text>
      <text x="482" y="112" text-anchor="middle" font-size="11.5" fill="#0f172a">(3) Đường nước nóng ra nắp máy → Van (4)</text>
      <text x="482" y="142" text-anchor="middle" font-size="11.5" fill="#0f172a">(11) Ống phân phối nước lạnh quanh xi lanh</text>
      <text x="482" y="184" text-anchor="middle" font-size="11.8" font-weight="700" fill="${cl.boiling ? '#b91c1c' : '#15803d'}">${cl.boiling ? '🚨 SÔI NƯỚC QUÁ NHIỆT!' : 'Nhiệt độ ổn định chuẩn kĩ thuật'}</text>
      <path d="M356 68 H274 M164 195 H206 M310 195 H356" stroke="#0284c7" stroke-width="4"/>
    </svg>`;
  }
  if (S.station === 'fuel') {
    const fm = computeFuelAndIgnMetrics(S);
    if (S.fuelType === 'carb') {
      return `<svg class="vl-svg" viewBox="0 0 640 245" role="img" aria-label="Sơ đồ hệ thống nhiên liệu dùng bộ chế hòa khí Hình 20.5 SGK">
        <text x="320" y="22" text-anchor="middle" font-size="12.6" font-weight="700" fill="#0f172a">Hình 20.5 KNTT tr.103 &amp; Hình 21.1 Cánh Diều — Hệ thống Nhiên liệu dùng Bộ chế hòa khí</text>
        <rect x="28" y="96" width="88" height="68" rx="6" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/><text x="72" y="135" text-anchor="middle" font-size="11.5" font-weight="700">1.Thùng xăng</text>
        <rect x="136" y="112" width="66" height="36" rx="6" fill="#fde68a" stroke="#d97706"/><text x="169" y="135" text-anchor="middle" font-size="11.5" font-weight="700">2.Lọc xăng</text>
        <rect x="220" y="112" width="74" height="36" rx="6" fill="#fed7aa" stroke="#ea580c"/><text x="257" y="135" text-anchor="middle" font-size="11.5" font-weight="700">3.Bơm xăng</text>
        <rect x="316" y="98" width="112" height="64" rx="8" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/><circle cx="352" cy="120" r="12" fill="#fef08a" stroke="#b45309"/><text x="372" y="150" text-anchor="middle" font-size="11.5" font-weight="700">4.Buồng phao</text>
        <path d="M474 44 L488 108 L474 196 M548 44 L534 108 L548 196" fill="none" stroke="#1e293b" stroke-width="3"/>
        <line x1="428" y1="142" x2="506" y2="112" stroke="#0284c7" stroke-width="3"/><text x="456" y="180" font-size="11.5" font-weight="700" fill="#0369a1">5.Gíc-lơ → 6.Họng khuếch tán</text>
        <line x1="494" y1="162" x2="528" y2="148" stroke="#dc2626" stroke-width="4"/><text x="562" y="160" font-size="11.5" font-weight="700" fill="#b91c1c">7.Bướm ga (${S.loadPct}%)</text>
        <text x="320" y="222" text-anchor="middle" font-size="11.6" fill="#334155">Phao giữ mức xăng không đổi · Dòng khí qua chỗ thắt (6) hút xăng qua gíc-lơ (5) tán sương thành hòa khí</text>
      </svg>`;
    }
    const d = S.fuelType === 'diesel';
    return `<svg class="vl-svg" viewBox="0 0 640 245" role="img" aria-label="Sơ đồ hệ thống nhiên liệu Hình 20.6, 20.7 và Cánh Diều 21.4">
      <text x="320" y="22" text-anchor="middle" font-size="12.6" font-weight="700" fill="#0f172a">${d ? 'KNTT H20.7 &amp; Cánh Diều H21.4 — Nhiên liệu Diesel tích áp (Ống tích áp Common Rail &amp; ECU)' : 'KNTT H20.6 &amp; Cánh Diều H21.2 — Hệ thống Phun xăng điện tử (ECU + Vòi phun)'}</text>
      ${d ? `<g font-size="11.5" font-weight="700" text-anchor="middle">
        <rect x="14" y="112" width="90" height="44" rx="8" fill="#e0f2fe" stroke="#0284c7"/><text x="59" y="138">1.Bình dầu</text>
        <rect x="114" y="112" width="92" height="44" rx="18" fill="#fef08a" stroke="#ca8a04"/><text x="160" y="138">${S.swapFilters ? 'Lọc tinh(!)' : 'Lọc thô'}</text>
        <rect x="216" y="112" width="92" height="44" rx="8" fill="#bae6fd" stroke="#0284c7"/><text x="262" y="138">2.Bơm chuyển</text>
        <rect x="318" y="112" width="88" height="44" rx="18" fill="${fm.cloggedInjector ? '#fecaca' : '#fde68a'}" stroke="#d97706"/><text x="362" y="138">${S.swapFilters ? 'Lọc thô(!)' : '3.Lọc tinh'}</text>
        <rect x="414" y="112" width="88" height="44" rx="8" fill="#fed7aa" stroke="#ea580c"/><text x="458" y="138">4.Bơm cao áp</text>
        <rect x="488" y="76" width="138" height="30" rx="6" fill="#cbd5e1" stroke="#334155" stroke-width="2"/><text x="557" y="95">5.Ống Rail + 6.Van</text>
        <rect x="508" y="122" width="54" height="36" rx="6" fill="#dbeafe" stroke="#1d4ed8"/><text x="535" y="144">ECU (8)</text>
        <rect x="568" y="122" width="58" height="36" rx="6" fill="${fm.cloggedInjector ? '#ef4444' : '#fb923c'}" stroke="#9a3412"/><text x="597" y="144" fill="#fff">7.Vòi</text>
        <path d="M458 112 V56 H59 V112 M557 76 V56" fill="none" stroke="#16a34a" stroke-width="2.3"/>
        <text x="320" y="48" fill="#15803d">10.Đường dầu hồi từ Bơm cao áp, Van điều áp (6) &amp; Vòi phun · Áp suất Rail: ${fm.railBar} bar</text>
        <text x="320" y="206" fill="${fm.cloggedInjector ? '#b91c1c' : '#1e293b'}">${fm.cloggedInjector ? '🚨 SAI THỨ TỰ LỌC: Cặn lọt qua lọc thô làm xước kẹt Bơm cao áp (4) & Vòi phun (7)!' : 'Chuẩn KNTT H20.7 + Cánh Diều H21.4: Lọc tinh bảo vệ Bơm cao áp → Ống tích áp (5) → ECU điều khiển Vòi phun'}</text>
      </g>` : `<g font-size="11.5" font-weight="700" text-anchor="middle">
        <ellipse cx="205" cy="62" rx="86" ry="22" fill="#fed7aa" stroke="#ea580c"/><text x="205" y="66">Các cảm biến</text>
        <ellipse cx="405" cy="62" rx="96" ry="22" fill="#fdba74" stroke="#c2410c"/><text x="405" y="66">Bộ điều khiển phun (ECU)</text>
        <rect x="20" y="120" width="94" height="44" rx="8" fill="#bae6fd" stroke="#0284c7"/><text x="67" y="146">Thùng xăng</text>
        <rect x="130" y="120" width="90" height="44" rx="20" fill="#e0f2fe" stroke="#0284c7"/><text x="175" y="146">Bộ lọc xăng</text>
        <rect x="236" y="120" width="92" height="44" rx="8" fill="#bae6fd" stroke="#0284c7"/><text x="282" y="146">Bơm xăng</text>
        <rect x="344" y="120" width="110" height="44" rx="8" fill="#dbeafe" stroke="#2563eb"/><text x="399" y="146">Bộ ĐC áp suất</text>
        <circle cx="508" cy="142" r="28" fill="#93c5fd" stroke="#1d4ed8"/><text x="508" y="146">Vòi phun</text>
        <rect x="554" y="120" width="70" height="44" rx="8" fill="#bbf7d0" stroke="#16a34a"/><text x="589" y="146">Ống nạp</text>
        <path d="M291 62 H309 M501 62 H508 V114" fill="none" stroke="#7e22ce" stroke-width="2.5"/><path d="M399 164 V192 H67 V164" fill="none" stroke="#16a34a" stroke-width="2.4"/>
        <text x="320" y="220" fill="#1e293b">Áp suất xăng ổn định ${fm.railBar} bar · Độ rộng xung ECU: ${fm.pulseMs} ms · Tỉ lệ A/F = ${fm.afr}:1</text>
      </g>`}
    </svg>`;
  }
  const fm = computeFuelAndIgnMetrics(S);
  return `<svg class="vl-svg" viewBox="0 0 640 245" role="img" aria-label="Sơ đồ hệ thống khởi động điện Hình 20.8 và đánh lửa CDI / IC Hình 22.2–29.2">
    <text x="320" y="20" text-anchor="middle" font-size="12.6" font-weight="700" fill="#0f172a">Hình 20.8 &amp; CD H22.3 (Khởi động điện 1 chiều) + CD H22.2 &amp; SC H29.2 (Đánh lửa điện tử)</text>
    <rect x="18" y="34" width="296" height="196" rx="12" fill="#f8fafc" stroke="#475569" stroke-width="1.6"/>
    <text x="166" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">KHỞI ĐỘNG ĐIỆN: ${S.cranking ? 'ĐANG ĐỀ ĂN KHỚP' : 'ĐÃ TÁCH KHỚP AN TOÀN'}</text>
    <rect x="38" y="114" width="128" height="52" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><text x="102" y="144" text-anchor="middle" font-size="11.5" font-weight="700">(4) Mô-tơ điện 12V</text>
    <rect x="38" y="68" width="156" height="30" rx="6" fill="${S.cranking ? '#fde68a' : '#e2e8f0'}" stroke="#b45309"/><text x="116" y="88" text-anchor="middle" font-size="11.5" font-weight="700">(10) Rơ-le + Lò xo (9)</text>
    <rect x="${S.cranking ? 204 : 174}" y="122" width="36" height="34" rx="5" fill="#fb923c" stroke="#9a3412" stroke-width="2"/><text x="${S.cranking ? 222 : 192}" y="143" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">(12)</text>
    <rect x="246" y="86" width="26" height="108" rx="4" fill="#334155"/><text x="259" y="212" text-anchor="middle" font-size="11.5" font-weight="700">Bánh đà (14)</text>
    <rect x="330" y="34" width="292" height="196" rx="12" fill="#fff7ed" stroke="#ea580c" stroke-width="1.6"/>
    <text x="476" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">MẠCH ĐÁNH LỬA CDI / IC · ${fm.sparkKv} kV (${fm.freqHz} Hz)</text>
    <circle cx="382" cy="126" r="30" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/><text x="382" y="124" text-anchor="middle" font-size="11.5" font-weight="700">WN / ECU</text><text x="382" y="140" text-anchor="middle" font-size="11.5">Nguồn xung</text>
    <rect x="424" y="104" width="86" height="44" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/><text x="467" y="124" text-anchor="middle" font-size="11.5" font-weight="700">CT + SCR/IC</text><text x="467" y="140" text-anchor="middle" font-size="11.5">Đóng/ngắt</text>
    <rect x="520" y="96" width="88" height="60" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/><text x="564" y="120" text-anchor="middle" font-size="11.5" font-weight="700">(2) W1 → W2</text><text x="564" y="142" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b91c1c">⚡ (3) Bugi</text>
    <text x="476" y="204" text-anchor="middle" font-size="11.5" fill="#7c2d12">${S.killSwitch ? '⛔ Khóa điện đóng nối mát → Ngắt tia lửa tắt máy!' : '⚡ Biến thiên từ thông W1 → Cảm ứng cao áp W2 nổ tia lửa!'}</text>
  </svg>`;
}
