# MASTER DESIGN SYSTEM — BỘ MÔN CÔNG NGHỆ (GDPT 2018)

> **NGUỒN CHÂN LÍ DUY NHẤT (SOURCE OF TRUTH):** Mọi bài giảng 3D tương tác và cổng học liệu trong kho `MÔN CÔNG NGHỆ` (Công nghệ 10, Chặng 1 → Chặng 6 Công nghệ 11) BẮT BUỘC tuân thủ bộ quy chuẩn này trừ khi có ghi đè riêng trong `design-system/mon-cong-nghe/pages/[slug].md`.
> Sinh từ cơ sở dữ liệu **UI/UX Pro Max v2.5.0** (*Swiss Modernism 2.0 × Classroom STEM Lab* + *Three.js Stack Guidelines* + *Vietnamese Friendly Typography*).

---

## 1. Nhận diện & Phong cách Chủ đạo (Visual Direction)

- **Triết lý:** **Swiss Modernism 2.0 × Classroom STEM Lab** — Bố cục lưới toán học sắc nét, nền sáng kĩ thuật chống chói máy chiếu (`#F4F5F7` / `#F8FAFC`), bản vẽ giấy kem kĩ thuật TCVN (`#FFFDF8`), điểm nhấn tín hiệu cơ khí cam nhiệt (`#E3562A`) và lam kĩ thuật (`#2563EB`).
- **Đối tượng sử dụng thực tế:**
  1. **Máy chiếu & Tivi/Bảng tương tác thông minh trên lớp (khoảng cách nhìn 3m – 8m, phòng sáng đèn):** Hỗ trợ công tắc toàn cục `html[data-chieu]` phóng tỉ lệ chữ `125%` (`--bg-k: 1.25`), tắt `backdrop-filter` để giữ `60 FPS` trên mini-PC/laptop giáo viên, nâng tương phản chữ lên chuẩn **WCAG AAA (`≥ 7:1`)**.
  2. **Máy tính cá nhân & Điện thoại/Máy tính bảng học sinh tự học ở nhà:** Đóng gói offline 100% font `.woff2` và Three.js nội bộ, không phụ thuộc CDN mạng ngoài.

---

## 2. Hệ thống Bảng màu Ngữ nghĩa (Semantic Color Tokens)

| Vai trò | Mã màu | Biến CSS chuẩn | Mục đích sử dụng trong Mô phỏng 3D & Bản vẽ |
|---|---|---|---|
| **Primary Ink** | `#141416` | `--color-foreground` / `--bg-ink` | Tiêu đề chính, nét liền đậm TCVN, nút trạng thái đang bật |
| **Institutional Navy** | `#1E3A5F` | `--color-primary` | Nhấn tiêu đề học thuật, khung thông tin chuyên đề |
| **Interactive Blue** | `#2563EB` | `--color-secondary` / `--bg-focus` | Vòng `:focus-visible`, hướng chiếu đứng A, liên kết hành động |
| **Thermal / Signal Orange** | `#E3562A` | `--color-signal` | Điểm nhấn cơ khí/nhiệt (Kì Cháy – Dãn nở, tia lửa, cảnh báo tải) |
| **Research Amber** | `#B45309` | `--color-accent` | Đường tâm gạch chấm TCVN, chỉ báo chú ý |
| **Page Background** | `#F4F5F7` | `--color-background` | Nền trang tổng thể dịu mắt khi chiếu lâu |
| **Technical Card / Sheet** | `#FFFFFF` / `#FFFDF8` | `--color-card` / `--color-sheet` | Thẻ giao diện trắng sạch & tờ giấy kĩ thuật A4 TCVN |
| **Secondary Ink** | `#475569` | `--color-muted-foreground` | Mô tả phụ, nét đứt khuất TCVN (đảm bảo tương phản `≥ 4.6:1` trên nền sáng) |
| **Semantic Success** | `#15803D` | `--color-ok` | Đạt yêu cầu / Hình chiếu bằng B / An toàn |
| **Semantic Danger** | `#DC2626` | `--color-destructive` | Phá hủy mẫu / Kích nổ động cơ / Dừng khẩn cấp E-Stop |

---

## 3. Hệ thống Chữ viết Offline (Vietnamese & Technical Typography)

- **Font giao diện & bài giảng (`--font-sans` / `--bg-font`):** `'Be Vietnam Pro'` (nhúng trực tiếp `.woff2` đầy đủ dấu tiếng Việt ở 4 độ đậm `400`, `500`, `600`, `700`). **CẤM** dùng font Serif ngoại lai không hỗ trợ dấu tiếng Việt hoặc gọi Google Fonts CDN làm chậm tải offline.
- **Font thông số đo & Telemetry (`--font-mono` / `--bg-mono`):** `'JetBrains Mono'` (`500`, `600`) đi kèm thuộc tính bắt buộc:
  ```css
  font-variant-numeric: tabular-nums;
  ```
  *(Đảm bảo con số góc quay `0° → 720°`, áp suất `bar`, ứng suất `MPa`, tọa độ `mm` đứng yên tuyệt đối không rung giật bố cục ở `60 FPS`).*
- **Quy tắc cỡ chữ tối thiểu trên lớp (Anti-Microtext Law):**
  - **CẤM** dùng cỡ chữ `< 11.5px` cho bất kỳ thông số hay chú thích nào.
  - Nhãn phụ / đơn vị: `12px – 13px` (`font-weight: 600`).
  - Nội dung hướng dẫn / thông số chính: `14px – 15.5px` (`line-height: 1.55`).
  - Khi bật `html[data-chieu]` (Chế độ Máy chiếu): tự động nhân hệ số `--bg-k: 1.25`, chữ đen tuyền `#000000` trên nền `#FFFFFF`.

---

## 4. Chuẩn Tương tác Bảng Thông minh & Accessibility (141 UX Rules)

1. **Vùng chạm cảm ứng (Touch Targets):**
   - Nút hành động chính (`.btn`, `.cv-btn`): `min-height: 44px`, `padding: 0 16px`.
   - Tab chuyển chặng / Nút công cụ phụ (`.cv-tab`, `.cv-util`, `.cv-chip`, `.tag`): `min-height: 36px – 40px` với khoảng cách giữa 2 nút `gap ≥ 6px – 8px` để giáo viên/học sinh thao tác bằng ngón tay hoặc bút cảm ứng trên màn hình lớp học không bấm nhầm.
2. **Điều hướng bàn phím & Focus (`WCAG 2.4.7`):**
   - Mọi `a, button, input, select, summary, [tabindex]` bắt buộc hiện viền rõ `outline: 2px solid #2563EB; outline-offset: 2px` khi `:focus-visible`.
   - Phím tắt giảng dạy nhanh (`1–5` chọn góc nhìn / kì làm việc, `Space` tạm dừng / tiếp tục) không được cướp phím khi đang gõ trong `input` / `textarea`.
3. **Chuẩn WebGL / Three.js Canvas (`stacks/threejs.csv`):**
   - Thẻ `<canvas>` bắt buộc có `role="img"` và `aria-label` tiếng Việt mô tả rõ nội dung mô phỏng 3D + cách xoay/thu phóng.
   - Bắt buộc hỗ trợ cả chuột lẫn cảm ứng đa điểm (`touch-action: none` trên canvas 3D).
   - Tôn trọng `prefers-reduced-motion: reduce` cho các chuyển động trang trí ngoài mô phỏng vật lí.

---

## 5. Chuẩn Kiến trúc Kĩ thuật cho Mọi Mô phỏng 3D Công nghệ

1. **Zero-DOM-Thrashing ở 60 FPS:** Tuyệt đối **CẤM** gán lại `element.innerHTML` toàn khối mỗi khung hình cho kim đồng hồ, đồ thị sống hay bảng telemetry; chỉ khởi tạo SVG một lần và cập nhật thuộc tính (`setAttribute`, `textContent`) trên node con.
2. **Thẻ Giải phẫu Chi tiết Nổi (`.vl-insp` / `inspect`):** Bấm trực tiếp vào bất kỳ cụm chi tiết 3D nào trong cảnh phải làm sáng chi tiết đó và mở bảng thông số kĩ thuật + vai trò cơ khí chuẩn SGK.
3. **Độ chính xác Hình học Cơ khí (`Box3 = 0.0000 mm`):** Mọi chi tiết máy đặt trên sàn/bàn gá hoặc ăn khớp động học phải kiểm toán `THREE.Box3` không lún sàn, không hở khe vô lí.
4. **Giới hạn Mô-đun Sạch:** Mọi file `.js` / `.mjs` viết mới tách mô-đun gọn sạch `≤ 200 dòng`, có bộ test tự động `.mjs` kiểm chứng công thức vật lí/hình học đạt `100%` trước khi đóng gói.
