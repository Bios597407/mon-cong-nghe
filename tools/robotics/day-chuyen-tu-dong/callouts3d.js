// Dữ liệu Nhãn gióng 3D Chặng 3 (5 trạm Tự động hóa & Nhà máy 4.0 + Đối sánh Cứng vs Mềm).
import {STATIONS, CAM_PROFILES, PRODUCTS, computeFactoryMetrics} from './automation_db.js';

const vn = (v, n = 1) => v.toFixed(n).replace('.', ',');
const L = (pos, side, title, sub, part, tone = '') => ({pos, side, title, sub, part, tone});

export function getAutoCallouts(S) {
  const m = computeFactoryMetrics(S), prd = PRODUCTS[S.prodIdx || 0] || PRODUCTS[0], p = S.prog || 0;
  if (S.compareMode) {
    return {
      station: S.station, hideStOn: true,
      bannerTitle: `ĐỐI SÁNH CỨNG (CAM) vs MỀM (ROBOT–CNC–AGV) · LÔ ${m.lot.toLocaleString('vi-VN')} SP`,
      bannerDetail: `Cam cứng: ${vn(m.hardCostM, 0)} tr.đ (làm lại cam ~${prd.camChangeMin} ph) | CNC–Robot mềm: ${vn(m.softCostM, 0)} tr.đ (nạp chương trình ${vn(prd.cncChangeMin)} ph)`,
      bannerTone: m.softCostM < m.hardCostM ? 'ok' : 'on',
      items: [
        L([-0.235, 0.230, 0.006], 'L', 'Lò xo & Cần lắc Cam', `s = ${vn(m.liftNow)} / ${String(m.effLiftMm).replace('.', ',')} mm`, 'lo_xo_cam', 'on'),
        L([-0.235, 0.120, -0.02], 'L', `Hộp cam (${CAM_PROFILES[S.camIdx || 0].name})`, `Đổi mẫu dừng ${prd.camChangeMin} ph`, 'cam_phang'),
        L([0.097, 0.125, -0.02], 'R', 'Robot cấp phôi (Mềm)', `Nạp chương trình ${vn(prd.cncChangeMin)} ph`, 'robot_ho_tro', 'ok'),
        L([0.175, 0.135, -0.06], 'R', 'Buồng máy CNC', `${prd.name}`, 'may_cong_tac'),
        L([0.175, 0.052, 0.08], 'R', 'Xe AGV LiDAR', 'Linh hoạt lộ trình kho', 'xe_agv'),
      ],
    };
  }
  if (S.station === 'cam') {
    return {
      station: S.station,
      bannerTitle: `TRẠM 1 · CƠ CẤU CAM (${CAM_PROFILES[S.camIdx || 0].name} · H = ${String(m.effLiftMm).replace('.', ',')} mm, s = ${vn(m.liftNow)} mm)`,
      bannerDetail: STATIONS.cam.role,
      bannerTone: 'on',
      items: [
        L([-0.138, 0.220, 0.006], 'L', 'Lò xo hồi vị & Cần lắc', 'Ép con lăn tì sát cam', 'lo_xo_cam', 'on'),
        L([-0.138, 0.125, -0.03], 'L', 'Hộp số & Cam phẳng H12.4a', `Đang nâng s = ${vn(m.liftNow)} mm`, 'cam_phang'),
        L([0.050, 0.118, 0], 'R', 'Hộp truyền Cam trụ', 'Dẫn trục trống rãnh chìm', 'cam_khong_gian'),
        L([0.138, 0.175, 0], 'R', 'Cam không gian H12.4b', 'Rãnh trụ cưỡng bức đi–về', 'cam_khong_gian', 'ok'),
      ],
    };
  }
  if (S.station === 'robot_line') {
    const ph = p < 0.20 ? 'Băng tải đưa phôi' : p < 0.38 ? 'Robot hỗ trợ nạp CNC' : p < 0.62 ? 'CNC phay theo chương trình' : p < 0.82 ? 'Robot chức năng lấy SP' : 'AGV chở kho';
    return {
      station: S.station,
      bannerTitle: `TRẠM 2 · Ô ROBOT–CNC–AGV MỀM (${prd.name} · ${ph})`,
      bannerDetail: STATIONS.robot_line.role,
      bannerTone: 'ok',
      items: [
        L([-0.108, 0.175, -0.04], 'L', 'Robot hỗ trợ', 'Gắp phôi từ băng tải → CNC', 'robot_ho_tro', p >= 0.18 && p < 0.45 ? 'on' : ''),
        L([-0.140, 0.098, 0.032], 'L', 'Băng tải cấp phôi', 'Đưa phôi đồng bộ nhịp', 'bang_tai'),
        L([0, 0.215, -0.08], 'R', 'Buồng máy CNC', p >= 0.50 && p < 0.57 ? ['ĐANG PHAY RÃNH THEN', 'ĐANG KHOÉT LỖ TÂM', 'ĐANG PHAY HỐC'][S.prodIdx || 0] : 'Trục chính & mâm cặp', 'may_cong_tac', p >= 0.38 && p < 0.62 ? 'on' : ''),
        L([0.108, 0.175, -0.01], 'R', 'Robot chức năng', 'Lấy chi tiết → đặt AGV', 'robot_chuc_nang', p >= 0.61 && p < 0.85 ? 'on' : ''),
        L([p < 0.5 ? 0.05 : 0.05 - 0.2 * Math.max(0, Math.min(1, (p - 0.87) / 0.13)), 0.055, 0.112], 'R', 'Xe AGV quét LiDAR 360°', 'Bám vạch từ linh hoạt', 'xe_agv', 'ok'),
      ],
    };
  }
  if (S.station === 'prod_flow') {
    const rej = !m.interchangeable;
    return {
      station: S.station,
      bannerTitle: `TRẠM 3 · TUYẾN 5 BƯỚC (H11.2 · Sai số ${vn(S.tolMm, 2)} mm · Cho phép ±0,05 mm)`,
      bannerDetail: rej ? 'CẢNH BÁO: Sai số vượt ±0,05 mm → Cổng Laser QC cho Xy-lanh khí nén gạt phế phẩm!' : 'Sai số trong ±0,05 mm → Chi tiết đi thẳng qua Trạm Lắp lẫn hoàn toàn vào Thùng đóng gói!',
      bannerTone: rej ? 'bad' : 'ok',
      items: [
        L([-0.13, 0.135, 0], 'L', '(2) Tôi cao tần', p > 0.29 && p < 0.38 ? 'Phun nước làm nguội nhanh' : 'Nung đỏ rồi phun nước', 'lo_nhiet', p > 0.10 && p < 0.38 ? 'on' : ''),
        L([-0.015, 0.180, -0.02], 'L', '(3) Máy mài phẳng H11.4', 'Mài tinh sau tôi, khử biến dạng', 'da_mai', p > 0.36 && p < 0.55 ? 'on' : ''),
        L([0.095, 0.155, -0.04], 'R', '(4) Cổng Laser & Xy-lanh', rej && p > 0.655 ? 'LOẠI, GẠT RA THÙNG!' : rej ? 'Chờ chi tiết tới đo' : p > 0.655 ? `ĐẠT, sai số ${vn(S.tolMm, 2)} mm` : 'Chờ chi tiết tới đo', 'cong_qc', p < 0.655 ? '' : rej ? 'bad' : 'ok'),
        L([0.195, 0.168, 0], 'R', '(5) Trạm Lắp lẫn hoàn toàn', 'Tự động ghép bạc chuẩn', 'cum_lap_lan', !rej && p > 0.80 && p < 0.93 ? 'on' : ''),
      ],
    };
  }
  if (S.station === 'cps_40') {
    const fault = !!S.faultM1 || (S.wear || 0) > 70;
    return {
      station: S.station,
      bannerTitle: `TRẠM 4 · NHÀ MÁY 4.0 CPS/DIGITAL TWIN (Rung ${vn(m.vibMmS, 2)} mm/s · ${m.tempC}°C · AI: rủi ro ${m.aiRisk}%)`,
      bannerDetail: S.dryRunTwin ? 'CHẠY THỬ ẢO: Robot ảo chạy tốc độ cao kiểm va chạm trong khi Máy thực đứng yên an toàn!' : fault ? 'CẢNH BÁO AI: Hư hỏng ổ/dao → AI điều phối AGV rẽ sang làn dự phòng!' : STATIONS.cps_40.role,
      bannerTone: fault ? 'bad' : S.dryRunTwin ? 'on' : 'ok',
      items: [
        L([-0.180, 0.165, -0.02], 'L', 'Máy thực & Tủ IIoT', S.dryRunTwin ? 'Đứng yên chờ chạy thử' : `Thu rung ${vn(m.vibMmS, 2)} mm/s · ${m.tempC}°C`, 'may_thuc', fault ? 'bad' : ''),
        L([0.175, 0.175, -0.02], 'R', 'Bản sao số (Digital Twin)', fault ? `Cảnh báo AI ${m.aiRisk}%` : S.dryRunTwin ? 'ĐANG CHẠY THỬ ẢO' : 'Đồng bộ 1:1 qua Big Data', 'may_ao', fault ? 'bad' : 'ok'),
        L([-0.16 * Math.cos(p * Math.PI * 2), 0.055, fault ? 0.140 : 0.085], 'R', 'AGV Lập lịch thông minh', fault ? 'Đổi tuyến làn vàng!' : 'Chạy đúng nhịp sản xuất', 'xe_agv', fault ? 'on' : ''),
      ],
    };
  }
  const cutBeam = (typeof S.workerX === 'number' ? S.workerX : 0.185) <= 0.112;
  const dung = S.estop ?? (!!S.guardOn && cutBeam);
  return {
    station: S.station,
    bannerTitle: `TRẠM 5 · AN TOÀN LAO ĐỘNG & BẢO VỆ MÔI TRƯỜNG (AQI ${m.aqi})`,
    bannerDetail: dung ? (cutBeam ? 'ĐÃ RA LỆNH DỪNG (rèm phản hồi ~0,02 s)! Công nhân đang cắt chùm tia.' : 'Người đã ra ngoài. Robot vẫn đứng, chỉ chạy lại khi bấm nút Đặt lại.') : !S.guardOn && cutBeam ? 'NGUY HIỂM: rèm đang tắt, người vào vùng Robot mà Robot vẫn chạy!' : 'Nắm kéo Công nhân cắt qua rèm 6 tia quang để thử dừng bảo vệ; soi tháp lọc khí cắt dọc!',
    bannerTone: !S.guardOn || !S.filterOn || !S.ppeOn || dung || cutBeam ? 'bad' : 'ok',
    items: [
      L([-0.20, 0.175, -0.02], 'L', 'Tháp hút lọc khói hàn', S.filterOn ? 'Lọc bụi + xúc tác CO, NO' : 'ĐANG TẮT → KHÓI LAN RA!', 'hut_bui', S.filterOn ? 'ok' : 'bad'),
      L([-0.090, 0.130, -0.045], 'L', 'Robot hàn', dung ? 'ĐÃ DỪNG, tắt hồ quang' : cutBeam ? 'VẪN CHẠY, NGUY HIỂM!' : 'Đang làm việc', 'robot_chuc_nang', dung ? 'ok' : cutBeam ? 'bad' : 'on'),
      L([0.095, 0.120, 0], 'R', 'Rèm quang 6 tia hồng ngoại', S.guardOn ? (cutBeam ? 'BỊ CẮT TIA → DỪNG ROBOT!' : 'Trực, phản hồi ~0,02 s') : 'RÈM ĐANG TẮT!', 'rao_quang', !S.guardOn || cutBeam ? 'bad' : 'ok'),
      L([S.workerX || 0.185, 0.125, 0.015], 'R', 'Công nhân (kéo được)', S.ppeOn ? 'Đủ mũ & kính bảo hộ' : 'THIẾU BẢO HỘ PPE!', 'cong_nhan', S.ppeOn ? '' : 'bad'),
    ],
  };
}
