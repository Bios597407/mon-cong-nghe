// 6 Sơ đồ Nguyên lí Kỹ thuật SVG (viewBox 680x260, mọi chữ >= 11.5px, 0% đè chữ) chuẩn 5 SGK PDF.
import {computeClutchState, computeGearboxState, computeCardanState, computeDiffState, computeVehicleMetrics} from './kinematics_sim.js';
import {renderDynoOpsSvg} from './st6_ops_svg.js';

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
    const gap = cl.gapMm * 4, sh = Math.round(cl.pct * 0.16), xv = 368 - (cl.pct <= 12 ? (cl.pct / 12) * 3 : 3 + gap * 2 * 1.7), sl = (368 - xv) * 0.95; // gap: khe mỗi bên đĩa ma sát; xv: mép trái vòng bi tì
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Ly hợp H22.3 SGK KNTT">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H22.3 (tr.116) &amp; Cánh Diều H24.2 — Li hợp ma sát 1 đĩa ô tô con (${cl.pct}% bàn đạp · ${cl.discTempC}°C)</text>
      <path d="M56 54 H90 M64 54 L72 44 M76 54 L84 44" stroke="#334155" stroke-width="2.5"/>
      <path d="M74 54 Q70 112 ${38 + sh} 156" fill="none" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
      <rect x="${26 + sh}" y="148" width="18" height="8" rx="2" transform="rotate(-32 ${35 + sh} 152)" fill="#ef4444"/><text x="58" y="182" text-anchor="middle" font-size="11.5" font-weight="700">Bàn đạp</text>
      <line x1="${66 + Math.round(sh * 0.5)}" y1="100" x2="${122 + Math.round(sh * 0.5)}" y2="100" stroke="#475569" stroke-width="4"/>
      <rect x="114" y="88" width="66" height="24" rx="3" fill="#fef3c7" stroke="#334155" stroke-width="2"/><rect x="132" y="58" width="28" height="26" rx="3" fill="#fef9c3" stroke="#64748b" stroke-width="1.6"/>
      <line x1="146" y1="84" x2="146" y2="88" stroke="#334155" stroke-width="3"/><path d="M132 100 H176" stroke="#ca8a04" stroke-width="4" stroke-dasharray="4 2"/>
      <path d="M172 112 V206 H298" fill="none" stroke="#64748b" stroke-width="3.5"/>
      <rect x="298" y="194" width="62" height="24" rx="3" fill="#fef3c7" stroke="#334155" stroke-width="2"/><path d="M304 206 H${322 + sl}" stroke="#ca8a04" stroke-width="4" stroke-dasharray="4 2"/><rect x="${322 + sl}" y="197" width="6" height="18" fill="#334155"/>
      <text x="235" y="226" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">Dẫn động thủy lực (${cl.pct}%)</text>
      <rect x="242" y="54" width="24" height="132" rx="3" fill="#334155"/><text x="226" y="45" text-anchor="end" font-size="11.5" font-weight="700">1. Bánh đà</text>
      <rect x="${266 + gap}" y="66" width="12" height="108" rx="2" fill="${S.wornDisc ? '#ef4444' : '#d97706'}"/><text x="284" y="45" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b45309">2. Đĩa ma sát</text>
      <path d="M266 56 H356 V104 M266 184 H356 V136" fill="none" stroke="#64748b" stroke-width="3.5"/>
      <rect x="${278 + gap * 2}" y="68" width="20" height="38" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.6"/>
      <rect x="${278 + gap * 2}" y="134" width="20" height="38" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.6"/><text x="344" y="45" text-anchor="start" font-size="11.5" font-weight="700">3. Đĩa ép</text>
      <path d="M${299 + gap * 2} 94 H354 M${299 + gap * 2} 146 H354" stroke="#ea580c" stroke-width="5" stroke-dasharray="5 3"/>
      <path d="M${298 + gap * 2} 74 H${306 + gap * 2} L${xv} 110 M${298 + gap * 2} 166 H${306 + gap * 2} L${xv} 130" fill="none" stroke="#ca8a04" stroke-width="3.4"/><path d="M329 56 V87 M329 184 V153" stroke="#64748b" stroke-width="2.6"/><circle cx="329" cy="87.3" r="3.6" fill="#0f172a"/><circle cx="329" cy="152.7" r="3.6" fill="#0f172a"/>
      <text x="412" y="72" font-size="11.5" font-weight="700" fill="#c2410c">4. Lò xo ép · Đòn mở tựa trên vỏ</text>
      <rect x="228" y="114" width="252" height="12" rx="2" fill="#64748b"/>
      ${cl.engageK > 0.1 ? `<path d="M236 120 H472" stroke="#fde047" stroke-width="3" stroke-dasharray="7 5"/>` : ''}
      <text x="488" y="124" font-size="11.5" font-weight="700" fill="#0f172a">5. Trục li hợp (${cl.outRpm} v/p)</text>
      <rect x="${xv}" y="103" width="20" height="34" rx="3" fill="#0284c7"/><text x="456" y="98" font-size="11.5" font-weight="700" fill="#0369a1">6. Vòng bi tì</text>
      <line x1="${326 + sl}" y1="206" x2="${398 + sl}" y2="206" stroke="#334155" stroke-width="3.5"/>
      <line x1="${398 + sl}" y1="206" x2="${xv + 10}" y2="120" stroke="#334155" stroke-width="5.5" stroke-linecap="round"/>
      <circle cx="389" cy="164" r="4.5" fill="#eab308" stroke="#334155" stroke-width="1.5"/>
      <text x="340" y="248" text-anchor="middle" font-size="11.5" font-weight="600" fill="${S.wornDisc ? '#b91c1c' : '#1e293b'}">${cl.stateText}</text></svg>`;
  }
  if (S.station === 'gearbox') {
    if (gb.mode2) {
      const aPair = {1: 0, 2: 1, 3: 2, 4: 3}[gb.gear] ?? -1;
      const g12x = gb.gear === '1' ? 148 : gb.gear === '2' ? 188 : 168;
      const g34x = gb.gear === '3' ? 308 : gb.gear === '4' ? 348 : 328;
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ Hộp số 2 trục Hình 22.5">
        <text x="340" y="22" text-anchor="middle" font-size="12.2" font-weight="700" fill="#0f172a">KNTT H22.5 — Hộp số 2 trục cầu trước FF liền Truyền lực chính &amp; Vi sai · ${gb.spec.label}</text>
        <line x1="44" y1="98" x2="424" y2="98" stroke="#0f172a" stroke-width="4"/><line x1="52" y1="158" x2="478" y2="158" stroke="#1e40af" stroke-width="4"/>
        ${[[130, 9, 27], [210, 12, 24], [290, 15, 21], [370, 18, 18]].map(([x, a, b], i) => { const h = 60 / 36; return `<rect x="${x}" y="${98 - a * h}" width="16" height="${2 * a * h}" fill="${aPair === i ? '#ea580c' : '#d97706'}" stroke="#fffdf8"/><rect x="${x}" y="${158 - b * h}" width="16" height="${2 * b * h}" fill="${aPair === i ? '#ea580c' : '#64748b'}" stroke="#fffdf8"/>`; }).join('')}
        <rect x="62" y="86" width="14" height="24" fill="${gb.gear === 'R' ? '#dc2626' : '#d97706'}" stroke="#fffdf8"/><rect x="62" y="120" width="14" height="76" fill="${gb.gear === 'R' ? '#dc2626' : '#64748b'}"/><rect x="${gb.gear === 'R' ? 62 : 82}" y="90" width="14" height="38" fill="#dc2626" fill-opacity="0.8" stroke="#7f1d1d"/><text x="69" y="212" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b91c1c">R (9–14–28)</text>
        <rect x="${g12x}" y="149" width="22" height="18" rx="3" fill="#16a34a"/><rect x="${g34x}" y="149" width="22" height="18" rx="3" fill="#16a34a"/>
        ${node(32, 40, 166, 40, '#fef3c7', '#d97706', '1–2. Trục sơ cấp', `${gb.inRpm} v/p`)}
        ${node(404, 198, 182, 40, '#dbeafe', '#2563eb', '3. Trục thứ cấp', `${gb.outRpm} v/p (i=${gb.ratio})`)}
        ${node(486, 116, 174, 68, '#dcfce7', '#16a34a', '4–7. TLC &amp; Vi sai FF', 'Bánh răng trụ, trục song song')}
        <text x="340" y="250" text-anchor="middle" font-size="11.5" font-weight="600" fill="#334155">${gb.pathText}</text></svg>`;
    }
    const colOf = (k) => (gb.gear === k ? '#ea580c' : '#94a3b8'), Y1 = 100, Y2 = 176; // cách nhau 76 px, mỗi răng 1 px bán kính × 2
    const br = (x, y, z, col, nhan, dy) => `<rect x="${x - 8}" y="${y - z}" width="16" height="${z * 2}" rx="1.5" fill="${col}" stroke="#fffdf8" stroke-width="1"/><text x="${x}" y="${y + dy}" text-anchor="middle" font-size="11.5" font-weight="700">${nhan}</text>`;
    const ong = (x, lech, ten) => `<rect x="${x + lech - 13}" y="${Y1 - 11}" width="26" height="22" rx="4" fill="#16a34a"/><text x="${x + lech}" y="${Y1 + 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">${ten}</text>`;
    const xl = gb.gear === 'R' ? 526 : 556, duongLui = gb.gear === 'R';
    return `<svg class="vl-svg" viewBox="0 0 680 270" role="img" aria-label="Sơ đồ Hộp số 3 trục Hình 24.3">
      <text x="340" y="20" text-anchor="middle" font-size="12.2" font-weight="700" fill="#0f172a">Cánh Diều H24.3b &amp; KNTT H22.4 — Hộp số 3 trục · ${gb.spec.label} (i = ${gb.ratio})</text>
      <line x1="56" y1="${Y1}" x2="150" y2="${Y1}" stroke="#0f172a" stroke-width="4"/><line x1="160" y1="${Y1}" x2="620" y2="${Y1}" stroke="#0f172a" stroke-width="4"/>
      <line x1="110" y1="${Y2}" x2="560" y2="${Y2}" stroke="#475569" stroke-width="4"/>
      <text x="34" y="${Y1 + 4}" font-size="12" font-weight="700">(I)</text><text x="630" y="${Y1 + 4}" font-size="12" font-weight="700">(III)</text><text x="80" y="${Y2 + 4}" font-size="12" font-weight="700">(II)</text>
      ${br(140, Y1, 28, '#d97706', '4', -34)}${br(140, Y2, 48, '#64748b', '5', 62)}${br(242, Y1, 36, colOf('3'), '3 (1,54)', -42)}${br(242, Y2, 40, colOf('3'), '6', 54)}
      ${br(338, Y1, 44, colOf('2'), '2 (2,36)', -50)}${br(338, Y2, 32, colOf('2'), '7', 46)}${br(432, Y1, 52, colOf('1'), '1 (3,71)', -58)}${br(432, Y2, 24, colOf('1'), '8', 38)}
      ${br(526, Y1, 36, colOf('R'), '10', -42)}${br(526, Y2, 20, colOf('R'), '9', 34)}
      <rect x="${xl - 8}" y="128" width="16" height="40" rx="1.5" fill="#dc2626" fill-opacity="${duongLui ? 0.92 : 0.75}" stroke="#7f1d1d" stroke-width="1.4"/><line x1="500" y1="148" x2="586" y2="148" stroke="#7f1d1d" stroke-width="1.6"/>
      <text x="592" y="144" font-size="11.5" font-weight="700" fill="#dc2626">11 (lùi)</text><text x="592" y="159" font-size="11.5" fill="#7f1d1d">${duongLui ? 'đã vào khớp' : 'đang tách ra'}</text>
      ${ong(191, gb.gear === '4' ? -30 : gb.gear === '3' ? 30 : 0, 'G2')}${ong(385, gb.gear === '2' ? -26 : gb.gear === '1' ? 26 : 0, 'G1')}
      <text x="340" y="260" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">${gb.pathText} → n₃ = ${cl.engageK < 0.02 && gb.gear !== 'N' ? 'theo đà xe' : `${gb.outRpm} v/p`}</text></svg>`;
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
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H22.6 &amp; Cánh Diều H24.10 — Truyền lực chính (i₀=4,10) &amp; Bộ Vi sai côn · nhìn từ trên</text>
      <polygon points="248,60 266,60 276,92 248,92" fill="#f59e0b" stroke="#b45309" stroke-width="1.5"/>
      <polygon points="248,160 276,160 266,192 248,192" fill="#f59e0b" stroke="#b45309" stroke-width="1.5"/>
      <line x1="252" y1="92" x2="252" y2="119" stroke="#d97706" stroke-width="4.5"/><line x1="252" y1="133" x2="252" y2="160" stroke="#d97706" stroke-width="4.5"/>
      <text x="238" y="208" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b45309">2. BR bị động (Vành chậu)</text>
      <line x1="286" y1="34" x2="286" y2="60" stroke="#15803d" stroke-width="6"/><polygon points="266,60 306,60 296,92 276,92" fill="#22c55e" stroke="#15803d" stroke-width="1.5"/>
      <text x="242" y="50" text-anchor="end" font-size="11.5" font-weight="700" fill="#15803d">1. BR chủ động (${Math.round(df.propRpm)} v/p)</text>
      <path d="M256 96 H300 V72 H436 V180 H300 V156 H256" fill="none" stroke="#dc2626" stroke-width="3"/><text x="374" y="60" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b91c1c">7. Vỏ vi sai (${mc} v/p)</text>
      <line x1="368" y1="72" x2="368" y2="180" stroke="#15803d" stroke-width="3.2"/>
      <polygon points="342,88 394,88 394,100 381,113 355,113 342,100" fill="#22c55e" stroke="#15803d" stroke-width="1.5"/>
      <polygon points="342,164 394,164 394,152 381,139 355,139 342,152" fill="#22c55e" stroke="#15803d" stroke-width="1.5"/>
      <text x="444" y="92" font-size="11.5" font-weight="700" fill="#15803d">3. BR hành tinh (${Math.round(df.planetSpinRpm)} v/p)</text>
      <polygon points="331,100 342,100 355,113 355,139 342,152 331,152" fill="#60a5fa" stroke="#1d4ed8" stroke-width="1.5"/>
      <polygon points="405,100 394,100 381,113 381,139 394,152 405,152" fill="#60a5fa" stroke="#1d4ed8" stroke-width="1.5"/>
      <line x1="112" y1="126" x2="331" y2="126" stroke="#3b82f6" stroke-width="5"/><line x1="405" y1="126" x2="564" y2="126" stroke="#3b82f6" stroke-width="5"/>
      ${node(18, 98, 96, 54, ml === 0 ? '#fee2e2' : '#dbeafe', ml === 0 ? '#dc2626' : '#2563eb', '8. Bán trục Trái', `${ml} v/p`)}
      ${node(564, 98, 96, 54, df.tractionLost ? '#fee2e2' : '#dbeafe', df.tractionLost ? '#dc2626' : '#2563eb', '5. Bán trục Phải', `${mr} v/p`)}
      <text x="340" y="238" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">n_Trái (${ml}) + n_Phải (${mr}) = 2 × n_Vỏ (${2 * mc}) ${lockNote}</text></svg>`;
  }
  return renderDynoOpsSvg(S);
}