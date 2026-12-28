// Cơ sở dữ liệu chuẩn SGK CN11 Chương IV (Bài 11–14): Quá trình SX, Cam cứng vs Robot mềm, CPS 4.0, Kinh tế & An toàn.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export const STATIONS = {
  cam: {id: 'cam', short: '1·Cam Cứng', name: 'Tự động cứng: Cam phẳng lò xo hồi vị & Cam trụ rãnh chìm', lesson: 'Bài 12 · tr.61–62',
    role: 'Lưu trữ chương trình bằng biên dạng cơ khí (năng suất cao, độ linh hoạt thấp; phải có lò xo hồi vị hoặc rãnh cưỡng bức).'},
  robot_line: {id: 'robot_line', short: '2·Robot & AGV', name: 'Dây chuyền tự động mềm: Robot gắp phôi – CNC – AGV LiDAR', lesson: 'Bài 12 · tr.59–63',
    role: 'Điều khiển kĩ thuật số qua máy tính; chu trình khép kín Gắp phôi → Gia công CNC → Chuyển lên xe tự hành AGV.'},
  prod_flow: {id: 'prod_flow', short: '3·Tuyến 5 Bước', name: 'Tuyến sản xuất 5 giai đoạn, Xy-lanh QC & Lắp lẫn hoàn toàn', lesson: 'Bài 11 · tr.53–58',
    role: 'Phôi đã tiện → Tôi cao tần → Mài tinh mặt đầu (Hình 11.4) → Cổng Laser QC & Lắp lẫn tự động → Đóng gói.'},
  cps_40: {id: 'cps_40', short: '4·CPS & AI 4.0', name: 'Nhà máy 4.0: Hệ thống Vật lí Không gian mạng CPS & SCADA sống', lesson: 'Bài 13 · tr.64–67',
    role: 'Máy thực ⇄ Máy ảo (Digital Twin) qua IIoT – Big Data – AI dự báo bảo trì, chạy thử ảo & điều phối AGV.'},
  safety_env: {id: 'safety_env', short: '5·An toàn & MT', name: 'Rèm cảm biến quang 6 tia, Hút lọc CO/NO & Bảo hộ PPE', lesson: 'Bài 14 · tr.68–72',
    role: 'Kéo thả công nhân kiểm chứng rèm tia hồng ngoại dừng khẩn cấp Robot, buồng hút lọc bụi/khí độc & PPE.'},
};

export const STATION_PHASES = {
  cam: [[0.04, '0° Đẩy lên'], [0.36, '130° Đỉnh cam'], [0.62, '225° Lò xo hồi'], [0.86, '310° Cung nghỉ']],
  robot_line: [[0.10, '1·Gắp phôi'], [0.30, '2·Nạp CNC'], [0.50, '3·Phay CNC'], [0.72, '4·Đặt lên AGV'], [0.91, '5·AGV chở kho']],
  prod_flow: [[0.06, '1·Phôi đã tiện'], [0.22, '2·Tôi cao tần'], [0.45, '3·Mài tinh H11.4'], [0.68, '4·QC & Gạt lỗi'], [0.88, '5·Lắp lẫn & Gói']],
  cps_40: [[0.15, 'Thu thập IIoT'], [0.45, 'Đồng bộ Twin'], [0.75, 'AI Phân tích'], [0.92, 'Điều độ AGV']],
  safety_env: [[0.05, '1·Chờ'], [0.30, '2·Đang hàn'], [0.76, '3·Nhấc mỏ hàn'], [0.92, '4·Về chỗ chờ']],
};

/** Mốc của trạm đang xem. Trạm cam tính theo đúng biên dạng đang lắp: đỉnh và lúc hết hành trình của mỗi loại cam khác nhau. */
export function mocPha(S) {
  if (S.station !== 'cam') return STATION_PHASES[S.station] || [];
  const id = (CAM_PROFILES[S.camIdx || 0] || CAM_PROFILES[0]).id, m = (d, ten) => [d / 360, `${ten} ${Math.round(d)}°`];
  if (id === 'double') return [m(45, 'Đẩy lên'), m(90, 'Đỉnh 1'), m(180, 'Chỗ thấp'), m(270, 'Đỉnh 2')];
  if (id === 'dwell') return [m(33, 'Đẩy lên'), m(115, 'Giữ đỉnh'), m(196, 'Hạ xuống'), m(300, 'Nghỉ')];
  const f = id === 'custom' ? clamp(S.customSpan ?? 200, 110, 310) : 225; return [m(f / 4, 'Đẩy lên'), m(f / 2, 'Đỉnh cam'), m(f * 0.75, 'Hạ xuống'), m((f + 360) / 2, 'Nghỉ')];
}

/** Lúc bắt đầu từng pha, lấy đúng theo chuyển động 3D; nút pha, sơ đồ và tiêu đề đều dùng chung mốc này. */
export function dauPha(S, loai = false) {
  if (S.station === 'robot_line') return [0, 0.25, 0.46, 0.585, 0.87]; // gắp phôi · đưa vào máy · đóng cửa phay · lấy ra đặt lên xe · xe chạy
  if (S.station === 'prod_flow') return [0, 0.10, 0.36, 0.60, loai ? 2 : 0.76];
  if (S.station === 'safety_env') return [0, 0.18, 0.70, 0.80];
  if (S.station !== 'cam') return [0, 0.30, 0.60, 0.85];
  const id = (CAM_PROFILES[S.camIdx || 0] || CAM_PROFILES[0]).id, f = id === 'custom' ? clamp(S.customSpan ?? 200, 110, 310) : 225;
  return (id === 'double' ? [0, 70, 110, 250] : id === 'dwell' ? [0, 66, 163, 229] : [0, f / 2 - 10, f / 2 + 10, f]).map((d) => d / 360);
}
export function phaThu(S, loai = false) { const d = dauPha(S, loai); let i = 0; while (i + 1 < d.length && (S.prog || 0) >= d[i + 1]) i++; return i; }

// Chỉ số ô trên sơ đồ H11.2 ứng với vị trí chi tiết trên tuyến 3D: 1 gia công tạo hình (kể cả mài tinh), 2 xử lí (tôi), 3 lắp ráp, 4 đóng gói, 5 kiểm tra, 6 loại vào thùng phế phẩm.
export function flowStage(p, loai = false) { return p < 0.10 ? 1 : p < 0.36 ? 2 : p < 0.60 ? 1 : p < 0.76 ? 5 : loai ? 6 : p < 0.93 ? 3 : 4; }

export const CAM_PROFILES = [
  {id: 'single', name: 'Cam 1 vấu chuẩn', liftMm: 18, spanDeg: 225, note: '1 chu kì nâng – hạ – nghỉ mỗi vòng 360°.'},
  {id: 'double', name: 'Cam 2 vấu kép', liftMm: 11.5, spanDeg: 180, note: 'Tác động 2 nhịp/vòng (bắt buộc thay mới cả đĩa cam & trống cam!).'},
  {id: 'dwell', name: 'Cam giữ đỉnh dài', liftMm: 20, spanDeg: 229, note: 'Giữ cần đứng yên lâu ở đỉnh để kẹp chặt phôi tiện tự động.'},
  {id: 'custom', name: '✨ Cam tự thiết kế', liftMm: 19, spanDeg: 200, note: 'Tùy chỉnh trực tiếp góc tác động & hành trình nâng ngay tại xưởng!'},
];

export const PRODUCTS = [
  {id: 'shaft', name: 'Mã A · Trục bậc (H19.3)', cycleS: 12, camChangeMin: 180, cncChangeMin: 0.5},
  {id: 'flange', name: 'Mã B · Mặt bích C45', cycleS: 15, camChangeMin: 210, cncChangeMin: 0.5},
  {id: 'housing', name: 'Mã C · Vỏ hộp hợp kim', cycleS: 18, camChangeMin: 240, cncChangeMin: 0.6},
];

export function evalCamLift(profileId, thetaRad, customSpanDeg = 200) {
  const a = ((thetaRad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  if (profileId === 'double') return Math.pow(Math.sin(a), 2);
  if (profileId === 'dwell') {
    if (a < 1.15) return 0.5 - 0.5 * Math.cos((a / 1.15) * Math.PI);
    if (a < 2.85) return 1.0;
    if (a < 4.00) return 0.5 + 0.5 * Math.cos(((a - 2.85) / 1.15) * Math.PI);
    return 0;
  }
  const span = clamp((profileId === 'custom' ? customSpanDeg : 225) * (Math.PI / 180), 1.4, 5.6);
  return a < span ? 0.5 - 0.5 * Math.cos((a / span) * Math.PI * 2) : 0;
}

export const PART_INFO = {
  cam_phang: {title: 'Cam phẳng & Lò xo hồi vị', ref: 'Bài 12 · Hình 12.4a tr.61', desc: 'Cam và cần lắc chuyển động trong cùng mặt phẳng; lò xo nén giữ con lăn luôn tì sát biên dạng cam.'},
  cam_khong_gian: {title: 'Cam không gian rãnh trụ chìm', ref: 'Bài 12 · Hình 12.4b tr.61', desc: 'Rãnh xoắn phay chìm trên mặt trụ cưỡng bức chốt con lăn trượt tịnh tiến trong mặt phẳng không song song với cam.'},
  lo_xo_cam: {title: 'Lò xo hồi vị cần lắc', ref: 'Nguyên lí cơ cấu Cam hở', desc: 'Tạo lực ép liên tục để con lăn không bị nảy rời khỏi biên dạng đĩa cam khi cần đi xuống ở tốc độ cao.'},
  robot_ho_tro: {title: 'Robot hỗ trợ cấp phôi 6 bậc', ref: 'Bài 12 · tr.60, 63', desc: 'Gắp phôi từ băng tải đưa chính xác vào mâm cặp máy CNC (nhóm tác vụ phụ trợ). Robot thật có 6 bậc tự do; mô hình này thể hiện 4 khớp chính: xoay đế, vai, khuỷu, cổ tay.'},
  robot_chuc_nang: {title: 'Robot chức năng hoàn thiện', ref: 'Bài 12 · tr.60, 63', desc: 'Lấy chi tiết sau gia công, thực hiện nguyên công hàn/lắp ráp trực tiếp và xếp lên xe tự hành AGV.'},
  may_cong_tac: {title: 'Trung tâm gia công CNC buồng kín', ref: 'Bài 12 tr.60 & Hình 14.5b', desc: 'Cửa kính trượt tự động chắn phoi văng & dung dịch trơn nguội; gia công theo chương trình số G-code.'},
  bang_tai: {title: 'Băng tải công nghiệp tuần tự', ref: 'Bài 11 & Bài 12 tr.60', desc: 'Vận chuyển phôi đi qua từng nguyên công theo nhịp sản xuất đồng bộ của dây chuyền.'},
  xe_agv: {title: 'Xe tự hành AGV quét LiDAR 360°', ref: 'Bài 12 · Hình 12.2a, 12.7', desc: 'Robot vận chuyển tự hành bám vạch từ trường & quét tia laser LiDAR tránh vật cản, đổi lộ trình linh hoạt.'},
  da_mai: {title: 'Đầu đá mài mặt đầu', ref: 'Bài 11 · Hình 11.4 tr.56', desc: 'Gia công tinh bề mặt phẳng bằng vô số hạt mài cứng có góc cắt tế vi để đạt cấp chính xác lắp lẫn. Mài tinh đặt sau tôi, vì tôi làm chi tiết biến dạng nhẹ, mài sẽ khử phần biến dạng đó.'},
  lo_nhiet: {title: 'Buồng tôi cảm ứng cao tần', ref: 'Bài 11 · tr.54', desc: 'Nung nhanh lớp bề mặt bằng dòng cảm ứng, rồi vòm vòi phun nước màu xanh làm nguội nhanh ngay sau đó, tăng độ cứng chịu mài mòn cho thép. Sau tôi mới mài tinh để đạt kích thước.'},
  cong_qc: {title: 'Cổng đo Laser QC & Tay gạt khí nén', ref: 'Bài 11 · Hình 11.2 tr.54, 58', desc: 'Đo tự động 100% chi tiết: đạt dung sai (±0,05 mm) thì đi thẳng lắp lẫn; vượt sai số bị xy-lanh gạt vào thùng phế phẩm.'},
  cum_lap_lan: {title: 'Đầu lắp ráp Lắp lẫn hoàn toàn', ref: 'Bài 11 · tr.58', desc: 'Lắp ghép tự động bạc lót chuẩn vào chi tiết bất kì mà không cần giũa sửa hay chọn đôi thủ công.'},
  may_thuc: {title: 'Máy vật lí gắn trạm cảm biến IIoT', ref: 'Bài 13 · Hình 13.2–13.3 tr.66', desc: 'Thu thập rung động (mm/s), nhiệt độ (°C) và công suất điện thời gian thực truyền lên đám mây Big Data.'},
  may_ao: {title: 'Bản sao số Hologram (Digital Twin)', ref: 'Bài 13 · Hình 13.3 tr.66', desc: 'Đồng bộ góc khớp 1:1 với máy thực; cho phép chạy thử phát hiện va chạm ảo & AI dự báo thay dao trước khi gãy.'},
  rao_quang: {title: 'Rèm cảm biến quang an toàn 6 tia', ref: 'Bài 14 · tr.72', desc: 'Chùm tia hồng ngoại bảo vệ: chỉ cần công nhân bước cắt ngang 1 tia là mạch an toàn phát hiện và ra lệnh dừng trong khoảng 0,02 giây. Robot chỉ chạy lại khi người đã ra ngoài và có người bấm nút Đặt lại. Cánh tay Robot còn cần thêm thời gian để dừng hẳn, nên rèm phải đặt cách vùng nguy hiểm một khoảng an toàn đã tính (ISO 13855).'},
  hut_bui: {title: 'Chụp hút & Tháp lọc khí CO, NO', ref: 'Bài 14 · tr.70–72', desc: 'Chụp hút gom khói hàn ngay tại chỗ hàn. Trong tháp, lớp màng lọc giữ bụi và khói oxide kim loại, lớp xúc tác xử lí khí CO, NO, rồi mới xả ra ngoài. Mô hình vẽ gọn để thấy nguyên lí.'},
  cong_nhan: {title: 'Công nhân cơ khí chuẩn PPE (Kéo thả được!)', ref: 'Bài 14 · Hình 14.1, 14.6b', desc: 'Hãy nắm kéo người công nhân trên sân khấu 3D tiến vào rèm tia quang để thử cơ chế dừng bảo vệ. Muốn Robot chạy lại, người phải ra khỏi vùng nguy hiểm rồi bấm nút Đặt lại.'},
  be_san: {title: 'Mặt bằng phân xưởng chuẩn 5S', ref: 'Bài 14 · tr.72', desc: 'Phân luồng rõ vùng gia công tự động, hành lang xe AGV và khoảng cách an toàn cho người vận hành.'},
};

export function computeFactoryMetrics(S) {
  const speed = clamp(S.speed ?? 1.0, 0.2, 2.5), tol = clamp(S.tolMm ?? 0.02, 0.01, 0.40), wear = clamp(S.wear ?? 18, 0, 100);
  const prod = PRODUCTS[S.prodIdx || 0] || PRODUCTS[0], prof = CAM_PROFILES[S.camIdx || 0] || CAM_PROFILES[0];
  const effLiftMm = S.camIdx === 3 ? clamp(S.customLift ?? 19, 8, 24) : prof.liftMm;
  const effSpanDeg = S.camIdx === 3 ? clamp(S.customSpan ?? 200, 110, 310) : prof.spanDeg;
  const liftNow = +(evalCamLift(prof.id, (S.prog || 0) * Math.PI * 2, effSpanDeg) * effLiftMm).toFixed(1);
  const passRate = tol <= 0.05 ? +(99.6 - tol * 12).toFixed(1) : +(Math.max(40, 102 - tol * 148)).toFixed(1);
  // Số liệu giả lập để thấy xu hướng: máy hỏng thì rung và nóng vượt ngưỡng; chạy thử trên bản sao thì máy thực đứng yên nên rung gần bằng không
  const nghi = !!S.dryRunTwin;
  const powerKw = nghi ? 0.6 : +(4.2 * speed + wear * 0.035).toFixed(1);
  const vibMmS = nghi ? 0.1 : +(0.75 + speed * 0.88 + (wear > 60 ? (wear - 60) * 0.145 : wear * 0.016) + (S.faultM1 ? 4.2 : 0)).toFixed(2);
  const tempC = nghi ? 38 : Math.round(36 + speed * 11 + wear * 0.44 + (S.faultM1 ? 24 : 0));
  const aiRisk = Math.min(99, Math.round(wear * 0.92 + (S.faultM1 ? 60 : 0)));
  const unsafe = !S.guardOn || !S.ppeOn || !S.filterOn || (S.intrude && !S.guardOn);
  const aqi = S.filterOn ? 28 : 188;
  const throughput = Math.round((3600 / prod.cycleS) * speed * (S.faultM1 ? 0.86 : 1));
  // Bài toán kinh tế Điểm hòa vốn (triệu VNĐ) theo quy mô lô sản xuất lotSize (chiếc) & số lần đổi mẫu batches
  const lot = clamp(S.lotSize ?? 2500, 200, 20000), batches = S.prodIdx === 0 ? 1 : S.prodIdx === 1 ? 4 : 8;
  const hardCostM = +(120 + batches * 45 + lot * 0.010).toFixed(1);
  const softCostM = +(140 + batches * 2 + lot * 0.030).toFixed(1);
  const breakEvenLot = Math.round((120 + batches * 45 - 140 - batches * 2) / (0.030 - 0.010) / 50) * 50; // số liệu giả định để minh hoạ cách tìm điểm hoà vốn
  return {liftNow, effLiftMm, effSpanDeg, passRate, interchangeable: tol <= 0.05, powerKw, vibMmS, tempC, aiRisk, unsafe, aqi, throughput, prod, prof, lot, batches, hardCostM, softCostM, breakEvenLot};
}

export const PREDICTIONS = {
  cam: {prompt: 'DỰ ĐOÁN 3 PHA: Khi cần chuyển sang sản xuất loạt nhỏ 4–8 mẫu chi tiết khác nhau, dây chuyền Tự động cứng (dùng Cam) gặp hạn chế gì?',
    setup: {compareMode: true, camIdx: 1, prodIdx: 2, lotSize: 1800},
    options: ['Độ linh hoạt thấp: phải thiết kế, phay lại cam cơ khí và dừng máy hiệu chỉnh rất tốn thời gian, đội chi phí', 'Chỉ cần nạp lại dòng lệnh trên máy tính trong 30 giây', 'Không thể dùng lò xo hồi vị ở tốc độ cao'],
    ans: 0, conclusion: 'Kiểm chứng Đối sánh 3D: Máy cam cứng (trái) mất ~180–240 phút chế tạo & thay cam mỗi lần đổi mẫu, trong khi ô Robot–CNC mềm (phải) nạp chương trình mới chỉ khoảng 0,5 phút (chưa kể thời gian thay đồ gá, dao và chạy thử)!'},
  robot_line: {prompt: 'DỰ ĐOÁN BÀI 12: Quan sát chu trình 5 pha trên 3D, Robot trắng bên trái và Xe tự hành AGV thuộc nhóm thiết bị nào?',
    setup: {compareMode: false, prodIdx: 1, speed: 1.15},
    options: ['Máy công tác cắt gọt trực tiếp', 'Robot hỗ trợ cấp phôi và Robot vận chuyển tự hành (AGV) kết nối linh hoạt các nguyên công', 'Cơ cấu cam thùng không gian'],
    ans: 1, conclusion: 'Kiểm chứng 3D: Robot hỗ trợ cấp phôi vào CNC, Robot chức năng (cam) lấy thành phẩm đặt lên Xe tự hành AGV quét LiDAR chở đi (SGK tr.60, 63)!'},
  prod_flow: {prompt: 'DỰ ĐOÁN BÀI 11: Điều gì xảy ra trên tuyến 5 bước nếu sai số gia công vọt lên ±0,22 mm (vượt dung sai lắp lẫn ±0,05 mm)?',
    setup: {compareMode: false, tolMm: 0.22},
    options: ['Vẫn lắp lẫn hoàn toàn bình thường không sao cả', 'Cổng đo Laser QC bật đèn đỏ và xy-lanh khí nén tự động gạt phế phẩm sang thùng loại bỏ để bảo vệ khâu lắp ráp tự động', 'Bỏ qua bước nhiệt luyện'],
    ans: 1, conclusion: 'Kiểm chứng 3D: Lắp lẫn hoàn toàn đòi hỏi sai số nằm chặt trong dung sai thiết kế; vượt ngưỡng sẽ bị xy-lanh QC gạt loại ngay (Hình 11.2 & tr.58)!'},
  cps_40: {prompt: 'DỰ ĐOÁN BÀI 13: Khi Máy 1 rung mạnh & mòn dao >75%, hệ thống Nhà máy thông minh CPS 4.0 phản ứng thế nào?',
    setup: {compareMode: false, wear: 82, faultM1: true},
    options: ['Cả phân xưởng dừng hoạt động chờ thợ đi tìm lỗi thủ công', 'IIoT báo sóng rung vượt ngưỡng trên SCADA → Bản sao số cảnh báo đỏ & AI tự điều phối AGV sang lộ trình dự phòng', 'Tắt cảm biến để máy chạy tiếp'],
    ans: 1, conclusion: 'Kiểm chứng 3D & SCADA: Sóng rung vượt vạch đỏ AI, Digital Twin phát cảnh báo sớm và xe AGV lập tức rẽ sang làn dự phòng (SGK tr.65–67)!'},
  safety_env: {prompt: 'DỰ ĐOÁN BÀI 14: Hãy thử kéo công nhân cắt ngang 6 tia hồng ngoại của Rèm cảm biến quang khi đang BẬT bảo vệ!',
    setup: {compareMode: false, guardOn: true, intrude: true, filterOn: true, ppeOn: true},
    options: ['Robot vẫn vung tay bình thường gây va chạm', 'Chùm tia quang bị cắt chuyển sang đỏ và ra lệnh dừng Robot để bảo vệ tính mạng người lao động', 'Tháp lọc khí CO/NO tự tắt'],
    ans: 1, conclusion: 'Kiểm chứng 3D: Rèm cảm biến quang 6 tia kích hoạt dừng bảo vệ ngay khi người cắt tia. Rèm phải đặt đủ xa để Robot dừng hẳn trước khi người tới vùng nguy hiểm (SGK tr.72)!'},
};

export const AUTO_QUIZ = [
  {id: 'q11_flow', title: 'Trình tự chuẩn của 5 giai đoạn chính trong quá trình sản xuất cơ khí (Hình 11.2 SGK tr.54)?',
    options: ['Chế tạo phôi → Gia công tạo hình → Xử lí & bảo vệ bề mặt → Lắp ráp → Đóng gói', 'Lắp ráp → Chế tạo phôi → Đóng gói → Gia công', 'Đóng gói → Nhiệt luyện → Đúc phôi'], ans: 0,
    explain: 'Hình 11.2 SGK tr.54: Vật liệu → Chế tạo phôi → Gia công tạo hình → Xử lí & bảo vệ bề mặt → Lắp ráp → Đóng gói (có Kiểm tra QC sau mỗi bước).'},
  {id: 'q11_lap', title: 'Dây chuyền lắp ráp tự động tốc độ cao thường dựa trên phương pháp lắp ráp nào (SGK tr.58)?',
    options: ['Phương pháp lắp sửa bằng giũa tay', 'Phương pháp lắp lẫn hoàn toàn (lấy bất kì chi tiết đạt chuẩn nào lắp vào cũng khít ngay)', 'Phương pháp đo chọn từng đôi'], ans: 1,
    explain: 'SGK tr.58: Lắp lẫn hoàn toàn không cần sửa chữa hay điều chỉnh khi lắp, cho năng suất cao và tự động hóa triệt để.'},
  {id: 'q12_cam', title: 'Điểm khác nhau cơ bản giữa Cam phẳng (Hình 12.4a) và Cam không gian (Hình 12.4b) là gì?',
    options: ['Cam phẳng có các khâu chuyển động trong cùng/song song mặt phẳng; Cam không gian chuyển động trong các mặt phẳng không song song', 'Cam phẳng điều khiển bằng trí tuệ nhân tạo AI', 'Cả hai đều là thiết bị tự động mềm'], ans: 0,
    explain: 'SGK tr.61: Cam phẳng dùng đĩa cam + lò xo hồi vị trong 1 mặt phẳng; Cam không gian dùng rãnh trụ dẫn cần trượt khác mặt phẳng.'},
  {id: 'q12_mem', title: 'Khi đơn hàng yêu cầu thay đổi liên tục nhiều mẫu chi tiết với sản lượng vừa và nhỏ, dây chuyền nào tối ưu kinh tế?',
    options: ['Dây chuyền tự động cứng dùng cơ cấu cam', 'Dây chuyền tự động mềm (CNC – Robot – AGV) nhờ đổi chương trình trên máy tính, không phải chế tạo lại cam', 'Đúc thủ công từng chiếc'], ans: 1,
    explain: 'SGK tr.63: Tự động mềm có độ linh hoạt vượt trội, đổi mã sản phẩm chủ yếu là đổi chương trình và đồ gá, nhanh hơn nhiều so với chế tạo lại cam.'},
  {id: 'q13_iot', title: 'Chuỗi công nghệ cốt lõi xử lí dữ liệu trong Nhà máy thông minh 4.0 (Hình 13.2 tr.65) hoạt động theo luồng nào?',
    options: ['IIoT thu thập cảm biến → Big Data lưu trữ, phân tích → AI học dữ liệu để dự báo bảo trì & ra quyết định', 'AI → Cơ cấu cam → Đúc cát', 'Big Data thu thập nhiệt độ trực tiếp không cần cảm biến'], ans: 0,
    explain: 'Hình 13.2 SGK tr.65: Cảm biến IIoT thu thập thông số vật lí → Big Data phân tích thời gian thực → AI dự đoán hao mòn và tối ưu lịch sản xuất.'},
  {id: 'q14_env', title: 'Giải pháp công nghệ nào ở Bài 14 vừa giảm tai nạn cơ khí vừa ngăn phát tán bụi kim loại & khí CO, NO?',
    options: ['Dùng vòi khí nén xịt bụi ra giữa xưởng', 'Ứng dụng Robot hàn/phun sơn/phun bi trong buồng kín kết hợp máy CNC cửa kín và tháp hút lọc khí thải (Hình 14.5)', 'Tháo bỏ rèm cảm biến quang cho dễ đi lại'], ans: 1,
    explain: 'SGK tr.71–72 (Hình 14.5): Buồng kín tự động hóa bằng Robot + hệ thống hút lọc tách hẳn người lao động khỏi vùng độc hại và va chạm.'},
];
