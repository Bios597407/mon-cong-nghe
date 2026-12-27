// Dữ liệu Nhãn gióng 3D Chặng 3 (5 trạm Tự động hóa & Nhà máy 4.0 + Đối sánh Cứng vs Mềm).
import {STATIONS, CAM_PROFILES, PRODUCTS, computeFactoryMetrics} from './automation_db.js';

const L = (pos, side, title, sub, part, tone = '') => ({pos, side, title, sub, part, tone});

export function getAutoCallouts(S) {
  const m = computeFactoryMetrics(S), prd = PRODUCTS[S.prodIdx || 0] || PRODUCTS[0], p = S.prog || 0;
  if (S.compareMode) {
    return {
      station: S.station, hideStOn: true,
      bannerTitle: `ĐỐI SÁNH CỨNG (CAM) vs MỀM (ROBOT–CNC–AGV) · LÔ ${m.lot.toLocaleString('vi-VN')} SP`,
      bannerDetail: `Cam cứng: ${m.hardCostM} tr.đ (làm lại cam ~${prd.camChangeMin} ph) | CNC–Robot mềm: ${m.softCostM} tr.đ (nạp chương trình ${prd.cncChangeMin} ph)`,
      bannerTone: m.softCostM < m.hardCostM ? 'ok' : 'on',
      items: [
        L([-0.235, 0.230, 0.006], 'L', 'Lò xo & Cần lắc Cam', `s = ${m.liftNow} / ${m.effLiftMm} mm`, 'lo_xo_cam', 'on'),
        L([-0.235, 0.120, -0.02], 'L', `Hộp cam (${CAM_PROFILES[S.camIdx || 0].name})`, `Đổi mẫu dừng ${prd.camChangeMin} ph`, 'cam_phang'),
        L([0.097, 0.125, -0.02], 'R', 'Robot cấp phôi (Mềm)', `Nạp G-code ${prd.cncChangeMin} ph`, 'robot_ho_tro', 'ok'),
        L([0.175, 0.135, -0.06], 'R', 'Buồng CNC cắt chữ L', `${prd.name}`, 'may_cong_tac'),
        L([0.175, 0.052, 0.08], 'R', 'Xe AGV LiDAR', 'Linh hoạt lộ trình kho', 'xe_agv'),
      ],
    };
  }
  if (S.station === 'cam') {
    return {
      station: S.station,
      bannerTitle: `TRẠM 1 · CƠ CẤU CAM (${CAM_PROFILES[S.camIdx || 0].name} · H=${m.effLiftMm}mm, s=${m.liftNow}mm)`,
      bannerDetail: STATIONS.cam.role,
      bannerTone: 'on',
      items: [
        L([-0.138, 0.220, 0.006], 'L', 'Lò xo hồi vị & Cần lắc', 'Khép kín lực 0,000 mm', 'lo_xo_cam', 'on'),
        L([-0.138, 0.125, -0.03], 'L', 'Hộp số & Cam phẳng H12.4a', `nâng tức thời s = ${m.liftNow} mm`, 'cam_phang'),
        L([0.050, 0.118, 0], 'R', 'Hộp truyền Cam trụ', 'Dẫn trục trống rãnh chìm', 'cam_khong_gian'),
        L([0.138, 0.175, 0], 'R', 'Cam không gian H12.4b', 'Rãnh trụ cưỡng bức đi–về', 'cam_khong_gian', 'ok'),
      ],
    };
  }
  if (S.station === 'robot_line') {
    const ph = p < 0.20 ? 'Băng tải đưa phôi' : p < 0.38 ? 'Robot hỗ trợ nạp CNC' : p < 0.62 ? 'Phay tiện G-code CNC' : p < 0.82 ? 'Robot chức năng lấy SP' : 'AGV chở kho';
    return {
      station: S.station,
      bannerTitle: `TRẠM 2 · Ô ROBOT–CNC–AGV MỀM (${prd.name} · ${ph})`,
      bannerDetail: STATIONS.robot_line.role,
      bannerTone: 'ok',
      items: [
        L([-0.108, 0.175, -0.04], 'L', 'Robot hỗ trợ (6 bậc IK)', 'Gắp phôi từ băng tải → CNC', 'robot_ho_tro', p >= 0.20 && p < 0.38 ? 'on' : ''),
        L([-0.140, 0.098, 0.032], 'L', 'Băng tải cấp phôi', 'Đưa phôi đồng bộ nhịp', 'bang_tai'),
        L([0, 0.215, -0.08], 'R', 'Buồng CNC cắt chữ L', p >= 0.38 && p < 0.62 ? 'ĐANG GIA CÔNG G-CODE' : 'Trục chính & mâm cặp', 'may_cong_tac', p >= 0.38 && p < 0.62 ? 'on' : ''),
        L([0.108, 0.175, -0.01], 'R', 'Robot chức năng', 'Lấy chi tiết → đặt AGV', 'robot_chuc_nang', p >= 0.62 && p < 0.82 ? 'on' : ''),
        L([0.02, 0.055, 0.112], 'R', 'Xe AGV quét LiDAR 360°', 'Bám vạch từ linh hoạt', 'xe_agv', 'ok'),
      ],
    };
  }
  if (S.station === 'prod_flow') {
    const rej = !m.interchangeable;
    return {
      station: S.station,
      bannerTitle: `TRẠM 3 · TUYẾN 5 BƯỚC (H11.2 · Dung sai ±${S.tolMm.toFixed(2)}mm · Đạt ${m.passRate}%)`,
      bannerDetail: rej ? 'CẢNH BÁO: Vượt ±0,05 mm → Cổng Laser QC kích hoạt Xy-lanh khí nén gạt phế phẩm!' : 'Đạt chuẩn ±0,05 mm → Chi tiết đi thẳng qua Trạm Lắp lẫn hoàn toàn vào Thùng đóng gói!',
      bannerTone: rej ? 'bad' : 'ok',
      items: [
        L([-0.13, 0.135, 0], 'L', '(2) Buồng tôi cao tần', 'Tôi bề mặt tăng độ cứng', 'lo_nhiet', 'on'),
        L([-0.015, 0.180, -0.02], 'L', '(3) Máy mài phẳng H11.4', 'Mài tinh sau tôi, khử biến dạng', 'da_mai'),
        L([0.095, 0.155, -0.04], 'R', '(4) Cổng Laser & Xy-lanh', rej ? 'GẠT PHẾ PHẨM!' : `Đạt ±${S.tolMm.toFixed(2)}mm`, 'cong_qc', rej ? 'bad' : 'ok'),
        L([0.195, 0.168, 0], 'R', '(5) Trạm Lắp lẫn hoàn toàn', 'Tự động ghép bạc chuẩn', 'cum_lap_lan'),
      ],
    };
  }
  if (S.station === 'cps_40') {
    const fault = !!S.faultM1 || (S.wear || 0) > 70;
    return {
      station: S.station,
      bannerTitle: `TRẠM 4 · NHÀ MÁY 4.0 CPS/DIGITAL TWIN (Rung ${m.vibMmS} mm/s · T=${m.tempC}°C · AI ${m.aiRisk}%)`,
      bannerDetail: S.dryRunTwin ? 'CHẠY THỬ ẢO: Robot ảo chạy tốc độ cao kiểm va chạm trong khi Máy thực đứng yên an toàn!' : fault ? 'CẢNH BÁO AI: Hư hỏng ổ/dao → AI điều phối AGV rẽ sang làn dự phòng!' : STATIONS.cps_40.role,
      bannerTone: fault ? 'bad' : S.dryRunTwin ? 'on' : 'ok',
      items: [
        L([-0.175, 0.175, -0.02], 'L', 'Máy vật lí & Tủ IIoT', `Thu rung ${m.vibMmS} mm/s · ${m.tempC}°C`, 'may_thuc', fault ? 'bad' : ''),
        L([0.175, 0.175, -0.02], 'R', 'Bản sao số (Digital Twin)', fault ? `Cảnh báo AI ${m.aiRisk}%` : S.dryRunTwin ? 'ĐANG CHẠY THỬ ẢO' : 'Đồng bộ 1:1 qua Big Data', 'may_ao', fault ? 'bad' : 'ok'),
        L([0, 0.055, 0.09], 'R', 'AGV Lập lịch thông minh', fault ? 'Đổi tuyến làn vàng!' : 'Chạy đúng nhịp sản xuất', 'xe_agv', fault ? 'on' : ''),
      ],
    };
  }
  const cutBeam = (typeof S.workerX === 'number' ? S.workerX : 0.185) <= 0.112;
  return {
    station: S.station,
    bannerTitle: `TRẠM 5 · AN TOÀN LAO ĐỘNG & BẢO VỆ MÔI TRƯỜNG (AQI ${m.aqi})`,
    bannerDetail: cutBeam && S.guardOn ? 'ĐÃ RA LỆNH DỪNG (rèm phản hồi ~0,02 s)! Công nhân đã cắt chùm rèm quang 6 tia!' : 'Nắm kéo Công nhân cắt qua rèm 6 tia quang để thử E-Stop; soi tháp lọc khí cắt dọc!',
    bannerTone: !S.guardOn || !S.filterOn || !S.ppeOn || cutBeam ? 'bad' : 'ok',
    items: [
      L([-0.20, 0.175, -0.02], 'L', 'Tháp lọc CO/NO cắt 252°', S.filterOn ? `Lọc sạch 2 tầng · AQI ${m.aqi}` : 'TẮT LỌC → KHÍ ĐỘC!', 'hut_bui', S.filterOn ? 'ok' : 'bad'),
      L([-0.045, 0.170, -0.02], 'L', 'Robot đang gia công', cutBeam && S.guardOn ? 'ĐÃ KHÓA DỪNG AN TOÀN' : 'Đang hoạt động', 'robot_chuc_nang', cutBeam ? 'ok' : 'on'),
      L([0.095, 0.120, 0], 'R', 'Rèm quang 6 tia hồng ngoại', S.guardOn ? (cutBeam ? 'CẮT TIA → DỪNG ROBOT!' : 'Trực, phản hồi ~0,02 s') : 'ĐANG TẮT HÀNG RÀO!', 'rao_quang', !S.guardOn || cutBeam ? 'bad' : 'ok'),
      L([S.workerX || 0.185, 0.125, 0.015], 'R', 'Công nhân PPE (Kéo thả)', S.ppeOn ? 'Đủ mũ & kính bảo hộ' : 'THIẾU BẢO HỘ PPE!', 'cong_nhan', S.ppeOn ? '' : 'bad'),
    ],
  };
}
