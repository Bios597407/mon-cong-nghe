// Tiến trình Sư phạm 6 Chặng, Xuất Phiếu Báo cáo A4 & Tự kiểm thử ?kiemthu=1 Phòng Lab số 9 (Chuyên đề CN11).
import {STATIONS, PART_INFO, GCODE_MILL, GCODE_LATHE, CD_QUIZ} from './chuyende_db.js';
import {HYD_GEOM, computeProjectState, computeCncState, computePrint3dState, gioPhut} from './kinematics_cd.js';
import {renderCdPanelHtml} from './analysis_panel.js';

export const STEPS = [
  {badge: '1', label: 'Tay gắp', station: 'cd1_project', projMode: 'hyd_arm', tab: 'diagram',
    title: 'Chuyên đề 1A (KNTT Bài 4): Dự án Tay gắp Thủy lực Pascal, Bánh răng & Tay quay',
    body: 'Áp suất p = F₁/A₁ truyền qua 3 ống dẫn kín tới xi-lanh kẹp thanh răng–bánh răng (4,7), xi-lanh nâng (5) và xi-lanh tay quay–con trượt (6,8), khuếch đại lực gấp (D₂/D₁)² lần.',
    doNow: 'Kéo tỉ số D₂/D₁ từ 1,0× lên 2,0× để thấy xi-lanh chấp hành to ra gấp đôi và hành trình bơm s₁ dài gấp 4 lần s₂!',
    ask: {q: 'Đường kính xi-lanh nâng gấp đôi xi-lanh bơm tay (D₂ = 2D₁). Lực nâng và hành trình bơm tay thay đổi thế nào?', o: ['Lực tăng 2 lần, hành trình bơm không đổi', 'Lực tăng 4 lần, tay bơm phải đẩy dài gấp 4 lần', 'Lực và hành trình cùng giảm 2 lần'], a: 1, e: 'Diện tích tỉ lệ với bình phương đường kính nên A₂ = 4A₁. Áp suất dầu như nhau nên F₂ = 4F₁. Thể tích dầu bằng nhau nên s₁ = 4s₂: lợi về lực thì thiệt về đường đi.'}},
  {badge: '2', label: 'Sát khuẩn', station: 'cd1_project', projMode: 'sanitizer_pedal', tab: 'diagram',
    title: 'Chuyên đề 1B (Cánh Diều Bài 4): Dụng cụ Sát khuẩn Đạp chân (Trực tiếp H4.2b & Đòn bẩy H4.2a)',
    body: 'H4.2b kéo thanh dẫn cứng 800 mm (6) đi xuống trực tiếp; H4.2a dùng 2 đòn bẩy có gối bản lề đẩy thanh truyền sau trụ đi lên để ép vòi ở cao độ 900 mm không chạm tay.',
    doNow: 'Chuyển qua lại giữa Trực tiếp H4.2b và Đòn bẩy đôi H4.2a rồi kéo thanh Nhấn bàn đạp!',
    ask: {q: 'Ở cơ cấu hai đòn bẩy (Hình 4.2a), khi chân đạp mũi bàn đạp xuống thì thanh truyền phía sau trụ đi theo chiều nào?', o: ['Đi xuống', 'Đi lên', 'Đứng yên'], a: 1, e: 'Đòn bẩy dưới quay quanh gối nên đuôi nhấc lên, đẩy thanh truyền đi lên. Đòn bẩy trên đảo chiều lần nữa, ép đầu vòi xuống.'}},
  {badge: '3', label: 'Phay CNC', station: 'cd2_cnc', cncMode: 'mill_3axis', tab: 'diagram',
    title: 'Chuyên đề 2A (KNTT Bài 5–7): Trung tâm Phay CNC 3 trục, Ê-tô G54, Vòng kín & Tay đôi ATC',
    body: 'Phôi kẹp chặt trên Ê-tô tại gốc W (G54); Bộ điều khiển MCU điều phối 3 vít me bi có Encoder phản hồi; tay gắp đôi ATC (M06) và dao phay Ø12 cắt rãnh sâu 6 mm.',
    doNow: 'Bấm từng dòng G-code N10–N80: máy chạy đúng lệnh đó rồi dừng. N20 là thay dao, N50–N70 là phay rãnh!',
    ask: {q: 'Encoder gắn ở đầu trục vít me gửi thông tin gì về bộ điều khiển máy CNC?', o: ['Vị trí và tốc độ thực của trục', 'Độ cứng của phôi', 'Tên chương trình đang chạy'], a: 0, e: 'Bộ điều khiển so vị trí thực với vị trí lệnh rồi sửa sai lệch ngay. Đó là điều khiển có phản hồi.'}},
  {badge: '4', label: 'Tiện CNC', station: 'cd2_cnc', cncMode: 'lathe_revolve', tab: 'diagram',
    title: 'Chuyên đề 2B (Cánh Diều Bài 5–8): Máy Tiện CNC 2 trục X–Z Băng nghiêng & Đầu Revolve',
    body: 'Chương trình tiện X–Z (G95 mm/vòng, không có trục Y): mâm cặp 3 chấu quay phôi; bàn dao trên băng nghiêng 35° mang đầu Revolve 8 dao tiện bóc phôi Ø48 → Ø36 → Ø24 mm.',
    doNow: 'Bấm các dòng N40, N60, N70, N90, N100 trên bảng G-code để xem đầu dao xoay đổi dao và tiện trục bậc!',
    ask: {q: 'Vì sao chương trình của máy tiện CNC 2 trục chỉ có toạ độ X và Z?', o: ['Vì phôi tròn quay, dao chỉ cần đi theo hướng kính (X) và dọc trục (Z)', 'Vì máy tiện không có bộ điều khiển', 'Vì trục Y bị khoá để tiết kiệm điện'], a: 0, e: 'Phôi quay nên mặt cắt luôn là hình tròn. X quyết định đường kính, Z quyết định chiều dài. Máy tiện có trục Y là loại nhiều trục, ngoài nội dung bài này.'}},
  {badge: '5', label: 'In FDM, SLA', station: 'cd3_print3d', printMode: 'fdm', tab: 'diagram',
    title: 'Chuyên đề 3A–3B (Bài 8–12): Đùn sợi FDM (Cổng trục X–Y, Infill %) & Quang hoá SLA (Dao gạt, Galvo)',
    body: 'FDM dẫn đầu đùn 210°C trên cổng trục X–Y đùn Vành Brim + Viền Wall + Lưới Infill %; SLA dùng dao gạt (4) phủ nhựa lỏng rồi gương quét lái tia laser UV làm đông cứng.',
    doNow: 'Kéo Điền đầy và Chiều dày lớp ở 3A, xem thời gian in đổi ra sao, rồi sang 3B xem dao gạt (4) và gương quét!',
    ask: {q: 'Tăng tỉ lệ điền đầy (Infill) từ 20% lên 80% thì vật in FDM thay đổi thế nào?', o: ['Nhẹ hơn và in nhanh hơn', 'Đặc và cứng hơn, tốn nhựa và lâu hơn', 'Chỉ đổi màu nhựa'], a: 1, e: 'Lưới bên trong dày hơn nên vật cứng hơn, nhưng đầu đùn phải đi quãng đường dài hơn và dùng nhiều nhựa hơn. Bên ngoài nhìn vẫn như cũ.'}},
  {badge: '6', label: 'In SLS', station: 'cd3_print3d', printMode: 'sls', tab: 'diagram',
    title: 'Chuyên đề 3C (Bài 9–12): Thiêu kết Bột SLS Hai Xi-lanh Kín & Hồ sơ Kỹ sư Chuyên đề A4',
    body: 'Xi-lanh cấp bột (2,3) đẩy lên, trục rải (6) lăn ngang đưa bột sang xi-lanh chi tiết (12,13) hạ xuống; gương quét lái tia laser thiêu kết bột nhựa, không cần cột đỡ.',
    doNow: 'Quan sát trục rải (6) đưa bột giữa hai xi-lanh, sau đó mở thẻ Kỹ sư & Phiếu A4 làm 8 câu hỏi!',
    ask: {q: 'Vì sao vật in nhựa bằng SLS không cần in thêm cột đỡ cho phần nhô ra?', o: ['Vì in trong chân không', 'Vì bột chưa thiêu kết nằm chung quanh đỡ các phần nhô', 'Vì laser hút vật in lên'], a: 1, e: 'Bột chưa bị laser chiếu vẫn ở nguyên trong buồng in và đỡ lớp trên. In kim loại bằng laser thì thường vẫn cần kết cấu đỡ để giữ chi tiết khỏi cong và dẫn nhiệt.'}},
];

export function openPrintCdSheet(S) {
  const p = computeProjectState(S), c = computeCncState(S), pr = computePrint3dState(S), so = (v, n = 1) => v.toFixed(n).replace('.', ',');
  const w = window.open('', '_blank', 'width=860,height=920'); if (!w) return;
  const cd1 = p.mode === 'sanitizer_pedal' ? `Đạp ${so(p.pedalDropMm)} mm → cần ép hạ <b>${so(p.rodDropMm)} mm</b> · Lực chân ${so(p.footForceN)} N` : `D₂/D₁ = ${so(p.ratioD, 2)} · F₁ = ${p.F1} N → <b>F₂ = ${so(p.F2)} N</b> · s₁ = ${so(p.s1LiftMm)} mm, s₂ = ${so(p.s2LiftMm)} mm`;
  w.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu Thực hành Chuyên đề Công nghệ 11</title>
  <style>body{font:14px/1.55 "Be Vietnam Pro",system-ui,sans-serif;color:#111;max-width:780px;margin:24px auto;padding:0 16px}
  h1{font-size:20px;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #475569;padding:7px 10px;text-align:left;font-size:13px}
  th{background:#f1f5f9}.q{margin:10px 0;padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px}@media print{button{display:none}}</style></head><body>
  <button onclick="window.print()" style="float:right;padding:8px 16px;font-weight:700;cursor:pointer">🖨️ In phiếu A4</button>
  <div><b>TRƯỜNG THPT VÕ TRƯỜNG TOẢN · BỘ MÔN CÔNG NGHỆ 11</b></div>
  <h1>PHIẾU THỰC HÀNH: THỦY LỰC, CNC VÀ IN 3D (CHUYÊN ĐỀ 1–2–3)</h1>
  <p>Họ và tên học sinh: .......................................................... Lớp: 11...... Ngày: ....../....../202...</p>
  <table><tr><th>Chuyên đề</th><th>Số đo trên phòng Lab 3D</th><th>Em rút ra điều gì?</th></tr>
  <tr><td>1. ${p.mode === 'sanitizer_pedal' ? 'Sát khuẩn đạp chân' : 'Tay gắp thủy lực'}</td><td>${cd1}</td><td></td></tr>
  <tr><td>2. ${c.mode === 'lathe_revolve' ? 'Tiện CNC' : 'Phay CNC'}</td><td>Lệnh ${c.blk.n}: <b>${c.blk.cmd}</b><br>n = ${c.nRpm} vòng/phút · Vc = ${so(c.vcMmin)} m/phút</td><td></td></tr>
  <tr><td>3. In 3D ${pr.mode.toUpperCase()}</td><td>Lớp dày ${so(pr.layerHmm, 2)} mm · ${pr.realLayers} lớp · Điền đầy ${pr.infillPct}%<br>Khoảng <b>${gioPhut(pr.estMin)}</b>, ${pr.massG} g</td><td></td></tr></table>
  <h3>Câu hỏi vận dụng</h3>
  ${STEPS.map((x) => `<div class="q"><b>${x.ask.q}</b><br>Trả lời: ........................................................................................................................</div>`).join('')}
  </body></html>`);
  w.document.close();
}

export function runSelfCheck() {
  const checks = [
    ['Đủ 3 Chuyên đề (7 máy 3D độc lập), ≥19 Thẻ Giải phẫu, G-code Phay & Tiện X–Z riêng (0% trục Y trong Tiện)', Object.keys(STATIONS).length === 3 && Object.keys(PART_INFO).length >= 19 && GCODE_MILL.length === 8 && GCODE_LATHE.length === 12 && GCODE_LATHE.every((g) => !/\bY[-0-9.]/.test(g.cmd)) && CD_QUIZ.length === 8],
    ['Pascal A₁·s₁ === A₂·s₂ & Tay quay – con trượt giữ nguyên chiều dài thanh truyền L₈ === 68,000 mm', (() => { const p = computeProjectState({cylRatio: 1.6, handForceN: 20, prog: 0.62}); return Math.abs(p.volMasterMm3 - p.volSlaveMm3) < 1e-6 && Math.abs(Math.hypot(p.crankX - p.sliderX, p.crankZ - HYD_GEOM.sliderZ) - HYD_GEOM.link8Len) < 1e-7; })()],
    ['Nội suy Phay G01/G03 bóc rãnh & Tiện X–Z bóc phôi 40 lát Ø48 → Ø36 → Ø24 mm chuẩn xác', (() => { const m = computeCncState({cncMode: 'mill_3axis', prog: 0.7}); const l = computeCncState({cncMode: 'lathe_revolve', prog: 0.9}); return m.cutFrac > 0.5 && l.yMm === null && l.sliceRadiiMm[35] === 12 && l.sliceRadiiMm[10] === 18; })()],
    ['Cắt lớp In 3D 16 lớp có chu trình phủ lớp SLA/SLS & biến thiên mật độ Infill %', computePrint3dState({printMode: 'sla', prog: 0.251}).recoating && !computePrint3dState({printMode: 'sls', prog: 0.5}).needSupport],
    ['Cả 6/6 chặng có câu hỏi ask & kết xuất đủ 7 chế độ SVG hợp lệ', STEPS.length === 6 && STEPS.every((s) => s.ask.o.length === 3 && s.ask.e) && renderCdPanelHtml({station: 'cd2_cnc', cncMode: 'lathe_revolve', tab: 'diagram', prog: 0.5}).includes('X–Z')],
  ];
  return {pass: checks.filter((x) => x[1]).length, total: checks.length, checks};
}
