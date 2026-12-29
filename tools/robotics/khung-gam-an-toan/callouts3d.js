// Dữ liệu Nhãn gióng 3D SVG/HTML chống chồng chữ Chặng 6 — Ngắn gọn chuẩn 5 SGK PDF (0 cắt chữ '...').
import {computeTireState, computeSuspState, computeSteerState, computeHydBrakeState, computeAirAbsState, computeElecSafetyState} from './kinematics_sim.js';
import {Y0} from './cad_chs.js'; import {viTriAbs} from './st5_abs3d.js'; import {viTri50} from './st6_safety50m3d.js';

const L = (pos, side, title, sub, part, tone = '') => ({pos, side, title, sub, part, tone});
const huong = (d) => (Math.abs(d) < 0.5 ? 'Đang thẳng' : `Xoay ${Math.abs(d)}° sang ${d < 0 ? 'trái' : 'phải'}`);
export function getStationCallouts(S) {
  if (S.station === 'wheel_tire') {
    const ts = computeTireState(S);
    if (S.wheelMode === 'x_rotate') {
      return {station: 'wheel_tire', bannerTitle: 'ĐẢO LỐP CHỮ X 2 CHIỀU ĐỊNH KÌ 10.000 KM (KNTT H23.8)',
        bannerDetail: 'Hoán vị chéo 2 chiều: Trước Trái ↔ Sau Phải & Trước Phải ↔ Sau Trái giúp 4 lốp mòn đều.', bannerTone: 'on', inspKey: S.inspKey,
        items: [
          L([-0.20, Y0 + 0.14, -0.11], 'L', 'Trước Trái (Đầu xe)', 'Hoán vị ↔ Sau Phải', 'tire_tread_1', 'on'),
          L([-0.20, Y0 + 0.14, 0.11], 'L', 'Trước Phải (Đầu xe)', 'Hoán vị ↔ Sau Trái', 'tire_tread_1', 'ok'),
          L([0.20, Y0 + 0.14, -0.11], 'R', 'Sau Trái (Đuôi xe)', 'Hoán vị ↔ Trước Phải', 'rim_disc_1', 'ok'),
          L([0.20, Y0 + 0.14, 0.11], 'R', 'Sau Phải (Đuôi xe)', 'Hoán vị ↔ Trước Trái', 'rim_disc_1', 'on'),
        ]};
    }
    return {
      station: 'wheel_tire', bannerTitle: `LỐP KHÔNG SĂM 7 LỚP (H23.4) · ${ts.barThuc} BAR · GAI ${ts.treadMm} MM · XĂNG +${ts.fuelExtraPct}%`,
      bannerDetail: `${ts.status} · Giảm tuổi thọ −${ts.lifeLossPct}% · Vành ${S.rimType === 'truck_steel' ? 'thép lòng sâu tải (H23.3b)' : 'hợp kim liền đĩa con (H23.3a)'}`,
      bannerTone: ts.bar < 1.85 || ts.wornTwi ? 'bad' : 'ok', inspKey: S.inspKey,
      items: [
        L([-0.03, Y0 + 0.30, 0.0], 'L', '(1) Hoa lốp & Vạch TWI', ts.wornTwi ? 'MÒN CHẠM TWI 1,6 mm!' : `Gai ${ts.treadMm} mm · Lún ${ts.deflectMm} mm`, 'tire_tread_1', ts.wornTwi || ts.bar < 1.85 ? 'bad' : 'on'),
        L([0.02, Y0 + 0.275, 0.015], 'L', '(2–4) Đai thép & Sợi mành', 'Đai đỉnh · Sợi mành & Kín khí', 'tire_plies_3'),
        L([0.06, Y0 + 0.215, 0.032], 'R', '(5–7) Thành & Tanh lốp', 'Ôm khít gờ vành lòng trũng', 'tire_bead_6', 'ok'),
        L([0.05, Y0 + 0.175, 0.02], 'R', '(1, 3) Vành lòng trũng & Van', S.rimType === 'truck_steel' ? 'Thép hàn với đĩa · Chịu tải nặng' : 'Hợp kim đúc liền đĩa · Nhẹ', 'rim_disc_1'),
      ],
    };
  }
  if (S.station === 'suspension') {
    const sp = computeSuspState(S);
    if (S.suspMode === 'damper_cut') {
      const dirLbl = sp.strokeDir === 'compress' ? 'PHA NÉN (Ra ống dự trữ)' : sp.strokeDir === 'rebound' ? 'PHA TRẢ (Hút về · Cản mạnh)' : 'ĐIỂM CHẾT';
      return {
        station: 'suspension', bannerTitle: `GIẢM CHẤN ỐNG KÉP (H23.7b) · ${sp.worn ? 'XÌ DẦU BỒNG BỀNH' : dirLbl}`,
        bannerDetail: `Hành trình ${sp.damperStrokeMm} mm · Tiết lưu tỏa nhiệt ${sp.heatW} W · Mực dầu dự trữ ${Math.round(sp.reserveFill * 100)}%`,
        bannerTone: sp.worn ? 'bad' : sp.strokeDir === 'rebound' ? 'on' : 'ok', inspKey: S.inspKey,
        items: [
          L([-0.036, Y0 + 0.19, 0.01], 'L', 'Ống dự trữ (Dầu + Khí)', `Mực dầu ${Math.round(sp.reserveFill * 100)}% (${sp.strokeDir === 'compress' ? 'dâng' : 'hạ'})`, 'twin_damper_2'),
          L([0, Y0 + 0.14, 0.02], 'L', 'Pít-tông & Lỗ tiết lưu', sp.worn ? 'Xì dầu mất lực cản!' : (sp.strokeDir === 'compress' ? 'Ép dầu đi lên (Nén)' : 'Cản mạnh dầu xuống (Trả)'), 'twin_damper_2', sp.worn ? 'bad' : 'on'),
          L([0.02, Y0 + 0.065, 0.02], 'R', 'Van đáy (Foot Valve)', sp.strokeDir === 'compress' ? 'Đẩy dầu sang ống ngoài' : 'Hút dầu về ống trong', 'twin_damper_2', 'ok'),
          L([0.185, Y0 + 0.15, 0.01], 'R', 'Đồ thị tắt dần z(t)', sp.worn ? 'Dao động kéo dài!' : 'Ổn định nhanh sau 1,5 chu kì', 'twin_damper_2', sp.worn ? 'bad' : 'ok'),
        ],
      };
    }
    const dep = sp.mode === 'dep_leaf' || sp.mode === 'dep_air';
    return {
      station: 'suspension', bannerTitle: `${dep ? 'TREO PHỤ THUỘC CẦU CỨNG' : 'TREO ĐỘC LẬP MACPHERSON'} · GỜ ${sp.bumpMm} mm · NGHIÊNG CẦU ${sp.axleTiltDeg}°`,
      bannerDetail: dep ? 'Cầu cứng nối 2 bánh: 1 bánh qua gờ → cả cầu nghiêng đúng hình học (KNTT H23.5b).' : 'Lò xo–Giảm chấn đồng trục + Càng chữ A + Thanh ổn định gắn khung phụ: thân xe đứng êm!',
      bannerTone: dep && sp.axleTiltDeg > 2.5 ? 'on' : 'ok', inspKey: S.inspKey,
      items: [
        L([-0.245, Y0 + 0.14, 0], 'L', 'Bánh trái leo gờ', `Nâng +${sp.wheelL} mm`, 'rim_disc_1', 'on'),
        L([-0.175, Y0 + 0.18, 0], 'L', dep ? (sp.mode === 'dep_air' ? 'Bóng khí & Giằng dọc' : 'Nhíp lá & Cùm lắc (H23.7a)') : 'Trụ MacPherson đồng trục', dep ? 'Nối khít dầm khung & cầu' : 'Lò xo ôm ngoài giảm chấn', dep ? 'leaf_pack_2' : 'coil_spring_1'),
        L([0.0, Y0 + 0.12, 0.05], 'R', dep ? (sp.mode === 'dep_air' ? 'Thanh Panhard & Cầu cứng' : 'Dầm cầu cứng (1)') : 'Thanh ổn định đỏ (4)', dep ? `Nghiêng cầu ${sp.axleTiltDeg}°` : 'Neo gối cao su khung phụ', dep ? 'leaf_pack_2' : 'sway_bar_4', dep ? 'bad' : 'ok'),
        L([0.245, Y0 + 0.13, 0], 'R', 'Bánh Phải & Thân xe', `Nghiêng thân ${sp.bodyRollDeg}°`, 'sway_bar_4', 'ok'),
      ],
    };
  }
  if (S.station === 'steering') {
    const st = computeSteerState(S), pit = S.steerMode === 'pitman_11';
    return {station: 'steering', bannerTitle: `${pit ? 'HÌNH THANG LÁI 11 CT (CD H25.3)' : 'TRỢ LỰC LÁI THỦY LỰC (KNTT H24.5)'} · δ_trong=${st.degIn}° · δ_ngoài=${st.degOut}°`,
      bannerDetail: Math.abs(st.raw) < 1 ? `Đi thẳng: hai bánh song song, không có tâm quay · Lực lái ${st.handForceN} N` : `Đường vuông góc hai bánh trước cắt nhau ở tâm O trên cầu sau · Bán kính quay ${st.turnRadiusM} m · Lực lái ${st.handForceN} N`,
      bannerTone: st.hpsOff ? 'bad' : Math.abs(st.raw) > 2 ? 'on' : 'ok', inspKey: S.inspKey,
      items: [
        L([-0.125, Y0 + 0.11, -0.205], 'L', 'Bánh dẫn hướng Trái', huong(st.leftDeg), 'ackermann_trap_89', 'ok'),
        L([-0.062, Y0 + 0.19, 0.10], 'L', '(1–2) Vành & Trục lái', `Quay ${st.vanhVong} vòng · Lực ${st.handForceN} N`, 'rack_pinion_67'),
        L([0.042, Y0 + 0.10, -0.149], 'R', pit ? '(4–9) Hình thang lái 11 CT' : '(3–7) Van, Răng & Xi lanh', pit ? 'Đòn (6) & Đòn bên (8) hội tụ' : `Khoang T:${st.pLeftBar} | P:${st.pRightBar} b`, pit ? 'ackermann_trap_89' : 'hps_valve_piston_35', 'on'),
        L([0.125, Y0 + 0.11, -0.205], 'R', 'Bánh dẫn hướng Phải', huong(st.rightDeg), 'ackermann_trap_89', 'ok'),
      ],
    };
  }
  if (S.station === 'hyd_brake') {
    const hb = computeHydBrakeState(S), drum = S.hydMode === 'drum_park';
    return {station: 'hyd_brake',
      bannerTitle: drum ? `PHANH TANG TRỐNG 360° & PHANH ĐỖ (CD H25.1) · ĐẠP ${hb.pct}% · DÒNG B=${hb.pBBar} BAR`
        : `PHANH THỦY LỰC 2 DÒNG CHÉO (KNTT H25.3) · ĐẠP ${hb.pct}% · A=${hb.pABar} | B=${hb.pBBar} BAR`,
      bannerDetail: drum ? `${hb.status} · Tổng lực ép guốc ${hb.clampKN} kN` : `${hb.status} · Lực kẹp ${hb.clampKN} kN · Nhiệt đĩa ${hb.rotorTempC}°C`,
      bannerTone: hb.leakA || hb.rotorTempC > 220 || (drum && hb.parkOn) ? 'bad' : hb.pct > 25 ? 'on' : 'ok', inspKey: S.inspKey,
      items: drum ? [
        L([-0.16, Y0 + 0.19, 0.0], 'L', '(4) Trống 360° & Guốc xoay', hb.pBBar > 10 || hb.parkOn ? 'Má ép sát khít 0,0 mm!' : 'Khe hở khoảng 0,3–0,5 mm', 'drum_wheelcyl_4', 'on'),
        L([-0.02, Y0 + 0.08, 0.11], 'L', '(5) Đòn bẩy & Cáp phanh đỗ', hb.parkOn ? 'CẦN ÉP ĐẨY KHÓA CỨNG!' : 'Đang nhả cáp đỗ', 'drum_wheelcyl_4', hb.parkOn ? 'bad' : 'ok'),
        L([0.18, Y0 + 0.12, 0.01], 'R', '(1) Bàn đạp', `Đạp ${hb.pct}% · nghiêng ${hb.pedalDeg}°`, 'tandem_mc_234'),
        L([0.02, Y0 + 0.19, 0.01], 'R', '(2–4) Xi lanh & Bình 2 ngăn', `${hb.portClosed ? 'Đã bịt lỗ bù' : 'Lỗ bù mở'} · B=${hb.pBBar}b`, 'tandem_mc_234', 'on'),
      ] : [
        L([-0.19, Y0 + 0.17, -0.07], 'L', 'Dòng B: trước trái, sau phải', `Áp ${hb.pBBar} bar · ${hb.pBBar >= 85 ? 'Kẹp khít 0 mm' : `${hb.rotorTempC}°C`}`, 'disc_caliper_69', hb.rotorTempC > 220 ? 'bad' : 'ok'),
        L([-0.11, Y0 + 0.12, 0.08], 'L', 'Dòng A: trước phải, sau trái', hb.leakA ? 'Mất áp 0b · Má mở!' : `Áp ${hb.pABar} bar · Kẹp đối xứng`, 'disc_caliper_69', hb.leakA ? 'bad' : 'on'),
        L([0.18, Y0 + 0.12, 0.01], 'R', '(1) Bàn đạp', `Đạp ${hb.pct}% · nghiêng ${hb.pedalDeg}°`, 'tandem_mc_234'),
        L([0.02, Y0 + 0.19, 0.01], 'R', '(2–4) Xi lanh & Bình 2 ngăn', hb.leakA ? (hb.p1TouchesP2 ? 'CHUÔI P1 ĐỤNG P2 ÉP B!' : 'Hẫng: P1 tiến tìm P2') : (hb.portClosed ? 'Phớt đã bịt kín lỗ bù' : 'Lỗ bù thông bình dầu'), 'tandem_mc_234', hb.leakA ? 'bad' : 'on'),
      ],
    };
  }
  if (S.station === 'air_abs') {
    const ab = computeAirAbsState(S);
    if (S.airMode === 'abs_wet') {
      const u = Math.max(0, Math.min(1, S.prog ?? 0.60));
      return {
        station: 'air_abs', bannerTitle: `SA BÀN PHANH ${ab.wet ? 'ƯỚT' : 'KHÔ'} ${ab.speedKmh} KM/H · CÓ ABS=${ab.stopDistAbs} m vs KHÔNG ABS=${ab.stopDistLock} m`,
        bannerDetail: `Tắt ABS: Khóa cứng bánh ω=0 (dù bẻ lái vẫn đâm cọc, văng ${ab.yawLossNoAbs}°) · Bật ABS: ω(t)∝v(t), dừng quay khi v=0!`,
        bannerTone: ab.absOn ? 'ok' : 'bad', inspKey: S.inspKey,
        items: [
          L([-0.19, Y0 + 0.06, 0.0], 'L', 'Vạch bắt đầu phanh (0 m)', u < 0.22 ? '2 xe đang chạy đà' : 'Điểm đạp phanh & bẻ lái', 'abs_modulator', 'on'),
          L([viTriAbs.do[0], Y0 + 0.09, viTriAbs.do[1]], 'L', 'Xe Đỏ · TẮT ABS (ω=0)', `Bẻ lái vẫn trượt văng ${ab.yawLossNoAbs}°`, 'abs_modulator', 'bad'),
          L([0.02, Y0 + 0.08, 0.05], 'R', 'Cọc tiêu 2 làn thử lái', 'Đỏ đâm ngã · Xanh né gọn', 'abs_modulator', 'on'),
          L([viTriAbs.xanh[0], Y0 + 0.08, viTriAbs.xanh[1]], 'R', 'Xe Xanh · BẬT ABS 15 Hz', u >= 0.90 ? `Đã dừng hẳn ${ab.stopDistAbs} m (ω=0)` : `Đánh lái né · Dừng ${ab.stopDistAbs} m`, 'abs_modulator', 'ok'),
        ],
      };
    }
    return {
      station: 'air_abs', bannerTitle: `PHANH KHÍ NÉN 12 CT (H25.4) · BÌNH ${ab.tankBar}b · BẦU ${ab.chamberBar}b · CAM S=${ab.sCamDeg}°`,
      bannerDetail: ab.pct <= 8 ? 'Nhả phanh: Van phân phối (4) đóng bình chứa & xả khí từ bầu phanh ra cửa đáy van!' : 'Bầu màng (7) đẩy tay đòn xoay Cam S (8) tì khít 2 con lăn ép má sát trống 360° (11).',
      bannerTone: ab.pct > 25 ? 'on' : 'ok', inspKey: S.inspKey,
      items: [
        L([-0.21, Y0 + 0.22, 0.035], 'L', '(1–3) Máy nén, Chia & 2 Bình', `Hai bình riêng · ${ab.tankBar} bar`, 'air_comp_tank_13', 'ok'),
        L([-0.09, Y0 + 0.15, 0.02], 'L', '(4–5) Bàn đạp & Van cắt bổ', ab.pct <= 8 ? 'Nhả 36° · Xả khí cửa đáy!' : `Đạp ${ab.pct}% · Cấp ${ab.chamberBar}b`, 'air_comp_tank_13', 'on'),
        L([0.07, Y0 + 0.24, -0.04], 'R', '(7) Bầu màng & Tay đòn', `Cánh tay đòn xoay ${ab.sCamDeg}°`, 'brake_chamber_scam_78', 'on'),
        L([0.17, Y0 + 0.14, 0.01], 'R', '(8–12) Cam S tì 2 Con lăn', ab.pct > 85 ? 'Má ép khít trống 360°!' : ab.pct > 8 ? 'Cam đẩy guốc ra trống' : 'Lăn sát cam S + 2 chốt', 'brake_chamber_scam_78', ab.pct > 50 ? 'on' : 'ok'),
      ],
    };
  }
  const es = computeElecSafetyState(S);
  if (es.mode === 'ext_lights') {
    const beamTxt = es.beam === 'high' ? 'CHIẾU XA PHA (~100 M)' : es.beam === 'low' ? 'CHIẾU GẦN CỐT (≥ 50 M)' : 'TẮT ĐÈN';
    return {
      station: 'elec_safety', bannerTitle: `6B · HỆ THỐNG CHIẾU SÁNG & TÍN HIỆU (CD H26.3) · ${beamTxt} · ĐÊM ${es.nightPct}%`,
      bannerDetail: es.beam === 'high'
        ? '⚠️ Đèn Pha chiếu xa thẳng ~100 m: chỉ dùng ngoài đô thị không có xe ngược chiều để tránh gây lóa mắt!'
        : '✅ Đèn Cốt chúc xuống vạch 50 m không chói xe đối diện; bấm trực tiếp 9 biểu tượng Tablo bên phải để chẩn đoán!',
      bannerTone: es.beam === 'high' ? 'on' : 'ok', inspKey: S.inspKey,
      items: [
        L([-0.256, Y0 + 0.06, 0.06], 'L', es.beam === 'high' ? 'Dải sáng đèn pha' : 'Dải sáng Cốt ≥ 50 m (QCVN 09)', es.beam === 'low' ? 'Cốt chúc gọn · 0 chói mắt' : (es.beam === 'high' ? 'Pha chiếu vượt tới 100 m!' : 'Bật Cốt/Pha để đo tầm'), 'ext_lights_263', es.beam === 'high' ? 'on' : 'ok'),
        L([0.0, Y0 + 0.11, 0.08], 'L', '(1–3) Pha/Cốt, Sương & Rẽ', `${es.beam === 'high' ? 'Pha ≥ 100 m' : es.beam === 'low' ? 'Cốt ≥ 50 m' : 'Tắt'}${es.fogOn ? ' · Sương mù' : ''}`, 'ext_lights_263', 'on'),
        L([0.20, Y0 + 0.17, 0.04], 'R', 'Gương báo rẽ & Hazard (3)', es.hazardOn ? '4 góc đang chớp cảnh báo' : 'Đang tắt đèn sự cố', 'tablo_cluster_264', es.hazardOn ? 'on' : 'ok'),
        L([0.38, Y0 + 0.12, 0.04], 'R', '(4–6) Hậu, Phanh & Biển số', es.brakeLightOn ? 'Đèn phanh ĐỎ RỰC!' : 'Đèn hậu & đèn biển số trắng', 'ext_lights_263', es.brakeLightOn ? 'bad' : 'ok'),
      ],
    };
  }
  if (es.mode === 'cockpit_srs') {
    const deg = Math.max(0, Math.round((es.torsoRad * 180) / Math.PI));
    return {
      station: 'elec_safety',
      bannerTitle: `6C · BUỒNG LÁI CẬN CẢNH: ĐAI 3 ĐIỂM & TÚI KHÍ SRS (KNTT H25.6) · ${es.impactKmh} KM/H · t=${es.crashMs} MS`,
      bannerDetail: !es.crashTest
        ? 'Tư thế chuẩn (KNTT tr.136): Ghế lùi vừa đủ xa túi khí, lưng thẳng, dây đai bản dẹt vắt qua xương đòn & xương chậu.'
        : (!es.srsTriggered ? `Va chạm nhẹ ${es.impactKmh} km/h: túi khí không bung${es.seatbeltOn ? `, đai 3 điểm giữ thân (nghiêng ${deg}°).` : `, không thắt đai nên người lao tới ${deg}°!`}` : es.seatbeltOn ? `✅ Đai 3 điểm khóa giữ thân (nghiêng ${deg}°) + Túi khí SRS phồng ${Math.round(es.srsDeploy * 100)}% đỡ êm đầu mặt!`
          : `🚨 CHƯA THẮT ĐAI: Thân người lao gập ${deg}° đập mạnh vào vô-lăng & túi khí đang nổ!`),
      bannerTone: !es.seatbeltOn || (es.crashTest && !es.seatbeltOn) ? 'bad' : es.crashTest ? 'on' : 'ok', inspKey: S.inspKey,
      items: [
        L([-0.14, Y0 + 0.22, 0.02], 'L', 'Đồng hồ Tablo & Gương', !es.seatbeltOn ? 'Đèn ĐỎ nhắc thắt đai!' : 'Theo dõi 3 cấp màu', 'tablo_cluster_264', !es.seatbeltOn ? 'bad' : 'ok'),
        L([-0.04, Y0 + 0.22, 0.02], 'L', 'Vô-lăng & Túi khí SRS', es.srsDeploy > 0.02 ? `Đang bung ${Math.round(es.srsDeploy * 100)}% (@${es.crashMs}ms)` : es.crashTest && !es.srsTriggered ? 'Va chạm nhẹ: không bung' : 'Nằm chờ trong tâm vô-lăng', 'srs_airbag_belt_256', es.srsDeploy > 0.02 ? 'on' : 'ok'),
        L([0.08, Y0 + 0.21, 0.04], 'R', 'Dây đai 3 điểm bản dẹt', es.seatbeltOn ? `Giữ ngực & chậu (gập ${deg}°)` : `BỎ ĐAI · Lao gập ${deg}°!`, 'srs_airbag_belt_256', es.seatbeltOn ? 'ok' : 'bad'),
        L([0.17, Y0 + 0.26, 0.06], 'R', 'Ghế thẳng lưng & Tựa đầu', 'Chống chấn thương đốt cổ', 'srs_airbag_belt_256', 'ok'),
      ],
    };
  }
  if (es.mode === 'safety_50m') {
    if (es.roadScene === 'downhill_gear') {
      return {station: 'elec_safety',
        bannerTitle: `6D · ĐÈO NÚI DỐC DÀI ${es.slopeDeg}° (KNTT H25.7) · ${es.lowGearOn ? 'SỐ THẤP (PHANH ĐỘNG CƠ)' : 'RÀ PHANH SỐ CAO (SÔI DẦU!)'}`,
        bannerDetail: es.lowGearOn ? `✅ Về số thấp (Số 2/L): Động cơ ghìm xe ${es.downhillSpeedKmh} km/h · Đĩa phanh mát ${es.downhillBrakeC}°C an toàn!`
          : `🚨 Rà phanh liên tục ở số cao: Xe lao ${es.downhillSpeedKmh} km/h · Đĩa nóng ${es.downhillBrakeC}°C gây cháy má mất phanh!`,
        bannerTone: es.lowGearOn ? 'ok' : 'bad', inspKey: S.inspKey,
        items: [
          L([-0.26, Y0 + 0.19, -0.06], 'L', `Đỉnh đèo ${es.slopeDeg}° & Biển báo`, 'Cấm tắt máy & thả trôi số N!', 'srs_airbag_belt_256', 'on'),
          L([viTri50.deo[0], Y0 + viTri50.deo[1], 0.01], 'R', es.lowGearOn ? 'Về số thấp (Phanh động cơ)' : 'Rà phanh liên tục (Sai!)', `Tốc độ ${es.downhillSpeedKmh} km/h · Đĩa ${es.downhillBrakeC}°C`, 'srs_airbag_belt_256', es.lowGearOn ? 'ok' : 'bad'),
          L([0.20, Y0 + 0.07, 0.11], 'R', 'Sườn đèo đặc & Hộ lan', es.lowGearOn ? 'Đĩa mát · Qua đèo an toàn' : 'Đĩa bốc khói · Sôi dầu!', 'srs_airbag_belt_256', es.lowGearOn ? 'ok' : 'bad'),
        ],
      };
    }
    return {
      station: 'elec_safety', bannerTitle: `6D · ĐƯỜNG 2 LÀN ĐỐI ĐẦU CÁCH 50 M (KNTT H25.1) · ${es.speedKmh} KM/H (${es.wet ? 'MƯA ƯỚT' : 'KHÔ'}) → DỪNG ${es.totalStopM} M`,
      bannerDetail: es.safe50m
        ? `✅ Kịp giảm tốc & đi sát phần đường bên phải (dư ${es.gapRemainM} m) · Phản xạ ${es.reactM} m + Phanh ${es.brakeM} m`
        : `🚨 NGUY CƠ VA CHẠM! Quãng dừng ${es.totalStopM} m vượt mốc 50 m — Phải giảm tốc khi đường mưa trơn!`,
      bannerTone: es.safe50m ? 'ok' : 'bad', inspKey: S.inspKey,
      items: [
        L([viTri50.con[0], Y0 + 0.09, viTri50.con[1]], 'L', `Xe con làn phải (${es.speedKmh} km/h →)`, `Phản xạ ${es.reactM} m + phanh ${es.brakeM} m`, 'srs_airbag_belt_256', es.safe50m ? 'ok' : 'bad'),
        L([-0.04, Y0 + 0.05, 0.14], 'L', 'Thước đo 0–50 m', `Tổng dừng ${es.totalStopM} m / 50 m`, 'srs_airbag_belt_256', 'on'),
        L([viTri50.tai, Y0 + 0.12, -0.068], 'R', 'Xe tải ngược chiều (← 50 m)', es.safe50m ? 'Giữ đúng làn phải an toàn' : 'VƯỢT MỐC AN TOÀN 50 M!', 'srs_airbag_belt_256', es.safe50m ? 'ok' : 'bad'),
      ],
    };
  }
  return {
    station: 'elec_safety', bannerTitle: `6A · CUNG CẤP ĐIỆN (H26.2) & ĐỀ BENDIX 9 CT (H30.1) · KHÓA ${es.ign} (${es.battV}V | ${es.ampA > 0 ? '+' : ''}${es.ampA}A | ${es.rpmNow} V/P)`,
    bannerDetail: es.bendixEngaged
      ? 'ĐỀ MÁY: Lõi từ (3) hút sang trái → Cần gạt (5) xoay quanh chốt giữa đẩy Bendix (6) sang phải ăn khớp Bánh đà (8)!'
      : es.altCharging ? `MÁY ĐÃ NỔ (${es.engRpm} v/p): Khóa trả về ON, Bendix tách tự do; Đai đầu trước kéo Máy phát nạp ổn áp ${es.battV}V!`
      : `KHÓA OFF (${es.battV}V): Ngắt mạch điện; Lò xo (2) giữ khớp Bendix (6) tách rời hoàn toàn khỏi Bánh đà (8).`,
    bannerTone: es.weakBatt ? 'bad' : es.bendixEngaged ? 'on' : 'ok', inspKey: S.inspKey,
    items: [
      L([-0.24, Y0 + 0.11, 0.12], 'L', '(1,3,4) Ắc quy, Ổn áp & Khóa', `${es.battV}V · Khóa ${es.ign}`, 'alt_battery_12', es.weakBatt ? 'bad' : 'ok'),
      L([-0.14, Y0 + 0.21, 0.06], 'L', '(2) Máy phát & Đai trước', es.altCharging ? `Nạp +${es.ampA}A @${es.engRpm}v/p` : 'Puly đai đầu trước khuỷu', 'alt_battery_12', es.altCharging ? 'ok' : ''),
      L([0.04, Y0 + 0.24, -0.02], 'R', '(2–5) Rơ-le & Chốt gạt giữa', es.bendixEngaged ? 'Lõi hút trái → Chân đẩy phải' : 'Lò xo (2) đẩy nhả về', 'starter_bendix_56', es.bendixEngaged ? 'on' : ''),
      L([0.15, Y0 + 0.16, -0.02], 'R', '(6–9) Bendix & Bánh đà (8)', es.bendixEngaged ? es.weakBatt ? 'Ắc quy yếu: quay chậm, khó nổ' : 'ĐANG GÀI QUAY BÁNH ĐÀ!' : 'Đã tách khỏi vành răng', 'starter_bendix_56', es.bendixEngaged ? 'on' : 'ok'),
    ],
  };
}
