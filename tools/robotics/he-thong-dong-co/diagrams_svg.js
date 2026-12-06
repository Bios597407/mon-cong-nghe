// Bộ Sơ đồ Nguyên lí Chuẩn 5 Cuốn Sách PDF (viewBox 680x265 rộng rãi, căn lề sạch, 0% tràn khung chữ).
import {MACHINES_DB} from './systems_db.js';
import {computeTwoStrokeState, computeDiesel4State, computeLubeMetrics, computeCoolingMetrics, computeFuelAndIgnMetrics} from './thermo_sim.js';

export function renderSystemDiagramSvg(S) {
  const mk = '<defs><marker id="arB" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2563eb"/></marker></defs>';
  if (S.station === 'power_sys') {
    const m = MACHINES_DB[S.machIdx || 0], fm = computeFuelAndIgnMetrics(S);
    const srcS = m.id === 'car' ? 'Động cơ xăng/Diesel 95 kW' : m.id === 'ship' ? 'Động cơ Diesel thủy 420 kW' : 'Diesel có Bộ điều tốc';
    const trS = m.id === 'car' ? 'Ly hợp → Hộp số → Vi sai' : m.id === 'ship' ? 'Hộp giảm tốc đảo chiều' : 'Khớp nối đồng trục i = 1';
    const wkS = m.id === 'car' ? 'Bánh xe chủ động tiến' : m.id === 'ship' ? 'Chân vịt 4 cánh đẩy tàu' : 'Đầu phát xoay chiều 3 pha';
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ hệ thống cơ khí động lực Hình 15.2 SGK">
      <text x="340" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">Hình 15.2 SGK tr.75 — Sơ đồ khối Hệ thống Cơ khí động lực (${m.name})</text>
      <g transform="translate(20,46)"><rect width="192" height="126" rx="14" fill="#ecfeff" stroke="#0891b2" stroke-width="2"/>
        <text x="96" y="34" text-anchor="middle" font-size="12.5" font-weight="700" fill="#155e75">1. NGUỒN ĐỘNG LỰC</text>
        <text x="96" y="64" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0f172a">${srcS}</text>
        <text x="96" y="96" text-anchor="middle" font-size="11.5" fill="#0e7490">Ga: ${fm.govThrottle}% · ${S.rpm} v/p</text></g>
      <path d="M214 109 H240" stroke="#0284c7" stroke-width="3.6" marker-end="url(#arB)"/>
      <g transform="translate(244,46)"><rect width="192" height="126" rx="14" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/>
        <text x="96" y="34" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1e3a8a">2. HỆ THỐNG TRUYỀN LỰC</text>
        <text x="96" y="64" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0f172a">${trS}</text>
        <text x="96" y="96" text-anchor="middle" font-size="11.5" fill="#1d4ed8">Biến đổi mô-men M &amp; n</text></g>
      <path d="M438 109 H464" stroke="#4f46e5" stroke-width="3.6" marker-end="url(#arB)"/>
      <g transform="translate(468,46)"><rect width="192" height="126" rx="14" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/>
        <text x="96" y="34" text-anchor="middle" font-size="12.5" font-weight="700" fill="#4c1d95">3. MÁY CÔNG TÁC</text>
        <text x="96" y="64" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0f172a">${wkS}</text>
        <text x="96" y="96" text-anchor="middle" font-size="11.5" font-weight="700" fill="${fm.genHz === 50 ? '#15803d' : '#dc2626'}">${S.machIdx === 2 ? `Tần số: ${fm.genHz} Hz` : `Phụ tải: ${S.loadPct}%`}</text></g>
      <rect x="20" y="190" width="640" height="52" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="340" y="213" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Chu trình năng lượng: Nhiệt năng → Cơ năng trục khuỷu → Truyền lực → Máy công tác</text>
      <text x="340" y="232" text-anchor="middle" font-size="11.5" fill="#475569">Động cơ đốt trong luôn giữ vai trò Nguồn động lực cung cấp mô-men quay cho toàn hệ thống</text>
      ${mk}
    </svg>`;
  }
  if (S.station === 'two_diesel') {
    if (S.subCyc === 'valves') {
      const lift = Math.round(Math.max(0, Math.cos(S.prog * Math.PI * 2)) * 16);
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Đối sánh Xupap treo Hình 19.6 và Xupap đặt Hình 19.7">
        <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Bài 19 (KNTT H19.6–19.7 &amp; Cánh Diều H19.8) — Xupap treo vs Xupap đặt (n_cam = 1/2 n_khuỷu)</text>
        <rect x="20" y="36" width="310" height="208" rx="12" fill="#fff7ed" stroke="#ea580c" stroke-width="1.6"/>
        <text x="175" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">HÌNH 19.6: XUPAP TREO (OHV)</text>
        <circle cx="102" cy="192" r="22" fill="#fde68a" stroke="#b45309" stroke-width="2"/><text x="102" y="196" text-anchor="middle" font-size="11.5" font-weight="700">Cam</text>
        <line x1="102" y1="${168 - lift}" x2="102" y2="${88 - lift}" stroke="#ea580c" stroke-width="5"/><text x="90" y="134" text-anchor="end" font-size="11.5" font-weight="700">Đũa đẩy</text>
        <line x1="94" y1="${88 - lift}" x2="196" y2="${88 + lift}" stroke="#334155" stroke-width="5" stroke-linecap="round"/><circle cx="145" cy="88" r="5" fill="#0f172a"/>
        <text x="148" y="74" text-anchor="middle" font-size="11.5" font-weight="700">Cần mở (Cò mổ)</text>
        <line x1="196" y1="${90 + lift}" x2="196" y2="${142 + lift}" stroke="#16a34a" stroke-width="4"/><line x1="182" y1="${142 + lift}" x2="210" y2="${142 + lift}" stroke="#16a34a" stroke-width="5"/>
        <text x="214" y="128" font-size="11.5" font-weight="700" fill="#15803d">Xupap xuống</text>
        <text x="175" y="232" text-anchor="middle" font-size="11.5" fill="#7c2d12">Buồng cháy gọn · Tỉ số nén cao</text>
        <rect x="350" y="36" width="310" height="208" rx="12" fill="#eff6ff" stroke="#2563eb" stroke-width="1.6"/>
        <text x="505" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">HÌNH 19.7: XUPAP ĐẶT (SV)</text>
        <circle cx="456" cy="192" r="22" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/><text x="456" y="196" text-anchor="middle" font-size="11.5" font-weight="700">Cam</text>
        <rect x="446" y="${146 - lift}" width="20" height="20" rx="3" fill="#64748b"/><text x="436" y="160" text-anchor="end" font-size="11.5" font-weight="700">Con đội</text>
        <line x1="456" y1="${146 - lift}" x2="456" y2="${96 - lift}" stroke="#0284c7" stroke-width="4"/><line x1="442" y1="${96 - lift}" x2="470" y2="${96 - lift}" stroke="#0284c7" stroke-width="5"/>
        <text x="480" y="110" font-size="11.5" font-weight="700" fill="#0369a1">Đặt trong thân máy</text>
        <text x="505" y="232" text-anchor="middle" font-size="11.5" fill="#1e3a8a">Không cần đũa đẩy &amp; cần mở</text>
      </svg>`;
    }
    const t2 = computeTwoStrokeState(S.prog * 360), d4 = computeDiesel4State(S.prog * 720, S.dieselEps);
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Đối sánh Xăng 2 kì Hình 18.4 và Diesel 4 kì">
      <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Đối sánh Chu trình: Xăng 2 kì (Hình 18.4 · 360°) ⇄ Diesel 4 kì (ε = ${S.dieselEps}:1 · 720°)</text>
      <rect x="20" y="36" width="310" height="208" rx="12" fill="#fff7ed" stroke="#ea580c" stroke-width="1.6"/>
      <text x="175" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">XĂNG 2 KÌ (φ = ${Math.round(t2.deg)}°/360°)</text>
      <rect x="132" y="68" width="86" height="90" rx="4" fill="#fff" stroke="#334155" stroke-width="2"/>
      <rect x="136" y="${76 + (1 - t2.yNorm) * 46}" width="78" height="26" rx="3" fill="#fdba74" stroke="#9a3412" stroke-width="1.8"/>
      <rect x="108" y="114" width="24" height="54" rx="4" fill="${t2.trfOpen ? '#bae6fd' : '#e2e8f0'}" stroke="#0284c7"/>
      <rect x="218" y="106" width="26" height="14" fill="${t2.exhOpen ? '#fca5a5' : '#e2e8f0'}" stroke="#dc2626"/>
      <rect x="218" y="138" width="26" height="12" fill="${t2.inlOpen ? '#bbf7d0' : '#e2e8f0'}" stroke="#16a34a"/>
      <text x="100" y="112" text-anchor="end" font-size="11.5" font-weight="700" fill="#0369a1">Quét: ${t2.trfOpen ? 'MỞ' : 'Đóng'}</text>
      <text x="250" y="117" font-size="11.5" font-weight="700" fill="#b91c1c">Thải: ${t2.exhOpen ? 'MỞ' : 'Đóng'}</text>
      <text x="250" y="148" font-size="11.5" font-weight="700" fill="#15803d">Nạp: ${t2.inlOpen ? 'MỞ' : 'Đóng'}</text>
      <text x="175" y="196" text-anchor="middle" font-size="11.5" font-weight="600" fill="#7c2d12">p = ${t2.pBar} bar · 3 cửa khí</text>
      <text x="175" y="220" text-anchor="middle" font-size="11.5" fill="#334155">${t2.phase.slice(0, 36)}</text>
      <rect x="350" y="36" width="310" height="208" rx="12" fill="#eff6ff" stroke="#2563eb" stroke-width="1.6"/>
      <text x="505" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">DIESEL 4 KÌ (φ = ${Math.round(d4.deg)}°/720° · Kì ${d4.stroke})</text>
      <rect x="462" y="68" width="86" height="90" rx="4" fill="${d4.inject ? '#fef08a' : '#fff'}" stroke="#1e293b" stroke-width="2"/>
      <rect x="466" y="${76 + (1 - d4.yNorm) * 46}" width="78" height="26" rx="3" fill="#93c5fd" stroke="#1e3a8a" stroke-width="1.8"/>
      <line x1="482" y1="58" x2="482" y2="${d4.inOpen ? 75 : 68}" stroke="#16a34a" stroke-width="4"/><line x1="528" y1="58" x2="528" y2="${d4.exOpen ? 75 : 68}" stroke="#dc2626" stroke-width="4"/>
      <polygon points="505,68 499,80 511,80" fill="${d4.inject ? '#ea580c' : '#94a3b8'}"/>
      <text x="505" y="196" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e40af">p = ${d4.pBar} bar · T = ${d4.tempC}°C</text>
      <text x="505" y="220" text-anchor="middle" font-size="11.5" fill="#334155">${d4.inject ? 'Vòi phun tự bốc cháy!' : d4.phase.slice(0, 36)}</text>
    </svg>`;
  }
  if (S.station === 'lube') {
    const lb = computeLubeMetrics(S);
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ hệ thống bôi trơn cưỡng bức Hình 20.2 SGK">
      <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Hình 20.2 SGK tr.100 — Sơ đồ Hệ thống Bôi trơn cưỡng bức (${lb.mainGalleryBar} bar)</text>
      <rect x="190" y="202" width="300" height="42" rx="8" fill="#fde68a" stroke="#b45309" stroke-width="2"/><text x="340" y="228" text-anchor="middle" font-size="11.5" font-weight="700" fill="#78350f">(1) Các-te dầu &amp; (2) Lưới lọc · T_dầu = ${S.oilTemp}°C</text>
      <rect x="220" y="140" width="102" height="40" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><text x="271" y="164" text-anchor="middle" font-size="11.5" font-weight="700">(3) Bơm dầu</text>
      <rect x="336" y="140" width="166" height="40" rx="8" fill="${lb.reliefPumpOpen ? '#fee2e2' : '#f1f5f9'}" stroke="${lb.reliefPumpOpen ? '#dc2626' : '#64748b'}" stroke-width="1.8"/><text x="419" y="164" text-anchor="middle" font-size="11.5" font-weight="700" fill="${lb.reliefPumpOpen ? '#b91c1c' : '#475569'}">(4) Van an toàn: ${lb.reliefPumpOpen ? 'MỞ XẢ' : 'Đóng'}</text>
      <rect x="66" y="132" width="136" height="48" rx="8" fill="${S.filterClog ? '#fee2e2' : '#dcfce7'}" stroke="${S.filterClog ? '#dc2626' : '#16a34a'}" stroke-width="2"/><text x="134" y="153" text-anchor="middle" font-size="11.5" font-weight="700">(6) Bầu lọc tinh</text><text x="134" y="170" text-anchor="middle" font-size="11.5" fill="${S.filterClog ? '#b91c1c' : '#166534'}">${S.filterClog ? 'TẮC → Mở van (5)' : 'Sạch · Van (5) đóng'}</text>
      <rect x="20" y="42" width="124" height="62" rx="8" fill="${lb.coolerShare > 0.5 ? '#dbeafe' : '#f8fafc'}" stroke="#0284c7" stroke-width="2"/><text x="82" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">(8) Két mát dầu</text><text x="82" y="88" text-anchor="middle" font-size="11.5">Qua két: ${Math.round(lb.coolerShare * 100)}%</text>
      <rect x="156" y="48" width="134" height="48" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="1.8"/><text x="223" y="76" text-anchor="middle" font-size="11.5" font-weight="700">(7) Van khống chế</text>
      <rect x="302" y="42" width="358" height="62" rx="10" fill="#ecfccb" stroke="#4d7c0f" stroke-width="2"/><text x="481" y="67" text-anchor="middle" font-size="12" font-weight="700" fill="#365314">(9) Đồng hồ ${lb.mainGalleryBar} bar → (10) ĐƯỜNG DẦU CHÍNH</text><text x="481" y="88" text-anchor="middle" font-size="11.5" fill="#3f6212">Nhánh (11) Khuỷu · (12) Thanh truyền · (13) Cam → (14) Hồi</text>
      <path d="M271 202 V180 M220 160 H202 M134 132 V96 H302 M560 104 V202" fill="none" stroke="#d97706" stroke-width="3.2"/>
    </svg>`;
  }
  if (S.station === 'cool') {
    if (S.coolMode === 'air') {
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ làm mát không khí Hình 20.4 SGK">
        <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Hình 20.4 KNTT &amp; Cánh Diều — Hệ thống Làm mát bằng không khí</text>
        <rect x="40" y="88" width="84" height="96" rx="10" fill="#dbeafe" stroke="#0284c7" stroke-width="2"/><text x="82" y="140" text-anchor="middle" font-size="11.5" font-weight="700">1. Quạt gió</text>
        <path d="M124 78 H550 Q598 78 614 184 H124" fill="#f8fafc" stroke="#475569" stroke-width="2"/>
        ${[210, 330, 450].map((cx, i) => `<g><circle cx="${cx}" cy="144" r="38" fill="#e2e8f0" stroke="#1e293b" stroke-width="2"/><circle cx="${cx}" cy="144" r="24" fill="#fff" stroke="#334155"/><path d="M${cx - 26} 86 Q${cx - 6} 100 ${cx + 12} 106" fill="none" stroke="#0284c7" stroke-width="3"/><text x="${cx}" y="148" text-anchor="middle" font-size="11.5" font-weight="700">XL ${i + 1}</text></g>`).join('')}
        <text x="340" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">4. Vỏ bọc + 3. Tấm hướng gió phân phối đều gió qua 2. Cánh tản nhiệt → 5. Cửa thoát</text>
        <text x="340" y="228" text-anchor="middle" font-size="11.5" fill="#334155">Cấu tạo gọn nhẹ, không cần két nước — phổ biến trên xe máy &amp; động cơ tĩnh tại cỡ nhỏ</text>
      </svg>`;
    }
    const cl = computeCoolingMetrics(S);
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ làm mát nước Hình 20.3 SGK">
      <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Hình 20.3 SGK tr.101 — Hệ thống Làm mát tuần hoàn cưỡng bức (T = ${cl.effectiveTemp}°C)</text>
      <rect x="24" y="54" width="146" height="172" rx="10" fill="${cl.radShare > 0 ? '#dbeafe' : '#f1f5f9'}" stroke="#0284c7" stroke-width="2"/>
      <text x="97" y="84" text-anchor="middle" font-size="12" font-weight="700" fill="#0369a1">(5) KÉT NƯỚC</text>
      <text x="97" y="114" text-anchor="middle" font-size="11.5">(6) Giàn ống: ${Math.round(cl.radShare * 100)}%</text>
      <text x="97" y="144" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e40af">(7) Quạt: ${cl.fanRpm} v/p</text>
      <circle cx="262" cy="74" r="30" fill="${cl.boiling ? '#fee2e2' : '#fef3c7'}" stroke="${cl.boiling ? '#dc2626' : '#d97706'}" stroke-width="2.2"/>
      <text x="262" y="70" text-anchor="middle" font-size="11.5" font-weight="700">(4) VAN</text><text x="262" y="86" text-anchor="middle" font-size="11.5" font-weight="700">HẰNG NHIỆT</text>
      <path d="M232 74 H170" stroke="${cl.radShare > 0 ? '#ef4444' : '#cbd5e1'}" stroke-width="${cl.radShare > 0 ? 5 : 2}"/>
      <path d="M262 104 V184" stroke="${cl.bypassShare > 0 ? '#f97316' : '#cbd5e1'}" stroke-width="${cl.bypassShare > 0 ? 5 : 2}" stroke-dasharray="${cl.bypassShare > 0 ? 'none' : '4 3'}"/>
      <text x="272" y="146" font-size="11.5" font-weight="700" fill="#9a3412">(8) Tắt: ${Math.round(cl.bypassShare * 100)}%</text>
      <rect x="212" y="184" width="112" height="42" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/><text x="268" y="209" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">(10) Bơm nước</text>
      <rect x="376" y="54" width="280" height="172" rx="12" fill="${cl.boiling ? '#fecaca' : '#e0f2fe'}" stroke="#0369a1" stroke-width="2"/>
      <text x="516" y="84" text-anchor="middle" font-size="12" font-weight="700" fill="#0c4a6e">(1) ÁO NƯỚC THÂN &amp; (2) NẮP MÁY</text>
      <text x="516" y="118" text-anchor="middle" font-size="11.5" fill="#0f172a">(3) Đường nước nóng → Van (4)</text>
      <text x="516" y="150" text-anchor="middle" font-size="11.5" fill="#0f172a">(11) Ống phân phối nước lạnh</text>
      <text x="516" y="192" text-anchor="middle" font-size="11.5" font-weight="700" fill="${cl.boiling ? '#b91c1c' : '#15803d'}">${cl.boiling ? 'SÔI NƯỚC QUÁ NHIỆT!' : 'Nhiệt độ ổn định chuẩn'}</text>
      <path d="M376 74 H292 M170 205 H212 M324 205 H376" stroke="#0284c7" stroke-width="4"/>
    </svg>`;
  }
  if (S.station === 'fuel') {
    const fm = computeFuelAndIgnMetrics(S);
    if (S.fuelType === 'carb') {
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Bộ chế hòa khí Hình 20.5 SGK">
        <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Hình 20.5 KNTT &amp; Hình 21.1 Cánh Diều — Hệ thống Nhiên liệu Bộ chế hòa khí</text>
        <rect x="20" y="96" width="94" height="68" rx="6" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/><text x="67" y="135" text-anchor="middle" font-size="11.5" font-weight="700">1.Thùng xăng</text>
        <rect x="130" y="112" width="76" height="36" rx="6" fill="#fde68a" stroke="#d97706"/><text x="168" y="135" text-anchor="middle" font-size="11.5" font-weight="700">2.Lọc xăng</text>
        <rect x="222" y="112" width="82" height="36" rx="6" fill="#fed7aa" stroke="#ea580c"/><text x="263" y="135" text-anchor="middle" font-size="11.5" font-weight="700">3.Bơm xăng</text>
        <rect x="322" y="98" width="114" height="64" rx="8" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/><circle cx="356" cy="120" r="11" fill="#fef08a" stroke="#b45309"/><text x="379" y="150" text-anchor="middle" font-size="11.5" font-weight="700">4.Buồng phao</text>
        <path d="M484 46 L500 106 L484 180 M560 46 L544 106 L560 180" fill="none" stroke="#1e293b" stroke-width="3"/>
        <line x1="436" y1="138" x2="516" y2="108" stroke="#0284c7" stroke-width="3"/><text x="434" y="204" font-size="11.5" font-weight="700" fill="#0369a1">5.Gíc-lơ → 6.Họng Venturi</text>
        <line x1="504" y1="158" x2="540" y2="144" stroke="#dc2626" stroke-width="4"/><text x="564" y="156" font-size="11.5" font-weight="700" fill="#b91c1c">7.Ga (${S.loadPct}%)</text>
        <text x="340" y="232" text-anchor="middle" font-size="11.5" fill="#334155">Dòng khí qua chỗ thắt Venturi (6) hút xăng từ buồng phao (4) qua gíc-lơ (5) tán sương thành hòa khí</text>
      </svg>`;
    }
    const d = S.fuelType === 'diesel';
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ nhiên liệu EFI và Diesel Common Rail">
      <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">${d ? 'KNTT H20.7 &amp; Cánh Diều H21.4 — Diesel tích áp Common Rail &amp; ECU' : 'KNTT H20.6 &amp; Cánh Diều H21.2 — Phun xăng điện tử EFI'}</text>
      ${d ? `<g font-size="11.5" font-weight="700" text-anchor="middle">
        <rect x="16" y="116" width="90" height="44" rx="8" fill="#e0f2fe" stroke="#0284c7"/><text x="61" y="142">1.Bình dầu</text>
        <rect x="118" y="116" width="92" height="44" rx="18" fill="#fef08a" stroke="#ca8a04"/><text x="164" y="142">${S.swapFilters ? 'Lọc tinh!' : 'Lọc thô'}</text>
        <rect x="222" y="116" width="96" height="44" rx="8" fill="#bae6fd" stroke="#0284c7"/><text x="270" y="142">2.Bơm chuyển</text>
        <rect x="330" y="116" width="90" height="44" rx="18" fill="${fm.cloggedInjector ? '#fecaca' : '#fde68a'}" stroke="#d97706"/><text x="375" y="142">${S.swapFilters ? 'Lọc thô!' : '3.Lọc tinh'}</text>
        <rect x="432" y="116" width="94" height="44" rx="8" fill="#fed7aa" stroke="#ea580c"/><text x="479" y="142">4.Bơm cao áp</text>
        <rect x="514" y="76" width="146" height="32" rx="6" fill="#cbd5e1" stroke="#334155" stroke-width="2"/><text x="587" y="96">5.Rail + 6.Van</text>
        <rect x="536" y="124" width="58" height="36" rx="6" fill="#dbeafe" stroke="#1d4ed8"/><text x="565" y="146">ECU (8)</text>
        <rect x="600" y="124" width="60" height="36" rx="6" fill="${fm.cloggedInjector ? '#ef4444' : '#fb923c'}" stroke="#9a3412"/><text x="630" y="146" fill="#fff">7.Vòi</text>
        <path d="M479 116 V58 H61 V116 M587 76 V58" fill="none" stroke="#16a34a" stroke-width="2.2"/>
        <text x="340" y="48" fill="#15803d">10.Đường dầu hồi · Áp suất Common Rail: ${fm.railBar} bar</text>
        <text x="340" y="206" fill="${fm.cloggedInjector ? '#b91c1c' : '#1e293b'}">${fm.cloggedInjector ? 'SAI THỨ TỰ LỌC: Cặn mịn lọt vào Bơm cao áp (4) làm kẹt xước Vòi phun (7)!' : 'Thứ tự chuẩn: Lọc thô → Bơm chuyển (2) → Lọc tinh (3) → Bơm cao áp (4) → Rail (5) → Vòi phun (7)'}</text>
      </g>` : `<g font-size="11.5" font-weight="700" text-anchor="middle">
        <ellipse cx="215" cy="64" rx="88" ry="22" fill="#fed7aa" stroke="#ea580c"/><text x="215" y="68">Các cảm biến</text>
        <ellipse cx="430" cy="64" rx="102" ry="22" fill="#fdba74" stroke="#c2410c"/><text x="430" y="68">Bộ ĐK phun (ECU)</text>
        <rect x="20" y="124" width="96" height="44" rx="8" fill="#bae6fd" stroke="#0284c7"/><text x="68" y="150">Thùng xăng</text>
        <rect x="132" y="124" width="92" height="44" rx="20" fill="#e0f2fe" stroke="#0284c7"/><text x="178" y="150">Bộ lọc xăng</text>
        <rect x="240" y="124" width="92" height="44" rx="8" fill="#bae6fd" stroke="#0284c7"/><text x="286" y="150">Bơm xăng</text>
        <rect x="348" y="124" width="114" height="44" rx="8" fill="#dbeafe" stroke="#2563eb"/><text x="405" y="150">Bộ ổn áp 3,5 bar</text>
        <circle cx="518" cy="146" r="28" fill="#93c5fd" stroke="#1d4ed8"/><text x="518" y="150">Vòi phun</text>
        <rect x="564" y="124" width="92" height="44" rx="8" fill="#bbf7d0" stroke="#16a34a"/><text x="610" y="150">Ống nạp</text>
        <path d="M303 64 H328 M532 64 H518 V118" fill="none" stroke="#7e22ce" stroke-width="2.4"/><path d="M405 168 V196 H68 V168" fill="none" stroke="#16a34a" stroke-width="2.4"/>
        <text x="340" y="232" fill="#1e293b">Áp suất ổn định ${fm.railBar} bar · Xung ECU: ${fm.pulseMs} ms · Tỉ lệ A/F = ${fm.afr}:1</text>
      </g>`}
    </svg>`;
  }
  const fm = computeFuelAndIgnMetrics(S);
  return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Khởi động điện Hình 20.8 và Đánh lửa CDI H29.2">
    <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Hình 20.8 &amp; CD H22.3 (Khởi động điện) + CD H22.2 &amp; SC H29.2 (Đánh lửa CDI)</text>
    <rect x="20" y="36" width="310" height="208" rx="12" fill="#f8fafc" stroke="#475569" stroke-width="1.6"/>
    <text x="175" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">KHỞI ĐỘNG: ${S.cranking ? 'ĐANG ĐỀ ĂN KHỚP' : 'ĐÃ TÁCH KHỚP'}</text>
    <rect x="42" y="118" width="132" height="52" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><text x="108" y="148" text-anchor="middle" font-size="11.5" font-weight="700">(4) Mô-tơ 12V</text>
    <rect x="42" y="72" width="160" height="32" rx="6" fill="${S.cranking ? '#fde68a' : '#e2e8f0'}" stroke="#b45309"/><text x="122" y="92" text-anchor="middle" font-size="11.5" font-weight="700">(10) Rơ-le + Lò xo (9)</text>
    <rect x="${S.cranking ? 214 : 184}" y="126" width="38" height="36" rx="5" fill="#fb923c" stroke="#9a3412" stroke-width="2"/><text x="${S.cranking ? 233 : 203}" y="148" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">(12)</text>
    <rect x="258" y="88" width="28" height="112" rx="4" fill="#334155"/><text x="272" y="222" text-anchor="middle" font-size="11.5" font-weight="700">Bánh đà (14)</text>
    <rect x="350" y="36" width="310" height="208" rx="12" fill="#fff7ed" stroke="#ea580c" stroke-width="1.6"/>
    <text x="505" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">ĐÁNH LỬA CDI / IC · ${fm.sparkKv} kV (${fm.freqHz} Hz)</text>
    <circle cx="404" cy="130" r="30" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/><text x="404" y="128" text-anchor="middle" font-size="11.5" font-weight="700">WN/ECU</text><text x="404" y="144" text-anchor="middle" font-size="11.5">Nguồn</text>
    <rect x="448" y="108" width="92" height="44" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/><text x="494" y="128" text-anchor="middle" font-size="11.5" font-weight="700">CT+SCR/IC</text><text x="494" y="144" text-anchor="middle" font-size="11.5">Đóng/ngắt</text>
    <rect x="552" y="100" width="90" height="60" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/><text x="597" y="124" text-anchor="middle" font-size="11.5" font-weight="700">W1 → W2</text><text x="597" y="146" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b91c1c">(3) Bugi</text>
    <text x="505" y="216" text-anchor="middle" font-size="11.5" fill="#7c2d12">${S.killSwitch ? 'Khóa điện nối mát → Ngắt tia lửa!' : 'Tụ CT phóng qua W1 → Cao áp W2 → Bugi'}</text>
  </svg>`;
}
