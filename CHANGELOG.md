# Changelog — Học liệu Mô phỏng 3D Bộ môn Công nghệ (THPT Võ Trường Toản)

Mọi thay đổi quan trọng của kho học liệu `MÔN CÔNG NGHỆ` được ghi nhận tại đây.

## [2026-12-06] — Chuẩn hóa Thương hiệu THPT Võ Trường Toản, Đại tu Chặng 4 & Chuyển Domain Live

### Added
- **Đại tu 3D CAD Cắt dọc Chặng 4 (`f494b58`, `8248baf`):** Dựng lại toàn bộ 6 trạm bằng cụm CAD cắt dọc chuyên sâu (vỏ cắt viền đỏ `makeCutHousing`, mặt bích bu-lông, ống dẫn dòng chảy cong `makeFlowStream`), hệ thống nhãn gióng 3D chống chồng chữ (`callouts_ui.js`, `callouts3d.js`) và mở rộng khung sơ đồ nguyên lí SVG `680×260`.
- **Chuyển tên miền chính thức sang `https://mon-cong-nghe-thpt.netlify.app/` (`3cfecab`):** Cập nhật toàn bộ thẻ `canonical`, `og:image`, fallback mã QR trong `shell/dist/bg-shell.min.js` và 6 script `build.mjs`; rebuild toàn bộ 6 gói HTML và kiểm chứng `8/8` đường dẫn live trả về `HTTP 200`.
- **Hoàn thiện Đợt 1 — Chuẩn Offline & Đối chiếu 5 Sách PDF trên cả 6 Phòng Lab 3D (`d22f3d6`):** Đóng gói nội bộ `shell/vendor/qrcode.js` + `peerjs.min.js` (0 phụ thuộc CDN ngoài), bổ sung `sw.js` lưu đệm Offline 100%, xóa thư mục mồ côi `robotics/` & IP cứng; đồng bộ thanh tab trải dài `clamp()` cho toàn bộ Chặng 1–4, nâng mọi chữ `< 11.5px` lên chuẩn `MASTER.md`, sửa 2 hộp nhãn SVG; bổ sung Thực hành Ê-tô – Dũa nguội – Uốn thanh Ø4mm (Bảng 5.1 Cánh Diều) vào Chặng 1, Rèn tự do & Rèn khuôn 3D/SVG (Hình 7.5–7.6 Cánh Diều) vào Chặng 2, và nâng cấp cơ khí 3D sắc nét (bánh răng ăn khớp thật, lò xo xoắn, ống uốn) kèm Bài 19 Xupap treo/đặt (Hình 19.6–19.7), Làm mát gió (Hình 20.4) & Bộ chế hòa khí (Hình 20.5) vào Chặng 4.
- **Chặng 4 (`cong-nghe/he-thong-dong-co/` — Chương V–VI, Bài 15–20):** Phòng thí nghiệm 3D độc lập số 6 đối chiếu trọn bộ 5 sách PDF chuẩn (*SGK Kết nối tri thức*, *SGK Cánh Diều*, *Sách Cũ* & 2 cuốn *Chuyên đề học tập*): Hệ thống cơ khí động lực (Hình 15.2), Động cơ xăng 2 kì 360° vs Diesel 4 kì 720° (Hình 18.4), Bôi trơn cưỡng bức 14 chi tiết (Hình 20.2), Làm mát tuần hoàn Van hằng nhiệt 3 chế độ 80–95°C (Hình 20.3), Phun xăng EFI & Diesel Common Rail tích áp (KNTT Hình 20.6–20.7 & Cánh Diều Hình 21.4), Khởi động điện 1 chiều & Đánh lửa điện tử CDI/IC (KNTT Hình 20.8, Cánh Diều Hình 22.2–22.3, Sách Cũ Hình 29.2) (`test_systems.mjs` 5/5 PASS, `Box3 = 0,0000 m`, mọi file `≤ 200` dòng).
- **Hệ thống Thiết kế gốc (`design-system/mon-cong-nghe/MASTER.md` & `tokens.css`):** Khóa chuẩn bảng màu kỹ thuật cơ khí, thang chữ, kích thước điểm chạm `≥ 44px` và Chế độ Máy chiếu (`data-chieu` phóng chữ 120%, tương phản cao).
- **Nhận diện chính thức Trường THPT Võ Trường Toản - TP.HCM:**
  - Tạo `/favicon.ico` đa độ phân giải (`16×16, 32×32, 48×48, 64×64`), `design/logo/logo-vtt.png`, `mark.png`, `favicon-32.png`, `apple-touch-icon.png` và cấu hình chống cache `_headers` cho Netlify.
  - Nhúng logo trường trực tiếp vào thanh điều hướng `shell/dist/bg-shell.min.js?v=vtt2026c` và cập nhật nhãn điều hướng thành `← THƯ VIỆN BÀI GIẢNG`.
- **Trang Điều khiển từ xa qua QR (`dieu-khien/index.html`):** Cho phép giáo viên nhập mã 6 ký tự (hoặc quét QR trên bài giảng) để đồng bộ điều khiển các phòng thí nghiệm 3D và Chế độ Máy chiếu qua `BroadcastChannel` / `PeerJS`.
- **Đóng gói & Kiểm thử Động cơ xăng 4 kì (`tools/robotics/dong-co/`):** Bổ sung `charts_hud.js` (Zero-DOM-Thrashing 60fps), `build.mjs`, `test_engine.mjs` (`5/5` nhóm kiểm thử), nút `⏸ DỪNG / ▶ CHẠY`, khóa từng kì 1 chạm và thanh trượt `QUAY TAY ψ (0°–720°)`.
- **Giải phẫu 3D Chặng 2 (`cong-nghe/gia-cong-co-khi/`):** Bổ sung thẻ giải phẫu `.vl-insp` kèm tô sáng chi tiết máy trực tiếp trên mô hình 3D (`setHighlight`, `partAnchor`).

### Fixed
- **Dọn sạch toàn bộ 5 lỗi giao diện & responsive Đợt 1 (`index.html`, `sw.js`, Chặng 1–4 & `hinh-chieu-vuong-goc`):**
  - Mở khóa thanh điều hướng trên mobile `≤ 900px` cho Chặng 1–4 (`*/studio_css.js`): bổ sung `padding-top: calc(var(--bg-bar, 48px) + 8px)` để `.vl-tabs` không bị thanh `.bgs-bar` cố định che khuất.
  - Bật `flex-wrap: wrap; row-gap: 5px` cho `.vl-tabs` / `.cv-tabs` và `.vl-tools` / `.cv-tools` (`hinh-chieu-vuong-goc/main.js`, Chặng 1–4 `studio_css.js`) để không tràn/mất nút công cụ phải trên `1440px`, `1280px` và Chế độ Máy chiếu (`data-chieu`).
  - Khắc phục cắt chữ SVG ở Chặng 1 (`diagrams_mat.js`: neo nhãn `σ–ε` sát mép phải bằng `text-anchor="end"` và đưa chú thích Kim tương 500× vào `foreignObject`), Chặng 2 (`tcvn_drawing.js`: mở `viewBox` `600×338` căn giữa dòng `PPCG1`; `blueprint_panel.js`: rút gọn nhãn góc dao), và Chặng 3 (`diagrams_svg.js`: giãn khoảng dọc & bổ sung mũi tên + chữ `"Đạt"` chuẩn Hình 11.2).
  - Đổi chiều cao `.eyebrow` và `.meta-pill` trang chủ (`index.html`) từ `height: 28px` cố định sang `min-height: 28px` để không cắt chữ khi xuống 2 dòng trên điện thoại `390px`; ẩn nút `🏷️ Nhãn` khi khung 3D Chặng 4 `< 380px` (`callouts_ui.js`) và nâng Service Worker cache lên `vtt-cong-nghe-v2026-3` (`sw.js`).
- **Vá dứt điểm Nhãn 3D Chặng 4 trên màn hình hẹp (`callouts_ui.js`, `studio_css.js`):** Hạ ngưỡng ẩn nhãn từ `580 px` xuống `380 px` và bật chế độ `.compact-call` (`max-width: 144 px`) cho bố cục 3 cột (như laptop `1152×688` / `1280×720`), giữ đủ 5–6 nhãn gióng `0` chồng chữ thay vì ẩn trắng khi `rect.width < 580`.
- **Gắn `ResizeObserver` & tự thích ứng WebGL phần mềm cho Chặng 1–4 (`*/main.js`, `kit/stage.js`):** Thay `setTimeout(40)` một lần bằng `ResizeObserver` + đồng bộ kích thước canvas ngay trước khung hình đầu (`w === rectW`, loại bỏ độ phân giải thô `300×150` lúc mở trang); tự nhận diện software WebGL (`SwiftShader`/`llvmpipe`/`maxSamples === 0`) để không treo/chậm khi khởi tạo trên máy yếu mà vẫn giữ nguyên chất lượng cao trên GPU phần cứng.
- **Chống kẹt cache Service Worker & phá vòng phụ thuộc build (`sw.js`, `kit/shell_blocks.html`, `build.mjs`):** Bump `CACHE` lên `vtt-cong-nghe-v2026-2`, đổi `script`/`style` sang Network-First fallback Cache, tăng `?v=vtt2026d` trên toàn bộ HTML và tách khối dùng chung ra `tools/robotics/kit/shell_blocks.html`.
- **Giữ trải dài đủ chữ hàng nút chặng 1–7 bài Hình chiếu vuông góc (`cong-nghe/hinh-chieu-vuong-goc/`):** Xóa giới hạn ẩn chữ `< 1600px` / `< 1400px` và áp dụng co giãn tỷ lệ `clamp(...)` để cả 7 nút chặng cùng cụm công cụ phải (`Gợi ý`, `Máy yếu`, `Chú giải`) luôn hiển thị trọn vẹn nhãn ở mức zoom 100%.
- **Khôi phục Thanh điều hướng `bg-shell` trên tên miền HTTPS thực tế (`mon-cong-nghe.netlify.app`, nay chuyển sang `mon-cong-nghe-thpt.netlify.app`):** Sửa lỗi vùng chết tạm thời (Temporal Dead Zone — `ReferenceError: Cannot access 'N' before initialization`) tại biến `Mt` trong `shell/dist/bg-shell.min.js?v=vtt2026b` khi chạy ngoài `localhost/127.0.0.1`.
- **Đồng bộ 100% Typography trang chủ (`index.html`):** Tách đủ 8 khối `@font-face` `Be Vietnam Pro` (`400/500/600/700` × `latin` + `vietnamese`) có `unicode-range` chuẩn, chấm dứt lỗi ký tự ASCII rơi về `Segoe UI`; loại bỏ trộn font `JetBrains Mono` và emoji hệ điều hành trên thanh công cụ.
- **Sửa lỗi đè nhãn đỉnh thẻ bài giảng:** Chuyển `.grade` và `.stage-code` từ `position: absolute` sang thanh tiêu đề thẻ `.card-meta` dàn hàng ngang an toàn trên mọi kích thước màn hình.

## [2026-12-05] — Hoàn thiện 3 Chặng Học kì I Công nghệ 11 (Cơ khí chế tạo)

### Added
- **Chặng 1 (`cong-nghe/vat-lieu-co-khi/` — Bài 3–6):** Phòng thí nghiệm Đấu đôi 3D 12 mẫu vật liệu chuẩn 2 bộ SGK, kéo đứt `σ–ε`, Cao su giãn 750%, vật liệu FGM 2000°C, Nitinol nhớ hình 55°C, Cây phân loại, Kim tương 500× và Giám định Mù 9 mẫu (`test_physics.mjs` 6/6 PASS).
- **Chặng 2 (`cong-nghe/gia-cong-co-khi/` — Bài 7–10):** Xưởng gia công 3D 6 trạm (Đúc khuôn cát, Hàn 5 mối hàn, Khoan đứng, Tiện vạn năng, Phay đứng, Quy trình 8 bước gia công Mặt bích Bảng 9.1 & bản vẽ 2D TCVN Hình 9.2) (`test_shop.mjs` 7/7 PASS).
- **Chặng 3 (`cong-nghe/day-chuyen-tu-dong/` — Bài 11–14):** Nhà máy thông minh 4.0 (Quá trình sản xuất 5 giai đoạn & Lắp lẫn, Cơ cấu Cam phẳng/không gian tự thiết kế, Dây chuyền mềm Robot IK `0,000 mm` – CNC – AGV, CPS Digital Twin AI & Rèm quang an toàn) (`test_auto.mjs` 6/6 PASS).

## [2026-12-04] — Phòng Thí nghiệm Hình chiếu vuông góc (Công nghệ 10)

### Added
- **Phương pháp hình chiếu vuông góc (`cong-nghe/hinh-chieu-vuong-goc/` — TCVN 7583):** Hộp 3 mặt phẳng chiếu `P₁–P₂–P₃` mở phẳng 90°, liên kết cạnh `3D ⇄ 2D`, Xưởng gia công phôi thép ảo, Hình chiếu trục đo, Dao cắt `A–A`, Cắt lớp In 3D, Nhập/Xuất `.STL`, Xuất đề A4 & Đấu trường QR (`test_projector.mjs` PASS).
