// Hồ sơ SVG Kỹ thuật & Bảng Đồng hồ Tablo 9 Đèn Tương tác Trực tiếp cho 3 Không gian Trạm 6 (6A · 6B · 6C, mọi chữ >= 11.5px).
import {computeElecSafetyState} from './kinematics_sim.js';

export const TABLO_9 = [
  {id: 0, grp: 'XANH', col: '#16a34a', bg: '#f0fdf4', sym: '((●))', name: 'Nhắc nhấn chân phanh', sensor: 'Công tắc bàn đạp phanh', action: 'Bình thường — nhắc đạp phanh trước khi bấm đề nổ hoặc vào số.'},
  {id: 1, grp: 'XANH', col: '#16a34a', bg: '#f0fdf4', sym: '≡D', name: 'Đèn chiếu gần (Cốt)', sensor: 'Mạch công tắc đèn trước', action: 'Đèn cốt đang bật an toàn trong đô thị & khi có xe ngược chiều (CD H26.4).'},
  {id: 2, grp: 'XANH', col: '#16a34a', bg: '#f0fdf4', sym: 'GA', name: 'Điều khiển hành trình', sensor: 'ECU giữ tốc độ (Cruise)', action: 'Hệ thống giữ ga tự động hoạt động bình thường; đạp phanh sẽ tự ngắt.'},
  {id: 3, grp: 'VÀNG', col: '#d97706', bg: '#fffbeb', sym: 'XĂNG', name: 'Sắp hết nhiên liệu', sensor: 'Phao cảm biến bình xăng', action: 'Cần ghé trạm tiếp nhiên liệu sớm, tránh chạy cạn làm nóng bơm xăng.'},
  {id: 4, grp: 'VÀNG', col: '#d97706', bg: '#fffbeb', sym: 'ABS', name: 'Bảo dưỡng / Lỗi ABS', sensor: 'Cảm biến tốc độ bánh xe', action: 'Cần kiểm tra cảm biến ABS hoặc đưa xe đi bảo dưỡng định kì 5.000–10.000 km.'},
  {id: 5, grp: 'VÀNG', col: '#d97706', bg: '#fffbeb', sym: '(!)', name: 'Áp suất lốp thấp', sensor: 'Cảm biến áp suất van lốp', action: 'Lốp non hơi tốn xăng & hại lốp — giảm tốc, kiểm tra và bơm đủ 2,3 bar.'},
  {id: 6, grp: 'ĐỎ', col: '#dc2626', bg: '#fef2f2', sym: 'ĐAI', name: 'Chưa thắt dây an toàn', sensor: 'Công tắc khóa đai & ghế', action: 'NGUY HIỂM! Phải thắt dây đai 3 điểm ngay trước khi cho xe lăn bánh!'},
  {id: 7, grp: 'ĐỎ', col: '#dc2626', bg: '#fef2f2', sym: '105°', name: 'Quá nhiệt nước làm mát', sensor: 'Cảm biến nhiệt áo nước', action: 'DỪNG XE NGAY nơi an toàn! Chờ nguội mới kiểm tra, cấm mở nắp két đang sôi.'},
  {id: 8, grp: 'ĐỎ', col: '#dc2626', bg: '#fef2f2', sym: '((!))', name: 'Phanh chính / Cửa mở', sensor: 'Cảm biến dầu phanh / cửa', action: 'SỰ CỐ NGHIÊM TRỌNG (H25.5 & H26.4) — Dừng xe kiểm tra phanh & đóng kín cửa!'},
];

export function renderStation6Svg(S) {
  const es = computeElecSafetyState(S);
  if (es.mode === 'bendix_supply') {
    const st = es.bendixEngaged, on = es.altCharging;
    const coreX = st ? 426 : 448, forkTopX = st ? 492 : 514, forkBotX = st ? 518 : 496, pinX = st ? 544 : 504;
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ nguyên lí cung cấp điện Hình 26.2 và máy khởi động Bendix 9 chi tiết Hình 30.1">
      <text x="340" y="19" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">CD H26.2 &amp; Sách cũ H30.1 — Cung cấp điện (${es.battV}V · ${es.ampA > 0 ? '+' : ''}${es.ampA}A) &amp; Đòn bẩy Bendix 9 CT</text>
      <rect x="20" y="38" width="118" height="54" rx="8" fill="#0f172a"/><text x="79" y="62" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">1. Ắc quy 12V</text>
      <text x="79" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="${st ? '#fb923c' : on ? '#4ade80' : '#cbd5e1'}">${st ? 'Đang xả đề 10,6V' : on ? 'Đang nạp 14,2V' : 'Nghỉ 12,4V'}</text>
      <rect x="20" y="114" width="118" height="54" rx="8" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
      <text x="79" y="137" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">2. Máy phát điện</text>
      <text x="79" y="155" text-anchor="middle" font-size="11.5" fill="#0f172a">${on ? 'Đai kéo phát 14,2V' : 'Đai đầu trước khuỷu'}</text>
      <rect x="168" y="114" width="126" height="54" rx="8" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.8"/>
      <text x="231" y="137" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">3. Bộ điều chỉnh</text>
      <text x="231" y="155" text-anchor="middle" font-size="11.5" fill="#14532d">Ổn áp nạp &amp; phụ tải</text>
      <rect x="168" y="38" width="126" height="54" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
      <text x="231" y="61" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">4. Khóa: ${es.ign}</text>
      <text x="231" y="80" text-anchor="middle" font-size="11.5" fill="#78350f">${st ? 'Cấp điện cuộn hút' : on ? 'Đóng mạch phụ tải' : 'Ngắt toàn mạch'}</text>
      <path d="M138 64 H168 M294 64 H354" stroke="${st ? '#ea580c' : '#94a3b8'}" stroke-width="3" stroke-dasharray="${st ? 'none' : '4 3'}"/>
      <path d="M138 140 H168 M231 114 V92 M79 114 V92" stroke="${on ? '#16a34a' : '#94a3b8'}" stroke-width="2.8"/>
      <rect x="346" y="32" width="314" height="190" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6"/>
      <text x="503" y="48" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e293b">Cắt bổ Đề Bendix (H30.1): Chốt bản lề (5) ở GIỮA</text>
      <text x="424" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">2.Lò xo · 3.Lõi ←hút</text>
      <rect x="368" y="70" width="114" height="24" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
      <path d="M372 82 L382 76 L392 88 L402 76 L412 88 L${coreX - 4} 82" fill="none" stroke="#475569" stroke-width="2"/>
      <rect x="${coreX}" y="73" width="44" height="18" rx="3" fill="#eab308" stroke="#854d0e"/>
      <line x1="${coreX + 44}" y1="82" x2="${forkTopX}" y2="82" stroke="#334155" stroke-width="3.5"/>
      <line x1="${forkTopX}" y1="79" x2="${forkBotX}" y2="136" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
      <circle cx="505" cy="107" r="5.5" fill="#dc2626"/>
      <rect x="366" y="118" width="116" height="44" rx="7" fill="#1e293b"/><text x="424" y="144" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">1. Động cơ điện 1C</text>
      <line x1="482" y1="140" x2="594" y2="140" stroke="#475569" stroke-width="6"/>
      <rect x="${pinX}" y="126" width="26" height="28" rx="3" fill="#ea580c" stroke="#7c2d12" stroke-width="1.5"/>
      <rect x="574" y="120" width="18" height="86" rx="4" fill="#64748b" stroke="#1e293b" stroke-width="2"/>
      <path d="M474 186 H510 V200 H536 V172 H554 V186 H574" fill="none" stroke="#334155" stroke-width="5" stroke-linejoin="round"/>
      <text x="548" y="102" font-size="11.5" font-weight="700" fill="#dc2626">5.Chốt giữa</text>
      <text x="522" y="167" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">6.Bendix · 7.Rôto</text>
      <text x="625" y="167" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">8.Bánh đà</text>
      <text x="503" y="216" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">9. Trục khuỷu (đai máy phát ở đầu đối diện)</text>
      <text x="340" y="246" text-anchor="middle" font-size="11.5" font-weight="700" fill="${st ? '#c2410c' : '#15803d'}">${st ? 'START: Lõi (3) hút sang TRÁI → Cần gạt (5) xoay quanh chốt giữa đẩy Bendix (6) sang PHẢI ăn khớp Bánh đà (8)!' : 'ON/OFF: Lò xo (2) đẩy nhả → Bendix (6) rút tách tự do khỏi Bánh đà (8); Máy phát nạp lại Ắc quy 14,2V!'}</text></svg>`;
  }

  if (es.mode === 'cabin_lights') {
    const idx = Math.max(0, Math.min(8, +(S.tabloPick ?? (!es.seatbeltOn ? 6 : 1))));
    const cur = TABLO_9[idx];
    const cells = TABLO_9.map((it, i) => {
      const c = i % 3, r = Math.floor(i / 3), x = 22 + c * 214, y = 34 + r * 48, sel = i === idx;
      return `<g data-tablo="${i}" style="cursor:pointer">
        <rect x="${x}" y="${y}" width="204" height="42" rx="8" fill="${sel ? it.bg : '#ffffff'}" stroke="${sel ? it.col : '#cbd5e1'}" stroke-width="${sel ? 2.6 : 1.3}"/>
        <rect x="${x + 6}" y="${y + 7}" width="46" height="28" rx="6" fill="${it.bg}" stroke="${it.col}" stroke-width="1.4"/>
        <text x="${x + 29}" y="${y + 25}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${it.col}">${it.sym}</text>
        <text x="${x + 59}" y="${y + 20}" font-size="11.5" font-weight="700" fill="#0f172a">${it.name}</text>
        <text x="${x + 59}" y="${y + 34}" font-size="11.5" font-weight="600" fill="${it.col}">Mức ${it.grp}</text>
      </g>`;
    }).join('');
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Bảng đồng hồ Tablo 9 đèn cảnh báo tương tác Hình 26.4 và Hình 25.5">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">CD H26.4–26.5 &amp; KNTT H25.5 — BẤM CHỌN TỪNG ĐÈN TRÊN TABLO ĐỂ CHẨN ĐOÁN (9 Đèn · 3 Cấp màu)</text>
      ${cells}
      <rect x="22" y="182" width="632" height="68" rx="10" fill="${cur.bg}" stroke="${cur.col}" stroke-width="2"/>
      <text x="36" y="203" font-size="11.8" font-weight="700" fill="${cur.col}">[${cur.grp}] ${cur.sym} ${cur.name} — Chuỗi H26.5: ${cur.sensor} → ECU → Tablo</text>
      <text x="36" y="223" font-size="11.5" font-weight="700" fill="#0f172a">Xử lý: ${cur.action}</text>
      <text x="36" y="242" font-size="11.5" fill="#475569">Đèn ngoài (H26.3): ${es.beam === 'high' ? 'Chiếu xa (Pha)' : es.beam === 'low' ? 'Chiếu gần (Cốt)' : 'Tắt'} · Đai 3 điểm (H25.6): ${es.seatbeltOn ? 'Đã thắt an toàn' : 'CHƯA THẮT ĐAI!'}</text></svg>`;
  }

  // Không gian 6C: Đối đầu 50 m (KNTT H25.1) hoặc Đổ đèo dài về số thấp (KNTT H25.7)
  if (es.roadScene === 'downhill_gear') {
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ kỹ thuật đổ đèo dốc dài về số thấp phanh động cơ Hình 25.7">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H25.7 (tr.137) — Kỹ thuật Đổ đèo Dốc dài 10°: Phanh động cơ Số thấp vs Rà phanh mất phanh</text>
      <polygon points="34,74 34,216 334,216" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>
      <line x1="34" y1="74" x2="334" y2="216" stroke="#1e293b" stroke-width="6"/>
      <g transform="translate(158 124) rotate(25)">
        <rect x="-34" y="-18" width="68" height="22" rx="5" fill="#0284c7"/>
        <circle cx="-20" cy="6" r="9" fill="#1e293b" stroke="${es.lowGearOn ? '#94a3b8' : '#ef4444'}" stroke-width="3"/>
        <circle cx="20" cy="6" r="9" fill="#1e293b" stroke="${es.lowGearOn ? '#94a3b8' : '#ef4444'}" stroke-width="3"/>
      </g>
      <text x="46" y="204" font-size="11.5" font-weight="700" fill="#334155">Dốc đèo 10° · Cấm thả số N!</text>
      <rect x="362" y="42" width="294" height="82" rx="10" fill="#f0fdf4" stroke="${es.lowGearOn ? '#16a34a' : '#86efac'}" stroke-width="${es.lowGearOn ? 2.8 : 1.2}"/>
      <text x="509" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">ĐÚNG: Về số thấp (Số 2 / L) ghìm bằng động cơ</text>
      <text x="509" y="86" text-anchor="middle" font-size="11.5" font-weight="700" fill="#15803d">Tốc độ ổn định ~36 km/h · Đĩa phanh mát 84°C</text>
      <text x="509" y="106" text-anchor="middle" font-size="11.5" fill="#14532d">Sức cản động cơ ghìm xe, phanh chính luôn mát</text>
      <rect x="362" y="136" width="294" height="82" rx="10" fill="#fef2f2" stroke="${!es.lowGearOn ? '#dc2626' : '#fca5a5'}" stroke-width="${!es.lowGearOn ? 2.8 : 1.2}"/>
      <text x="509" y="159" text-anchor="middle" font-size="11.5" font-weight="700" fill="#991b1b">SAI: Để số cao / số N &amp; rà phanh chân liên tục</text>
      <text x="509" y="180" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b91c1c">Xe lao 78 km/h · Đĩa đỏ rực 395°C (Sôi dầu!)</text>
      <text x="509" y="200" text-anchor="middle" font-size="11.5" fill="#7f1d1d">Cháy má &amp; sôi dầu gây MẤT PHANH hoàn toàn</text>
      <text x="340" y="244" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Trước khi rời ghế lái: Kéo hết mức phanh đỗ &amp; tắt động cơ · Quan sát kỹ trước khi mở cửa trái (CD H27.3)</text></svg>`;
  }

  const wR = Math.min(250, es.reactM * 6.8), wB = Math.min(290, es.brakeM * 6.8);
  return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Tình huống hai xe chạy ngược chiều cách nhau 50 mét Hình 25.1">
    <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H25.1 (tr.130) &amp; CD Bảng 27.1 — Hai Xe Ngược Chiều Cách 50 m (${es.speedKmh} km/h · ${es.wet ? 'Đường mưa ướt' : 'Đường khô'})</text>
    <rect x="34" y="38" width="612" height="72" rx="10" fill="#1e293b"/>
    <line x1="50" y1="74" x2="630" y2="74" stroke="#facc15" stroke-width="2" stroke-dasharray="10 8"/>
    <rect x="64" y="48" width="76" height="22" rx="5" fill="#0284c7"/><text x="102" y="63" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">Xe con →</text>
    <rect x="492" y="78" width="40" height="24" rx="4" fill="#eab308"/><rect x="532" y="76" width="82" height="26" rx="4" fill="#f8fafc"/>
    <text x="573" y="93" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">← Xe tải</text>
    <text x="316" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fef08a">← Khoảng cách đối đầu ban đầu: 50 m →</text>
    <rect x="34" y="122" width="612" height="96" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="54" y="143" font-size="11.5" font-weight="700" fill="#0f172a">Phân tích Quãng dừng xe con: S_dừng = S_phản_xạ (${es.reactM} m) + S_phanh (${es.brakeM} m) = ${es.totalStopM} m</text>
    <rect x="54" y="154" width="${wR.toFixed(1)}" height="22" rx="3" fill="#f59e0b"/>
    <rect x="${(54 + wR).toFixed(1)}" y="154" width="${wB.toFixed(1)}" height="22" rx="3" fill="${es.safe50m ? '#16a34a' : '#dc2626'}"/>
    <line x1="394" y1="146" x2="394" y2="188" stroke="#0f172a" stroke-width="2.6" stroke-dasharray="4 3"/>
    <text x="394" y="204" text-anchor="middle" font-size="11.5" font-weight="700" fill="${es.safe50m ? '#166534' : '#dc2626'}">Mốc 50 m · ${es.safe50m ? `Dừng an toàn (còn dư ${es.gapRemainM} m) &amp; đi về bên phải!` : `NGUY HIỂM: Vượt mốc ${Math.abs(es.gapRemainM).toFixed(1)} m!`}</text>
    <text x="340" y="242" text-anchor="middle" font-size="11.5" font-weight="600" fill="#334155">Xử lý H25.1: Giảm tốc &amp; đi sát phần đường bên phải · Bảo dưỡng xe con (Bảng 27.1): 5.000–10.000 km / 6 tháng</text></svg>`;
}
