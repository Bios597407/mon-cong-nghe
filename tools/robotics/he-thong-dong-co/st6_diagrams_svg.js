// Sơ đồ Nguyên lí SVG Chuẩn 5 PDF SGK cho 3 Không gian Trạm 6 Chặng 4: 6A (H20.8), 6B (H29.2 & H20.10), 6C (H20.11).
import {computeStartIgnExhState} from './thermo_sim.js';

export function renderStation6DiagramSvg(S) {
  const st6 = computeStartIgnExhState(S);
  if (st6.mode === 'starter') {
    const e = st6.engaged;
    const plX = e ? 252 : 280, fTopX = e ? 340 : 364, fBotX = e ? 368 : 344, pinX = e ? 420 : 370;
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ cấu tạo hệ thống khởi động bằng động cơ điện 14 chi tiết Hình 20.8">
      <text x="340" y="20" text-anchor="middle" font-size="12.2" font-weight="700" fill="#0f172a">KNTT H20.8 (tr.105) &amp; CD H22.3 — Hệ thống Khởi động điện 14 CT (${st6.battV}V · ${st6.startAmp}A · ${st6.crankRpm} v/p)</text>
      <rect x="20" y="36" width="124" height="58" rx="8" fill="#0f172a"/><text x="82" y="60" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">7. Ắc quy (${st6.battNom}V)</text>
      <text x="82" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="${st6.weakBatt ? '#f87171' : e ? '#fb923c' : '#4ade80'}">${e ? `Đang đề ${st6.battV}V` : 'Trạng thái chờ'}</text>
      <rect x="20" y="114" width="124" height="54" rx="8" fill="${e ? '#fef3c7' : '#f1f5f9'}" stroke="${e ? '#d97706' : '#94a3b8'}" stroke-width="2"/>
      <text x="82" y="137" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">8. Khóa đề: ${e ? 'ĐÓNG' : 'MỞ'}</text>
      <text x="82" y="155" text-anchor="middle" font-size="11.5" fill="#475569">${st6.autoCrank ? 'Chu trình tự trả' : 'Điều khiển cuộn 10'}</text>
      <rect x="164" y="34" width="498" height="192" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6"/>
      <circle cx="202" cy="66" r="5" fill="#eab308"/><circle cx="202" cy="90" r="5" fill="#eab308"/>
      <text x="188" y="82" text-anchor="end" font-size="11.5" font-weight="700" fill="#b45309">K–K</text>
      <rect x="${e ? 207 : 230}" y="60" width="7" height="36" rx="2" fill="#f59e0b" stroke="#92400e"/>
      <path d="M214 78 L222 72 L230 84 L238 72 L${plX - 4} 78" fill="none" stroke="#475569" stroke-width="2"/>
      <rect x="${plX}" y="66" width="58" height="24" rx="4" fill="#fde68a" stroke="#b45309" stroke-width="1.8"/>
      <text x="282" y="56" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">9.Lò xo · 10.Rơ-le ${e ? '←hút trái' : ''}</text>
      <line x1="${plX + 58}" y1="78" x2="${fTopX}" y2="78" stroke="#334155" stroke-width="3.5"/>
      <line x1="${fTopX}" y1="75" x2="${fBotX}" y2="136" stroke="#0f172a" stroke-width="5.5" stroke-linecap="round"/>
      <circle cx="354" cy="106" r="5.5" fill="#dc2626"/><text x="366" y="109" font-size="11.5" font-weight="700" fill="#dc2626">11.Cần gạt (Chốt giữa)</text>
      <rect x="194" y="116" width="132" height="48" rx="8" fill="#1e3a8a"/><text x="260" y="137" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">2.Stato · 4.Rôto · 5.Vỏ</text>
      <text x="260" y="154" text-anchor="middle" font-size="11.5" fill="#bae6fd">6.Cổ góp ${e ? '(Đang quay!)' : '(Ngắt điện)'}</text>
      <line x1="326" y1="140" x2="478" y2="140" stroke="#475569" stroke-width="6"/>
      <rect x="${pinX}" y="125" width="28" height="30" rx="4" fill="#ea580c" stroke="#7c2d12" stroke-width="1.6"/>
      <rect x="450" y="122" width="22" height="88" rx="4" fill="#64748b" stroke="#0f172a" stroke-width="2"/>
      <path d="M352 192 H386 V208 H414 V178 H432 V192 H450" fill="none" stroke="#1e293b" stroke-width="5" stroke-linejoin="round"/>
      <text x="486" y="144" font-size="11.5" font-weight="700" fill="#c2410c">12.Khớp 1 chiều · 13.Trục</text>
      <text x="486" y="170" font-size="11.5" font-weight="700" fill="#0f172a">14.Bánh đà (Vành răng)</text>
      <text x="486" y="196" font-size="11.5" font-weight="700" fill="#334155">1.Bạc đỡ &amp; 3.Trục khuỷu</text>
      <path d="M144 64 H202 M144 140 H164" stroke="${e ? '#ea580c' : '#94a3b8'}" stroke-width="3"/>
      <text x="340" y="246" text-anchor="middle" font-size="11.5" font-weight="700" fill="${e ? '#c2410c' : '#15803d'}">${e ? 'ĐANG ĐỀ: Khóa (8) đóng → Rơ-le (10) hút TRÁI đóng K–K &amp; Cần (11) đẩy Khớp (12) sang PHẢI quay Bánh đà (14)!' : 'TÁCH KHỚP: Khóa (8) ngắt → Lò xo (9) đẩy lõi về phải mở K–K &amp; rút tách Khớp (12) khỏi vành Bánh đà (14)!'}</text></svg>`;
  }

  if (st6.mode === 'ignition') {
    if (st6.ignType === 'dist_4') {
      const angs = [-90, 0, 90, 180], rotDeg = angs[st6.sec];
      return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ hệ thống đánh lửa thường dùng ắc quy và bộ chia điện 4 bugi Hình 20.10">
        <text x="340" y="20" text-anchor="middle" font-size="12.2" font-weight="700" fill="#0f172a">KNTT H20.10 (tr.106) — Đánh lửa Ắc quy &amp; Bộ chia điện 4 Xi-lanh (Thứ tự nổ 1–3–4–2 · Đang nổ XL${st6.firingCyl})</text>
        <rect x="16" y="42" width="134" height="52" rx="8" fill="#0f172a"/><text x="83" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">1.Ắc quy · 2.Khóa</text>
        <text x="83" y="82" text-anchor="middle" font-size="11.5" fill="#93c5fd">Nguồn sơ cấp 12V</text>
        <rect x="16" y="112" width="134" height="60" rx="8" fill="${st6.bypassRes ? '#ffedd5' : '#f8fafc'}" stroke="#ea580c" stroke-width="1.8"/>
        <text x="83" y="136" text-anchor="middle" font-size="11.5" font-weight="700" fill="#9a3412">3.Điện trở · 4.Khóa</text>
        <text x="83" y="155" text-anchor="middle" font-size="11.5" fill="#7c2d12">${st6.bypassRes ? 'Đóng (4) nối tắt R!' : 'Qua R bảo vệ W1'}</text>
        <rect x="164" y="42" width="152" height="54" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <text x="240" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#991b1b">5. Biến áp W1 → W2</text>
        <text x="240" y="83" text-anchor="middle" font-size="11.5" fill="#7f1d1d">Cảm ứng ${st6.sparkKv} kV</text>
        <rect x="164" y="112" width="152" height="62" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
        <text x="240" y="135" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">6.Tụ · 7.Tiếp điểm cam</text>
        <text x="240" y="156" text-anchor="middle" font-size="11.5" font-weight="700" fill="${st6.dwellClosed ? '#15803d' : '#dc2626'}">${st6.dwellClosed ? 'ĐÓNG (Nạp từ thông)' : 'MỞ → Phóng cao áp!'}</text>
        <circle cx="402" cy="112" r="48" fill="#f8fafc" stroke="#1e293b" stroke-width="2.4"/>
        <line x1="402" y1="112" x2="${(402 + 34 * Math.cos((rotDeg * Math.PI) / 180)).toFixed(1)}" y2="${(112 + 34 * Math.sin((rotDeg * Math.PI) / 180)).toFixed(1)}" stroke="#ea580c" stroke-width="5" stroke-linecap="round"/>
        <circle cx="402" cy="112" r="6.5" fill="#0f172a"/>
        <text x="402" y="182" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">9. Chia điện (${st6.freqHz} Hz)</text>
        ${[1, 2, 3, 4].map((xl, i) => {
          const y = 42 + i * 44, act = st6.sparkFlash && st6.firingCyl === xl;
          return `<rect x="494" y="${y}" width="168" height="36" rx="7" fill="${act ? '#dbeafe' : '#ffffff'}" stroke="${act ? '#2563eb' : '#cbd5e1'}" stroke-width="${act ? 2.6 : 1.4}"/>
            <text x="578" y="${y + 23}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${act ? '#1d4ed8' : '#334155'}">11. Bugi XL${xl} ${act ? '⚡ NỔ!' : ''}</text>`;
        }).join('')}
        <path d="M150 68 H164 M240 96 V112 M316 69 H402 V64" fill="none" stroke="#dc2626" stroke-width="2.5"/>
        <text x="340" y="244" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e293b">Cam (7) mở cắt dòng sơ cấp W1 → Cảm ứng E2 = ${st6.sparkKv} kV trên W2 chia tới đúng Bugi cuối kì nén!</text></svg>`;
    }
    return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ hệ thống đánh lửa điện tử không tiếp điểm CDI Hình 29.2">
      <text x="340" y="20" text-anchor="middle" font-size="12.2" font-weight="700" fill="#0f172a">Sách cũ H29.2 (tr.126) &amp; CD H22.2 — Đánh lửa Điện tử Không tiếp điểm CDI (${st6.sparkKv} kV · ${st6.freqHz} Hz)</text>
      <circle cx="88" cy="132" r="52" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.4"/>
      <text x="88" y="108" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">1. Ma-nhê-tô</text>
      <text x="88" y="132" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Cuộn nguồn WN</text>
      <text x="88" y="154" text-anchor="middle" font-size="11.5" fill="#0369a1">Cuộn ĐK WĐK</text>
      <rect x="168" y="40" width="218" height="42" rx="8" fill="${st6.kill ? '#fee2e2' : '#f0fdf4'}" stroke="${st6.kill ? '#dc2626' : '#16a34a'}" stroke-width="2"/>
      <text x="277" y="66" text-anchor="middle" font-size="11.5" font-weight="700" fill="${st6.kill ? '#b91c1c' : '#166534'}">4. Khóa điện: ${st6.kill ? 'ĐÓNG NỐI MÁT' : 'MỞ (NỔ MÁY)'}</text>
      <rect x="168" y="98" width="286" height="98" rx="10" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
      <text x="311" y="122" text-anchor="middle" font-size="11.8" font-weight="700" fill="#92400e">Bộ CDI (Đ1, Đ2 · Tụ CT · SCR ĐĐK)</text>
      <text x="311" y="147" text-anchor="middle" font-size="11.5" fill="#0f172a">• Điôt Đ1 nắn dòng WN nạp đầy Tụ CT</text>
      <text x="311" y="172" text-anchor="middle" font-size="11.5" font-weight="700" fill="${st6.kill ? '#dc2626' : '#b45309'}">• WĐK kích mở SCR phóng tụ CT → W1</text>
      <rect x="480" y="92" width="180" height="110" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
      <text x="570" y="118" text-anchor="middle" font-size="11.8" font-weight="700" fill="#991b1b">2. Biến áp W1 → W2</text>
      <text x="570" y="146" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">3. Bugi: ${st6.kill ? '0 kV (Tắt)' : `${st6.sparkKv} kV ⚡`}</text>
      <text x="570" y="174" text-anchor="middle" font-size="11.5" fill="#7f1d1d">Tia lửa mạnh mọi tốc độ</text>
      <path d="M140 124 H168 M140 152 H168 M454 146 H480" stroke="#ea580c" stroke-width="3"/>
      <text x="340" y="242" text-anchor="middle" font-size="11.5" font-weight="700" fill="${st6.kill ? '#b91c1c' : '#1e293b'}">${st6.kill ? 'TẮT MÁY: Đóng khóa (4) nối mát cuộn nguồn WN → Tụ CT ngừng nạp → Ngắt hẳn tia lửa Bugi!' : 'ĐÁNH LỬA: WĐK kích mở ĐĐK (SCR) → Tụ CT phóng nhanh qua W1 cảm ứng W2 phóng tia lửa Bugi!'}</text></svg>`;
  }

  // Không gian 6C: Hệ thống Xử lí Khí thải EGR + DOC + DPF (KNTT Hình 20.11 tr.107)
  return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ hệ thống luân hồi khí thải EGR kết hợp bộ DOC và DPF Hình 20.11">
    <text x="340" y="20" text-anchor="middle" font-size="12.2" font-weight="700" fill="#0f172a">KNTT Mục VI H20.11 (tr.107) — Xử lí Khí thải Diesel: Luân hồi EGR (${st6.egrPct}%) + Xúc tác DOC &amp; Lọc muội DPF</text>
    <rect x="212" y="54" width="222" height="72" rx="14" fill="#ede9fe" stroke="#6d28d9" stroke-width="2.2"/>
    <text x="323" y="85" text-anchor="middle" font-size="12" font-weight="700" fill="#4c1d95">ĐỘNG CƠ ĐỐT TRONG (DIESEL)</text>
    <text x="323" y="106" text-anchor="middle" font-size="11.5" fill="#5b21b6">Nhiệt xả: ${st6.exhTempC}°C · Áp cản: ${st6.backPressKpa} kPa</text>
    <rect x="34" y="52" width="130" height="148" rx="10" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/>
    <text x="99" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#854d0e">Két làm mát</text>
    <text x="99" y="134" text-anchor="middle" font-size="11.5" font-weight="700" fill="#854d0e">khí luân hồi EGR</text>
    <text x="99" y="160" text-anchor="middle" font-size="11.5" fill="#713f12">Hạ nhiệt giảm NOx</text>
    <rect x="230" y="172" width="162" height="44" rx="8" fill="${st6.egrPct > 0 ? '#e0e7ff' : '#f1f5f9'}" stroke="#4338ca" stroke-width="2"/>
    <text x="311" y="198" text-anchor="middle" font-size="11.5" font-weight="700" fill="#312e81">Van luân hồi EGR: ${st6.egrPct}%</text>
    <rect x="458" y="122" width="96" height="54" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
    <text x="506" y="145" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">Bộ DOC</text>
    <text x="506" y="163" text-anchor="middle" font-size="11.5" fill="#78350f">−${st6.coHcCutPct}% CO, HC</text>
    <rect x="560" y="122" width="104" height="54" rx="8" fill="${st6.regenOn ? '#ffedd5' : st6.dpfClogged ? '#fee2e2' : '#dcfce7'}" stroke="${st6.dpfClogged ? '#dc2626' : '#16a34a'}" stroke-width="2"/>
    <text x="612" y="145" text-anchor="middle" font-size="11.5" font-weight="700" fill="${st6.dpfClogged ? '#b91c1c' : '#166534'}">Lọc DPF (${st6.sootPct}%)</text>
    <text x="612" y="163" text-anchor="middle" font-size="11.5" fill="#0f172a">${st6.regenOn ? 'Đốt 615°C!' : `Giữ ${st6.pmCutPct}% PM`}</text>
    <path d="M99 52 V36 H323 V54" fill="none" stroke="#2563eb" stroke-width="3.2"/>
    <path d="M323 126 V148 H458 M392 148 V194 M230 194 H164" fill="none" stroke="#ea580c" stroke-width="3.2"/>
    <text x="340" y="244" text-anchor="middle" font-size="11.5" font-weight="700" fill="${st6.dpfClogged ? '#dc2626' : '#15803d'}">${st6.dpfClogged ? 'CẢNH BÁO NGHẸT MUỘI DPF ≥80%: Áp cản xả cao — Bấm [Tái sinh đốt muội DPF] đốt sạch ở 615°C!' : `HIỆU QUẢ XỬ LÍ: EGR giảm −${st6.noxCutPct}% NOx · DOC đốt −${st6.coHcCutPct}% CO/HC · DPF giữ ${st6.pmCutPct}% hạt muội PM!`}</text></svg>`;
}
