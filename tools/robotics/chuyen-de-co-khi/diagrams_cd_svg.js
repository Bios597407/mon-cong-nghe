// Hệ thống Sơ đồ Kỹ thuật 2D SVG chuẩn 2 PDF Chuyên đề CN11 (KNTT H4.1/4.4, H6.2, H9.2 & Cánh Diều H4.3, H9.9, H10.1–10.5). Font >= 11.5px, 0 HTML-in-SVG.
import {GCODE_MILL} from './chuyende_db.js';
import {computeProjectState, computeCncState, computePrint3dState} from './kinematics_cd.js';

const vn = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n).replace('.', ',') : '—');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

export function renderCdDiagramSvg(S) {
  if (S.station === 'cd1_project') {
    const p = computeProjectState(S);
    if (p.mode !== 'sanitizer_pedal') {
      const h1 = Math.round(92 - p.liftU * 42), h2 = Math.round(54 + p.liftU * 42 * (1 / p.gain));
      return `<svg class="vl-svg" viewBox="0 0 680 315" aria-label="Sơ đồ Nguyên lí Thủy lực Pascal Hình 4.1 & Tay gắp Hình 4.4">
        <defs><marker id="pArr" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="5" orient="auto"><path d="M0 0 L8 3 L0 6 Z" fill="#0284c7"/></marker></defs>
        <rect width="680" height="315" fill="#fffdf8"/>
        <text x="16" y="23" font-size="13" font-weight="700">Nguyên lí Thủy lực Pascal (KNTT Hình 4.1 &amp; Hình 4.4 tr.19–20): p = F₁/A₁ = F₂/A₂</text>
        <rect x="24" y="38" width="184" height="34" rx="14" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.6"/>
        <text x="116" y="60" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">1. Xi-lanh chủ động (A₁)</text>
        <line x1="210" y1="55" x2="246" y2="55" stroke="#0284c7" stroke-width="2.4" marker-end="url(#pArr)"/>
        <rect x="250" y="38" width="166" height="34" rx="14" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.6"/>
        <text x="333" y="60" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">2. Ống dẫn chất lỏng</text>
        <line x1="418" y1="55" x2="454" y2="55" stroke="#0284c7" stroke-width="2.4" marker-end="url(#pArr)"/>
        <rect x="458" y="38" width="198" height="34" rx="14" fill="#ffedd5" stroke="#ea580c" stroke-width="1.6"/>
        <text x="557" y="60" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">3. Cơ cấu chấp hành (A₂)</text>
        <rect x="64" y="138" width="62" height="118" rx="4" fill="#f1f5f9" stroke="#334155" stroke-width="2"/>
        <rect x="66" y="${254 - h1}" width="58" height="${h1}" fill="#38bdf8" opacity="0.65"/>
        <rect x="66" y="${246 - h1}" width="58" height="10" fill="#0f172a"/><rect x="91" y="${188 - h1}" width="8" height="58" fill="#64748b"/>
        <text x="95" y="96" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">F₁ = ${p.F1} N ↓ (D₁=${p.D1}mm)</text>
        <rect x="126" y="236" width="142" height="16" fill="#38bdf8" opacity="0.65" stroke="#334155" stroke-width="1.6"/>
        <rect x="268" y="138" width="${Math.round(62 * p.ratioD)}" height="118" rx="4" fill="#f1f5f9" stroke="#334155" stroke-width="2"/>
        <rect x="270" y="${254 - h2}" width="${Math.round(62 * p.ratioD) - 4}" height="${h2}" fill="#fb923c" opacity="0.72"/>
        <rect x="270" y="${246 - h2}" width="${Math.round(62 * p.ratioD) - 4}" height="10" fill="#0f172a"/>
        <text x="${268 + Math.round(31 * p.ratioD)}" y="96" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">↑ F₂ = ${vn(p.F2, 1)} N (D₂=${p.D2}mm)</text>
        <text x="195" y="286" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e293b">Áp suất p = ${vn(p.pKpa, 1)} kPa · A₁s₁ = A₂s₂ = ${vn(p.volSlaveMm3 / 1000, 2)} cm³</text>
        <rect x="412" y="96" width="248" height="196" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
        <text x="426" y="120" font-size="12" font-weight="700" fill="#0f172a">Cấu tạo 8 chi tiết (Hình 4.4):</text>
        <text x="426" y="142" font-size="11.5" fill="#334155">• (1) Cột xoay · (2) Cánh tay chính</text>
        <text x="426" y="162" font-size="11.5" fill="#334155">• (3) Ngàm gắp · (4) Xi-lanh kẹp</text>
        <text x="426" y="182" font-size="11.5" fill="#334155">• (5) Xi-lanh nâng: s₂ = ${vn(p.s2LiftMm, 1)} mm</text>
        <text x="426" y="202" font-size="11.5" fill="#334155">• (6, 8) Xi-lanh &amp; Thanh truyền xoay</text>
        <line x1="426" y1="218" x2="646" y2="218" stroke="#e2e8f0"/>
        <text x="426" y="242" font-size="11.5" font-weight="700" fill="#15803d">Lợi lực ×${vn(p.gain, 2)} → Thiệt đường đi ×${vn(p.gain, 2)}</text>
        <text x="426" y="266" font-size="11.5" fill="#475569">Pha: ${esc(p.phaseName)}</text>
      </svg>`;
    }
    const dy = Math.round(p.rodDropMm * 0.48);
    return `<svg class="vl-svg" viewBox="0 0 680 315" aria-label="Bản vẽ kỹ thuật Dụng cụ lấy dung dịch sát khuẩn Hình 4.3 Cánh Diều">
      <rect width="680" height="315" fill="#fffdf8"/>
      <text x="16" y="23" font-size="13" font-weight="700">Bản vẽ Dụng cụ Lấy dung dịch Sát khuẩn Đạp chân (Chuẩn Cánh Diều Hình 4.2–4.3 tr.23–24)</text>
      <line x1="88" y1="48" x2="88" y2="274" stroke="#475569" stroke-width="1.2"/><text x="78" y="165" text-anchor="middle" font-size="11.5" font-weight="700" transform="rotate(-90 78 165)">Cao trụ 850 mm (Vòi 900 mm)</text>
      <rect x="130" y="262" width="150" height="16" rx="3" fill="#eab308" stroke="#1e293b" stroke-width="1.6"/>
      <rect x="172" y="48" width="18" height="214" fill="#991b1b" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="193" y="${54 + dy}" width="8" height="${192 - Math.round(dy * 0.3)}" fill="#16a34a" stroke="#14532d"/>
      <rect x="184" y="${48 + dy}" width="66" height="8" rx="2" fill="#ea580c" stroke="#7c2d12"/>
      <rect x="166" y="142" width="76" height="10" rx="2" fill="#1e3a8a"/>
      <rect x="204" y="96" width="34" height="46" rx="5" fill="#bae6fd" stroke="#0284c7" stroke-width="1.5"/>
      <rect x="190" y="${238 + Math.round(dy * 0.45)}" width="74" height="11" rx="3" fill="#c026d3" stroke="#701a75"/>
      <path d="M225 262 L219 256 L231 252 L219 248 L225 ${249 + Math.round(dy * 0.45)}" fill="none" stroke="#0284c7" stroke-width="2.4"/>
      ${p.sprayOn ? `<path d="M248 ${64 + dy} L264 ${88 + dy} M248 ${64 + dy} L254 ${92 + dy}" stroke="#06b6d4" stroke-width="2.4" stroke-dasharray="3 2"/>` : ''}
      <text x="205" y="296" text-anchor="middle" font-size="11.5" font-weight="700">Chân đế 400 × 400 × 40 mm</text>
      <rect x="336" y="44" width="324" height="248" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="352" y="68" font-size="12" font-weight="700" fill="#0f172a">Danh mục 8 chi tiết chuẩn Hình 4.3:</text>
      <text x="352" y="92" font-size="11.5" fill="#334155">(1) Chân đế 400×400×40 · (2) Lò xo hồi vị</text>
      <text x="352" y="114" font-size="11.5" fill="#334155">(3) Bàn đạp 80×200×30 (cách đế 100 mm)</text>
      <text x="352" y="136" font-size="11.5" fill="#334155">(4) Đai giữ dẫn hướng · (5) Trụ 40×60×850</text>
      <text x="352" y="158" font-size="11.5" fill="#334155">(6) Thanh dẫn 10×10×800 · (7) Giá giữ lọ</text>
      <text x="352" y="180" font-size="11.5" fill="#334155">(8) Cần ép thép 160×20×3 bắt vít thanh dẫn</text>
      <line x1="352" y1="198" x2="644" y2="198" stroke="#e2e8f0"/>
      <text x="352" y="222" font-size="11.5" font-weight="700" fill="#0369a1">Độ lún cần ép: ${vn(p.rodDropMm, 1)} mm · Lực đạp: ${vn(p.footForceN, 1)} N</text>
      <text x="352" y="246" font-size="11.5" font-weight="700" fill="${p.sprayOn ? '#15803d' : '#b45309'}">${p.sprayOn ? '✓ Đang phun dung dịch — Không chạm tay!' : 'Nhấn bàn đạp ≥ 50% để ép mở van vòi lọ'}</text>
      <text x="352" y="272" font-size="11.5" fill="#475569">Chế độ: ${p.leverMode ? 'Đòn bẩy Hình 4.2a (lợi lực ×1,45)' : 'Trực tiếp Hình 4.2b (đơn giản, bền)'}</text>
    </svg>`;
  }

  if (S.station === 'cd2_cnc') {
    const c = computeCncState(S);
    return `<svg class="vl-svg" viewBox="0 0 680 322" aria-label="Sơ đồ cấu trúc vòng kín máy CNC Hình 6.2 & Bảng lệnh G-code">
      <defs><marker id="cArr" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="5" orient="auto"><path d="M0 0 L8 3 L0 6 Z" fill="#1e293b"/></marker></defs>
      <rect width="680" height="322" fill="#fffdf8"/>
      <text x="16" y="22" font-size="13" font-weight="700">Cấu trúc Vòng kín Máy CNC (KNTT Hình 6.2) &amp; Thông dịch G-code (Bấm dòng lệnh để nhảy!)</text>
      <rect x="86" y="34" width="124" height="28" rx="6" fill="#bae6fd" stroke="#0284c7" stroke-width="1.5"/>
      <text x="148" y="53" text-anchor="middle" font-size="11.5" font-weight="700">Cổng đầu vào</text>
      <line x1="148" y1="62" x2="148" y2="82" stroke="#1e293b" stroke-width="1.6" marker-end="url(#cArr)"/>
      <rect x="52" y="84" width="192" height="44" rx="7" fill="#fde047" stroke="#ca8a04" stroke-width="1.8"/>
      <text x="148" y="111" text-anchor="middle" font-size="12" font-weight="700">Bộ điều khiển máy CNC</text>
      <line x1="244" y1="98" x2="278" y2="98" stroke="#1e293b" stroke-width="1.6" marker-end="url(#cArr)"/>
      <rect x="280" y="80" width="96" height="36" rx="6" fill="#fef08a" stroke="#ca8a04"/>
      <text x="328" y="102" text-anchor="middle" font-size="11.5" font-weight="700">Hiển thị</text>
      <path d="M104 128 V164 H64 V188" fill="none" stroke="#1e293b" stroke-width="1.6" marker-end="url(#cArr)"/>
      <rect x="16" y="190" width="102" height="44" rx="6" fill="#fed7aa" stroke="#ea580c" stroke-width="1.6"/>
      <text x="67" y="216" text-anchor="middle" font-size="11.5" font-weight="700">Hệ dẫn động</text>
      <line x1="118" y1="212" x2="146" y2="212" stroke="#1e293b" stroke-width="1.6" marker-end="url(#cArr)"/>
      <rect x="148" y="190" width="102" height="44" rx="6" fill="#bbf7d0" stroke="#16a34a" stroke-width="1.6"/>
      <text x="199" y="216" text-anchor="middle" font-size="11.5" font-weight="700">Máy công cụ</text>
      <line x1="250" y1="212" x2="276" y2="212" stroke="#1e293b" stroke-width="1.6" marker-end="url(#cArr)"/>
      <rect x="278" y="190" width="98" height="44" rx="6" fill="#e9d5ff" stroke="#7e22ce" stroke-width="1.6"/>
      <text x="327" y="216" text-anchor="middle" font-size="11.5" font-weight="700">Phản hồi kín</text>
      <path d="M327 190 V132 H246" fill="none" stroke="#7e22ce" stroke-width="1.8" marker-end="url(#cArr)"/>
      <text x="196" y="264" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">Tọa độ thực: X=${vn(c.xMm, 1)} · Y=${vn(c.yMm, 1)} · Z=${vn(c.zMm, 1)} mm</text>
      <text x="196" y="288" text-anchor="middle" font-size="11.5" fill="#334155">Vc = ${vn(c.vcMmin, 1)} m/ph · Lượng chạy dao F = ${c.feedRate} mm/ph</text>
      <rect x="392" y="36" width="272" height="270" rx="10" fill="#0f172a" stroke="#334155"/>
      <text x="406" y="58" font-size="11.5" font-weight="700" fill="#38bdf8">MÃ LỆNH CAM → G-CODE (${c.mode === 'mill_3axis' ? 'PHAY 3 TRỤC' : 'TIỆN CNC'}):</text>
      ${GCODE_MILL.map((g, i) => `<g data-gline="${i}" style="cursor:pointer">
        <rect x="400" y="${68 + i * 28}" width="256" height="24" rx="5" fill="${i === c.activeIdx ? '#1d4ed8' : '#1e293b'}"/>
        <text x="410" y="${84 + i * 28}" font-size="11.5" font-weight="${i === c.activeIdx ? '700' : '500'}" fill="${i === c.activeIdx ? '#fef08a' : '#e2e8f0'}">${g.n} ${esc(g.cmd)}</text>
      </g>`).join('')}
    </svg>`;
  }

  const pr = computePrint3dState(S);
  const tag = pr.mode === 'fdm' ? ['3A · ĐÙN NÓNG CHẢY FDM (CD Hình 10.3)', 'Sợi nhựa rắn PLA/ABS → Đầu gia nhiệt 210°C → Đùn từng lớp', '#ea580c']
    : pr.mode === 'sla' ? ['3B · QUANG HOÁ BỂ NHỰA SLA (CD Hình 10.1)', 'Tia Laser UV + Gương quét → Đông cứng mặt nhựa lỏng', '#7e22ce']
      : ['3C · THIÊU KẾT BỘT LASER SLS (CD Hình 10.5)', 'Buồng cấp đẩy lên → Trục rải bột (6) → Laser thiêu kết bột', '#b45309'];
  return `<svg class="vl-svg" viewBox="0 0 680 315" aria-label="Sơ đồ phân loại & nguyên lí Công nghệ In 3D Hình 9.2 & Hình 10.1-10.5">
    <rect width="680" height="315" fill="#fffdf8"/>
    <text x="16" y="23" font-size="13" font-weight="700">Phân loại Công nghệ In 3D (KNTT Hình 9.2) &amp; Tiến trình Cắt lớp Bồi đắp</text>
    <rect x="20" y="42" width="198" height="62" rx="8" fill="${pr.mode === 'sla' ? '#f3e8ff' : '#f8fafc'}" stroke="${pr.mode === 'sla' ? '#7e22ce' : '#cbd5e1'}" stroke-width="${pr.mode === 'sla' ? 2.5 : 1.3}"/>
    <text x="119" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#6b21a8">1. Quang hoá (Lỏng)</text>
    <text x="119" y="86" text-anchor="middle" font-size="11.5" fill="#334155">SLA (Laser UV) · DLP</text>
    <rect x="240" y="42" width="198" height="62" rx="8" fill="${pr.mode === 'fdm' ? '#ffedd5' : '#f8fafc'}" stroke="${pr.mode === 'fdm' ? '#ea580c' : '#cbd5e1'}" stroke-width="${pr.mode === 'fdm' ? 2.5 : 1.3}"/>
    <text x="339" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">2. Đùn vật liệu (Sợi/Gel)</text>
    <text x="339" y="86" text-anchor="middle" font-size="11.5" fill="#334155">FDM (Nhựa sợi) · LDM</text>
    <rect x="460" y="42" width="200" height="62" rx="8" fill="${pr.mode === 'sls' ? '#fef3c7' : '#f8fafc'}" stroke="${pr.mode === 'sls' ? '#b45309' : '#cbd5e1'}" stroke-width="${pr.mode === 'sls' ? 2.5 : 1.3}"/>
    <text x="560" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">3. Liên kết bột (Bột)</text>
    <text x="560" y="86" text-anchor="middle" font-size="11.5" fill="#334155">SLS (Laser) · 3DP (Keo)</text>
    <rect x="20" y="120" width="640" height="178" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="38" y="146" font-size="11.5" font-weight="700" fill="${tag[2]}">${tag[0]}: ${tag[1]}</text>
    <text x="38" y="170" font-size="11.5" fill="#334155">• Quy trình số (CD Hình 9.9): Thiết kế CAD 3D → Xuất tệp .STL → Cắt lớp Slicer (.gcode) → Bồi đắp từng lớp</text>
    <text x="38" y="194" font-size="11.5" fill="#334155">• Kết cấu đỡ (KNTT Hình 8.13): ${pr.needSupport ? 'CẦN kết cấu đỡ cho phần nhô > 45° (bẻ bỏ sau khi in)' : 'KHÔNG cần kết cấu đỡ — lớp bột xung quanh tự đỡ chi tiết!'}</text>
    ${Array.from({length: 16}, (_, i) => `<rect x="${42 + i * 22}" y="232" width="18" height="22" rx="3" fill="${i < pr.curLayer ? tag[2] : '#e2e8f0'}"/>`).join('')}
    <text x="412" y="248" font-size="12" font-weight="700" fill="#0f172a">Lớp ${pr.curLayer}/${pr.totalLayers} (Cao ${vn(pr.builtHmm, 1)} mm · ${pr.massG} g)</text>
    <text x="38" y="280" font-size="11.5" font-weight="700" fill="#15803d">Chiều dày mỗi lớp Δh = ${vn(pr.layerHmm, 2)} mm · Thời gian in ước tính: ~${pr.estMin} phút</text>
  </svg>`;
}
