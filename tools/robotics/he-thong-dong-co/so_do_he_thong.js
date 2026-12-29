// Sơ đồ khối các hệ thống: bôi trơn (H20.2), làm mát nước (H20.3), nhiên liệu (H20.5–20.7). Đường đang chạy tô màu, có mũi tên; đường đang đóng là nét đứt xám.
const MUI = ['cam:#d97706', 'do:#dc2626', 'xanh:#0284c7', 'la:#16a34a', 'xam:#94a3b8', 'tim:#7e22ce'].map((s) => { const [n, c] = s.split(':'); return `<marker id="m-${n}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`; }).join('');
const MAU = {cam: '#d97706', do: '#dc2626', xanh: '#0284c7', la: '#16a34a', tim: '#7e22ce', xam: '#94a3b8'};
const ong = (d, mau, chay = true, day = 4) => `<path d="${d}" fill="none" stroke="${MAU[chay ? mau : 'xam']}" stroke-width="${chay ? day : 2}" ${chay ? '' : 'stroke-dasharray="5 4"'} marker-end="url(#m-${chay ? mau : 'xam'})"/>`;
const chu = (x, y, t, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="11.5" ${o}>${t}</text>`;
const o = (x, y, w, h, nen, vien, dong, day = 1.8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${nen}" stroke="${vien}" stroke-width="${day}"/>` + dong.map(([t, c, dam], i) => chu(x + w / 2, y + h / 2 + 4 + (i - (dong.length - 1) / 2) * 17, t, `fill="${c || '#0f172a'}" ${dam === 0 ? '' : 'font-weight="700"'}`)).join('');
const khung = (ten, td, ruot) => `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="${ten}"><defs>${MUI}</defs><text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">${td}</text>${ruot}</svg>`;

export function soDoBoiTron(S, lb) {
  const tac = !!S.filterClog, xa = lb.reliefPumpOpen, ket = lb.coolerShare, qua = ket > 0.1, thang = ket < 0.95;
  return khung('Sơ đồ hệ thống bôi trơn cưỡng bức Hình 20.2 SGK', `Hình 20.2 SGK tr.100 — Sơ đồ Hệ thống Bôi trơn cưỡng bức (${lb.mainGalleryBar} bar)`,
    o(16, 214, 648, 34, '#fde68a', '#b45309', [[`(1) Các-te dầu &amp; (2) Lưới lọc · Nhiệt độ dầu ${S.oilTemp}°C`, '#78350f']])
    + ong('M62 214 V162', 'cam') + ong('M108 141 H206', 'cam') + ong('M140 141 V168', 'do', xa)
    + ong('M186 141 V84 H344 V136', 'do', tac) + ong('M308 141 H382', 'cam', !tac) + (tac ? ong('M344 141 H382', 'cam') : '')
    + ong('M362 141 V60 H398', 'xanh', qua) + ong('M502 60 H526 V136', 'xanh', qua) + ong('M494 141 H544', 'cam', thang) + (thang ? '' : ong('M526 141 H544', 'cam'))
    + ong('M604 180 V212', 'cam')
    + o(16, 122, 92, 40, '#fef3c7', '#d97706', [['(3) Bơm dầu']]) + o(96, 170, 104, 34, xa ? '#fee2e2' : '#f1f5f9', xa ? '#dc2626' : '#64748b', [[`(4) Van: ${xa ? 'MỞ XẢ' : 'Đóng'}`, xa ? '#b91c1c' : '#475569']]) + (xa ? ong('M120 204 V213', 'do') : '')
    + o(208, 116, 100, 50, tac ? '#fee2e2' : '#dcfce7', tac ? '#dc2626' : '#16a34a', [['(6) Bầu lọc'], [tac ? 'TẮC' : 'Sạch', tac ? '#b91c1c' : '#166534']])
    + o(208, 68, 112, 32, tac ? '#fee2e2' : '#f1f5f9', tac ? '#dc2626' : '#64748b', [[`(5) Van: ${tac ? 'MỞ' : 'Đóng'}`, tac ? '#b91c1c' : '#475569']])
    + o(384, 116, 110, 50, qua ? '#ffedd5' : '#f8fafc', '#d97706', [['(7) Van'], [thang ? (qua ? 'Đang khép dần' : 'Mở') : 'Đóng', '#9a3412']])
    + o(400, 38, 102, 46, qua ? '#dbeafe' : '#f8fafc', '#0284c7', [['(8) Két mát', '#0369a1'], [qua ? `Qua két ${Math.round(ket * 100)}%` : 'Chưa cần dùng', '#0f172a', 0]])
    + o(546, 44, 118, 136, '#ecfccb', '#4d7c0f', [[`(9) ${lb.mainGalleryBar} bar`, '#365314'], ['(10) Đường', '#365314'], ['dầu chính', '#365314'], ['(11) Khuỷu', '#3f6212', 0], ['(12) Thanh truyền', '#3f6212', 0], ['(13) Trục cam', '#3f6212', 0]])
    + chu(640, 202, '(14) Hồi', 'fill="#78350f"'));
}

export function soDoLamMat(S, cl) {
  const k = cl.radShare > 0, t = cl.bypassShare > 0, soi = cl.boiling, T = cl.effectiveTemp;
  const tt = soi ? ['SÔI NƯỚC, QUÁ NHIỆT!', '#b91c1c'] : T < 80 ? ['Máy còn nguội, đang hâm nóng', '#0369a1'] : T <= 95 ? ['Nhiệt độ làm việc tốt', '#15803d'] : ['Máy nóng, tản nhiệt tối đa', '#c2410c'];
  return khung('Sơ đồ làm mát nước Hình 20.3 SGK', `Hình 20.3 SGK tr.101 — Hệ thống Làm mát tuần hoàn cưỡng bức (nước ${T}°C)`,
    o(24, 48, 150, 180, k ? '#dbeafe' : '#f1f5f9', '#0284c7', [['(5) Két nước', '#0369a1'], [`(6) Giàn ống: ${Math.round(cl.radShare * 100)}%`, '', 0], [`(7) Quạt: ${cl.fanRpm} v/p`, '#1e40af']])
    + ong('M392 74 H300', 'do') + ong('M236 74 H178', 'do', k) + ong('M268 106 V180', 'cam', t) + ong('M174 205 H208', 'xanh', k) + ong('M328 205 H390', 'xanh')
    + `<circle cx="268" cy="74" r="31" fill="${soi ? '#fee2e2' : '#fef3c7'}" stroke="${soi ? '#dc2626' : '#d97706'}" stroke-width="2.2"/>` + chu(268, 70, '(4) Van', 'font-weight="700"') + chu(268, 86, 'hằng nhiệt', 'font-weight="700"')
    + `<text x="280" y="148" font-size="11.5" font-weight="700" fill="${t ? '#9a3412' : '#64748b'}">(8) Ống tắt: ${Math.round(cl.bypassShare * 100)}%</text>`
    + o(210, 184, 116, 42, '#dcfce7', '#16a34a', [['(10) Bơm nước', '#166534']])
    + o(394, 48, 262, 180, soi ? '#fecaca' : '#e0f2fe', '#0369a1', [['(1) Thân máy &amp; (2) Nắp máy', '#0c4a6e'], ['(3) Đường nước nóng ra van (4)', '#b91c1c', 0], ['(11) Ống phân phối nước lạnh vào', '#0369a1', 0], [tt[0], tt[1]]])
    + chu(205, 64, 'nóng', `fill="${k ? '#b91c1c' : '#64748b'}"`) + chu(191, 196, 'nguội', `fill="${k ? '#0369a1' : '#64748b'}"`) + chu(346, 64, 'nóng', 'fill="#b91c1c"'));
}

export function soDoCommonRail(S, fm) {
  const x = fm.cloggedInjector;
  return khung('Sơ đồ nhiên liệu Diesel Common Rail', 'KNTT H20.7 &amp; Cánh Diều H21.4 — Diesel tích áp Common Rail &amp; ECU',
    ong('M96 146 H112', 'cam') + ong('M194 146 H210', 'cam') + ong('M306 146 H322', 'cam') + ong('M404 146 H420', 'cam') + ong('M464 122 V86 H512', 'do', !x)
    + [540, 574, 608, 642].map((vx) => ong(`M${vx} 104 V122`, 'do', !x, 3) + `<rect x="${vx - 11}" y="124" width="22" height="44" rx="5" fill="${x ? '#ef4444' : '#fb923c'}" stroke="#9a3412"/>`).join('')
    + ong('M640 66 V44 H56 V120', 'la', true, 2.6)
    + `<path d="M478 206 H540 V172 M464 184 V170" fill="none" stroke="#7e22ce" stroke-width="2.4" marker-end="url(#m-tim)"/>`
    + o(16, 124, 80, 44, '#e0f2fe', '#0284c7', [['(1) Bình']]) + o(114, 124, 80, 44, x ? '#fecaca' : '#fef08a', '#ca8a04', [[S.swapFilters ? 'Lọc tinh!' : 'Lọc thô']]) + o(212, 124, 94, 44, '#bae6fd', '#0284c7', [['(2) Bơm'], ['chuyển']])
    + o(324, 124, 80, 44, x ? '#fecaca' : '#fde68a', '#d97706', [[S.swapFilters ? 'Lọc thô!' : '(3) Lọc'], ...(S.swapFilters ? [] : [['tinh']])]) + o(422, 124, 90, 44, '#fed7aa', '#ea580c', [['(4) Bơm'], ['cao áp']])
    + o(514, 66, 150, 36, '#e2e8f0', '#334155', [[`(5) Rail ${fm.railBar} bar · (6)`]]) + o(386, 186, 92, 34, '#f3e8ff', '#7e22ce', [['(8) ECU', '#6b21a8']])
    + chu(612, 188, '(7) 4 vòi phun', 'font-weight="700" fill="#9a3412"') + chu(300, 38, '(10) Đường dầu hồi về bình', 'font-weight="700" fill="#15803d"')
    + chu(340, 246, x ? 'SAI THỨ TỰ LỌC: cặn mịn lọt vào bơm cao áp (4) làm xước, kẹt vòi phun (7)!' : 'Lọc thô chặn cặn lớn trước bơm chuyển, lọc tinh chặn cặn mịn ngay trước bơm cao áp', `font-weight="700" fill="${x ? '#b91c1c' : '#1e293b'}"`));
}

export function soDoEfi(S, fm) {
  return khung('Sơ đồ phun xăng điện tử EFI', 'KNTT H20.6 &amp; Cánh Diều H21.2 — Phun xăng điện tử EFI',
    ong('M112 146 H130', 'cam') + ong('M222 146 H240', 'cam') + ong('M332 146 H350', 'cam') + ong('M464 146 H484', 'cam') + ong('M552 146 H572', 'cam') + ong('M407 168 V204 H66 V172', 'la', true, 2.6)
    + `<path d="M290 66 H344 M452 66 H518 V108" fill="none" stroke="#7e22ce" stroke-width="2.4" marker-end="url(#m-tim)"/>`
    + o(110, 42, 180, 48, '#fef3c7', '#d97706', [['Các cảm biến'], ['lượng khí, nhiệt độ, tốc độ', '#78350f', 0]]) + o(346, 42, 106, 48, '#f3e8ff', '#7e22ce', [['ECU', '#6b21a8'], [`mở vòi ${fm.pulseMs} ms`, '#6b21a8', 0]])
    + o(20, 124, 92, 44, '#bae6fd', '#0284c7', [['Thùng xăng']]) + o(132, 124, 90, 44, '#e0f2fe', '#0284c7', [['Bầu lọc']]) + o(242, 124, 90, 44, '#bae6fd', '#0284c7', [['Bơm xăng']]) + o(352, 124, 112, 44, '#dbeafe', '#2563eb', [['Bộ ổn áp'], ['3,5 bar', '#1d4ed8']])
    + `<circle cx="518" cy="146" r="34" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1.8"/>` + chu(518, 150, 'Vòi phun', 'font-weight="700"') + o(574, 124, 88, 44, '#bbf7d0', '#16a34a', [['Ống nạp']])
    + chu(236, 198, 'Xăng dư hồi về thùng', 'font-weight="700" fill="#15803d"') + chu(340, 240, `Tải ${S.loadPct}% thì ECU mở vòi ${fm.pulseMs} ms · Tỉ lệ không khí / xăng = ${fm.afr} : 1`, 'font-weight="700" fill="#1e293b"'));
}

export function soDoCheHoaKhi(S) {
  const g = ((90 - S.loadPct * 0.8) * Math.PI) / 180, dx = Math.sin(g) * 24, dy = Math.cos(g) * 24; // tải nhỏ: bướm ga gần nằm ngang chắn họng; tải lớn: dựng dọc theo dòng khí
  return khung('Sơ đồ Bộ chế hòa khí Hình 20.5 SGK', 'Hình 20.5 KNTT &amp; Hình 21.1 Cánh Diều — Hệ thống Nhiên liệu Bộ chế hòa khí',
    ong('M108 130 H124', 'cam') + ong('M206 130 H222', 'cam') + ong('M306 130 H322', 'cam') + ong('M438 134 H494 V116', 'cam', true, 3) + ong('M502 34 V62', 'xanh') + ong('M502 190 V216', 'la')
    + `<path d="M472 34 V64 L488 104 L472 148 V212 M532 34 V64 L516 104 L532 148 V212" fill="none" stroke="#1e293b" stroke-width="3"/>`
    + o(16, 100, 92, 60, '#bae6fd', '#0284c7', [['(1) Thùng'], ['xăng']]) + o(126, 108, 80, 44, '#fde68a', '#d97706', [['(2) Lọc']]) + o(224, 108, 82, 44, '#fed7aa', '#ea580c', [['(3) Bơm']])
    + `<rect x="324" y="96" width="114" height="68" rx="8" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/><circle cx="352" cy="118" r="11" fill="#fef08a" stroke="#b45309"/>` + chu(396, 122, 'phao') + chu(381, 152, '(4) Buồng phao', 'font-weight="700"')
    + `<line x1="${502 - dx}" y1="${172 - dy}" x2="${502 + dx}" y2="${172 + dy}" stroke="#dc2626" stroke-width="5" stroke-linecap="round"/><circle cx="502" cy="172" r="3.5" fill="#7f1d1d"/>`
    + `<g font-size="11.5" font-weight="700"><text x="542" y="50" fill="#0369a1">Không khí vào</text><text x="542" y="108">(6) Họng khuếch tán</text><text x="542" y="177" fill="#b91c1c">(7) Bướm ga ${S.loadPct}%</text><text x="542" y="210" fill="#15803d">Hoà khí vào máy</text></g>` + chu(434, 184, '(5) Gíc-lơ', 'font-weight="700" fill="#b45309"')
    + chu(300, 240, 'Khí qua họng hẹp (6) chạy nhanh, áp suất giảm, hút xăng qua gíc-lơ (5) thành sương', 'font-weight="700" fill="#334155"'));
}
