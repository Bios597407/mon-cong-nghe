// Bộ Sơ đồ Nguyên lí Chuẩn 2 Bộ SGK (Hình 15.2, 18.4, 20.2, 20.3, 20.6, 20.7, 20.8 & 29.2).
import {MACHINES_DB} from './systems_db.js';
import {computeTwoStrokeState, computeDiesel4State, computeLubeMetrics, computeCoolingMetrics, computeFuelAndIgnMetrics} from './thermo_sim.js';

export function renderSystemDiagramSvg(S) {
  if (S.station === 'power_sys') {
    const m = MACHINES_DB[S.machIdx || 0], fm = computeFuelAndIgnMetrics(S);
    return `<svg class="vl-svg" viewBox="0 0 640 250" role="img" aria-label="Sơ đồ hệ thống cơ khí động lực Hình 15.2 SGK">
      <text x="320" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">Hình 15.2 SGK tr.75 — Sơ đồ khối Hệ thống Cơ khí động lực (${m.name})</text>
      <g transform="translate(24,48)"><rect width="176" height="122" rx="16" fill="#ecfeff" stroke="#0891b2" stroke-width="2.2"/>
        <text x="88" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#155e75">1. NGUỒN ĐỘNG LỰC</text>
        <text x="88" y="62" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0f172a">${m.src}</text>
        <text x="88" y="92" text-anchor="middle" font-size="11.5" fill="#0e7490">Ga điều tốc: ${fm.govThrottle}% · ${S.rpm} v/p</text></g>
      <path d="M202 109 H228" stroke="#0284c7" stroke-width="4" marker-end="url(#arB)"/>
      <g transform="translate(232,48)"><rect width="176" height="122" rx="16" fill="#eff6ff" stroke="#2563eb" stroke-width="2.2"/>
        <text x="88" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#1e3a8a">2. HỆ THỐNG TRUYỀN LỰC</text>
        <text x="88" y="62" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0f172a">${m.trans}</text>
        <text x="88" y="92" text-anchor="middle" font-size="11.5" fill="#1d4ed8">Biến đổi mô-men M &amp; tốc độ</text></g>
      <path d="M410 109 H436" stroke="#4f46e5" stroke-width="4" marker-end="url(#arB)"/>
      <g transform="translate(440,48)"><rect width="176" height="122" rx="16" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2.2"/>
        <text x="88" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#4c1d95">3. MÁY CÔNG TÁC</text>
        <text x="88" y="62" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0f172a">${m.work}</text>
        <text x="88" y="92" text-anchor="middle" font-size="11.5" font-weight="700" fill="${fm.genHz === 50 ? '#15803d' : '#dc2626'}">${S.machIdx === 2 ? `Tần số điện: ${fm.genHz} Hz` : `Phụ tải công tác: ${S.loadPct}%`}</text></g>
      <rect x="24" y="188" width="592" height="44" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="320" y="215" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">Chu trình năng lượng: Nhiệt năng nhiên liệu → Cơ năng trục khuỷu → Truyền lực cơ/thủy → Công có ích tại máy công tác</text>
      <defs><marker id="arB" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2563eb"/></marker></defs>
    </svg>`;
  }
  if (S.station === 'two_diesel') {
    const t2 = computeTwoStrokeState(S.prog * 360), d4 = computeDiesel4State(S.prog * 720, S.dieselEps);
    return `<svg class="vl-svg" viewBox="0 0 640 250" role="img" aria-label="Đối sánh chu trình Xăng 2 kì Hình 18.4 và Diesel 4 kì">
      <text x="320" y="20" text-anchor="middle" font-size="12.8" font-weight="700" fill="#0f172a">Đối sánh trực tiếp: Xăng 2 kì (Hình 18.4 · 360°) ⇄ Diesel 4 kì (ε = ${S.dieselEps}:1 · 720°)</text>
      <rect x="18" y="32" width="292" height="204" rx="12" fill="#fff7ed" stroke="#ea580c" stroke-width="1.6"/>
      <text x="164" y="52" text-anchor="middle" font-size="12.5" font-weight="700" fill="#9a3412">ĐỘNG CƠ XĂNG 2 KÌ (Góc φ = ${Math.round(t2.deg)}°/360°)</text>
      <rect x="122" y="66" width="84" height="92" rx="4" fill="#fff" stroke="#334155" stroke-width="2"/>
      <rect x="126" y="${74 + (1 - t2.yNorm) * 48}" width="76" height="28" rx="3" fill="#fdba74" stroke="#9a3412" stroke-width="1.8"/>
      <rect x="98" y="114" width="24" height="58" rx="4" fill="${t2.trfOpen ? '#bae6fd' : '#e2e8f0'}" stroke="#0284c7"/>
      <rect x="206" y="104" width="28" height="14" fill="${t2.exhOpen ? '#fca5a5' : '#e2e8f0'}" stroke="#dc2626"/>
      <rect x="206" y="138" width="28" height="12" fill="${t2.inlOpen ? '#bbf7d0' : '#e2e8f0'}" stroke="#16a34a"/>
      <text x="88" y="110" text-anchor="end" font-size="11.5" font-weight="700" fill="#0369a1">Cửa quét: ${t2.trfOpen ? 'MỞ' : 'Đóng'}</text>
      <text x="240" y="115" font-size="11.5" font-weight="700" fill="#b91c1c">Thải: ${t2.exhOpen ? 'MỞ' : 'Đóng'}</text>
      <text x="240" y="148" font-size="11.5" font-weight="700" fill="#15803d">Nạp: ${t2.inlOpen ? 'MỞ' : 'Đóng'}</text>
      <text x="164" y="192" text-anchor="middle" font-size="11.5" font-weight="600" fill="#7c2d12">p = ${t2.pBar} bar · Không xupap · Nén các-te</text>
      <text x="164" y="216" text-anchor="middle" font-size="11.5" fill="#334155">${t2.phase.slice(0, 42)}</text>

      <rect x="330" y="32" width="292" height="204" rx="12" fill="#eff6ff" stroke="#2563eb" stroke-width="1.6"/>
      <text x="476" y="52" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1e3a8a">DIESEL 4 KÌ (Góc φ = ${Math.round(d4.deg)}°/720° · Kì ${d4.stroke})</text>
      <rect x="434" y="66" width="84" height="92" rx="4" fill="${d4.inject ? '#fef08a' : '#fff'}" stroke="#1e293b" stroke-width="2"/>
      <rect x="438" y="${74 + (1 - d4.yNorm) * 48}" width="76" height="26" rx="3" fill="#93c5fd" stroke="#1e3a8a" stroke-width="1.8"/>
      <line x1="454" y1="56" x2="454" y2="${d4.inOpen ? 73 : 66}" stroke="#16a34a" stroke-width="4"/>
      <line x1="498" y1="56" x2="498" y2="${d4.exOpen ? 73 : 66}" stroke="#dc2626" stroke-width="4"/>
      <polygon points="476,66 470,78 482,78" fill="${d4.inject ? '#ea580c' : '#94a3b8'}"/>
      <text x="476" y="188" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e40af">p = ${d4.pBar} bar · T = ${d4.tempC}°C · Khí nạp sạch</text>
      <text x="476" y="214" text-anchor="middle" font-size="11.5" fill="#334155">${d4.inject ? '🔥 Vòi phun sương cao áp tự bốc cháy!' : d4.phase.slice(0, 42)}</text>
    </svg>`;
  }
  if (S.station === 'lube') {
    const lb = computeLubeMetrics(S);
    return `<svg class="vl-svg" viewBox="0 0 640 250" role="img" aria-label="Sơ đồ hệ thống bôi trơn cưỡng bức Hình 20.2 SGK">
      <text x="320" y="20" text-anchor="middle" font-size="12.8" font-weight="700" fill="#0f172a">Hình 20.2 SGK tr.100 — Sơ đồ Hệ thống Bôi trơn cưỡng bức (${lb.mainGalleryBar} bar)</text>
      <rect x="190" y="198" width="280" height="38" rx="8" fill="#fde68a" stroke="#b45309" stroke-width="2"/>
      <text x="330" y="222" text-anchor="middle" font-size="12" font-weight="700" fill="#78350f">(1) Các-te dầu &amp; (2) Phao lưới lọc sơ bộ · T_dầu = ${S.oilTemp}°C</text>
      <rect x="220" y="138" width="84" height="38" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
      <text x="262" y="161" text-anchor="middle" font-size="11.5" font-weight="700">(3) Bơm dầu</text>
      <rect x="326" y="138" width="132" height="38" rx="8" fill="${lb.reliefPumpOpen ? '#fee2e2' : '#f1f5f9'}" stroke="${lb.reliefPumpOpen ? '#dc2626' : '#64748b'}" stroke-width="1.8"/>
      <text x="392" y="161" text-anchor="middle" font-size="11.5" font-weight="700" fill="${lb.reliefPumpOpen ? '#b91c1c' : '#475569'}">(4) Van an toàn: ${lb.reliefPumpOpen ? 'MỞ XẢ' : 'Đóng'}</text>
      <rect x="86" y="128" width="106" height="48" rx="8" fill="${S.filterClog ? '#fee2e2' : '#dcfce7'}" stroke="${S.filterClog ? '#dc2626' : '#16a34a'}" stroke-width="2"/>
      <text x="139" y="149" text-anchor="middle" font-size="11.5" font-weight="700">(6) Bầu lọc tinh</text>
      <text x="139" y="166" text-anchor="middle" font-size="11.5" fill="${S.filterClog ? '#b91c1c' : '#166534'}">${S.filterClog ? 'TẮC → Mở van (5)!' : 'Sạch · Van (5) đóng'}</text>
      <rect x="22" y="42" width="108" height="62" rx="8" fill="${lb.coolerShare > 0.5 ? '#dbeafe' : '#f8fafc'}" stroke="#0284c7" stroke-width="2"/>
      <text x="76" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">(8) Két mát dầu</text>
      <text x="76" y="88" text-anchor="middle" font-size="11.5" fill="#0f172a">Qua két: ${Math.round(lb.coolerShare * 100)}%</text>
      <rect x="150" y="50" width="112" height="44" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="1.8"/>
      <text x="206" y="76" text-anchor="middle" font-size="11.5" font-weight="700">(7) Van khống chế</text>
      <rect x="288" y="44" width="326" height="54" rx="10" fill="#ecfccb" stroke="#4d7c0f" stroke-width="2.2"/>
      <text x="451" y="67" text-anchor="middle" font-size="12" font-weight="700" fill="#365314">(9) Đồng hồ ${lb.mainGalleryBar} bar → (10) ĐƯỜNG DẦU CHÍNH</text>
      <text x="451" y="86" text-anchor="middle" font-size="11.5" fill="#3f6212">Nhánh (11) Trục khuỷu · (12) Trục cam · (13) Đũa đẩy → (14) Hồi về các-te</text>
      <path d="M262 198 V176 M220 157 H192 M139 128 V94 H288 M540 98 V198" fill="none" stroke="#d97706" stroke-width="3.2"/>
    </svg>`;
  }
  if (S.station === 'cool') {
    const cl = computeCoolingMetrics(S);
    return `<svg class="vl-svg" viewBox="0 0 640 250" role="img" aria-label="Sơ đồ hệ thống làm mát bằng nước Hình 20.3 SGK">
      <text x="320" y="20" text-anchor="middle" font-size="12.8" font-weight="700" fill="#0f172a">Hình 20.3 SGK tr.101 — Hệ thống Làm mát tuần hoàn cưỡng bức (T = ${cl.effectiveTemp}°C)</text>
      <rect x="34" y="54" width="126" height="162" rx="10" fill="${cl.radShare > 0 ? '#dbeafe' : '#f1f5f9'}" stroke="#0284c7" stroke-width="2.2"/>
      <text x="97" y="82" text-anchor="middle" font-size="12" font-weight="700" fill="#0369a1">(5) KÉT NƯỚC</text>
      <text x="97" y="104" text-anchor="middle" font-size="11.5">(6) Giàn ống: ${Math.round(cl.radShare * 100)}%</text>
      <text x="97" y="132" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e40af">(7) Quạt: ${cl.fanRpm} v/p</text>
      <circle cx="246" cy="68" r="28" fill="${cl.boiling ? '#fee2e2' : '#fef3c7'}" stroke="${cl.boiling ? '#dc2626' : '#d97706'}" stroke-width="2.5"/>
      <text x="246" y="65" text-anchor="middle" font-size="11.5" font-weight="700">(4) VAN</text>
      <text x="246" y="81" text-anchor="middle" font-size="11.5" font-weight="700">HẰNG NHIỆT</text>
      <path d="M218 68 H160" stroke="${cl.radShare > 0 ? '#ef4444' : '#cbd5e1'}" stroke-width="${cl.radShare > 0 ? 5 : 2}"/>
      <path d="M246 96 V178" stroke="${cl.bypassShare > 0 ? '#f97316' : '#cbd5e1'}" stroke-width="${cl.bypassShare > 0 ? 5 : 2}" stroke-dasharray="${cl.bypassShare > 0 ? 'none' : '4 3'}"/>
      <text x="256" y="142" font-size="11.5" font-weight="700" fill="#9a3412">(8) Ống tắt: ${Math.round(cl.bypassShare * 100)}%</text>
      <rect x="210" y="178" width="96" height="38" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
      <text x="258" y="201" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">(10) Bơm nước</text>
      <rect x="356" y="54" width="248" height="162" rx="12" fill="${cl.boiling ? '#fecaca' : '#e0f2fe'}" stroke="#0369a1" stroke-width="2.2"/>
      <text x="480" y="82" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0c4a6e">(1) ÁO NƯỚC THÂN MÁY &amp; (2) NẮP MÁY</text>
      <text x="480" y="114" text-anchor="middle" font-size="12" fill="#0f172a">(3) Đường nước nóng ra nắp máy → Van (4)</text>
      <text x="480" y="144" text-anchor="middle" font-size="12" fill="#0f172a">(11) Ống phân phối nước lạnh quanh xi lanh</text>
      <text x="480" y="186" text-anchor="middle" font-size="12" font-weight="700" fill="${cl.boiling ? '#b91c1c' : '#15803d'}">${cl.boiling ? '🚨 SÔI NƯỚC QUÁ NHIỆT!' : 'Nhiệt độ ổn định chuẩn kĩ thuật'}</text>
      <path d="M356 68 H274 M160 197 H210 M306 197 H356" stroke="#0284c7" stroke-width="4"/>
    </svg>`;
  }
  if (S.station === 'fuel') {
    const fm = computeFuelAndIgnMetrics(S), d = S.fuelType === 'diesel';
    return `<svg class="vl-svg" viewBox="0 0 640 250" role="img" aria-label="Sơ đồ hệ thống nhiên liệu Hình 20.6 và 20.7 SGK">
      <text x="320" y="22" text-anchor="middle" font-size="12.6" font-weight="700" fill="#0f172a">${d ? 'KNTT H20.7 &amp; Cánh Diều H21.4 — Nhiên liệu Diesel tích áp (Ống tích áp Common Rail &amp; ECU)' : 'KNTT H20.6 &amp; Cánh Diều H21.2 — Hệ thống Phun xăng điện tử (ECU + Vòi phun)'}</text>
      ${d ? `<g font-size="11.5" font-weight="700" text-anchor="middle">
        <rect x="16" y="112" width="86" height="44" rx="8" fill="#e0f2fe" stroke="#0284c7"/><text x="59" y="138">1.Bình dầu</text>
        <rect x="114" y="112" width="84" height="44" rx="18" fill="#fef08a" stroke="#ca8a04"/><text x="156" y="138">${S.swapFilters ? 'Lọc tinh(!)' : 'Lọc thô'}</text>
        <rect x="210" y="112" width="86" height="44" rx="8" fill="#bae6fd" stroke="#0284c7"/><text x="253" y="138">2.Bơm chuyển</text>
        <rect x="308" y="112" width="82" height="44" rx="18" fill="${fm.cloggedInjector ? '#fecaca' : '#fde68a'}" stroke="#d97706"/><text x="349" y="138">${S.swapFilters ? 'Lọc thô(!)' : '3.Lọc tinh'}</text>
        <rect x="402" y="112" width="82" height="44" rx="8" fill="#fed7aa" stroke="#ea580c"/><text x="443" y="138">4.Bơm cao áp</text>
        <rect x="496" y="84" width="128" height="32" rx="6" fill="#cbd5e1" stroke="#334155" stroke-width="2"/><text x="560" y="104">5.Ống tích áp + 6.Van</text>
        <rect x="502" y="132" width="54" height="36" rx="6" fill="#dbeafe" stroke="#1d4ed8"/><text x="529" y="154">ECU (8)</text>
        <rect x="566" y="132" width="58" height="36" rx="6" fill="${fm.cloggedInjector ? '#ef4444' : '#fb923c'}" stroke="#9a3412"/><text x="595" y="154" fill="#fff">7.Vòi phun</text>
        <path d="M443 112 V58 H59 V112 M560 84 V58" fill="none" stroke="#16a34a" stroke-width="2.3"/>
        <text x="320" y="50" fill="#15803d">10.Đường dầu hồi từ Bơm cao áp, Van điều áp (6) &amp; Vòi phun · Áp suất Rail: ${fm.railBar} bar</text>
        <text x="320" y="206" fill="${fm.cloggedInjector ? '#b91c1c' : '#1e293b'}">${fm.cloggedInjector ? '🚨 SAI THỨ TỰ LỌC: Cặn lọt qua lọc thô làm xước kẹt Bơm cao áp (4) & Vòi phun (7)!' : 'Chuẩn KNTT H20.7 + Cánh Diều H21.4: Lọc tinh bảo vệ Bơm cao áp → Ống tích áp (5) → ECU điều khiển Vòi phun'}</text>
      </g>` : `<g font-size="11.5" font-weight="700" text-anchor="middle">
        <ellipse cx="205" cy="62" rx="82" ry="22" fill="#fed7aa" stroke="#ea580c"/><text x="205" y="66">Các cảm biến</text>
        <ellipse cx="405" cy="62" rx="92" ry="22" fill="#fdba74" stroke="#c2410c"/><text x="405" y="66">Bộ điều khiển phun (ECU)</text>
        <rect x="24" y="120" width="90" height="44" rx="8" fill="#bae6fd" stroke="#0284c7"/><text x="69" y="146">Thùng xăng</text>
        <rect x="134" y="120" width="86" height="44" rx="20" fill="#e0f2fe" stroke="#0284c7"/><text x="177" y="146">Bộ lọc xăng</text>
        <rect x="240" y="120" width="88" height="44" rx="8" fill="#bae6fd" stroke="#0284c7"/><text x="284" y="146">Bơm xăng</text>
        <rect x="348" y="120" width="106" height="44" rx="8" fill="#dbeafe" stroke="#2563eb"/><text x="401" y="146">Bộ ĐC áp suất</text>
        <circle cx="508" cy="142" r="28" fill="#93c5fd" stroke="#1d4ed8"/><text x="508" y="146">Vòi phun</text>
        <rect x="556" y="120" width="68" height="44" rx="8" fill="#bbf7d0" stroke="#16a34a"/><text x="590" y="146">Ống nạp</text>
        <path d="M287 62 H313 M497 62 H508 V114" fill="none" stroke="#7e22ce" stroke-width="2.5"/>
        <path d="M401 164 V192 H69 V164" fill="none" stroke="#16a34a" stroke-width="2.4"/>
        <text x="320" y="222" fill="#1e293b">Áp suất xăng ổn định ${fm.railBar} bar · Độ rộng xung ECU: ${fm.pulseMs} ms · Tỉ lệ A/F = ${fm.afr}:1</text>
      </g>`}
    </svg>`;
  }
  const fm = computeFuelAndIgnMetrics(S);
  return `<svg class="vl-svg" viewBox="0 0 640 250" role="img" aria-label="Sơ đồ hệ thống khởi động điện Hình 20.8 và đánh lửa CDI Hình 29.2">
    <text x="320" y="20" text-anchor="middle" font-size="12.8" font-weight="700" fill="#0f172a">Hình 20.8 (Khởi động điện 1 chiều) &amp; Hình 29.2 (Đánh lửa điện tử không tiếp điểm CDI)</text>
    <rect x="18" y="34" width="296" height="200" rx="12" fill="#f8fafc" stroke="#475569" stroke-width="1.6"/>
    <text x="166" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">KHỞI ĐỘNG ĐIỆN: ${S.cranking ? 'ĐANG ĐỀ ĂN KHỚP' : 'ĐÃ TÁCH KHỚP AN TOÀN'}</text>
    <rect x="44" y="114" width="118" height="54" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><text x="103" y="145" text-anchor="middle" font-size="11.5" font-weight="700">(4) Mô-tơ điện 12V</text>
    <rect x="68" y="72" width="84" height="26" rx="6" fill="${S.cranking ? '#fde68a' : '#e2e8f0'}" stroke="#b45309"/><text x="110" y="89" text-anchor="middle" font-size="11.5" font-weight="700">(10) Rơ-le + Lò xo (9)</text>
    <rect x="${S.cranking ? 204 : 172}" y="124" width="34" height="34" rx="5" fill="#fb923c" stroke="#9a3412" stroke-width="2"/><text x="${S.cranking ? 221 : 189}" y="145" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">(12)</text>
    <rect x="242" y="88" width="26" height="112" rx="4" fill="#334155"/><text x="255" y="216" text-anchor="middle" font-size="11.5" font-weight="700">(14) Bánh đà</text>
    <rect x="330" y="34" width="292" height="200" rx="12" fill="#fff7ed" stroke="#ea580c" stroke-width="1.6"/>
    <text x="476" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">MẠCH ĐÁNH LỬA CDI · ${fm.sparkKv} kV (${fm.freqHz} Hz)</text>
    <circle cx="382" cy="126" r="30" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/><text x="382" y="124" text-anchor="middle" font-size="11.5" font-weight="700">WN / WĐK</text><text x="382" y="140" text-anchor="middle" font-size="11.5">(1) Ma-nhê-tô</text>
    <rect x="434" y="106" width="66" height="40" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/><text x="467" y="124" text-anchor="middle" font-size="11.5" font-weight="700">Tụ CT + ĐĐK</text><text x="467" y="139" text-anchor="middle" font-size="11.5">(SCR mở xung)</text>
    <rect x="520" y="96" width="84" height="60" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/><text x="562" y="120" text-anchor="middle" font-size="11.5" font-weight="700">(2) W1 → W2</text><text x="562" y="142" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b91c1c">⚡ (3) Bugi</text>
    <text x="476" y="204" text-anchor="middle" font-size="11.5" fill="#7c2d12">${S.killSwitch ? '⛔ Khóa điện (4) đóng nối mát WN → Tắt máy!' : '⚡ Tụ CT phóng qua W1 → Cảm ứng cao áp W2 đánh lửa!'}</text>
  </svg>`;
}
