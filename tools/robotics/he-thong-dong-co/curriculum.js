// Tiến trình 6 Chặng Sư phạm, Phiếu In A4 & Tự Kiểm toán Toán học — Chặng 4 (SGK CN11 Chương V–VI, Bài 15–20).
import {STATIONS, PART_INFO, SYS_QUIZ} from './systems_db.js';
import {computeTwoStrokeState, computeDiesel4State, computeLubeMetrics, computeCoolingMetrics, computeFuelAndIgnMetrics} from './thermo_sim.js';

export const STEPS = [
  {station: 'power_sys', tab: 'diagram', title: 'Bài 15–17: Hệ thống Cơ khí động lực',
    doNow: 'Đổi giữa Ô tô – Tàu thủy – Máy phát điện, kéo Phụ tải lên 90% và thử Tắt bộ điều tốc xem tần số 50 Hz biến động!',
    body: 'Mọi máy cơ khí động lực đều gồm 3 khối liên kết: Nguồn động lực (sinh cơ năng) → Hệ thống truyền lực (biến đổi mô-men/tốc độ) → Máy công tác.',
    coach: 'Bấm vào Động cơ, Hộp số hoặc Máy công tác trên 3D!',
    ask: {q: 'Trên ô tô, bộ phận nào đóng vai trò là Máy công tác?', opts: ['Động cơ đốt trong', 'Hộp số và trục các-đăng', 'Bánh xe chủ động nhận mô-men đẩy xe di chuyển'], ans: 2}},
  {station: 'two_diesel', tab: 'diagram', title: 'Bài 18: Động cơ Xăng 2 kì vs Diesel 4 kì',
    doNow: 'Quan sát song song 2 xi lanh cắt dọc 3D: chú ý Cửa thải mở trước Cửa quét ở máy 2 kì (360°) và Vòi phun tự cháy ở máy Diesel (720°)!',
    body: 'Động cơ 2 kì sinh công mỗi vòng trục khuỷu (360°) nhờ 3 cửa khí và nén sơ bộ các-te. Động cơ Diesel 4 kì nạp khí sạch, nén tỉ số cao (ε = 16–22) và tự bốc cháy khi phun tơi dầu.',
    coach: 'Kéo thanh Chu kì hoặc bấm vào Cửa quét / Vòi phun Diesel!',
    ask: {q: 'Vì sao động cơ Diesel không cần bugi đánh lửa?', opts: ['Vì tỉ số nén ε cao (16–22) làm khí nén cuối kì nén cực nóng, dầu phun tơi tự bốc cháy', 'Vì dùng điện 220V đốt nóng', 'Vì nhiên liệu trộn sẵn tia lửa'], ans: 0}},
  {station: 'lube', tab: 'diagram', title: 'Bài 20 (H20.2): Hệ thống Bôi trơn cưỡng bức',
    doNow: 'Bấm nút [Giả lập Tắc bầu lọc (6)] hoặc kéo Nhiệt độ dầu > 85°C để xem Van an toàn lọc (5) và Van khống chế (7) cứu động cơ!',
    body: 'Bơm dầu (3) hút dầu qua lưới lọc (2) đẩy qua bầu lọc tinh (6) lên đường dầu chính (10). Van an toàn (4) chống vỡ ống quá áp; van (5) mở nối tắt khi tắc lọc; van (7) ép dầu qua két mát (8) khi dầu nóng ≥ 80°C.',
    coach: 'Quan sát dòng hạt dầu vàng 3D đổi nhánh qua Két làm mát (8)!',
    ask: {q: 'Khi bầu lọc dầu (6) bị tắc bẩn, bộ phận nào bảo vệ trục khuỷu không bị cháy khô dầu?', opts: ['Lưới lọc (2)', 'Van an toàn lọc dầu (5) tự mở cho dầu đi nối tắt lên đường dầu chính', 'Két làm mát (8)'], ans: 1}},
  {station: 'cool', tab: 'telemetry', title: 'Bài 20 (H20.3): Làm mát tuần hoàn & Van hằng nhiệt',
    doNow: 'Kéo Nhiệt độ nước từ 45°C → 88°C → 98°C để xem Van hằng nhiệt (4) chuyển 3 chế độ dòng chảy, rồi thử bấm [Kẹt đóng van hằng nhiệt]!',
    body: 'Dưới 80°C van (4) mở ống tắt (8) về bơm để hâm máy nhanh; từ 80–95°C mở cả hai đường; trên 95°C mở 100% sang két nước (5) và đóng kín ống tắt (8).',
    coach: 'Nhìn nắp Van hằng nhiệt 3D nâng lên mở đường sang Két nước!',
    ask: {q: 'Nếu tháo bỏ hẳn van hằng nhiệt (nước luôn qua két 100% lúc máy nguội) sẽ gây tác hại gì?', opts: ['Động cơ lâu đạt nhiệt độ làm việc định mức, hao nhiên liệu và tăng mài mòn xi lanh', 'Máy nổ êm và tiết kiệm xăng hơn', 'Không ảnh hưởng gì'], ans: 0}},
  {station: 'fuel', tab: 'diagram', title: 'Bài 20 (H20.6–7): Phun xăng EFI & Nhiên liệu Diesel',
    doNow: 'Chuyển đổi giữa [Phun xăng EFI] và [Diesel Common Rail], sau đó thử bấm [Hoán đổi Lọc thô ⇄ Lọc tinh] trên hệ Diesel!',
    body: 'Hệ EFI dùng ECU tính độ rộng xung mở vòi phun giữ tỉ lệ hòa khí tối ưu. Hệ Diesel dùng lọc thô → bơm chuyển → lọc tinh → bơm cao áp → vòi phun tơi áp suất 350–1800 bar.',
    coach: 'Bấm vào ECU hoặc Ống tích áp Common Rail trên mô hình 3D!',
    ask: {q: 'Trên sơ đồ nhiên liệu Diesel (Hình 20.7), bầu lọc tinh bắt buộc đặt ở đâu?', opts: ['Đặt ngay trong thùng chứa dầu', 'Đặt sau bơm chuyển nhiên liệu và ngay trước bơm cao áp để chặn cặn mịn micromet', 'Đặt trên ống xả'], ans: 1}},
  {station: 'ign_start', tab: 'quiz_a4', title: 'Bài 20 (H20.8 & H29.2): Khởi động điện & Đánh lửa CDI',
    doNow: 'Nhấn giữ hoặc bật [Đóng khóa đề (8)] để Rơ-le gạt khớp bánh răng 1 chiều ăn khớp bánh đà, và xem tia lửa cao áp 20 kV tại Bugi!',
    body: 'Rơ-le (10) đẩy khớp 1 chiều (12) quay bánh đà (14) rồi lò xo (9) tách khớp ngay khi máy nổ. Mạch CDI nạp tụ CT từ cuộn WN và mở SCR (ĐĐK) phóng qua biến áp W1/W2 tạo tia lửa bugi.',
    coach: 'Quan sát bánh răng đề 1 chiều trượt ăn khớp vành răng bánh đà!',
    ask: {q: 'Đóng khóa điện (4) nối mát cuộn nguồn WN trong mạch đánh lửa CDI (Hình 29.2) có tác dụng gì?', opts: ['Tăng gấp đôi tia lửa bugi', 'Triệt tiêu điện áp nạp tụ CT làm ngừng đánh lửa để tắt động cơ', 'Gài bánh răng khởi động'], ans: 1}},
];

export function openPrintSystemsSheet(S) {
  const lb = computeLubeMetrics(S), cl = computeCoolingMetrics(S), fm = computeFuelAndIgnMetrics(S);
  const w = window.open('', '_blank', 'width=860,height=920');
  if (!w) return;
  w.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu Thực hành Chặng 4 — Hệ thống Động cơ đốt trong</title>
  <style>body{font:14px/1.55 "Be Vietnam Pro",system-ui,sans-serif;color:#111;max-width:780px;margin:24px auto;padding:0 16px}
  h1{font-size:20px;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #475569;padding:7px 10px;text-align:left;font-size:13px}
  th{background:#f1f5f9}.q{margin:10px 0;padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px}@media print{button{display:none}}</style></head><body>
  <button onclick="window.print()" style="float:right;padding:8px 16px;font-weight:700;cursor:pointer">🖨️ In phiếu A4</button>
  <div><b>TRƯỜNG THPT VÕ TRƯỜNG TOẢN · BỘ MÔN CÔNG NGHỆ 11</b></div>
  <h1>PHIẾU THÍ NGHIỆM 3D: ĐỘNG CƠ 2 KÌ, DIESEL &amp; CÁC HỆ THỐNG ĐỘNG CƠ (BÀI 15–20)</h1>
  <p>Họ và tên học sinh: .......................................................... Lớp: 11...... Ngày: ....../....../202...</p>
  <table><tr><th>Hệ thống khảo sát</th><th>Thông số đo trực tiếp trên Phòng Lab 3D</th><th>Trạng thái Kĩ thuật</th></tr>
  <tr><td>Hệ thống bôi trơn (H20.2)</td><td>Áp suất đường chính: <b>${lb.mainGalleryBar} bar</b> · T_dầu: ${S.oilTemp}°C</td><td>${lb.modeText}</td></tr>
  <tr><td>Hệ thống làm mát (H20.3)</td><td>Nhiệt độ: <b>${cl.effectiveTemp}°C</b> · Qua két: ${Math.round(cl.radShare * 100)}% · Quạt: ${cl.fanRpm} v/p</td><td>${cl.stateLabel}</td></tr>
  <tr><td>Nhiên liệu &amp; Đánh lửa</td><td>Áp suất phun: <b>${fm.railBar} bar</b> · Xung ECU: ${fm.pulseMs} ms · Đánh lửa: ${fm.sparkKv} kV</td><td>Tần số máy phát: ${fm.genHz} Hz</td></tr></table>
  <h3>Câu hỏi tự luận &amp; Chẩn đoán kĩ thuật</h3>
  ${SYS_QUIZ.slice(0, 4).map((x, i) => `<div class="q"><b>${x.q}</b><br>Trả lời: ........................................................................................................................</div>`).join('')}
  </body></html>`);
  w.document.close();
}

export function runSelfCheck() {
  const checks = [
    Object.keys(STATIONS).length === 6 && Object.keys(PART_INFO).length >= 16,
    computeTwoStrokeState(120).exhOpen && !computeTwoStrokeState(120).trfOpen && computeTwoStrokeState(150).trfOpen,
    computeDiesel4State(354, 18).inject && computeDiesel4State(354, 18).tempC > 500,
    computeLubeMetrics({rpm: 2400, oilTemp: 92, filterClog: true}).bypassFilterOpen && computeLubeMetrics({rpm: 2400, oilTemp: 92}).coolerShare > 0.8,
    computeCoolingMetrics({coolTemp: 55}).radShare === 0 && computeCoolingMetrics({coolTemp: 88}).radShare > 0 && computeCoolingMetrics({coolTemp: 98}).radShare === 1,
    computeFuelAndIgnMetrics({fuelType: 'diesel', swapFilters: true, loadPct: 80}).cloggedInjector && SYS_QUIZ.length === 8,
  ];
  return {pass: checks.filter(Boolean).length, total: checks.length};
}
