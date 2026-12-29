// Bộ Sơ đồ Nguyên lí Chuẩn 5 Cuốn Sách PDF (viewBox 680x265 rộng rãi, căn lề sạch, 0% tràn khung chữ).
import {MACHINES_DB} from './systems_db.js';
import {computeTwoStrokeState, computeDiesel4State, computeLubeMetrics, computeCoolingMetrics, computeFuelAndIgnMetrics} from './thermo_sim.js';
import {nang, DINH_NAP} from './st2b_valvetrain3d.js';
import {soDoBoiTron, soDoLamMat, soDoCommonRail, soDoEfi, soDoCheHoaKhi} from './so_do_he_thong.js';
import {renderStation6DiagramSvg} from './st6_diagrams_svg.js';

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
        <text x="96" y="96" text-anchor="middle" font-size="11.5" fill="#0e7490">Ga: ${fm.govThrottle}% · ${fm.nMay} v/p</text></g>
      <path d="M214 109 H240" stroke="#0284c7" stroke-width="3.6" marker-end="url(#arB)"/>
      <g transform="translate(244,46)"><rect width="192" height="126" rx="14" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/>
        <text x="96" y="34" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1e3a8a">2. HỆ THỐNG TRUYỀN LỰC</text>
        <text x="96" y="64" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0f172a">${trS}</text>
        <text x="96" y="96" text-anchor="middle" font-size="11.5" fill="#1d4ed8">${m.id === 'gen' ? 'Giữ nguyên tốc độ và mô-men' : 'Biến đổi mô-men M &amp; n'}</text></g>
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
      const lift = Math.round((nang(S.prog * Math.PI * 2 - ((DINH_NAP / 2) * Math.PI) / 180) / 0.0075) * 16);
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Đối sánh Xupap treo Hình 19.6 và Xupap đặt Hình 19.7">
        <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Bài 19 (KNTT H19.6–19.7 &amp; Cánh Diều H19.8) — Xupap treo vs Xupap đặt (n_cam = 1/2 n_khuỷu)</text>
        <rect x="20" y="36" width="310" height="208" rx="12" fill="#fff7ed" stroke="#ea580c" stroke-width="1.6"/>
        <text x="175" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">HÌNH 19.6: XUPAP TREO (OHV)</text>
        <circle cx="102" cy="192" r="22" fill="#fde68a" stroke="#b45309" stroke-width="2"/><text x="102" y="196" text-anchor="middle" font-size="11.5" font-weight="700">Cam</text>
        <line x1="102" y1="${168 - lift}" x2="102" y2="${88 - lift}" stroke="#ea580c" stroke-width="5"/><text x="90" y="134" text-anchor="end" font-size="11.5" font-weight="700">Đũa đẩy</text>
        <line x1="94" y1="${88 - lift}" x2="196" y2="${88 + lift}" stroke="#334155" stroke-width="5" stroke-linecap="round"/><circle cx="145" cy="88" r="5" fill="#0f172a"/>
        <text x="206" y="82" font-size="11.5" font-weight="700">Cần mở (Cò mổ)</text>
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
    const t2 = computeTwoStrokeState(S.prog * 720), d4 = computeDiesel4State(S.prog * 720, S.dieselEps);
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
      <text x="175" y="220" text-anchor="middle" font-size="11.5" fill="#334155">${t2.ngan}</text>
      <rect x="350" y="36" width="310" height="208" rx="12" fill="#eff6ff" stroke="#2563eb" stroke-width="1.6"/>
      <text x="505" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">DIESEL 4 KÌ (φ = ${Math.round(d4.deg)}°/720° · Kì ${d4.stroke})</text>
      <rect x="462" y="68" width="86" height="90" rx="4" fill="${d4.inject ? '#fef08a' : '#fff'}" stroke="#1e293b" stroke-width="2"/>
      <rect x="466" y="${76 + (1 - d4.yNorm) * 46}" width="78" height="26" rx="3" fill="#93c5fd" stroke="#1e3a8a" stroke-width="1.8"/>
      <line x1="482" y1="58" x2="482" y2="${d4.inOpen ? 75 : 68}" stroke="#16a34a" stroke-width="4"/><line x1="528" y1="58" x2="528" y2="${d4.exOpen ? 75 : 68}" stroke="#dc2626" stroke-width="4"/>
      <polygon points="505,68 499,80 511,80" fill="${d4.inject ? '#ea580c' : '#94a3b8'}"/>
      <text x="505" y="196" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e40af">p = ${d4.pBar} bar · T = ${d4.tempC}°C</text>
      <text x="505" y="220" text-anchor="middle" font-size="11.5" fill="#334155">${d4.ngan}</text>
    </svg>`;
  }
  if (S.station === 'lube') return soDoBoiTron(S, computeLubeMetrics(S));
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
    return soDoLamMat(S, computeCoolingMetrics(S));
  }
  if (S.station === 'fuel') {
    const fm = computeFuelAndIgnMetrics(S);
    return S.fuelType === 'carb' ? soDoCheHoaKhi(S) : S.fuelType === 'diesel' ? soDoCommonRail(S, fm) : soDoEfi(S, fm);
  }
  return renderStation6DiagramSvg(S);
}
