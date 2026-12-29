// Cơ sở dữ liệu Kỹ thuật Phòng Lab số 9: Chuyên đề học tập Công nghệ 11 (Đối chiếu 100% KNTT & Cánh Diều).
export const STATIONS = {
  cd1_project: {id: 'cd1_project', badge: 'CĐ1', short: 'Dự án Cơ khí', title: 'Chuyên đề 1: Tay gắp thủy lực Pascal & Dụng cụ sát khuẩn đạp chân'},
  cd2_cnc: {id: 'cd2_cnc', badge: 'CĐ2', short: 'CAD/CAM – CNC', title: 'Chuyên đề 2: Trung tâm Phay CNC 3 trục ATC & Máy Tiện CNC Revolve'},
  cd3_print3d: {id: 'cd3_print3d', badge: 'CĐ3', short: 'Công nghệ In 3D', title: 'Chuyên đề 3: Công nghệ In 3D bồi đắp từng lớp FDM – SLA – SLS'},
};

// Trạng thái gốc: mỗi tình huống bắt đầu từ đây nên không dính tình huống trước
export const GOC = {cylRatio: 1.4, handForceN: 18, pedalPct: 75, pedalLink: 'direct', spindleRpm: 2800, feedPct: 100, coolantOn: true, layerHmm: 0.20, infillPct: 40, printSpeed: 55, inspKey: null, tab: 'diagram'};
export const CASES = [
  [{step: 0, station: 'cd1_project', projMode: 'hyd_arm', cylRatio: 1.8, handForceN: 25, prog: 0.38}, '🧪 TÌNH HUỐNG 1: D₂ to gấp 1,8 lần D₁. Lực nâng tăng 3,24 lần (F₂ = 81 N), còn tay bơm phải đẩy dài gấp 3,24 lần!'],
  [{step: 1, station: 'cd1_project', projMode: 'sanitizer_pedal', pedalLink: 'lever', pedalPct: 90, auto: false}, '🧪 TÌNH HUỐNG 2: Đổi sang hai đòn bẩy. Chân đạp nhẹ hơn 1,46 lần, nhưng cần ép cũng hạ ít hơn 1,46 lần!'],
  [{step: 3, station: 'cd2_cnc', cncMode: 'lathe_revolve', coolantOn: false, spindleRpm: 3200, prog: 0.47}, '🚨 TÌNH HUỐNG 3: Tiện bậc Ø24 ở 3200 vòng/phút mà quên bật tưới nguội. Bật ngay nút M08!'],
  [{step: 4, station: 'cd3_print3d', printMode: 'fdm', infillPct: 80, layerHmm: 0.10, prog: 0.56}, '🧪 TÌNH HUỐNG 4: Điền đầy 80%, lớp mỏng 0,10 mm. Xem thời gian in tăng lên bao nhiêu!'],
];

export const STATION_PHASES = {
  hyd_arm: [
    ['Hạ & Mở ngàm', {projMode: 'hyd_arm', prog: 0.12}],
    ['Khép ngàm gắp', {projMode: 'hyd_arm', prog: 0.31}],
    ['Tay quay xoay 54°', {projMode: 'hyd_arm', prog: 0.66}],
    ['Chuyển sang 1B', {projMode: 'sanitizer_pedal', pedalPct: 88}],
  ],
  sanitizer_pedal: [
    ['Chờ (Lò xo đóng)', {projMode: 'sanitizer_pedal', pedalPct: 0}],
    ['Bắt đầu ép vòi', {projMode: 'sanitizer_pedal', pedalPct: 55}],
    ['Phun sát khuẩn', {projMode: 'sanitizer_pedal', pedalPct: 90}],
    ['Đòn bẩy đôi H4.2a', {projMode: 'sanitizer_pedal', pedalLink: 'lever', pedalPct: 88}],
  ],
  mill_3axis: [
    ['N20 Thay dao ATC', {cncMode: 'mill_3axis', prog: 0.085}],
    ['N40–50 Phay rãnh X', {cncMode: 'mill_3axis', prog: 0.52}],
    ['N60–70 Phay cung G03', {cncMode: 'mill_3axis', prog: 0.80}],
    ['N80 Rút dao M30', {cncMode: 'mill_3axis', prog: 0.98}],
  ],
  lathe_revolve: [
    ['N10–20 Gọi dao, G95', {cncMode: 'lathe_revolve', prog: 0.08}],
    ['N30–40 Tiện trụ Ø36', {cncMode: 'lathe_revolve', prog: 0.24}],
    ['N60–70 Tiện bậc Ø24', {cncMode: 'lathe_revolve', prog: 0.52}],
    ['N90–100 Cắt rãnh Ø20', {cncMode: 'lathe_revolve', prog: 0.81}],
  ],
  cd3_print3d: [
    ['3A · Đùn sợi FDM', {printMode: 'fdm', prog: 0.58}],
    ['3B · Quang hoá SLA', {printMode: 'sla', prog: 0.62}],
    ['3C · Thiêu kết SLS', {printMode: 'sls', prog: 0.66}],
    ['Hoàn tất 16/16 lớp', {prog: 0.98}],
  ],
};

// Chương trình PHAY CNC 3 TRỤC X–Y–Z (KNTT Bài 5–7: Gốc phôi W G54, Thay dao đôi ATC M06, Phay rãnh biên dạng Thanh liên kết).
export const GCODE_MILL = [
  {n: 'N10', cmd: 'G21 G90 G54', desc: 'Hệ mét (mm), tọa độ tuyệt đối, gọi gốc phôi W (G54)', x: -62, y: 0, z: 34, rapid: true, tool: 1},
  {n: 'N20', cmd: 'T01 M06 S2800 M03', desc: 'Viết gộp cho gọn, nhiều máy chỉ nhận một lệnh M mỗi dòng. Tay gắp đôi ATC nạp dao phay ngón Ø12, quay trục chính (thay dao ở vị trí cao, xa phôi)', x: -62, y: 0, z: 34, rapid: true, tool: 1, atc: true},
  {n: 'N30', cmd: 'G00 X-30 Y-18 Z3 M08', desc: 'Chạy nhanh tới điểm vào phôi trên Ê-tô, bật tưới nguội', x: -30, y: -18, z: 3, rapid: true, tool: 1},
  {n: 'N40', cmd: 'G01 Z-6 F180', desc: 'Ăn dao thẳng đứng xuống chiều sâu t = 6 mm (dao phay ngón có lưỡi cắt tới tâm)', x: -30, y: -18, z: -6, rapid: false, tool: 1},
  {n: 'N50', cmd: 'G01 X30 Y-18 F360', desc: 'Phay rãnh bậc thẳng dọc trục X (bóc lớp kim loại 6 mm)', x: 30, y: -18, z: -6, rapid: false, tool: 1},
  {n: 'N60', cmd: 'G01 X30 Y14 F360', desc: 'Phay cạnh phải dọc trục Y', x: 30, y: 14, z: -6, rapid: false, tool: 1},
  {n: 'N70', cmd: 'G03 X-30 Y14 R50 F320', desc: 'Nội suy cung tròn ngược chiều kim đồng hồ G03, phay vòm phía trên rãnh', x: -30, y: 14, z: -6, rapid: false, arc: true, tool: 1},
  {n: 'N80', cmd: 'G00 Z22 M09 T02 M30', desc: 'Rút dao an toàn, tắt M08, gọi trước dao T02 lên vị trí chờ, kết thúc', x: -30, y: 14, z: 22, rapid: true, tool: 2},
];

// Chương trình TIỆN CNC 2 TRỤC X–Z RIÊNG BIỆT (Cánh Diều Bài 5 H5.3 & Bài 7–8: TUYỆT ĐỐI KHÔNG CÓ TRỤC Y, X là đường kính Ø mm, Z dọc trục, G95 mm/vòng).
export const GCODE_LATHE = [
  {n: 'N10', cmd: 'G21 G90 G54 G95', desc: 'Hệ mét, gốc phôi W tại tâm mặt đầu phải (Z=0), chạy dao mm/vòng', xDia: 80, z: 30, rapid: true, slot: 1, fRev: 0},
  {n: 'N20', cmd: 'T0101 S1800 M03 M08', desc: 'Ở điểm an toàn, đầu Revolve gọi Dao tiện ngoài #1 (bù dao 01), bật tưới nguội', xDia: 80, z: 30, rapid: true, slot: 1, fRev: 0},
  {n: 'N30', cmd: 'G00 X36 Z2', desc: 'Chạy nhanh tới trước mặt đầu, đường kính bậc 1 (Ø36 mm)', xDia: 36, z: 2, rapid: true, slot: 1, fRev: 0},
  {n: 'N40', cmd: 'G01 X36 Z-68 F0.24', desc: 'Tiện trụ Ø48 → Ø36 dài 68 mm (mô phỏng gộp nhiều lát, thực tế mỗi lát sâu khoảng 2 mm)', xDia: 36, z: -68, rapid: false, slot: 1, fRev: 0.24, pass: 1},
  {n: 'N50', cmd: 'G00 X80 Z30', desc: 'Lùi dao ra điểm an toàn, xa phôi và mâm cặp, rồi mới được đổi dao', xDia: 80, z: 30, rapid: true, slot: 1, fRev: 0},
  {n: 'N60', cmd: 'T0303 G00 X24 Z1', desc: 'Đổi dao #3 ngay tại điểm an toàn, sau đó chạy nhanh tới bậc 2 (Ø24 mm)', xDia: 24, z: 1, rapid: true, slot: 3, fRev: 0},
  {n: 'N70', cmd: 'G01 X24 Z-34 F0.12', desc: 'Tiện bậc Ø36 → Ø24 dài 34 mm (mô phỏng gộp nhiều lát, lát cuối mỏng là tiện tinh)', xDia: 24, z: -34, rapid: false, slot: 3, fRev: 0.12, pass: 2},
  {n: 'N80', cmd: 'G00 X80 Z30', desc: 'Lùi dao ra điểm an toàn để đổi dao cắt rãnh', xDia: 80, z: 30, rapid: true, slot: 3, fRev: 0},
  {n: 'N90', cmd: 'T0505 G00 X40 Z-34', desc: 'Đổi dao cắt rãnh #5 tại điểm an toàn, tới cạnh vai bậc nhưng chưa chạm phôi (X40 > Ø36)', xDia: 40, z: -34, rapid: true, slot: 5, fRev: 0},
  {n: 'N100', cmd: 'G01 X20 F0.08', desc: 'Cắt rãnh thoát dao Ø20 rộng 4 mm sát vai bậc (từ Z-34 tới Z-30)', xDia: 20, z: -34, rapid: false, slot: 5, fRev: 0.08, pass: 3},
  {n: 'N110', cmd: 'G00 X40', desc: 'Rút dao theo phương X ra khỏi rãnh trước, chưa chạy theo Z', xDia: 40, z: -34, rapid: true, slot: 5, fRev: 0},
  {n: 'N120', cmd: 'G00 X80 Z30 M09 M30', desc: 'Về điểm an toàn, tắt tưới nguội, kết thúc chương trình', xDia: 80, z: 30, rapid: true, slot: 5, fRev: 0},
];

export const PART_INFO = {
  bom_chu_dong: {ref: 'KNTT Bài 4 · H4.1 & H4.4', title: 'Cụm 3 Xi-lanh chủ động & Ống dẫn thủy lực kín', desc: 'Ấn pít-tông diện tích A₁ đi đoạn s₁ tạo áp suất p = F₁/A₁ truyền qua 3 ống dẫn mềm nối kín tới tận đuôi 3 xi-lanh chấp hành (4, 5, 6).'},
  cot_xoay_1: {ref: 'KNTT Bài 4 · H4.3–4.4 (1,6,8)', title: 'Cột xoay khung đôi (1) & Tay quay – Con trượt (6, 8)', desc: 'Con trượt cần pít-tông xi-lanh (6) đẩy thanh truyền cứng (8) chiều dài bất biến L₈ = 68 mm làm quay tay quay cột (1) góc 54° không rơ.'},
  canh_tay_2: {ref: 'KNTT Bài 4 · H4.4 (2, 5)', title: 'Khung cánh tay (2), Chốt bản lề & Xi-lanh nâng (5)', desc: 'Khi tăng tỉ số đường kính D₂/D₁, đường kính xi-lanh chấp hành (5) lớn gấp D₂/D₁ lần → lực nâng F₂ tăng (D₂/D₁)² lần, hành trình s₁ dài gấp (D₂/D₁)² lần s₂.'},
  ngam_gap_3: {ref: 'KNTT Bài 4 · H4.2 & H4.4 (3, 4, 7)', title: 'Cơ cấu Thanh răng – Bánh răng (7) & 2 Ngàm gắp (3, 4)', desc: 'Cần pít-tông xi-lanh (4) đẩy thanh răng hai phía (7) ăn khớp quay 2 bánh răng đối xứng làm 2 ngàm (3) khép đồng tâm kẹp chặt lon nhôm.'},
  ban_dap_lo_xo: {ref: 'Cánh Diều Bài 4 · H4.2–4.3 (1,2,3)', title: 'Chân đế 400×400 (1), Lò xo hồi vị (2) & Bàn đạp (3)', desc: 'H4.2b đạp trực tiếp kéo thanh dẫn đi xuống; H4.2a đạp mũi đòn bẩy quanh gối bản lề đẩy thanh truyền sau trụ đi lên. Nhả chân lò xo (2) tự hồi vị.'},
  tru_thanh_dan: {ref: 'Cánh Diều Bài 4 · H4.3 (4, 5, 6)', title: 'Trụ 40×60×850 (5), Đai giữ (4) & Thanh dẫn cứng 800 (6)', desc: 'Thanh dẫn thép 10×10×800 mm (6) giữ nguyên chiều dài vật rắn, trượt thẳng đứng trong lòng 3 đai giữ (4), tách biệt hoàn toàn với hai tay giá đỡ lọ.'},
  can_ep_lo_8: {ref: 'Cánh Diều Bài 4 · H4.1–4.3 (7, 8)', title: 'Giá giữ lọ tay đôi (7) & Cần ép bắt vít 160×20×3 (8)', desc: 'Cần ép (8) bắt bu-lông cứng vào đầu trên thanh dẫn (hoặc làm đòn bẩy đỉnh trụ ở H4.2a), ép thẳng đầu vòi bơm ở cao độ 900 mm không cần chạm tay.'},
  ban_may_vit_me: {ref: 'KNTT H6.2, H6.5b, H7.4–7.5', title: 'Bàn máy X–Y, Ê-tô kẹp phôi, Gốc W (G54) & Vít me Encoder', desc: 'Động cơ Servo quay vít me bi X–Y trên ray trượt tuyến tính, đầu trục gắn Encoder gửi phản hồi vị trí/tốc độ về MCU; phôi kẹp chặt trên Ê-tô tại gốc W. Encoder ở đầu vít me suy ra vị trí bàn từ góc quay; máy chính xác cao gắn thêm thước quang đo thẳng bàn máy.'},
  truc_chinh_dao: {ref: 'KNTT Bài 5–6 · H5.4, H5.7 & H6.8b', title: 'Trục chính Z, Dao phay ngón Ø12 & Rãnh phay trên phôi', desc: 'Đầu trục chính trượt trên sống trượt đứng Z, dao phay quay tốc độ cao bóc lớp kim loại sâu 6 mm tạo rãnh theo biên dạng, có tia tưới nguội (M08).'},
  atc_u_dao: {ref: 'KNTT Bài 6 · H6.6b & H6.7', title: 'Ổ tích 8 dao & Tay gắp đôi thay dao tự động (ATC)', desc: 'Khi thực thi lệnh T01 M06, tay gắp chữ S hai đầu kẹp đồng thời rút dao cũ và lắp dao mới vào côn trục chính chỉ trong vài giây.'},
  bang_dieu_khien: {ref: 'KNTT H6.3–6.4 · CD H6.3–6.5, H7.5', title: 'Bộ điều khiển máy CNC (MCU: Khối DPU + CLU)', desc: 'Đọc chương trình G-code từ USB/RS232/LAN, nội suy tuyến tính G01 – cung tròn G02/G03 và khép vòng phản hồi kín với cảm biến Encoder các trục.'},
  mam_cap_tien: {ref: 'Cánh Diều Bài 6–7 · H6.6, H7.3–7.4', title: 'Ụ trước (2), Mâm cặp 3 chấu (3) & Ụ động chống tâm', desc: 'Động cơ truyền đai quay trục chính mang mâm cặp 3 chấu kẹp phôi tròn xoay (có cảm biến tốc độ đuôi trục); ụ động bên phải định tâm mặt đầu gốc W.'},
  than_bang_nghieng: {ref: 'Cánh Diều Bài 7 · H7.1 & H7.2 (1)', title: 'Thân máy băng nghiêng 35° & Sống trượt dẫn hướng', desc: 'Mặt băng máy nghiêng 35° gắn 2 cặp sống trượt thép tôi cứng và vít me bi trục Z giúp chịu lực cắt lớn và thoát phoi rơi thẳng xuống máng.'},
  dau_revolve_6: {ref: 'Cánh Diều Bài 7–8 · H7.6 & H8.8', title: 'Bàn trượt X–Z (4) & Đầu tích dao xoay Revolve 8 dao (6)', desc: 'Đài dao Revolve lắp đủ dao tiện ngoài #1, tiện tinh #3, cắt rãnh #5 đã đo bù chiều dài; xoay 360° đưa mũi hợp kim bóc phôi Ø48 → Ø36 → Ø24 mm.'},
  cuon_soi_fdm: {ref: 'KNTT H9.6a · CD H10.3 (5, 6, 9, 10)', title: 'Cuộn sợi PLA Ø1,75 (10), Ống dẫn động & Con lăn kéo (5)', desc: 'Cặp con lăn khía răng (5) quay ngược chiều kéo sợi nhựa PLA mềm mại theo chuyển động thực của đầu in trên hệ cổng trục X–Y.'},
  dau_dun_fdm: {ref: 'KNTT H8.9, H8.13, H11.8 · CD Bảng 12.1', title: 'Hệ cổng trục X–Y, Đầu đùn 210°C & Lưới điền đầy Infill', desc: 'Thanh ngang X trượt trên 2 ray Y, đầu đùn trượt trên thanh X , đùn Vành Brim + Viền ngoài Wall + Lõi lưới Infill % + Đỡ Support >45°.'},
  be_nhua_sla: {ref: 'KNTT H9.3a · CD H10.1 (3, 4, 5, 9, 10)', title: 'Bể nhựa lỏng (3,5), Dao gạt phủ lớp (4) & Cần chữ L (10)', desc: 'Xong mỗi lớp, tay đỡ chữ L vòng qua miệng bể hạ bàn đục lỗ (10) xuống Δh (không chạm vách bể), rồi dao gạt (4) lướt ngang phủ lớp nhựa lỏng phẳng mới.'},
  laser_uv_sla: {ref: 'KNTT H9.3a · CD H10.1 (7, 8)', title: 'Ống phóng Laser UV ngang & Gương quét phản xạ Galvo 45°', desc: 'Nguồn Laser UV bắn tia ngang vào gương điện kế Galvo nghiêng 45° xoay vi sai 2 trục để lái chùm tia tím đông cứng chính xác từng nét trên mặt nhựa.'},
  buong_bot_sls: {ref: 'KNTT H9.8b · CD H10.5 (2..8, 12, 13)', title: 'Hai xi-lanh buồng bột vách kín & Trục rải bột quay (6)', desc: 'Pít-tông buồng cấp (3) đẩy bột đi lên, trục rải (6) vừa lăn ngang vừa tự quay tròn cán bột sang buồng in (12) hạ xuống; bột nhựa chưa thiêu kết tự đỡ chi tiết.'},
  laser_thieu_ket: {ref: 'KNTT H9.8b · CD H10.5 (9, 10)', title: 'Nguồn Laser công suất cao & Hệ quang học gương quét SLS', desc: 'Tia Laser qua gương quét Galvo 45° và thấu kính hội tụ (9) thiêu kết hạt bột (thường là polyamide; có loại bột kim loại) thành chi tiết bền chắc.'},
};

const P_1A = {
  prompt: 'DỰ ĐOÁN THỦY LỰC PASCAL (1A · KNTT Bài 4): Khi tăng đường kính xi-lanh nâng D₂ gấp 1,5 lần xi-lanh bơm tay D₁ (D₂/D₁ = 1,5), lực nâng F₂ và hành trình thay đổi thế nào?',
  options: ['Lực nâng giảm 1,5 lần', 'Lực nâng F₂ tăng gấp 1,5² = 2,25 lần nhưng hành trình bơm tay s₁ phải đẩy dài gấp 2,25 lần s₂ (A₁s₁ = A₂s₂)', 'Cả lực và hành trình cùng tăng 2,25 lần'],
  ans: 1, conclusion: 'Chuẩn xác! Đường kính xi-lanh chấp hành tăng 1,5 lần thì tiết diện A₂ tăng 2,25 lần: lợi 2,25 lần về lực thì thiệt 2,25 lần về đường đi!',
  setup: {station: 'cd1_project', projMode: 'hyd_arm', cylRatio: 1.5, prog: 0.45},
};
const P_1B = {
  prompt: 'DỰ ĐOÁN CƠ CẤU SÁT KHUẨN (1B · Cánh Diều Hình 4.2a/b): Cơ cấu dẫn động qua 2 đòn bẩy có chốt bản lề (Hình 4.2a) khác cơ cấu kéo trực tiếp (Hình 4.2b) ở điểm nào?',
  options: ['Đạp mũi bàn đạp xuống → đuôi đòn bẩy dưới đẩy thanh truyền sau trụ đi LÊN → bẩy đòn bẩy đỉnh trụ ép vòi xuống và giúp giảm lực đạp chân', 'Thanh dẫn thép tự co ngắn chiều dài như cao su', 'Không cần lò xo hồi vị (2)'],
  ans: 0, conclusion: 'Chính xác (CD tr.23 Hình 4.2a)! Hai đòn bẩy đảo chiều biến chuyển động đẩy lên phía sau trụ thành lực ép xuống ở đầu vòi và lợi lực theo tỉ số cánh tay đòn!',
  setup: {station: 'cd1_project', projMode: 'sanitizer_pedal', pedalLink: 'lever', pedalPct: 86, auto: false},
};
const P_2A = {
  prompt: 'DỰ ĐOÁN PHAY CNC 3 TRỤC (2A · KNTT Bài 6–7): Vì sao trước khi bấm chạy tự động chương trình G-code phải kẹp chặt phôi trên Ê-tô và cài đặt gốc phôi W (G54)?',
  options: ['Để Bộ điều khiển biết chính xác điểm chuẩn (0,0,0) trên phôi thực tế kết hợp vòng phản hồi Encoder dẫn dao bóc đúng tọa độ bản vẽ CAM', 'Vì máy phay CNC không có trục Z', 'Để bỏ qua bước đo chiều dài dao'],
  ans: 0, conclusion: 'Chuẩn xác (KNTT Hình 6.2 & 7.5)! Gốc phôi W (G54) ánh xạ tọa độ chương trình CAM lên phôi thật, còn vòng phản hồi kín Encoder giữ độ chính xác micromét!',
  setup: {station: 'cd2_cnc', cncMode: 'mill_3axis', prog: 0.56},
};
const P_2B = {
  prompt: 'DỰ ĐOÁN TIỆN CNC REVOLVE (2B · Cánh Diều Bài 5–8): Chương trình G-code gia công trên máy tiện CNC 2 trục sử dụng các trục tọa độ và chế độ lượng chạy dao nào?',
  options: ['Dùng cả 3 trục X, Y, Z như máy phay đứng', 'Chỉ dùng 2 trục X (ăn dao hướng kính xác định đường kính Ø) và Z (dọc tâm trục chính), thường dùng G95 (mm/vòng) với gốc W tại tâm mặt đầu phôi', 'Chỉ có 1 trục quay duy nhất'],
  ans: 1, conclusion: 'Chính xác (CD Hình 5.3 & 6.6)! Máy tiện CNC 2 trục không có trục Y: X quy định đường kính bậc tiện và Z quy định chiều dài dọc trục!',
  setup: {station: 'cd2_cnc', cncMode: 'lathe_revolve', prog: 0.52},
};
const P_3A = {
  prompt: 'DỰ ĐOÁN CẮT LỚP SLICER FDM (3A · KNTT Bài 11 & CD Bài 12): Khi tăng Tỉ lệ điền đầy (Infill Density %) từ 20% lên 80% và giảm chiều dày lớp Δh từ 0,30 xuống 0,10 mm thì sao?',
  options: ['Thời gian in nhanh hơn và tốn ít nhựa hơn', 'Chi tiết đặc chắc, bề mặt mịn hơn nhưng số lớp cắt, khối lượng nhựa PLA và thời gian in đều tăng mạnh', 'Không ảnh hưởng gì tới lưới bên trong vật in'],
  ans: 1, conclusion: 'Chuẩn xác (KNTT Hình 11.8 & CD Bảng 12.1)! Mật độ lưới Infill cao làm lõi đặc hơn và Δh mỏng làm tăng số lớp quét nên thời gian in tăng tỉ lệ nghịch với Δh!',
  setup: {station: 'cd3_print3d', printMode: 'fdm', infillPct: 80, layerHmm: 0.10, prog: 0.58},
};
const P_3B = {
  prompt: 'DỰ ĐOÁN QUANG HOÁ SLA (3B · Cánh Diều Hình 10.1): Ngay sau khi trục vít (9) hạ bàn in (10) xuống thêm 1 lớp Δh trong bể nhựa lỏng, bộ phận nào hoạt động trước khi Laser UV quét?',
  options: ['Dao gạt (4) quét ngang phủ đều một lớp nhựa quang hoá lỏng phẳng lên trên mặt lớp vừa đông cứng', 'Trục chính mâm cặp 3 chấu quay', 'Cuộn sợi PLA nung ở 210°C'],
  ans: 0, conclusion: 'Chính xác (CD tr.50 Hình 10.1)! Dao gạt (4) phủ phẳng mặt thoáng nhựa lỏng rồi gương quét Galvo (8) mới phản xạ tia Laser UV đông cứng lớp kế tiếp!',
  setup: {station: 'cd3_print3d', printMode: 'sla', prog: 0.63},
};
const P_3C = {
  prompt: 'DỰ ĐOÁN THIÊU KẾT BỘT SLS (3C · KNTT H9.8b & CD H10.5): Vì sao công nghệ SLS in bột nhựa (polyamide) tạo được vách nhô phức tạp mà KHÔNG cần cột kết cấu đỡ (support)?',
  options: ['Vì in trong chân không không trọng lực', 'Vì chính khối bột chưa thiêu kết bao kín xung quanh trong buồng xi-lanh chi tiết (7, 12) tự nâng đỡ mọi phần nhô của vật in', 'Vì dùng keo giấy'],
  ans: 1, conclusion: 'Chuẩn xác! Trong buồng xi-lanh SLS kín, lớp bột xung quanh không bị tia Laser chiếu tới đóng vai trò giá đỡ tự nhiên cho các lớp trên. Lưu ý: in kim loại bằng laser nung chảy bột (SLM/DMLS) thường vẫn cần kết cấu đỡ để giữ chi tiết khỏi cong và dẫn nhiệt!',
  setup: {station: 'cd3_print3d', printMode: 'sls', prog: 0.70},
};

export const PREDICTIONS = {
  cd1_project: P_1A, hyd_arm: P_1A, sanitizer_pedal: P_1B,
  cd2_cnc: P_2A, mill_3axis: P_2A, lathe_revolve: P_2B,
  cd3_print3d: P_3C, fdm: P_3A, sla: P_3B, sls: P_3C,
};

export const CD_QUIZ = [
  {q: 'Trong dự án Tay gắp thủy lực (KNTT Hình 4.2–4.4), cơ cấu nào biến chuyển động tịnh tiến của cần pít-tông xi-lanh (4) thành chuyển động khép đối xứng của 2 ngàm gắp (3)?', opts: ['Bộ truyền đai dẹt', 'Thanh răng hai phía (7) ăn khớp với cặp bánh răng gắn trên chốt quay 2 ngàm gắp', 'Trục khuỷu động cơ đốt trong'], ans: 1, exp: 'Theo KNTT tr.19 Hình 4.2: cần pít-tông đẩy thanh răng hai phía ăn khớp quay 2 bánh răng ngược chiều nhau giúp 2 ngàm kẹp đồng tâm.'},
  {q: 'Trong Dụng cụ lấy dung dịch sát khuẩn đạp chân (Cánh Diều Hình 4.2–4.3), thanh dẫn (6) bằng thép 10×10×800 mm hoạt động theo nguyên tắc cơ học nào?', opts: ['Co ngắn chiều dài như dây cao su', 'Giữ nguyên chiều dài vật rắn 800 mm, trượt tịnh tiến thẳng đứng trong các đai giữ (4) và tự hồi vị nhờ lò xo nén (2)', 'Quay tròn quanh trục ngang'], ans: 1, exp: 'Thanh dẫn thép (6) là khâu rắn trượt dọc trong đai giữ (4) truyền chuyển động từ bàn đạp lên cần ép (8) bắt vít ở đầu trên.'},
  {q: 'Chuỗi chuyển giao dữ liệu chuẩn từ thiết kế đến gia công tự động trong Chuyên đề 2 là gì?', opts: ['CAD (Thiết kế mô hình số 2D/3D) → CAM (Tính đường chạy dao, mô phỏng & xuất G-code) → CNC (Điều khiển máy gia công sản phẩm)', 'CNC → CAM → CAD', 'CAM → Đúc cát → CAD'], ans: 0, exp: 'Theo cả KNTT Bài 5 & Cánh Diều Bài 5: CAD cung cấp hình học cho CAM xuất chương trình NC (G-code) nạp vào máy CNC.'},
  {q: 'Theo sơ đồ cấu trúc chung của máy CNC (KNTT Hình 6.2 & Cánh Diều Hình 6.3), vòng phản hồi kín thực hiện chức năng gì?', opts: ['Chỉ bật đèn chiếu sáng', 'Các cảm biến/Encoder đo vị trí và tốc độ thực tế của bàn máy/dụng cụ cắt gửi liên tục về MCU để so sánh và sửa sai lệch tức thời', 'Thay thế hoàn toàn dao cắt'], ans: 1, exp: 'MCU so sánh tín hiệu tham chiếu với tín hiệu phản hồi vị trí & vận tốc để điều chỉnh động cơ Servo vít me bi chính xác tới micromét.'},
  {q: 'Điểm khác biệt cốt lõi của chương trình G-code Tiện CNC 2 trục (Cánh Diều Hình 5.3) so với Phay CNC 3 trục là gì?', opts: ['Máy tiện CNC 2 trục chỉ lập trình theo 2 trục X (đường kính hướng kính) và Z (chiều dài dọc tâm trục chính), không có trục Y', 'Máy tiện không có trục Z', 'Máy tiện không quay phôi'], ans: 0, exp: 'Trên máy tiện CNC 2 trục, phôi quay tròn trên mâm cặp 3 chấu còn bàn dao Revolve di chuyển theo 2 phương X (hướng kính) và Z (dọc trục).'},
  {q: 'Trên máy in 3D công nghệ FDM (KNTT Hình 8.9 & Cánh Diều Hình 10.3), hệ truyền động cổng trục X–Y dẫn đầu đùn di chuyển như thế nào?', opts: ['Đầu đùn bay tự do rời khỏi thanh ray', 'Thanh dẫn hướng ngang trục X trượt dọc trên 2 ray trục Y hai bên, đồng thời mang đầu đùn trượt dọc trên thanh X', 'Đầu đùn đứng yên hoàn toàn'], ans: 1, exp: 'Kết cấu thanh X trượt trên cặp ray Y kết hợp bàn in hạ theo trục vít me Z tạo đủ 3 chuyển động vuông góc X–Y–Z chính xác.'},
  {q: 'Theo KNTT Hình 9.2 & Cánh Diều Bài 10, trạng thái vật liệu ban đầu và cơ cấu phủ lớp của SLA và SLS khác nhau thế nào?', opts: ['SLA dùng dao gạt phủ nhựa quang hoá LỎNG và tia Laser UV; SLS dùng trục rải cán vật liệu dạng BỘT giữa 2 xi-lanh và Laser công suất cao thiêu kết', 'Cả hai đều dùng sợi nhựa PLA rắn cuộn tròn', 'SLA không dùng tia sáng'], ans: 0, exp: 'SLA đông cứng nhựa lỏng nhạy sáng UV từng lớp có dao gạt (4); SLS cán bột từ xi-lanh cấp sang xi-lanh chi tiết bằng trục rải (6) rồi thiêu kết Laser.'},
  {q: 'Trong phần mềm cắt lớp Slicer như Ultimaker Cura (KNTT Bài 11 Hình 11.8 & Cánh Diều Bài 12 Bảng 12.1), thông số Infill Density (ví dụ 20% Grid/Zig-Zag) quy định điều gì?', opts: ['Nhiệt độ phòng học', 'Mức độ điền đầy cấu trúc lưới bên trong lòng vật thể in (nằm trong lớp vỏ đường viền Wall), quyết định độ rỗng/đặc, khối lượng và thời gian in', 'Đường kính mâm cặp máy tiện'], ans: 1, exp: 'Infill tạo lõi lưới rỗng thông minh bên trong đường viền Wall giúp tiết kiệm nhựa và giảm thời gian in mà vẫn đảm bảo độ cứng vững.'},
];
