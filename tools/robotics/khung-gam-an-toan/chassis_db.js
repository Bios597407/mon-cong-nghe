// Cơ sở dữ liệu Chặng 6: Đối chiếu chuẩn 5 PDF SGK (KNTT B23–25, Cánh Diều B25–27, Sách cũ B30).
export const STATIONS = {
  wheel_tire: {name: 'Bánh xe & Lốp', title: 'Bánh xe, Vành & Giải phẫu Lốp không săm 7 lớp', role: 'KNTT B23 H23.2–23.4, H23.8 · CD B27 tr.126'},
  suspension: {name: 'Hệ thống treo', title: 'Hệ thống treo Độc lập / Phụ thuộc & Giảm chấn ống kép', role: 'KNTT B23 H23.5–23.7 · CD B25 H25.2 tr.117–118'},
  steering: {name: 'Hệ thống lái', title: 'Trợ lực lái thủy lực & Hình thang lái Ackermann', role: 'KNTT B24 H24.2–24.5 · CD B25 H25.3 tr.118–119'},
  hyd_brake: {name: 'Phanh thủy lực', title: 'Xi lanh chính kép Khoang A/B, Phanh Đĩa & Tang trống', role: 'KNTT B25 H25.2–25.3 · CD B25 H25.1 tr.115–116'},
  air_abs: {name: 'Khí nén & ABS', title: 'Phanh Khí nén Cam ép S-Cam 12 chi tiết & ABS', role: 'KNTT B25 H25.4, tr.132 · CD B25 tr.116'},
  elec_safety: {name: 'Điện & An toàn', title: 'Trang bị điện, Khởi động Bendix, Tablo & An toàn 50 m', role: 'CD B26–27 H26.1–26.5, Bảng 27.1 · KNTT B25 · SC H30.1'},
};

export const STATION_PHASES = {
  wheel_tire: [
    ['Cắt bổ Lốp 7 lớp', {wheelMode: 'cutaway_7', rimType: 'car_alloy', tireBar: 2.3, treadMm: 7.2}],
    ['Vành thép Xe tải', {wheelMode: 'cutaway_7', rimType: 'truck_steel', tireBar: 2.3, treadMm: 7.2}],
    ['Non hơi 25% (1,72 bar)', {wheelMode: 'cutaway_7', rimType: 'car_alloy', tireBar: 1.72, treadMm: 7.2}],
    ['Mòn chạm TWI (1,6 mm)', {wheelMode: 'cutaway_7', rimType: 'car_alloy', tireBar: 2.3, treadMm: 1.6}],
    ['Đảo lốp chữ X (H23.8)', {wheelMode: 'x_rotate'}],
  ],
  suspension: [
    ['Treo Độc lập + Thanh Ổn định', {suspMode: 'indep', bumpMm: 38, wornDamper: false}],
    ['Treo Phụ thuộc Nhíp lá', {suspMode: 'dep_leaf', bumpMm: 38, wornDamper: false}],
    ['Treo Khí nén Xe khách', {suspMode: 'dep_air', bumpMm: 35, wornDamper: false}],
    ['Cắt bổ Giảm chấn Ống kép', {suspMode: 'damper_cut', bumpMm: 40, wornDamper: false}],
    ['Giảm chấn Hỏng / Xì dầu', {suspMode: 'damper_cut', bumpMm: 45, wornDamper: true}],
  ],
  steering: [
    ['Trợ lực Thủy lực Rẽ Trái', {steerMode: 'rack_hps', steerDeg: -26, hpsOff: false}],
    ['Đi thẳng (Van cân bằng)', {steerMode: 'rack_hps', steerDeg: 0, hpsOff: false}],
    ['Trợ lực Thủy lực Rẽ Phải', {steerMode: 'rack_hps', steerDeg: 26, hpsOff: false}],
    ['Đòn quay đứng & Hình thang 11 CT', {steerMode: 'pitman_11', steerDeg: -28, hpsOff: false}],
  ],
  hyd_brake: [
    ['Phanh Đĩa · Nhả phanh', {hydMode: 'disc_cut', brakePct: 0, leakCircuitA: false}],
    ['Phanh gấp (Khoang A+B)', {hydMode: 'disc_cut', brakePct: 88, leakCircuitA: false}],
    ['Rò rỉ Khoang A (Còn B)', {hydMode: 'disc_cut', brakePct: 90, leakCircuitA: true}],
    ['Phanh Tang trống & Phanh đỗ', {hydMode: 'drum_park', brakePct: 75, parkOn: true}],
  ],
  air_abs: [
    ['Khí nén S-Cam · Nhả phanh', {airMode: 'pneumatic_12', brakePct: 0}],
    ['Khí nén S-Cam · Đạp phanh', {airMode: 'pneumatic_12', brakePct: 85}],
    ['Đường ướt · Tắt ABS (Trượt lết)', {airMode: 'abs_wet', absOn: false, brakePct: 92, wetRoad: true}],
    ['Đường ướt · Bật ABS (Lái tránh)', {airMode: 'abs_wet', absOn: true, brakePct: 92, wetRoad: true}],
  ],
  elec_safety: [
    ['6A · Chu trình Đề nổ tự trả', {elecMode: 'bendix_supply', ignState: 'AUTO_CRANK', battNominalV: 12.6, engRpm: 1800}],
    ['6A · Giữ START soi Bendix (H30.1)', {elecMode: 'bendix_supply', ignState: 'START', battNominalV: 12.6}],
    ['6B · Đèn Cốt/Pha & Tablo 9 đèn', {elecMode: 'ext_lights', lightBeam: 'low', nightPct: 82, hazardOn: true, tabloPick: 1}],
    ['6C · Cận cảnh Đai 3 điểm & Túi khí', {elecMode: 'cockpit_srs', seatbeltOn: true, crashTest: true, impactKmh: 50, crashMs: 56}],
    ['6D · Đối đầu 50 m (H25.1)', {elecMode: 'safety_50m', roadScene: 'headon_50m', speedKmh: 55, wetRoad: false}],
    ['6D · Đổ đèo Số thấp (H25.7)', {elecMode: 'safety_50m', roadScene: 'downhill_gear', lowGearOn: true, slopeDeg: 10}],
  ],
};

export const PART_INFO = {
  tire_tread_1: {code: 'KNTT H23.4 (1) · B27', title: '(1) Lớp hoa lốp & Rãnh thoát nước', desc: 'Tạo độ bám và lực kéo với mặt đường; xẻ rãnh thoát nước chống trượt nước. Phải thay lốp khi chiều sâu gai mòn chạm vạch chỉ thị TWI (1,6 mm).'},
  tire_plies_3: {code: 'KNTT H23.4 (2–4)', title: '(2) Đai lót thép, (3) Lớp sợi mành & (4) Lớp lót trong', desc: 'Sợi mành (3) là khung chịu lực chính của lốp; lớp lót bảo vệ (2) chống đâm thủng từ hoa lốp; lớp lót trong (4) làm bằng cao su kín khí thay cho săm rời.'},
  tire_bead_6: {code: 'KNTT H23.4 (5–7)', title: '(5) Thành bên, (6) Tanh lốp & (7) Đệm tanh', desc: 'Tanh lốp (6) là bó dây thép cường độ cao ép khít vào gờ vành bánh xe giúp định vị và giữ kín hơi áp suất cao; đệm tanh (7) chuyển tiếp độ cứng.'},
  rim_disc_1: {code: 'KNTT H23.2–23.3 (1, 3)', title: 'Vành bánh xe (Hợp kim con vs Thép tải) & Van khí (3)', desc: 'Ô tô con dùng vành liền đĩa đúc hợp kim nhôm tản nhiệt tốt (H23.3a); ô tô tải dùng vành thép ghép hàn với đĩa thép chịu tải nặng (H23.3b).'},
  coil_spring_1: {code: 'KNTT H23.6–7 · CD H25.2 (2)', title: 'Bộ phận Đàn hồi (Lò xo trụ xoắn)', desc: 'Hấp thụ xung lực va đập từ mặt đường không bằng phẳng, biến dao động xóc gắt thành dao động đàn hồi êm dịu bảo vệ khung xe và hàng hóa.'},
  twin_damper_2: {code: 'KNTT H23.7b · CD tr.118', title: 'Bộ phận Giảm chấn thủy lực ống kép', desc: 'Pít-tông dịch chuyển ép dầu đi qua các van tiết lưu lỗ nhỏ (trên pít-tông & van đáy), biến cơ năng dao động thành nhiệt năng tỏa ra vỏ để dập tắt nhanh rung lắc.'},
  sway_bar_4: {code: 'KNTT H23.6 (3) · CD H25.2b (4)', title: 'Đòn dẫn hướng chữ A & Thanh ổn định ngang (4)', desc: 'Truyền lực dọc, lực ngang giữa cầu xe và khung vỏ. Thanh ổn định xoắn (4) liên kết bánh trái và bánh phải giúp giảm nghiêng thân xe khi vào cua.'},
  leaf_pack_2: {code: 'KNTT H23.5b, H23.7a · CD H25.2a', title: 'Dầm cầu cứng, Nhíp lá nhiều tầng & Bóng khí nén', desc: 'Trên xe tải/khách dùng treo phụ thuộc: khi 1 bánh leo gờ, cầu cứng làm cả 2 bánh nghiêng theo. Nhíp lá chịu tải cao; bóng khí nén cho độ êm vượt trội.'},
  rack_pinion_67: {code: 'KNTT H24.3, H24.5 (6–7)', title: 'Cơ cấu lái Bánh răng (6) – Thanh răng (7)', desc: 'Phổ biến trên ô tô con: tạo tỉ số truyền chính, biến chuyển động quay từ vành lái qua trục các-đăng hấp thụ xung lực (H24.4a) thành tịnh tiến ngang của thanh răng.'},
  hps_valve_piston_35: {code: 'KNTT H24.5 (1–5)', title: 'Bơm dầu (1), Van phân phối (3) & Pít-tông trợ lực (5)', desc: 'Khi quay vành lái, van phân phối mở đường dầu cao áp (Đỏ) vào khoang tương ứng đẩy pít-tông (5) gắn trên thanh răng giúp đánh lái nhẹ nhàng.'},
  ackermann_trap_89: {code: 'CD H25.3 (4–11) · Động học', title: 'Đòn quay đứng & Hình thang lái Ackermann', desc: 'Hai đòn bên (8), đòn ngang (9) và dầm cầu (10) lập thành hình thang 4 khâu ép bánh trong cua rẽ góc lớn hơn bánh ngoài (cot δ_ngoài − cot δ_trong = B/L), cắt tại tâm O.'},
  tandem_mc_234: {code: 'KNTT H25.3 (1–4) · CD H25.1', title: 'Xi lanh phanh chính kép (Khoang A & Khoang B)', desc: 'Gồm pít-tông sơ cấp (3) và pít-tông thứ cấp nổi (4) dẫn 2 dòng dầu độc lập cùng lỗ bù áp bình dầu. Nếu 1 dòng rò rỉ, dòng kia vẫn phanh được bảo đảm an toàn.'},
  disc_caliper_69: {code: 'KNTT H25.3 (6–9)', title: 'Xi lanh công tác (6), Má phanh (8) & Đĩa phanh (9)', desc: 'Áp suất dầu đẩy pít-tông (7) ép má phanh (8) kẹp chặt vào đĩa phanh thông gió (9) đang quay cùng bánh xe; khe hở mòn má được tự động điều chỉnh.'},
  drum_wheelcyl_4: {code: 'KNTT H25.2 (4) · CD H25.1 (4–5)', title: 'Phanh Tang trống thủy lực & Cụm phanh dừng (5)', desc: 'Xi lanh bánh xe 2 pít-tông đẩy bung 2 guốc phanh ép sát vào mặt trong trống phanh. Phanh đỗ (5) dùng cáp cơ khí khóa cứng guốc khi đỗ xe lâu.'},
  air_comp_tank_13: {code: 'KNTT H25.4 (1–5)', title: 'Máy nén khí (1), Bình chứa (3) & Van phân phối (4)', desc: 'Động cơ kéo máy nén nạp khí nén 8–10 bar vào 2 bình chứa. Đạp bàn đạp (5) mở van phân phối đưa khí nén đồng thời tới bầu phanh các bánh xe tải lớn.'},
  brake_chamber_scam_78: {code: 'KNTT H25.4 (6–12)', title: 'Bầu phanh màng ngăn (7), Cam ép S-Cam (8) & Guốc (9)', desc: 'Khí nén đẩy màng ngăn bầu phanh qua đòn điều chỉnh làm xoay cam ép chữ S (8), tì mở 2 guốc phanh (9) xoay quanh chốt (12) ép vào trống (11). Phải chỉnh khe định kì.'},
  abs_modulator: {code: 'KNTT tr.132, 136 · CD tr.116', title: 'Bộ điều biến Chống bó cứng phanh (ABS)', desc: 'Cảm biến tốc độ bánh + Van điện từ nhấp nhả xung ~15 Hz giữ độ trượt 15–20%, ngăn khóa cứng bánh trên đường trơn để không văng xe và vẫn đánh lái tránh chướng ngại vật.'},
  alt_battery_12: {code: 'CD H26.2 (1–4)', title: 'Ắc quy (1), Máy phát điện (2) & Bộ điều chỉnh (3)', desc: 'Ắc quy cấp điện trước khi nổ máy và khi đề động cơ; khi máy đã nổ, máy phát kéo đai tạo dòng nạp lại ắc quy và nuôi toàn bộ phụ tải qua bộ ổn áp (3).'},
  starter_bendix_56: {code: 'CD H26.2 (5) · Sách cũ H30.1', title: 'Máy khởi động & Khớp truyền động Bendix (H30.1)', desc: 'Xoay khóa sang START: cuộn hút lõi thép (3) kéo cần gạt (5) đẩy bánh răng khớp một chiều (6) ăn khớp vành răng bánh đà (8) quay trục khuỷu (9), xong tự tách.'},
  ext_lights_263: {code: 'CD H26.3 (1–6)', title: 'Hệ thống Chiếu sáng & Tín hiệu ngoài xe', desc: 'Gồm đèn chiếu gần/xa, đèn sương mù, báo rẽ (1), dừng đỗ (2), sự cố Hazard (3), đèn hậu (4), đèn phanh đỏ (5) và đèn biển số (6) bảo đảm an toàn ngày đêm.'},
  tablo_cluster_264: {code: 'KNTT H25.5 · CD H26.4–26.5', title: 'Hệ thống Kiểm tra theo dõi & Đèn báo Tablo', desc: 'Theo chuỗi Cảm biến → Xử lí tín hiệu → Hiển thị: Đèn Xanh (bình thường), Đèn Vàng (cần kiểm tra, như ABS/áp suất lốp), Đèn Đỏ (nguy hiểm, dừng xe như phanh/nước nóng/đai).'},
  srs_airbag_belt_256: {code: 'KNTT H25.6, H25.1 · CD Bảng 27.1', title: 'Đai an toàn, Túi khí SRS & Quy tắc 50 m / Đổ đèo', desc: 'Thắt đai an toàn kết hợp túi khí (H25.6) giảm chấn thương va chạm; giữ cự li > 50 m tùy tốc độ & mặt đường trơn; đổ đèo dài dùng số thấp (H25.7) tránh mất phanh nhiệt.'},
};

export const PREDICTIONS = {
  wheel_tire: {q: 'BÀI 23 (KNTT tr.121): Khi bơm lốp non hơn mức tiêu chuẩn 25% (ví dụ còn 1,72 bar thay vì 2,3 bar), hậu quả kĩ thuật nào xảy ra?', opts: ['A. Xe chạy êm và tiết kiệm xăng hơn 10%', 'B. Lốp bẹp tăng lực cản lăn làm tốn nhiên liệu thêm ~5% và giảm tuổi thọ lốp ~25%', 'C. Không ảnh hưởng đến độ bền lốp'], ans: 1, setup: {wheelMode: 'cutaway_7', rimType: 'car_alloy', tireBar: 1.72}},
  suspension: {q: 'BÀI 23 (H23.5b): Khi một bánh xe bên trái leo qua mô đất mấp mô, hệ thống treo PHỤ THUỘC (dầm cầu cứng) phản ứng thế nào?', opts: ['A. Chỉ bánh trái nâng lên, bánh phải và dầm cầu đứng nguyên', 'B. Dầm cầu cứng kéo cả hai bánh trái và phải nghiêng theo cùng góc, gây rung xóc cho thân xe', 'C. Giảm chấn tự ngắt dầu hoàn toàn'], ans: 1, setup: {suspMode: 'dep_leaf', bumpMm: 42}},
  steering: {q: 'BÀI 25 (CD H25.3): Để hai bánh dẫn hướng KHÔNG bị trượt lết ngang khi quay vòng, Hình thang lái Ackermann phải giữ quan hệ góc đánh lái thế nào?', opts: ['A. Góc bánh trong cua luôn lớn hơn góc bánh ngoài cua (δ_trong > δ_ngoài) để hai trục bánh cắt nhau trên đường tâm cầu sau', 'B. Hai bánh luôn quay bằng góc nhau tuyệt đối', 'C. Bánh ngoài cua mở góc lớn hơn bánh trong'], ans: 0, setup: {steerMode: 'pitman_11', steerDeg: -28}},
  hyd_brake: {q: 'BÀI 25 (KNTT H25.3): Tại sao xi lanh phanh chính (2) được thiết kế tới HAI pít-tông (3 và 4) ngăn ra Khoang A và Khoang B?', opts: ['A. Để tăng gấp đôi trọng lượng xi lanh', 'B. Để chia 2 dòng dầu độc lập; nếu 1 dòng bị rò rỉ mất áp thì pít-tông còn lại vẫn tạo áp suất phanh dòng kia giúp dừng xe an toàn', 'C. Để thay thế hoàn toàn bàn đạp phanh'], ans: 1, setup: {hydMode: 'disc_cut', brakePct: 90, leakCircuitA: true}},
  air_abs: {q: 'BÀI 25 (KNTT tr.132 & CD tr.116): Phanh gấp trên đường mưa trơn trượt, tác dụng cốt lõi của hệ thống chống bó cứng ABS là gì?', opts: ['A. Khóa cứng 4 bánh trượt lết nhanh nhất', 'B. Nhấp nhả áp suất xung giữ độ trượt ~15–20% giúp bánh không bị bó cứng, tránh văng trượt và vẫn điều khiển hướng lái tránh vật cản', 'C. Tắt toàn bộ lực phanh để xe trôi tự do'], ans: 1, setup: {airMode: 'abs_wet', absOn: true, brakePct: 92, wetRoad: true}},
  elec_safety: {q: 'BÀI 26–27 (CD H26.2, H26.4 & Bảng 27.1): Chu kì bảo dưỡng định kì tiêu chuẩn của ô tô con là bao lâu và đèn cảnh báo màu ĐỎ trên Tablo báo hiệu điều gì?', opts: ['A. Mỗi 5.000–10.000 km hoặc 6 tháng; đèn Đỏ báo sự cố nghiêm trọng/nguy hiểm cần dừng xe kiểm tra ngay', 'B. Mỗi 100.000 km hoặc 5 năm; đèn Đỏ nghĩa là xe hoạt động bình thường', 'C. Chỉ bảo dưỡng khi xe bị hỏng hẳn ngoài đường'], ans: 0, setup: {elecMode: 'cockpit_srs', seatbeltOn: false, crashTest: true, tabloPick: 6}},
};

export const CHS_QUIZ = [
  {q: 'Câu 1 (KNTT H23.4): Lớp nào trong cấu tạo lốp không săm đóng vai trò là khung chịu tải trọng chính của xe?', opts: ['A. Lớp hoa lốp (1)', 'B. Các lớp sợi mành (3)', 'C. Van khí (3)', 'D. Chỉ là lớp sơn thành lốp'], ans: 1, exp: 'Theo KNTT Hình 23.4: Các lớp sợi mành (3) tạo thành bộ khung chịu lực chính chịu áp suất khí nén và tải trọng ô tô.'},
  {q: 'Câu 2 (KNTT H23.8): Theo khuyến cáo bảo dưỡng, quy trình đảo lốp ô tô định kì thường thực hiện sau mỗi quãng đường:', opts: ['A. 10.000 km (đảo chéo chữ X hoặc trước-sau)', 'B. 500 km', 'C. 80.000 km', 'D. Không bao giờ cần đảo lốp'], ans: 0, exp: 'Theo KNTT Hình 23.8: Cần đảo lốp sau khoảng 10.000 km giúp các lốp mòn đều, kéo dài tuổi thọ và giữ cân bằng lái.'},
  {q: 'Câu 3 (CD H25.2 · KNTT H23.6): Bộ phận giảm chấn (ống thủy lực) dập tắt dao động của ô tô bằng nguyên lí nào?', opts: ['A. Khóa cứng bánh xe vào thân xe', 'B. Dồn chất lỏng qua van tiết lưu lỗ nhỏ tạo ma sát biến cơ năng dao động thành nhiệt năng tỏa ra môi trường', 'C. Thổi không khí làm phồng lốp', 'D. Ngắt trục các-đăng'], ans: 1, exp: 'Theo Cánh Diều tr.118: Khi pít-tông dịch chuyển trong xi lanh, dầu bị dồn qua van tiết lưu tiết diện nhỏ biến năng lượng dao động thành nhiệt.'},
  {q: 'Câu 4 (KNTT H24.5): Khi tài xế đánh lái sang trái ở hệ thống trợ lực lái thủy lực, cụm van phân phối (3) điều hướng dầu thế nào?', opts: ['A. Đưa dầu cao áp vào khoang trái đẩy pít-tông trợ lực (5) & thanh răng dịch chuyển sang phải hỗ trợ lực quay', 'B. Xả cạn dầu ra mặt đường', 'C. Đẩy pít-tông ngược sang trái cản lại tay lái', 'D. Đóng kín bơm dầu làm vỡ ống'], ans: 0, exp: 'Theo KNTT tr.128: Quay vành lái sang trái -> van phân phối đưa dầu áp suất cao sang khoang trái đẩy pít-tông + thanh răng sang phải kéo bánh xe quay trái.'},
  {q: 'Câu 5 (KNTT tr.134 · So sánh Phanh): Điểm khác biệt khi bảo dưỡng khe hở má phanh giữa phanh thủy lực (ô tô con) và phanh khí nén cam ép (ô tô tải) là:', opts: ['A. Phanh khí nén tự chỉnh khe, phanh thủy lực phải chỉnh tay mỗi tuần', 'B. Cơ cấu phanh thủy lực hiện đại tự động điều chỉnh khe hở khi má mòn; phanh khí nén dùng cam ép KHÔNG tự chỉnh được mà phải kiểm tra, điều chỉnh định kì', 'C. Cả hai đều không có má phanh', 'D. Phanh khí nén dùng dầu thủy lực hoàn toàn'], ans: 1, exp: 'Theo KNTT tr.132 & 134: Phanh thủy lực tự điều chỉnh khe hở; ngược lại phanh khí nén dùng cam ép cần kiểm tra, điều chỉnh đòn điều chỉnh khe hở định kì.'},
  {q: 'Câu 6 (CD H26.2 · SC H30.1): Trên ô tô, khi động cơ đốt trong đã nổ máy ổn định, bộ phận nào chịu trách nhiệm cấp điện cho phụ tải và nạp lại ắc quy?', opts: ['A. Chỉ mình ắc quy cấp mãi không cần nạp', 'B. Máy phát điện (2) được động cơ kéo qua đai truyền và ổn áp bởi bộ điều chỉnh điện (3)', 'C. Máy khởi động điện (5)', 'D. Bầu phanh khí nén'], ans: 1, exp: 'Theo Cánh Diều tr.120–121: Khi động cơ chưa nổ, ắc quy cấp điện; khi động cơ đã làm việc, máy phát (2) qua bộ điều chỉnh điện (3) cấp điện và nạp lại ắc quy.'},
  {q: 'Câu 7 (KNTT H25.7 · Đổ đèo dài): Khi lái ô tô xuống đường đèo dốc dài, quanh co, người lái cần thao tác đúng kĩ thuật nào để tránh mất phanh do quá nhiệt?', opts: ['A. Tắt máy thả trôi số N cho tiết kiệm xăng', 'B. Về số truyền thấp thích hợp để tận dụng phanh động cơ hãm tốc, tránh đạp giữ phanh chính liên tục', 'C. Kéo phanh đỗ bằng tay suốt đoạn dốc', 'D. Tăng tốc thật nhanh vượt qua đèo'], ans: 1, exp: 'Theo KNTT tr.137: Không tắt động cơ; sử dụng số truyền thấp phù hợp giúp động cơ ghìm tốc độ, tránh rà phanh liên tục làm cháy má/sôi dầu phanh.'},
  {q: 'Câu 8 (CD H26.4 · B27 An toàn): Hành vi nào sau đây VI PHẠM quy tắc an toàn khi ngồi trên xe và rời xe (Cánh Diều H27.3 · KNTT tr.136)?', opts: ['A. Thắt dây an toàn đúng cách, ghế ngồi cách vừa đủ tới túi khí', 'B. Thò đầu/tay ra ngoài cửa sổ khi xe đang chạy hoặc mở bung cửa bên trái mà không quan sát phía sau', 'C. Kéo hết cỡ phanh đỗ và tắt máy trước khi rời ghế lái', 'D. Kiểm tra áp suất lốp trước khi khởi hành'], ans: 1, exp: 'Theo Cánh Diều H27.3 tr.128: Cấm thò tay/người ra khỏi cửa xe khi chạy và chỉ mở cửa khi xe dừng hẳn đồng thời quan sát kỹ (nhất là cửa trái tránh người đi xe đạp/máy).'},
];

// Trạng thái không hỏng gì: tung sự cố mới thì trả các chỗ hỏng cũ về bình thường
export const GOC = {tireBar: 2.3, treadMm: 7.2, rimType: 'car_alloy', wornDamper: false, hpsOff: false, leakCircuitA: false, parkOn: false, hillFade: false, seatbeltOn: true, crashTest: false, lowGearOn: true, battNominalV: 12.6, inspKey: null}; // mọi thứ không hỏng
export const FAULTS = [
  [{step: 0, station: 'wheel_tire', wheelMode: 'cutaway_7', tireBar: 1.72, tab: 'diagram'}, '🚨 SỰ CỐ: Lốp non hơi 25% (1,72 bar) — tốn xăng +5%, giảm tuổi thọ lốp −25%!'],
  [{step: 1, station: 'suspension', suspMode: 'damper_cut', wornDamper: true, bumpMm: 45, tab: 'diagram'}, '🚨 SỰ CỐ: Giảm chấn xì dầu thủy lực — thân xe dao động bồng bềnh mất kiểm soát!'],
  [{step: 3, station: 'hyd_brake', hydMode: 'disc_cut', brakePct: 90, leakCircuitA: true, tab: 'diagram'}, '🚨 SỰ CỐ: Đứt ống dầu phanh Khoang A! Khoang B vẫn phanh được, nhưng bàn đạp hẫng và quãng dừng dài hơn!'],
  [{step: 5, station: 'elec_safety', elecMode: 'safety_50m', roadScene: 'headon_50m', speedKmh: 85, wetRoad: true, tab: 'diagram'}, '🚨 SỰ CỐ: Chạy 85 km/h đường mưa trơn gặp xe tải ngược chiều cách 50 m!'],
];
