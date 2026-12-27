// Chặng B (Hộp số) của Bài 22 SGK Công nghệ 11 Kết nối tri thức. Câu 4, 5, 6 theo kịch bản Thầy Phú Hải duyệt ngày 27/12/2026.
// Sửa câu hỏi, đáp án thì chỉ sửa tệp này. den: tay số máy tự gài khi hiện đáp án
export const PHUT = 6;
export const CAU = [
  {so: 'Câu 4 trên 8', h: 'Về số 1, trục ra quay nhanh hay chậm hơn động cơ? Sức kéo tăng hay giảm?', d: 'Chậm hơn khoảng 3,7 lần, mô men tăng khoảng 3,7 lần nếu bỏ qua ma sát.', den: '1'},
  {so: 'Câu 5 trên 8', h: 'Ở số 4, mô men có đi qua trục trung gian không?', d: 'Không. Trục vào nối thẳng trục ra, tỉ số truyền bằng 1.', den: '4'},
  {so: 'Câu 6 trên 8', h: 'Động cơ không đổi chiều, vậy số lùi làm trục ra quay ngược nhờ đâu?', d: 'Nhờ thêm một bánh răng trung gian, tức thêm một lần ăn khớp.', den: 'R', lui: true},
  {so: 'Chốt chặng hộp số', h: 'Điền bảng vào phiếu.', d: 'Tay số càng thấp thì trục ra càng chậm và sức kéo càng lớn.', bang: true},
];
export const BANG = [['N', 'Không truyền', 'Không được kéo', 'Không có'], ['1', '3,7', 'Khoảng 540', 'Cùng chiều'], ['4', '1', '2 000', 'Cùng chiều'], ['R', '3,1', 'Khoảng 650', 'Ngược chiều']];
