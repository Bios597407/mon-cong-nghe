// Tiến trình 6 Chặng Sư phạm, Phiếu In A4 & Tự Kiểm toán Toán học — Chặng 4 (SGK CN11 Chương V–VI, Bài 15–20).
import {STATIONS, PART_INFO, SYS_QUIZ} from './systems_db.js';
import {vnHtml} from './pha.js';
import {computeTwoStrokeState, computeDiesel4State, computeLubeMetrics, computeCoolingMetrics, computeFuelAndIgnMetrics, computeStartIgnExhState} from './thermo_sim.js';

export const STEPS = [
  {station: 'power_sys', tab: 'diagram', title: 'Bài 15–17: Hệ thống Cơ khí động lực',
    doNow: 'Đổi giữa Ô tô – Tàu thủy – Máy phát điện, kéo Phụ tải lên 90% và thử Tắt bộ điều tốc xem tần số 50 Hz biến động!',
    body: 'Mọi máy cơ khí động lực đều gồm 3 khối liên kết: Nguồn động lực (sinh cơ năng) → Hệ thống truyền lực (biến đổi mô-men/tốc độ) → Máy công tác.',
    coach: 'Bấm vào Động cơ, Hộp số hoặc Máy công tác trên 3D!',
    ask: {q: 'Trên ô tô, bộ phận nào đóng vai trò là Máy công tác?', o: ['Động cơ đốt trong', 'Hộp số và trục các-đăng', 'Bánh xe chủ động nhận mô-men đẩy xe di chuyển'], a: 2, e: 'Hình 15.2: nguồn động lực → hệ thống truyền lực → máy công tác. Bánh xe chủ động là khối cuối, biến mô-men thành lực đẩy xe.'}},
  {station: 'two_diesel', tab: 'diagram', title: 'Bài 18–19: Xăng 2 kì, Diesel 4 kì & Phối khí Xupap',
    doNow: 'Quan sát song song 2 kì (360°) vs Diesel (720°), rồi bấm nút đối sánh Xupap treo (H19.6) vs Xupap đặt (H19.7)!',
    body: 'Động cơ 2 kì sinh công mỗi vòng (360°) nhờ 3 cửa khí; Diesel 4 kì nạp khí sạch và tự bốc cháy. Trục cam quay bằng 1/2 trục khuỷu dẫn động Xupap treo hoặc Xupap đặt.',
    coach: 'Kéo thanh Chu kì hoặc bấm vào Cửa quét / Vòi phun Diesel!',
    ask: {q: 'Vì sao động cơ Diesel không cần bugi đánh lửa?', o: ['Vì tỉ số nén ε cao (16–22) làm khí nén cuối kì nén cực nóng, dầu phun tơi tự bốc cháy', 'Vì dùng điện 220V đốt nóng', 'Vì nhiên liệu trộn sẵn tia lửa'], a: 0, e: 'Diesel chỉ nén không khí. Cuối kì nén không khí nóng trên 500°C, cao hơn nhiệt độ tự cháy của dầu, nên dầu phun vào là tự bốc cháy.'}},
  {station: 'lube', tab: 'diagram', title: 'Bài 20 (H20.2): Hệ thống Bôi trơn cưỡng bức',
    doNow: 'Bấm nút [Giả lập Tắc bầu lọc (6)] hoặc kéo Nhiệt độ dầu > 85°C để xem Van an toàn lọc (5) và Van khống chế (7) cứu động cơ!',
    body: 'Bơm dầu (3) hút dầu qua lưới lọc (2) đẩy qua bầu lọc tinh (6) lên đường dầu chính (10). Van an toàn (4) chống vỡ ống quá áp; van (5) mở nối tắt khi tắc lọc; van (7) ép dầu qua két mát (8) khi dầu nóng ≥ 80°C.',
    coach: 'Quan sát dòng hạt dầu vàng 3D đổi nhánh qua Két làm mát (8)!',
    ask: {q: 'Khi bầu lọc dầu (6) bị tắc bẩn, bộ phận nào bảo vệ trục khuỷu không bị cháy khô dầu?', o: ['Lưới lọc (2)', 'Van an toàn lọc dầu (5) tự mở cho dầu đi nối tắt lên đường dầu chính', 'Két làm mát (8)'], a: 1, e: 'Van (5) mắc song song với bầu lọc (6). Lọc tắc thì chênh áp tăng, van mở, dầu chưa lọc đi tắt lên bôi trơn: dầu bẩn vẫn tốt hơn không có dầu.'}},
  {station: 'cool', tab: 'diagram', title: 'Bài 20 (H20.3–4): Làm mát tuần hoàn & Van hằng nhiệt',
    doNow: 'Kéo [Nhiệt độ nước] từ 45°C → 88°C → 98°C xem Van hằng nhiệt (4) chuyển 3 chế độ, hoặc đổi sang [Làm mát gió H20.4]!',
    body: 'Dưới 80°C van (4) mở ống tắt (8) về bơm để hâm máy nhanh; từ 80–95°C mở cả hai đường; trên 95°C mở 100% sang két nước (5) và đóng kín ống tắt (8).',
    coach: 'Nhìn nắp Van hằng nhiệt 3D nâng lên mở đường sang Két nước!',
    ask: {q: 'Nếu tháo bỏ hẳn van hằng nhiệt (nước luôn qua két 100% lúc máy nguội) sẽ gây tác hại gì?', o: ['Động cơ lâu đạt nhiệt độ làm việc định mức, hao nhiên liệu và tăng mài mòn xi lanh', 'Máy nổ êm và tiết kiệm xăng hơn', 'Không ảnh hưởng gì'], a: 0, e: 'Máy nguội mà nước đã qua két thì nóng lên rất chậm: xăng khó bay hơi, dầu còn đặc, xi lanh mòn nhanh hơn.'}},
  {station: 'fuel', tab: 'diagram', title: 'Bài 20 (H20.5–7): Chế hòa khí, EFI & Diesel Common Rail',
    doNow: 'Chuyển đổi giữa [Chế hòa khí], [Phun xăng EFI] và [Diesel Common Rail], kéo [Bướm ga / Tải] và thử [Đổi Lọc thô ⇄ Tinh]!',
    body: 'Hệ EFI dùng ECU tính độ rộng xung mở vòi phun giữ tỉ lệ hòa khí tối ưu. Hệ Diesel dùng lọc thô → bơm chuyển → lọc tinh → bơm cao áp → vòi phun tơi áp suất 350–1800 bar.',
    coach: 'Bấm vào ECU hoặc Ống tích áp Common Rail trên mô hình 3D!',
    ask: {q: 'Trên sơ đồ nhiên liệu Diesel (Hình 20.7), bầu lọc tinh bắt buộc đặt ở đâu?', o: ['Đặt ngay trong thùng chứa dầu', 'Đặt sau bơm chuyển nhiên liệu và ngay trước bơm cao áp để chặn cặn mịn micromet', 'Đặt trên ống xả'], a: 1, e: 'Thứ tự: thùng → lọc thô → bơm chuyển → lọc tinh → bơm cao áp. Khe hở trong bơm cao áp và vòi phun rất nhỏ nên cặn mịn cũng làm xước, kẹt.'}},
  {station: 'ign_start', tab: 'diagram', title: 'Bài 20 (H20.8–11 & H29.2): Khởi động, Đánh lửa & Khí thải',
    doNow: 'Trải nghiệm 3 mô-đun [6A Khởi động H20.8], [6B Đánh lửa CDI & Chia điện 4 Bugi], [6C Xử lí khí thải EGR + DOC/DPF H20.11]!',
    body: 'Rơ-le (10) hút trái đóng K–K & đẩy khớp 1 chiều (12) quay bánh đà (14). Đánh lửa CDI/Chia điện phát cao áp ~20 kV. Hệ EGR + DOC + DPF giảm mạnh NOx, CO, HC và muội mịn PM.',
    coach: 'Quan sát bánh răng đề 1 chiều trượt ăn khớp vành răng bánh đà!',
    ask: {q: 'Đóng khóa điện (4) nối mát cuộn nguồn WN trong mạch đánh lửa CDI (Hình 29.2) có tác dụng gì?', o: ['Tăng gấp đôi tia lửa bugi', 'Triệt tiêu điện áp nạp tụ CT làm ngừng đánh lửa để tắt động cơ', 'Gài bánh răng khởi động'], a: 1, e: 'Dòng của cuộn WN chạy thẳng xuống mát, tụ CT không được nạp nên không có điện phóng qua biến áp, bugi mất lửa, máy dừng.'}},
];

export function getContextDoNow(S, st) {
  if (S.station !== 'ign_start') return st.doNow;
  const st6 = computeStartIgnExhState(S);
  if (st6.mode === 'starter') return '6A (Khởi động H20.8): Bấm [▶ Đề tự trả] hoặc [🔑 Giữ Khóa đề (8)] xem lõi rơ-le hút trái đóng K–K, chốt giữa đẩy khớp 12 ăn khớp bánh đà 14!';
  if (st6.mode === 'ignition') return '6B (Đánh lửa): Chuyển qua lại giữa [CDI Không tiếp điểm H29.2] và [Chia điện 4 Bugi 1-3-4-2 H20.10], kéo [Vòng tua] & thử [Khóa nối mát / Hỗ trợ đề]!';
  return '6C (Khí thải H20.11): Kéo [Độ mở van EGR] giảm NOx, kéo [Mức muội DPF ≥80%] xem cảnh báo tắc lọc rồi bấm [🔥 Tái sinh đốt sạch muội DPF]!';
}

export function openPrintSystemsSheet(S) {
  const lb = computeLubeMetrics(S), cl = computeCoolingMetrics(S), fm = computeFuelAndIgnMetrics(S);
  const w = window.open('', '_blank', 'width=860,height=920');
  if (!w) return;
  const sach = (s) => s.replace(/^[^\p{L}\d]+/u, ''); // bỏ biểu tượng đầu câu khi in
  w.document.write(vnHtml(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu Thực hành Chặng 4 — Hệ thống Động cơ đốt trong</title>
  <style>body{font:14px/1.55 "Be Vietnam Pro",system-ui,sans-serif;color:#111;max-width:780px;margin:24px auto;padding:0 16px}
  h1{font-size:20px;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #475569;padding:7px 10px;text-align:left;font-size:13px}
  th{background:#f1f5f9}.q{margin:10px 0;padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px;break-inside:avoid}.d{border-bottom:1px dotted #475569;height:26px;display:flex;align-items:flex-end}@page{size:A4;margin:14mm}@media print{button{display:none}}</style></head><body>
  <button onclick="window.print()" style="float:right;padding:8px 16px;font-weight:700;cursor:pointer">🖨️ In phiếu A4</button>
  <div><b>TRƯỜNG THPT VÕ TRƯỜNG TOẢN · BỘ MÔN CÔNG NGHỆ 11</b></div>
  <h1>PHIẾU THÍ NGHIỆM 3D: ĐỘNG CƠ 2 KÌ, DIESEL &amp; CÁC HỆ THỐNG ĐỘNG CƠ (BÀI 15–20)</h1>
  <p>Họ và tên học sinh: .......................................................... Lớp: 11...... Ngày: ....../....../202...</p>
  <table><tr><th>Hệ thống khảo sát</th><th>Thông số đo trực tiếp trên Phòng Lab 3D</th><th>Trạng thái Kĩ thuật</th></tr>
  <tr><td>Hệ thống bôi trơn (H20.2)</td><td>Áp suất đường chính: <b>${lb.mainGalleryBar} bar</b> · Nhiệt độ dầu: ${S.oilTemp}°C</td><td>${sach(lb.modeText)}</td></tr>
  <tr><td>Hệ thống làm mát (H20.3)</td><td>Nhiệt độ: <b>${cl.effectiveTemp}°C</b> · Qua két: ${Math.round(cl.radShare * 100)}% · Quạt: ${cl.fanRpm} v/p</td><td>${sach(cl.stateLabel)}</td></tr>
  <tr><td>Nhiên liệu &amp; Đánh lửa</td><td>Áp suất phun: <b>${fm.railBar} bar</b> · Xung ECU: ${fm.pulseMs} ms · Đánh lửa: ${fm.sparkKv} kV</td><td>${fm.cloggedInjector ? 'Lắp sai thứ tự lọc, vòi phun kẹt' : S.fuelType === 'diesel' ? 'Diesel Common Rail' : S.fuelType === 'efi' ? 'Phun xăng EFI, 3,5 bar' : 'Bộ chế hoà khí'}</td></tr></table>
  <h3>Câu hỏi tự luận &amp; Chẩn đoán kĩ thuật</h3>
  ${SYS_QUIZ.slice(0, 6).map((x) => `<div class="q"><b>${x.q}</b><div class="d">Trả lời:</div><div class="d"></div></div>`).join('')}
  </body></html>`));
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
    computeStartIgnExhState({st6Mode: 'exhaust_egr', egrPct: 30, sootPct: 88}).dpfClogged && computeStartIgnExhState({cranking: true}).contactClosed,
  ];
  return {pass: checks.filter(Boolean).length, total: checks.length};
}
