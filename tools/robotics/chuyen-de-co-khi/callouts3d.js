// Hệ thống Nhãn gióng 3D Phòng Lab số 9 (Chuyên đề CN11): Khớp 1:1 với 7 Không gian Cơ khí & Dữ liệu 2D.
import {computeProjectState, computeCncState, computePrint3dState} from './kinematics_cd.js';

const vn = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n).replace('.', ',') : '—');

export function getCdCallouts(S) {
  if (S.station === 'cd1_project') {
    const p = computeProjectState(S);
    if (p.mode !== 'sanitizer_pedal') {
      return {
        station: S.station, bannerTone: 'on',
        bannerTitle: `CHUYÊN ĐỀ 1A · TAY GẮP THỦY LỰC PASCAL (KNTT Bài 4 Hình 4.2–4.4 · ${p.phaseName})`,
        bannerDetail: `D₂/D₁ = ${vn(p.ratioD, 2)} (D₂=${vn(p.D2, 1)}mm) → Lợi lực ×${vn(p.gain, 2)} (F₁=${p.F1}N → F₂=${vn(p.F2, 1)}N) · A₁s₁ = A₂s₂ = ${vn(p.volSlaveMm3 / 1000, 2)} cm³`,
        items: [
          {pos: [-0.255, 0.14, 0], side: 'L', title: '3 Xi-lanh bơm & Ống kín', sub: `p = ${vn(p.pKpa, 1)} kPa · s₁ = ${vn(p.s1LiftMm, 1)} mm`, tone: 'on', part: 'bom_chu_dong'},
          {pos: [-0.07, 0.08, 0.05], side: 'L', title: '(1,6,8) Tay quay – Con trượt', sub: `L₈ = 68 mm · Quay ${Math.round(p.colYaw * 57.3)}°`, tone: '', part: 'cot_xoay_1'},
          {pos: [0.06, 0.21, 0], side: 'R', title: '(2,5) Khung tay & XL nâng', sub: `F₂ = ${vn(p.F2, 1)} N · s₂ = ${vn(p.s2LiftMm, 1)} mm`, tone: 'on', part: 'canh_tay_2'},
          {pos: [0.20, 0.20, 0], side: 'R', title: '(3,4,7) Thanh răng – Ngàm', sub: p.holdCan ? 'Bánh răng khóa chặt lon' : `Độ mở ${vn(p.jawOpenMm, 0)} mm`, tone: p.holdCan ? 'ok' : '', part: 'ngam_gap_3'},
        ],
      };
    }
    return {
      station: S.station, bannerTone: p.sprayOn ? 'ok' : '',
      bannerTitle: `CHUYÊN ĐỀ 1B · DỤNG CỤ SÁT KHUẨN ĐẠP CHÂN (Cánh Diều Bài 4 · ${p.leverMode ? 'Đòn bẩy đôi H4.2a' : 'Kéo trực tiếp H4.2b/H4.3'})`,
      bannerDetail: `Đạp chân: ${vn(p.pedalDropMm, 1)} mm → Cần ép hạ ${vn(p.rodDropMm, 1)} mm · Lực chân ${vn(p.footForceN, 1)} N · ${p.sprayOn ? 'ĐANG PHUN SÁT KHUẨN' : 'Lò xo (2) giữ van đóng'}`,
      items: [
        {pos: [-0.048, 0.25, 0], side: 'L', title: '(4,5,6) Trụ 850 & Thanh 800', sub: p.leverMode ? `Thanh sau đẩy ↑${vn(p.rodDropMm, 1)} mm` : `Trượt cứng ↓${vn(p.rodDropMm, 1)} mm`, tone: '', part: 'tru_thanh_dan'},
        {pos: [0.025, 0.08, 0], side: 'L', title: '(1,2,3) Đế, Lò xo & Bàn đạp', sub: `F chân = ${vn(p.footForceN, 1)} N (lò xo ${vn(p.springForceN, 1)} N)`, tone: 'on', part: 'ban_dap_lo_xo'},
        {pos: [0.015, 0.42, 0], side: 'R', title: '(8) Cần ép thép 160×20×3', sub: p.leverMode ? 'Đòn bẩy đỉnh trụ ép vòi ↓' : 'Bắt bu-lông đầu thanh dẫn', tone: p.sprayOn ? 'ok' : 'on', part: 'can_ep_lo_8'},
        {pos: [0.030, 0.32, 0], side: 'R', title: '(7) Giá lọ tay đôi 900 mm', sub: 'Tách rời thanh dẫn · 0 va chạm', tone: 'ok', part: 'can_ep_lo_8'},
      ],
    };
  }

  if (S.station === 'cd2_cnc') {
    const c = computeCncState(S);
    if (c.mode !== 'lathe_revolve') {
      return {
        station: S.station, bannerTone: c.cutting ? 'on' : 'ok',
        bannerTitle: `CHUYÊN ĐỀ 2A · TRUNG TÂM PHAY CNC 3 TRỤC & ATC (${c.blk.n}: ${c.blk.cmd})`,
        bannerDetail: `Gốc phôi W (G54): X=${vn(c.xMm, 1)} · Y=${vn(c.yMm, 1)} · Z=${vn(c.zMm, 1)} mm | Vc = ${vn(c.vcMmin, 1)} m/ph · Đã bóc ${Math.round(c.cutFrac * 100)}% rãnh`,
        items: [
          {pos: [-0.18, 0.26, -0.02], side: 'L', title: 'Ổ 8 dao & Tay đôi ATC (H6.7)', sub: `Dao T0${c.blk.tool} (Ø${c.toolD} mm)`, tone: 'on', part: 'atc_u_dao'},
          {pos: [-0.04, 0.12, 0.04], side: 'L', title: 'Ê-tô, Gốc W & Vít me Encoder', sub: `X=${vn(c.xMm, 1)} · Y=${vn(c.yMm, 1)} mm`, tone: '', part: 'ban_may_vit_me'},
          {pos: [-0.04, 0.21, 0], side: 'R', title: 'Trục chính Z & Bóc phôi thật', sub: `${c.nRpm} vg/ph · M08 ${c.coolantOn ? 'BẬT' : 'TẮT'}`, tone: c.cutting ? 'on' : 'ok', part: 'truc_chinh_dao'},
          {pos: [0.31, 0.23, 0.08], side: 'R', title: 'Bộ điều khiển MCU (DPU+CLU)', sub: 'Nội suy G01/G02 & Phản hồi kín', tone: 'ok', part: 'bang_dieu_khien'},
        ],
      };
    }
    return {
      station: S.station, bannerTone: c.cutting ? 'on' : 'ok',
      bannerTitle: `CHUYÊN ĐỀ 2B · MÁY TIỆN CNC 2 TRỤC X–Z & ĐẦU REVOLVE (${c.blk.n}: ${c.blk.cmd})`,
      bannerDetail: `Tọa độ tiện X–Z (G95): Đường kính X = Ø${vn(c.latheXdiaMm, 1)} mm · Dọc trục Z = ${vn(c.latheZmm, 1)} mm | Vc = ${vn(c.vcMmin, 1)} m/ph`,
      items: [
        {pos: [-0.155, 0.20, 0.02], side: 'L', title: '(2,3) Ụ trước, Mâm cặp & Ụ động', sub: `Kẹp 3 chấu · ${c.nRpm} vg/ph`, tone: 'on', part: 'mam_cap_tien'},
        {pos: [0.02, 0.12, -0.06], side: 'L', title: '(1) Thân băng nghiêng 35° (H7.2)', sub: '2 sống trượt Z & vít me Encoder', tone: '', part: 'than_bang_nghieng'},
        {pos: [-0.02, 0.22, -0.04], side: 'R', title: '(4,6) Bàn X–Z & Đầu Revolve', sub: `Dao tiện #${c.turretSlot} chạm khít phôi`, tone: c.cutting ? 'on' : 'ok', part: 'dau_revolve_6'},
        {pos: [0.25, 0.22, 0.13], side: 'R', title: '(5) Bảng điều khiển Tiện X–Z', sub: `Chạy dao F = ${vn(c.feedPerRev, 2)} mm/vg`, tone: 'ok', part: 'bang_dieu_khien'},
      ],
    };
  }

  const pr = computePrint3dState(S);
  if (pr.mode === 'fdm') {
    return {
      station: S.station, bannerTone: 'on',
      bannerTitle: `CHUYÊN ĐỀ 3A · IN 3D ĐÙN SỢI FDM (Cánh Diều H10.3 · Lớp ${pr.curLayer}/${pr.totalLayers} · Điền đầy Infill ${pr.infillPct}%)`,
      bannerDetail: `Đầu đùn ${pr.nozzleTempC}°C (${pr.scanningWall ? 'Đang đùn Đường viền Wall' : 'Đang đùn Lưới lõi Infill'}) · Δh = ${vn(pr.layerHmm, 2)} mm · ${pr.massG} g PLA`,
      items: [
        {pos: [0.135, 0.40, -0.10], side: 'R', title: '(5,6,9,10) Cuộn sợi PLA động', sub: 'Con lăn quay kéo sợi Ø1,75 mm', tone: '', part: 'cuon_soi_fdm'},
        {pos: [pr.headX, 0.25, pr.headZ], side: 'L', title: '(3,7) Cầu X–Y & Đầu đùn FDM', sub: `Bám khít ray · ${pr.nozzleTempC}°C`, tone: 'on', part: 'dau_dun_fdm'},
        {pos: [0, 0.19, 0.04], side: 'R', title: '(2,8,11) Bàn Z, Brim & Infill', sub: `Lớp ${pr.curLayer}/16 · Infill ${pr.infillPct}%`, tone: 'ok', part: 'dau_dun_fdm'},
      ],
    };
  }
  if (pr.mode === 'sla') {
    return {
      station: S.station, bannerTone: 'ok',
      bannerTitle: `CHUYÊN ĐỀ 3B · IN 3D QUANG HOÁ NHỰA LỎNG SLA (Cánh Diều H10.1 · Lớp ${pr.curLayer}/${pr.totalLayers})`,
      bannerDetail: pr.recoating ? 'Pha 1: Trục vít (9) vừa hạ bàn in, Dao gạt (4) đang lướt ngang phủ lớp nhựa lỏng phẳng mới (Laser tắt)...' : 'Pha 2: Ống Laser UV bắn ngang vào Gương quét Galvo 45° (8) phản xạ tia tím đông cứng từng nét lớp in!',
      items: [
        {pos: [-0.025, 0.31, 0], side: 'L', title: '(7,8) Laser UV & Gương Galvo 45°', sub: pr.recoating ? 'Tạm ngắt chờ dao gạt' : 'Gương xoay 2 trục lái tia UV', tone: 'on', part: 'laser_uv_sla'},
        {pos: [-0.07, 0.17, 0.05], side: 'L', title: '(3,4,5) Bể nhựa & Dao gạt (4)', sub: pr.recoating ? 'Dao gạt đang phủ lớp mới!' : 'Mặt thoáng nhựa nhạy sáng', tone: '', part: 'be_nhua_sla'},
        {pos: [0.09, 0.21, 0], side: 'R', title: '(6,9,10) Cần chữ L & Vít me Z', sub: `Vòng qua miệng bể · Lớp ${pr.curLayer}/16`, tone: 'ok', part: 'be_nhua_sla'},
      ],
    };
  }
  return {
    station: S.station, bannerTone: 'on',
    bannerTitle: `CHUYÊN ĐỀ 3C · IN 3D THIÊU KẾT BỘT LASER SLS (Cánh Diều H10.5 · Lớp ${pr.curLayer}/${pr.totalLayers})`,
    bannerDetail: pr.recoating ? 'Pha 1: Pít-tông cấp (3) đẩy lên, Trục rải (6) vừa lăn ngang vừa quay tròn cán phẳng lớp bột mới sang buồng in...' : 'Pha 2: Nguồn Laser qua Gương quét Galvo 45° & Thấu kính (9) thiêu kết bột kim loại — Bột nền tự đỡ chi tiết!',
    items: [
      {pos: [-0.112, 0.15, 0.04], side: 'L', title: '(2,3,5) Xi-lanh cấp bột kín ↑', sub: 'Pít-tông đẩy bột lên bàn cán', tone: '', part: 'buong_bot_sls'},
      {pos: [0.076, 0.31, 0], side: 'R', title: '(9,10) Laser & Gương Galvo 45°', sub: pr.recoating ? 'Ngắt tia khi trục (6) cán bột' : 'Thiêu kết hạt bột kim loại', tone: 'on', part: 'laser_thieu_ket'},
      {pos: [0.076, 0.13, 0.05], side: 'R', title: '(7,12,13) Xi-lanh chi tiết kín ↓', sub: `Lớp ${pr.curLayer}/16 · Không cần support`, tone: 'ok', part: 'buong_bot_sls'},
    ],
  };
}
