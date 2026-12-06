// Dữ liệu Nhãn gióng 3D SVG/HTML chống chồng chữ Chặng 5 — 6 Trạm Hệ thống Truyền lực Ô tô.
import {LAYOUT_MODES} from './drivetrain_db.js';
import {computeClutchState, computeGearboxState, computeCardanState, computeDiffState, computeVehicleMetrics} from './kinematics_sim.js';

const Y0 = 0.026;
const L = (pos, side, title, sub, part, tone = '') => ({pos, side, title, sub, part, tone});

export function getStationCallouts(S) {
  const cl = computeClutchState(S), gb = computeGearboxState(S), cd = computeCardanState(S), df = computeDiffState(S), vm = computeVehicleMetrics(S);
  if (S.station === 'overview') {
    const lm = LAYOUT_MODES.find((x) => x.id === (S.layoutMode || 'fr')) || LAYOUT_MODES[0];
    if (lm.id === 'moto') {
      return {
        station: 'overview', bannerTitle: `${lm.name} · v = ${vm.speedKmh} km/h`,
        bannerDetail: 'Sách cũ H34.4 & KNTT tr.120: Động cơ + Li hợp li tâm + Hộp số chung vỏ → Xích tải ra 1 bánh sau (0 có số lùi & vi sai)',
        bannerTone: 'on', inspKey: S.inspKey,
        items: [
          L([-0.06, Y0 + 0.11, 0.02], 'L', 'Động cơ & Li hợp chung vỏ', `n = ${S.rpm} v/p`, 'clutch_disc_2', 'on'),
          L([0.025, Y0 + 0.09, 0.03], 'L', 'Nhông trước & Xích truyền lực', 'Không cần trục các-đăng', 'input_shaft_1'),
          L([0.22, Y0 + 0.09, 0.03], 'R', 'Bánh xe chủ động sau', '1 bánh sau · Không vi sai', 'half_shafts_58', 'ok'),
          L([-0.22, Y0 + 0.09, 0.02], 'R', 'Bánh trước dẫn hướng', 'Không có cầu chủ động', 'half_shafts_58'),
        ],
      };
    }
    return {
      station: 'overview', bannerTitle: `${lm.name} · iΣ = ${vm.totalRatio} · v = ${vm.speedKmh} km/h`,
      bannerDetail: lm.desc, bannerTone: lm.id === 'ev' ? 'ok' : 'on', inspKey: S.inspKey,
      items: [
        L([lm.id === 'rr' ? 0.22 : -0.24, Y0 + 0.13, 0.02], lm.id === 'rr' ? 'R' : 'L', lm.id === 'ev' ? 'Pin gầm & Mô-tơ điện' : 'Nguồn động lực (ĐCĐT)', `${vm.engTorqueNm} N·m · ${S.rpm} v/p`, 'flywheel_1', 'on'),
        ...(lm.id === 'ff'
          ? [L([-0.245, Y0 + 0.09, -0.02], 'L', 'Hộp số 2 trục liền Vi sai', 'KNTT H22.5 · Bỏ các-đăng', 'transaxle_ff', 'ok')]
          : [L([-0.085, Y0 + 0.10, 0.02], 'L', lm.id === 'ev' ? 'Hộp giảm tốc 1 cấp' : 'Ly hợp & Hộp số sàn', lm.id === 'ev' ? 'Không ly hợp (KNTT tr.118)' : `${gb.spec.label} (i=${gb.ratio})`, 'input_shaft_1')]),
        ...(lm.id === 'awd' ? [L([0.015, Y0 + 0.09, 0.02], 'R', 'Hộp số phụ (8) · 4WD', 'Cánh Diều H O7.1 chia 2 cầu', 'transfer_case_8', 'on')] : []),
        L([0.26, Y0 + 0.09, 0.02], 'R', lm.id === 'ff' ? 'Bánh sau bị động' : 'Cầu vi sai & Bánh chủ động', `M_bx = ${vm.wheelTorqueNm} N·m`, 'crown_wheel_2', 'ok'),
      ],
    };
  }
  if (S.station === 'clutch') {
    const hot = cl.discTempC > 130;
    return {
      station: 'clutch', bannerTitle: `LY HỢP MA SÁT 1 ĐĨA · BÀN ĐẠP ${cl.pct}% · TRUYỀN ${Math.round(cl.engageK * 100)}%`,
      bannerDetail: cl.stateText, bannerTone: S.wornDisc ? 'bad' : cl.pct > 75 ? 'on' : 'ok', inspKey: S.inspKey,
      items: [
        L([-0.18, Y0 + 0.17, 0.02], 'L', '(1) Bánh đà động cơ', `${S.rpm} v/p quay liên tục`, 'flywheel_1'),
        L([-0.15, Y0 + 0.125, 0.03], 'L', '(2) Đĩa ma sát then hoa', S.wornDisc ? `MÒN TRƯỢT · ${cl.discTempC}°C` : `Trục ra: ${cl.outRpm} v/p`, 'clutch_disc_2', S.wornDisc ? 'bad' : cl.engageK > 0.8 ? 'ok' : 'on'),
        L([-0.12, Y0 + 0.165, 0.02], 'L', '(3–4) Đĩa ép & Lò xo ép', `Khe hở: ${cl.gapMm} mm`, 'pressure_plate_3', hot ? 'on' : ''),
        L([-0.02, Y0 + 0.135, 0.02], 'R', '(5, 10, 12) Ổ bi tì & Càng mở', cl.pct > 15 ? 'Đẩy sang trái tách đĩa' : 'Nhả khe tự do', 'release_bearing_5', cl.pct > 75 ? 'on' : ''),
        L([0.28, Y0 + 0.095, 0.05], 'R', '(6) Bàn đạp thủy lực Pascal', `Hành trình ${cl.pct}%`, 'clutch_pedal_6'),
      ],
    };
  }
  if (S.station === 'gearbox') {
    const badR = !!S.grindWarn;
    return {
      station: 'gearbox', bannerTitle: `${gb.mode2 ? 'HỘP SỐ 2 TRỤC FF (H22.5)' : 'HỘP SỐ 3 TRỤC (H22.4/H24.3)'} · ${gb.spec.label} (i = ${gb.ratio})`,
      bannerDetail: gb.spec.path, bannerTone: badR ? 'bad' : gb.isDirect ? 'ok' : 'on', inspKey: S.inspKey,
      items: gb.mode2
        ? [
          L([-0.12, Y0 + 0.155, 0.02], 'L', 'Trục sơ cấp (2)', `Vào: ${gb.inRpm} v/p`, 'transaxle_ff'),
          L([0.02, Y0 + 0.095, 0.02], 'L', 'Trục thứ cấp (3)', `Ra: ${gb.outRpm} v/p (i=${gb.ratio})`, 'output_shaft_3', 'ok'),
          L([0.15, Y0 + 0.075, 0.02], 'R', 'Truyền lực chính & Vi sai (4–6)', 'Gọn ngang trên cầu trước FF', 'transaxle_ff', 'on'),
        ]
        : [
          L([-0.16, Y0 + 0.165, 0.02], 'L', '(I) Trục sơ cấp & BR (4)', `n₁ = ${gb.inRpm} v/p`, 'input_shaft_1'),
          L([-0.05, Y0 + 0.088, 0.02], 'L', '(II) Trục trung gian (5–9)', gb.isDirect ? 'Chạy không tải (Số 4 thẳng)' : `n_II = ${gb.layRpm} v/p`, 'layshaft_2', gb.isDirect ? '' : 'on'),
          L([-0.11, Y0 + 0.21, 0.01], 'R', 'Cần số & Đồng tốc G1–G3', gb.spec.synchro, 'synchro_g12', badR ? 'bad' : 'ok'),
          L([0.06, Y0 + 0.165, 0.02], 'R', '(III) Trục thứ cấp', `n₃ = ${gb.outRpm} v/p (${gb.isReverse ? 'NGƯỢC CHIỀU' : 'Thuận'})`, 'output_shaft_3', gb.isReverse ? 'bad' : 'ok'),
          L([0.16, Y0 + 0.070, -0.02], 'R', '(IV) Bánh răng lùi (11)', gb.isReverse ? 'ĐANG ĂN KHỚP ĐẢO CHIỀU!' : 'Chờ tách ngoài', 'reverse_idler_11', gb.isReverse ? 'on' : ''),
        ],
    };
  }
  if (S.station === 'cardan') {
    return {
      station: 'cardan', bannerTitle: `CÁC-ĐĂNG CHỮ THẬP · β = ${cd.betaDeg}° · DÀI AB = ${cd.abDistMm} mm (${cd.badPhase ? 'LỆCH PHA KHÁC TỐC' : 'ĐỒNG TỐC'})`,
      bannerDetail: cd.badPhase ? `🚨 Lắp lệch pha 90°: Tỉ số góc dao động ±${cd.fluctPct}% gây rung xoắn trục!` : `Khớp trượt then hoa (7) co giãn +${cd.splineSlideMm} mm khi cầu sau lên xuống; 2 khớp đúng pha bù nhau.`,
      bannerTone: cd.badPhase ? 'bad' : S.bumpOn ? 'on' : 'ok', inspKey: S.inspKey,
      items: [
        L([-0.19, Y0 + 0.195, 0.02], 'L', '(1–2) Mặt bích & Khớp đầu', `Góc β₁ = ${cd.betaDeg}°`, 'cardan_cross_2', 'on'),
        L([-0.04, Y0 + 0.155, 0.02], 'L', '(3–4–7) Khớp trượt then hoa', `Trượt +${cd.splineSlideMm} mm (bù AB)`, 'slip_spline_7', 'ok'),
        L([0.175, Y0 + 0.120, 0.02], 'R', '(5–6) Khớp chữ thập cuối', cd.badPhase ? `LỆCH PHA · Rung ${cd.fluctPct}%!` : 'Cùng pha (Triệt tiêu sai số)', 'cardan_cross_2', cd.badPhase ? 'bad' : 'ok'),
        L([0.23, Y0 + 0.070, 0.05], 'R', 'Cầu sau & Nhíp đàn hồi', S.bumpOn ? 'Đang qua mô đường nhún' : 'Chiều dài AB tĩnh', 'crown_wheel_2'),
      ],
    };
  }
  if (S.station === 'differential') {
    const mc = Math.round(df.caseRpm), ml = Math.round(df.leftRpm);
    const mr = df.tractionLost ? 2 * mc : 2 * mc - ml;
    return {
      station: 'differential', bannerTitle: `TRUYỀN LỰC CHÍNH i₀=${df.i0} & VI SAI · n_vỏ=${mc} · nL=${ml} · nR=${mr} v/p`,
      bannerDetail: df.tractionLost ? '🚨 SA LẦY BÙN TRƠN: Bánh trái đứng im (0 v/p), bánh phải quay trơn gấp đôi! Bấm [🔒 Khóa vi sai / TCS] cứu xe!' : `Đẳng thức động học luôn giữ chuẩn: nL + nR = ${ml + mr} = 2 × ${mc} (v/p).`,
      bannerTone: df.tractionLost ? 'bad' : df.lock ? 'ok' : 'on', inspKey: S.inspKey,
      items: [
        L([-0.025, Y0 + 0.125, 0.075], 'L', '(1) Bánh răng côn chủ động', `Quả dứa · ${Math.round(df.propRpm)} v/p`, 'final_pinion_1'),
        L([-0.044, Y0 + 0.165, 0.02], 'L', '(2, 7) Vành chậu & Vỏ vi sai', `Đổi phương 90° · ${mc} v/p`, 'crown_wheel_2', 'ok'),
        L([0, Y0 + 0.145, 0.01], 'R', '(3, 6) Bánh răng hành tinh', Math.abs(df.planetSpinRpm) < 1 ? 'Khóa cứng cùng vỏ' : 'Tự quay trên trục (6)', 'planet_spider_3', Math.abs(df.planetSpinRpm) > 1 ? 'on' : ''),
        L([-0.25, Y0 + 0.140, 0.02], 'L', '(8) Bán trục & Bánh Trái', `n_Trái = ${ml} v/p`, 'half_shafts_58', ml === 0 ? 'bad' : 'ok'),
        L([0.25, Y0 + 0.140, 0.02], 'R', '(5) Bán trục & Bánh Phải', `n_Phải = ${mr} v/p ${df.lock ? '(ĐÃ KHÓA TCS)' : ''}`, 'half_shafts_58', df.tractionLost ? 'bad' : 'ok'),
      ],
    };
  }
  return {
    station: 'dyno_ops', bannerTitle: `BĂNG THỬ TẢI DYNO · DỐC ${vm.gradePct}% · LỰC KÉO ${vm.tractiveN} N vs CẢN ${vm.resistN} N`,
    bannerDetail: vm.stalled ? `🚨 ĐUỐI MÁY TẠI ${gb.spec.label}! Mô-men bánh xe ${vm.wheelTorqueNm} N·m chưa đủ thắng dốc ${vm.gradePct}% — hãy về Số 1 hoặc Số 2!` : `Công suất yêu cầu (Sách cũ tr.136): N_ĐC = (${vm.nWorkKw} + ${vm.nLossKw}) × 1,15 = ${vm.nReqKw} kW · v = ${vm.speedKmh} km/h`,
    bannerTone: vm.stalled ? 'bad' : 'ok', inspKey: S.inspKey,
    items: [
      L([-0.26, Y0 + 0.13, 0.02], 'L', 'Nguồn động lực (N_ĐC)', `Yêu cầu ≥ ${vm.nReqKw} kW (K=1,15)`, 'flywheel_1'),
      L([-0.08, Y0 + 0.12, 0.02], 'L', 'Hộp số toàn tuyến', `${gb.spec.label} · iΣ=${vm.totalRatio}`, 'input_shaft_1', vm.stalled ? 'bad' : 'ok'),
      L([0.22, Y0 + 0.11, 0.02], 'R', 'Băng con lăn Lực kéo', `F_k = ${vm.tractiveN} N · v=${vm.speedKmh} km/h`, 'dyno_rollers', vm.stalled ? 'bad' : 'on'),
      L([0.28, Y0 + 0.21, -0.10], 'R', 'Đèn an toàn KNTT tr.120', gb.gear === 'N' ? 'Sẵn sàng đề máy (N)' : S.grindWarn ? 'LỖI GÀI R KHI ĐANG CHẠY!' : 'Đang có tải số tiến', 'dyno_rollers', S.grindWarn ? 'bad' : 'ok'),
    ],
  };
}
