// Tiến trình 6 Chặng Sư phạm, Phiếu In A4 & Tự Kiểm toán Toán học — Chặng 6 (Hoàn tất 100% SGK Công nghệ 11).
import {STATIONS, PART_INFO, CHS_QUIZ} from './chassis_db.js';
import {vnHtml} from '../kit/vn.js';
import {computeTireState, computeSuspState, computeSteerState, computeHydBrakeState, computeAirAbsState, computeElecSafetyState} from './kinematics_sim.js';

export const STEPS = [
  {station: 'wheel_tire', tab: 'diagram', title: 'Bài 23 · Bánh xe & Lốp không săm 7 lớp (H23.2–23.8)',
    doNow: 'Quan sát 7 lớp lốp cắt bổ, thử đổi [Vành thép Xe tải] và kéo [Áp suất lốp] xuống 1,72 bar để thấy tốn xăng +5%, mòn nhanh −25%!',
    body: 'Lốp không săm gồm 7 lớp với các lớp sợi mành (3) chịu lực chính, tanh lốp (6) neo kín vào vành. Định kì 10.000 km cần đảo lốp chữ X (H23.8).',
    ask: {q: 'Khi lốp non hơi hơn chuẩn 25% sẽ gây tác hại nào (KNTT tr.121)?', o: ['Chạy êm và bền hơn', 'Tăng tiêu hao nhiên liệu ~5% và giảm tuổi thọ lốp ~25%', 'Không thay đổi gì'], a: 1, e: 'Theo KNTT tr.121: non hơi 25% thì lốp bẹp nhiều, lực cản lăn tăng, tốn thêm khoảng 5% nhiên liệu và giảm khoảng 25% tuổi thọ lốp.'}},
  {station: 'suspension', tab: 'diagram', title: 'Bài 23/25 · Hệ thống Treo & Giảm chấn Ống kép',
    doNow: 'Chuyển qua lại giữa [Treo Độc lập + Thanh ổn định] và [Treo Phụ thuộc Nhíp lá / Khí nén] rồi mở [Cắt bổ Giảm chấn]!',
    body: 'Hệ thống treo gồm đàn hồi, giảm chấn và dẫn hướng. Treo độc lập giữ thân xe êm; giảm chấn thủy lực tiết lưu dầu biến dao động thành nhiệt.',
    ask: {q: 'Chi tiết nào biến cơ năng dao động thành nhiệt năng tỏa ra vỏ ngoài?', o: ['Lò xo xoắn', 'Bộ phận giảm chấn thủy lực (van tiết lưu)', 'Tanh lốp'], a: 1, e: 'Pít-tông ép dầu qua lỗ tiết lưu nhỏ, ma sát trong dầu biến cơ năng dao động thành nhiệt rồi toả ra vỏ. Lò xo chỉ tích rồi trả lại năng lượng.'}},
  {station: 'steering', tab: 'diagram', title: 'Bài 24/25 · Hệ thống Lái & Hình thang Ackermann',
    doNow: 'Kéo [Góc đánh lái] Trái/Phải quan sát khoang dầu trợ lực Đỏ/Xanh (H24.5), hoặc bật [Hình thang 11 CT] kiểm tra tia Tâm O!',
    body: 'Cơ cấu lái tạo tỉ số truyền chính; trợ lực thủy lực đẩy pít-tông hỗ trợ người lái; hình thang lái Ackermann ép δ_trong > δ_ngoài để bánh không trượt ngang.',
    ask: {q: 'Vì sao khi quay vòng trái, góc rẽ của bánh dẫn hướng bên trái lại lớn hơn bên phải?', o: ['Do hình thang lái giữ hai đường tâm trục bánh giao đúng tâm quay tức thời O', 'Do lắp lệch vành', 'Do mất dầu phanh'], a: 0, e: 'Rẽ trái thì bánh trái ở phía trong cua, chạy vòng tròn nhỏ hơn nên phải quay góc lớn hơn. Khi đó đường tâm trục các bánh cùng gặp nhau tại tâm O trên cầu sau.'}},
  {station: 'hyd_brake', tab: 'diagram', title: 'Bài 25 · Phanh Thủy lực 2 dòng (Đĩa & Tang trống)',
    doNow: 'Kéo [Bàn đạp phanh], bấm [Rò rỉ Khoang A] chứng minh Khoang B vẫn phanh an toàn, rồi chuyển xem [Phanh Tang trống & Phanh đỗ]!',
    body: 'Xi lanh phanh chính kép (H25.3) tách 2 khoang độc lập tăng độ tin cậy. Cơ cấu phanh đĩa thông gió tự điều chỉnh khe hở khi má mòn.',
    ask: {q: 'Nếu dòng dẫn động phanh Khoang A bị đứt/rò rỉ dầu hoàn toàn thì xe có phanh được nữa không?', o: ['Mất phanh 100% lập tức', 'Vẫn phanh được nhờ pít-tông thứ cấp và Khoang B độc lập (nhưng quãng dừng dài hơn)', 'Chỉ dùng vô-lăng để phanh'], a: 1, e: 'Pít-tông sơ cấp đi hẫng rồi đẩy pít-tông thứ cấp, Khoang B vẫn có áp suất. Xe còn phanh được nhưng yếu hơn, bàn đạp thấp hơn và quãng dừng dài hơn.'}},
  {station: 'air_abs', tab: 'diagram', title: 'Bài 25 · Phanh Khí nén S-Cam 12 CT & Phanh ABS',
    doNow: 'Đạp bàn đạp phanh khí nén quay cam S-Cam (H25.4), sau đó mở [Sa bàn Ướt: Bật vs Tắt ABS] kiểm nghiệm đánh lái tránh cọc tiêu!',
    body: 'Xe tải lớn dùng khí nén (8–10 bar) đẩy màng ngăn quay cam S ép guốc phanh (cần chỉnh khe định kì). ABS nhấp nhả giữ độ trượt ~18% chống văng trượt.',
    ask: {q: 'Khi phanh gấp trên đường mưa trơn, bật ABS có tác dụng quyết định nào?', o: ['Làm bánh quay ngược lại', 'Chống bó cứng bánh để người lái vẫn giữ được hướng lái tránh vật cản & giảm văng xe', 'Tắt động cơ tự động'], a: 1, e: 'Bánh không bị hãm cứng thì vẫn lăn nên còn lực bám ngang, người lái còn điều khiển được hướng.'}},
  {station: 'elec_safety', tab: 'diagram', title: 'Bài 26–27 · Điện Ô tô, Tablo 9 đèn, Túi khí & An toàn 50 m',
    doNow: 'Trải nghiệm 4 mô-đun [6A Điện & Đề Bendix], [6B Đèn Cốt/Pha & Tablo 9 đèn], [6C Buồng lái Đai & Túi khí], [6D Đối đầu 50 m & Đổ đèo]!',
    body: 'Ắc quy cấp điện lúc đề; khóa tự trả về ON để máy phát nạp 14,2 V. Đèn cốt chúc gần, dải sáng ít nhất 50 m (QCVN 09/BGTVT); thắt đai 3 điểm cùng túi khí SRS; giữ cự li 50 m và về số thấp khi đổ đèo dài.',
    ask: {q: 'Khi thấy đèn cảnh báo màu ĐỎ sáng trên bảng Tablo (H26.4), người lái cần làm gì?', o: ['Tiếp tục chạy nhanh thêm', 'Dừng xe ở nơi an toàn và kiểm tra ngay vì đang có sự cố nghiêm trọng', 'Tắt đèn pha là hết'], a: 1, e: 'Màu đỏ là sự cố nghiêm trọng hoặc nguy hiểm, phải dừng ở nơi an toàn và kiểm tra. Màu vàng là cần kiểm tra sớm, màu xanh là hệ thống đang hoạt động.'}},
];

export function getContextDoNow(S, st) {
  if (S.station !== 'elec_safety') return st.doNow;
  const es = computeElecSafetyState(S);
  if (es.mode === 'bendix_supply') return '6A: Bấm [▶ Đề nổ tự trả] xem khóa vặn START gài Bendix nổ máy rồi tự trả về ON nạp 14,2V; kéo [Tua máy] & [Điện áp bình]!';
  if (es.mode === 'ext_lights') return '6B: Đổi [Đèn Cốt 50m] với [Đèn Pha 100m], kéo [Độ tối Đêm] và BẤM TRỰC TIẾP 9 biểu tượng trên Bảng Tablo để chẩn đoán!';
  if (es.mode === 'cockpit_srs') return '6C: So sánh [Đai 3 điểm: ĐÃ THẮT] với [BỎ ĐAI] khi va chạm, kéo [Tua chậm 0–120 ms] soi khoảnh khắc túi khí SRS đỡ đầu!';
  return es.roadScene === 'downhill_gear'
    ? '6D (Đổ đèo H25.7): So sánh [Số thấp Phanh động cơ] với [Rà phanh Số cao bốc khói] và kéo [Độ dốc đèo 6°–14°]!'
    : '6D (Đối đầu 50m H25.1): Kéo [Tốc độ xe] lên 85 km/h và bật [Đường Mưa trơn] kiểm chứng quãng dừng vượt mốc 50 m!';
}

export function openPrintChassisSheet(S) {
  const ts = computeTireState(S), sp = computeSuspState(S), st = computeSteerState(S);
  const hb = computeHydBrakeState(S), ab = computeAirAbsState(S), es = computeElecSafetyState(S);
  const w = window.open('', '_blank', 'width=860,height=920');
  if (!w) return;
  w.document.write(vnHtml(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu Thực hành Chặng 6 — Khung gầm, Điện &amp; An toàn Ô tô</title>
  <style>body{font:14px/1.55 "Be Vietnam Pro",system-ui,sans-serif;color:#111;max-width:780px;margin:24px auto;padding:0 16px}
  h1{font-size:20px;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #475569;padding:7px 10px;text-align:left;font-size:13px}
  th{background:#f1f5f9}.q{margin:10px 0;padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px}@media print{button{display:none}}</style></head><body>
  <button onclick="window.print()" style="float:right;padding:8px 16px;font-weight:700;cursor:pointer">🖨️ In phiếu A4</button>
  <div><b>TRƯỜNG THPT VÕ TRƯỜNG TOẢN · BỘ MÔN CÔNG NGHỆ 11</b></div>
  <h1>PHIẾU THÍ NGHIỆM 3D: KHUNG GẦM, ĐIỆN &amp; AN TOÀN Ô TÔ (BÀI 23–27)</h1>
  <p>Họ và tên học sinh: .......................................................... Lớp: 11...... Ngày: ....../....../202...</p>
  <table><tr><th>Hệ thống Khung gầm &amp; An toàn</th><th>Thông số đo trực tiếp trên Phòng Lab 3D</th><th>Nhận xét Kĩ thuật</th></tr>
  <tr><td>Bánh xe &amp; Lốp 7 lớp (H23.4)</td><td>Áp suất: <b>${ts.barThuc} bar</b> · Lún: ${ts.deflectMm} mm</td><td>Nhiên liệu +${ts.fuelExtraPct}% · Tuổi thọ −${ts.lifeLossPct}%</td></tr>
  <tr><td>Hệ thống Treo &amp; Giảm chấn</td><td>Chế độ: <b>${{indep: 'Độc lập MacPherson', dep_leaf: 'Phụ thuộc nhíp lá', dep_air: 'Phụ thuộc khí nén', damper_cut: 'Cắt bổ giảm chấn'}[sp.mode]}</b> · Gờ: ${sp.bumpMm} mm</td><td>Nghiêng cầu: ${sp.axleTiltDeg}° · Tỏa nhiệt: ${sp.heatW} W</td></tr>
  <tr><td>Hệ thống Lái Ackermann</td><td>δ_trong: <b>${st.degIn}°</b> · δ_ngoài: <b>${st.degOut}°</b></td><td>R_quay: ${st.turnRadiusM} m · Lực lái: ${st.handForceN} N</td></tr>
  <tr><td>Phanh Thủy lực &amp; Khí nén / ABS</td><td>Khoang A/B: ${hb.pABar}/${hb.pBBar} bar · S-Cam: ${ab.sCamDeg}°</td><td>${ab.wet ? 'Đường ướt' : 'Đường khô'} ${ab.speedKmh} km/h: Có ABS ${ab.stopDistAbs} m vs Không ${ab.stopDistLock} m</td></tr>
  <tr><td>Điện, Đèn, SRS &amp; An toàn 50 m</td><td>Khóa ${es.ign}: <b>${es.battV} V</b> (${es.rpmNow} v/p) · Đèn: ${{low: `Cốt (${es.beamRangeM} m)`, high: `Pha (${es.beamRangeM} m)`, off: 'Tắt'}[es.beam]}</td><td>Đai: ${es.seatbeltOn ? 'Đã thắt' : 'Bỏ đai'} · Dừng 50m: <b>${es.totalStopM} m</b> (${es.safe50m ? 'An toàn' : 'Nguy hiểm!'})</td></tr></table>
  <h3>Câu hỏi Chẩn đoán &amp; Vận dụng Thực tiễn (5 PDF SGK)</h3>
  ${CHS_QUIZ.slice(0, 6).map((x) => `<div class="q"><b>${x.q}</b><br>Trả lời: ........................................................................................................................</div>`).join('')}
  </body></html>`));
  w.document.close();
}

export function runSelfCheck() {
  const tsLow = computeTireState({tireBar: 1.725});
  const spInd = computeSuspState({suspMode: 'indep', bumpMm: 40, prog: 0.25});
  const spDep = computeSuspState({suspMode: 'dep_leaf', bumpMm: 40, prog: 0.25});
  const st = computeSteerState({steerDeg: -26});
  const cotDiff = Math.abs((1 / Math.tan(st.degOut * Math.PI / 180)) - (1 / Math.tan(st.degIn * Math.PI / 180)) - st.kBL);
  const hbLeak = computeHydBrakeState({brakePct: 90, leakCircuitA: true});
  const ab = computeAirAbsState({brakePct: 90, wetRoad: true});
  const esStart = computeElecSafetyState({ignState: 'START'}), esOn = computeElecSafetyState({ignState: 'ON'});
  const checks = [
    Object.keys(STATIONS).length === 6 && STEPS.length === 6 && Object.keys(PART_INFO).length >= 22,
    Math.abs(tsLow.fuelExtraPct - 5.0) < 0.2 && tsLow.lifeLossPct === 25,
    spInd.bodyRollDeg < 1.0 && spDep.axleTiltDeg > 4.0,
    st.degIn > st.degOut && cotDiff < 1e-3,
    hbLeak.pABar === 0 && hbLeak.pBBar >= 65 && ab.stopDistAbs < ab.stopDistLock * 0.72,
    esStart.bendixEngaged === true && esOn.bendixEngaged === false && CHS_QUIZ.length === 8,
  ];
  return {pass: checks.filter(Boolean).length, total: checks.length};
}
