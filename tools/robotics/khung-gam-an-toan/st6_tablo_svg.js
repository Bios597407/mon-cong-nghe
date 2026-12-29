// Hồ sơ SVG Kỹ thuật & Bảng Đồng hồ Tablo 9 Biểu tượng Vector chuẩn Hình 26.4 cho 4 Mô-đun Trạm 6 (6A–6D, chữ >= 11.5px).
import {computeElecSafetyState} from './kinematics_sim.js';

// 9 biểu tượng Vector chuẩn Cánh Diều Hình 26.4 (tọa độ tâm 0,0 trong ô 36x28)
export const TABLO_9 = [
  {id: 0, grp: 'XANH', col: '#16a34a', bg: '#f0fdf4', name: 'Nhắc nhấn chân phanh', sensor: 'Công tắc bàn đạp phanh',
    action: 'Xe bình thường — nhắc đạp giữ chân phanh trước khi bấm đề nổ hoặc vào số.',
    ico: '<circle cx="0" cy="0" r="9.5" fill="none" stroke="#16a34a" stroke-width="2"/><path d="M-13 -8 A13 13 0 0 0 -13 8 M13 -8 A13 13 0 0 1 13 8" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round"/><path d="M-5 -4 L4 3 L2 6 L-7 -1 Z" fill="#16a34a"/>'},
  {id: 1, grp: 'XANH', col: '#16a34a', bg: '#f0fdf4', name: 'Đèn chiếu gần (Cốt)', sensor: 'Mạch công tắc đèn trước',
    action: 'Đèn cốt đang bật an toàn (ít nhất 50 m, chúc xuống), không gây chói mắt xe ngược chiều.',
    ico: '<path d="M-1 -8 H4 A8 8 0 0 1 4 8 H-1 Z" fill="none" stroke="#16a34a" stroke-width="2.2"/><path d="M-12 -4 L-4 -7 M-12 1 L-4 -2 M-12 6 L-4 3" stroke="#16a34a" stroke-width="2" stroke-linecap="round"/>'},
  {id: 2, grp: 'XANH', col: '#16a34a', bg: '#f0fdf4', name: 'Điều khiển hành trình', sensor: 'ECU giữ tốc độ (Cruise)',
    action: 'Hệ thống giữ ga tự động đang hoạt động bình thường; đạp phanh sẽ tự ngắt ngay.',
    ico: '<circle cx="0" cy="1" r="9.5" fill="none" stroke="#16a34a" stroke-width="2"/><path d="M0 1 L6 -4 M-7 1 H-5 M7 1 H5 M0 -8 V-6" stroke="#16a34a" stroke-width="2" stroke-linecap="round"/><path d="M-6 -10 L-2 -8 L-5 -5" fill="none" stroke="#16a34a" stroke-width="1.8"/>'},
  {id: 3, grp: 'VÀNG', col: '#d97706', bg: '#fffbeb', name: 'Sắp hết nhiên liệu', sensor: 'Phao cảm biến bình xăng',
    action: 'Cần ghé trạm tiếp nhiên liệu sớm, tránh chạy cạn kiệt làm nóng cháy bơm xăng.',
    ico: '<rect x="-8" y="-8" width="11" height="16" rx="1.5" fill="none" stroke="#d97706" stroke-width="2"/><rect x="-6" y="-6" width="7" height="5" fill="#fde68a"/><path d="M3 -4 H6 V5 A2.5 2.5 0 0 0 11 5 V-3 L8 -7" fill="none" stroke="#d97706" stroke-width="2" stroke-linecap="round"/>'},
  {id: 4, grp: 'VÀNG', col: '#d97706', bg: '#fffbeb', name: 'Xe cần bảo dưỡng', sensor: 'ECU nhắc lịch / Cảm biến',
    action: 'Đưa xe đi kiểm tra, bảo dưỡng định kì (5.000–10.000 km hoặc 6 tháng — Bảng 27.1).',
    ico: '<path d="M-12 5 H12 V1 L8 -3 H-7 L-11 1 Z" fill="none" stroke="#d97706" stroke-width="2"/><line x1="0" y1="-10" x2="0" y2="8" stroke="#d97706" stroke-width="2.4"/><path d="M-3 -10 A3 3 0 1 0 3 -10" fill="none" stroke="#d97706" stroke-width="2"/>'},
  {id: 5, grp: 'VÀNG', col: '#d97706', bg: '#fffbeb', name: 'Áp suất lốp thấp', sensor: 'Cảm biến áp suất van lốp',
    action: 'Lốp non hơi gây tốn xăng & mòn nhanh — giảm tốc, kiểm tra và bơm đủ ~2,3 bar.',
    ico: '<path d="M-7 -8 C-12 -2 -11 6 -6 8 H6 C11 6 12 -2 7 -8" fill="none" stroke="#d97706" stroke-width="2.2" stroke-linecap="round"/><line x1="0" y1="-5" x2="0" y2="1" stroke="#d97706" stroke-width="2.4" stroke-linecap="round"/><circle cx="0" cy="4.8" r="1.4" fill="#d97706"/>'},
  {id: 6, grp: 'ĐỎ', col: '#dc2626', bg: '#fef2f2', name: 'Chưa thắt dây an toàn', sensor: 'Công tắc khóa đai & ghế',
    action: 'NGUY HIỂM! Phải kéo thắt dây đai 3 điểm ngay trước khi cho xe khởi hành!',
    ico: '<circle cx="0" cy="-6.5" r="3.2" fill="#dc2626"/><path d="M-5 8 L-4 -2 H4 L5 8 Z" fill="#fca5a5" stroke="#dc2626" stroke-width="1.5"/><path d="M-7 -7 L7 6 M-6 5 H6" stroke="#991b1b" stroke-width="2.4" stroke-linecap="round"/>'},
  {id: 7, grp: 'ĐỎ', col: '#dc2626', bg: '#fef2f2', name: 'Quá nhiệt nước làm mát', sensor: 'Cảm biến nhiệt áo nước',
    action: 'DỪNG XE NGAY nơi an toàn! Chờ máy nguội mới kiểm tra, cấm mở nắp két đang sôi.',
    ico: '<path d="M0 -9 V3 M0 -6 H5 M0 -2 H5" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/><circle cx="0" cy="4" r="3" fill="#dc2626"/><path d="M-10 8 Q-6 5 -2 8 T6 8 T11 8" fill="none" stroke="#dc2626" stroke-width="1.8"/>'},
  {id: 8, grp: 'ĐỎ', col: '#dc2626', bg: '#fef2f2', name: 'Cốp/Cửa mở · Phanh (!)', sensor: 'Công tắc cửa/cốp & dầu phanh',
    action: 'SỰ CỐ NGHIÊM TRỌNG (H26.4 & H25.5) — Dừng xe đóng kín cửa/cốp & kiểm tra phanh!',
    ico: '<path d="M-11 5 H10 V1 L6 -3 H-5 L-9 1 Z" fill="#dc2626"/><path d="M5 -2 L12 -8" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round"/><circle cx="-6" cy="6" r="2.2" fill="#991b1b"/><circle cx="6" cy="6" r="2.2" fill="#991b1b"/>'},
];

export function renderStation6Svg(S) {
  const es = computeElecSafetyState(S);
  if (es.mode === 'bendix_supply') {
    const st = es.bendixEngaged, on = es.altCharging;
    const coreX = st ? 426 : 448, forkTopX = st ? 492 : 514, forkBotX = st ? 518 : 496, pinX = st ? 544 : 504;
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ cung cấp điện Hình 26.2 và máy khởi động Bendix 9 chi tiết Hình 30.1">
      <text x="340" y="19" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">CD H26.2 &amp; Sách cũ H30.1 — Mạng điện (${es.battV}V · ${es.ampA > 0 ? '+' : ''}${es.ampA}A · ${es.rpmNow} v/p) &amp; Đề Bendix 9 CT</text>
      <rect x="18" y="36" width="122" height="54" rx="8" fill="#0f172a"/><text x="79" y="59" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">1. Ắc quy (${es.battNom}V)</text>
      <text x="79" y="78" text-anchor="middle" font-size="11.5" font-weight="700" fill="${es.weakBatt ? '#f87171' : st ? '#fb923c' : on ? '#4ade80' : '#cbd5e1'}">${st ? `Xả đề ${es.battV}V` : on ? `Đang nạp ${es.battV}V` : `Nghỉ ${es.battV}V`}</text>
      <rect x="18" y="114" width="122" height="54" rx="8" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
      <text x="79" y="137" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">2. Máy phát điện</text>
      <text x="79" y="155" text-anchor="middle" font-size="11.5" fill="#0f172a">${on ? `Nạp +${es.ampA}A @${es.engRpm}` : 'Đai đầu trước khuỷu'}</text>
      <rect x="166" y="114" width="128" height="54" rx="8" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.8"/>
      <text x="230" y="137" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">3. Bộ điều chỉnh</text>
      <text x="230" y="155" text-anchor="middle" font-size="11.5" fill="#14532d">Ghim ổn áp ~14,2 V</text>
      <rect x="166" y="36" width="128" height="54" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
      <text x="230" y="59" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">4. Khóa: ${es.ign}${es.autoCrank ? ' (Tự trả)' : ''}</text>
      <text x="230" y="78" text-anchor="middle" font-size="11.5" fill="#78350f">${st ? 'Hút rơ-le gài Bendix' : on ? 'Tự trả ON · Cấp tải' : 'Ngắt toàn mạch'}</text>
      <path d="M140 63 H166 M294 63 H346" stroke="${st ? '#ea580c' : '#94a3b8'}" stroke-width="3" stroke-dasharray="${st ? 'none' : '4 3'}"/>
      <path d="M140 140 H166 M230 114 V90 M79 114 V90" stroke="${on ? '#16a34a' : '#94a3b8'}" stroke-width="2.8"/>
      <rect x="346" y="32" width="316" height="192" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6"/>
      <text x="504" y="48" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e293b">Đề Bendix (H30.1): chốt cần gạt (5) đứng yên ở giữa</text>
      <text x="424" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">2.Lò xo · 3.Lõi ←hút</text>
      <rect x="368" y="70" width="114" height="24" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
      <path d="M372 82 L382 76 L392 88 L402 76 L412 88 L${coreX - 4} 82" fill="none" stroke="#475569" stroke-width="2"/>
      <rect x="${coreX}" y="73" width="44" height="18" rx="3" fill="#eab308" stroke="#854d0e"/>
      <line x1="${coreX + 44}" y1="82" x2="${forkTopX}" y2="82" stroke="#334155" stroke-width="3.5"/>
      <line x1="${forkTopX}" y1="79" x2="${forkBotX}" y2="132" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
      <circle cx="505" cy="105" r="5.5" fill="#dc2626"/>
      <text x="518" y="108" font-size="11.5" font-weight="700" fill="#dc2626">← 5.Chốt giữa</text>
      <rect x="364" y="114" width="116" height="40" rx="7" fill="#1e293b"/><text x="422" y="138" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">1. Động cơ điện 1C</text>
      <line x1="480" y1="134" x2="574" y2="134" stroke="#475569" stroke-width="6"/>
      <rect x="${pinX}" y="121" width="26" height="26" rx="3" fill="#ea580c" stroke="#7c2d12" stroke-width="1.5"/>
      <rect x="574" y="116" width="18" height="84" rx="4" fill="#64748b" stroke="#1e293b" stroke-width="2"/>
      <path d="M474 184 H510 V196 H536 V172 H554 V184 H574" fill="none" stroke="#334155" stroke-width="4.5" stroke-linejoin="round"/>
      <text x="516" y="162" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">6.Bendix · 7.Rôto</text>
      <text x="626" y="162" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">8.Bánh đà</text>
      <text x="504" y="216" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">9. Trục khuỷu (đầu trước kéo đai máy phát)</text>
      <text x="340" y="246" text-anchor="middle" font-size="11.5" font-weight="700" fill="${st ? '#c2410c' : '#15803d'}">${st ? 'START: Lõi (3) hút sang TRÁI → Cần gạt (5) xoay quanh chốt giữa đẩy Bendix (6) sang PHẢI ăn khớp Bánh đà (8)!' : 'ON/OFF: Khóa tự trả về ON → Lò xo (2) rút tách Bendix khỏi Bánh đà; Máy phát nạp ổn áp ~14,2 V!'}</text></svg>`;
  }

  if (es.mode === 'ext_lights') {
    const idx = Math.max(0, Math.min(8, +(S.tabloPick ?? 1)));
    const cur = TABLO_9[idx];
    const cells = TABLO_9.map((it, i) => {
      const c = i % 3, r = Math.floor(i / 3), x = 22 + c * 214, y = 32 + r * 49, sel = i === idx;
      return `<g data-tablo="${i}" style="cursor:pointer">
        <rect x="${x}" y="${y}" width="204" height="43" rx="9" fill="${sel ? it.bg : '#ffffff'}" stroke="${sel ? it.col : '#cbd5e1'}" stroke-width="${sel ? 2.6 : 1.3}"/>
        <rect x="${x + 6}" y="${y + 6}" width="44" height="31" rx="7" fill="${it.bg}" stroke="${it.col}" stroke-width="1.4"/>
        <g transform="translate(${x + 28} ${y + 21.5})">${it.ico}</g>
        <text x="${x + 57}" y="${y + 19}" font-size="11.5" font-weight="700" fill="#0f172a">${it.name}</text>
        <text x="${x + 57}" y="${y + 35}" font-size="11.5" font-weight="700" fill="${it.col}">Nhóm ${it.grp}</text>
      </g>`;
    }).join('');
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Bảng đồng hồ Tablo 9 biểu tượng đồ họa chuẩn Hình 26.4">
      <text x="340" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">CD H26.4–26.5 &amp; KNTT H25.5 — BẤM TỪNG ĐÈN TRÊN TABLO ĐỂ CHẨN ĐOÁN (9 Biểu tượng)</text>
      ${cells}
      <rect x="22" y="183" width="632" height="67" rx="10" fill="${cur.bg}" stroke="${cur.col}" stroke-width="2"/>
      <text x="36" y="203" font-size="11.6" font-weight="700" fill="${cur.col}">[ĐÈN ${cur.grp}] ${cur.name} — Chuỗi H26.5: ${cur.sensor} → ECU → Tablo</text>
      <text x="36" y="223" font-size="11.5" font-weight="700" fill="#0f172a">${idx === 1 && es.beam !== 'low' ? 'Đèn này chỉ sáng khi bật đèn cốt. Hiện ' + (es.beam === 'high' ? 'đang bật đèn pha: có xe ngược chiều thì phải chuyển về cốt.' : 'đèn trước đang tắt.') : 'Hành động: ' + cur.action}</text>
      <text x="36" y="242" font-size="11.5" fill="#475569">Đèn ngoài (H26.3): ${es.beam === 'high' ? 'Chiếu xa Pha (~100 m — coi chừng chói xe đối diện!)' : es.beam === 'low' ? 'Chiếu gần Cốt (ít nhất 50 m, chúc xuống an toàn)' : 'Đang tắt'} · Đêm ${es.nightPct}%</text></svg>`;
  }

  if (es.mode === 'cockpit_srs') {
    const msX = 56 + (es.crashMs / 120) * 568;
    const degLean = Math.max(0, Math.round((es.torsoRad * 180) / Math.PI));
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Giản đồ thời gian bung túi khí SRS 0 đến 120 mili giây Hình 25.6">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H25.6 (tr.136) — Chuỗi Phản ứng Đai 3 điểm &amp; Túi khí SRS theo Thời gian (${es.impactKmh} km/h · t = ${es.crashMs} ms)</text>
      <rect x="34" y="34" width="612" height="122" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
      <rect x="56" y="48" width="66" height="84" rx="5" fill="#f1f5f9"/><text x="89" y="66" text-anchor="middle" font-size="11.5" font-weight="700" fill="#475569">0–14 ms</text><text x="89" y="84" text-anchor="middle" font-size="11.5" fill="#334155">Cảm biến</text>
      <rect x="126" y="48" width="132" height="84" rx="5" fill="#fef3c7"/><text x="192" y="66" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b45309">14–42 ms</text><text x="192" y="84" text-anchor="middle" font-size="11.5" fill="#92400e">Khóa đai &amp; Nổ SRS</text>
      <rect x="262" y="48" width="160" height="84" rx="5" fill="#dcfce7"/><text x="342" y="66" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">42–76 ms</text><text x="342" y="84" text-anchor="middle" font-size="11.5" fill="#14532d">Đệm căng cực đại</text>
      <rect x="426" y="48" width="198" height="84" rx="5" fill="#e0f2fe"/><text x="525" y="66" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">76–120 ms</text><text x="525" y="84" text-anchor="middle" font-size="11.5" fill="#075985">Thoát khí giảm chấn</text>
      <path d="M56 126 L122 126 Q192 92 262 92 L426 92 L624 106" fill="none" stroke="#0284c7" stroke-width="3.2"/>
      <line x1="${msX.toFixed(1)}" y1="42" x2="${msX.toFixed(1)}" y2="138" stroke="#dc2626" stroke-width="3"/>
      <circle cx="${msX.toFixed(1)}" cy="${(126 - es.srsDeploy * 34).toFixed(1)}" r="6" fill="#dc2626"/>
      <text x="340" y="150" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Độ phồng túi khí: ${Math.round(es.srsDeploy * 100)}% · Góc gập thân người: ${degLean}° (${es.seatbeltOn ? 'Đai 3 điểm giữ an toàn' : 'BỎ ĐAI — LAO ĐẬP VÔ-LĂNG!'})</text>
      <rect x="34" y="168" width="612" height="78" rx="10" fill="${es.seatbeltOn ? '#f0fdf4' : '#fef2f2'}" stroke="${es.seatbeltOn ? '#16a34a' : '#dc2626'}" stroke-width="2"/>
      <text x="50" y="191" font-size="11.5" font-weight="700" fill="${es.seatbeltOn ? '#166534' : '#991b1b'}">${!es.srsTriggered && es.crashTest ? 'Va chạm nhẹ: túi khí không bung, dây đai 3 điểm là thứ duy nhất giữ người ngồi!' : es.seatbeltOn ? 'ĐÚNG KỸ THUẬT (H25.6): Dây chéo giữ ngực, dây ngang giữ hông, túi khí đỡ đầu mặt!' : 'NGUY HIỂM: Không thắt đai, người lao thẳng vào túi khí đang nổ rất mạnh!'}</text>
      <text x="50" y="213" font-size="11.5" fill="#0f172a">• Tư thế chuẩn (KNTT tr.136): Ghế lùi vừa đủ xa nơi lắp túi khí, lưng thẳng, ngồi ngay ngắn.</text>
      <text x="50" y="233" font-size="11.5" fill="#334155">• Khi dừng rời xe (CD H27.3): Kéo hết phanh đỗ, tắt máy, nhìn trước sau rồi mới mở cửa trái.</text></svg>`;
  }

  if (es.roadScene === 'downhill_gear') {
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ kỹ thuật đổ đèo dốc dài về số thấp phanh động cơ Hình 25.7">
      <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H25.7 (tr.137) — Đổ đèo Dốc dài ${es.slopeDeg}°: Phanh động cơ Số thấp vs Rà phanh sôi dầu</text>
      <polygon points="34,70 34,216 334,216" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>
      <line x1="34" y1="70" x2="334" y2="216" stroke="#0f172a" stroke-width="6"/>
      <g transform="translate(162 122) rotate(26)">
        <rect x="-34" y="-18" width="68" height="22" rx="5" fill="#0284c7"/>
        <circle cx="-20" cy="6" r="9" fill="#1e293b" stroke="${es.lowGearOn ? '#94a3b8' : '#ef4444'}" stroke-width="3"/>
        <circle cx="20" cy="6" r="9" fill="#1e293b" stroke="${es.lowGearOn ? '#94a3b8' : '#ef4444'}" stroke-width="3"/>
      </g>
      <text x="48" y="204" font-size="11.5" font-weight="700" fill="#0f172a">Đèo đặc ${es.slopeDeg}° · Cấm tắt máy &amp; thả số N!</text>
      <rect x="362" y="42" width="294" height="82" rx="10" fill="#f0fdf4" stroke="${es.lowGearOn ? '#16a34a' : '#86efac'}" stroke-width="${es.lowGearOn ? 2.8 : 1.2}"/>
      <text x="509" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">ĐÚNG: Về số thấp (Số 2 / L) ghìm bằng động cơ</text>
      <text x="509" y="86" text-anchor="middle" font-size="11.5" font-weight="700" fill="#15803d">Tốc độ ghìm ~${es.lowGearOn ? es.downhillSpeedKmh : Math.round(28 + es.slopeDeg * 0.8)} km/h · Đĩa mát ~${Math.round(68 + es.slopeDeg * 1.6)}°C</text>
      <text x="509" y="106" text-anchor="middle" font-size="11.5" fill="#14532d">Sức cản nén động cơ ghìm xe, phanh chính luôn mát</text>
      <rect x="362" y="136" width="294" height="82" rx="10" fill="#fef2f2" stroke="${!es.lowGearOn ? '#dc2626' : '#fca5a5'}" stroke-width="${!es.lowGearOn ? 2.8 : 1.2}"/>
      <text x="509" y="159" text-anchor="middle" font-size="11.5" font-weight="700" fill="#991b1b">SAI: Để số cao / số N &amp; rà phanh chân liên tục</text>
      <text x="509" y="180" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b91c1c">Xe lao ${!es.lowGearOn ? es.downhillSpeedKmh : Math.round(54 + es.slopeDeg * 2.4)} km/h · Đĩa nóng ${Math.round(255 + es.slopeDeg * 14)}°C!</text>
      <text x="509" y="200" text-anchor="middle" font-size="11.5" fill="#7f1d1d">Cháy má &amp; sôi dầu gây MẤT PHANH hoàn toàn</text>
      <text x="340" y="244" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Rời ghế lái: Kéo hết mức cần phanh đỗ &amp; tắt động cơ (KNTT tr.137)</text></svg>`;
  }

  const wR = Math.min(250, es.reactM * 6.8), wB = Math.min(290, es.brakeM * 6.8);
  return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Tình huống hai xe chạy ngược chiều cách nhau 50 mét Hình 25.1">
    <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KNTT H25.1 (tr.130) &amp; CD Bảng 27.1 — Hai Xe Ngược Chiều Cách 50 m (${es.speedKmh} km/h · ${es.wet ? 'Đường mưa ướt' : 'Đường khô'})</text>
    <rect x="34" y="38" width="612" height="72" rx="10" fill="#1e293b"/>
    <line x1="50" y1="74" x2="630" y2="74" stroke="#facc15" stroke-width="2" stroke-dasharray="10 8"/>
    <rect x="64" y="79" width="76" height="22" rx="5" fill="#0284c7"/><text x="102" y="94" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">Xe con →</text>
    <rect x="492" y="45" width="40" height="22" rx="4" fill="#eab308"/><rect x="532" y="44" width="82" height="24" rx="4" fill="#f8fafc"/>
    <text x="573" y="60" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">← Xe tải</text>
    <text x="316" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fef08a">← Khoảng cách đối đầu 2 làn: 50 m →</text>
    <rect x="34" y="122" width="612" height="96" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="54" y="143" font-size="11.5" font-weight="700" fill="#0f172a">Quãng dừng xe con: S_dừng = S_phản_xạ (${es.reactM} m) + S_phanh (${es.brakeM} m) = ${es.totalStopM} m</text>
    <rect x="54" y="154" width="${wR.toFixed(1)}" height="22" rx="3" fill="#f59e0b"/>
    <rect x="${(54 + wR).toFixed(1)}" y="154" width="${wB.toFixed(1)}" height="22" rx="3" fill="${es.safe50m ? '#16a34a' : '#dc2626'}"/>
    <line x1="394" y1="146" x2="394" y2="188" stroke="#0f172a" stroke-width="2.6" stroke-dasharray="4 3"/>
    <text x="394" y="204" text-anchor="middle" font-size="11.5" font-weight="700" fill="${es.safe50m ? '#166534' : '#dc2626'}">Mốc 50 m · ${es.safe50m ? `Dừng an toàn (dư ${es.gapRemainM} m) &amp; giữ đúng làn phải!` : `NGUY HIỂM: Quãng dừng vượt mốc ${Math.abs(es.gapRemainM).toFixed(1)} m!`}</text>
    <text x="340" y="232" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">Xe tải cũng đang lao tới: nếu hai xe cùng chạy ${es.speedKmh} km/h thì 50 m hết sau ${es.tGapS} giây!</text>
    <text x="340" y="251" text-anchor="middle" font-size="11.5" font-weight="600" fill="#334155">Xử lý H25.1: Giảm tốc &amp; đi sát phần đường bên phải · Bảo dưỡng định kì (Bảng 27.1): 5.000–10.000 km / 6 tháng</text></svg>`;
}
