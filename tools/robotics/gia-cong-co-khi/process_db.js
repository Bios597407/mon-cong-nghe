// Cơ sở dữ liệu chuẩn SGK CN11: Chế độ cắt độc lập, góc dao tiện, 5 mối hàn Hình 8.4, 8 bước Mặt bích Bảng 9.1 & 5 ca Phế phẩm.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export const STATIONS = {
  turning: {id: 'turning', short: '1·Tiện', name: 'Gia công Tiện vạn năng', group: 'Có phoi', lesson: 'Bài 8 · tr.43',
    mainMotion: 'Phôi quay tròn quanh trục chính n (tạo Vc)', feedMotion: 'Dao tịnh tiến dọc Sd, ngang Sng hoặc chéo Sch = √(Sng²+Sd²)'},
  milling: {id: 'milling', short: '2·Phay', name: 'Gia công Phay bằng dao phay đĩa/đứng', group: 'Có phoi', lesson: 'Bài 8 · tr.44',
    mainMotion: 'Dao phay nhiều lưỡi quay tròn (V, n)', feedMotion: 'Bàn máy mang phôi tịnh tiến 3 phương dọc – ngang – đứng (S m/phút)'},
  drilling: {id: 'drilling', short: '3·Khoan', name: 'Gia công Khoan đứng', group: 'Có phoi', lesson: 'Bài 8 · tr.42',
    mainMotion: 'Mũi khoan ruột gà quay tròn (Vc)', feedMotion: 'Mũi khoan đồng thời tịnh tiến xuống dọc trục S (mm/vg); phôi đứng yên'},
  casting: {id: 'casting', short: '4·Đúc & Rèn', name: 'Đúc khuôn cát & Rèn tự do / Rèn khuôn (CD H7.5–7.6)', group: 'Không phoi', lesson: 'KNTT B8 · CD B7',
    mainMotion: 'Điền đầy khuôn cát hoặc biến dạng dẻo dưới ngoại lực P (Rèn)', feedMotion: 'Nguội đông đặc (Đúc) / Đập tự do hoặc ép trong lòng khuôn (Rèn)'},
  welding: {id: 'welding', short: '5·Hàn', name: 'Hàn hồ quang (5 liên kết Hình 8.4)', group: 'Không phoi', lesson: 'Bài 8 · tr.41–42',
    mainMotion: 'Tia lửa hồ quang nung chảy mép hàn & que hàn', feedMotion: 'Kết tinh tạo mối hàn kín bền (nhiệt không đều dễ cong vênh)'},
  flange: {id: 'flange', short: '6·Mặt bích 8B', name: 'Quy trình gia công Mặt bích thép C45', group: 'Bài 9 · Bảng 9.1', lesson: 'Bài 9 · tr.46–47',
    mainMotion: 'Máy tiện (Bước 1–6) + Máy khoan đứng (Bước 7–8)', feedMotion: 'Phôi Ø105×45 → Mặt bích Ø100/Ø50 dài 40, vòng tâm Ø75, 4 lỗ bậc Ø14/Ø9'},
};

export const TOOL_ANGLES = {
  alpha: 8, gamma: 15, beta: 67,
  notes: ['Mặt trước (thoát phoi, góc trước γ = 15°)', 'Mặt sau (giảm ma sát với phôi, góc sau α = 8°)', 'Góc sắc β = 90° − α − γ = 67°'],
};

export const WELD_JOINTS = [
  {id: 'lap', name: '1. Liên kết chồng', desc: 'Hai tấm đặt chồng bậc mép lên nhau, hàn 2 mối hàn góc ở hai mép bậc trên và dưới.'},
  {id: 'butt', name: '2. Liên kết giáp mối', desc: 'Hai tấm đồng phẳng vát mép chữ V đối đầu, mối hàn lấp đầy rãnh V có mũ lồi nhẹ.'},
  {id: 'tee', name: '3. Liên kết chữ T', desc: 'Tấm đứng đặt vuông góc trên mặt tấm ngang (không xuyên qua), hàn 2 mối góc đối xứng chân chữ T.'},
  {id: 'corner', name: '4. Liên kết góc', desc: 'Hai tấm ghép vuông góc chữ L tại cạnh biên, hàn góc trong và mép vát góc ngoài.'},
  {id: 'edge', name: '5. Liên kết gấp mép', desc: 'Hai tấm dựng đứng áp sát song song với nhau, mối hàn phủ tròn trên đỉnh mép chung.'},
];

export const FLANGE_STEPS = [
  {step: 0, fig: 'Phôi', name: 'Bước 0 · Chọn phôi C45 Ø105 × 45 mm', machine: 'Chuẩn bị phôi', tool: 'Phôi cán tròn C45', setup: 'Chưa gá',
    dBig: 105, dSmall: 105, dLeft: 105, dRight: 105, lenLeft: 22.5, lenRight: 22.5, lenTotal: 45,
    chamfLeft: false, chamfStep: false, chamfRight: false, holes: 0, counterbore: false, pitchD: 75, holeD: 9, cboreD: 14, cboreDepth: 9,
    note: 'Đường kính phôi Ø105 > Ø100 và dài 45 > 40 mm để chừa lượng dư cắt bỏ vỏ thô (SGK tr.46).'},
  {step: 1, fig: 'Hình 9.3', name: 'Bước 1 · Tiện (khoả) mặt đầu thứ nhất', machine: 'Máy tiện', tool: 'Dao đầu cong', setup: 'Gá lần 1 (kẹp đầu thô)',
    dBig: 105, dSmall: 105, dLeft: 105, dRight: 105, lenLeft: 22.5, lenRight: 20, lenTotal: 42.5,
    chamfLeft: false, chamfStep: false, chamfRight: false, holes: 0, counterbore: false, pitchD: 75, holeD: 9, cboreD: 14, cboreDepth: 9,
    note: 'Dao đầu cong chạy ngang Sng hướng tâm khoả phẳng mặt đầu làm chuẩn đo chiều dài 20 mm.'},
  {step: 2, fig: 'Hình 9.4', name: 'Bước 2 · Tiện trụ Ø100 dài 20 mm', machine: 'Máy tiện', tool: 'Dao vai', setup: 'Giữ nguyên gá 1',
    dBig: 100, dSmall: 105, dLeft: 105, dRight: 100, lenLeft: 22.5, lenRight: 20, lenTotal: 42.5,
    chamfLeft: false, chamfStep: false, chamfRight: false, holes: 0, counterbore: false, pitchD: 75, holeD: 9, cboreD: 14, cboreDepth: 9,
    note: 'Giữ nguyên gá đặt Bước 1 (SGK tr.48) dùng Dao vai chạy dọc Sd tiện trụ ngoài đạt Ø100 dài 20 mm.'},
  {step: 3, fig: 'Hình 9.5', name: 'Bước 3 · Vát mép 1×45°', machine: 'Máy tiện', tool: 'Dao đầu cong', setup: 'Giữ nguyên gá 1',
    dBig: 100, dSmall: 105, dLeft: 105, dRight: 100, lenLeft: 22.5, lenRight: 20, lenTotal: 42.5,
    chamfLeft: false, chamfStep: false, chamfRight: false, holes: 0, counterbore: false, pitchD: 75, holeD: 9, cboreD: 14, cboreDepth: 9,
    note: 'Giữ nguyên gá 1 vát mép 1×45° cạnh phải trụ Ø100 (khi đảo đầu ở Bước 4 mép vát này sẽ nằm bên trái).'},
  {step: 4, fig: 'Hình 9.6', name: 'Bước 4 · Đảo đầu, tiện mặt đầu thứ hai cách bậc 20 mm', machine: 'Máy tiện', tool: 'Dao đầu cong', setup: 'Gá lần 2 (đảo đầu kẹp trụ Ø100)',
    dBig: 100, dSmall: 105, dLeft: 100, dRight: 105, lenLeft: 20, lenRight: 20, lenTotal: 40,
    chamfLeft: true, chamfStep: false, chamfRight: false, holes: 0, counterbore: false, pitchD: 75, holeD: 9, cboreD: 14, cboreDepth: 9,
    note: 'Đảo đầu kẹp vào trụ tinh Ø100, khoả mặt đầu còn lại cách vai bậc đúng 20 mm (tổng dài chi tiết 40 mm).'},
  {step: 5, fig: 'Hình 9.7', name: 'Bước 5 · Tiện trụ Ø50 dài 20 mm và tiện vai bậc', machine: 'Máy tiện', tool: 'Dao vai', setup: 'Giữ nguyên gá 2',
    dBig: 100, dSmall: 50, dLeft: 100, dRight: 50, lenLeft: 20, lenRight: 20, lenTotal: 40,
    chamfLeft: true, chamfStep: false, chamfRight: false, holes: 0, counterbore: false, pitchD: 75, holeD: 9, cboreD: 14, cboreDepth: 9,
    note: 'Dùng Dao vai tiện trụ Ø50 dài 20 mm và vai bậc vuông 90°. Từ Ø105 xuống Ø50 thực tế phải tiện nhiều lượt; mô hình gộp lại thành một lượt cho dễ xem.'},
  {step: 6, fig: 'Hình 9.8', name: 'Bước 6 · Vát mép hai đầu trụ (C1×45°)', machine: 'Máy tiện', tool: 'Dao đầu cong', setup: 'Giữ nguyên gá 2',
    dBig: 100, dSmall: 50, dLeft: 100, dRight: 50, lenLeft: 20, lenRight: 20, lenTotal: 40,
    chamfLeft: true, chamfStep: true, chamfRight: true, holes: 0, counterbore: false, pitchD: 75, holeD: 9, cboreD: 14, cboreDepth: 9,
    note: 'Vát mép C1×45° cho cả hai mép bên phải: mép ngoài vành Ø100 và mép đầu trụ Ø50 (Hình 9.8).'},
  {step: 7, fig: 'Hình 9.9', name: 'Bước 7 · Lấy dấu và khoan 4 lỗ Ø9 (vòng tâm Ø75)', machine: 'Máy khoan đứng', tool: 'Mũi khoan Ø9', setup: 'Gá bàn khoan (lưng Ø100 ngửa lên)',
    dBig: 100, dSmall: 50, dLeft: 100, dRight: 50, lenLeft: 20, lenRight: 20, lenTotal: 40,
    chamfLeft: true, chamfStep: true, chamfRight: true, holes: 4, counterbore: false, pitchD: 75, holeD: 9, cboreD: 14, cboreDepth: 9,
    note: 'Đặt mặt lưng vành Ø100 ngửa lên trên bàn khoan (cổ Ø50 quay xuống dưới), khoan 4 lỗ suốt Ø9 trên vòng Ø75.'},
  {step: 8, fig: 'Hình 9.10', name: 'Bước 8 · Khoan lỗ bậc Ø14 sâu 9 mm', machine: 'Máy khoan đứng', tool: 'Mũi khoan bậc Ø14/Ø9', setup: 'Gá bàn khoan (lưng Ø100 ngửa lên)',
    dBig: 100, dSmall: 50, dLeft: 100, dRight: 50, lenLeft: 20, lenRight: 20, lenTotal: 40,
    chamfLeft: true, chamfStep: true, chamfRight: true, holes: 4, counterbore: true, pitchD: 75, holeD: 9, cboreD: 14, cboreDepth: 9,
    note: 'Dùng mũi khoan bậc khoét 4 lỗ Ø14 sâu 9 mm từ mặt lưng phẳng vành Ø100 để chìm đầu bu lông (Hình 9.2).'},
];

export const DEFECT_CASES = {
  none: {id: 'none', name: 'Quy trình chuẩn Bảng 9.1', ok: true, runout: '0,01 mm', dim: 'Ø100/Ø50 · L=40 · 4×Ø14/Ø9',
    msg: 'ĐẠT CHUẨN TCVN! Đủ 4 lỗ bậc Ø14 sâu 9 mm trên vòng tâm Ø75, đồng tâm và đúng vai bậc vuông 90°.'},
  no_allowance: {id: 'no_allowance', buoc: 5, name: 'Lỗi 1: Chọn phôi Ø100×40 (thiếu lượng dư)', ok: false, runout: '0,04 mm', dim: 'Ø97,6 / L=38,2 (HỤT)',
    msg: 'PHẾ PHẨM HỤT KÍCH THƯỚC! Không chừa lượng dư nên sau khi tiện bỏ vỏ đen, chi tiết bị hụt còn Ø97,6 mm & dài 38,2 mm.'},
  unclamp_early: {id: 'unclamp_early', buoc: 5, name: 'Lỗi 2: Gá lần 2 (Bước 4) kẹp lệch, không rà đồng tâm', ok: false, runout: '2,80 mm (ĐẢO LẮC)', dim: 'Ø50 lệch tâm Ø100!',
    msg: 'PHẾ PHẨM LỆCH TÂM! Khi đảo đầu kẹp vào trụ Ø100 mà không rà bằng đồng hồ so, cổ Ø50 tiện theo tâm máy nên lệch 1,4 mm so với trụ Ø100 (độ đảo 2,8 mm). Mỗi lần tháo ra kẹp lại là thêm một sai số gá đặt, nên SGK tr.48 yêu cầu giữ nguyên gá khi còn làm được.'},
  wrong_tool_step5: {id: 'wrong_tool_step5', buoc: 5, name: 'Lỗi 3: Dùng nhầm Dao đầu cong ở Bước 5', ok: false, runout: '0,02 mm', dim: 'Vai bậc bị đùn R4',
    msg: 'PHẾ PHẨM HỎNG VAI BẬC! Dao đầu cong không cắt được góc vuông 90°, để lại gờ thịt thừa R4 ở vai tiếp giáp Ø50–Ø100.'},
  wrong_tap_drill: {id: 'wrong_tap_drill', buoc: 7, name: 'Lỗi 4: Khoan lỗ mồi bằng Ø ngoài vít (Bài 10)', ok: false, runout: '0,01 mm', dim: 'Mất ren bắt vít!',
    msg: 'PHẾ PHẨM TUỘT REN! Vi phạm SGK tr.50: phải khoan lỗ mồi bằng đường kính trong (chân ren) của vít trước khi taro.'},
};

export const PART_INFO = {
  hop_toc_do: '1. Hộp tốc độ trục chính (Hình 8.7): Điều chỉnh số vòng quay n của mâm cặp và phôi.',
  mam_cap: '2. Mâm cặp 3 chấu (Hình 8.7): Bộ phận chính dùng để gá kẹp chặt phôi tạo chuyển động quay tròn Vc.',
  ban_ga_dao: '3. Bàn gá dao & Bàn xe dao (Hình 8.7): Giữ dao tiện và thực hiện tiến dao dọc Sd, ngang Sng, chéo Sch.',
  u_dong: '4. Ụ động & Mũi tâm (Hình 8.7): Đỡ đầu tự do của phôi dài hoặc lắp mũi khoan tâm trên máy tiện.',
  dao_phay: '1. Trục chính & Dao phay nhiều răng (Hình 8.9–8.10): Quay tròn tạo chuyển động cắt chính V (m/phút).',
  ban_may_phay: 'Bàn máy phay, Ê-tô & Tay quay 3 phương (Hình 8.9): Điều chỉnh chiều sâu t, chiều rộng và tiến phôi S.',
  tay_quay: 'Đầu khoan & Tay quay 3 chấu (Hình 8.6): Puly, đai và bánh răng làm quay trục chính; tay quay đưa mũi khoan tiến xuống S (mm/vg).',
  mui_khoan: 'Mũi khoan ruột gà 2 me xoắn (Hình 8.5): Vừa quay tròn (Vc) vừa tịnh tiến xuống (S) tạo đáy lỗ côn 118°.',
  phoi_khoan: 'Phôi thép kẹp chặt trên ê-tô bàn khoan: Đứng yên cố định trong suốt quá trình khoan.',
  vat_duc: 'Hòm khuôn cát, Ống rót, Đậu hơi & Vật đúc (Hình 8.2): Rót kim loại lỏng điền đầy lòng khuôn tạo phôi.',
  bua_ren: 'Đe rèn, Khuôn rèn & Đầu búa ép (SGK Cánh Diều Hình 7.5–7.6 tr.33): Rèn tự do biến dạng theo các hướng tự do; Rèn khuôn ép kim loại nóng trong lòng khuôn cho độ chính xác và năng suất cao.',
  vat_han: 'Vật hàn 5 kiểu liên kết (Hình 8.4): Chồng, giáp mối, chữ T, góc, gấp mép.',
  mo_han: 'Kìm hàn & Que hàn hồ quang (Hình 8.3a): Tạo hồ quang điện nung chảy mép hàn và que hàn.',
  mat_bich: 'Chi tiết Mặt bích thép C45 (Hình 9.2): Ø100/Ø50 dài 40 mm, vòng tâm Ø75, 4 lỗ bậc Ø14 sâu 9 / Ø9.',
  dao_gia_cong: 'Dao tiện Bảng 9.1: Dao đầu cong (khỏa mặt/vát mép) và Dao vai (tiện trụ & vai bậc vuông 90°).',
  be_may: '5. Thân & Đế máy: Đỡ toàn bộ các cụm chi tiết máy, đảm bảo độ cứng vững khi cắt gọt.',
};

export function computeCutting({station, rpm, sd, sng, depth, amp: rawAmp, sk}) {
  const n = clamp(rpm, 120, 2400), Sd = clamp(sd, 0, 2.0), Sng = clamp(sng, 0, 2.0), t = clamp(depth, 0.2, 6.0);
  if (station === 'turning') {
    const Vc = (Math.PI * 80 * n) / 1000, Sch = Math.hypot(Sd, Sng);
    const coneDeg = Sch > 1e-4 ? (Math.atan2(Sng, Sd) * 180) / Math.PI : 0;
    const overload = Vc * t * Math.max(0.2, Sch) > 760;
    const mode = Sd <= 0.03 && Sng <= 0.03 ? 'Dao đứng yên (chỉnh Sd hoặc Sng > 0)'
      : Sng > 0.03 && Sd > 0.03 ? `Tiện côn chéo Sch (${coneDeg.toFixed(0)}°)`
      : Sng > 0.03 ? 'Chạy dao ngang Sng (khỏa mặt đầu)' : 'Chạy dao dọc Sd (tiện trụ ngoài)';
    return {Vc, Sd, Sng, Sch, coneDeg, depth: t, overload, summary: `${mode} · Vc=${Vc.toFixed(0)} m/ph`};
  }
  if (station === 'milling') {
    const Vc = (Math.PI * 80 * n) / 1000, feedMmin = (Math.max(0.05, Sd) * 0.12 * 8 * n) / 1000;
    return {Vc, feedMmin, depth: t, overload: t > 4.2 && feedMmin > 1.2,
      summary: `Dao phay quay V=${Vc.toFixed(0)} m/ph · Bàn tiến S=${feedMmin.toFixed(2).replace('.', ',')} m/ph · t=${t.toFixed(1).replace('.', ',')} mm`};
  }
  if (station === 'drilling') {
    const Vc = (Math.PI * 16 * n) / 1000, feedMmRev = clamp(sk ?? 0.25, 0.05, 0.6), overload = feedMmRev > 0.45; // Ø16 khoan thép thường chạy khoảng 0,2–0,35 mm/vg
    return {Vc, Sd: feedMmRev, depth: t, overload,
      summary: `Mũi khoan Ø16: Vc=${Vc.toFixed(0)} m/ph · Chạy dao S=${feedMmRev.toFixed(2).replace('.', ',')} mm/vg${overload ? ' · quá lớn, dễ gãy mũi khoan!' : ''}`};
  }
  if (station === 'welding') {
    const amp = rawAmp !== undefined ? clamp(Math.round(rawAmp), 70, 260) : Math.round(70 + t * 32);
    const warpDeg = amp > 195 ? +((amp - 180) * 0.09).toFixed(1) : 0.4;
    return {amp, warpDeg, overload: amp > 210, summary: amp > 195 ? `Dòng ${amp} A quá cao → cong vênh ${String(warpDeg).replace('.', ',')}°!` : `Hồ quang ổn định (${amp} A)`};
  }
  return {Vc: 0, Sd, Sng, Sch: 0, depth: t, overload: false, summary: 'Quy trình chuẩn SGK Công nghệ 11'};
}

export const PREDICTIONS = {
  turning: {prompt: 'DỰ ĐOÁN 3 PHA: Khi Tiện vs Phay, bộ phận nào quay tròn tạo chuyển động cắt chính?',
    setup: {compareMode: true, sd: 0.9, sng: 0.0},
    options: ['Tiện: phôi quay, dao tịnh tiến; Phay: dao quay, bàn mang phôi tịnh tiến 3 phương', 'Cả hai đều cho phôi quay tròn tốc độ cao', 'Tiện: dao quay tròn; Phay: phôi quay tròn'],
    ans: 0, conclusion: 'Kiểm chứng Đối sánh 3D: Trái — mâm cặp quay phôi khi dao tiến dọc Sd; Phải — dao phay quay còn bàn máy mang phôi tịnh tiến!'},
  milling: {prompt: 'DỰ ĐOÁN PHAY: Tăng chiều sâu cắt t và lượng chạy dao S quá lớn cùng lúc sẽ gây ra gì?',
    setup: {compareMode: false, sd: 1.6, depth: 4.8, rpm: 900},
    options: ['Quá tải lưỡi cắt dao phay, rung động mạnh và dễ mẻ răng dao', 'Bề mặt bóng mịn hơn nhiều', 'Không ảnh hưởng tới chế độ cắt'],
    ans: 0, conclusion: 'Kiểm chứng 3D: Lực cắt vượt ngưỡng báo đỏ QUÁ TẢI! Giảm chiều sâu t hoặc lượng chạy dao S hợp lí.'},
  drilling: {prompt: 'DỰ ĐOÁN KHOAN ĐỨNG: Trên máy khoan đứng, mũi khoan ruột gà thực hiện đồng thời mấy chuyển động?',
    setup: {compareMode: false, sk: 0.25},
    options: ['Chỉ quay tròn tại chỗ', '2 chuyển động đồng thời: quay tròn (Vc) và tịnh tiến xuống (S); phôi đứng yên', 'Phôi quay tròn, mũi khoan đứng yên'],
    ans: 1, conclusion: 'Kiểm chứng 3D: Mũi khoan vừa quay vừa ăn sâu vào phôi kẹp trên ê-tô, tạo đáy lỗ côn 118° (Hình 8.5 SGK tr.42).'},
  casting: {prompt: 'DỰ ĐOÁN ĐÚC KHUÔN CÁT: Vật đúc trong khuôn cát sau khi nguội, dỡ khuôn thường có đặc điểm gì?',
    setup: {compareMode: false, depth: 2.0},
    options: ['Độ chính xác và độ bóng cao nhất, không cần cắt gọt', 'Hình dạng phức tạp nhưng độ chính xác chưa cao, thường làm PHÔI cho gia công cắt gọt', 'Chỉ đúc được vật dưới 100 gam'],
    ans: 1, conclusion: 'Kiểm chứng 3D: Kim loại lỏng điền đầy qua ống rót – rãnh dẫn vào lòng khuôn, thu vật đúc làm phôi (SGK tr.40–41).'},
  welding: {prompt: 'DỰ ĐOÁN HÀN HỒ QUANG: Vì sao chi tiết hàn dễ bị cong vênh nếu chọn dòng hàn quá cao?',
    setup: {compareMode: false, depth: 4.8},
    options: ['Do biến dạng nhiệt không đều dọc mối hàn khi nung chảy và kết tinh', 'Do không dùng que hàn', 'Do vật hàn tự xoay'],
    ans: 0, conclusion: 'Kiểm chứng 3D: Dòng > 200 A làm kim loại giãn nở và co rút nhiệt không đều, hai tấm cong vểnh rõ rệt (SGK tr.42)!'},
  flange: {prompt: 'DỰ ĐOÁN BẢNG 9.1: Ở Bước 4, đảo đầu kẹp vào trụ Ø100 mà kẹp lệch, không rà đồng tâm thì gây hậu quả gì?',
    setup: {compareMode: false, fStep: 5, defectId: 'unclamp_early'},
    options: ['Chi tiết nhẹ hơn và bóng hơn', 'Phát sinh sai số gá đặt: cổ Ø50 lệch tâm so với vành Ø100!', 'Tiết kiệm được dao vai'],
    ans: 1, conclusion: 'Kiểm chứng 3D (vẽ phóng đại cho dễ thấy): dao cắt cổ Ø50 đồng tâm với trục máy, còn vành Ø100 bị kẹp lệch nên đảo 2,8 mm (lệch tâm 1,4 mm). Vì vậy phải giữ nguyên gá khi còn làm được (SGK tr.48), buộc phải đảo đầu thì rà lại đồng tâm.'},
};

export const PROC_QUIZ = [
  {id: 'q_phoi', title: 'Chọn kích thước phôi cho Mặt bích Ø100 × 40 mm (Hình 9.2)',
    options: ['Phôi đúng bằng Ø100 × 40 mm', 'Phôi Ø105 × 45 mm (lớn hơn chi tiết để chừa lượng dư)', 'Phôi Ø95 × 38 mm'], ans: 1,
    explain: 'SGK tr.46: Đường kính và chiều dài phôi phải lớn hơn chi tiết để có lượng dư cắt bỏ bề mặt thô.'},
  {id: 'q_ga_dat', title: 'Vì sao Bước 1, 2, 3 phải giữ nguyên máy tiện và gá đặt?',
    options: ['Tránh sai số do gá đặt (lệch tâm / đảo lắc) khi tiện đồng trục', 'Vì không tháo được mâm cặp', 'Để tăng chiều sâu cắt t'], ans: 0,
    explain: 'SGK tr.48: Giữ nguyên gá đặt qua Bước 1–2–3 và kẹp chặt phôi để tránh sai số độ đảo.'},
  {id: 'q_dao_vai', title: 'Ở Bước 5 tiện trụ Ø50 dài 20 mm và vai bậc vuông 90° dùng dao nào?',
    options: ['Mũi khoan bậc', 'Dao đầu cong mũi tròn', 'Dao vai (lưỡi cắt vuông góc)'], ans: 2,
    explain: 'Bảng 9.1 tr.47: Dùng Dao vai để tạo góc vai bậc vuông 90° sắc nét giữa trụ Ø50 và vành Ø100.'},
  {id: 'q_lo_bac', title: 'Bước 8 Mặt bích dùng mũi khoan bậc gia công lỗ kích thước nào (Hình 9.2)?',
    options: ['4 lỗ bậc Ø14 sâu 9 mm trên vòng tâm Ø75 (từ lỗ suốt Ø9)', '1 lỗ tâm Ø50', '4 lỗ Ø20 sâu 20 mm'], ans: 0,
    explain: 'Hình 9.2 & Hình 9.10 tr.46–47: 4 lỗ suốt Ø9 phân bố trên vòng Ø75, mở rộng bậc Ø14 sâu 9 mm từ mặt lưng vành Ø100.'},
  {id: 'q_khoan_phay', title: 'So sánh chuyển động phôi giữa Khoan đứng và Phay bằng dao phay đĩa/đứng?',
    options: ['Khoan: phôi đứng yên; Phay: bàn máy mang phôi tịnh tiến', 'Cả hai phôi đều quay tròn', 'Phay: phôi đứng yên, dao đi 3 phương'], ans: 0,
    explain: 'SGK tr.42 & tr.44: Khoan mũi khoan quay + tiến; Phay dao quay tròn còn phôi tịnh tiến theo bàn máy.'},
  {id: 'q_taro', title: 'Dự án Bài 10 (Móc treo): trước khi taro ren phải khoan lỗ mồi bằng đường kính nào?',
    options: ['Đường kính ngoài của vít', 'Đường kính trong (chân ren) của vít', 'Lớn hơn đường kính ngoài vít'], ans: 1,
    explain: 'SGK tr.50: Khi khoan lỗ mồi để taro bắt vít cần khoan lỗ có đường kính bằng đường kính trong của vít.'},
];

/** Vị trí mũi dao tiện mặt bích (mm): x tính từ vai bậc ra phía đầu đang gia công, r là khoảng cách tới đường tâm. Mô hình 3D, phôi và nhãn dùng chung. */
export function daoTien(st, p) {
  const xR = st.lenRight;
  if (st.step === 1 || st.step === 4) return {x: xR, r: Math.max(0, 53 * (1 - p))};
  if (st.step === 2 || st.step === 5) return {x: xR * (1 - p), r: st.step === 2 ? 50 : 25};
  if (st.step === 6) return p < 0.5 ? {x: 0, r: 50} : {x: xR, r: 25};
  return {x: xR, r: 50};
}

/** Số đo đọc được ngay sau bước đang xem, không báo trước kích thước chưa gia công. */
export function soDo(st) {
  const d = st.step >= 5 ? 'Ø100/Ø50' : st.step >= 2 ? 'Ø100 (một đầu)' : 'Ø105';
  return `${d} · L = ${String(st.lenTotal).replace('.', ',')}${st.step === 7 ? ' · 4×Ø9' : st.step === 8 ? ' · 4×Ø14/Ø9' : ''}`;
}
