// Cơ sở dữ liệu Kỹ thuật Phòng Lab số 9: Chuyên đề học tập Công nghệ 11 (Đối chiếu 100% KNTT & Cánh Diều).
export const STATIONS = {
  cd1_project: {id: 'cd1_project', badge: 'CĐ1', short: 'Dự án Cơ khí', title: 'Chuyên đề 1: Tay gắp thủy lực Pascal & Dụng cụ sát khuẩn đạp chân'},
  cd2_cnc: {id: 'cd2_cnc', badge: 'CĐ2', short: 'CAD/CAM – CNC', title: 'Chuyên đề 2: Trung tâm Phay CNC 3 trục ATC & Máy Tiện CNC Revolve'},
  cd3_print3d: {id: 'cd3_print3d', badge: 'CĐ3', short: 'Công nghệ In 3D', title: 'Chuyên đề 3: Công nghệ In 3D bồi đắp từng lớp FDM – SLA – SLS'},
};

export const STATION_PHASES = {
  cd1_project: [
    ['Hạ & Mở ngàm', {projMode: 'hyd_arm', prog: 0.14}],
    ['Khép gắp & Nâng', {projMode: 'hyd_arm', prog: 0.44}],
    ['Quay cột 56° & Thả', {projMode: 'hyd_arm', prog: 0.82}],
    ['Bàn đạp Sát khuẩn', {projMode: 'sanitizer_pedal', pedalPct: 88}],
  ],
  cd2_cnc: [
    ['N10–20 Định vị G00', {cncMode: 'mill_3axis', prog: 0.08}],
    ['N30–50 Phay biên dạng', {cncMode: 'mill_3axis', prog: 0.48}],
    ['N60–70 Phay cung G02', {cncMode: 'mill_3axis', prog: 0.78}],
    ['Tiện CNC Revolve', {cncMode: 'lathe_revolve', prog: 0.52}],
  ],
  cd3_print3d: [
    ['3A · Đùn sợi FDM', {printMode: 'fdm', prog: 0.62}],
    ['3B · Quang hoá SLA', {printMode: 'sla', prog: 0.65}],
    ['3C · Thiêu kết bột SLS', {printMode: 'sls', prog: 0.68}],
    ['Hoàn tất 100% lớp', {prog: 0.96}],
  ],
};

// 8 dòng chương trình G-code chuẩn CAM -> CNC (xMm, yMm, zMm trong miền phôi [-45..45, -35..35, 0..-12]).
export const GCODE_MILL = [
  {n: 'N10', cmd: 'G21 G90 G54', desc: 'Hệ mét (mm), tọa độ tuyệt đối, gốc phôi G54', x: -42, y: -30, z: 18, rapid: true, tool: 1},
  {n: 'N20', cmd: 'T01 M06 S2400 M03', desc: 'Thay dao phay ngón Ø12 (ATC), quay trục chính', x: -34, y: -24, z: 10, rapid: true, tool: 1},
  {n: 'N30', cmd: 'G00 X-30 Y-20 Z2 M08', desc: 'Chạy nhanh tới góc phôi, bật vòi tưới nguội', x: -30, y: -20, z: 2, rapid: true, tool: 1},
  {n: 'N40', cmd: 'G01 Z-6 F180', desc: 'Ăn dao thẳng xuống chiều sâu cắt t = 6 mm', x: -30, y: -20, z: -6, rapid: false, tool: 1},
  {n: 'N50', cmd: 'G01 X30 Y-20 F360', desc: 'Phay rãnh thẳng dọc trục X (lượng chạy dao F)', x: 30, y: -20, z: -6, rapid: false, tool: 1},
  {n: 'N60', cmd: 'G01 X30 Y20 F360', desc: 'Phay biên dạng ngang dọc trục Y', x: 30, y: 20, z: -6, rapid: false, tool: 1},
  {n: 'N70', cmd: 'G02 X-30 Y20 R34 F320', desc: 'Nội suy cung tròn thuận chiều kim đồng hồ G02', x: -30, y: 20, z: -6, rapid: false, arc: true, tool: 1},
  {n: 'N80', cmd: 'G00 Z22 M09 M30', desc: 'Rút dao an toàn, tắt dung dịch nguội, kết thúc', x: -30, y: -20, z: 22, rapid: true, tool: 2},
];

export const PART_INFO = {
  bom_chu_dong: {ref: 'KNTT Bài 4 · H4.1', title: ' Cụm 3 Xi-lanh chủ động (Tạo áp suất Pascal)', desc: 'Khi ấn pít-tông diện tích A₁ đi đoạn s₁, áp suất p = F₁/A₁ truyền nguyên vẹn qua ống chất lỏng tới xi-lanh chấp hành.'},
  cot_xoay_1: {ref: 'KNTT Bài 4 · H4.3–4.4 (1,6,8)', title: 'Cột xoay (1) & Xi-lanh tay quay–con trượt (6, 8)', desc: 'Pít-tông xi-lanh thủy lực (6) đẩy thanh truyền (8) làm quay cột (1) để chuyển vật gắp sang vị trí đích trong bán kính 20 cm.'},
  canh_tay_2: {ref: 'KNTT Bài 4 · H4.4 (2, 5)', title: 'Cánh tay chính (2) & Xi-lanh nâng hạ (5)', desc: 'Chất lỏng bơm vào xi-lanh (5) đẩy cơ cấu chấp hành (7) nâng/hạ cánh tay (2); nếu D₂ > D₁ thì lực nâng F₂ được khuếch đại gấp (D₂/D₁)² lần.'},
  ngam_gap_3: {ref: 'KNTT Bài 4 · H4.2 & H4.4 (3, 4)', title: 'Ngàm gắp đối xứng (3) & Xi-lanh kẹp (4)', desc: 'Pít-tông xi-lanh (4) đẩy thanh răng/khâu nối làm 2 ngàm (3) xoay ngược chiều nhau kẹp chặt lon nhôm không trượt.'},
  ban_dap_lo_xo: {ref: 'Cánh Diều Bài 4 · H4.3 (1, 2, 3)', title: 'Chân đế 400×400 (1), Lò xo hồi vị (2) & Bàn đạp (3)', desc: 'Người dùng nhấn chân lên bàn đạp (3) không cần chạm tay vào vòi lọ; khi nhả chân, lò xo nén (2) tự đẩy toàn bộ cơ cấu trở về vị trí ban đầu.'},
  tru_thanh_dan: {ref: 'Cánh Diều Bài 4 · H4.3 (4, 5, 6)', title: 'Trụ đỡ 850 mm (5), Đai giữ (4) & Thanh dẫn (6)', desc: 'Thanh dẫn thép 10×10×800 mm (6) trượt thẳng đứng trong các đai giữ (4) dọc trụ (5), truyền chuyển động từ bàn đạp lên cần ép.'},
  can_ep_lo_8: {ref: 'Cánh Diều Bài 4 · H4.1 & H4.3 (7, 8)', title: 'Giá giữ lọ sát khuẩn (7) & Cần ép 160×20×3 (8)', desc: 'Cần ép (8) bắt vít chặt đầu trên thanh dẫn (6), đè thẳng xuống vòi bơm lọ sát khuẩn ở độ cao ~900 mm, chống lây nhiễm chéo nơi công cộng.'},
  ban_may_vit_me: {ref: 'KNTT Bài 6 · H6.2 & H6.5b', title: 'Bàn máy X–Y & Vít me đai ốc bi phản hồi kín', desc: 'Hệ dẫn động Servo quay vít me bi dịch chuyển bàn máy độ chính xác tới phần nghìn mm và gửi xung cảm biến phản hồi về Bộ điều khiển.'},
  truc_chinh_dao: {ref: 'KNTT Bài 5–6 · H5.7 & H6.8b', title: 'Đầu trục chính Z, Dao phay & Vòi tưới làm mát', desc: 'Trục chính quay tốc độ cao thực hiện chương trình CAM–CNC tạo bề mặt 3D phức tạp; vòi tưới dung dịch làm mát giảm nhiệt và mòn dao.'},
  atc_u_dao: {ref: 'KNTT Bài 6 · H6.6b & H6.7', title: 'Ụ chứa dao & Cơ cấu thay dao tự động (ATC)', desc: 'Ổ đĩa tích 8–24 dao phay/khoan/taro; khi gặp lệnh M06, tay gắp đôi tự động hoán đổi dao trên trục chính trong vài giây.'},
  bang_dieu_khien: {ref: 'KNTT H6.3–6.4 · CD H6.7', title: 'Bảng điều khiển CNC & Cổng đầu vào (USB/Ethernet)', desc: 'Bộ não máy tính thu nhỏ đọc tệp mã G-code từ USB/mạng LAN, giải mã nội suy đường chạy dao và hiển thị tọa độ X–Y–Z thời gian thực.'},
  mam_cap_tien: {ref: 'Cánh Diều Bài 7 · H7.1 & H7.3 (2, 3)', title: 'Ụ trước (2) & Mâm cặp 3 chấu thủy lực (3)', desc: 'Kẹp chặt phôi tròn xoay bằng áp lực thủy lực/khí nén và quay tốc độ vô cấp tạo chuyển động cắt chính Vc trên máy tiện CNC.'},
  dau_revolve_6: {ref: 'Cánh Diều Bài 7 · H7.1 & H7.6 (4, 6)', title: 'Bàn dao X–Z (4) & Đầu tích dao xoay Revolve (6)', desc: 'Đầu Revolve gá tới 8–12 dao tiện/khoan đánh số thứ tự, xoay 360° hai chiều trên sống trượt nghiêng để đổi dao cực nhanh.'},
  cuon_soi_fdm: {ref: 'KNTT H9.6a · CD H10.3 (5, 6, 10)', title: 'Cuộn nhựa nhiệt dẻo (10) & Con lăn kéo sợi (5, 6)', desc: 'Động cơ bước quay cặp con lăn (5) kéo sợi nhựa PLA/ABS Ø1,75 mm từ cuộn (10) qua ống dẫn (9) nạp liên tục vào đầu gia nhiệt.'},
  dau_dun_fdm: {ref: 'KNTT H8.13 · CD H10.3 (3, 7, 11)', title: 'Đầu gia nhiệt – Đầu đùn (3, 7) & Bàn in Z (8, 11)', desc: 'Gia nhiệt 200–220°C nung chảy sợi nhựa và đùn từng lớp mỏng chồng lên nhau theo tệp .gcode; phần nhô >45° có kết cấu đỡ (H8.13).'},
  be_nhua_sla: {ref: 'KNTT H9.3a · CD H10.1 (3, 4, 5, 10)', title: 'Thùng nhựa quang hoá lỏng (3, 5), Dao gạt (4) & Giá đỡ (10)', desc: 'Nhựa lỏng nhạy sáng đông cứng tức thì nơi tia laser chiếu tới; xong mỗi lớp, vít me (9) hạ giá đỡ (10) xuống 1 chiều dày lớp và dao gạt phủ nhựa mới.'},
  laser_uv_sla: {ref: 'KNTT H9.3a · CD H10.1 (7, 8)', title: 'Nguồn phát Laser UV & Bộ gương quét (7, 8)', desc: 'Quét chùm tia laser bước sóng UV chính xác từng điểm trên mặt thoáng nhựa lỏng, cho độ phân giải và độ bóng bề mặt cao nhất (hàm chỉnh nha H9.5).'},
  buong_bot_sls: {ref: 'KNTT H9.8b · CD H10.5 (2..6, 12, 13)', title: 'Hai buồng bột & Thanh cán / Trục rải bột (6)', desc: 'Vít me buồng cấp (2) đẩy bột đi lên, trục rải (6) lăn ngang phủ lớp bột phẳng sang buồng in, vít me chi tiết (13) hạ xuống từng lớp — lớp bột thừa tự đỡ chi tiết!'},
  laser_thieu_ket: {ref: 'KNTT H9.8b · CD H10.5 (7, 9, 10)', title: 'Hệ thống Laser công suất cao thiêu kết bột (9, 10)', desc: 'Chiếu tia laser nhiệt độ cao làm nóng chảy và dính kết trực tiếp bột kim loại/gốm/polyamide thành chi tiết cơ khí bền chắc (chụp răng kim loại H9.9).'},
};

export const PREDICTIONS = {
  cd1_project: {
    prompt: 'DỰ ĐOÁN THỦY LỰC PASCAL (Bài 4): Nếu xi-lanh nâng cánh tay có đường kính D₂ gấp 1,5 lần xi-lanh bơm tay D₁ (D₂/D₁ = 1,5), lực nâng và hành trình thay đổi thế nào?',
    options: ['Lực nâng giảm đi 1,5 lần', 'Lực nâng F₂ tăng gấp 1,5² = 2,25 lần nhưng hành trình pít-tông s₂ ngắn đi 2,25 lần (bảo toàn thể tích A₁s₁ = A₂s₂)', 'Cả lực nâng và hành trình đều tăng 2,25 lần'],
    ans: 1, conclusion: 'Chuẩn xác! Theo định luật Pascal F₂/F₁ = A₂/A₁ = (D₂/D₁)² = 2,25: lợi 2,25 lần về lực thì thiệt 2,25 lần về đường đi!',
    setup: {station: 'cd1_project', projMode: 'hyd_arm', cylRatio: 1.5, prog: 0.45},
  },
  cd2_cnc: {
    prompt: 'DỰ ĐOÁN QUY TRÌNH CNC (Bài 6–8): Vì sao máy CNC đạt độ chính xác lặp lại vượt trội so với máy công cụ vạn năng điều khiển tay?',
    options: ['Vì máy CNC có vòng lặp Hệ thống phản hồi đo vị trí/tốc độ thực của bàn máy gửi liên tục về Bộ điều khiển để hiệu chỉnh vít me Servo', 'Vì máy CNC không dùng dao cắt kim loại', 'Vì máy CNC không cần cài đặt gốc phôi và đo bù dao'],
    ans: 0, conclusion: 'Chính xác (Hình 6.2 KNTT)! Vòng phản hồi kín (Encoder → Bộ điều khiển → Servo vít me bi) giữ sai số vị trí ở mức micromét!',
    setup: {station: 'cd2_cnc', cncMode: 'mill_3axis', prog: 0.55},
  },
  cd3_print3d: {
    prompt: 'DỰ ĐOÁN CÔNG NGHỆ IN 3D (Bài 9–10): Công nghệ in 3D nào chế tạo được chi tiết từ BỘT KIM LOẠI phức tạp mà KHÔNG cần in thêm cột kết cấu đỡ (support)?',
    options: ['Đùn sợi nhựa nóng chảy FDM', 'Quang hoá nhựa lỏng SLA', 'Thiêu kết bột bằng tia laser SLS — vì lớp bột chưa thiêu kết xung quanh tự nâng đỡ phần nhô của chi tiết'],
    ans: 2, conclusion: 'Chuẩn xác (KNTT H9.8b & Cánh Diều H10.5)! Trong buồng bột SLS, chính khối bột xung quanh làm giá đỡ tự nhiên cho các hốc và vách treo!',
    setup: {station: 'cd3_print3d', printMode: 'sls', prog: 0.72},
  },
};

export const CD_QUIZ = [
  {q: 'Trong dự án Tay gắp thủy lực (KNTT Hình 4.4), để xoay toàn bộ cột (1) đưa vật gắp sang vị trí khác, xi-lanh thủy lực (6) kết hợp với cơ cấu nào?', opts: ['Bộ truyền đai thang', 'Thanh truyền (8) theo nguyên lí tay quay – con trượt (Hình 4.3)', 'Cơ cấu cam phẳng'], ans: 1, exp: 'Theo KNTT tr.20 Hình 4.3–4.4: pít-tông xi-lanh (6) tịnh tiến kéo/đẩy thanh truyền (8) làm quay cột (1).'},
  {q: 'Trong bản vẽ Dụng cụ lấy dung dịch sát khuẩn đạp chân (Cánh Diều Hình 4.3 tr.24), chi tiết số (2) lắp dưới bàn đạp có nhiệm vụ gì?', opts: ['Giữ lọ dung dịch', 'Lò xo hồi vị tự đẩy bàn đạp (3), thanh dẫn (6) và cần ép (8) trở về vị trí ban đầu khi nhả chân', 'Tăng ma sát dưới đế'], ans: 1, exp: 'Lò xo hồi vị (2) đặt giữa chân đế (1) và bàn đạp (3) giúp cần ép (8) tự nhả khỏi đầu vòi sau mỗi lần đạp.'},
  {q: 'Chuỗi chuyển giao dữ liệu đúng từ thiết kế đến gia công tự động trong Chuyên đề 2 là gì?', opts: ['CAD (Thiết kế bản vẽ/mô hình số) → CAM (Lập đường chạy dao & xuất mã lệnh) → CNC (Điều khiển máy gia công chi tiết)', 'CNC → CAM → CAD', 'CAM → CAD → Đúc cát'], ans: 0, exp: 'CAD tạo mô hình hình học, CAM xuất đường chạy dao/mã G-code, và máy CNC thực thi cắt gọt thành sản phẩm thật.'},
  {q: 'Theo sơ đồ cấu trúc chung của máy CNC (KNTT Hình 6.2 tr.27), bộ phận nào đo vị trí và tốc độ thực tế trên Máy công cụ gửi ngược về Bộ điều khiển máy?', opts: ['Cổng đầu vào USB', 'Hệ thống phản hồi (cảm biến/encoder vòng kín)', 'Vòi tưới dung dịch làm mát'], ans: 1, exp: 'Hệ thống phản hồi đo đạc thông tin quá trình gia công và gửi về Bộ điều khiển để bù trừ sai lệch tức thời.'},
  {q: 'Trên máy tiện CNC (Cánh Diều Hình 7.6 tr.37), cơ cấu tích dao kiểu Revolve có đặc điểm gì?', opts: ['Chỉ lắp được 1 dao cố định', 'Gá lắp tới 8–12 dao đánh số thứ tự và xoay tròn 360° hai chiều để thay dao nhanh nhất', 'Chỉ dùng để kẹp phôi'], ans: 1, exp: 'Đầu tích dao Revolve lắp nhiều loại dao tiện, khoan, móc lỗ và xoay hai chiều đưa đúng số dao vào vị trí cắt.'},
  {q: 'Bản chất khác biệt cốt lõi của Công nghệ In 3D so với Gia công cắt gọt CNC truyền thống là gì?', opts: ['Bóc tách phoi từ khối phôi đặc', 'Gia công bồi đắp (Additive Manufacturing): xếp chồng và liên kết vật liệu từng lớp mỏng từ tệp thiết kế 3D (.stl → .gcode)', 'Bắt buộc phải làm khuôn đúc kim loại trước'], ans: 1, exp: 'In 3D tạo vật thể bằng cách bồi đắp liên kết từng lớp tiết diện 2D chồng lên nhau, tiết kiệm vật liệu và tạo được hốc rỗng phức tạp.'},
  {q: 'Theo sơ đồ phân loại KNTT Hình 9.2 & Cánh Diều Bài 10, trạng thái vật liệu ban đầu của 3 công nghệ SLA – FDM – SLS lần lượt là gì?', opts: ['Lỏng (nhựa quang hoá) – Rắn dạng sợi (nhựa nhiệt dẻo) – Bột (kim loại/gốm/nhựa)', 'Bột – Lỏng – Khí', 'Đều dùng dây thép đặc'], ans: 0, exp: 'SLA quang hoá nhựa lỏng bằng tia laser UV; FDM nung chảy đùn sợi nhựa rắn; SLS dùng laser thiêu kết vật liệu dạng bột.'},
  {q: 'Khi in chi tiết có phần nhô nghiêng lớn hơn 45° trên máy in 3D công nghệ FDM (KNTT Hình 8.13 tr.41), phần mềm cắt lớp phải tạo thêm gì?', opts: ['Mâm cặp 3 chấu', 'Kết cấu đỡ (Support) dạng rỗng để đỡ lớp nhựa nóng chảy không bị sập và bẻ bỏ sau khi in xong', 'Bể nhựa lỏng UV'], ans: 1, exp: 'Với góc treo > 45° trên FDM (và SLA), cần kết cấu đỡ (Hình 8.13) để nâng đỡ các lớp đùn lơ lửng.'},
];
