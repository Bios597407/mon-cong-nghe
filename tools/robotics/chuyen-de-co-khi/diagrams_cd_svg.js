// Hệ thống Sơ đồ Kỹ thuật 2D SVG chuẩn 2 SGK Chuyên đề CN11: Pascal bảo toàn diện tích, Đòn bẩy đôi H4.2a vs Trực tiếp H4.2b, G-code Phay X-Y-Z vs Tiện X-Z riêng biệt & Mặt cắt Slicer Infill %.
import {computeProjectState, computeCncState, computePrint3dState, gioPhut} from './kinematics_cd.js';

const vn = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n).replace('.', ',') : '—');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

export function renderCdDiagramSvg(S) {
  if (S.station === 'cd1_project') {
    const p = computeProjectState(S);
    if (p.mode !== 'sanitizer_pedal') {
      const w1 = 56, w2 = Math.round(56 * p.ratioD);
      const dh1 = Math.round(p.liftU * 40), h1 = 84 - dh1, h2 = 42 + +(dh1 / p.gain).toFixed(1); // s₂ = s₁ / (D₂/D₁)²: thể tích dầu hai bên bằng nhau
      const x2Mid = 264 + Math.round(w2 / 2);
      return `<svg class="vl-svg" viewBox="0 0 680 315" aria-label="Sơ đồ Nguyên lí Thủy lực Pascal Hình 4.1 & Tay gắp Hình 4.2-4.4">
        <defs><marker id="pArr" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="5" orient="auto"><path d="M0 0 L8 3 L0 6 Z" fill="#0284c7"/></marker></defs>
        <rect width="680" height="315" fill="#fffdf8"/>
        <text x="16" y="23" font-size="13" font-weight="700">Nguyên lí Thủy lực Pascal (KNTT Hình 4.1–4.4 tr.18–20): p = F₁/A₁ = F₂/A₂ · A₁s₁ = A₂s₂</text>
        <rect x="22" y="36" width="184" height="32" rx="14" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
        <text x="114" y="57" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">1. Xi-lanh chủ động (A₁)</text>
        <line x1="208" y1="52" x2="244" y2="52" stroke="#0284c7" stroke-width="2.2" marker-end="url(#pArr)"/>
        <rect x="248" y="36" width="170" height="32" rx="14" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.5"/>
        <text x="333" y="57" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">2. Ống dẫn mềm kín mạch</text>
        <line x1="420" y1="52" x2="454" y2="52" stroke="#0284c7" stroke-width="2.2" marker-end="url(#pArr)"/>
        <rect x="458" y="36" width="202" height="32" rx="14" fill="#ffedd5" stroke="#ea580c" stroke-width="1.5"/>
        <text x="559" y="57" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">3. Xi-lanh chấp hành (A₂)</text>
        <rect x="64" y="146" width="${w1}" height="112" rx="4" fill="#f1f5f9" stroke="#334155" stroke-width="2"/>
        <rect x="66" y="${256 - h1}" width="${w1 - 4}" height="${h1}" fill="#38bdf8" opacity="0.68"/>
        <rect x="66" y="${247 - h1}" width="${w1 - 4}" height="9" fill="#0f172a"/><rect x="88" y="${221 - h1}" width="8" height="26" fill="#64748b"/>
        <rect x="78" y="${215 - h1}" width="28" height="7" rx="2" fill="#0284c7"/>
        <text x="92" y="84" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">F₁ = ${p.F1} N ↓ (D₁=${p.D1}mm)</text>
        <text x="92" y="101" text-anchor="middle" font-size="11.5" fill="#0369a1">s₁ = ${vn(p.s1LiftMm, 1)} mm</text>
        <rect x="${64 + w1}" y="238" width="${200 - w1}" height="16" fill="#38bdf8" opacity="0.68" stroke="#334155" stroke-width="1.6"/>
        <rect x="264" y="146" width="${w2}" height="112" rx="4" fill="#f1f5f9" stroke="#334155" stroke-width="2"/>
        <rect x="266" y="${256 - h2}" width="${w2 - 4}" height="${h2}" fill="#fb923c" opacity="0.74"/>
        <rect x="266" y="${247 - h2}" width="${w2 - 4}" height="9" fill="#0f172a"/>
        <rect x="${x2Mid - 5}" y="${221 - h2}" width="10" height="26" fill="#64748b"/>
        <rect x="${x2Mid - 22}" y="${215 - h2}" width="44" height="8" rx="2" fill="#ea580c"/>
        <text x="${x2Mid}" y="84" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">↑ F₂ = ${vn(p.F2, 1)} N (D₂=${vn(p.D2, 1)}mm)</text>
        <text x="${x2Mid}" y="101" text-anchor="middle" font-size="11.5" fill="#c2410c">s₂ = ${vn(p.s2LiftMm, 1)} mm</text>
        <text x="200" y="286" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e293b">Áp suất p = ${vn(p.pKpa, 1)} kPa · Thể tích A₁s₁ = A₂s₂ = ${vn(p.volSlaveMm3 / 1000, 2)} cm³</text>
        <rect x="404" y="88" width="258" height="206" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
        <text x="418" y="112" font-size="12" font-weight="700" fill="#0f172a">Chuẩn cơ khí Hình 4.2–4.4:</text>
        <text x="418" y="134" font-size="11.5" fill="#334155">• (1) Khung cột đôi · (2) Cánh tay bản lề</text>
        <text x="418" y="154" font-size="11.5" fill="#334155">• (3,4,7) Thanh răng ăn khớp 2 bánh răng</text>
        <text x="418" y="174" font-size="11.5" fill="#334155">• (5) XL nâng D₂=${vn(p.D2, 1)} mm (s₂=${vn(p.s2LiftMm, 1)} mm)</text>
        <text x="418" y="194" font-size="11.5" fill="#334155">• (6,8) Tay quay – con trượt L₈ = 68 mm</text>
        <line x1="418" y1="210" x2="648" y2="210" stroke="#e2e8f0"/>
        <text x="418" y="234" font-size="11.5" font-weight="700" fill="#15803d">Lợi lực ×${vn(p.gain, 2)} ⇄ Thiệt đường đi ×${vn(p.gain, 2)}</text>
        <text x="418" y="258" font-size="11.5" fill="#475569">${esc(p.phaseName)}</text>
      </svg>`;
    }

    const dy = Math.round(p.rodDropMm * 0.45);
    const drawMech = p.leverMode
      ? `<polygon points="184,262 177,250 191,250" fill="#334155"/>
         <line x1="152" y1="${246 - Math.round(dy * 0.8)}" x2="246" y2="${242 + Math.round(dy * 1.1)}" stroke="#c026d3" stroke-width="7" stroke-linecap="round"/>
         <circle cx="184" cy="246" r="4" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/>
         <rect x="150" y="${54 - Math.round(dy * 0.8)}" width="7" height="192" fill="#16a34a" stroke="#14532d"/>
         <line x1="152" y1="${54 - Math.round(dy * 0.8)}" x2="246" y2="${52 + dy}" stroke="#ea580c" stroke-width="7" stroke-linecap="round"/>
         <circle cx="181" cy="52" r="4" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/>
         <path d="M226 262 L221 255 L231 250 L221 245 L226 ${243 + dy}" fill="none" stroke="#0284c7" stroke-width="2.3"/>
         <text x="142" y="160" text-anchor="end" font-size="11.5" font-weight="700" fill="#15803d">↑ Đẩy</text>`
      : `<rect x="194" y="${52 + dy}" width="8" height="192" fill="#16a34a" stroke="#14532d"/>
         <rect x="190" y="${48 + dy}" width="62" height="7" rx="2" fill="#ea580c" stroke="#7c2d12"/>
         <circle cx="198" cy="${51 + dy}" r="2.6" fill="#e2e8f0" stroke="#0f172a"/>
         <rect x="190" y="${238 + dy}" width="72" height="10" rx="3" fill="#c026d3" stroke="#701a75"/>
         <path d="M228 262 L222 256 L234 251 L222 246 L228 ${248 + dy}" fill="none" stroke="#0284c7" stroke-width="2.3"/>
         <rect x="188" y="96" width="17" height="7" rx="2" fill="#7c3aed"/><rect x="188" y="196" width="17" height="7" rx="2" fill="#7c3aed"/>`;

    return `<svg class="vl-svg" viewBox="0 0 680 315" aria-label="Bản vẽ kỹ thuật Dụng cụ lấy dung dịch sát khuẩn Hình 4.2a/b & Hình 4.3 Cánh Diều">
      <rect width="680" height="315" fill="#fffdf8"/>
      <text x="16" y="23" font-size="13" font-weight="700">Dụng cụ Sát khuẩn Đạp chân — ${p.leverMode ? 'Cơ cấu 2 Đòn bẩy đảo chiều (CD Hình 4.2a tr.23)' : 'Cơ cấu Trực tiếp Thanh dẫn cứng 800 mm (CD Hình 4.2b & 4.3)'}</text>
      <line x1="88" y1="48" x2="88" y2="274" stroke="#475569" stroke-width="1.2"/><text x="76" y="165" text-anchor="middle" font-size="11.5" font-weight="700" transform="rotate(-90 76 165)">Trụ 850 mm · Vòi 900 mm</text>
      <rect x="128" y="262" width="154" height="15" rx="3" fill="#eab308" stroke="#1e293b" stroke-width="1.6"/>
      <rect x="172" y="48" width="17" height="214" fill="#991b1b" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="206" y="142" width="46" height="9" rx="2" fill="#1e3a8a"/>
      <line x1="189" y1="146" x2="206" y2="146" stroke="#1e3a8a" stroke-width="3" stroke-dasharray="4 2"/>
      <rect x="212" y="96" width="34" height="46" rx="5" fill="#bae6fd" stroke="#0284c7" stroke-width="1.5"/>
      <rect x="225" y="${62 + dy}" width="8" height="${34 - dy}" fill="#64748b"/><line x1="229" y1="${62 + dy}" x2="250" y2="${62 + dy}" stroke="#0f172a" stroke-width="3"/>
      ${drawMech}
      ${p.sprayOn ? `<path d="M252 ${66 + dy} L268 ${92 + dy} M252 ${66 + dy} L257 ${95 + dy}" stroke="#06b6d4" stroke-width="2.4" stroke-dasharray="3 2"/>` : ''}
      <text x="205" y="296" text-anchor="middle" font-size="11.5" font-weight="700">Chân đế 400 × 400 × 40 mm</text>
      <rect x="332" y="44" width="330" height="248" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="348" y="68" font-size="12" font-weight="700" fill="#0f172a">Cấu tạo chuẩn bản vẽ Hình 4.2–4.3:</text>
      <text x="348" y="91" font-size="11.5" fill="#334155">(1) Chân đế 400×400×40 · (2) Lò xo hồi vị</text>
      <text x="348" y="113" font-size="11.5" fill="#334155">(3) Bàn đạp 80×200×30 (${p.leverMode ? 'có gối bản lề dưới đế' : 'gắn cứng thanh dẫn'})</text>
      <text x="348" y="135" font-size="11.5" fill="#334155">(4) Đai giữ chữ U · (5) Trụ thép 40×60×850</text>
      <text x="348" y="157" font-size="11.5" fill="#334155">(6) Thanh dẫn cứng 10×10×800 (thép, không co giãn)</text>
      <text x="348" y="179" font-size="11.5" fill="#334155">(7) Giá lọ tay đôi · (8) Cần ép 160×20×3</text>
      <line x1="348" y1="196" x2="646" y2="196" stroke="#e2e8f0"/>
      <text x="348" y="220" font-size="11.5" font-weight="700" fill="#0369a1">Đạp ${vn(p.pedalDropMm, 1)} mm → Cần ép hạ ${vn(p.rodDropMm, 1)} mm · Lực chân ${vn(p.footForceN, 1)} N</text>
      <text x="348" y="244" font-size="11.5" font-weight="700" fill="${p.sprayOn ? '#15803d' : '#b45309'}">${p.sprayOn ? '✓ ĐANG PHUN SÁT KHUẨN — Không chạm tay!' : 'Lò xo (2) giữ van đóng kín (nhấn từ ${Math.ceil(1650 * p.leverage / 36)}% để phun)'}</text>
      <text x="348" y="270" font-size="11.5" fill="#475569">${p.leverMode ? 'Hình 4.2a: Thanh sau đẩy LÊN, lợi lực ×1,46' : 'Hình 4.2b/4.3: Bàn đạp kéo thẳng thanh dẫn xuống'}</text>
    </svg>`;
  }

  if (S.station === 'cd2_cnc') {
    const c = computeCncState(S), isMill = c.mode !== 'lathe_revolve';
    const coordStr = isMill
      ? `Gốc W (G54): X=${vn(c.xMm, 1)} · Y=${vn(c.yMm, 1)} · Z=${vn(c.zMm, 1)} mm`
      : `Tọa độ Tiện X–Z: X=Ø${vn(c.latheXdiaMm, 1)} mm · Z=${vn(c.latheZmm, 1)} mm`;
    const subStr = isMill
      ? `Vc = ${vn(c.vcMmin, 1)} m/ph · ${c.feedRate ? `F = ${c.feedRate} mm/ph` : /G00/.test(c.blk.cmd) ? 'chạy nhanh G00' : 'dao đứng yên'}`
      : `Vc = ${vn(c.vcMmin, 1)} m/ph · ${c.feedPerRev ? `F = ${vn(c.feedPerRev, 2)} mm/vg` : /G00/.test(c.blk.cmd) ? 'chạy nhanh G00' : 'dao đứng yên'} · Dao #${c.turretSlot}`;
    return `<svg class="vl-svg" viewBox="0 0 680 ${c.progList.length > 8 ? 376 : 322}" aria-label="Sơ đồ cấu trúc vòng kín máy CNC & Chương trình G-code">
      <defs><marker id="cArr" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="6" markerHeight="5" orient="auto"><path d="M0 0 L8 3 L0 6 Z" fill="#1e293b"/></marker></defs>
      <rect width="680" height="${c.progList.length > 8 ? 376 : 322}" fill="#fffdf8"/>
      <text x="16" y="22" font-size="13" font-weight="700">Vòng Phản hồi Kín MCU (KNTT H6.2 · CD H6.3) &amp; G-code ${isMill ? 'Phay 3 trục X–Y–Z' : 'Tiện 2 trục X–Z'}</text>
      <rect x="82" y="34" width="132" height="28" rx="6" fill="#bae6fd" stroke="#0284c7" stroke-width="1.5"/>
      <text x="148" y="53" text-anchor="middle" font-size="11.5" font-weight="700">Thiết bị đầu vào</text>
      <line x1="148" y1="62" x2="148" y2="82" stroke="#1e293b" stroke-width="1.6" marker-end="url(#cArr)"/>
      <rect x="44" y="84" width="206" height="46" rx="7" fill="#fde047" stroke="#ca8a04" stroke-width="1.8"/>
      <text x="147" y="104" text-anchor="middle" font-size="11.8" font-weight="700">Bộ điều khiển MCU</text>
      <text x="147" y="121" text-anchor="middle" font-size="11.5" fill="#713f12">(Khối DPU + Khối CLU)</text>
      <line x1="250" y1="98" x2="278" y2="98" stroke="#1e293b" stroke-width="1.6" marker-end="url(#cArr)"/>
      <rect x="280" y="80" width="96" height="36" rx="6" fill="#fef08a" stroke="#ca8a04"/>
      <text x="328" y="102" text-anchor="middle" font-size="11.5" font-weight="700">Màn hình</text>
      <path d="M104 130 V164 H64 V188" fill="none" stroke="#1e293b" stroke-width="1.6" marker-end="url(#cArr)"/>
      <rect x="14" y="190" width="106" height="44" rx="6" fill="#fed7aa" stroke="#ea580c" stroke-width="1.6"/>
      <text x="67" y="210" text-anchor="middle" font-size="11.5" font-weight="700">Servo + Vít me</text>
      <text x="67" y="226" text-anchor="middle" font-size="11.5" fill="#9a3412">Hệ dẫn động</text>
      <line x1="120" y1="212" x2="146" y2="212" stroke="#1e293b" stroke-width="1.6" marker-end="url(#cArr)"/>
      <rect x="148" y="190" width="102" height="44" rx="6" fill="#bbf7d0" stroke="#16a34a" stroke-width="1.6"/>
      <text x="199" y="216" text-anchor="middle" font-size="11.5" font-weight="700">Máy công cụ</text>
      <line x1="250" y1="212" x2="276" y2="212" stroke="#1e293b" stroke-width="1.6" marker-end="url(#cArr)"/>
      <rect x="278" y="190" width="98" height="44" rx="6" fill="#e9d5ff" stroke="#7e22ce" stroke-width="1.6"/>
      <text x="327" y="210" text-anchor="middle" font-size="11.5" font-weight="700">Encoder</text>
      <text x="327" y="226" text-anchor="middle" font-size="11.5" fill="#581c87">Vị trí &amp; Tốc độ</text>
      <path d="M327 190 V132 H252" fill="none" stroke="#7e22ce" stroke-width="1.8" marker-end="url(#cArr)"/>
      <text x="196" y="264" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">${coordStr}</text>
      <text x="196" y="288" text-anchor="middle" font-size="11.5" fill="#334155">${subStr}</text>
      <rect x="388" y="36" width="278" height="${c.progList.length > 8 ? 326 : 270}" rx="10" fill="#0f172a" stroke="#334155"/>
      <text x="400" y="58" font-size="11.5" font-weight="700" fill="#38bdf8">${isMill ? 'G-CODE PHAY 3 TRỤC (X–Y–Z · ATC):' : 'G-CODE TIỆN 2 TRỤC (X–Z · REVOLVE):'}</text>
      ${c.progList.map((g, i, L, dy = L.length > 8 ? 24 : 28) => `<g data-gline="${i}" style="cursor:pointer">
        <rect x="396" y="${68 + i * dy}" width="262" height="${dy - 4}" rx="5" fill="${i === c.activeIdx ? '#1d4ed8' : '#1e293b'}"/>
        <text x="405" y="${68 + i * dy + dy / 2 + 2}" font-size="11.5" font-weight="${i === c.activeIdx ? '700' : '500'}" fill="${i === c.activeIdx ? '#fef08a' : '#e2e8f0'}">${g.n} ${esc(g.cmd)}</text>
      </g>`).join('')}
    </svg>`;
  }

  const pr = computePrint3dState(S);
  const tag = pr.mode === 'fdm' ? ['3A · ĐÙN SỢI FDM (CD H10.3)', 'Sợi PLA Ø1,75 → Đầu đùn 210°C trên cổng trục X–Y', '#ea580c']
    : pr.mode === 'sla' ? ['3B · QUANG HOÁ SLA (CD H10.1)', 'Dao gạt (4) phủ nhựa → Laser UV + Gương Galvo 45°', '#7e22ce']
      : ['3C · THIÊU KẾT BỘT SLS (CD H10.5)', '2 xi-lanh kín + Trục rải (6) quay → Laser Galvo 45°', '#b45309'];
  const nGrid = Math.max(2, Math.round((pr.infillPct / 100) * 7));
  const gridStep = Math.round(72 / nGrid);
  const gridLines = pr.mode !== 'fdm' ? '' : Array.from({length: nGrid - 1}, (_, i) => {
    const o = (i + 1) * gridStep;
    return `<line x1="${556 + o}" y1="158" x2="${556 + o}" y2="230" stroke="${tag[2]}" stroke-width="1.6" opacity="0.78"/><line x1="556" y1="${158 + o}" x2="628" y2="${158 + o}" stroke="${tag[2]}" stroke-width="1.6" opacity="0.78"/>`;
  }).join('');

  return `<svg class="vl-svg" viewBox="0 0 680 315" aria-label="Sơ đồ phân loại Công nghệ In 3D Hình 9.2 & Mặt cắt Slicer Infill">
    <rect width="680" height="315" fill="#fffdf8"/>
    <text x="16" y="23" font-size="13" font-weight="700">Phân loại Công nghệ In 3D (KNTT H9.2) &amp; Mặt cắt Lớp in Slicer (KNTT H11.8 · CD Bảng 12.1)</text>
    <rect x="20" y="38" width="198" height="58" rx="8" fill="${pr.mode === 'sla' ? '#f3e8ff' : '#f8fafc'}" stroke="${pr.mode === 'sla' ? '#7e22ce' : '#cbd5e1'}" stroke-width="${pr.mode === 'sla' ? 2.4 : 1.3}"/>
    <text x="119" y="60" text-anchor="middle" font-size="11.5" font-weight="700" fill="#6b21a8">1. Quang hoá (Lỏng)</text>
    <text x="119" y="80" text-anchor="middle" font-size="11.5" fill="#334155">SLA (Laser UV) · DLP</text>
    <rect x="240" y="38" width="198" height="58" rx="8" fill="${pr.mode === 'fdm' ? '#ffedd5' : '#f8fafc'}" stroke="${pr.mode === 'fdm' ? '#ea580c' : '#cbd5e1'}" stroke-width="${pr.mode === 'fdm' ? 2.4 : 1.3}"/>
    <text x="339" y="60" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">2. Đùn vật liệu (Sợi/Gel)</text>
    <text x="339" y="80" text-anchor="middle" font-size="11.5" fill="#334155">FDM (Nhựa sợi) · LDM</text>
    <rect x="460" y="38" width="200" height="58" rx="8" fill="${pr.mode === 'sls' ? '#fef3c7' : '#f8fafc'}" stroke="${pr.mode === 'sls' ? '#b45309' : '#cbd5e1'}" stroke-width="${pr.mode === 'sls' ? 2.4 : 1.3}"/>
    <text x="560" y="60" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">3. Liên kết bột (Bột)</text>
    <text x="560" y="80" text-anchor="middle" font-size="11.5" fill="#334155">SLS (Laser) · 3DP (Keo)</text>
    <rect x="20" y="110" width="640" height="190" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="36" y="136" font-size="11.5" font-weight="700" fill="${tag[2]}">${tag[0]}: ${tag[1]}</text>
    <text x="36" y="160" font-size="11.5" fill="#334155">• Quy trình số (CD H9.9): CAD 3D → Tệp lưới .STL (H8.12) → Cắt lớp Slicer (.gcode)</text>
    <text x="36" y="184" font-size="11.5" fill="#334155">• Kết cấu đỡ (KNTT H8.13): ${pr.needSupport ? 'CẦN cột đỡ cho phần nhô > 45°' : 'KHÔNG cần cột đỡ (bột nhựa tự đỡ)'}</text>
    <text x="36" y="208" font-size="11.5" fill="#334155">• Pha lớp ${pr.curLayer}: ${pr.recoating ? 'Đang gạt/cán phủ lớp vật liệu phẳng mới (Laser ngắt)' : pr.scanningWall ? 'Đang chạy đường viền ngoài (Wall)' : pr.mode === 'fdm' ? 'Đang chạy lưới điền đầy (Infill)' : 'Laser đang quét đặc bên trong'}</text>
    ${Array.from({length: 16}, (_, i) => `<rect x="${36 + i * 21}" y="232" width="17" height="20" rx="3" fill="${i < pr.curLayer ? tag[2] : '#e2e8f0'}"/>`).join('')}
    <text x="382" y="247" font-size="11.5" font-weight="700" fill="#0f172a">Lớp ${pr.curLayer}/16 (${vn(pr.builtHmm, 1)} mm)</text>
    <text x="36" y="282" font-size="11.5" font-weight="700" fill="#15803d">Δh = ${vn(pr.layerHmm, 2)} mm → ${pr.realLayers} lớp thật (hình gộp còn 16) · Cả vật: khoảng ${gioPhut(pr.estMin)}, ${pr.massG} g</text>
    <rect x="548" y="150" width="88" height="88" rx="8" fill="${pr.mode === 'fdm' ? '#fff' : tag[2] + '55'}" stroke="${tag[2]}" stroke-width="4"/>
    ${gridLines}
    <text x="592" y="256" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">${pr.mode === 'fdm' ? `Vỏ + lưới ${pr.infillPct}%` : 'Quét đặc 100%'}</text>
  </svg>`;
}
