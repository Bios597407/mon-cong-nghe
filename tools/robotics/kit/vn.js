// Số kiểu Việt Nam: dấu phẩy thập phân, giữ nguyên số hiệu hình (H22.3, H O7.1, Hình 22.6) số chương mục và dấu chấm hàng nghìn (10.000).
export const vn = (s) => String(s).replace(/(?<!(?:H|O|Hình |–)\d{0,2})(?<=\d)\.(?=\d)(?!000(?!\d))/giu, ',').replace(/(?<![\w–-])-(?=\d)/g, '−');
/** Đổi dấu thập phân chỉ trong phần chữ của HTML/SVG, không đụng toạ độ và thuộc tính. */
export const vnHtml = (h) => h.replace(/>([^<]+)</g, (_, t) => `>${vn(t)}<`);
