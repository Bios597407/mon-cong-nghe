// Lộ trình sư phạm 6 chặng SGK Chương III (Bài 7–10), Phiếu Lập Quy Trình A4 (Hình 9.2, 9.1, 9.11) & Tự kiểm thử ?kiemthu.
import {STATIONS, WELD_JOINTS, FLANGE_STEPS, DEFECT_CASES, PREDICTIONS, computeCutting, PROC_QUIZ} from './process_db.js';
import {shopAudio} from './shop_audio.js';
import {buildShop, anchorOf} from './shop3d.js';
import {renderShopPanelHtml} from './blueprint_panel.js';

export const STEPS = [
  {id: 'tien_phay', badge: '1', label: 'Đối sánh Tiện vs Phay', station: 'turning', compareMode: true, tab: 'vectors',
    doNow: 'Nắm kéo thẳng bàn dao Tiện (trái) hoặc bàn Phay (phải) trên 3D; chỉnh độc lập n, t, Sd, Sng!',
    title: 'Gia công có phoi: Đối sánh Tiện (phôi quay) vs Phay (dao quay)',
    body: 'Khi Tiện, phôi quay tạo Vc còn dao tiến dọc Sd, ngang Sng hoặc chéo Sch = √(Sng²+Sd²). Khi Phay, dao quay còn bàn máy mang phôi tịnh tiến 3 phương.',
    coach: 'So sánh Phôi quay (Tiện) vs Dao quay (Phay)',
    ask: {q: 'Điểm khác nhau cốt lõi về chuyển động của phôi khi Tiện và khi Phay là gì?', o: ['Khi tiện phôi quay tròn; khi phay phôi tịnh tiến trên bàn máy', 'Cả hai đều cho phôi đứng yên', 'Khi phay phôi quay tròn'], a: 0, e: 'SGK tr.43–44: Tiện phôi quay + dao tiến; Phay dao quay + phôi tịnh tiến.'}},
  {id: 'khoan', badge: '2', label: 'Khoan đứng (Bài 8)', station: 'drilling', compareMode: false, tab: 'vectors',
    doNow: 'Kéo mũi khoan 3D ăn sâu xuống phôi kẹp trên ê-tô, quan sát tay quay trục đứng & đáy lỗ côn 118°.',
    title: 'Gia công Khoan đứng & Chế độ cắt (Vc, S)',
    body: 'Trên máy khoan đứng (Hình 8.6), phôi kẹp chặt đứng yên trên bàn máy; mũi khoan ruột gà thực hiện đồng thời quay tròn (Vc m/ph) và tịnh tiến xuống (S mm/vg).',
    coach: 'Kéo mũi khoan xuống phôi thép',
    ask: {q: 'Trên máy khoan đứng, dụng cụ nào thực hiện cả quay và tịnh tiến?', o: ['Bàn làm việc', 'Mũi khoan ruột gà', 'Chân đế máy'], a: 1, e: 'SGK tr.42: Mũi khoan tham gia đồng thời hai chuyển động quay và tịnh tiến dọc trục.'}},
  {id: 'duc_han', badge: '3', label: 'Đúc cát & Hàn 5 mối', station: 'welding', compareMode: false, tab: 'vectors',
    doNow: 'Đổi 5 kiểu liên kết hàn (Hình 8.4) ở bảng phải, thử trạm 4·Đúc cát cắt bổ & tăng dòng hàn > 200 A!',
    title: 'Gia công không phoi: Đúc khuôn cát & Hàn hồ quang 5 liên kết',
    body: 'Đúc cát rót kim loại lỏng qua ống rót điền đầy lòng khuôn. Hàn tạo mối nối kín bền (5 kiểu: chồng, giáp mối, chữ T, góc, gấp mép); nhiệt không đều gây cong vênh.',
    coach: 'Kéo que hàn dọc khe hàn & xem 5 mối Hình 8.4',
    ask: {q: 'Phương pháp nào thuộc nhóm gia công cơ khí KHÔNG phoi?', o: ['Tiện và phay', 'Đúc trong khuôn cát và hàn', 'Khoan và mài'], a: 1, e: 'SGK tr.37: Đúc, rèn, dập, hàn giữ nguyên khối lượng vật liệu (không phoi).'}},
  {id: 'matbich_1', badge: '4', label: 'Mặt bích Bước 0→3', station: 'flange', fStep: 2, defectId: 'none', compareMode: false, tab: 'blueprint',
    doNow: 'Bấm trực tiếp lên các nét Bản vẽ 2D TCVN bên phải để nhảy qua Bước 0 → 3 (trụ Ø100 dài 20, vát 1×45°)!',
    title: 'Bài 9: Chọn phôi Ø105×45 & giữ nguyên 1 lần gá (Bước 1–3)',
    body: 'Chọn phôi Ø105×45 lớn hơn chi tiết Ø100×40. Lần gá 1 giữ nguyên kẹp qua 3 bước: (1) Khỏa mặt đầu → (2) Dao vai tiện Ø100 dài 20 mm → (3) Vát mép 1×45°.',
    coach: 'Bấm lên nét Bản vẽ TCVN bên phải!',
    ask: {q: 'Vì sao phải chọn đường kính phôi lớn hơn đường kính lớn nhất của chi tiết?', o: ['Cho dễ gá', 'Để chừa lượng dư gia công cắt bỏ lớp bề mặt thô', 'Vì dao vai yêu cầu thế'], a: 1, e: 'SGK tr.46: Phôi phải lớn hơn chi tiết để chừa lượng dư gia công.'}},
  {id: 'matbich_2', badge: '5', label: 'Mặt bích Bước 4→8', station: 'flange', fStep: 8, defectId: 'none', compareMode: false, tab: 'blueprint',
    doNow: 'Xem Bước 4→6 đảo đầu tiện Ø50 dài 20 & vát hai đầu trụ; Bước 7–8 lật phẳng lên bàn khoan 4 lỗ Ø14/Ø9!',
    title: 'Đảo đầu tiện Ø50 & Khoan 4 lỗ bậc Ø14 sâu 9 mm (Bảng 9.1)',
    body: 'Bước 4 đảo đầu khỏa mặt đạt L=40 mm → Bước 5 Dao vai tiện Ø50 → Bước 6 vát C1×45° hai đầu trụ → Bước 7–8 chuyển máy khoan đứng tạo 4 lỗ Ø9 & hốc bậc Ø14 sâu 9 mm.',
    coach: 'Xem mũi khoan bậc Ø14/Ø9 trên vòng tâm Ø75',
    ask: {q: 'Ở Bước 8 trên máy khoan đứng, mũi khoan bậc tạo lỗ kích thước bao nhiêu (Hình 9.2)?', o: ['Ø9 sâu 9 mm', 'Ø14 sâu 9 mm mở rộng trên lỗ suốt Ø9', 'Ø50 sâu 20 mm'], a: 1, e: 'Hình 9.2 & Bảng 9.1 SGK tr.46–47: 4 lỗ suốt Ø9 mở bậc Ø14 sâu 9 mm trên vòng tâm Ø75.'}},
  {id: 'phem_a4', badge: '6', label: '🔧 Phế phẩm & Phiếu A4', station: 'flange', fStep: 5, defectId: 'unclamp_early', compareMode: false, tab: 'defect',
    doNow: 'Thử 4 Lỗi Phế Phẩm (lệch tâm, đảo 2,8 mm; đùn vai R4, hụt kích thước) và Xuất Phiếu Quy Trình A4!',
    title: 'Chẩn đoán Phế phẩm Xưởng & Thực hành Hình 9.1, 9.11, Bài 10',
    body: 'Gá lần 2 kẹp lệch làm cổ Ø50 lệch tâm vành Ø100, đảo 2,8 mm; dùng sai dao đầu cong ở Bước 5 để lại gờ thịt thừa R4; khoan lỗ mồi taro bằng Ø ngoài vít làm tuột ren (Bài 10 tr.50).',
    coach: 'Quan sát vành Ø100 đảo quanh cổ Ø50 do gá lần 2 kẹp lệch!',
    ask: {q: 'Khi gia công dự án Giá móc treo chìa khóa (Bài 10 tr.50), để bắt vít bằng ren taro cần khoan lỗ mồi thế nào?', o: ['Khoan lỗ có đường kính bằng đường kính trong của vít', 'Khoan lỗ lớn hơn đường kính ngoài vít', 'Đóng thẳng vít không cần khoan'], a: 0, e: 'SGK tr.50: Khi khoan lỗ mồi để taro bắt vít cần khoan lỗ bằng đường kính trong của vít; khi dũa kẹp lên ê-tô.'}},
];

export function openPrintShopSheet() {
  const w = window.open('', '_blank', 'width=860,height=960');
  if (!w) return false;
  const rows = FLANGE_STEPS.slice(1).map((s) => `<tr><td>Bước ${s.step}</td><td>${s.name.replace(/^Bước \d+ · /, '')}</td><td>${s.machine}</td><td>${s.tool}</td><td>${s.setup}</td></tr>`).join('');
  w.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu Lập Quy Trình Công Nghệ · CN11</title>
  <style>body{font-family:'Be Vietnam Pro',Arial,sans-serif;margin:24px;color:#16181d}h1{font-size:19px;margin:0 0 6px}table{width:100%;border-collapse:collapse;margin:10px 0;font-size:12.5px}th,td{border:1px solid #334155;padding:6px 8px;text-align:left}th{background:#f1f5f9}@media print{.np{display:none}}</style></head>
  <body><button class="np" onclick="window.print()" style="padding:8px 16px;font-weight:700;margin-bottom:12px">🖨️ In Phiếu Quy Trình A4</button>
  <h1>PHIẾU LẬP QUY TRÌNH GIA CÔNG CHI TIẾT (CÔNG NGHỆ 11 · BÀI 8–10)</h1>
  <p>Họ và tên: ........................................................ Lớp: ............ Nhóm: ............</p>
  <h3>1. Quy trình chuẩn 8 bước Mặt bích thép C45 (Hình 9.2 · Bảng 9.1 SGK tr.46–47):</h3>
  <table><thead><tr><th>Bước</th><th>Nội dung nguyên công</th><th>Máy</th><th>Dụng cụ cắt</th><th>Gá đặt</th></tr></thead><tbody>${rows}</tbody></table>
  <h3>2. Bài tập tự lập quy trình chuẩn SGK:</h3>
  <ol><li><b>Hình 9.11 (tr.48) — Chốt thép C45 (10 cái):</b> Hai bậc trụ <b>Ø25</b> và <b>Ø20</b> (dài bậc 25 mm, tổng dài 40 mm, vát 2×45°). Chọn phôi: Ø = ....... mm; L = ....... mm.</li>
  <li><b>Hình 9.1 (tr.45) — Trục 3 bậc:</b> Ø20 / Ø15 (dài 15 mm) / Ø10 (dài 5 mm), tổng dài 30 mm, phôi Ø25 × 40 mm. Hãy liệt kê trình tự bước tiện &amp; chọn dao.</li>
  <li><b>Dự án Bài 10 (tr.49–50) — Giá móc treo chìa khóa (phôi tấm 300 × 100 × 10 mm, sai lệch ±1 mm):</b> Trình bày 5 bước tiến trình (1. Thiết kế trên giấy → 2. Lấy dấu đường bao &amp; lỗ → 3. Khoan lỗ mồi bằng Ø trong vít &amp; taro → 4. Gia công đường bao trên ê-tô → 5. Làm cùn cạnh sắc &amp; đánh bóng).</li></ol></body></html>`);
  w.document.close(); return true;
}

export function runSelfCheck() {
  const shop = buildShop(), c = computeCutting({station: 'turning', rpm: 1000, sd: 0.3, sng: 0.4, depth: 2});
  const bp = renderShopPanelHtml({tab: 'blueprint', station: 'flange', sd: 0.6, sng: 0.4, rpm: 800, depth: 2, fStep: 8, weldIdx: 1, defectId: 'unclamp_early', qIdx: 0, qPick: null});
  const vec = renderShopPanelHtml({tab: 'vectors', station: 'milling', sd: 0.6, sng: 0, rpm: 800, depth: 2, fStep: 5, weldIdx: 2, defectId: 'none', qIdx: 0, qPick: null});
  shopAudio.cutTick(800, false); shopAudio.alarm();
  const checks = [
    ['Đủ 6 trạm xưởng, 5 mối hàn Hình 8.4 & 5 ca Phế phẩm', Object.keys(STATIONS).length === 6 && WELD_JOINTS.length === 5 && Object.keys(DEFECT_CASES).length === 5],
    ['Đúng công thức Sch = √(0,3² + 0,4²) = 0,50 mm/vg', Math.abs(c.Sch - 0.5) < 1e-6],
    ['Mặt bích Bảng 9.1: Bước 2 dài 20, Bước 6 vát 2 đầu, Bước 8 Ø14 sâu 9 mm', FLANGE_STEPS[2].lenRight === 20 && FLANGE_STEPS[6].chamfStep && FLANGE_STEPS[8].cboreD === 14 && FLANGE_STEPS[8].cboreDepth === 9],
    ['Bản vẽ 2D TCVN có gạch mặt cắt 45° (tcvnHatch), Ø75, Ø14 & nét đứt PPCG1', bp.includes('tcvnHatch') && bp.includes('Ø75') && bp.includes('Ø14') && bp.includes('stroke-dasharray="7 4"')],
    ['Tab Vectơ Phay hiển thị đúng Hình 8.10 dao phay đĩa', vec.includes('Hình 8.10')],
    ['Cảnh 3D buildShop() chạy đủ 6 trạm, Đối sánh 3D & 5 Phế phẩm', Object.keys(STATIONS).every((st) => { shop.update({station: st, compareMode: st === 'turning', defectId: 'unclamp_early', prog: 0.5, rpm: 900, sd: 0.8, sng: 0.4, depth: 2, weldIdx: 2, fStep: 8}, 1.0); return anchorOf(st, false).length === 3; })],
    ['Đủ 6 câu hỏi kỹ sư Bài 8–10', PROC_QUIZ.length === 6],
  ];
  return {pass: checks.filter(([, ok]) => ok).length, total: checks.length, checks};
}
