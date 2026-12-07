// Dữ liệu Nhãn gióng 3D SVG/HTML chống chồng chữ Chặng 6 — Ngắn gọn chuẩn 5 SGK PDF (0 cắt chữ '...').
import {computeTireState, computeSuspState, computeSteerState, computeHydBrakeState, computeAirAbsState, computeElecSafetyState} from './kinematics_sim.js';
import {Y0} from './cad_chs.js';

const L = (pos, side, title, sub, part, tone = '') => ({pos, side, title, sub, part, tone});

export function getStationCallouts(S) {
  if (S.station === 'wheel_tire') {
    const ts = computeTireState(S);
    if (S.wheelMode === 'x_rotate') {
      return {
        station: 'wheel_tire', bannerTitle: 'ĐẢO LỐP CHỮ X 2 CHIỀU ĐỊNH KÌ 10.000 KM (KNTT H23.8)',
        bannerDetail: 'Hoán vị chéo 2 chiều: Trước Trái ↔ Sau Phải & Trước Phải ↔ Sau Trái giúp 4 lốp mòn đều.',
        bannerTone: 'on', inspKey: S.inspKey,
        items: [
          L([-0.20, Y0 + 0.14, -0.11], 'L', 'Trước Trái (Đầu xe)', 'Hoán vị ↔ Sau Phải', 'tire_tread_1', 'on'),
          L([-0.20, Y0 + 0.14, 0.11], 'L', 'Trước Phải (Đầu xe)', 'Hoán vị ↔ Sau Trái', 'tire_tread_1', 'ok'),
          L([0.20, Y0 + 0.14, -0.11], 'R', 'Sau Trái (Đuôi xe)', 'Hoán vị ↔ Trước Phải', 'rim_disc_1', 'ok'),
          L([0.20, Y0 + 0.14, 0.11], 'R', 'Sau Phải (Đuôi xe)', 'Hoán vị ↔ Trước Trái', 'rim_disc_1', 'on'),
        ],
      };
    }
    return {
      station: 'wheel_tire', bannerTitle: `LỐP KHÔNG SĂM 7 LỚP (H23.4) · ${ts.bar} BAR · GAI ${ts.treadMm} MM · XĂNG +${ts.fuelExtraPct}%`,
      bannerDetail: `${ts.status} · Giảm tuổi thọ −${ts.lifeLossPct}% · Vành ${S.rimType === 'truck_steel' ? 'thép lòng sâu tải (H23.3b)' : 'hợp kim liền đĩa con (H23.3a)'}`,
      bannerTone: ts.bar < 1.85 || ts.wornTwi ? 'bad' : 'ok', inspKey: S.inspKey,
      items: [
        L([-0.03, Y0 + 0.30, 0.0], 'L', '(1) Hoa lốp & Vạch TWI', ts.wornTwi ? 'MÒN CHẠM TWI 1,6 mm!' : `Gai ${ts.treadMm} mm · Lún ${ts.deflectMm} mm`, 'tire_tread_1', ts.wornTwi || ts.bar < 1.85 ? 'bad' : 'on'),
        L([0.02, Y0 + 0.275, 0.015], 'L', '(2–4) Đai thép & Sợi mành', 'Đai đỉnh · Sợi mành & Kín khí', 'tire_plies_3'),
        L([0.06, Y0 + 0.215, 0.032], 'R', '(5–7) Thành & Tanh lốp', 'Ôm khít gờ vành lòng trũng', 'tire_bead_6', 'ok'),
        L([0.05, Y0 + 0.175, 0.02], 'R', '(1, 3) Vành lòng trũng & Van', S.rimType === 'truck_steel' ? 'Thép tải · Tròn cứng 100%' : 'Hợp kim con · Tròn cứng 100%', 'rim_disc_1'),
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
        L([-0.245, Y0 + 0.14, 0], 'L', 'Bánh Trái qua gờ cos', `Nâng +${sp.wheelL} mm (0 xuyên gờ)`, 'rim_disc_1', 'on'),
        L([-0.175, Y0 + 0.18, 0], 'L', dep ? (sp.mode === 'dep_air' ? 'Bóng khí & Giằng dọc' : 'Nhíp lá & Cùm lắc (H23.7a)') : 'Trụ MacPherson đồng trục', dep ? 'Nối khít dầm khung & cầu' : 'Lò xo ôm ngoài giảm chấn', dep ? 'leaf_pack_2' : 'coil_spring_1'),
        L([0.0, Y0 + 0.12, 0.05], 'R', dep ? (sp.mode === 'dep_air' ? 'Thanh Panhard & Cầu cứng' : 'Dầm cầu cứng (1)') : 'Thanh ổn định đỏ (4)', dep ? `Nghiêng cầu ${sp.axleTiltDeg}°` : 'Neo gối cao su khung phụ', dep ? 'leaf_pack_2' : 'sway_bar_4', dep ? 'bad' : 'ok'),
        L([0.245, Y0 + 0.13, 0], 'R', 'Bánh Phải & Thân xe', `Nghiêng thân ${sp.bodyRollDeg}°`, 'sway_bar_4', 'ok'),
      ],
    };
  }
  if (S.station === 'steering') {
    const st = computeSteerState(S), pit = S.steerMode === 'pitman_11';
    return {
      station: 'steering', bannerTitle: `${pit ? 'ĐÒN QUAY ĐỨNG & HÌNH THANG 11 CT (CD H25.3)' : 'TRỢ LỰC LÁI THỦY LỰC (KNTT H24.5)'} · δ_trong=${st.degIn}° · δ_ngoài=${st.degOut}°`,
      bannerDetail: `Đúng Ackermann (cot δ_ngoài − cot δ_trong = ${st.kBL}): R_quay = ${st.turnRadiusM} m · Lực vành lái = ${st.handForceN} N`,
      bannerTone: st.hpsOff ? 'bad' : Math.abs(st.raw) > 2 ? 'on' : 'ok', inspKey: S.inspKey,
      items: [
        L([-0.04, Y0 + 0.22, 0.14], 'L', '(1–2) Vành & Trục lái', `Góc quay ${st.raw}° · Lực ${st.handForceN} N`, 'rack_pinion_67'),
        L([-0.04, Y0 + 0.11, 0.02], 'L', pit ? '(3–4) Hộp lái & Đòn đứng' : '(3, 5) Van & Pít-tông trợ lực', pit ? 'Truyền qua đòn kéo dọc (5)' : `Khoang T:${st.pLeftBar} | P:${st.pRightBar} bar`, pit ? 'ackermann_trap_89' : 'hps_valve_piston_35', 'on'),
        L([-0.24, Y0 + 0.14, 0.02], 'R', 'Bánh dẫn hướng Trái', `Góc lái ${st.leftDeg}°`, 'ackermann_trap_89', 'ok'),
        L([0.24, Y0 + 0.14, 0.02], 'R', 'Bánh dẫn hướng Phải (O)', `Góc ${st.rightDeg}° · Tâm O chung`, 'ackermann_trap_89', 'ok'),
      ],
    };
  }
  if (S.station === 'hyd_brake') {
    const hb = computeHydBrakeState(S);
    return {
      station: 'hyd_brake', bannerTitle: `PHANH THỦY LỰC 2 DÒNG (H25.3) · ĐẠP ${hb.pct}% · KHOANG A=${hb.pABar} | B=${hb.pBBar} BAR`,
      bannerDetail: `${hb.status} · Lực kẹp ${hb.clampKN} kN · Nhiệt đĩa ${hb.rotorTempC}°C`,
      bannerTone: hb.leakA ? 'bad' : hb.pct > 25 ? 'on' : 'ok', inspKey: S.inspKey,
      items: [
        L([-0.26, Y0 + 0.21, 0.02], 'L', '(1) Bàn đạp & Bầu trợ lực', `Hành trình ${hb.pedalDeg}°`, 'tandem_mc_234'),
        L([-0.09, Y0 + 0.18, 0.01], 'L', '(2–4) Xi lanh chính kép A+B', hb.leakA ? 'RÒ KHOANG A · B CỨU!' : `P1=${hb.x1Mm} | P2=${hb.x2Mm} mm`, 'tandem_mc_234', hb.leakA ? 'bad' : 'on'),
        L([0.12, Y0 + 0.18, 0.0], 'R', S.hydMode === 'drum_park' ? '(4) Guốc & Xi lanh bánh' : '(6–8) Caliper & Má phanh', `Lực ép ${hb.clampKN} kN`, S.hydMode === 'drum_park' ? 'drum_wheelcyl_4' : 'disc_caliper_69', 'on'),
        L([0.20, Y0 + 0.10, 0.02], 'R', S.hydMode === 'drum_park' ? '(5) Trống & Phanh đỗ' : '(9) Đĩa phanh thông gió', S.hydMode === 'drum_park' ? (hb.parkOn ? 'Phanh tay ĐANG KHÓA' : 'Nhả cáp đỗ') : `${hb.rotorTempC}°C`, S.hydMode === 'drum_park' ? 'drum_wheelcyl_4' : 'disc_caliper_69', hb.rotorTempC > 180 ? 'bad' : 'ok'),
      ],
    };
  }
  if (S.station === 'air_abs') {
    const ab = computeAirAbsState(S);
    if (S.airMode === 'abs_wet') {
      return {
        station: 'air_abs', bannerTitle: `SA BÀN PHANH ƯỚT 70 KM/H · CÓ ABS=${ab.stopDistAbs} m vs KHÔNG ABS=${ab.stopDistLock} m`,
        bannerDetail: `Tắt ABS: Trượt lết λ=100%, văng ngang ${ab.yawLossDeg}° · Bật ABS: Xung 15 Hz giữ λ=18%, lách chướng ngại vật an toàn!`,
        bannerTone: ab.absOn ? 'ok' : 'bad', inspKey: S.inspKey,
        items: [
          L([-0.12, Y0 + 0.09, -0.09], 'L', 'Xe Đỏ · TẮT ABS', `Khóa bánh · Dừng ${ab.stopDistLock} m`, 'abs_modulator', 'bad'),
          L([0.04, Y0 + 0.10, 0.09], 'R', 'Xe Xanh · BẬT ABS', `Trượt 18% · Dừng ${ab.stopDistAbs} m`, 'abs_modulator', 'ok'),
          L([0.16, Y0 + 0.08, 0.01], 'R', 'Cọc chướng ngại vật', 'ABS giữ lái tránh an toàn', 'abs_modulator', 'on'),
        ],
      };
    }
    return {
      station: 'air_abs', bannerTitle: `PHANH KHÍ NÉN 12 CT (H25.4) · BÌNH ${ab.tankBar} BAR · BẦU ${ab.chamberBar} BAR · CAM S=${ab.sCamDeg}°`,
      bannerDetail: 'Khí nén đẩy màng ngăn bầu phanh (7) quay cam ép S-Cam (8) bung hai guốc phanh (9) quanh chốt (12). Phải chỉnh khe định kì!',
      bannerTone: ab.pct > 25 ? 'on' : 'ok', inspKey: S.inspKey,
      items: [
        L([-0.22, Y0 + 0.18, 0.02], 'L', '(1–3) Máy nén & Bình khí', `Áp chuẩn ${ab.tankBar} bar`, 'air_comp_tank_13', 'ok'),
        L([-0.08, Y0 + 0.21, 0.02], 'L', '(4–5) Van PP & Bàn đạp', `Cấp áp ${ab.chamberBar} bar`, 'air_comp_tank_13'),
        L([0.06, Y0 + 0.22, 0.0], 'R', '(6–7) Bầu phanh màng', `Xoay cam ${ab.sCamDeg}°`, 'brake_chamber_scam_78', 'on'),
        L([0.22, Y0 + 0.12, 0.0], 'R', '(8–12) Cam S & Guốc phanh', `Bung guốc ${ab.shoeSpreadMm} mm`, 'brake_chamber_scam_78', ab.pct > 50 ? 'on' : 'ok'),
      ],
    };
  }
  const es = computeElecSafetyState(S);
  if (S.elecMode === 'tablo_50m') {
    return {
      station: 'elec_safety', bannerTitle: `AN TOÀN KHOANG LÁI & BÀI TOÁN 50 M (H25.1) · ${es.speedKmh} KM/H (${es.wet ? 'MƯA ƯỚT' : 'KHÔ'}) → DỪNG ${es.totalStopM} M`,
      bannerDetail: es.safe50m ? `✅ Dừng trước xe tải (còn dư ${es.gapRemainM} m) · Phản xạ ${es.reactM} m + Phanh ${es.brakeM} m` : `🚨 VA CHẠM! Quãng dừng ${es.totalStopM} m vượt 50 m! Phải giảm tốc & thắt đai an toàn!`,
      bannerTone: es.safe50m ? 'ok' : 'bad', inspKey: S.inspKey,
      items: [
        L([-0.30, Y0 + 0.16, 0.02], 'L', 'Đai an toàn & Túi khí (H25.6)', es.seatbeltOn ? 'Đã thắt đai đúng' : 'CHƯA THẮT ĐAI!', 'srs_airbag_belt_256', es.seatbeltOn ? 'ok' : 'bad'),
        L([-0.18, Y0 + 0.16, 0.02], 'L', 'Bảng Tablo Đèn báo', 'Đỏ: Dừng · Vàng/Xanh: Báo', 'tablo_cluster_264', 'on'),
        L([-0.08, Y0 + 0.09, 0.02], 'R', `Xe con (${es.speedKmh} km/h)`, `S_p=${es.reactM}m + S_b=${es.brakeM}m`, 'srs_airbag_belt_256', es.safe50m ? 'ok' : 'bad'),
        L([0.17, Y0 + 0.11, 0.02], 'R', 'Xe tải mốc 50 m (H25.1)', es.safe50m ? `Dư ${es.gapRemainM} m an toàn` : 'VƯỢT MỐC 50 M!', 'srs_airbag_belt_256', es.safe50m ? 'ok' : 'bad'),
      ],
    };
  }
  return {
    station: 'elec_safety', bannerTitle: `CUNG CẤP ĐIỆN (H26.2) · KHÓA ${es.ign} (${es.battV}V) · BENDIX ${es.bendixEngaged ? 'GÀI BÁNH ĐÀ' : 'TÁCH'}`,
    bannerDetail: 'Ắc quy (1) cấp dòng đề máy; khi động cơ nổ, Máy phát (2) nạp lại ắc quy 14,2V & nuôi Đèn ngoài xe (H26.3).',
    bannerTone: es.bendixEngaged ? 'on' : 'ok', inspKey: S.inspKey,
    items: [
      L([-0.31, Y0 + 0.10, 0.09], 'L', '(1–2) Ắc quy & Máy phát điện', `${es.battV}V · ${es.altCharging ? 'Đang nạp ắc quy' : 'Cấp dòng đề'}`, 'alt_battery_12', 'ok'),
      L([-0.19, Y0 + 0.14, -0.04], 'L', '(5–6) Đề Bendix (H30.1)', es.bendixEngaged ? 'ĐANG GÀI VÀNH RĂNG!' : 'Rút tách tự do', 'starter_bendix_56', es.bendixEngaged ? 'on' : ''),
      L([0.16, Y0 + 0.12, 0.01], 'R', '(1–6) Hệ thống Đèn ngoài', `${es.lightsOn ? 'Chiếu sáng BẬT' : 'Tắt'} · ${es.hazardOn ? 'Hazard' : 'Hậu OK'}`, 'ext_lights_263', es.hazardOn ? 'on' : 'ok'),
    ],
  };
}
