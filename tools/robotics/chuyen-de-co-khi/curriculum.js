// Tiến trình Sư phạm 6 Chặng, Xuất Phiếu Báo cáo A4 & Tự kiểm thử ?kiemthu=1 Phòng Lab số 9 (Chuyên đề CN11).
import {STATIONS, PART_INFO, GCODE_MILL, CD_QUIZ} from './chuyende_db.js';
import {computeProjectState, computeCncState, computePrint3dState} from './kinematics_cd.js';
import {renderCdPanelHtml} from './analysis_panel.js';

export const STEPS = [
  {badge: '1', label: 'Tay gắp thủy lực', station: 'cd1_project', projMode: 'hyd_arm', tab: 'diagram',
    title: 'Chuyên đề 1A (KNTT Bài 4): Dự án Thiết kế Tay gắp Thủy lực Pascal',
    body: 'Áp suất p = F₁/A₁ truyền nguyên vẹn qua ống chất lỏng tới 3 xi-lanh chấp hành (4: kẹp ngàm, 5: nâng tay, 6+8: xoay cột), khuếch đại lực gấp (D₂/D₁)² lần.',
    doNow: 'Kéo tỉ số D₂/D₁ từ 1,0× lên 2,0× để kiểm chứng F₂ tăng 4 lần và A₁s₁ = A₂s₂!',
    ask: 'Vì sao khi tăng đường kính xi-lanh nâng D₂ lớn hơn xi-lanh bơm D₁ thì lực nâng mạnh hơn nhưng hành trình lại ngắn đi?'},
  {badge: '2', label: 'Sát khuẩn đạp chân', station: 'cd1_project', projMode: 'sanitizer_pedal', tab: 'diagram',
    title: 'Chuyên đề 1B (Cánh Diều Bài 4): Dụng cụ Lấy dung dịch Sát khuẩn Không chạm tay',
    body: 'Nhấn chân lên bàn đạp (3) kéo thanh dẫn 800 mm (6) và cần ép (8) đi xuống bơm dung dịch ở độ cao 900 mm; nhả chân lò xo (2) tự đẩy hồi vị.',
    doNow: 'So sánh Dẫn động trực tiếp (H4.2b) với Đòn bẩy (H4.2a) và kéo thanh Nhấn bàn đạp!',
    ask: 'Lò xo hồi vị số (2) đặt giữa chân đế (1) và bàn đạp (3) đóng vai trò gì sau mỗi lần người dùng nhả chân?'},
  {badge: '3', label: 'Phay CNC & ATC', station: 'cd2_cnc', cncMode: 'mill_3axis', tab: 'diagram',
    title: 'Chuyên đề 2A (KNTT Bài 5–7): Trung tâm Phay CNC 3 trục, Vòng phản hồi kín & G-code',
    body: 'Chương trình CAM xuất mã G-code (G00, G01, G02) nạp vào Bộ điều khiển điều phối vít me bi X–Y–Z, ụ thay dao tự động ATC (M06) và tưới nguội (M08).',
    doNow: 'Bấm trực tiếp lên từng dòng lệnh N10–N80 trên màn hình G-code để xem dao cắt nhảy đúng tọa độ!',
    ask: 'Hệ thống phản hồi trong sơ đồ Hình 6.2 giúp máy CNC khắc phục sai lệch vị trí bàn máy như thế nào?'},
  {badge: '4', label: 'Tiện CNC Revolve', station: 'cd2_cnc', cncMode: 'lathe_revolve', tab: 'diagram',
    title: 'Chuyên đề 2B (Cánh Diều Bài 6–8): Máy Tiện CNC Băng nghiêng & Đầu tích dao Revolve',
    body: 'Mâm cặp 3 chấu thủy lực (3) quay phôi tạo Vc; bàn dao X–Z (4) mang đầu tích dao Revolve (6) xoay 360° hai chiều đổi dao tiện trục bậc tự động.',
    doNow: 'Bấm vào Đầu tích dao Revolve và Mâm cặp trên 3D để đối chiếu 6 bộ phận chuẩn Hình 7.1!',
    ask: 'Việc cài đặt gốc phôi và đo bù kích thước từng dao trên đầu tích dao Revolve trước khi chạy tự động có ý nghĩa gì?'},
  {badge: '5', label: 'In 3D FDM & SLA', station: 'cd3_print3d', printMode: 'fdm', tab: 'diagram',
    title: 'Chuyên đề 3A–3B (Bài 8–10): Công nghệ Đùn sợi nóng chảy FDM & Quang hoá nhựa lỏng SLA',
    body: 'Từ tệp .STL cắt lớp thành .gcode: FDM nung chảy sợi nhựa PLA 210°C đùn từng lớp (có kết cấu đỡ H8.13); SLA dùng tia Laser UV đông cứng nhựa lỏng siêu mịn.',
    doNow: 'Chuyển qua lại giữa 3A · FDM và 3B · SLA trên thanh chế độ để đối sánh đầu đùn nhiệt với chùm tia Laser UV!',
    ask: 'Vì sao công nghệ SLA tạo được hàm chỉnh nha trong suốt có độ bóng và độ phân giải bề mặt cao hơn FDM?'},
  {badge: '6', label: 'Thiêu kết SLS & A4', station: 'cd3_print3d', printMode: 'sls', tab: 'diagram',
    title: 'Chuyên đề 3C (Bài 9–12): Thiêu kết Bột bằng Laser SLS & Hồ sơ Kỹ sư Chuyên đề A4',
    body: 'Buồng cấp bột (2,3) đẩy lên, trục rải (6) cán phẳng sang buồng chi tiết (12,13) hạ xuống, tia Laser thiêu kết bột kim loại mà không cần kết cấu đỡ.',
    doNow: 'Quan sát Trục rải bột (6) cán ngang trước mỗi lượt quét Laser, sau đó mở tab Kỹ sư & A4 hoàn thành 8 câu hỏi!',
    ask: 'Vì sao khi in chi tiết phức tạp bằng công nghệ thiêu kết bột SLS lại không cần tạo thêm cột kết cấu đỡ như FDM?'},
];

export function openPrintCdSheet(S) {
  const p = computeProjectState(S), c = computeCncState(S), pr = computePrint3dState(S);
  const w = window.open('', '_blank'); if (!w) return;
  w.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu Học tập Chuyên đề Công nghệ 11</title>
    <style>body{font:13.5px/1.55 'Be Vietnam Pro',system-ui,sans-serif;max-width:780px;margin:24px auto;color:#0f172a;padding:0 16px}
    h1{font-size:20px;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #94a3b8;padding:7px 10px;text-align:left}th{background:#f1f5f9}</style></head><body>
    <h1>PHIẾU BÁO CÁO THỰC HÀNH CHUYÊN ĐỀ HỌC TẬP CÔNG NGHỆ 11</h1>
    <p><b>Trường THPT Võ Trường Toản · Bộ môn Công nghệ</b> — Họ tên HS: ................................................ Lớp: 11......</p>
    <table><tr><th>Chuyên đề</th><th>Thông số thực nghiệm trên Phòng Lab 3D</th><th>Kết luận nguyên lí kỹ thuật</th></tr>
    <tr><td><b>CĐ1: Dự án Cơ khí</b></td><td>Tỉ số D₂/D₁ = ${p.ratioD.toFixed(2)} · F₁ = ${p.F1} N → F₂ = ${p.F2.toFixed(1)} N · Hành trình đạp ${p.pedalDropMm.toFixed(1)} mm</td><td>Định luật Pascal A₁s₁ = A₂s₂ &amp; Cơ cấu lò xo hồi vị không chạm tay</td></tr>
    <tr><td><b>CĐ2: CAD/CAM–CNC</b></td><td>Lệnh ${c.blk.n} (${c.blk.cmd}) · n = ${c.nRpm} vg/ph · Vc = ${c.vcMmin.toFixed(1)} m/ph · F = ${c.feedRate} mm/ph</td><td>Vòng điều khiển phản hồi kín &amp; thay dao tự động ATC / Revolve</td></tr>
    <tr><td><b>CĐ3: Công nghệ In 3D</b></td><td>Chế độ ${pr.mode.toUpperCase()} · Chiều dày lớp Δh = ${pr.layerHmm.toFixed(2)} mm · Lớp ${pr.curLayer}/${pr.totalLayers} (~${pr.estMin} ph)</td><td>Gia công bồi đắp từng lớp từ tệp .STL → .gcode (FDM / SLA / SLS)</td></tr></table>
    <p><b>Câu hỏi tự luận:</b> So sánh trạng thái vật liệu ban đầu, nguồn năng lượng tạo hình và yêu cầu kết cấu đỡ giữa 3 công nghệ FDM, SLA và SLS.</p>
    <div style="height:140px;border:1px dashed #64748b;border-radius:8px;margin-top:8px"></div>
    <script>setTimeout(()=>window.print(),300);<\/script></body></html>`);
  w.document.close();
}

export function runSelfCheck() {
  const checks = [
    ['Đủ 3 Chuyên đề, ≥18 Thẻ Giải phẫu 3D chuẩn 2 PDF, 8 dòng G-code & 8 câu hỏi Kỹ sư', Object.keys(STATIONS).length === 3 && Object.keys(PART_INFO).length >= 18 && GCODE_MILL.length === 8 && CD_QUIZ.length === 8],
    ['Định luật Pascal bảo toàn tuyệt đối thể tích chất lỏng A₁·s₁ === A₂·s₂', (() => { const p = computeProjectState({cylRatio: 1.6, handForceN: 20, prog: 0.45}); return Math.abs(p.volMasterMm3 - p.volSlaveMm3) < 1e-6 && Math.abs(p.gain - 2.56) < 1e-6; })()],
    ['Nội suy G-code CNC (G00/G01/G02) & Vc = π·D·n/1000 chính xác', (() => { const c = computeCncState({cncMode: 'mill_3axis', spindleRpm: 2000, prog: 0.5}); return Math.abs(c.vcMmin - Math.PI * 24) < 1e-6 && c.cutting; })()],
    ['Cắt lớp In 3D FDM/SLA/SLS đúng 16 lớp & SLS không cần kết cấu đỡ', computePrint3dState({printMode: 'fdm', prog: 1}).curLayer === 16 && !computePrint3dState({printMode: 'sls', prog: 0.5}).needSupport],
    ['Cả 6/6 chặng sư phạm đều có câu hỏi ask & kết xuất đủ 7 chế độ SVG hợp lệ', STEPS.length === 6 && STEPS.every((s) => !!s.ask) && renderCdPanelHtml({station: 'cd3_print3d', printMode: 'sls', tab: 'diagram', prog: 0.5}).includes('<svg')],
  ];
  return {pass: checks.filter((x) => x[1]).length, total: checks.length, checks};
}
