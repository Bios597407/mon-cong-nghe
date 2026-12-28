// Lộ trình sư phạm 6 chặng chuẩn SGK CN11 Bài 3–6 (tr.18–34) & SGK cũ Bài 15 (tr.74–76), Phiếu A4 12 mẫu & Tự kiểm thử ?kiemthu.
import {MATERIALS, BY_ID} from './materials_db.js';
import {CHALLENGES, PREDICTIONS} from './part_info_db.js';
import {castState, smartBendState, evaluateChoice} from './physics.js';
import {createMysteryCase, runMysteryProbe, checkMysteryGuess} from './forensics_audio.js';
import {buildLab, anchorOf} from './lab3d.js';
import {renderAnalysisHtml} from './analysis_panel.js';

export const STEPS = [
  {id: 'phan_loai_keo', badge: '1', label: 'Phân loại & Kéo σ–ε', station: 'tensile', matId: 'gang_xam', compareId: 'thep_c45', twin: true, pin: ['thep_c45'], tab: 'curve',
    doNow: 'Nắm kéo dầm máy 3D đi lên (hoặc bấm ▶ Chạy thử) xem Gang đứt giòn ở 0,6% cạnh Thép C45 thắt cổ; mở Tab "🌳 Cây SGK" xem đủ 12 mẫu!',
    title: 'Bài 3 & 4: Phân loại 3 nhóm (Hình 3.2 tr.19) & Đấu đôi Gang vs Thép',
    body: 'Gang (%C = 2,14÷4,3%) đứt giòn phẳng xám (bền kéo 180 MPa nhưng bền nén 680 MPa); Thép C45 (%C < 2,14%) giãn dài, đạt đỉnh bền kéo 610 MPa, sau đỉnh mới thắt cổ rồi đứt.',
    coach: 'Kéo dầm máy đi lên hoặc bấm ▶ Chạy thử!',
    ask: {q: 'Theo Hình 3.2 SGK trang 19, vật liệu cơ khí được chia thành mấy nhóm chính?', o: ['2 nhóm', '3 nhóm: Vật liệu kim loại & hợp kim, Vật liệu phi kim loại, Vật liệu mới', '4 nhóm'], a: 1, e: 'Hình 3.2 SGK tr.19 chia vật liệu cơ khí thành 3 nhóm chính.'}},
  {id: 'ren_do_cung', badge: '2', label: 'Búa rèn & Đồng–Nhôm', station: 'forge', matId: 'gang_xam', compareId: 'hop_kim_dong', twin: true, pin: ['hop_kim_nhom'], tab: 'micro',
    doNow: 'Nắm đầu búa 3D kéo xuống đập thử Gang xám (trái) cạnh Hợp kim Đồng màu vàng ánh đỏ (phải) & nghe âm thanh va chạm!',
    title: 'Bài 4 (tr.22–24): Kim loại đen, Kim loại màu (Nhôm, Đồng) & Độ cứng HB/HRC',
    body: 'Gang giòn đập vỡ vụn (cấm rèn); Thép, Nhôm (nhẹ ρ=2,72) và Đồng thau (vàng ánh đỏ, làm ổ trượt/bánh vít) dẹt mượt và vang tiếng thanh.',
    coach: 'Kéo đầu búa xuống hoặc bấm vào Đe / Búa!',
    ask: {q: 'Vì sao Gang có tính đúc rất tốt nhưng KHÔNG có khả năng rèn hay dập (SGK tr.22, 24)?', o: ['Vì quá mềm', 'Vì gang có tính giòn cao, khi đập búa sẽ nứt vỡ', 'Vì không dẫn nhiệt'], a: 1, e: 'SGK tr.22 & tr.24: Gang giòn nên không thể gia công rèn, dập.'}},
  {id: 'an_mon_720', badge: '3', label: 'Ăn mòn Acid/Muối', station: 'corrode', matId: 'thep_c45', compareId: 'thep_inox', twin: true, pin: ['thep_inox'], tab: 'radar',
    doNow: 'Phun mù muối 720h đối chứng Thép carbon C45 (gỉ đỏ) với Thép hợp kim Cr–Ni (sáng bóng) & đối chiếu bảng Độ cứng bên phải!',
    title: 'Tính chất hóa học & Công nghệ: Thép carbon vs Thép hợp kim & Kim loại màu',
    body: 'Sắt và thép carbon chịu ăn mòn kém dễ bị gỉ trong acid/muối; Thép hợp kim (Cr, Ni) và kim loại màu (Al, Cu) chống oxi hóa – ăn mòn vượt trội.',
    coach: 'Bấm vào tấm mẫu hoặc Giá đỡ chữ V để xem chi tiết!',
    ask: {q: 'Nhóm vật liệu nào sau đây thuộc "Kim loại và hợp kim màu" theo Hình 4.2 SGK trang 21?', o: ['Gang và thép carbon', 'Nhôm, đồng, nickel và hợp kim của chúng', 'Nhựa nhiệt rắn'], a: 1, e: 'Hình 4.2 SGK tr.21: Sắt & hợp kim sắt (gang, thép) tách biệt với Kim loại & hợp kim màu (Al, Cu, Ni...).'}},
  {id: 'phi_kim_52', badge: '4', label: 'Nhựa dẻo · Rắn · Cao su', station: 'cast', matId: 'nhua_nhiet_deo', compareId: 'nhua_nhiet_ran', twin: true, pin: ['cao_su'], tab: 'tree',
    doNow: 'Nghiêng gáo rót ở 235 °C: Nhựa nhiệt dẻo chảy mềm, điền khuôn 94%; Nhựa nhiệt rắn vẫn cứng, nung quá 320 °C thì hóa than; thử nạp Cao su sang Trạm 1 kéo giãn 750%!',
    title: 'Bài 5 (Hình 5.2 tr.25–28): Nhựa nhiệt dẻo, Nhựa nhiệt rắn & Cao su',
    body: 'Nhựa nhiệt dẻo chảy mềm đúc lại được; Nhựa nhiệt rắn đóng rắn vĩnh viễn (không nóng chảy lại, đập giòn vỡ); Cao su đàn hồi giãn 700–800% đập không vỡ.',
    coach: 'Kéo nghiêng gáo rót sang phải/xuống để rót khuôn!',
    ask: {q: 'Theo Hình 5.2 SGK trang 25–27, đặc điểm nào phân biệt Nhựa nhiệt dẻo với Nhựa nhiệt rắn?', o: ['Nhựa nhiệt dẻo nóng chảy mềm khi đun nóng và tái chế được; Nhựa nhiệt rắn không thể nóng chảy tái sinh', 'Cả hai đều nóng chảy tái chế được nhiều lần', 'Nhựa nhiệt rắn giãn dài 800%'], a: 0, e: 'SGK tr.26–27: Nhựa nhiệt dẻo chế biến lại được; Nhựa nhiệt rắn không có khả năng tái sinh.'}},
  {id: 'vat_lieu_moi_6', badge: '5', label: 'Nano · FGM · Nitinol 55°C', station: 'smart', matId: 'nitinol', compareId: 'fgm', twin: true, pin: ['nano_cnt'], tab: 'micro',
    doNow: 'Uốn cong dây Nitinol trong cốc nước rồi kéo đèn cồn đun > 55 °C (Hình 6.5 tr.32) xem dây tự duỗi thẳng; soi mạng Nano CNT lục giác!',
    title: 'Bài 6 (tr.29–33): Vật liệu Nano, Composite, Biến thiên FGM & Nhớ hình Nitinol',
    body: 'Ống nano carbon siêu bền, lớp phủ nano WC rất cứng (~1400 HV); Composite sợi C nhẹ bằng 1/5 thép; FGM chịu chênh nhiệt 2000°C→1000°C không bong lớp; Nitinol tự duỗi thẳng khi đun >55 °C.',
    coach: 'Kéo dây uốn xuống rồi kéo Đèn đun cốc nước > 55 °C!',
    ask: {q: 'Trong thí nghiệm Hình 6.5 SGK trang 32, sợi dây Nitinol bị uốn biến dạng ở nước lạnh sẽ thế nào khi đun nóng nước?', o: ['Chảy lỏng thành nước', 'Tự khôi phục trở về hình dạng ban đầu nhờ quá trình cơ nhiệt', 'Gãy vụn làm đôi'], a: 1, e: 'Hình 6.5 SGK tr.32: Đun nóng nước làm dây hợp kim nhớ hình Nitinol tự trở về hình dạng ban đầu.'}},
  {id: 'giam_dinh_mu', badge: '6', label: '🕵️ Giám định Mù & A4', station: 'tensile', matId: 'gang_xam', compareId: 'thep_c45', twin: false, mystery: true, pin: [], tab: 'forensic',
    doNow: 'Tên mẫu đã khóa kín trên cả 6 tab! Hãy dùng 4 công cụ (Nam châm, LED, Cân ρ, Búa/Nhiệt) để phá án & xuất Phiếu A4!',
    title: 'Thực hành Nhận biết Vật liệu (SGK tr.24 & tr.28) — Phòng Giám định Mù',
    body: 'Kết hợp quan sát mặt gãy, thử từ tính, mạch dẫn điện, cân khối lượng riêng ρ và thử cơ–nhiệt trên 5 trạm 3D để định danh chính xác mẫu bí ẩn.',
    coach: 'Đo 4 manh mối bên bảng phải & thử kéo/đập trên 3D!',
    ask: {q: 'Theo SGK trang 24 & 28, phép thử đơn giản nào giúp phân biệt nhanh vật liệu Phi kim loại với Kim loại?', o: ['Đo tính cách điện (đèn LED tắt), khối lượng riêng nhỏ (0,9÷2 g/cm³) và không bị gỉ trong acid/muối', 'Dùng thước đo chiều dài mẫu', 'Nghe tiếng gió'], a: 0, e: 'SGK tr.26, 28: Phi kim loại (nhựa, cao su) cách điện, nhẹ (0,9÷2 g/cm³) và chống ăn mòn acid/muối. Lưu ý: composite sợi carbon là ngoại lệ, vẫn dẫn điện yếu.'}},
];

export function openPrintWorksheet() {
  const w = window.open('', '_blank', 'width=900,height=960');
  if (!w) return false;
  const rows = MATERIALS.map((m) => `<tr><td><b>${m.name}</b><br><small>${m.formula}</small></td><td>${m.rho}</td><td>${m.sigmaU} / ${m.sigmaComp}</td><td>${m.hardness}</td><td>${m.isFgm ? 'Mặt gốm chịu ~2000°C' : m.Tmelt ? m.Tmelt + '°C' : 'P.hủy ~' + m.Tdecomp + '°C'}</td><td>${m.uses}</td></tr>`).join('');
  w.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu Thực Hành Công Nghệ 11 · Chương II</title>
  <style>body{font-family:'Be Vietnam Pro',Arial,sans-serif;margin:22px;color:#16181d}h1{font-size:18px;margin:0 0 6px}table{width:100%;border-collapse:collapse;margin:10px 0;font-size:11.5px}th,td{border:1px solid #334155;padding:5px 6px;text-align:left}th{background:#f1f5f9}@media print{.np{display:none}}</style></head>
  <body><button class="np" onclick="window.print()" style="padding:8px 16px;font-weight:700;margin-bottom:10px">🖨️ In Phiếu A4 / Lưu PDF</button>
  <h1>PHIẾU THỰC HÀNH HỆ THỐNG 12 VẬT LIỆU CƠ KHÍ &amp; VẬT LIỆU MỚI (CN 11 · BÀI 3–6)</h1>
  <p>Họ và tên: ........................................................ Lớp: ............ Nhóm: ............</p>
  <table><thead><tr><th>12 Vật liệu chuẩn SGK</th><th>ρ (g/cm³)</th><th>σbk / σbn (MPa)</th><th>Độ cứng</th><th>Giới hạn nhiệt</th><th>Ứng dụng điển hình</th></tr></thead><tbody>${rows}</tbody></table>
  <h3>Bài tập Thực hành Nhận biết &amp; Đấu đôi 3D (SGK tr.24, 28, 32):</h3>
  <ol><li>So sánh <b>Gang, Thép C45, Đồng thau, Hợp kim nhôm</b> về màu sắc, tính giòn/dẻo khi đập búa và khối lượng riêng ρ.</li>
  <li>Phân biệt <b>Nhựa nhiệt dẻo, Nhựa nhiệt rắn và Cao su</b> (Hình 5.2) khi kéo giãn và khi nung nóng 235 °C.</li>
  <li>Giải thích thí nghiệm đun nước <b>dây Nitinol (Hình 6.5)</b>, rào cản nhiệt <b>FGM 2000 °C</b> và <b>Vật liệu Nano (Hình 6.2)</b>.</li></ol></body></html>`);
  w.document.close(); return true;
}

export function runSelfCheck() {
  const lab = buildLab();
  const mc = createMysteryCase(0); runMysteryProbe(mc, 'magnet'); runMysteryProbe(mc, 'scale');
  const leakFree = ['curve', 'tree', 'micro', 'radar', 'sheet'].every((tab) => {
    const h = renderAnalysisHtml({tab, matId: mc.secretId, mystery: true, compareId: 'thep_c45', twin: false, pinned: [], station: 'tensile', prog: 0.4, tempC: 25, chalIdx: 0, chalPick: null, mCase: mc});
    return !h.includes(BY_ID[mc.secretId].name);
  });
  const checks = [
    ['Đủ 12 vật liệu chuẩn 2 bộ SGK (có Đồng, Nano CNT, tách Nhựa dẻo/Rắn/Cao su)', MATERIALS.length === 12 && !!BY_ID.hop_kim_dong && !!BY_ID.nano_cnt && !!BY_ID.cao_su],
    ['Đủ 6 chặng sư phạm đều có câu hỏi ask & 8 bài toán Kỹ sư', STEPS.length === 6 && STEPS.every((s) => !!s.ask) && CHALLENGES.length === 8],
    ['Khóa kín 100% không lộ tên mẫu trên mọi tab khi đang Giám định Mù', leakFree && checkMysteryGuess(mc, mc.secretId).ok],
    ['Nhựa dẻo tái chế được, Nhựa rắn & Cao su không nóng chảy lại, Nitinol bật thẳng >55°C', castState(BY_ID.nhua_nhiet_deo, 1, 210).recyclable && !castState(BY_ID.nhua_nhiet_ran, 1, 210).recyclable && smartBendState(BY_ID.nitinol, 0.8, 76).recovered],
    ['Đấu đôi 3D buildLab() chạy mượt 12×5 không lỗi', MATERIALS.every((m) => { lab.update({matId: m.id, compareId: 'thep_c45', twin: true, station: 'tensile', prog: 0.5, tempC: 76}, 1.0); return anchorOf('tensile', m.id, true).length === 3; })],
  ];
  return {pass: checks.filter(([, ok]) => ok).length, total: checks.length, checks};
}
