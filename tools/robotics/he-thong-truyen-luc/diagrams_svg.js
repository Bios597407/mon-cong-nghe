// 6 Sơ đồ Nguyên lí Kỹ thuật SVG (viewBox 680x260, mọi chữ >= 11.5px, 0% đè chữ) chuẩn 5 SGK PDF.
import {computeClutchState, computeGearboxState, computeCardanState, computeDiffState, computeVehicleMetrics} from './kinematics_sim.js';

const AR = '<defs><marker id="arO" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ea580c"/></marker></defs>';
const node = (x, y, w, h, fill, stroke, t1, t2 = '', tc = '#0f172a') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>`
  + `<text x="${x + w / 2}" y="${y + (t2 ? h * 0.42 : h * 0.56)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${tc}">${t1}</text>`
  + (t2 ? `<text x="${x + w / 2}" y="${y + h * 0.78}" text-anchor="middle" font-size="11.5" fill="#475569">${t2}</text>` : '');

export function renderDrivetrainSvg(S) {
  const cl = computeClutchState(S), gb = computeGearboxState(S), cd = computeCardanState(S), df = computeDiffState(S), vm = computeVehicleMetrics(S);
  if (S.station === 'overview') {
    const lm = S.layoutMode || 'fr';
    if (lm === 'awd') {
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ 2 cầu Hình O7.1">
        <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Hình O7.1 SGK Cánh Diều tr.130 — Truyền lực 2 cầu chủ động (4WD + Hộp số phụ 8)</text>
        <path d="M44 176 L54 114 L152 106 L216 58 H478 L552 108 L636 116 L638 176 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <circle cx="132" cy="176" r="24" fill="#334155"/><circle cx="548" cy="176" r="24" fill="#334155"/>
        ${node(46, 108, 84, 52, '#fee2e2', '#dc2626', '2. Động cơ', `${S.rpm} v/p`)}
        ${node(142, 108, 76, 52, '#fef3c7', '#d97706', '3. Ly hợp', `${Math.round(cl.engageK * 100)}%`)}
        ${node(230, 108, 86, 52, '#dbeafe', '#2563eb', '4. Hộp số', `Số ${gb.gear}`)}
        ${node(328, 108, 98, 52, '#e0f2fe', '#0284c7', '8. HS phụ', S.lowRange ? 'Chậm 4L' : 'Chia 2 cầu')}
        ${node(456, 62, 178, 48, '#dcfce7', '#16a34a', '10+1. Đồng tốc & Vi sai T', '9. Bánh trước')}
        ${node(456, 126, 178, 48, '#fff7ed', '#ea580c', '5+6. Các-đăng & Vi sai S', '7. Bánh sau')}
        <path d="M130 134 H142 M218 134 H230 M316 134 H328 M426 126 L456 88 M426 142 L456 150" fill="none" stroke="#ea580c" stroke-width="2.5" marker-end="url(#arO)"/>
        <text x="340" y="236" text-anchor="middle" font-size="11.5" font-weight="600" fill="#334155">Hộp số phụ (8) chia mô-men qua Các-đăng đồng tốc (10) ra cầu trước &amp; khác tốc (5) ra cầu sau</text>${AR}</svg>`;
    }
    if (lm === 'moto' || lm === 'ev') {
      const m = lm === 'moto';
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ EV và Xe máy">
        <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">${m ? 'Sách cũ Bài 34 H34.4 &amp; KNTT tr.120 — Truyền lực Xe máy (Vỏ chung)' : 'KNTT tr.118 &amp; Cánh Diều tr.114 — Truyền lực Ô tô điện EV'}</text>
        <path d="${m ? 'M118 176 L148 82 L212 88 L224 148 H410 L538 112 L556 176' : 'M44 176 L58 116 L160 108 L226 60 H482 L554 110 L634 118 L636 176 Z'}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <circle cx="132" cy="176" r="24" fill="#334155"/><circle cx="548" cy="176" r="24" fill="#334155"/>
        ${node(52, 92, 130, 62, m ? '#fee2e2' : '#dcfce7', m ? '#dc2626' : '#16a34a', m ? '1. Động cơ xăng' : 'Pin & Inverter', m ? '1–2 xi lanh' : 'Điều khiển điện')}
        ${node(202, 92, 140, 62, '#fef3c7', '#d97706', m ? '2+3. Ly hợp & HS' : 'Mô-tơ điện', m ? 'Chung vỏ (0 số R)' : 'Không cần ly hợp')}
        ${node(364, 92, 126, 62, '#dbeafe', '#2563eb', m ? '4. Nhông & Xích' : 'Hộp giảm tốc', m ? 'Kéo 1 bánh sau' : '1 cấp cố định')}
        ${node(510, 92, 128, 62, '#f1f5f9', '#334155', m ? '5. 1 Bánh sau' : 'Vi sai & Bánh', m ? 'Không có vi sai!' : `${vm.wheelTorqueNm} N·m`)}
        <path d="M182 123 H202 M342 123 H364 M490 123 H510" fill="none" stroke="#ea580c" stroke-width="2.6" marker-end="url(#arO)"/>
        <text x="340" y="236" text-anchor="middle" font-size="11.5" font-weight="600" fill="#334155">${m ? 'Xe máy tích hợp chung lốc máy, truyền xích ra 1 bánh sau nên lược bỏ số lùi R và bộ vi sai' : 'Mô-tơ điện sinh mô-men tối đa từ 0 v/p nên lược bỏ ly hợp và hộp số nhiều cấp'}</text>${AR}</svg>`;
    }
    if (lm === 'ff') {
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ bố trí FF Hình 22.5">
        <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H22.5 — Bố trí Cầu trước chủ động (FF: Động cơ ngang liền Hộp số 2 trục &amp; Vi sai)</text>
        <path d="M40 176 L52 114 L156 106 L222 54 H486 L558 106 L638 114 L640 176 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
        <circle cx="132" cy="176" r="24" fill="#1e293b"/><circle cx="132" cy="176" r="11" fill="#16a34a"/>
        <circle cx="548" cy="176" r="24" fill="#1e293b"/><circle cx="548" cy="176" r="11" fill="#cbd5e1"/>
        ${node(46, 98, 122, 52, '#fee2e2', '#dc2626', 'Động cơ ngang', `${S.rpm} v/p`)}
        ${node(184, 98, 96, 52, '#fef3c7', '#d97706', '1. Ly hợp', `${Math.round(cl.engageK * 100)}%`)}
        ${node(296, 98, 146, 52, '#dbeafe', '#2563eb', '2. Hộp số 2 trục', `Số ${gb.gear} (i=${gb.ratio})`)}
        ${node(458, 98, 172, 52, '#dcfce7', '#16a34a', '4–5. Vi sai Cầu trước', `${vm.speedKmh} km/h`)}
        <path d="M168 124 H184 M280 124 H296 M442 124 H458" fill="none" stroke="#ea580c" stroke-width="2.5" marker-end="url(#arO)"/>
        <text x="340" y="226" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Bỏ trục các-đăng dọc giúp sàn cabin phẳng rộng · Mô-men = ${vm.wheelTorqueNm} N·m</text>
        <text x="340" y="246" text-anchor="middle" font-size="11.5" fill="#475569">Bánh trước vừa dẫn hướng vừa chủ động (bánh sau chỉ quay bị động)</text>${AR}</svg>`;
    }
    const isRR = lm === 'rr';
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ hệ thống truyền lực ô tô">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H22.2 · Cánh Diều H24.1 · Sách cũ H33.1 — Khung gầm &amp; Truyền lực (${lm.toUpperCase()})</text>
      <path d="M40 176 L52 114 L156 106 L222 54 H486 L558 106 L638 114 L640 176 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
      <line x1="60" y1="158" x2="620" y2="158" stroke="#334155" stroke-width="4"/>
      <circle cx="132" cy="176" r="24" fill="#1e293b"/><circle cx="132" cy="176" r="11" fill="#cbd5e1"/>
      <circle cx="548" cy="176" r="24" fill="#1e293b"/><circle cx="548" cy="176" r="11" fill="#16a34a"/>
      ${isRR
        ? node(60, 98, 178, 52, '#f1f5f9', '#64748b', 'Cầu trước bị động', 'Dẫn hướng lái')
          + node(254, 98, 120, 52, '#dcfce7', '#16a34a', '4–5. Vi sai S', `${vm.speedKmh} km/h`)
          + node(390, 98, 108, 52, '#dbeafe', '#2563eb', '1–2. LH & HS', `Số ${gb.gear}`)
          + node(514, 98, 114, 52, '#fee2e2', '#dc2626', 'Động cơ đuôi', `${S.rpm} v/p`)
        : node(46, 98, 98, 52, '#fee2e2', '#dc2626', 'Động cơ', `${S.rpm} v/p`)
          + node(158, 98, 92, 52, '#fef3c7', '#d97706', '1. Ly hợp', `${Math.round(cl.engageK * 100)}%`)
          + node(264, 98, 102, 52, '#dbeafe', '#2563eb', '2. Hộp số', `Số ${gb.gear} (i=${gb.ratio})`)
          + node(380, 98, 108, 52, '#e0f2fe', '#0284c7', '3. Các-đăng', `β=${cd.betaDeg}°`)
          + node(504, 98, 128, 52, '#dcfce7', '#16a34a', '4–5. Vi sai & BT', `${vm.speedKmh} km/h`)}
      <text x="340" y="226" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Tỉ số tổng iΣ = ${vm.totalRatio} · Mô-men bánh chủ động = ${vm.wheelTorqueNm} N·m</text>
      <text x="340" y="246" text-anchor="middle" font-size="11.5" fill="#475569">Vỏ hộp số/cầu đúc gang – hợp kim nhôm (tạo mẫu thử in 3D SLS CĐ CD H10.6a)</text></svg>`;
  }
  if (S.station === 'clutch') {
    const gap = Math.round(cl.gapMm * 5);
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Ly hợp H22.3 và H24.2">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H22.3 &amp; Cánh Diều H24.2 — Mặt cắt Ly hợp ma sát 1 đĩa (${cl.pct}% bàn đạp · ${cl.discTempC}°C)</text>
      <line x1="36" y1="126" x2="365" y2="126" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="10 3 2 3"/>
      <path d="M56 54 H222 V92 M56 198 H222 V160" fill="none" stroke="#475569" stroke-width="5"/>
      <rect x="64" y="64" width="28" height="124" rx="3" fill="#334155"/><text x="78" y="216" text-anchor="middle" font-size="11.5" font-weight="700">1. Bánh đà</text>
      <rect x="${98 + gap}" y="72" width="14" height="108" rx="3" fill="${S.wornDisc ? '#ef4444' : '#d97706'}"/><text x="114" y="46" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b45309">2. Đĩa ma sát</text>
      <rect x="${120 + gap * 2}" y="72" width="24" height="108" rx="4" fill="#94a3b8" stroke="#334155"/><text x="152" y="216" text-anchor="middle" font-size="11.5" font-weight="700">3. Đĩa ép</text>
      <path d="M${146 + gap * 2} 90 H214 M${146 + gap * 2} 162 H214" stroke="#ea580c" stroke-width="5" stroke-dasharray="6 3"/>
      <text x="208" y="76" font-size="11.5" font-weight="700" fill="#c2410c">4. Lò xo &amp; 12. Đòn mở</text>
      <rect x="112" y="118" width="212" height="16" rx="3" fill="#64748b"/><text x="304" y="106" text-anchor="middle" font-size="11.5" font-weight="700">9. Trục ra (${cl.outRpm} v/p)</text>
      <rect x="${244 - Math.round(cl.pct * 0.20)}" y="106" width="24" height="40" rx="4" fill="#0284c7"/><text x="234" y="184" text-anchor="start" font-size="11.5" font-weight="700" fill="#0369a1">5. Bi tì &amp; 10. Càng mở</text>
      <path d="M268 134 L360 134 L438 164" fill="none" stroke="#0284c7" stroke-width="3"/>
      ${node(442, 128, 210, 68, '#eff6ff', '#2563eb', '6–8. Bàn đạp &amp; Xilanh Pascal', `Đạp ${cl.pct}% · Cắt ${Math.round((1 - cl.engageK) * 100)}%`)}
      <text x="340" y="244" text-anchor="middle" font-size="11.5" font-weight="600" fill="${S.wornDisc ? '#b91c1c' : '#1e293b'}">${cl.stateText}</text></svg>`;
  }
  if (S.station === 'gearbox') {
    if (gb.mode2) {
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Hộp số 2 trục Hình 22.5">
        <text x="340" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H22.5 — Hộp số 2 trục cầu trước FF liền Truyền lực chính &amp; Vi sai (${gb.spec.label})</text>
        <line x1="46" y1="98" x2="430" y2="98" stroke="#0f172a" stroke-width="4"/><line x1="110" y1="158" x2="480" y2="158" stroke="#1e40af" stroke-width="4"/>
        ${[130, 210, 290, 370].map((x, i) => `<rect x="${x}" y="${86 - i * 3}" width="16" height="${24 + i * 6}" fill="#d97706"/><rect x="${x}" y="${138 + i * 3}" width="16" height="${40 - i * 6}" fill="#64748b"/>`).join('')}
        ${node(32, 42, 166, 40, '#fef3c7', '#d97706', '1–2. Trục sơ cấp', `${gb.inRpm} v/p`)}
        ${node(218, 192, 176, 42, '#dbeafe', '#2563eb', '3. Trục thứ cấp', `${gb.outRpm} v/p (i=${gb.ratio})`)}
        ${node(486, 122, 168, 66, '#dcfce7', '#16a34a', '4–7. TLC &amp; Vi sai FF', 'Kéo thẳng 2 bánh T')}
        <text x="340" y="250" text-anchor="middle" font-size="11.5" font-weight="600" fill="#334155">Bỏ trục trung gian; trục thứ cấp (3) truyền thẳng sang cặp TLC &amp; Vi sai cầu trước</text></svg>`;
    }
    const colOf = (k) => (gb.gear === k ? '#ea580c' : '#94a3b8');
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Hộp số 3 trục Hình 24.3">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Cánh Diều H24.3b &amp; KNTT H22.4 — Hộp số 3 trục · ${gb.spec.label} (i = ${gb.ratio})</text>
      <line x1="56" y1="88" x2="178" y2="88" stroke="#0f172a" stroke-width="4"/><line x1="186" y1="88" x2="620" y2="88" stroke="#0f172a" stroke-width="4"/>
      <line x1="110" y1="188" x2="544" y2="188" stroke="#475569" stroke-width="4"/>
      <text x="34" y="92" font-size="12" font-weight="700">(I)</text><text x="632" y="92" font-size="12" font-weight="700">(III)</text><text x="82" y="192" font-size="12" font-weight="700">(II)</text>
      <rect x="132" y="66" width="16" height="44" fill="#d97706"/><rect x="128" y="156" width="24" height="64" fill="#64748b"/>
      <text x="140" y="56" text-anchor="middle" font-size="11.5" font-weight="700">4</text><text x="140" y="236" text-anchor="middle" font-size="11.5">5</text>
      <rect x="234" y="60" width="16" height="56" fill="${colOf('3')}"/><rect x="232" y="162" width="20" height="52" fill="${colOf('3')}"/>
      <text x="242" y="52" text-anchor="middle" font-size="11.5" font-weight="700">3 (1,53)</text><text x="242" y="234" text-anchor="middle" font-size="11.5">6</text>
      <rect x="330" y="54" width="16" height="68" fill="${colOf('2')}"/><rect x="330" y="168" width="16" height="40" fill="${colOf('2')}"/>
      <text x="338" y="46" text-anchor="middle" font-size="11.5" font-weight="700">2 (2,37)</text><text x="338" y="234" text-anchor="middle" font-size="11.5">7</text>
      <rect x="424" y="48" width="16" height="80" fill="${colOf('1')}"/><rect x="424" y="172" width="16" height="32" fill="${colOf('1')}"/>
      <text x="432" y="40" text-anchor="middle" font-size="11.5" font-weight="700">1 (3,81)</text><text x="432" y="234" text-anchor="middle" font-size="11.5">8</text>
      <rect x="518" y="50" width="16" height="76" fill="${colOf('R')}"/><rect x="520" y="132" width="14" height="32" fill="#dc2626"/><rect x="518" y="174" width="16" height="28" fill="${colOf('R')}"/>
      <text x="546" y="152" font-size="11.5" font-weight="700" fill="#dc2626">11 (Lùi)</text>
      <rect x="${gb.gear === '4' ? 156 : gb.gear === '3' ? 206 : 182}" y="78" width="24" height="20" rx="4" fill="#16a34a"/>
      <rect x="${gb.gear === '2' ? 354 : gb.gear === '1' ? 398 : 376}" y="78" width="24" height="20" rx="4" fill="#16a34a"/>
      <text x="194" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#15803d">G2</text>
      <text x="388" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#15803d">G1</text>
      <text x="340" y="252" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">${gb.spec.path} → n₃ = ${gb.outRpm} v/p</text></svg>`;
  }
  if (S.station === 'cardan') {
    const dy = Math.round(cd.betaDeg * 2.2);
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Các-đăng Hình 24.9 và 33.5">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Cánh Diều H24.9b &amp; Sách cũ H33.5 — Truyền lực Các-đăng (β = ${cd.betaDeg}° · AB = ${cd.abDistMm} mm)</text>
      <line x1="40" y1="88" x2="160" y2="88" stroke="#334155" stroke-width="6"/><text x="78" y="68" text-anchor="middle" font-size="11.5" font-weight="700">1. Mặt bích</text>
      <circle cx="170" cy="88" r="14" fill="#fef3c7" stroke="#d97706" stroke-width="2.4"/><text x="170" y="122" text-anchor="middle" font-size="11.5" font-weight="700">2. Khớp (A)</text>
      <line x1="170" y1="88" x2="480" y2="${88 + dy}" stroke="#0284c7" stroke-width="9"/>
      <rect x="278" y="${78 + Math.round(dy * 0.45)}" width="96" height="22" rx="5" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/>
      <text x="326" y="${66 + Math.round(dy * 0.45)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">7. Khớp trượt (+${cd.splineSlideMm} mm)</text>
      <circle cx="480" cy="${88 + dy}" r="14" fill="${cd.badPhase ? '#fee2e2' : '#fef3c7'}" stroke="${cd.badPhase ? '#dc2626' : '#d97706'}" stroke-width="2.4"/>
      <line x1="480" y1="${88 + dy}" x2="625" y2="${88 + dy}" stroke="#334155" stroke-width="6"/>
      <text x="548" y="${68 + dy}" text-anchor="middle" font-size="11.5" font-weight="700">5–6. Cầu sau (B)</text>
      <text x="340" y="238" text-anchor="middle" font-size="11.5" font-weight="700" fill="${cd.badPhase ? '#b91c1c' : '#15803d'}">${cd.badPhase ? `LỆCH PHA 90°: Tốc độ đầu ra dao động ±${cd.fluctPct}% gây rung giật!` : 'CÙNG PHA (β₁ = β₂): Khớp 2 triệt tiêu dao động khác tốc của Khớp 1 → Đồng tốc (0%)'}</text></svg>`;
  }
  if (S.station === 'differential') {
    const mc = Math.round(df.caseRpm), ml = Math.round(df.leftRpm), mr = df.tractionLost ? 2 * mc : 2 * mc - ml;
    const lockNote = df.lock ? '· 🔒 ĐÃ KHÓA VI SAI (nL = nR = n_Vỏ, Hành tinh = 0 v/p)' : '';
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Vi sai Hình 22.6 và 24.10">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H22.6 &amp; Cánh Diều H24.10 — Truyền lực chính (i₀=4,10) &amp; Vi sai</text>
      <line x1="256" y1="36" x2="256" y2="76" stroke="#15803d" stroke-width="6"/><polygon points="240,76 272,76 266,100 246,100" fill="#22c55e" stroke="#15803d" stroke-width="1.4"/>
      <text x="230" y="64" text-anchor="end" font-size="11.5" font-weight="700" fill="#15803d">1. Quả dứa (${Math.round(df.propRpm)} v/p)</text>
      <polygon points="272,62 290,74 290,178 272,190" fill="#f59e0b" stroke="#b45309" stroke-width="1.4"/><text x="278" y="208" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b45309">2. Vành chậu</text>
      <rect x="290" y="74" width="128" height="104" rx="14" fill="none" stroke="#dc2626" stroke-width="3"/><text x="354" y="62" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b91c1c">7. Vỏ vi sai (${mc} v/p)</text>
      <line x1="354" y1="74" x2="354" y2="178" stroke="#15803d" stroke-width="3"/>
      <polygon points="334,82 374,82 365,108 343,108" fill="#22c55e" stroke="#15803d" stroke-width="1.6"/>
      <polygon points="343,144 365,144 374,170 334,170" fill="#22c55e" stroke="#15803d" stroke-width="1.6"/>
      <text x="424" y="96" font-size="11.5" font-weight="700" fill="#15803d">3. Hành tinh (${Math.round(df.planetSpinRpm)} v/p)</text>
      <polygon points="318,104 342,113 342,139 318,148" fill="#60a5fa" stroke="#1d4ed8" stroke-width="1.4"/>
      <polygon points="390,104 366,113 366,139 390,148" fill="#60a5fa" stroke="#1d4ed8" stroke-width="1.4"/>
      <line x1="112" y1="126" x2="318" y2="126" stroke="#3b82f6" stroke-width="5"/><line x1="390" y1="126" x2="564" y2="126" stroke="#3b82f6" stroke-width="5"/>
      ${node(18, 98, 96, 54, ml === 0 ? '#fee2e2' : '#dbeafe', ml === 0 ? '#dc2626' : '#2563eb', '8. Bán trục Trái', `${ml} v/p`)}
      ${node(564, 98, 96, 54, df.tractionLost ? '#fee2e2' : '#dbeafe', df.tractionLost ? '#dc2626' : '#2563eb', '5. Bán trục Phải', `${mr} v/p`)}
      <text x="340" y="238" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">n_Trái (${ml}) + n_Phải (${mr}) = 2 × n_Vỏ (${2 * mc}) ${lockNote}</text></svg>`;
  }
  const bars = [['1', 3.81], ['2', 2.37], ['3', 1.53], ['4', 1.00]];
  return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ cần số Hình 22.7 và Cân bằng lực kéo">
    <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H22.7 &amp; Sách cũ tr.136 — Sơ đồ Cần số &amp; Cân bằng Lực kéo leo dốc (${vm.gradePct}%)</text>
    <rect x="24" y="40" width="210" height="162" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="129" y="62" text-anchor="middle" font-size="12" font-weight="700">H22.7a: Cần số sàn (Đang: ${gb.gear})</text>
    <path d="M68 88 V162 M129 88 V162 M190 88 V162 M68 125 H190" fill="none" stroke="#334155" stroke-width="5" stroke-linecap="round"/>
    ${[['1', 68, 86], ['2', 68, 178], ['3', 129, 86], ['4', 129, 178], ['R', 190, 178], ['N', 129, 130]].map(([k, x, y]) =>
      `<circle cx="${x}" cy="${y}" r="13" fill="${gb.gear === k ? '#ea580c' : '#fff'}" stroke="#334155" stroke-width="2"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${gb.gear === k ? '#fff' : '#0f172a'}">${k}</text>`).join('')}
    <rect x="252" y="40" width="404" height="162" rx="10" fill="#fff" stroke="#cbd5e1"/>
    <text x="454" y="62" text-anchor="middle" font-size="12" font-weight="700">Lực kéo F_k các số so với Lực cản dốc (${vm.resistN} N)</text>
    ${bars.map(([k, r], idx) => {
      const fk = Math.round((vm.engTorqueNm * r * 4.10 * 0.92) / 0.31), w = Math.min(240, Math.round(fk / 26));
      return `<text x="270" y="${90 + idx * 28}" font-size="11.5" font-weight="700">Số ${k}</text><rect x="316" y="${76 + idx * 28}" width="${w}" height="18" rx="4" fill="${gb.gear === k ? '#ea580c' : '#3b82f6'}"/><text x="${322 + w}" y="${90 + idx * 28}" font-size="11.5" font-weight="700" fill="#0f172a">${fk} N</text>`;
    }).join('')}
    <line x1="${316 + Math.min(240, Math.round(vm.resistN / 26))}" y1="72" x2="${316 + Math.min(240, Math.round(vm.resistN / 26))}" y2="190" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="4 3"/>
    <text x="340" y="232" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Sách cũ tr.136: N_ĐC = (N_CT + N_TT)·K = (${vm.nWorkKw} + ${vm.nLossKw})×1,15 = ${vm.nReqKw} kW · Về N trước khi đề!</text></svg>`;
}