// Hệ thống Nhãn gióng 3D Phòng Lab số 9: Chuyên đề học tập Công nghệ 11 (chuẩn cấu trúc kit/callouts_ui.js).
import {computeProjectState, computeCncState, computePrint3dState} from './kinematics_cd.js';

const vn = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n).replace('.', ',') : '—');

export function getCdCallouts(S) {
  if (S.station === 'cd1_project') {
    const p = computeProjectState(S);
    if (p.mode !== 'sanitizer_pedal') {
      return {
        station: S.station, bannerTone: 'on',
        bannerTitle: `CHUYÊN ĐỀ 1A · TAY GẮP THỦY LỰC PASCAL (KNTT Bài 4 Hình 4.4 · ${p.phaseName})`,
        bannerDetail: `D₂/D₁ = ${vn(p.ratioD, 2)} → Lợi lực A₂/A₁ = ×${vn(p.gain, 2)} (F₁=${p.F1}N → F₂=${vn(p.F2, 1)}N) · Bảo toàn A₁s₁ = A₂s₂ = ${vn(p.volSlaveMm3 / 1000, 2)} cm³`,
        items: [
          {pos: [-0.25, 0.13, 0], side: 'L', title: '3 Xi-lanh bơm chủ động', sub: `p = ${vn(p.pKpa, 1)} kPa · D₁=${p.D1} mm`, tone: 'on', part: 'bom_chu_dong'},
          {pos: [-0.04, 0.07, 0.08], side: 'L', title: '(1,6,8) Cột xoay & Tay quay', sub: `Góc quay cột: ${Math.round(p.colYaw * 57.3)}°`, tone: '', part: 'cot_xoay_1'},
          {pos: [0.06, 0.21, 0], side: 'R', title: '(2,5) Cánh tay & XL nâng', sub: `F₂ = ${vn(p.F2, 1)} N · s₂ = ${vn(p.s2LiftMm, 1)} mm`, tone: 'on', part: 'canh_tay_2'},
          {pos: [0.21, 0.20, 0], side: 'R', title: '(3,4) Ngàm gắp đối xứng', sub: p.holdCan ? 'Đang kẹp chặt vật gắp' : `Độ mở ${vn(p.jawOpenMm, 0)} mm`, tone: p.holdCan ? 'ok' : '', part: 'ngam_gap_3'},
        ],
      };
    }
    return {
      station: S.station, bannerTone: p.sprayOn ? 'ok' : '',
      bannerTitle: `CHUYÊN ĐỀ 1B · DỤNG CỤ SÁT KHUẨN ĐẠP CHÂN (Cánh Diều Bài 4 Hình 4.3 · ${p.leverMode ? 'Đòn bẩy H4.2a' : 'Trực tiếp H4.2b'})`,
      bannerDetail: `Hành trình đạp: ${vn(p.pedalDropMm, 1)} mm → Cần ép đi xuống ${vn(p.rodDropMm, 1)} mm · Lực chân ${vn(p.footForceN, 1)} N · ${p.sprayOn ? 'ĐANG PHUN SÁT KHUẨN' : 'Chờ nhấn bàn đạp'}`,
      items: [
        {pos: [-0.045, 0.25, 0], side: 'L', title: '(4,5,6) Trụ 850 & Thanh dẫn', sub: `Trượt thẳng ↓${vn(p.rodDropMm, 1)} mm`, tone: '', part: 'tru_thanh_dan'},
        {pos: [0.025, 0.07, 0], side: 'L', title: '(1,2,3) Đế, Lò xo & Bàn đạp', sub: `Lò xo hồi vị F = ${vn(p.springForceN, 1)} N`, tone: 'on', part: 'ban_dap_lo_xo'},
        {pos: [0.015, 0.38, 0], side: 'R', title: '(8) Cần ép thép 160×20×3', sub: p.sprayOn ? 'Đã ép mở van vòi phun!' : 'Bắt vít đầu trên thanh dẫn', tone: p.sprayOn ? 'ok' : 'on', part: 'can_ep_lo_8'},
        {pos: [0.020, 0.31, 0], side: 'R', title: '(7) Giá giữ lọ sát khuẩn', sub: 'Không chạm tay · Cao độ 900 mm', tone: 'ok', part: 'can_ep_lo_8'},
      ],
    };
  }
  if (S.station === 'cd2_cnc') {
    const c = computeCncState(S);
    if (c.mode !== 'lathe_revolve') {
      return {
        station: S.station, bannerTone: c.cutting ? 'on' : 'ok',
        bannerTitle: `CHUYÊN ĐỀ 2A · TRUNG TÂM PHAY CNC 3 TRỤC & ATC (${c.blk.n}: ${c.blk.cmd})`,
        bannerDetail: `Tọa độ G54: X=${vn(c.xMm, 1)} · Y=${vn(c.yMm, 1)} · Z=${vn(c.zMm, 1)} mm | Vc = ${vn(c.vcMmin, 1)} m/ph · F = ${c.feedRate} mm/ph`,
        items: [
          {pos: [-0.22, 0.28, -0.02], side: 'L', title: 'Ụ chứa dao & Tay ATC (H6.7)', sub: `Đang gá dao T0${c.blk.tool} (Ø12 mm)`, tone: 'on', part: 'atc_u_dao'},
          {pos: [-0.04, 0.11, 0.04], side: 'L', title: 'Bàn máy X–Y & Vít me bi', sub: `X=${vn(c.xMm, 1)} · Y=${vn(c.yMm, 1)} mm`, tone: '', part: 'ban_may_vit_me'},
          {pos: [-0.04, 0.21, 0], side: 'R', title: 'Trục chính Z & Tưới nguội', sub: `${c.nRpm} vg/ph · M08 ${c.coolantOn ? 'BẬT' : 'TẮT'}`, tone: c.cutting ? 'on' : 'ok', part: 'truc_chinh_dao'},
          {pos: [0.30, 0.23, 0.08], side: 'R', title: 'Bảng điều khiển CNC (H6.3)', sub: 'Nội suy G-code & Phản hồi kín', tone: 'ok', part: 'bang_dieu_khien'},
        ],
      };
    }
    return {
      station: S.station, bannerTone: 'on',
      bannerTitle: `CHUYÊN ĐỀ 2B · MÁY TIỆN CNC & ĐẦU TÍCH DAO REVOLVE (Cánh Diều Bài 7 Hình 7.1–7.6)`,
      bannerDetail: `Tiện trục bậc: Z=${vn(c.latheZmm, 1)} mm · Bán kính X=${c.latheXmm} mm | Mâm cặp n=${c.nRpm} vg/ph · Vc=${vn(c.vcMmin, 1)} m/ph`,
      items: [
        {pos: [-0.15, 0.19, 0], side: 'L', title: '(2,3) Ụ trước & Mâm cặp', sub: `Kẹp thủy lực · ${c.nRpm} vg/ph`, tone: 'on', part: 'mam_cap_tien'},
        {pos: [-0.02, 0.07, 0.08], side: 'L', title: '(1) Thân băng nghiêng CNC', sub: 'Thoát phoi nhanh, cứng vững', tone: '', part: 'ban_may_vit_me'},
        {pos: [0.02, 0.18, -0.04], side: 'R', title: '(4,6) Bàn dao & Đầu Revolve', sub: `Xoay 360° · Dao số #${c.turretSlot}`, tone: 'on', part: 'dau_revolve_6'},
        {pos: [0.24, 0.22, 0.12], side: 'R', title: '(5) Bảng điều khiển CNC', sub: 'Đo bù dao & tọa độ X–Z', tone: 'ok', part: 'bang_dieu_khien'},
      ],
    };
  }
  const pr = computePrint3dState(S);
  if (pr.mode === 'fdm') {
    return {
      station: S.station, bannerTone: 'on',
      bannerTitle: `CHUYÊN ĐỀ 3A · IN 3D ĐÙN SỢI NÓNG CHẢY FDM (Cánh Diều H10.3 · Lớp ${pr.curLayer}/${pr.totalLayers})`,
      bannerDetail: `Đầu gia nhiệt ${pr.nozzleTempC}°C · Chiều dày lớp Δh = ${vn(pr.layerHmm, 2)} mm · Đã bồi đắp ${pr.massG} g nhựa PLA (có kết cấu đỡ H8.13)`,
      items: [
        {pos: [0.14, 0.38, -0.02], side: 'R', title: '(5,6,10) Cuộn sợi nhựa PLA', sub: 'Con lăn kéo sợi Ø1,75 mm', tone: '', part: 'cuon_soi_fdm'},
        {pos: [pr.headX, 0.24, pr.headZ], side: 'L', title: '(3,7) Đầu đùn nhiệt FDM', sub: `${pr.nozzleTempC}°C · Quét ${pr.speedMmS} mm/s`, tone: 'on', part: 'dau_dun_fdm'},
        {pos: [0, 0.18, 0.03], side: 'R', title: '(2,8,11) Bàn in Z & Đỡ', sub: `Lớp ${pr.curLayer}/${pr.totalLayers} · Hạ bước Δh`, tone: 'ok', part: 'dau_dun_fdm'},
      ],
    };
  }
  if (pr.mode === 'sla') {
    return {
      station: S.station, bannerTone: 'ok',
      bannerTitle: `CHUYÊN ĐỀ 3B · IN 3D QUANG HOÁ NHỰA LỎNG SLA (Cánh Diều H10.1 · Lớp ${pr.curLayer}/${pr.totalLayers})`,
      bannerDetail: `Tia Laser UV đông cứng từng điểm trên mặt nhựa lỏng → Độ phân giải & độ bóng cao nhất (hàm chỉnh nha H9.5)`,
      items: [
        {pos: [-0.02, 0.31, 0], side: 'L', title: '(7,8) Laser UV & Gương quét', sub: 'Tia tím đông cứng mặt nhựa', tone: 'on', part: 'laser_uv_sla'},
        {pos: [-0.02, 0.14, 0.06], side: 'L', title: '(3,4,5) Bể nhựa quang hoá', sub: 'Đông cứng nơi tia UV chiếu', tone: '', part: 'be_nhua_sla'},
        {pos: [0.06, 0.16, 0], side: 'R', title: '(6,9,10) Giá đỡ & Vít me Z', sub: `Hạ ${pr.curLayer} lớp trong bể nhựa`, tone: 'ok', part: 'be_nhua_sla'},
      ],
    };
  }
  return {
    station: S.station, bannerTone: 'on',
    bannerTitle: `CHUYÊN ĐỀ 3C · IN 3D THIÊU KẾT BỘT LASER SLS (Cánh Diều H10.5 · Lớp ${pr.curLayer}/${pr.totalLayers})`,
    bannerDetail: `${pr.recoating ? 'Trục rải (6) đang cán phẳng lớp bột mới sang buồng in...' : 'Tia Laser công suất cao đang thiêu kết bột kim loại — KHÔNG cần kết cấu đỡ!'}`,
    items: [
      {pos: [-0.115, 0.14, 0], side: 'L', title: '(2,3,5) Buồng cấp bột ↑', sub: 'Đẩy bột lên cho trục rải (6)', tone: '', part: 'buong_bot_sls'},
      {pos: [0.085, 0.31, 0], side: 'R', title: '(9,10) Laser thiêu kết bột', sub: pr.recoating ? 'Tạm ngắt chờ cán bột' : 'Nóng chảy dính kết hạt bột', tone: 'on', part: 'laser_thieu_ket'},
      {pos: [0.085, 0.13, 0.05], side: 'R', title: '(7,12,13) Buồng chi tiết ↓', sub: `Lớp ${pr.curLayer}/${pr.totalLayers} · Bột thừa tự đỡ`, tone: 'ok', part: 'buong_bot_sls'},
    ],
  };
}
