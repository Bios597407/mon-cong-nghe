// 6 Sơ đồ Nguyên lí Kỹ thuật SVG (viewBox 680x260, mọi chữ >= 11.5px) chuẩn 5 SGK PDF.
import {computeClutchState, computeGearboxState, computeCardanState, computeDiffState, computeVehicleMetrics} from './kinematics_sim.js';

const AR = '<defs><marker id="arO" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ea580c"/></marker></defs>';
const box = (x, y, w, h, fill, stroke, t1, t2 = '', tc = '#0f172a') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>`
  + `<text x="${x + w / 2}" y="${y + (t2 ? h * 0.43 : h * 0.56)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${tc}">${t1}</text>`
  + (t2 ? `<text x="${x + w / 2}" y="${y + h * 0.76}" text-anchor="middle" font-size="11.5" fill="#475569">${t2}</text>` : '');

export function renderDrivetrainSvg(S) {
  const cl = computeClutchState(S), gb = computeGearboxState(S), cd = computeCardanState(S), df = computeDiffState(S), vm = computeVehicleMetrics(S);
  if (S.station === 'overview') {
    const lm = S.layoutMode || 'fr';
    if (lm === 'awd') {
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ hệ thống truyền lực 2 cầu Hình O7.1">
        <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Hình O7.1 SGK Cánh Diều tr.130 — Truyền lực 2 cầu chủ động (4WD + Hộp số phụ 8)</text>
        ${box(20, 94, 88, 56, '#fee2e2', '#dc2626', '2. Động cơ', `${S.rpm} v/p`)}
        ${box(126, 94, 84, 56, '#fef3c7', '#d97706', '3. Ly hợp', `${Math.round(cl.engageK * 100)}%`)}
        ${box(228, 94, 96, 56, '#dbeafe', '#2563eb', '4. Hộp số', `Số ${gb.gear}`)}
        ${box(342, 94, 108, 56, '#e0f2fe', '#0284c7', '8. Hộp số phụ', S.lowRange ? 'Cầu chậm' : 'Chia 2 cầu')}
        ${box(474, 46, 186, 54, '#dcfce7', '#16a34a', '10+1. Đồng tốc & Vi sai T', '9. Bánh trước chủ động')}
        ${box(474, 152, 186, 54, '#fff7ed', '#ea580c', '5+6. Các-đăng & Vi sai S', '7. Bánh sau chủ động')}
        <path d="M108 122 H126 M210 122 H228 M324 122 H342 M450 112 L474 74 M450 132 L474 178" fill="none" stroke="#ea580c" stroke-width="2.6" marker-end="url(#arO)"/>
        <text x="340" y="236" text-anchor="middle" font-size="11.5" fill="#334155">Mô-men chia từ Hộp số phụ (8) qua Các-đăng đồng tốc (10) tới cầu trước &amp; khác tốc (5) tới cầu sau</text>${AR}</svg>`;
    }
    if (lm === 'moto' || lm === 'ev') {
      const m = lm === 'moto';
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ truyền lực EV và Xe máy">
        <text x="340" y="24" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">${m ? 'Sách cũ Bài 34 H34.4 &amp; KNTT tr.120 — Truyền lực Xe máy (Vỏ chung)' : 'KNTT tr.118 &amp; Cánh Diều tr.114 — Truyền lực Ô tô điện EV'}</text>
        ${box(28, 86, 136, 72, m ? '#fee2e2' : '#dcfce7', m ? '#dc2626' : '#16a34a', m ? '1. Động cơ xăng' : 'Pin & Inverter', m ? '1–2 xi lanh' : 'Điều khiển dòng')}
        ${box(196, 86, 146, 72, '#fef3c7', '#d97706', m ? '2+3. Ly hợp &amp; Hộp số' : 'Mô-tơ điện kéo', m ? 'Li tâm · 3–4 cấp (0 R)' : 'Không cần ly hợp')}
        ${box(374, 86, 128, 72, '#dbeafe', '#2563eb', m ? '4. Bộ truyền xích' : 'Hộp giảm tốc', m ? 'Hoặc các-đăng' : '1 cấp cố định')}
        ${box(534, 86, 120, 72, '#f1f5f9', '#334155', m ? '5. 1 Bánh sau' : 'Vi sai &amp; Bánh xe', m ? 'Không cần vi sai!' : `${vm.wheelTorqueNm} N·m`)}
        <path d="M164 122 H196 M342 122 H374 M502 122 H534" fill="none" stroke="#ea580c" stroke-width="2.8" marker-end="url(#arO)"/>
        <text x="340" y="218" text-anchor="middle" font-size="11.5" fill="#334155">${m ? 'Xe máy tích hợp chung vỏ lốc máy, truyền lực tới 1 bánh sau nên không cần số lùi R hay bộ vi sai' : 'Động cơ điện đạt mô-men tối đa ngay từ 0 v/p nên lược bỏ ly hợp &amp; hộp số nhiều cấp'}</text>${AR}</svg>`;
    }
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ hệ thống truyền lực ô tô">
      <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H22.2 · Cánh Diều H24.1 · Sách cũ H33.1 — Hệ thống Truyền lực (${lm.toUpperCase()})</text>
      ${box(22, 86, 108, 66, '#fee2e2', '#dc2626', 'Động cơ', `${S.rpm} v/p`)}
      ${box(148, 86, 102, 66, '#fef3c7', '#d97706', '1. Ly hợp', `${Math.round(cl.engageK * 100)}%`)}
      ${box(268, 86, 114, 66, '#dbeafe', '#2563eb', lm === 'ff' ? '2. HS 2 trục' : '2. Hộp số', `Số ${gb.gear} (i=${gb.ratio})`)}
      ${box(400, 86, 116, 66, lm === 'ff' ? '#f1f5f9' : '#e0f2fe', '#0284c7', lm === 'ff' ? 'Gắn liền (FF)' : '3. Các-đăng', lm === 'ff' ? 'Bỏ trục dọc' : `β=${cd.betaDeg}°`)}
      ${box(534, 86, 124, 66, '#dcfce7', '#16a34a', '4–5. Vi sai &amp; BT', `${vm.speedKmh} km/h`)}
      <path d="M130 119 H148 M250 119 H268 M382 119 H400 M516 119 H534" fill="none" stroke="#ea580c" stroke-width="2.6" marker-end="url(#arO)"/>
      <text x="340" y="205" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Tỉ số tổng iΣ = ${vm.totalRatio} · Mô-men bánh chủ động = ${vm.wheelTorqueNm} N·m</text>
      <text x="340" y="230" text-anchor="middle" font-size="11.5" fill="#475569">Vật liệu vỏ cầu/hộp số đúc gang/hợp kim nhôm (có thể tạo mẫu in 3D SLS CĐ CD H10.6a)</text>${AR}</svg>`;
  }
  if (S.station === 'clutch') {
    const gap = Math.round(cl.gapMm * 5);
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ nguyên lí Ly hợp Hình 22.3 và 24.2">
      <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H22.3 &amp; Cánh Diều H24.2 — Ly hợp ma sát 1 đĩa (${cl.pct}% bàn đạp · ${cl.discTempC}°C)</text>
      <rect x="64" y="60" width="32" height="132" rx="4" fill="#334155"/><text x="80" y="212" text-anchor="middle" font-size="11.5" font-weight="700">1. Bánh đà</text>
      <rect x="${100 + gap}" y="68" width="14" height="116" rx="3" fill="${S.wornDisc ? '#ef4444' : '#d97706'}"/><text x="122" y="54" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b45309">2. Đĩa ma sát</text>
      <rect x="${120 + gap * 2}" y="68" width="24" height="116" rx="4" fill="#94a3b8" stroke="#334155"/><text x="158" y="212" text-anchor="middle" font-size="11.5" font-weight="700">3. Đĩa ép</text>
      <line x1="${144 + gap * 2}" y1="90" x2="210" y2="90" stroke="#ea580c" stroke-width="5" stroke-dasharray="6 3"/>
      <line x1="${144 + gap * 2}" y1="162" x2="210" y2="162" stroke="#ea580c" stroke-width="5" stroke-dasharray="6 3"/>
      <text x="206" y="78" font-size="11.5" font-weight="700" fill="#c2410c">4. Lò xo ép</text>
      <rect x="114" y="118" width="188" height="16" rx="3" fill="#64748b"/><text x="266" y="110" font-size="11.5" font-weight="700">9. Trục ly hợp (${cl.outRpm} v/p)</text>
      <rect x="${242 - Math.round(cl.pct * 0.22)}" y="106" width="24" height="40" rx="4" fill="#0284c7"/><text x="254" y="165" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">5. Ổ bi tì</text>
      <path d="M296 126 L360 126 L440 165" fill="none" stroke="#0284c7" stroke-width="3.2"/>
      ${box(442, 130, 198, 66, '#eff6ff', '#2563eb', '6–8. Bàn đạp &amp; Xilanh Pascal', `Đạp ${cl.pct}% · Cắt ${Math.round((1 - cl.engageK) * 100)}%`)}
      <text x="340" y="242" text-anchor="middle" font-size="11.5" font-weight="600" fill="${S.wornDisc ? '#b91c1c' : '#1e293b'}">${cl.stateText}</text></svg>`;
  }
  if (S.station === 'gearbox') {
    if (gb.mode2) {
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Hộp số 2 trục Hình 22.5">
        <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H22.5 — Hộp số 2 trục cầu trước FF liền Truyền lực chính &amp; Vi sai (${gb.spec.label})</text>
        ${box(36, 70, 160, 56, '#fef3c7', '#d97706', '1–2. Trục sơ cấp', `${gb.inRpm} v/p`)}
        ${box(236, 130, 188, 56, '#dbeafe', '#2563eb', '3. Trục thứ cấp', `${gb.outRpm} v/p (i=${gb.ratio})`)}
        ${box(464, 130, 180, 56, '#dcfce7', '#16a34a', '4–7. TLC, Vi sai &amp; Bán trục', 'Cầu trước chủ động')}
        <path d="M196 98 H236 L260 130 M424 158 H464" fill="none" stroke="#ea580c" stroke-width="2.8" marker-end="url(#arO)"/>
        <text x="340" y="226" text-anchor="middle" font-size="11.5" fill="#334155">Không có trục trung gian; trục thứ cấp (3) là trục chủ động nối thẳng vào cặp Truyền lực chính (4–5)</text>${AR}</svg>`;
    }
    const colOf = (k) => (gb.gear === k ? '#ea580c' : '#94a3b8');
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Hộp số 3 trục Hình 24.3">
      <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Cánh Diều H24.3b &amp; KNTT H22.4 — Hộp số 3 trục · ${gb.spec.label} (i = ${gb.ratio})</text>
      <line x1="56" y1="88" x2="180" y2="88" stroke="#0f172a" stroke-width="4"/><line x1="186" y1="88" x2="620" y2="88" stroke="#0f172a" stroke-width="4"/>
      <line x1="110" y1="188" x2="540" y2="188" stroke="#475569" stroke-width="4"/>
      <text x="36" y="92" font-size="12" font-weight="700">(I)</text><text x="634" y="92" font-size="12" font-weight="700">(III)</text><text x="86" y="192" font-size="12" font-weight="700">(II)</text>
      <rect x="132" y="66" width="16" height="44" fill="#d97706"/><rect x="128" y="156" width="24" height="64" fill="#64748b"/>
      <text x="140" y="58" text-anchor="middle" font-size="11.5" font-weight="700">4</text><text x="140" y="235" text-anchor="middle" font-size="11.5">5</text>
      <rect x="234" y="60" width="16" height="56" fill="${colOf('3')}"/><rect x="232" y="162" width="20" height="52" fill="${colOf('3')}"/>
      <text x="242" y="54" text-anchor="middle" font-size="11.5" font-weight="700">3 (i=1,53)</text><text x="242" y="232" text-anchor="middle" font-size="11.5">6</text>
      <rect x="330" y="54" width="16" height="68" fill="${colOf('2')}"/><rect x="330" y="168" width="16" height="40" fill="${colOf('2')}"/>
      <text x="338" y="48" text-anchor="middle" font-size="11.5" font-weight="700">2 (i=2,37)</text><text x="338" y="232" text-anchor="middle" font-size="11.5">7</text>
      <rect x="424" y="48" width="16" height="80" fill="${colOf('1')}"/><rect x="424" y="172" width="16" height="32" fill="${colOf('1')}"/>
      <text x="432" y="42" text-anchor="middle" font-size="11.5" font-weight="700">1 (i=3,81)</text><text x="432" y="232" text-anchor="middle" font-size="11.5">8</text>
      <rect x="518" y="50" width="16" height="76" fill="${colOf('R')}"/><rect x="520" y="132" width="14" height="32" fill="#dc2626"/><rect x="518" y="174" width="16" height="28" fill="${colOf('R')}"/>
      <text x="546" y="152" font-size="11.5" font-weight="700" fill="#dc2626">11 (Lùi)</text>
      <rect x="${gb.gear === '4' ? 156 : gb.gear === '3' ? 206 : 182}" y="78" width="24" height="20" rx="4" fill="#16a34a"/>
      <rect x="${gb.gear === '2' ? 354 : gb.gear === '1' ? 398 : 376}" y="78" width="24" height="20" rx="4" fill="#16a34a"/>
      <text x="194" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#15803d">G2</text>
      <text x="388" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#15803d">G1</text>
      <text x="340" y="250" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">${gb.spec.path} → n₃ = ${gb.outRpm} v/p</text></svg>`;
  }
  if (S.station === 'cardan') {
    const dy = Math.round(cd.betaDeg * 2.2);
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Các-đăng Hình 24.9 và 33.5">
      <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Cánh Diều H24.9b &amp; Sách cũ H33.5 — Truyền lực Các-đăng (β = ${cd.betaDeg}° · Dài AB = ${cd.abDistMm} mm)</text>
      <line x1="40" y1="88" x2="150" y2="88" stroke="#334155" stroke-width="6"/><text x="90" y="72" text-anchor="middle" font-size="11.5" font-weight="700">1. Mặt bích đầu</text>
      <circle cx="160" cy="88" r="14" fill="#fef3c7" stroke="#d97706" stroke-width="2.4"/><text x="160" y="64" text-anchor="middle" font-size="11.5" font-weight="700">2. Khớp (A)</text>
      <line x1="160" y1="88" x2="480" y2="${88 + dy}" stroke="#0284c7" stroke-width="9"/>
      <rect x="280" y="${78 + Math.round(dy * 0.45)}" width="92" height="22" rx="5" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/>
      <text x="326" y="${70 + Math.round(dy * 0.45)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">7. Khớp trượt then hoa (+${cd.splineSlideMm} mm)</text>
      <circle cx="480" cy="${88 + dy}" r="14" fill="${cd.badPhase ? '#fee2e2' : '#fef3c7'}" stroke="${cd.badPhase ? '#dc2626' : '#d97706'}" stroke-width="2.4"/>
      <line x1="480" y1="${88 + dy}" x2="620" y2="${88 + dy}" stroke="#334155" stroke-width="6"/>
      <text x="530" y="${70 + dy}" text-anchor="middle" font-size="11.5" font-weight="700">5–6. Đến Cầu sau (B)</text>
      <text x="340" y="232" text-anchor="middle" font-size="11.5" font-weight="700" fill="${cd.badPhase ? '#b91c1c' : '#15803d'}">${cd.badPhase ? `LỆCH PHA 90°: Tốc độ đầu ra dao động ±${cd.fluctPct}% gây giật trục!` : 'CÙNG PHA (β₁ = β₂): Khớp 2 triệt tiêu dao động khác tốc của Khớp 1 → Đồng tốc (0%)'}</text></svg>`;
  }
  if (S.station === 'differential') {
    const mc = Math.round(df.caseRpm), ml = Math.round(df.leftRpm);
    const mr = df.tractionLost ? 2 * mc : 2 * mc - ml;
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Truyền lực chính và Vi sai Hình 22.6 và 24.10">
      <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H22.6 &amp; Cánh Diều H24.10 — Truyền lực chính (i₀=4,10) &amp; Vi sai</text>
      <line x1="255" y1="42" x2="255" y2="92" stroke="#334155" stroke-width="6"/><polygon points="240,92 270,92 263,110 247,110" fill="#d97706"/>
      <text x="200" y="72" text-anchor="end" font-size="11.5" font-weight="700">1. Quả dứa (${Math.round(df.propRpm)} v/p)</text>
      <rect x="272" y="64" width="16" height="122" rx="3" fill="#1d4ed8"/><text x="280" y="206" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e40af">2. Vành chậu</text>
      <rect x="288" y="74" width="124" height="104" rx="10" fill="none" stroke="#b91c1c" stroke-width="3"/><text x="350" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#991b1b">7. Vỏ vi sai (${mc} v/p)</text>
      <line x1="350" y1="74" x2="350" y2="178" stroke="#475569" stroke-width="3"/>
      <circle cx="350" cy="96" r="14" fill="#fb923c" stroke="#c2410c" stroke-width="2"/><circle cx="350" cy="156" r="14" fill="#fb923c" stroke="#c2410c" stroke-width="2"/>
      <text x="424" y="100" font-size="11.5" font-weight="700" fill="#c2410c">3. Hành tinh (${Math.round(df.planetSpinRpm)} v/p)</text>
      <rect x="302" y="110" width="16" height="32" fill="#16a34a"/><rect x="382" y="110" width="16" height="32" fill="#16a34a"/>
      <line x1="110" y1="126" x2="302" y2="126" stroke="#16a34a" stroke-width="5"/><line x1="398" y1="126" x2="570" y2="126" stroke="#16a34a" stroke-width="5"/>
      ${box(22, 100, 96, 52, ml === 0 ? '#fee2e2' : '#dcfce7', ml === 0 ? '#dc2626' : '#16a34a', '8. Bánh Trái', `${ml} v/p`)}
      ${box(562, 100, 96, 52, df.tractionLost ? '#fee2e2' : '#dcfce7', df.tractionLost ? '#dc2626' : '#16a34a', '5. Bánh Phải', `${mr} v/p`)}
      <text x="340" y="236" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Phương trình bất biến: n_Trái (${ml}) + n_Phải (${mr}) = 2 × n_Vỏ (${2 * mc}) ${df.lock ? '· 🔒 ĐÃ KHÓA VI SAI / TCS!' : ''}</text></svg>`;
  }
  const bars = [['1', 3.81], ['2', 2.37], ['3', 1.53], ['4', 1.00]];
  return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ cần số Hình 22.7 và Cân bằng lực kéo">
    <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H22.7 &amp; Sách cũ tr.136 — Sơ đồ Cần số &amp; Cân bằng Lực kéo leo dốc (${vm.gradePct}%)</text>
    <rect x="24" y="42" width="210" height="162" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="129" y="64" text-anchor="middle" font-size="12" font-weight="700">H22.7a: Cần số sàn (Đang: ${gb.gear})</text>
    <path d="M68 88 V162 M129 88 V162 M190 88 V162 M68 125 H190" fill="none" stroke="#334155" stroke-width="5" stroke-linecap="round"/>
    ${[['1', 68, 86], ['2', 68, 178], ['3', 129, 86], ['4', 129, 178], ['R', 190, 178], ['N', 129, 130]].map(([k, x, y]) =>
      `<circle cx="${x}" cy="${y}" r="13" fill="${gb.gear === k ? '#ea580c' : '#fff'}" stroke="#334155" stroke-width="2"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${gb.gear === k ? '#fff' : '#0f172a'}">${k}</text>`).join('')}
    <rect x="252" y="42" width="404" height="162" rx="10" fill="#fff" stroke="#cbd5e1"/>
    <text x="454" y="64" text-anchor="middle" font-size="12" font-weight="700">Lực kéo F_k các số so với Lực cản dốc (${vm.resistN} N)</text>
    ${bars.map(([k, r], idx) => {
      const fk = Math.round((vm.engTorqueNm * r * 4.10 * 0.92) / 0.31), w = Math.min(240, Math.round(fk / 26));
      return `<text x="270" y="${92 + idx * 28}" font-size="11.5" font-weight="700">Số ${k}</text><rect x="316" y="${78 + idx * 28}" width="${w}" height="18" rx="4" fill="${gb.gear === k ? '#ea580c' : '#3b82f6'}"/><text x="${322 + w}" y="${92 + idx * 28}" font-size="11.5" font-weight="700" fill="#0f172a">${fk} N</text>`;
    }).join('')}
    <line x1="${316 + Math.min(240, Math.round(vm.resistN / 26))}" y1="74" x2="${316 + Math.min(240, Math.round(vm.resistN / 26))}" y2="192" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="4 3"/>
    <text x="340" y="232" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Sách cũ tr.136: N_ĐC = (N_CT + N_TT)·K = (${vm.nWorkKw} + ${vm.nLossKw})×1,15 = ${vm.nReqKw} kW · Bắt buộc về N trước khi đề máy!</text></svg>`;
}
