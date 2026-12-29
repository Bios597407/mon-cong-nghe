// Tiến trình 6 Chặng Sư phạm, Phiếu In A4 & Tự Kiểm toán Toán học — Chặng 5 (5 SGK PDF Ô tô & Truyền lực).
import {STATIONS, PART_INFO, LAYOUT_MODES, GEAR_SPECS, DRV_QUIZ} from './drivetrain_db.js';
import {vn, vnHtml} from '../kit/vn.js';
import {computeClutchState, computeGearboxState, computeCardanState, computeCardanAngles, computeDiffState, computeVehicleMetrics} from './kinematics_sim.js';

export const STEPS = [
  {station: 'overview', tab: 'diagram', title: 'Bài 21 · Ô tô & Bố trí Truyền lực',
    doNow: 'Chuyển qua FR, FF (H22.5), RR, 4WD (H O7.1), Ô tô điện EV & Xe máy (Bài 34 Sách cũ) để xem cấu tạo & dòng mô-men!',
    body: 'Hệ thống truyền lực nằm ở Phần gầm ô tô, truyền và biến đổi mô-men từ động cơ đốt trong (hoặc mô-tơ điện EV) tới các bánh xe chủ động.',
    ask: {q: 'Vì sao xe dẫn động cầu trước (FF, Hình 22.5) bỏ được trục các-đăng dọc?', o: ['Vì lắp động cơ ngang và hộp số 2 trục ghép liền vi sai ngay tại cầu trước', 'Vì xe chạy không cần bánh trước', 'Vì không có ly hợp'], a: 0, e: 'Động cơ đặt ngang nên trục hộp số song song trục bánh xe; hộp số 2 trục và vi sai chung một vỏ ngay cầu trước, không cần trục dọc ra cầu sau.'}},
  {station: 'clutch', tab: 'diagram', title: 'Bài 22 · Ly hợp Ma sát 1 đĩa (H22.3 / H24.2)',
    doNow: 'Kéo thanh [Bàn đạp côn] từ 0% → 48% → 100% hoặc bật [Mòn đĩa ma sát] xem Đĩa ép tách khe và Đĩa ma sát phát nhiệt!',
    body: 'Ở trạng thái bình thường, lò xo ép kẹp chặt đĩa ma sát giữa bánh đà và đĩa ép. Đạp bàn đạp đẩy ổ bi tì ép đòn mở kéo đĩa ép tách rời, ngắt mô-men êm dịu.',
    ask: {q: 'Khi đóng ly hợp bắt đầu khởi hành xe, người lái cần thao tác như thế nào (KNTT tr.119)?', o: ['Thả đột ngột cho xe giật mạnh', 'Mở ly hợp nhanh dứt khoát nhưng đóng ly hợp phải từ từ, êm dịu', 'Giữ nguyên côn 100% suốt đường'], a: 1, e: 'Cắt nhanh để bánh răng hết tải, gạt số dễ và ít mòn đĩa. Đóng từ từ để đĩa ma sát trượt nhẹ rồi mới dính hẳn, xe không giật, máy không chết.'}},
  {station: 'gearbox', tab: 'diagram', title: 'Bài 22 · Hộp số 3 trục & Số lùi (H22.4 / H24.3)',
    doNow: 'Bấm lần lượt Số 1 → 2 → 3 → 4 (truyền thẳng i=1) → R (đảo chiều qua BR 11) và đổi sang Hộp số 2 trục FF!',
    body: 'Các cặp bánh răng kích thước khác nhau tạo nhiều tỉ số truyền thay đổi mô-men/vận tốc. Đồng tốc G1, G2 giúp gài số êm; G3 đẩy bánh răng (11) xen vào giữa (9) và (10) để đảo chiều quay ở số R. Lái xe thật thì phải đạp li hợp rồi mới gạt số.',
    ask: {q: 'Đâu là đường truyền mô-men đúng ở Số 4 (Số truyền thẳng, Hình 24.7)?', o: ['I → II → III qua cặp nhỏ nhất', 'G2 nối thẳng trục sơ cấp (I) với trục thứ cấp (III) không truyền tải qua trục trung gian (II)', 'Đi qua bánh răng lùi (11)'], a: 1, e: 'Ở số 4, ống gài G2 khoá trục (I) với trục (III) thành một khối, i = 1. Trục trung gian (II) vẫn quay nhưng không truyền mô-men.'}},
  {station: 'cardan', tab: 'diagram', title: 'Bài 24 · Truyền lực Các-đăng & Khớp trượt (H24.9)',
    doNow: 'Bật [Qua mô gập ghềnh], kéo [Góc β] lên 24° xem Khớp trượt then hoa (7) co giãn, rồi thử [Lệch pha 90°]!',
    body: 'Khi cầu sau nhún lên xuống theo mặt đường, góc lệch β và khoảng cách AB đổi liên tục. Hai khớp chữ thập giữ góc và khớp trượt then hoa (7) bù sai lệch chiều dài.',
    ask: {q: 'Để triệt tiêu hiện tượng dao động tốc độ góc ("khác tốc"), hai khớp chữ thập trên trục các-đăng phải lắp thế nào?', o: ['Lắp lệch nhau đúng 90°', 'Hai nạng khớp trên cùng trục nối phải nằm cùng pha trong một mặt phẳng và góc β₁ ≈ β₂', 'Hàn cứng khớp không cho xoay'], a: 1, e: 'Một khớp chữ thập đơn làm trục ra lúc nhanh lúc chậm hai lần mỗi vòng. Khớp thứ hai lắp cùng pha, góc bằng nhau thì bù đúng phần đó.'}},
  {station: 'differential', tab: 'diagram', title: 'Bài 22 · Truyền lực chính & Vi sai (H22.6 / H24.10)',
    doNow: 'Chọn [Rẽ Trái] quan sát bánh ngoài quay nhanh hơn, rồi thử [Trượt sa lầy 1 bánh] và bấm [Khóa Vi sai / TCS]!',
    body: 'Cặp bánh răng côn đổi phương 90° và giảm tốc tăng mô-men. Khi xe rẽ vòng, bánh răng hành tinh tự quay trên trục vi sai giúp hai bán trục quay khác tốc (nL + nR = 2·n_vỏ). Kéo [Bán kính cua] nhỏ lại thì hai bánh chênh nhau nhiều hơn.',
    ask: {q: 'Trong bộ vi sai ô tô, chi tiết nào quyết định tỉ số truyền lực chính i₀?', o: ['Số răng bánh răng côn chủ động (1) và bánh răng côn bị động vành chậu (2)', 'Chiều dài cần số', 'Lò xo hồi vị bàn đạp'], a: 0, e: 'i₀ = Z₂/Z₁. Trong mô hình, vành chậu 41 răng, bánh chủ động 10 răng nên i₀ = 4,1.'}},
  {station: 'dyno_ops', tab: 'diagram', title: 'Bài 22 · Thử tải Leo dốc, Vận hành & Phiếu A4',
    doNow: 'Thử dốc 18% với Số 4 vs Số 1 trên Cần số sàn (H22.7a), hoặc đổi sang Cần số tự động P–R–N–D (H22.7b) kiểm chứng liên động phanh!',
    body: 'Cần đưa hộp số sàn về N trước khi đề máy và chỉ vào số R khi xe dừng hẳn; hộp số tự động phải đạp phanh dừng hẳn trước khi về P (KNTT tr.120).',
    ask: {q: 'Vì sao phải đưa cần số sàn về vị trí trung gian N trước khi khởi động động cơ (KNTT tr.120)?', o: ['Để xe tự chạy ngay khi bấm đề', 'Tránh xe bất ngờ lao chồm gây tai nạn và giảm tải nặng cho mô-tơ khởi động', 'Để tiết kiệm dầu bôi trơn'], a: 1, e: 'Đang ở số mà đề máy thì mô-tơ đề kéo cả xe chạy theo, dễ gây tai nạn. Về N thì động cơ quay tự do.'}},
];

export function getContextDoNow(S, st) {
  if (S.station === 'gearbox' && S.gbMode === '2shaft') return '3B (Hộp số 2 trục FF H22.5): Bấm Số 1→4 xem 2 bộ đồng tốc trượt trên trục thứ cấp (3) truyền song song sang vi sai cầu trước!';
  if (S.station === 'dyno_ops' && S.opsMode === 'auto') return '6B (Tự động P–R–N–D H22.7b): Thử bấm P hoặc R khi chưa đạp phanh xem cảnh báo liên động, rồi kéo Độ dốc lên 20% ở D xem tự về số thấp!';
  return st.doNow;
}

const CAU_IN = [
  'Kể tên các bộ phận mô-men đi qua từ động cơ đến bánh xe chủ động ở xe cầu sau (FR). Xe cầu trước (FF) bỏ được bộ phận nào?',
  'Khi đạp hết bàn đạp li hợp, chi tiết nào tách khỏi chi tiết nào? Vì sao khi khởi hành phải nhả bàn đạp từ từ?',
  'Ở số 1, i = 3,71. Trục vào quay 2200 vòng/phút thì trục ra quay bao nhiêu? Vì sao leo dốc phải về số thấp?',
  'Số lùi làm trục ra quay ngược nhờ thêm chi tiết nào?',
  'Trục các-đăng cần khớp chữ thập để làm gì, cần khớp trượt then hoa để làm gì?',
  'Vỏ vi sai quay 227 vòng/phút, bánh trái quay 193 vòng/phút. Tính tốc độ bánh phải. Xe đang rẽ về bên nào?',
];

export function openPrintDrivetrainSheet(S) {
  const cl = computeClutchState(S), gb = computeGearboxState(S), cd = computeCardanState(S), df = computeDiffState(S), vm = computeVehicleMetrics(S);
  const w = window.open('', '_blank', 'width=860,height=920');
  if (!w) return;
  w.document.write(vnHtml(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu Thực hành Chặng 5 — Hệ thống Truyền lực Ô tô</title>
  <style>body{font:14px/1.55 "Be Vietnam Pro",system-ui,sans-serif;color:#111;max-width:780px;margin:24px auto;padding:0 16px}
  h1{font-size:20px;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #475569;padding:7px 10px;text-align:left;font-size:13px}
  th{background:#f1f5f9}.q{margin:10px 0;padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px}.q p{margin:8px 0 0;height:20px;border-bottom:1px dotted #475569}@media print{button{display:none}.q{break-inside:avoid}}</style></head><body>
  <button onclick="window.print()" style="float:right;padding:8px 16px;font-weight:700;cursor:pointer">In phiếu A4</button>
  <div><b>TRƯỜNG THPT VÕ TRƯỜNG TOẢN · BỘ MÔN CÔNG NGHỆ 11</b></div>
  <h1>PHIẾU THÍ NGHIỆM 3D: Ô TÔ &amp; HỆ THỐNG TRUYỀN LỰC (CHƯƠNG VII · BÀI 21–22)</h1>
  <p>Họ và tên học sinh: .......................................................... Lớp: 11...... Ngày: ....../....../202...</p>
  <table><tr><th>Cụm Truyền lực</th><th>Thông số đo trực tiếp trên Phòng Lab 3D</th><th>Trạng thái Kĩ thuật</th></tr>
  <tr><td>Ly hợp ma sát (H22.3)</td><td>Bàn đạp: <b>${cl.pct}%</b> · Truyền mô-men: ${Math.round(cl.engageK * 100)}%</td><td>Nhiệt đĩa: ${cl.discTempC}°C (Đĩa ép lùi ${cl.gapMm} mm)</td></tr>
  <tr><td>Hộp số &amp; Các-đăng</td><td>Tay số: <b>${gb.spec.label} (i = ${gb.ratio})</b> · Góc β: ${cd.betaDeg}°</td><td>Khớp trượt: +${cd.splineSlideMm} mm (${cd.badPhase ? 'Lệch pha!' : 'Đồng tốc'})</td></tr>
  <tr><td>Vi sai &amp; Băng thử</td><td>n_vỏ = <b>${Math.round(df.caseRpm)}</b> · nL = ${Math.round(df.leftRpm)} · nR = ${2 * Math.round(df.caseRpm) - (df.tractionLost ? 0 : Math.round(df.leftRpm))} v/p</td><td>iΣ = ${vm.totalRatio} · M_bx = ${vm.wheelTorqueNm} N·m · N_ĐC ≥ ${vm.nReqKw} kW</td></tr></table>
  <h3>Câu hỏi vận dụng</h3>
  ${CAU_IN.map((x, i) => `<div class="q"><b>Câu ${i + 1}. ${x}</b><p>Trả lời:</p><p></p></div>`).join('')}
  </body></html>`));
  w.document.close();
}

export function runSelfCheck() {
  const g1 = computeGearboxState({gear: '1', rpm: 2000}), g4 = computeGearboxState({gear: '4', rpm: 2000}), gR = computeGearboxState({gear: 'R', rpm: 2000});
  const dLeft = computeDiffState({rpm: 2400, gear: '2', diffMode: 'left'});
  const cBad = computeCardanState({cardanDeg: 25, badPhase: true});
  const cAng = computeCardanAngles(1.1, 0.42, false), vm2 = computeVehicleMetrics({gear: '2', rpm: 2200, gradePct: 12});
  const checks = [
    Object.keys(STATIONS).length === 6 && LAYOUT_MODES.length === 6 && Object.keys(PART_INFO).length >= 18,
    computeClutchState({clutchPct: 0}).engageK === 1 && computeClutchState({clutchPct: 100}).engageK === 0,
    g1.ratio > g4.ratio && g4.ratio === 1 && gR.ratio < 0 && gR.outRpm < 0,
    cBad.fluctPct > 15 && computeCardanState({cardanDeg: 25, badPhase: false}).fluctPct === 0 && Math.abs(cAng.out - 1.1) < 1e-10,
    Math.abs((dLeft.leftRpm + dLeft.rightRpm) - 2 * dLeft.caseRpm) < 1e-4 && computeDiffState({rpm: 2400, gear: '2', diffMode: 'slip'}).leftRpm === 0,
    vm2.gearForceOf('2') === vm2.tractiveN && Object.keys(GEAR_SPECS).length === 6 && DRV_QUIZ.length === 8,
  ];
  return {pass: checks.filter(Boolean).length, total: checks.length};
}
