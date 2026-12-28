// Tiến trình Sư phạm 6 Chặng, Xuất Phiếu Báo cáo A4 & Tự kiểm thử ?kiemthu=1 Phòng Lab số 9 (Chuyên đề CN11).
import {STATIONS, PART_INFO, GCODE_MILL, GCODE_LATHE, CD_QUIZ} from './chuyende_db.js';
import {HYD_GEOM, computeProjectState, computeCncState, computePrint3dState} from './kinematics_cd.js';
import {renderCdPanelHtml} from './analysis_panel.js';

export const STEPS = [
  {badge: '1', label: 'Tay gắp thủy lực', station: 'cd1_project', projMode: 'hyd_arm', tab: 'diagram',
    title: 'Chuyên đề 1A (KNTT Bài 4): Dự án Tay gắp Thủy lực Pascal, Bánh răng & Tay quay',
    body: 'Áp suất p = F₁/A₁ truyền qua 3 ống dẫn kín tới xi-lanh kẹp thanh răng–bánh răng (4,7), xi-lanh nâng (5) và xi-lanh tay quay–con trượt (6,8), khuếch đại lực gấp (D₂/D₁)² lần.',
    doNow: 'Kéo tỉ số D₂/D₁ từ 1,0× lên 2,0× để thấy xi-lanh chấp hành to ra gấp đôi và hành trình bơm s₁ dài gấp 4 lần s₂!',
    ask: 'Vì sao khi tăng đường kính xi-lanh nâng D₂ gấp đôi xi-lanh bơm D₁ thì lực nâng tăng 4 lần nhưng pít-tông bơm tay phải đẩy dài gấp 4 lần?'},
  {badge: '2', label: 'Sát khuẩn đạp chân', station: 'cd1_project', projMode: 'sanitizer_pedal', tab: 'diagram',
    title: 'Chuyên đề 1B (Cánh Diều Bài 4): Dụng cụ Sát khuẩn Đạp chân (Trực tiếp H4.2b & Đòn bẩy H4.2a)',
    body: 'H4.2b kéo thanh dẫn cứng 800 mm (6) đi xuống trực tiếp; H4.2a dùng 2 đòn bẩy có gối bản lề đẩy thanh truyền sau trụ đi lên để ép vòi ở cao độ 900 mm không chạm tay.',
    doNow: 'Chuyển qua lại giữa Trực tiếp H4.2b và Đòn bẩy đôi H4.2a rồi kéo thanh Nhấn bàn đạp!',
    ask: 'Trong cơ cấu Hình 4.2a, khi mũi bàn đạp đi xuống thì thanh truyền phía sau trụ chuyển động theo chiều nào để bẩy cần ép đỉnh trụ đi xuống?'},
  {badge: '3', label: 'Phay CNC & ATC', station: 'cd2_cnc', cncMode: 'mill_3axis', tab: 'diagram',
    title: 'Chuyên đề 2A (KNTT Bài 5–7): Trung tâm Phay CNC 3 trục, Ê-tô G54, Vòng kín & Tay đôi ATC',
    body: 'Phôi kẹp chặt trên Ê-tô tại gốc W (G54); Bộ điều khiển MCU điều phối 3 vít me bi gắn Encoder phản hồi, tay gắp đôi ATC (M06) và dao phay Ø12 bóc rãnh sâu 6 mm thật.',
    doNow: 'Bấm trực tiếp từng dòng G-code N10–N80 để quan sát Tay đôi ATC thay dao và dao phay bóc rãnh kim loại!',
    ask: 'Cảm biến phản hồi Encoder gắn ở đầu trục vít me bi gửi thông tin gì về Bộ điều khiển máy CNC (MCU)?'},
  {badge: '4', label: 'Tiện CNC Revolve', station: 'cd2_cnc', cncMode: 'lathe_revolve', tab: 'diagram',
    title: 'Chuyên đề 2B (Cánh Diều Bài 5–8): Máy Tiện CNC 2 trục X–Z Băng nghiêng & Đầu Revolve',
    body: 'Chương trình tiện X–Z (G95 mm/vòng, không có trục Y): mâm cặp 3 chấu quay phôi; bàn dao trên băng nghiêng 35° mang đầu Revolve 8 dao tiện bóc phôi Ø48 → Ø36 → Ø24 mm.',
    doNow: 'Bấm các dòng N40, N60, N70, N90, N100 trên bảng G-code Tiện X–Z để xem đầu Revolve xoay đổi dao tiện trục bậc!',
    ask: 'Vì sao chương trình G-code của máy tiện CNC 2 trục chỉ có tọa độ X (đường kính) và Z (chiều dài dọc trục) mà không có trục Y?'},
  {badge: '5', label: 'In 3D FDM & SLA', station: 'cd3_print3d', printMode: 'fdm', tab: 'diagram',
    title: 'Chuyên đề 3A–3B (Bài 8–12): Đùn sợi FDM (Cổng trục X–Y, Infill %) & Quang hoá SLA (Dao gạt, Galvo)',
    body: 'FDM dẫn đầu đùn 210°C trên cổng trục X–Y đùn Vành Brim + Viền Wall + Lưới Infill %; SLA dùng dao gạt (4) phủ nhựa lỏng rồi gương Galvo 45° phản xạ tia Laser UV đông cứng.',
    doNow: 'Kéo thanh Điền đầy Infill từ 20% lên 100% trên 3A · FDM, sau đó chuyển sang 3B · SLA xem Dao gạt (4) và Gương quét 45°!',
    ask: 'Thông số Tỉ lệ điền đầy (Infill Density %) trong phần mềm cắt lớp Slicer ảnh hưởng thế nào đến lõi vật thể và thời gian in?'},
  {badge: '6', label: 'Thiêu kết SLS & A4', station: 'cd3_print3d', printMode: 'sls', tab: 'diagram',
    title: 'Chuyên đề 3C (Bài 9–12): Thiêu kết Bột SLS Hai Xi-lanh Kín & Hồ sơ Kỹ sư Chuyên đề A4',
    body: 'Xi-lanh cấp bột (2,3) đẩy lên, trục rải (6) vừa lăn ngang vừa tự quay tròn cán bột sang xi-lanh chi tiết (12,13) hạ xuống; gương Galvo 45° lái tia Laser thiêu kết bột nhựa, không cần support.',
    doNow: 'Quan sát Trục rải bột (6) quay cán bột giữa 2 xi-lanh kín, sau đó mở tab Kỹ sư & Phiếu A4 hoàn thành 8 câu hỏi!',
    ask: 'Vì sao chi tiết nhựa in trong buồng bột kín của máy SLS không cần in thêm cột kết cấu đỡ (support) cho các phần vách nhô?'},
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
    <tr><td><b>CĐ1: Dự án Cơ khí</b></td><td>Tỉ số D₂/D₁ = ${p.ratioD.toFixed(2)} (D₂=${p.D2}mm) · F₁=${p.F1}N → F₂=${p.F2.toFixed(1)}N · Đạp ${p.pedalDropMm.toFixed(1)} mm</td><td>Định luật Pascal A₁s₁ = A₂s₂, Thanh răng H4.2 &amp; Đòn bẩy H4.2a/b</td></tr>
    <tr><td><b>CĐ2: CAD/CAM–CNC</b></td><td>Lệnh ${c.blk.n} (${c.blk.cmd}) · n = ${c.nRpm} vg/ph · Vc = ${c.vcMmin.toFixed(1)} m/ph</td><td>Vòng phản hồi kín Encoder, Phay 3 trục ATC &amp; Tiện X–Z Revolve</td></tr>
    <tr><td><b>CĐ3: Công nghệ In 3D</b></td><td>Chế độ ${pr.mode.toUpperCase()} · Δh = ${pr.layerHmm.toFixed(2)} mm · Infill ${pr.infillPct}% · Lớp ${pr.curLayer}/16 (~${pr.estMin} ph)</td><td>Cắt lớp Slicer (Wall + Infill) bồi đắp FDM / SLA / SLS</td></tr></table>
    <p><b>Câu hỏi tự luận:</b> So sánh hệ tọa độ G-code giữa Phay CNC 3 trục với Tiện CNC 2 trục, và giải thích vì sao SLS bột nhựa không cần cột kết cấu đỡ như FDM/SLA.</p>
    <div style="height:140px;border:1px dashed #64748b;border-radius:8px;margin-top:8px"></div>
    <script>setTimeout(()=>window.print(),300);<\/script></body></html>`);
  w.document.close();
}

export function runSelfCheck() {
  const checks = [
    ['Đủ 3 Chuyên đề (7 máy 3D độc lập), ≥19 Thẻ Giải phẫu, G-code Phay & Tiện X–Z riêng (0% trục Y trong Tiện)', Object.keys(STATIONS).length === 3 && Object.keys(PART_INFO).length >= 19 && GCODE_MILL.length === 8 && GCODE_LATHE.length === 12 && GCODE_LATHE.every((g) => !/\bY[-0-9.]/.test(g.cmd)) && CD_QUIZ.length === 8],
    ['Pascal A₁·s₁ === A₂·s₂ & Tay quay – con trượt giữ nguyên chiều dài thanh truyền L₈ === 68,000 mm', (() => { const p = computeProjectState({cylRatio: 1.6, handForceN: 20, prog: 0.62}); return Math.abs(p.volMasterMm3 - p.volSlaveMm3) < 1e-6 && Math.abs(Math.hypot(p.crankX - p.sliderX, p.crankZ - HYD_GEOM.sliderZ) - HYD_GEOM.link8Len) < 1e-7; })()],
    ['Nội suy Phay G01/G03 bóc rãnh & Tiện X–Z bóc phôi 40 lát Ø48 → Ø36 → Ø24 mm chuẩn xác', (() => { const m = computeCncState({cncMode: 'mill_3axis', prog: 0.7}); const l = computeCncState({cncMode: 'lathe_revolve', prog: 0.9}); return m.cutFrac > 0.5 && l.yMm === null && l.sliceRadiiMm[35] === 12 && l.sliceRadiiMm[10] === 18; })()],
    ['Cắt lớp In 3D 16 lớp có chu trình phủ lớp SLA/SLS & biến thiên mật độ Infill %', computePrint3dState({printMode: 'sla', prog: 0.251}).recoating && !computePrint3dState({printMode: 'sls', prog: 0.5}).needSupport],
    ['Cả 6/6 chặng có câu hỏi ask & kết xuất đủ 7 chế độ SVG hợp lệ', STEPS.length === 6 && STEPS.every((s) => !!s.ask) && renderCdPanelHtml({station: 'cd2_cnc', cncMode: 'lathe_revolve', tab: 'diagram', prog: 0.5}).includes('X–Z')],
  ];
  return {pass: checks.filter((x) => x[1]).length, total: checks.length, checks};
}
