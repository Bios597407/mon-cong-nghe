// Phim hướng dẫn trong từng bài: nút trên thanh đầu trang, khung xem phim, mục lục nhảy đúng bước đang học.
// Thêm phim cho một bài: đặt tệp phim/<bài>.mp4 (mã hoá có faststart) và phim/<bài>.jpg, rồi thêm một mục vào PHIM.
// chuong: [giây bắt đầu, tên, số bước trong bài hoặc 0]
(() => {
  const PHIM = {
    'hinh-chieu-vuong-goc': {ten: 'Phương pháp hình chiếu vuông góc', dai: 727.8, mb: 32, v: 1, chuong: [
      [0, 'Mở đầu', 0], [18.97, 'Vật trong hộp ba mặt phẳng', 1], [58.07, 'Chiếu từng hướng A, B, C', 2], [80.5, 'Trải phẳng thành bản vẽ', 3], [102.43, 'Chọn hướng chiếu chính', 4],
      [118.87, 'Nét nào của cạnh nào?', 5], [139.23, 'Gióng hàng dài, rộng, cao', 6], [168.67, 'Nét đứt này của chi tiết nào?', 7], [184.07, 'Xưởng ghép khối', 8], [204.93, 'Xưởng gia công phôi thép ảo', 9],
      [230.83, '12 thử thách có Gia sư', 10], [267.6, 'Thẩm định ghi kích thước', 11], [311.27, 'Hình chiếu trục đo', 12], [340.27, 'Nhập vật 3D, sinh ba hình chiếu', 13], [358.67, 'Từ bản vẽ suy ra vật 3D', 14],
      [387.4, 'Dao cắt ảo, hình cắt A–A', 15], [412.7, 'Cắt lớp và in 3D', 16], [436.83, 'Thầy cô tạo đề', 17], [462.83, 'Đấu trường cả lớp', 18], [487.47, 'Tổng kết', 19],
      [511.23, 'Công cụ khi lên lớp', 0], [540.7, 'Màn hình giáo viên', 0],
      [559.7, 'Lớp học AR: bật camera', 0], [585.47, 'Lớp học AR: bấm, xoay, phóng bằng tay', 0], [610.67, 'Lớp học AR: chiếu và trải phẳng bằng tay', 0], [634.87, 'Lớp học AR: cắt vật và ghép khối bằng tay', 0], [658, 'Lớp học AR: ra lệnh bằng giọng nói', 0], [688.47, 'Lớp học AR: đố lớp, cài đặt, đổi phòng', 0]]},
    'vat-lieu-co-khi': {ten: 'Vật liệu cơ khí và vật liệu mới', dai: 490.5, mb: 31, v: 1, chuong: [
      [0, 'Mở đầu', 0], [18.57, 'Kéo gang xám và thép C45', 1], [63.47, 'Cây phân loại và đổi mẫu', 1], [93.67, 'Búa rèn', 2], [126.53, 'Ăn mòn trong buồng phun muối', 3],
      [161.9, 'Nhựa dẻo, nhựa rắn và cao su', 4], [199.83, 'Vật liệu mới: nhớ hình, biến thiên, nano, composite', 5], [231.8, 'Giám định mù', 6], [262.03, 'Bài toán kỹ sư và phiếu A4', 6],
      [284.13, 'Nút Sự cố đố lớp', 0], [300.43, 'Soi máy 3D và hồ sơ chi tiết', 0], [325.37, 'Công cụ khi lên lớp', 0], [346.8, 'Màn hình giáo viên', 0],
      [365.93, 'Lớp học AR: bật camera', 0], [385.43, 'Lớp học AR: bấm, xoay, phóng bằng tay', 0], [406.67, 'Lớp học AR: tự tay kéo đứt và đập búa', 0], [421.13, 'Lớp học AR: uốn dây nhớ hình rồi đun nước', 0], [435.17, 'Lớp học AR: ra lệnh bằng giọng nói', 0], [459.83, 'Lớp học AR: đố lớp, cài đặt, đổi phòng', 0]]},
    'gia-cong-co-khi': {ten: 'Gia công cơ khí và quy trình mặt bích', dai: 487.9, mb: 31, v: 1, chuong: [
      [0, 'Mở đầu', 0], [20.8, 'Đối sánh tiện và phay', 1], [43.07, 'Trạm tiện: tiện trụ, tiện côn, khoả mặt', 1], [67.7, 'Trạm phay', 1], [91.63, 'Khoan đứng', 2],
      [118.6, 'Đúc khuôn cát', 3], [136.4, 'Rèn tự do và rèn khuôn', 3], [153.6, 'Hàn năm kiểu mối', 3], [183.2, 'Mặt bích, gá lần 1', 4], [211.53, 'Mặt bích, đảo đầu và khoan lỗ', 5],
      [246.27, 'Bốn lỗi phế phẩm', 6], [276.13, 'Câu hỏi kỹ sư và phiếu A4', 6], [291.37, 'Soi máy 3D và hồ sơ chi tiết', 0], [312.07, 'Công cụ khi lên lớp', 0], [338.03, 'Màn hình giáo viên', 0],
      [357.43, 'Lớp học AR: bật camera', 0], [377.1, 'Lớp học AR: bấm, xoay, phóng bằng tay', 0], [398.07, 'Lớp học AR: tự tay tiện và khoan', 0], [415.23, 'Lớp học AR: mặt bích và que hàn', 0], [432.07, 'Lớp học AR: ra lệnh bằng giọng nói', 0], [457.03, 'Lớp học AR: đố lớp, cài đặt, đổi phòng', 0]]},
    'day-chuyen-tu-dong': {ten: 'Sản xuất cơ khí tự động', dai: 460.5, mb: 27, v: 1, chuong: [
      [0, 'Mở đầu', 0], [20, 'Tuyến sản xuất năm giai đoạn', 1], [47.5, 'Loại phế phẩm và sơ đồ sản xuất', 1], [70.2, 'Cam phẳng và cam trụ', 2], [106.6, 'Robot, máy CNC và xe AGV', 3],
      [139.6, 'Tự động cứng hay tự động mềm', 4], [169.77, 'Nhà máy thông minh', 5], [209.97, 'An toàn khi làm việc với robot', 6], [239.77, 'Bảng chỉnh, câu hỏi kỹ sư và phiếu A4', 6],
      [256.3, 'Nút Sự cố đố lớp', 0], [268.27, 'Soi máy 3D và hồ sơ chi tiết', 0], [287.97, 'Công cụ khi lên lớp', 0], [313.53, 'Màn hình giáo viên', 0],
      [333, 'Lớp học AR: bật camera', 0], [352.3, 'Lớp học AR: bấm, xoay, phóng bằng tay', 0], [373.77, 'Lớp học AR: quay cam và chạy robot bằng tay', 0], [390.33, 'Lớp học AR: thử rèm quang an toàn', 0], [404.97, 'Lớp học AR: ra lệnh bằng giọng nói', 0], [430.4, 'Lớp học AR: đố lớp, cài đặt, đổi phòng', 0]]},
    'dong-co-4-ki': {ten: 'Động cơ xăng 4 kì', dai: 521.1, mb: 26, v: 1, chuong: [
      [0, 'Mở đầu', 0], [20.27, 'Cấu tạo chung', 1], [40.37, 'Điểm chết và hành trình', 2], [64.3, 'Bốn kì của động cơ', 2], [90.83, 'Đĩa bốn kì và các đồ thị', 2],
      [115.07, 'Trục cam quay bằng nửa trục khuỷu', 3], [135.83, 'Pha phối khí thực tế', 4], [156.77, 'Kích nổ, tỉ số nén và tắt bugi', 4], [180.9, 'Hai cơ cấu', 5], [195.87, 'Năm hệ thống', 5],
      [221.1, 'Lắp ráp 15 cụm', 5], [255.53, 'Câu hỏi và phiếu A4', 6], [268.2, 'Xoay, nhìn xuyên và bật tắt nhãn', 0], [280.13, 'Công cụ khi lên lớp', 0], [298.77, 'Màn hình giáo viên', 0],
      [317.93, 'Lớp học AR: bật camera', 0], [336.97, 'Lớp học AR: bấm, xoay, phóng bằng tay', 0], [358.13, 'Lớp học AR: quay trục khuỷu bằng tay', 0], [368.87, 'Lớp học AR: ra lệnh bằng giọng nói', 0], [393.83, 'Lớp học AR: đố lớp, cài đặt, đổi phòng', 0],
      [412.4, 'Cầm động cơ bằng tay: mở trang', 0], [421.47, 'Cầm động cơ bằng tay: thao tác tự do', 0], [467.1, 'Cầm động cơ bằng tay: dạy cả tiết 5 pha', 0]]},
    'he-thong-dong-co': {ten: 'Hệ thống động cơ', dai: 564.7, mb: 42, v: 1, chuong: [
      [0, 'Mở đầu', 0], [20.5, 'Hệ thống cơ khí động lực', 1], [41.5, 'Máy phát điện và bộ điều tốc', 1], [67.33, 'Động cơ xăng 2 kì', 2], [95.03, 'Động cơ Diesel 4 kì', 2],
      [121.87, 'Xupap treo và xupap đặt', 2], [145.07, 'Bôi trơn cưỡng bức', 3], [179.73, 'Làm mát bằng nước, bằng gió', 4], [213.13, 'Bộ chế hoà khí và phun xăng điện tử', 5], [243.03, 'Diesel tích áp Common Rail', 5],
      [265.07, 'Khởi động bằng động cơ điện', 6], [297.6, 'Đánh lửa điện tử và bộ chia điện', 6], [329, 'Xử lí khí thải Diesel', 6], [360.8, 'Băng ghi, câu hỏi và phiếu A4', 0], [379.43, 'Nút Sự cố đố lớp', 0],
      [391.3, 'Soi máy 3D và hồ sơ chi tiết', 0], [413.8, 'Công cụ khi lên lớp', 0], [434.73, 'Màn hình giáo viên', 0], [453.57, 'Lớp học AR: bật camera', 0], [472.3, 'Lớp học AR: bấm, xoay, phóng bằng tay', 0],
      [493.37, 'Lớp học AR: tự tay quay máy, chỉnh van', 0], [510.33, 'Lớp học AR: ra lệnh bằng giọng nói', 0], [535.83, 'Lớp học AR: đố lớp, cài đặt, đổi phòng', 0]]},
    'he-thong-truyen-luc': {ten: 'Ô tô và hệ thống truyền lực', dai: 532.2, mb: 40, v: 1, chuong: [
      [0, 'Mở đầu', 0], [20.73, 'Cầu sau và cầu trước chủ động', 1], [44.53, 'Động cơ đặt sau, hai cầu, xe điện, xe máy', 1], [73.9, 'Li hợp ma sát', 2], [107.43, 'Hộp số ba trục', 3],
      [147.1, 'Hộp số hai trục của xe cầu trước', 3], [158.73, 'Trục các-đăng', 4], [186.37, 'Truyền lực chính và vi sai', 5], [214.5, 'Sa lầy và khoá vi sai', 5], [229.6, 'Thử tải leo dốc', 6],
      [255.17, 'Hộp số tự động', 6], [268.57, 'Băng ghi, câu hỏi và phiếu A4', 0], [288.93, 'Nút Sự cố đố lớp', 0], [299.2, 'Soi máy 3D và hồ sơ chi tiết', 0], [321.1, 'Công cụ khi lên lớp', 0],
      [342.03, 'Màn hình giáo viên', 0], [360.87, 'Lớp học AR: bật camera', 0], [379.67, 'Lớp học AR: bấm, xoay, phóng bằng tay', 0], [400.3, 'Lớp học AR: tự tay đạp li hợp, kéo các-đăng', 0], [414.83, 'Lớp học AR: ra lệnh bằng giọng nói', 0],
      [439.53, 'Lớp học AR: đố lớp, cài đặt, đổi phòng', 0], [458.13, 'Gạt số bằng hai tay: mở trang', 0], [467.07, 'Gạt số bằng hai tay: đạp li hợp, vào số', 0], [494.93, 'Gạt số bằng hai tay: câu hỏi cho lớp', 0]]},
    'khung-gam-an-toan': {ten: 'Khung gầm, trang bị điện và an toàn ô tô', dai: 557.5, mb: 36, v: 1, chuong: [
      [0, 'Mở đầu', 0], [22.33, 'Lốp không săm 7 lớp', 1], [48.33, 'Vành xe tải và đảo lốp', 1], [59.9, 'Treo độc lập và treo phụ thuộc', 2], [90.1, 'Giảm chấn ống kép', 2],
      [110.63, 'Lái trợ lực thủy lực', 3], [132.17, 'Hình thang lái, tâm quay O', 3], [152.9, 'Phanh dầu hai dòng', 4], [183.9, 'Phanh tang trống và phanh đỗ', 4], [193.47, 'Phanh khí nén xe tải', 5],
      [217.57, 'Chống bó cứng phanh ABS', 5], [246.1, 'Mạch điện và đề máy', 6], [271.27, 'Đèn xe và bảng đèn báo', 6], [296.97, 'Dây đai và túi khí', 6], [322.07, 'Khoảng cách 50 mét và đổ đèo', 6],
      [356.87, 'Băng ghi, câu hỏi và phiếu A4', 0], [378.47, 'Nút Sự cố đố lớp', 0], [388.8, 'Soi máy 3D và hồ sơ chi tiết', 0], [407.3, 'Công cụ khi lên lớp', 0], [428.73, 'Màn hình giáo viên', 0],
      [447.9, 'Lớp học AR: bật camera', 0], [466.9, 'Lớp học AR: bấm, xoay, phóng bằng tay', 0], [488.03, 'Lớp học AR: tự tay đạp phanh', 0], [503.23, 'Lớp học AR: ra lệnh bằng giọng nói', 0], [528.4, 'Lớp học AR: đố lớp, cài đặt, đổi phòng', 0]]},
    'chuyen-de-co-khi': {ten: 'Chuyên đề: thủy lực, CNC và in 3D', dai: 440.5, mb: 26, v: 1, chuong: [
      [0, 'Mở đầu', 0], [23.37, 'Tay gắp thủy lực', 1], [47.13, 'Lợi lực, thiệt đường đi', 1], [66.33, 'Sát khuẩn đạp chân', 2], [91.1, 'Phay CNC, thay dao tự động', 3],
      [108.4, 'Phay rãnh và điều khiển kín', 3], [134.6, 'Tiện CNC', 4], [165.77, 'In 3D đùn sợi FDM', 5], [200, 'In 3D bằng nhựa lỏng SLA', 5], [216.5, 'In 3D bằng bột SLS', 6],
      [236.83, 'Băng ghi, câu hỏi và phiếu A4', 0], [259.33, 'Nút Tình huống đố lớp', 0], [270.7, 'Soi máy 3D và hồ sơ chi tiết', 0], [289.77, 'Công cụ khi lên lớp', 0], [310.67, 'Màn hình giáo viên', 0],
      [329.73, 'Lớp học AR: bật camera', 0], [348.57, 'Lớp học AR: bấm, xoay, phóng bằng tay', 0], [369.17, 'Lớp học AR: tự tay điều khiển máy', 0], [386.6, 'Lớp học AR: ra lệnh bằng giọng nói', 0], [411.27, 'Lớp học AR: đố lớp, cài đặt, đổi phòng', 0]]},
  };
  const D = document, slug = (location.pathname.match(/\/cong-nghe\/([^/]+)/) || [])[1] || '', P = PHIM[slug];
  if (!P) return;
  const ROOT = D.currentScript.src.replace(/phim\/vtt-phim\.js.*$/, ''), TEP = `${ROOT}phim/${slug}.mp4?v=${P.v}`, C = P.chuong;
  const CSS = `
#phimOpen{height:40px;padding:0 14px;margin-right:8px;border-radius:10px;border:1.5px solid #141416;background:#fff;color:#141416;font:700 14px/1 var(--bg-font,system-ui,sans-serif);cursor:pointer;white-space:nowrap;flex:none}
#phimOpen:hover{background:#eef2f7}#phimOpen:active{background:#dfe6ef}
#phimOpen.noi{position:fixed;right:14px;bottom:62px;z-index:60}
html[data-ar] #phimOpen{display:none}
#phim{width:100%;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#10151d;color:#fff;font-family:var(--bg-font,system-ui,sans-serif);overflow:hidden}
#phim::backdrop{background:#10151d}
#phim[open]{display:grid;grid-template:"d d" 60px "v m" minmax(0,1fr) "n m" auto / minmax(0,1fr) 372px}
#phim *{box-sizing:border-box}#phim i{font-style:normal}
#phim header{grid-area:d;display:flex;align-items:center;gap:12px;padding:0 12px 0 20px;border-bottom:1px solid rgba(255,255,255,.16)}
#phim h2{margin:0;font-size:18px;line-height:1.25;font-weight:700;color:#fff;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#phim button,#phim a.nut{font:600 15px/1.2 var(--bg-font,system-ui,sans-serif);cursor:pointer;color:#fff}
#phim .nut{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid rgba(255,255,255,.24);background:#1d2530;text-decoration:none;white-space:nowrap}
#phim .nut:hover{background:#2a3442}#phim .nut:active{background:#354153}
#phim .nut.chinh{background:#fff;color:#10151d;border-color:#fff}#phim .nut.chinh:hover{background:#e6ebf2}
#phim :focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
#phim .khung{grid-area:v;position:relative;min-height:0;background:#000;display:flex;align-items:center;justify-content:center}
#phim video{width:100%;height:100%;object-fit:contain;display:block;background:#000}
#phim .loi{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;background:#10151d;font-size:17px;line-height:1.5}
#phim .loi.on{display:flex}#phim .loi p{margin:0;max-width:44ch}
#phim .chan{grid-area:n;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 20px;border-top:1px solid rgba(255,255,255,.16)}
#phim .dang{flex:1 1 220px;min-width:0;font-size:15px;line-height:1.4;color:#d5dbe4}#phim .dang b{display:block;color:#fff;font-size:17px}
#phim nav{grid-area:m;min-height:0;overflow:auto;border-left:1px solid rgba(255,255,255,.16);padding:6px 0 20px;overscroll-behavior:contain}
#phim nav h3{margin:0;padding:16px 20px 6px;font-size:15px;line-height:1.3;font-weight:700;color:#fbbf24}
#phim nav button{display:grid;grid-template-columns:28px 1fr auto;gap:10px;align-items:baseline;width:100%;min-height:44px;padding:11px 20px;border:0;border-left:4px solid transparent;background:none;text-align:left;font-weight:500;line-height:1.35}
@media (hover:hover){#phim nav button:not([aria-current]):hover{background:#1d2530}}
#phim nav button[aria-current]{background:#263140;border-left-color:#f59e0b;font-weight:700}
#phim nav button .so,#phim nav button .gio{color:#aeb9c7;font-weight:500;font-variant-numeric:tabular-nums}
@media (max-width:900px){
  #phim[open]{grid-template:"d" 56px "v" auto "n" auto "m" minmax(0,1fr) / minmax(0,1fr)}
  #phim i{display:none}#phim .dang{flex-basis:100%}#phim .nut{padding:0 12px}
  #phim header{padding:0 8px 0 14px;gap:8px}#phim h2{font-size:16px}
  #phim .khung{aspect-ratio:16/9;max-height:56vh;width:100%}
  #phim .chan{padding:10px 14px}#phim nav{border-left:0;border-top:1px solid rgba(255,255,255,.16)}#phim nav button,#phim nav h3{padding-left:14px;padding-right:14px}
}
@media (max-width:900px) and (orientation:landscape){#phim[open]{grid-template:"d d" 48px "v m" minmax(0,1fr) "n m" auto / minmax(0,1fr) 270px}#phim .khung{aspect-ratio:auto;max-height:none}#phim .chan{padding:6px 14px}#phim .dang{flex-basis:130px}#phim nav{border-top:0;border-left:1px solid rgba(255,255,255,.16)}}
@media (max-width:760px){#phimOpen i{display:none}#phimOpen{margin-right:4px;padding:0 10px}}`;
  const gio = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const el = (t, a, h) => { const e = D.createElement(t); for (const k in a || {}) e.setAttribute(k, a[k]); if (h != null) e.innerHTML = h; return e; };
  const buocNay = () => { const s = window.BGShell && window.BGShell.state; return s && s.i >= 0 ? s.i + 1 : 1; };
  let box, vid, muc, dang, thu, loi, cu = -1, cho = null;

  function dung() {
    if (box) return;
    const nhom = (ten, loc) => { const a = C.map((c, i) => [c, i]).filter(([c]) => loc(c)); return a.length ? (ten ? `<h3>${ten}</h3>` : '') + a.map(([c, i]) => `<button type="button" data-c="${i}"><span class="so">${c[2] || ''}</span><span>${c[1].replace(/^(?:Lớp học AR|[^:]+ bằng (?:hai )?tay): (.)/, (m, x) => x.toUpperCase())}</span><span class="gio">${gio(c[0])}</span></button>`).join('') : ''; };
    const ar = (c) => c[1].startsWith('Lớp học AR'), tay = (c) => /^[^:]+ bằng (hai )?tay: /.test(c[1]) && !ar(c), dau = C.findIndex((c) => c[2]);
    box = el('dialog', {id: 'phim', 'aria-label': `Phim hướng dẫn: ${P.ten}`}, `
      <header><h2>Phim hướng dẫn<i>: ${P.ten}</i></h2><button type="button" class="nut" data-x>Đóng phim</button></header>
      <div class="khung"><video controls controlslist="nodownload" playsinline preload="metadata" poster="${ROOT}phim/${slug}.jpg?v=${P.v}"></video><div class="loi" role="alert"><p>Chưa tải được phim. Kiểm tra mạng rồi thử lại.</p><button type="button" class="nut chinh" data-lai>Tải lại phim</button></div></div>
      <div class="chan"><div class="dang" aria-live="polite"></div><button type="button" class="nut chinh" data-thu></button></div>
      <nav aria-label="Mục lục phim">${nhom('', (c) => C.indexOf(c) < dau)}${nhom('Các bước của bài', (c) => c[2])}${nhom('Công cụ cho thầy cô', (c) => !c[2] && !ar(c) && !tay(c) && C.indexOf(c) > dau)}${nhom('Lớp học AR', ar)}${nhom((C.find(tay) || ['', ''])[1].split(':')[0], tay)}</nav>`);
    D.body.append(box);
    vid = box.querySelector('video'); muc = [...box.querySelectorAll('[data-c]')]; dang = box.querySelector('.dang'); thu = box.querySelector('[data-thu]'); loi = box.querySelector('.loi');
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-x')) box.close();
      else if (b.dataset.c) toi(+b.dataset.c, true);
      else if (b.hasAttribute('data-lai')) { loi.classList.remove('on'); const t = cho != null ? cho : vid.currentTime; vid.load(); tua(t, true); }
      else if (b.hasAttribute('data-thu')) { const k = C[cu][2]; box.close(); if (k && window.BGShell) window.BGShell.go(k - 1, true); }
    });
    box.addEventListener('close', () => { vid.pause(); const o = D.getElementById('phimOpen'); if (o) o.focus(); });
    vid.addEventListener('timeupdate', () => { if (cho == null) danhdau(chuongLuc(vid.currentTime)); });
    vid.addEventListener('seeked', () => { cho = null; danhdau(chuongLuc(vid.currentTime)); });
    vid.addEventListener('error', () => loi.classList.add('on'));
    vid.addEventListener('loadeddata', () => loi.classList.remove('on'));
    vid.src = TEP;
  }
  const chuongLuc = (t) => { let k = 0; C.forEach((c, i) => { if (t + .15 >= c[0]) k = i; }); return k; };
  function danhdau(i) {
    if (i === cu) return; cu = i; const c = C[i];
    muc.forEach((b) => { if (+b.dataset.c === i) { b.setAttribute('aria-current', 'true'); const n = b.parentElement, y = b.offsetTop - n.offsetTop; if (y < n.scrollTop + 40 || y + b.offsetHeight > n.scrollTop + n.clientHeight) n.scrollTop = y - n.clientHeight / 3; } else b.removeAttribute('aria-current'); });
    dang.innerHTML = `${c[2] ? 'Bước ' + c[2] : 'Đang xem'}<b>${c[1]}</b>`; thu.hidden = !c[2]; thu.style.display = c[2] ? '' : 'none'; thu.textContent = c[2] ? `Làm thử bước ${c[2]}` : '';
  }
  function tua(t, phat) {
    cho = t; const f = () => { vid.currentTime = t; if (phat) { const p = vid.play(); if (p) p.catch(() => {}); } };
    if (vid.readyState >= 1) f(); else vid.addEventListener('loadedmetadata', f, {once: true});
  }
  const toi = (i, phat) => { danhdau(i); tua(C[i][0] + .05, phat); };
  function mo(phat) {
    dung(); if (box.open) return; const k = buocNay(), i = k > 1 ? C.findIndex((c) => c[2] === k) : 0;
    box.showModal(); cu = -1; toi(Math.max(0, i), phat); box.querySelector('[data-x]').focus();
  }
  // Khi đang xem phim, phím và bút trình chiếu điều khiển phim, không làm nhảy bước của bài phía sau
  addEventListener('keydown', (e) => {
    if (!box || !box.open || e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopImmediatePropagation();
    const k = e.key, nut = e.target.closest && e.target.closest('button,a');
    if (k === 'PageDown' || k === 'PageUp') { e.preventDefault(); const i = cu + (k === 'PageDown' ? 1 : -1); if (C[i]) toi(i, true); }
    else if ((k === 'ArrowRight' || k === 'ArrowLeft') && e.target !== vid) { e.preventDefault(); vid.currentTime = Math.max(0, vid.currentTime + (k === 'ArrowRight' ? 5 : -5)); }
    else if (k === ' ' && !nut && e.target !== vid) { e.preventDefault(); if (vid.paused) vid.play().catch(() => {}); else vid.pause(); }
  }, true);

  D.head.append(Object.assign(el('style', {id: 'phim-css'}), {textContent: CSS}));
  const nut = el('button', {id: 'phimOpen', type: 'button', 'aria-label': 'Phim hướng dẫn', title: `Phim hướng dẫn bài này, ${Math.round(P.dai / 60)} phút`}, 'Phim<i style="font-style:normal"> hướng dẫn</i>'); nut.onclick = () => mo(true);
  let n = 0; const gan = () => {
    const ar = D.getElementById('arOpen'), top = D.querySelector('.bgs-bar');
    if (ar && ar.closest('.bgs-bar')) ar.before(nut);
    else if (n++ < 30) { setTimeout(gan, 150); return; }
    else { const at = top && [...top.querySelectorAll('button')].find((x) => /Lên lớp/.test(x.textContent)); if (at) at.before(nut); else { nut.className = 'noi'; D.body.append(nut); } }
    if (/[?&]phim\b/.test(location.search)) mo(false);
  };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', gan); else gan();
  window.VTT_PHIM = {mo, get dangmo() { return !!(box && box.open); }};
})();
