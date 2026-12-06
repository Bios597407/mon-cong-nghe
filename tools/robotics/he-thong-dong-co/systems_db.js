// Cơ sở dữ liệu Kỹ thuật Cơ khí Động lực & Các Hệ thống Động cơ đốt trong (SGK CN11 Chương V–VI, Bài 15–20 & Sách Cũ Bài 20–31).
export const STATIONS = {
  power_sys: {id: 'power_sys', short: '1·Hệ ĐL (B15)', name: 'Hệ thống Cơ khí động lực (Hình 15.2 SGK tr.75)', unit: 'kW'},
  two_diesel: {id: 'two_diesel', short: '2·2K/Diesel/Xupap', name: 'Động cơ 2 kì – Diesel 4 kì (B18) & Phối khí Xupap (B19)', unit: 'bar'},
  lube: {id: 'lube', short: '3·Bôi trơn (H20.2)', name: 'Hệ thống Bôi trơn cưỡng bức 14 chi tiết (Hình 20.2)', unit: 'bar'},
  cool: {id: 'cool', short: '4·Làm mát (H20.3)', name: 'Hệ thống Làm mát tuần hoàn & Van hằng nhiệt (Hình 20.3)', unit: '°C'},
  fuel: {id: 'fuel', short: '5·EFI & Diesel (H20.6–7)', name: 'Hệ thống Phun xăng EFI & Nhiên liệu Diesel (Hình 20.6–20.7)', unit: 'bar'},
  ign_start: {id: 'ign_start', short: '6·Đánh lửa & Đề (H20.8–10)', name: 'Hệ thống Khởi động điện & Đánh lửa CDI (Hình 20.8 & 29.2)', unit: 'kV'},
};

export const STATION_PHASES = {
  power_sys: [[0.0, '1·Nguồn động lực'], [0.34, '2·Truyền lực'], [0.68, '3·Máy công tác']],
  two_diesel: [[0.0, '0°·ĐCT Cháy giãn nở'], [0.28, '125°·Mở cửa thải'], [0.42, '145°·Quét hòa khí'], [0.72, '260°·Nén & Hút các-te']],
  lube: [[0.0, '1·Hút qua lưới lọc'], [0.25, '2·Bơm & Van an toàn'], [0.52, '3·Bầu lọc & Két mát'], [0.78, '4·Đường dầu chính']],
  cool: [[0.0, '<80°C·Ống tắt (8)'], [0.35, '80–95°C·Mở 2 đường'], [0.70, '>95°C·100% Két nước (5)']],
  fuel: [[0.0, '1·Hút & Lọc thô/tinh'], [0.32, '2·Ổn áp / Bơm cao áp'], [0.66, '3·ECU / Vòi phun tơi']],
  ign_start: [[0.0, '1·Đóng khóa đề (8)'], [0.28, '2·Rơ-le gạt khớp 1 chiều'], [0.56, '3·Quay bánh đà & Nạp tụ CT'], [0.82, '4·SCR mở · Tia lửa Bugi']],
};

export const MACHINES_DB = [
  {id: 'car', name: 'Ô tô con / Xe tải', src: 'Động cơ đốt trong 95 kW', trans: 'Ly hợp → Hộp số → Các-đăng → Vi sai', work: 'Bánh xe chủ động quay đẩy xe tiến'},
  {id: 'ship', name: 'Tàu thủy vận tải', src: 'Động cơ Diesel thủy 420 kW', trans: 'Hộp số thủy đảo chiều → Trục chân vịt', work: 'Chân vịt 4 cánh tạo lực đẩy nước'},
  {id: 'gen', name: 'Tổ máy phát điện', src: 'Động cơ Diesel có bộ điều tốc', trans: 'Khớp nối đàn hồi đồng trục (i = 1)', work: 'Đầu phát xoay chiều 3 pha ổn định 50 Hz'},
];

export const ENGINE_CMP = [
  ['Số hành trình / chu trình', 'Xăng 2 kì: 2 hành trình (1 vòng = 360°)', 'Xăng 4 kì: 4 hành trình (720°)', 'Diesel 4 kì: 4 hành trình (720°)'],
  ['Môi chất nạp vào xi lanh', 'Hòa khí (xăng + khí + dầu bôi trơn)', 'Hòa khí (xăng + không khí)', 'Chỉ không khí sạch (Hình 18.3–18.4)'],
  ['Tỉ số nén ε điển hình', 'ε = 6 – 9 (thấp do có cửa quét/thải)', 'ε = 8 – 12', 'ε = 16 – 22 (rất cao để tự bốc cháy)'],
  ['Cơ cấu trao đổi khí', '3 cửa khí (Nạp, Quét, Thải) · Không xupap', 'Xupap nạp & Xupap thải + Trục cam', 'Xupap nạp & Xupap thải + Trục cam'],
  ['Cách đốt cháy nhiên liệu', 'Bugi phóng tia lửa điện cuối kì nén', 'Bugi phóng tia lửa điện cuối kì nén', 'Vòi phun sương cao áp tự bốc cháy'],
];

export const PART_INFO = {
  pwr_source: {code: 'H15.2 · Khối 1', title: 'Nguồn động lực (Động cơ đốt trong)', desc: 'Sinh ra cơ năng (mô-men quay M và tốc độ quay n) cung cấp năng lượng cho toàn bộ hệ thống cơ khí động lực hoạt động.'},
  pwr_trans: {code: 'H15.2 · Khối 2', title: 'Hệ thống truyền lực', desc: 'Truyền và biến đổi mô-men, tốc độ quay từ nguồn động lực tới máy công tác (gồm ly hợp, hộp số, các-đăng, vi sai hoặc hộp giảm tốc).'},
  pwr_work: {code: 'H15.2 · Khối 3', title: 'Máy công tác (Bánh xe / Chân vịt / Máy phát)', desc: 'Nhận năng lượng từ hệ thống truyền lực để thực hiện nhiệm vụ công tác xác định (di chuyển phương tiện, đẩy tàu hoặc phát điện 50 Hz).'},
  port_transfer: {code: 'H18.4 · Cửa quét', title: 'Cửa quét & Đường thông các-te (2 kì)', desc: 'Nối khoang các-te với xi lanh: khi pít-tông đi xuống gần ĐCD, hòa khí nén sơ bộ trong các-te tràn qua đường quét lên lùa khí cháy ra cửa thải.'},
  port_exhaust: {code: 'H18.4 · Cửa thải', title: 'Cửa thải động cơ 2 kì', desc: 'Bố trí cao hơn cửa quét trên thành xi lanh để mở sớm hơn khi pít-tông đi xuống, giúp áp suất khí cháy giảm nhanh trước khi hòa khí mới tràn vào.'},
  piston_2t: {code: 'H18.4 · Pít-tông', title: 'Pít-tông kiêm van trượt đóng mở 3 cửa', desc: 'Ngoài nhiệm vụ nhận lực khí cháy truyền cho trục khuỷu, thân pít-tông 2 kì trực tiếp đóng/mở cửa nạp, cửa quét và cửa thải.'},
  diesel_inj: {code: 'H20.7 · Vòi phun', title: 'Vòi phun cao áp động cơ Diesel', desc: 'Phun tơi dầu diesel ở áp suất 200–2000 bar vào buồng cháy chứa khí nén nóng 600–800°C cuối kì nén để nhiên liệu tự bốc cháy không cần bugi.'},
  ohv_rocker: {code: 'KNTT H19.6 · CD H19.8', title: 'Cơ cấu phối khí Xupap treo (Cam – Con đội – Đũa đẩy – Cần mở)', desc: 'Xupap đặt trên nắp máy giúp buồng cháy gọn, tỉ số nén cao; trục cam quay bằng 1/2 tốc độ trục khuỷu đẩy con đội → đũa đẩy → cần mở ép lò xo mở xupap.'},
  sv_direct: {code: 'KNTT H19.7 · Xupap đặt', title: 'Cơ cấu phối khí Xupap đặt (Đặt trong thân máy)', desc: 'Cấu tạo đơn giản hơn: xupap đặt trong thân máy nên con đội trực tiếp dẫn động đuôi xupap đẩy mở lên mà không cần đũa đẩy và cần mở.'},
  air_baffle: {code: 'KNTT H20.4 · CD H20.4', title: 'Cánh tản nhiệt, Quạt gió (1) & Tấm hướng gió (3)', desc: 'Hệ thống làm mát bằng không khí: quạt gió tăng lưu lượng gió, các tấm hướng gió (3) phân phối luồng khí mát đồng đều qua các cánh tản nhiệt (2) của mọi xi lanh.'},
  carb_venturi: {code: 'KNTT H20.5 · CD H21.1', title: 'Bộ chế hòa khí: Buồng phao (4), Gíc-lơ (5), Họng khuếch tán (6) & Bướm ga (7)', desc: 'Ở kì nạp, dòng khí tốc độ cao qua chỗ thắt họng khuếch tán (6) tạo độ chân không hút xăng từ buồng phao (4) qua gíc-lơ (5) tán sương thành hòa khí; bướm ga (7) điều chỉnh lượng hòa khí theo tải.'},
  oil_pump: {code: 'H20.2 · Số (3)&(4)', title: 'Bơm dầu & Van an toàn bơm dầu (4)', desc: 'Hút dầu từ các-te (1) qua lưới lọc (2). Nếu áp suất đường ống vượt ngưỡng cho phép, van bi (4) mở cho dầu quay về trước bơm để bảo vệ ống.'},
  oil_filter: {code: 'H20.2 · Số (5)&(6)', title: 'Bầu lọc dầu tinh (6) & Van an toàn lọc (5)', desc: 'Lọc sạch mạt kim loại trước khi vào đường dầu chính (10). Nếu bầu lọc (6) bị tắc bẩn, van nối tắt (5) tự mở cấp dầu thẳng lên trục khuỷu chống cháy biên!'},
  oil_cooler: {code: 'H20.2 · Số (7)&(8)', title: 'Van khống chế (7) & Két làm mát dầu (8)', desc: 'Khi nhiệt độ dầu vượt ~80°C, độ nhớt giảm, van khống chế (7) đóng lại ép toàn bộ dòng dầu đi qua két tản nhiệt (8) trước khi lên đường dầu chính.'},
  thermostat: {code: 'H20.3 · Số (4)', title: 'Van hằng nhiệt 3 chế độ (80°C – 95°C)', desc: 'Dưới 80°C đóng két mở ống tắt (8) hâm máy nhanh; 80–95°C mở cả hai đường; trên 95°C mở 100% ra két nước (5) và đóng hẳn ống tắt (8).'},
  radiator_fan: {code: 'H20.3 · Số (5)&(7)', title: 'Két nước tản nhiệt (5) & Quạt gió (7)', desc: 'Nước nóng chia nhỏ trong giàn ống lá mỏng (6); quạt gió (7) hút không khí xuyên qua két hạ nhiệt nước trước khi bơm nước (10) đẩy lại vào áo nước (1).'},
  efi_ecu: {code: 'H20.6 · Bộ ĐK phun', title: 'Bộ điều khiển phun ECU & Vòi phun EFI', desc: 'Nhận tín hiệu cảm biến lưu lượng khí, nhiệt độ, tốc độ máy để tính độ rộng xung mở vòi phun điện từ, giữ tỉ lệ hòa khí tối ưu ở mọi chế độ tải.'},
  common_rail: {code: 'KNTT H20.7 · CD H21.4', title: 'Bơm cao áp, Ống tích áp Common Rail (5) & Van điều áp (6)', desc: 'Theo Hình 20.7 KNTT & Hình 21.4 Cánh Diều: Bầu lọc tinh giữ cặn micromet trước Bơm cao áp (4); nhiên liệu nén vào Ống tích áp (5) ổn định nhờ Van điều áp (6), ECU (8) điều khiển Vòi phun (7).'},
  starter_bendix: {code: 'KNTT H20.8 · CD H22.3', title: 'Rơ-le gài khớp, Càng gạt & Khớp bánh răng 1 chiều', desc: 'Theo 3 giai đoạn (Chuẩn bị → Khởi động → Kết thúc): Rơ-le hút lõi thép đóng tiếp điểm K và gạt bánh răng ăn khớp vành răng bánh đà; khi nhả khóa, lò xo đẩy tách khớp bảo vệ rô-to.'},
  cdi_coil: {code: 'CD H22.2 · SC H29.2', title: 'IC Đánh lửa Transistor / CDI & Biến áp W1–W2', desc: 'ECU (Hình 22.2 Cánh Diều) điều khiển Transistor IC đánh lửa đóng/ngắt dòng sơ cấp W1 (hoặc SCR phóng tụ CT ở Hình 29.2), cảm ứng sang W2 xung 18–25 kV tại Bugi.'},
};

export const PREDICTIONS = {
  power_sys: {q: 'BÀI 15: Vì sao tổ máy phát điện kéo bởi động cơ đốt trong bắt buộc phải trang bị Bộ điều tốc tự động?', opts: ['A. Để xe chạy nhanh hơn trên đường cao tốc', 'B. Giữ tốc độ quay trục khuỷu không đổi khi phụ tải điện thay đổi để tần số điện luôn ổn định 50 Hz', 'C. Thay thế hoàn toàn cho hệ thống bôi trơn'], ans: 1, setup: {machIdx: 2, loadPct: 85}},
  two_diesel: {q: 'BÀI 18: Khi pít-tông động cơ xăng 2 kì đi từ ĐCT xuống ĐCD, cửa khí nào trên thành xi lanh được mở ra TRƯỚC?', opts: ['A. Cửa nạp mở trước tiên', 'B. Cửa quét mở trước cửa thải', 'C. Cửa thải mở trước để áp suất khí cháy giảm thấp rồi cửa quét mới mở lùa khí sạch vào'], ans: 2, setup: {engMode: '2t'}},
  lube: {q: 'BÀI 20 (H20.2): Chuyện gì xảy ra nếu bầu lọc dầu (6) bị tắc nghẽn hoàn toàn khi động cơ đang chạy tải nặng?', opts: ['A. Van an toàn lọc dầu (5) tự mở cho dầu chưa lọc đi vòng lên đường dầu chính (10) cứu trục khuỷu khỏi cháy kẹt', 'B. Toàn bộ động cơ mất sạch dầu ngay lập tức', 'C. Dầu chảy ngược ra ống xả'], ans: 0, setup: {filterClog: true, oilTemp: 76}},
  cool: {q: 'BÀI 20 (H20.3): Khi mới khởi động lạnh (nhiệt độ nước 45°C < 80°C), van hằng nhiệt (4) điều hướng nước làm mát thế nào?', opts: ['A. Mở 100% sang két nước (5) để làm lạnh sâu hơn', 'B. Đóng đường sang két (5), mở hoàn toàn ống tắt (8) cho nước quay thẳng về bơm (10) giúp máy nhanh đạt nhiệt độ làm việc', 'C. Ngừng hẳn bơm nước (10)'], ans: 1, setup: {coolTemp: 45, stuckThermostat: false}},
  fuel: {q: 'BÀI 20 (H20.7): Trên hệ thống nhiên liệu Diesel, có được phép hoán đổi vị trí Bầu lọc thô và Bầu lọc tinh không?', opts: ['A. Hoán đổi tùy ý vì hai bầu lọc giống hệt nhau', 'B. Không thể! Nếu đặt lọc tinh trước sẽ nhanh tắc nghẽn, còn lọc thô đặt sát bơm cao áp sẽ lọt cặn mịn làm xước kẹt cặp lấp ghép chính xác của bơm cao áp & vòi phun', 'C. Bỏ cả hai bầu lọc cho dầu chảy mạnh'], ans: 1, setup: {fuelType: 'diesel', swapFilters: true}},
  ign_start: {q: 'BÀI 20 (H20.8): Tại sao trên trục động cơ điện khởi động phải dùng Khớp truyền động một chiều (12) và lò xo hồi vị (9)?', opts: ['A. Để tăng điện áp ắc quy từ 12V lên 220V', 'B. Để khi động cơ đốt trong vừa nổ (quay rất nhanh), vành răng bánh đà (14) không truyền ngược làm văng hỏng rô-to động cơ điện khởi động (4)', 'C. Để thay cho bugi đánh lửa'], ans: 1, setup: {cranking: true}},
};

export const SYS_QUIZ = [
  {q: 'Câu 1 (Bài 15): Thứ tự truyền năng lượng đúng trong hệ thống cơ khí động lực (Hình 15.2 SGK) là:', opts: ['Máy công tác → Nguồn động lực → Hệ thống truyền lực', 'Nguồn động lực → Hệ thống truyền lực → Máy công tác', 'Hệ thống truyền lực → Nguồn động lực → Máy công tác', 'Nguồn động lực → Máy công tác → Hệ thống làm mát'], ans: 1, exp: 'Theo Hình 15.2 SGK tr.75: Nguồn động lực sinh cơ năng → Hệ thống truyền lực biến đổi mô-men/tốc độ → Máy công tác thực hiện nhiệm vụ.'},
  {q: 'Câu 2 (Bài 18): Trong một chu trình làm việc của động cơ xăng 2 kì, trục khuỷu quay mấy vòng và có mấy hành trình sinh công?', opts: ['Quay 2 vòng (720°), 1 hành trình sinh công', 'Quay 1 vòng (360°), 1 hành trình cháy – giãn nở sinh công', 'Quay 1 vòng (360°), 2 hành trình sinh công', 'Quay 4 vòng, 1 hành trình sinh công'], ans: 1, exp: 'Động cơ 2 kì hoàn thành đủ nạp – nén – nổ – quét thải trong 2 hành trình pít-tông tương ứng đúng 1 vòng quay trục khuỷu (360°).'},
  {q: 'Câu 3 (Bài 18): Điểm khác biệt cốt lõi ở kì nạp và cuối kì nén của động cơ Diesel 4 kì so với động cơ xăng 4 kì là:', opts: ['Kì nạp hút hòa khí, cuối kì nén bật tia lửa bugi', 'Kì nạp chỉ hút không khí sạch; cuối kì nén vòi phun phun tơi dầu diesel ở áp suất cao tự bốc cháy không cần bugi', 'Không có xupap nạp và xupap thải', 'Tỉ số nén nhỏ hơn động cơ xăng'], ans: 1, exp: 'Động cơ Diesel có tỉ số nén cao (ε = 16–22), cuối kì nén khí nóng 600–800°C nên phun sương dầu diesel vào sẽ tự bốc cháy.'},
  {q: 'Câu 4 (Bài 20 · Bôi trơn): Khi nhiệt độ dầu bôi trơn tăng quá cao (> 80°C), chi tiết nào ép dầu phải đi qua két làm mát (8)?', opts: ['Lưới lọc sơ bộ (2)', 'Van an toàn bơm dầu (4)', 'Van khống chế lưu lượng (7) đóng lại ép dầu đi qua két làm mát (8)', 'Đồng hồ đo áp suất (9)'], ans: 2, exp: 'Theo Hình 20.2 SGK tr.100: khi dầu nóng > 80°C, van khống chế (7) đóng đường đi tắt để dầu đi qua két làm mát (8) hạ nhiệt trước khi vào đường dầu chính.'},
  {q: 'Câu 5 (Bài 20 · Làm mát): Khi nhiệt độ nước làm mát vượt quá giới hạn (> 95°C), trạng thái của van hằng nhiệt (4) là:', opts: ['Đóng đường ra két nước (5), mở hoàn toàn ống tắt (8)', 'Đóng cả hai đường nước', 'Mở hoàn toàn đường thông với két nước (5) và đóng hoàn toàn ống nước tắt (8) về bơm', 'Tắt quạt gió làm mát (7)'], ans: 2, exp: 'Theo trang 102 SGK: khi T > 95°C, van hằng nhiệt (4) đóng kín ống tắt (8) để 100% lưu lượng nước nóng buộc phải qua két tản nhiệt (5).'},
  {q: 'Câu 6 (Bài 20 · Phun xăng EFI): Ưu điểm vượt trội của hệ thống phun xăng điện tử (Hình 20.6) so với bộ chế hòa khí là:', opts: ['Không cần dùng bơm xăng và lọc xăng', 'Bộ điều khiển phun (ECU) đọc các cảm biến để định lượng tỉ lệ hòa khí tối ưu ở mọi chế độ làm việc, tiết kiệm nhiên liệu và giảm khí độc', 'Chỉ hoạt động được ở một tốc độ duy nhất', 'Phun trực tiếp dầu diesel vào các-te'], ans: 1, exp: 'ECU nhận tín hiệu cảm biến và điều khiển độ mở vòi phun chính xác theo tải và tốc độ động cơ.'},
  {q: 'Câu 7 (Bài 20 · Khởi động): Trong Hình 20.8, khi khóa khởi động (8) ngắt sau khi động cơ đã nổ, bộ phận nào tách bánh răng khởi động (12) khỏi bánh đà (14)?', opts: ['Lò xo hồi vị (9) đẩy lõi thép rơ-le sang phải, qua cần gạt (11) kéo khớp bánh răng (12) tách khỏi vành răng bánh đà', 'Cổ góp (6) tự hút bánh răng vào', 'Bình ắc quy (7) đảo cực điện', 'Bánh răng (12) giữ nguyên ăn khớp vĩnh viễn với bánh đà'], ans: 0, exp: 'Theo trang 105 SGK: lò xo (9) đẩy lõi rơ-le (10) về vị trí ban đầu, kéo khớp (12) rời khỏi vành răng bánh đà (14).'},
  {q: 'Câu 8 (Đánh lửa điện tử CDI · Hình 29.2): Thời điểm phóng tia lửa điện cao áp ở bugi được quyết định khi nào?', opts: ['Khi khóa điện đóng nối mát cuộn nguồn', 'Khi tụ CT đã nạp đầy và cuộn điều khiển WĐK xuất hiện xung dương mở điôt điều khiển ĐĐK (SCR), phóng dòng lớn qua W1 cảm ứng sang W2', 'Khi pít-tông đang ở ĐCD kì nạp', 'Khi điôt thường Đ1 bị đứt'], ans: 1, exp: 'Sự phóng điện cực nhanh của tụ CT qua cuộn sơ cấp W1 khi ĐĐK mở tạo biến thiên từ thông lớn cảm ứng điện áp cao 18–25 kV trên cuộn thứ cấp W2.'},
];
