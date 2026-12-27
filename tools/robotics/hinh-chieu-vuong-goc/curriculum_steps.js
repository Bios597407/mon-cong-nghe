// Khung chương trình 19 bước, 7 chặng của bài Phương pháp hình chiếu vuông góc (Công nghệ 10 · TCVN 7582-2).
export const VK = ['front', 'top', 'side'];
export const DIR = {front: 'A · từ trước tới', top: 'B · từ trên xuống', side: 'C · từ trái sang'};
export const DIRP = {front: 'theo hướng A (từ trước tới)', top: 'theo hướng B (từ trên xuống)', side: 'theo hướng C (từ trái sang)'};
export const STORE = 'cvg:tien-do:v1';
export const vn = (v, n = 0) => (Math.round(v * 10 ** n) / 10 ** n).toString().replace('.', ',');
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

export const STEPS = [
  {c: 0, id: 'hop', t: 'Vật trong hộp ba mặt phẳng'},
  {c: 0, id: 'chieu', t: 'Chiếu từng hướng A, B, C'},
  {c: 0, id: 'trai', t: 'Trải phẳng thành bản vẽ',
    ask: {q: 'Theo TCVN, sau khi trải phẳng, hình chiếu bằng nằm ở đâu?', o: ['Trên hình chiếu đứng', 'Dưới hình chiếu đứng', 'Bên trái hình chiếu đứng'], a: 1, e: 'P₂ quay xuống dưới quanh trục Ox, nên hình chiếu bằng nằm ngay dưới hình chiếu đứng.'}},
  {c: 0, id: 'huong', t: 'Chọn hướng chiếu chính'},
  {c: 1, id: 'lienket', t: 'Nét nào của cạnh nào?'},
  {c: 1, id: 'giong', t: 'Gióng hàng dài, rộng, cao'},
  {c: 1, id: 'khuat', t: 'Nét đứt này của chi tiết nào?',
    ask: {q: 'Cạnh bị che khuất được vẽ bằng nét gì?', o: ['Nét liền đậm', 'Nét đứt', 'Nét gạch chấm'], a: 1, e: 'Cạnh khuất vẽ bằng nét đứt; nét gạch chấm dành cho đường tâm, trục đối xứng.'}},
  {c: 2, id: 'xuong', t: 'Xưởng ghép khối'},
  {c: 2, id: 'phoi', t: 'Xưởng gia công phôi thép ảo',
    ask: {q: 'Lỗ khoan tịt (không xuyên thủng) từ mặt trên xuống được biểu diễn thế nào trên hình chiếu đứng?', o: ['Không vẽ gì', 'Hai nét đứt song song dừng lại ở đáy lỗ và có đường tâm gạch chấm', 'Nét liền đậm suốt chiều cao'], a: 1, e: 'Thành lỗ và đáy lỗ nằm khuất trong phôi thép nên vẽ bằng nét đứt dừng tại chiều sâu khoan, kèm đường trục tâm gạch chấm mảnh.'}},
  {c: 3, id: 'thuthach', t: '12 Thử thách có Gia sư'},
  {c: 3, id: 'kichthuoc', t: 'Thẩm định ghi kích thước TCVN',
    ask: {q: 'Theo TCVN, đường tròn lỗ khoan trọn vòng (360°) phải ghi kí hiệu nào trước con số kích thước?', o: ['R', 'Ø', 'Không ghi kí hiệu'], a: 1, e: 'Mọi đường tròn hoặc mặt trụ tròn đầy đủ ghi kí hiệu đường kính Ø; chỉ cung tròn mới ghi bán kính R.'}},
  {c: 4, id: 'trucdo', t: 'Hình chiếu trục đo TCVN',
    ask: {q: 'Trong hình chiếu trục đo xiên góc cân (Cabinet), hệ số biến dạng theo trục chiều rộng O\'Y\' (nghiêng 45°) bằng bao nhiêu?', o: ['q = 1', 'q = 0,5', 'q = 2'], a: 1, e: 'Xiên góc cân giữ nguyên mặt đứng (p = r = 1) nhưng bắt buộc co ngắn một nửa theo chiều sâu (q = 0,5) để hình không bị trông dài giả tạo.'}},
  {c: 4, id: 'nhap3d', t: 'Nhập vật 3D → Sinh 3 hình chiếu'},
  {c: 4, id: 'suyluan', t: 'Quét ảnh / Vẽ 2D → Suy ra vật 3D'},
  {c: 5, id: 'daocat', t: 'Dao cắt ảo · Hình cắt A–A',
    ask: {q: 'Điểm khác nhau giữa Mặt cắt và Hình cắt là gì?', o: ['Không khác nhau', 'Mặt cắt chỉ vẽ phần tiếp xúc mặt phẳng cắt; Hình cắt vẽ thêm các đường bao thấy phía sau mặt phẳng cắt', 'Hình cắt không gạch gạch 45°'], a: 1, e: 'Theo TCVN, Mặt cắt chỉ biểu diễn thiết diện bị cắt; Hình cắt biểu diễn cả mặt cắt và phần vật thể còn lại phía sau.'}},
  {c: 5, id: 'in3d', t: 'Cắt lớp Z-Slicer & Đầu phun In 3D'},
  {c: 6, id: 'taode', t: 'Giáo viên tạo đề · Xuất PDF A4 & QR'},
  {c: 6, id: 'dautruong', t: 'Đấu trường cả lớp qua Mã QR'},
  {c: 6, id: 'tongket', t: 'Tổng kết'},
];

export const CHANG = ['Khám phá', 'Đọc bản vẽ', 'Xưởng & Phôi', 'Thử thách & TCVN', 'Trục đo & 2D⇄3D', 'Dao cắt & In 3D', 'Đề A4 & Đấu trường'];
export const firstOf = (c) => STEPS.findIndex((s) => s.c === c);
export const stepIdx = (id) => STEPS.findIndex((s) => s.id === id);

export const STEP_PINS = {
  hop:       {doNow: 'Nhấn giữ chuột trên khung 3D bên trái kéo qua lại để xoay quan sát vật và 3 mặt phẳng P₁, P₂, P₃.', p3d: 'Kéo chuột để xoay · Lăn chuột phóng to', p2d: 'Xem trước mờ bố cục 3 hình chiếu trên tờ A4'},
  chieu:     {doNow: 'Bấm lần lượt 3 nút "Đèn A", "Đèn B", "Đèn C" bên dưới để chiếu tia vuông góc lên 3 mặt phẳng.', p3d: 'Xem chùm tia chiếu vuông góc chạy vào P₁, P₂, P₃', p2d: 'Hình chiếu Đứng, Bằng, Cạnh hiện dần khi bật đèn'},
  trai:      {doNow: 'Kéo tay nắm đen ở mép mặt phẳng P₂ xuống dưới (hoặc bấm nút "Trải phẳng giúp em") để mở hộp 90°.', p3d: 'Kéo tay nắm đen để mở P₂ và P₃ ra phẳng 90°', p2d: 'Đối chiếu vị trí Bằng (dưới) và Cạnh (phải)'},
  huong:     {doNow: 'Bấm "↻ Xoay quanh trục đứng" hoặc "⤵ Lật về phía trước" để tìm tư thế có điểm độ rõ cao nhất.', p3d: 'Quan sát tư thế vật 3D khi đổi hướng nhìn chính', p2d: 'So sánh số nét thấy (đậm) và nét khuất (đứt)'},
  lienket:   {doNow: 'Chạm hoặc rê chuột vào bất kỳ nét nào trên tờ A4 bên phải để thấy cạnh 3D tạo ra nét đó sáng màu cam!', p3d: 'Cạnh tương ứng sáng cam (cũng có thể chạm vào đây)', p2d: 'Chạm vào một nét liền hoặc nét đứt trên tờ A4'},
  giong:     {doNow: 'Đưa chuột rà qua một góc đỉnh trên tờ A4 bên phải để xem đường gióng Dài – Rộng – Cao và tia 45°.', p3d: 'Đối chiếu kích thước bao Dài × Rộng × Cao', p2d: 'Rê chuột vào đỉnh hình chiếu để hiện đường gióng cam'},
  khuat:     {doNow: 'Nhìn nét đứt đang nhấp nháy cam trên tờ A4, sau đó bấm đúng vào cạnh khuất đó trên vật 3D bên trái.', p3d: 'Chạm vào cạnh bên trong vật tạo ra nét nhấp nháy', p2d: 'Xem nét đứt đang nhấp nháy cam ở hình chiếu nào'},
  xuong:     {doNow: 'Bấm lên bàn kẻ ô bên trái để đặt khối 20 mm (bấm lên mặt khối để chồng cao; giữ Shift + bấm để gỡ).', p3d: 'Bấm đặt khối · Shift + bấm để gỡ khối', p2d: '3 hình chiếu tự động vẽ theo khối vừa ghép'},
  phoi:      {doNow: 'Bấm bật/tắt các nút nguyên công cơ khí bên dưới (Phay bậc, Vát 45°, Khoan lỗ tịt…) để gia công phôi thép.', p3d: 'Phôi thép 3D biến đổi tức thì theo nguyên công', p2d: 'Quan sát nét đứt đáy lỗ tịt và đường tâm gạch chấm'},
  thuthach:  {doNow: 'Đọc yêu cầu của thử thách đang chọn (Vẽ trên lưới chấm A4 / Chạm nét sai / Ghép khối) rồi bấm "Kiểm tra".', p3d: 'Xoay vật 3D để soi kĩ các mặt bị che khuất', p2d: 'Làm bài trực tiếp hoặc đối chiếu đề trên tờ A4'},
  kichthuoc: {doNow: 'Chạm trực tiếp vào các con số trên tờ A4 để tắt kích thước thừa/sai hoặc đổi kí hiệu Ø, rồi bấm "Thẩm định".', p3d: 'Vật mẫu Giá chữ L có hai lỗ tròn Ø20 và Ø18', p2d: 'Chạm vào từng con số kích thước để bật/tắt/đổi Ø'},
  trucdo:    {doNow: 'Bấm chuyển đổi giữa "Vuông góc đều (120°)" và "Xiên góc cân (q=0,5)" rồi quan sát góc phải dưới tờ A4.', p3d: 'Mô hình 3D thật để đối chiếu tỉ lệ chiều sâu', p2d: 'Xem hình chiếu trục đo đính kèm trên khung tên'},
  nhap3d:    {doNow: 'Kéo thả file mô hình 3D (.stl, .obj, .glb) vào màn hình — hoặc bấm "⚡ Thử xuất & đọc lại STL" để xem ngay!', p3d: 'Mô hình 3D nhập từ ngoài (Tinkercad, CAD…)', p2d: 'Máy tự tính 3 hình chiếu Đứng – Bằng – Cạnh'},
  suyluan:   {doNow: 'Bấm "📷 Quét ảnh bản vẽ" (hoặc "⚡ Thử quét ảnh chụp mẫu") — hay tự kéo vẽ nét trên 3 lưới chấm bên phải!', p3d: 'Khối 3D tự động được suy luận và dựng tại đây', p2d: 'Kéo vẽ nét liền/nét đứt trên 3 lưới hoặc thả ảnh chụp'},
  daocat:    {doNow: 'Kéo thanh trượt "Vị trí dao cắt" qua lại để xẻ đôi vật thể và xem phần đặc hiện gạch nghiêng 45°.', p3d: 'Tấm dao cam cắt mở lộ các lỗ khuất bên trong', p2d: 'Hình cắt A–A / B–B / C–C cập nhật trực tiếp'},
  in3d:      {doNow: 'Bấm "▶ Chạy đầu in 3D" hoặc kéo thanh trượt tiến độ để xem đầu phun đắp từng lớp nhựa từ đáy lên đỉnh.', p3d: 'Đầu phun đồng chạy đắp thành bao & ruột ±45°', p2d: 'Bản đồ 12 lát cắt ngang theo từng độ cao h (mm)'},
  taode:     {doNow: 'Chọn mẫu khối (hoặc tự sửa trên bàn kính), điền tên lớp rồi bấm "🖨️ Xuất Phiếu A4 + Đáp án (PDF)".', p3d: 'Chỉnh sửa khối đề bài ngay trên bàn kính', p2d: 'Xem trước bản vẽ 3 hình chiếu của đề kiểm tra'},
  dautruong: {doNow: 'Cho học sinh quét Mã QR vào thi trực tiếp — hoặc bấm "🤖 Diễn tập 5 học sinh nộp bài" để xem thử ngay!', p3d: 'Màn hình máy chiếu điều hành của Giáo viên', p2d: 'Bấm "📱 Phóng to QR" để chiếu to giữa lớp'},
  tongket:   {doNow: 'Xem lại 3 quy tắc cốt lõi và số sao đạt được, hoặc bấm chọn bất kỳ chặng nào phía trên để thực hành tiếp.', p3d: 'Hộp chiếu đã mở phẳng hoàn toàn 90°', p2d: 'Bản vẽ kĩ thuật A4 hoàn chỉnh chuẩn TCVN'},
};
