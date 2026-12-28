// Lộ trình sư phạm 6 chặng SGK Chương IV (Bài 11–14), Phiếu Thiết Kế Dây Chuyền A4 & Tự kiểm thử ?kiemthu.
import {STATIONS, CAM_PROFILES, PRODUCTS, PART_INFO, PREDICTIONS, computeFactoryMetrics, AUTO_QUIZ} from './automation_db.js';
import {autoAudio} from './auto_audio.js';
import {buildFactory, anchorOf} from './factory3d.js';
import {renderAutoPanelHtml} from './scada_panel.js';

export const STEPS = [
  {id: 'quy_trinh_11', badge: '1', label: 'Tuyến 5 Bước (Bài 11)', station: 'prod_flow', compareMode: false, tab: 'diagram',
    doNow: 'Bấm các Mốc Pha 1→5 hoặc kéo Sai số từ 0,02 mm lên 0,25 mm xem Xy-lanh QC gạt lỗi vs Đầu lắp lẫn tự động!',
    title: 'Bài 11: Tuyến 5 giai đoạn, Cổng đo Laser QC & Lắp lẫn hoàn toàn',
    body: 'Phôi đã tiện → Tôi cao tần → Mài tinh mặt đầu (Hình 11.4) → Cổng Laser QC & Lắp lẫn tự động → Đóng gói. Chỉ khi sai số ≤ ±0,05 mm chi tiết mới lắp lẫn hoàn toàn không cần sửa tay.',
    coach: 'Thử kéo Sai số > ±0,05 mm xem Xy-lanh gạt lỗi!',
    ask: {q: 'Phương pháp lắp ráp nào thuận tiện nhất cho dây chuyền lắp ráp tự động năng suất cao?', o: ['Phương pháp lắp lẫn hoàn toàn', 'Phương pháp lắp sửa thủ công', 'Phương pháp đo chọn từng đôi'], a: 0, e: 'SGK tr.58: Lắp lẫn hoàn toàn không cần sửa chữa hay điều chỉnh, rất thuận tiện cho tự động hóa.'}},
  {id: 'cam_cung_12', badge: '2', label: 'Cam phẳng & trụ (Bài 12)', station: 'cam', compareMode: false, tab: 'diagram',
    doNow: 'Quan sát Lò xo hồi vị Cam phẳng (trái) & Rãnh chìm Cam trụ (phải); bấm "✨ Tự thiết kế" để tự phay biên dạng cam mới!',
    title: 'Dây chuyền tự động cứng: Cam phẳng có lò xo & Cam trụ rãnh chìm (H12.4)',
    body: 'Máy tự động cứng lưu chương trình bằng biên dạng cơ khí của Cam (có lò xo hồi vị hoặc rãnh cưỡng bức): năng suất rất cao nhưng đổi sản phẩm phải chế tạo lại cam.',
    coach: 'Bấm vào Lò xo hồi vị & Rãnh chìm Cam trụ!',
    ask: {q: 'Trên cơ cấu Cam không gian (Hình 12.4b), chuyển động của cam và cần có đặc điểm gì?', o: ['Chuyển động trong các mặt phẳng không song song với nhau', 'Đều đứng yên', 'Điều khiển bằng trí tuệ nhân tạo'], a: 0, e: 'SGK tr.61: Cam không gian có các khâu chuyển động trong các mặt phẳng không song song.'}},
  {id: 'robot_mem_12', badge: '3', label: 'Robot gắp & AGV (Bài 12)', station: 'robot_line', compareMode: false, tab: 'diagram',
    doNow: 'Theo dõi chu trình 5 pha: Robot trắng gắp phôi → nạp buồng CNC cửa trượt → Robot màu cam đặt lên xe AGV LiDAR!',
    title: 'Dây chuyền tự động mềm: Chu trình khép kín Robot – CNC – AGV',
    body: 'Robot hỗ trợ cấp phôi vào máy công tác CNC buồng kín, Robot chức năng lấy thành phẩm đặt lên xe tự hành AGV quét LiDAR 360°; đổi Mã SP A/B/C chỉ cần khoảng 0,5 phút nạp chương trình (chưa kể thay đồ gá, dao).',
    coach: 'Bấm các Mốc Pha 1→5 để soi từng bước gắp phôi!',
    ask: {q: 'Trong dây chuyền tự động mềm (Hình 12.7), xe tự hành AGV thực hiện nhiệm vụ gì?', o: ['Cắt gọt kim loại', 'Vận chuyển tự động phôi/sản phẩm kết nối linh hoạt giữa các nguyên công', 'Nhiệt luyện tôi thép'], a: 1, e: 'SGK tr.60, 63: AGV (Automated Guided Vehicle) là robot vận chuyển tự hành trong dây chuyền.'}},
  {id: 'doi_sanh_cm', badge: '4', label: '⚖️ Cứng vs Mềm', station: 'cam', compareMode: true, tab: 'diagram',
    doNow: 'Kéo thanh Quy mô Lô hàng (200 → 20.000 sp) & đổi Mã SP để tìm Điểm Hòa Vốn (số liệu giả định) giữa Tự động Cứng và Tự động Mềm!',
    title: 'Bài toán Kinh tế – Kỹ thuật: Tự động Cứng (Cam) vs Tự động Mềm (Robot–CNC)',
    body: 'Đổi mẫu liên tục hoặc sản lượng vừa/nhỏ: Tự động Mềm có lợi hơn vì không tốn chi phí làm lại cam. Sản xuất 1 mẫu cố định với sản lượng vượt điểm hoà vốn: Tự động Cứng có giá thành thấp hơn.',
    coach: 'Trái: Cam cơ khí cứng · Phải: Ô Robot–CNC mềm',
    ask: {q: 'Khi cần gia công thay đổi nhiều loại chi tiết cơ khí khác nhau theo đơn hàng nhỏ, nên chọn dây chuyền nào?', o: ['Dây chuyền tự động cứng dùng cam', 'Dây chuyền tự động mềm điều khiển kĩ thuật số qua máy tính', 'Dây chuyền rèn thủ công'], a: 1, e: 'SGK tr.63: Dây chuyền tự động mềm có độ linh hoạt cao, dễ dàng thay đổi chương trình.'}},
  {id: 'cps_40_13', badge: '5', label: 'Nhà máy 4.0 · CPS & AI', station: 'cps_40', compareMode: false, tab: 'scada',
    doNow: 'Xem sóng rung/nhiệt SCADA sống; bấm "🧪 Thử Ảo CPS" hoặc "⚡ Báo lỗi M1" xem AI điều hướng AGV sang làn vàng!',
    title: 'Bài 13: Hệ thống CPS 2 chiều, Chạy thử Digital Twin & Sóng SCADA sống',
    body: 'Cảm biến IIoT truyền sóng rung & nhiệt độ lên Big Data/AI; Bản sao số (Digital Twin) vừa đồng bộ 1:1, vừa cho phép chạy thử ảo kiểm tra va chạm trước khi chạy máy thật.',
    coach: 'Thử bấm 🧪 Thử Ảo CPS & 🎲 Sự cố ngẫu nhiên!',
    ask: {q: 'Trong hệ thống gia công thông minh CPS (Hình 13.3), Máy thực và Máy ảo liên kết với nhau như thế nào?', o: ['Trao đổi dữ liệu hai chiều thời gian thực nhờ công nghệ IIoT, Big Data và mô phỏng', 'Hoạt động tách biệt không liên quan', 'Chỉ nối bằng trục cam cơ khí'], a: 0, e: 'SGK tr.65–66: Tín hiệu vật lí thu qua IIoT phản ánh lên đối tượng ảo để mô phỏng, dự đoán và điều khiển.'}},
  {id: 'an_toan_14', badge: '6', label: '🛡️ An toàn & Môi trường', station: 'safety_env', compareMode: false, tab: 'diagram',
    doNow: 'Nắm kéo trực tiếp người Công nhân trên sân khấu 3D tiến vào cắt ngang Rèm 6 tia hồng ngoại để thử dừng bảo vệ, rồi đưa ra và bấm Đặt lại!',
    title: 'Bài 14: Rèm cảm biến quang 6 tia, Tháp lọc CO/NO & Bảo hộ PPE',
    body: 'Kéo công nhân cắt ngang chùm tia hồng ngoại: rèm quang phát hiện và ra lệnh dừng trong khoảng 0,02 s, Robot cần thêm thời gian để dừng hẳn nên rèm phải đặt đủ xa. Muốn chạy lại, người phải ra ngoài rồi bấm Đặt lại. Tắt hút lọc thì khói hàn lan khắp ô làm việc.',
    coach: 'Nắm kéo Công nhân cắt qua 6 tia laser xanh!',
    ask: {q: 'Khi hàn hồ quang kim loại (Bài 14 tr.68, 70), yếu tố nào gây hại trực tiếp cho mắt và không khí xưởng?', o: ['Bức xạ tia hồ quang và khói hàn chứa oxide kim loại, khí CO, NO', 'Chỉ có tiếng ồn nhỏ', 'Không có yếu tố nguy hại nào'], a: 0, e: 'SGK tr.68–70: Hàn phát sinh tia lửa/bức xạ hồ quang và khí độc CO, NO — bắt buộc đeo mặt nạ hàn và bật hút lọc khí.'}},
];

export function openPrintAutoSheet() {
  const w = window.open('', '_blank', 'width=860,height=960');
  if (!w) return false;
  w.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu Thiết Kế Hệ Thống Sản Xuất Tự Động · CN11</title>
  <style>body{font-family:'Be Vietnam Pro',Arial,sans-serif;margin:24px;color:#16181d}h1{font-size:19px;margin:0 0 6px}table{width:100%;border-collapse:collapse;margin:10px 0;font-size:12.5px}th,td{border:1px solid #334155;padding:6px 8px;text-align:left}th{background:#f1f5f9}@media print{.np{display:none}}</style></head>
  <body><button class="np" onclick="window.print()" style="padding:8px 16px;font-weight:700;margin-bottom:12px">🖨️ In Phiếu Học Tập A4</button>
  <h1>PHIẾU PHÂN TÍCH DÂY CHUYỀN TỰ ĐỘNG &amp; NHÀ MÁY 4.0 (CÔNG NGHỆ 11 · BÀI 11–14)</h1>
  <p>Họ và tên: ........................................................ Lớp: ............ Nhóm: ............</p>
  <h3>1. So sánh Kỹ thuật – Kinh tế giữa Dây chuyền Tự động Cứng và Tự động Mềm (Bài 12):</h3>
  <table><thead><tr><th>Tiêu chí</th><th>Dây chuyền tự động cứng (Cơ cấu Cam)</th><th>Dây chuyền tự động mềm (CNC – Robot – AGV)</th></tr></thead>
  <tbody><tr><td>Cơ chế điều khiển</td><td>Biên dạng cơ khí (Cam phẳng lò xo / Cam trụ rãnh chìm)</td><td>Kĩ thuật số qua máy tính (PLC, CNC, Robot 6 bậc)</td></tr>
  <tr><td>Độ linh hoạt khi đổi SP</td><td>Thấp (dừng máy ~180–240 phút chế tạo &amp; lắp lại cam)</td><td>Rất cao (~0,5 phút nạp chương trình G-code mới, chưa kể thay đồ gá và dao)</td></tr>
  <tr><td>Quy mô kinh tế tối ưu</td><td>Sản xuất khối lượng lớn 1 chi tiết ổn định lâu dài</td><td>Đa dạng mẫu mã, thay đổi liên tục theo đơn hàng</td></tr></tbody></table>
  <h3>2. Bài tập Vận dụng Nhà máy Thông minh CPS 4.0 &amp; An toàn Môi trường (Bài 13–14):</h3>
  <ol><li>Giải thích vai trò của <b>IIoT → Big Data → AI</b> và chế độ <b>Chạy thử ảo (Dry-Run) trên Bản sao số CPS</b> trước khi gia công thật.</li>
  <li>Trình bày nguyên lí bảo vệ của <b>Rèm cảm biến quang đa tia</b>, trang bị <b>PPE</b> và hệ thống thu gom xử lí 3 nguồn thải (khói bụi CO/NO, nước thải dầu/mạ, chất thải rắn).</li></ol></body></html>`);
  w.document.close(); return true;
}

export function runSelfCheck() {
  const fac = buildFactory(), m = computeFactoryMetrics({speed: 1.2, tolMm: 0.02, wear: 80, faultM1: true, guardOn: true, intrude: true, filterOn: true, ppeOn: true});
  const htmls = ['diagram', 'scada', 'flex_safe', 'quiz_a4'].map((tab) => renderAutoPanelHtml({tab, station: 'cps_40', prog: 0.4, speed: 1.0, tolMm: 0.02, wear: 25, camIdx: 3, customLift: 20, customSpan: 210, prodIdx: 1, lotSize: 3000, guardOn: true, intrude: false, filterOn: true, ppeOn: true, qIdx: 0, qPick: null}));
  autoAudio.camTick(60); autoAudio.iotPing();
  const checks = [
    ['Đủ 5 trạm Chương IV, 4 chế độ Cam (có Tự thiết kế), 3 Mã SP & ≥18 mục PART_INFO', Object.keys(STATIONS).length === 5 && CAM_PROFILES.length === 4 && PRODUCTS.length === 3 && Object.keys(PART_INFO).length >= 18],
    ['Động học SCADA, Điểm hòa vốn kinh tế & AI dự báo rủi ro cao khi mòn dao 80% + sự cố M1', m.interchangeable && m.aiRisk >= 80 && m.hardCostM > 0 && m.softCostM > 0],
    ['Đủ 6 chặng sư phạm (có đầy đủ câu hỏi ask) & 6 câu hỏi kỹ sư', STEPS.length === 6 && STEPS.every((s) => !!s.ask) && AUTO_QUIZ.length === 6],
    ['4 tab SCADA Oscilloscope / Sơ đồ kết xuất hợp lệ (>300 ký tự)', htmls.every((h) => h.length > 300)],
    ['Cảnh 3D buildFactory() chạy mượt cả 5 trạm & Đối sánh Cứng–Mềm', Object.keys(STATIONS).every((st) => { fac.update({station: st, compareMode: st === 'cam', prog: 0.5, speed: 1, tolMm: 0.02, wear: 30, faultM1: false, guardOn: true, intrude: false, filterOn: true, ppeOn: true}, 1.0); return anchorOf(st, false).length === 3; })],
  ];
  return {pass: checks.filter(([, ok]) => ok).length, total: checks.length, checks};
}
