// Kịch bản một tiết 45 phút, Bài 18 SGK Công nghệ 11 Kết nối tri thức. Bản Thầy Phú Hải đã duyệt ngày 26/12/2026.
// Sửa câu hỏi, đáp án, thời lượng thì chỉ sửa tệp này.
// h: câu hỏi · d: đáp án (không có d = để ngỏ, chưa chốt) · n: nhãn trên đáp án · sgk: chỗ đối chiếu trong sách
// vao/ra: trạng thái máy lúc hỏi và lúc hiện đáp án (tiet_day.js đọc) · psi: góc trục khuỷu
const K1 = 'Kì 1. Nạp, 0° đến 180°', K2 = 'Kì 2. Nén, 180° đến 360°', K3 = 'Kì 3. Cháy, dãn nở, 360° đến 540°', K4 = 'Kì 4. Thải, 540° đến 720°';
export const DIEM = [
  {id: 'pitong', ten: 'Pít-tông trong xi lanh', y: 'Nhận áp lực khí cháy'},
  {id: 'truyen', ten: 'Thanh truyền', y: 'Nối pít-tông với trục khuỷu'},
  {id: 'khuyu', ten: 'Trục khuỷu, bánh đà', y: 'Biến chuyển động lên xuống thành quay, giữ đà'},
  {id: 'xupap', ten: 'Xupap nạp, xupap thải', y: 'Đóng, mở cửa nạp và cửa thải'},
  {id: 'bugi', ten: 'Bugi', y: 'Bật tia lửa điện đốt hoà khí'},
];
export const BANG = [
  ['Nạp', 'ĐCT → ĐCD', 'Mở', 'Đóng', 'Không'], ['Nén', 'ĐCD → ĐCT', 'Đóng', 'Đóng', 'Không'],
  ['Cháy, dãn nở', 'ĐCT → ĐCD', 'Đóng', 'Đóng', 'Có'], ['Thải', 'ĐCD → ĐCT', 'Đóng', 'Mở', 'Không'],
];
export const TEN_KI = ['Nạp', 'Nén', 'Cháy, dãn nở', 'Thải'];
export const LI_DO = ['Kì nạp: xupap nạp mở, pít-tông đi xuống hút hoà khí vào.', 'Kì nén: hai xupap đóng, pít-tông đi lên nén hoà khí.', 'Kì cháy, dãn nở: hai xupap đóng, khí cháy đẩy pít-tông đi xuống.', 'Kì thải: xupap thải mở, pít-tông đi lên đẩy khí cháy ra.'];
export const PHA = [
  {ten: 'Bối cảnh', phut: 5, vo: 'dac', cho: {}, goi: ['', ''], cau: [
    {h: 'Xăng là chất lỏng. Làm sao xăng làm quay được bánh xe?', tuXoay: true},
    {h: 'Xăng cháy ở đâu trong chiếc xe?', d: 'Bên trong xi lanh của động cơ.', tuXoay: true, ra: {vo: 'trong', sang: 'xilanh'}},
    {h: 'Cháy sinh ra nhiệt. Cái gì biến nhiệt thành chuyển động?', ghi: 'Ghi các ý đoán lên bảng, chưa chốt', tuXoay: true},
    {chot: true, h: 'Động cơ đốt trong đốt nhiên liệu ngay trong xi lanh, biến nhiệt năng thành cơ năng trên trục khuỷu.', tuXoay: true},
  ]},
  {ten: 'Tổng quan', phut: 7, vo: 'cat', cho: {}, goi: ['Chỉ ngón trỏ vào số, giữ yên 1 giây', 'Bấm vào số để hiện tên'], cau: [
    {h: 'Bộ phận nào chuyển động lên xuống, bộ phận nào quay?', d: 'Pít-tông chuyển động lên xuống, trục khuỷu quay.', diem: true, vao: {psi: 60}, ra: {chay: true, nhan: 'chuyendong'}},
    {h: 'Vị trí cao nhất và thấp nhất của pít-tông gọi là gì?', d: 'Cao nhất là điểm chết trên (ĐCT), thấp nhất là điểm chết dưới (ĐCD).', sgk: 'Hình 18.2, trang 88', diem: true, vao: {psi: 0}, ra: {nhan: 'dct', psi: 180}},
    {h: 'Pít-tông đi từ điểm chết trên xuống điểm chết dưới thì trục khuỷu quay bao nhiêu?', d: 'Nửa vòng, tức 180°.', diem: true, vao: {psi: 0}, ra: {nhan: 'dct', psi: 180, goc: true}},
  ]},
  {ten: 'Quan sát', phut: 15, vo: 'cat', cho: {quay: true}, soi: true, dongHo: true, goi: ['Chụm ngón vào núm vàng rồi quay trục khuỷu', 'Kéo núm vàng để quay trục khuỷu'], cau: [
    {h: 'Pít-tông đi xuống. Khí sẽ đi vào hay đi ra? Vì sao?', n: K1, d: 'Thể tích tăng, áp suất giảm nên hoà khí bị hút vào.', vao: {psi: 5}, ra: {psi: 95}},
    {h: 'Muốn khí vào được thì cửa nào phải mở?', n: K1, d: 'Cửa nạp mở, cửa thải đóng.', vao: {psi: 5}, ra: {psi: 90}},
    {h: 'Nếu một xupap còn hở thì có nén được không?', n: K2, d: 'Không. Muốn nén được thì cả hai xupap phải đóng kín.', vao: {psi: 185}, ra: {psi: 275}},
    {h: 'Pít-tông đi lên thì thể tích, nhiệt độ và áp suất thay đổi thế nào?', n: K2, d: 'Thể tích giảm, nhiệt độ và áp suất tăng.', sgk: 'Hình 18.1, trang 87', vao: {psi: 185}, ra: {psi: 330}},
    {h: 'Bugi nên bật tia lửa lúc nào?', n: K2, d: 'Cuối kì nén, khi hoà khí đã bị nén chặt.', vao: {psi: 185}, ra: {psi: 356}},
    {h: 'Pít-tông đẩy trục khuỷu, hay trục khuỷu kéo pít-tông?', n: K3, d: 'Khí cháy đẩy pít-tông, pít-tông đẩy trục khuỷu. Đây là kì sinh công.', vao: {psi: 365}, ra: {psi: 455}},
    {h: 'Ba kì còn lại khác kì này ở điểm nào?', n: K3, d: 'Không sinh công. Trục khuỷu quay tiếp nhờ đà của bánh đà.', vao: {psi: 365}, ra: {psi: 455}},
    {h: 'Khí cháy không thoát ra thì chu trình sau có nạp được không?', n: K4, d: 'Không nạp đủ hoà khí mới, nên xupap thải phải mở cho khí cháy ra.', vao: {psi: 545}, ra: {psi: 635}},
    {chot: true, bang: true, h: 'Điền bảng bốn kì vào phiếu.', d: 'Bốn kì ứng với hai vòng quay trục khuỷu, chỉ một kì sinh công.', sgk: 'Hình 18.3, trang 89: gọi tên từng hình, không nhìn mô hình'},
  ]},
  {ten: 'Cấu tạo', phut: 10, vo: 'dac', cho: {bung: true, cum: true}, nut: 'bung', goi: ['Chụm chỗ trống rồi kéo sang phải để bung, sang trái để ráp', 'Bấm Bung ra, rồi kéo từng cụm để xem'], cau: [
    {h: 'Lực đi từ chỗ khí cháy tới trục quay qua những chi tiết nào?', d: 'Pít-tông đẩy thanh truyền, thanh truyền làm quay trục khuỷu.', ghi: 'Hình bung để dễ nhìn, không phải thứ tự tháo máy', ra: {bung: 1, nhan: 'luc'}},
    {h: 'Cái gì ra lệnh cho xupap mở đúng lúc?', d: 'Trục cam, được trục khuỷu kéo quay qua xích cam.', ghi: 'Hình bung để dễ nhìn, không phải thứ tự tháo máy', ra: {xich: true, chay: true}},
    {h: 'Đĩa xích nào lớn hơn, gấp mấy lần? Vì sao?', d: 'Đĩa trục cam lớn gấp đôi, để trục cam quay một vòng khi trục khuỷu quay hai vòng.', vao: {xich: true}, ra: {xich: true, chay: true}},
  ]},
  {ten: 'Tổng hợp', phut: 8, vo: 'cat', cho: {quay: true, bugi: true, bung: true, cum: true}, goi: ['', ''], cau: [
    {h: 'Máy đang dừng ở kì nào? Dựa vào đâu em biết?', d: 'KI', nut: 'viTri', soi: true, chon: true, cho: {}, goi: ['Chỉ ngón trỏ vào ô, giữ yên 1 giây để chọn', 'Bấm vào ô để chọn'], vao: {psi: 'bat'}},
    {h: 'Rút bugi khi máy đang chạy thì chuyện gì xảy ra?', d: 'Mất kì sinh công, máy chậm dần rồi dừng.', nut: 'no', goi: ['Đoán xong thì chụm vào bugi rồi kéo ra', 'Đoán xong thì kéo bugi ra'], cho: {quay: true, bugi: true}, vao: {chay: true}, ra: {rutBugi: true}},
    {h: 'Trục khuỷu quay 6 000 vòng/phút. Mỗi giây có bao nhiêu lần sinh công?', d: '6 000 : 60 = 100 vòng mỗi giây. Hai vòng mới sinh công một lần, nên là 50 lần.', cho: {quay: true}, vao: {psi: 365}},
    {h: 'Lắp nhầm hai đĩa xích bằng nhau thì động cơ có chạy được không?', d: 'Không. Trục cam quay nhanh gấp đôi nên xupap thải mở ngay trong kì nén, xupap nạp mở trong kì cháy, không sinh được công.', cho: {}, vao: {xich: true}, ra: {xich: true}},
    {chot: true, n: 'Trở lại câu hỏi đầu giờ', h: 'Xăng làm quay bánh xe bằng cách nào? Viết một câu rồi nộp phiếu.', cho: {}, vao: {chay: true}},
  ]},
];
