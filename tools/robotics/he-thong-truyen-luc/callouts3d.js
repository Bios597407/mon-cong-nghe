// Dữ liệu Nhãn gióng 3D SVG/HTML chống chồng chữ Chặng 5 — Ngắn gọn chuẩn TCVN (0 cắt chữ '...').
import {LAYOUT_MODES} from './drivetrain_db.js';
import {computeClutchState, computeGearboxState, computeCardanState, computeDiffState, computeVehicleMetrics} from './kinematics_sim.js';

const Y0 = 0.026;
const L = (pos, side, title, sub, part, tone = '') => ({pos, side, title, sub, part, tone});
const spdChips = (S) => [0.25, 0.5, 1].map((v) => `<button class="vl-chip ${(S.speed || 0.5) === v ? 'on' : ''}" data-op="spd" data-val="${v}">×${v}</button>`).join('');

export function getStationCallouts(S) {
  const cl = computeClutchState(S), gb = computeGearboxState(S), cd = computeCardanState(S), df = computeDiffState(S), vm = computeVehicleMetrics(S);
  const extraChips = spdChips(S);
  if (S.station === 'overview') {
    const lm = LAYOUT_MODES.find((x) => x.id === (S.layoutMode || 'fr')) || LAYOUT_MODES[0];
    if (lm.id === 'moto') {
      return {
        station: 'overview', extraChips, bannerTitle: `${lm.name} · v = ${vm.speedKmh} km/h`,
        bannerDetail: 'Sách cũ H34.4 & KNTT tr.120: Động cơ, li hợp, hộp số chung một vỏ → xích tải → một bánh sau. Không có số lùi, không có vi sai.',
        bannerTone: 'on', inspKey: S.inspKey,
        items: [
          L([-0.225, Y0 + 0.115, 0.02], 'L', 'Bánh trước', 'Chỉ dẫn hướng', 'half_shafts_58'),
          L([-0.04, Y0 + 0.11, 0.02], 'L', 'Động cơ & Ly hợp', `Chung vỏ · ${S.rpm} v/p`, 'clutch_disc_2', 'on'),
          L([0.04, Y0 + 0.075, 0.02], 'R', 'Nhông & Xích tải', 'Không cần các-đăng', 'input_shaft_1'),
          L([0.225, Y0 + 0.115, 0.02], 'R', 'Bánh sau chủ động', 'Một bánh, không vi sai', 'half_shafts_58', 'ok'),
        ],
      };
    }
    const ra = `Số ${gb.gear} · i = ${gb.ratio}`, mbx = `M_bx = ${vm.wheelTorqueNm} N·m`, dc = `${vm.engTorqueNm} N·m · ${S.rpm} v/p`, NH = { // nhãn từng kiểu bố trí, đặt đúng chỗ chi tiết trong hình
      fr: [L([-0.205, Y0 + 0.145, 0.02], 'L', 'Động cơ 4 xi-lanh', dc, 'flywheel_1', 'on'), L([-0.062, Y0 + 0.105, 0.02], 'L', 'Ly hợp & Hộp số', ra, 'input_shaft_1'), L([0.100, Y0 + 0.070, 0.01], 'R', 'Trục các-đăng', 'Dọc gầm xe', 'cardan_cross_2'), L([0.245, Y0 + 0.078, 0.02], 'R', 'Vi sai & Cầu sau', mbx, 'crown_wheel_2', 'ok')],
      ff: [L([-0.215, Y0 + 0.160, -0.02], 'L', 'Động cơ đặt ngang', dc, 'flywheel_1', 'on'), L([-0.238, Y0 + 0.085, 0.050], 'L', 'Hộp số 2 trục & Vi sai', ra, 'transaxle_ff', 'ok'), L([-0.245, Y0 + 0.068, 0.140], 'L', 'Bánh trước chủ động', mbx, 'half_shafts_58', 'ok'), L([0.245, Y0 + 0.110, 0.130], 'R', 'Bánh sau bị động', 'Chỉ lăn theo', 'half_shafts_58')],
      rr: [L([0.330, Y0 + 0.160, 0.02], 'R', 'Động cơ đặt đuôi', dc, 'flywheel_1', 'on'), L([0.150, Y0 + 0.105, 0.02], 'L', 'Ly hợp & Hộp số', ra, 'input_shaft_1'), L([0.245, Y0 + 0.078, 0.02], 'R', 'Vi sai & Cầu sau', mbx, 'crown_wheel_2', 'ok'), L([-0.245, Y0 + 0.110, 0.130], 'L', 'Bánh trước bị động', 'Chỉ dẫn hướng', 'half_shafts_58')],
      awd: [L([-0.205, Y0 + 0.145, 0.02], 'L', 'Động cơ 4 xi-lanh', dc, 'flywheel_1', 'on'), L([-0.062, Y0 + 0.105, 0.02], 'L', 'Ly hợp & Hộp số', ra, 'input_shaft_1'), L([0.028, Y0 + 0.095, 0.01], 'R', 'Hộp số phụ (8)', S.lowRange ? 'Số chậm 4L: thêm ×1,95' : 'Chia mô-men cho 2 cầu', 'transfer_case_8', 'on'), L([-0.245, Y0 + 0.070, -0.036], 'L', 'Vi sai cầu trước', 'Cũng chủ động', 'transfer_case_8', 'ok'), L([0.245, Y0 + 0.078, 0.02], 'R', 'Vi sai cầu sau', mbx, 'crown_wheel_2', 'ok')],
      ev: [L([-0.060, Y0 + 0.084, 0.03], 'L', 'Bộ pin dưới sàn', 'Nguồn điện một chiều', 'transaxle_ff', 'on'), L([0.140, Y0 + 0.114, 0.02], 'L', 'Bộ nghịch lưu', 'Đổi điện, chỉnh tốc độ', 'transaxle_ff'), L([0.220, Y0 + 0.085, 0.03], 'R', 'Mô-tơ, giảm tốc 1 cấp', `${dc} · i = ${gb.ratio}`, 'transaxle_ff', 'ok'), L([0.245, Y0 + 0.110, 0.130], 'R', 'Bánh sau chủ động', mbx, 'half_shafts_58', 'ok')],
    };
    return {
      station: 'overview', extraChips, bannerTitle: `${lm.name} · iΣ = ${vm.totalRatio} · v = ${vm.speedKmh} km/h`,
      bannerDetail: lm.desc, bannerTone: lm.id === 'ev' ? 'ok' : 'on', inspKey: S.inspKey, items: NH[lm.id] || NH.fr,
    };
  }
  if (S.station === 'clutch') {
    const hot = cl.discTempC > 130;
    return {
      station: 'clutch', extraChips, bannerTitle: `LY HỢP MA SÁT 1 ĐĨA · BÀN ĐẠP ${cl.pct}% · TRUYỀN ${Math.round(cl.engageK * 100)}%`,
      bannerDetail: cl.stateText, bannerTone: S.wornDisc ? 'bad' : cl.pct > 75 ? 'on' : 'ok', inspKey: S.inspKey,
      items: [
        L([-0.195, Y0 + 0.212, 0.01], 'L', 'Bàn đạp & Xilanh chính', `Bình dầu & Lò xo · ${cl.pct}%`, 'clutch_pedal_6'),
        L([-0.082, Y0 + 0.226, 0.01], 'L', '(1) Bánh đà động cơ', `${S.rpm} v/p · Vỏ bắt bu-lông`, 'flywheel_1'),
        L([-0.060, Y0 + 0.088, 0.02], 'L', '(2) Đĩa ma sát', S.wornDisc ? `MÒN TRƯỢT · ${cl.discTempC}°C` : `Then hoa · ${cl.outRpm} v/p`, 'clutch_disc_2', S.wornDisc ? 'bad' : cl.engageK > 0.8 ? 'ok' : 'on'),
        L([-0.015, Y0 + 0.212, 0.01], 'R', '(3–4) Đĩa ép & Lò xo ép', `Đĩa ép lùi: ${String(cl.gapMm).replace('.', ',')} mm`, 'pressure_plate_3', hot ? 'on' : ''),
        L([0.115, Y0 + 0.145, 0.02], 'R', '(5) Trục li hợp', `Ra hộp số: ${cl.outRpm} v/p`, 'clutch_disc_2', cl.engageK > 0.8 ? 'ok' : ''),
        L([0.052, Y0 + 0.095, 0.02], 'R', '(6) Vòng bi tì & Càng mở', cl.pct > 15 ? 'Xilanh dưới đẩy tách đĩa' : 'Có khe tự do', 'release_bearing_5', cl.pct > 75 ? 'on' : ''),
      ],
    };
  }
  if (S.station === 'gearbox') {
    const badR = !!S.grindWarn, cat = cl.engageK < 0.02, vaoTxt = cat ? (gb.gear === 'N' ? 'Li hợp cắt: dừng dần' : 'Li hợp cắt: bánh xe kéo quay') : `n₁ = ${gb.inRpm} v/p`, raTxt = cat && gb.gear !== 'N' ? 'Quay theo đà xe' : gb.gear === 'N' ? 'Không được kéo' : `n₃ = ${gb.outRpm} v/p (${gb.isReverse ? 'LÙI' : 'Thuận'})`;
    return {
      station: 'gearbox', extraChips, bannerTitle: `${gb.mode2 ? '3B · HỘP SỐ 2 TRỤC FF (H22.5)' : '3A · HỘP SỐ 3 TRỤC (H22.4/H24.3)'} · ${gb.spec.label} (i = ${gb.ratio})`,
      bannerDetail: gb.pathText, bannerTone: badR ? 'bad' : gb.isDirect ? 'ok' : 'on', inspKey: S.inspKey,
      items: gb.mode2
        ? [
          L([-0.125, Y0 + 0.175, 0.02], 'L', 'Trục sơ cấp (2)', `Vào: ${gb.inRpm} v/p`, 'transaxle_ff'),
          L([-0.055, Y0 + 0.110, 0.02], 'L', 'Trục thứ cấp & Đồng tốc', `Ra: ${gb.outRpm} v/p (i=${gb.ratio})`, 'output_shaft_3', 'ok'),
          L([0.148, Y0 + 0.110, 0.02], 'R', '(4–5) Truyền lực chính', 'Hai trục song song', 'transaxle_ff', 'on'),
          L([0.105, Y0 + 0.062, 0.04], 'R', 'Vi sai & Bán trục (6–7)', 'Truyền thẳng cầu trước FF', 'transaxle_ff', 'ok'),
        ]
        : [
          L([-0.16, Y0 + 0.165, 0.02], 'L', '(I) Sơ cấp & BR (4)', vaoTxt, 'input_shaft_1'),
          L([-0.05, Y0 + 0.088, 0.02], 'L', '(II) Trung gian (5–9)', gb.isDirect ? 'Quay không tải (Số 4)' : cat ? 'Luôn khớp với trục (I)' : `n_II = ${gb.layRpm} v/p`, 'layshaft_2', gb.isDirect ? '' : 'on'),
          L([0.02, Y0 + 0.300, 0.01], 'R', 'Cần số & Đồng tốc', gb.isReverse ? 'G3 đẩy BR (11) vào khớp' : gb.spec.synchro, 'synchro_g12', badR ? 'bad' : 'ok'),
          L([0.07, Y0 + 0.165, 0.02], 'R', '(III) Trục thứ cấp', raTxt, 'output_shaft_3', gb.isReverse ? 'bad' : 'ok'),
          L([0.162, Y0 + 0.118, 0.040], 'R', '(IV) BR lùi (11)', gb.isReverse ? 'Khớp cả (9) và (10): ĐẢO CHIỀU' : 'Tách khỏi (9) và (10)', 'reverse_idler_11', gb.isReverse ? 'on' : ''),
        ],
    };
  }
  if (S.station === 'cardan') {
    return {
      station: 'cardan', extraChips, bannerTitle: `CÁC-ĐĂNG CHỮ THẬP · β = ${cd.betaDeg}° · DÀI AB = ${cd.abDistMm} mm (${cd.badPhase ? 'LỆCH PHA KHÁC TỐC' : 'ĐỒNG TỐC'})`,
      bannerDetail: cd.badPhase ? `🚨 Lắp lệch pha 90°: trong một vòng, tốc độ trục ra lúc nhanh lúc chậm, chênh nhau ${cd.fluctPct}%, gây rung!` : `Khớp trượt then hoa (7) co giãn +${cd.splineSlideMm} mm khi cầu sau nhún; 2 khớp đúng pha bù nhau.`,
      bannerTone: cd.badPhase ? 'bad' : S.bumpOn ? 'on' : 'ok', inspKey: S.inspKey,
      items: [
        L([-0.180, Y0 + 0.250, 0.02], 'L', '(1–2) Khớp đầu (A)', `Góc lệch β₁ = ${cd.betaDeg}°`, 'cardan_cross_2', 'on'),
        L([0.02, Y0 + 0.258 - 0.2 * Math.tan((cd.betaDeg * Math.PI) / 180), 0.02], 'L', '(7) Khớp trượt', `Co giãn +${cd.splineSlideMm} mm`, 'slip_spline_7', 'ok'),
        L([0.175, Y0 + 0.250 - 0.355 * Math.tan((cd.betaDeg * Math.PI) / 180), 0.02], 'R', '(5–6) Khớp cuối (B)', cd.badPhase ? `LỆCH PHA: chênh ${cd.fluctPct}%` : 'Cùng pha (Đồng tốc)', 'cardan_cross_2', cd.badPhase ? 'bad' : 'ok'),
        L([0.245, Y0 + 0.292, 0.068], 'R', 'Cầu sau & Treo lò xo', S.bumpOn ? 'Lò xo trên nén/giãn' : 'Khoảng AB tĩnh', 'crown_wheel_2'),
      ],
    };
  }
  if (S.station === 'differential') {
    const mc = Math.round(df.caseRpm), ml = Math.round(df.leftRpm);
    const mr = df.tractionLost ? 2 * mc : 2 * mc - ml;
    return {
      station: 'differential', extraChips, bannerTitle: `TRUYỀN LỰC CHÍNH i₀ = 4,10 & VI SAI · n_vỏ = ${mc} · nL = ${ml} · nR = ${mr} v/p`,
      bannerDetail: df.tractionLost
        ? '🚨 SA LẦY: bánh trái bám đường đứng im (0 v/p), bánh phải quay trơn gấp đôi vỏ! Bấm [🔒 Khóa vi sai / TCS] cứu xe!'
        : df.lock
          ? `🔒 ĐÃ KHÓA CỨNG VI SAI: Ép 2 bán trục quay đồng tốc nL = nR = n_vỏ (${mc} v/p), hành tinh đứng im 0 v/p!`
          : `Nhìn từ đầu xe, bánh phải nằm bên trái hình. ${df.mode === 'left' || df.mode === 'right' ? `Rẽ vòng bán kính ${df.banKinh} m: ` : ''}nL + nR = ${ml + mr} = 2 × ${mc}`,
      bannerTone: df.tractionLost ? 'bad' : df.lock ? 'ok' : 'on', inspKey: S.inspKey,
      items: [
        L([-0.310, Y0 + 0.180, 0.02], 'L', '(5, 8) Bán trục & Bánh Phải xe', `n_Phải = ${mr} v/p`, 'half_shafts_58', df.tractionLost ? 'bad' : 'ok'),
        L([-0.044, Y0 + 0.236, -0.01], 'L', '(2) Vành chậu', `41 răng · ${mc} v/p`, 'crown_wheel_2', 'on'),
        L([-0.018, Y0 + 0.152, 0.175], 'L', '(1) BR chủ động & Các-đăng', `Số ${gb.gear}: ${Math.round(df.propRpm)} v/p`, 'final_pinion_1', 'ok'),
        L([0.068, Y0 + 0.212, -0.01], 'R', '(7) Vỏ vi sai', `Quay cùng vành chậu · ${mc} v/p`, 'crown_wheel_2'),
        L([0.022, Y0 + 0.186, 0.01], 'R', '(3) BR hành tinh', Math.abs(df.planetSpinRpm) < 1 ? 'Đứng im cùng vỏ (0 v/p)' : `Tự quay ${Math.abs(Math.round(df.planetSpinRpm))} v/p`, 'planet_spider_3', Math.abs(df.planetSpinRpm) > 1 ? 'on' : ''),
        L([0.340, Y0 + 0.155, 0.02], 'R', '(4, 5, 8) Bán trục & Bánh Trái xe', `n_Trái = ${ml} v/p`, 'half_shafts_58', ml === 0 ? 'bad' : 'ok'),
      ],
    };
  }
  const atTxt = gb.isAt ? `TỰ ĐỘNG [${gb.atPos}${gb.atPos === 'D' ? `→S${gb.gear}` : ''}]` : `SỐ SÀN [${gb.gear}]`;
  return {
    station: 'dyno_ops', extraChips, bannerTitle: `BĂNG THỬ DYNO (${atTxt}) · DỐC ${vm.gradePct}% · LỰC KÉO ${vm.tractiveN} N vs CẢN ${vm.resistN} N`,
    bannerDetail: vm.stalled
      ? `🚨 ĐUỐI MÁY TẠI ${gb.spec.label}! Lực kéo ${vm.tractiveN} N < Cản ${vm.resistN} N — hãy về Số 1 hoặc chuyển Tự động D!`
      : gb.isAt && gb.atPos === 'P' ? '🔒 Cần số Tự động ở P (Đỗ xe): Khóa cứng trục ra, an toàn khi đã phanh dừng hẳn (KNTT tr.120).'
        : `N_ĐC = (${vm.nWorkKw} + ${vm.nLossKw}) × 1,15 = ${vm.nReqKw} kW · v = ${vm.speedKmh} km/h`,
    bannerTone: vm.stalled || S.grindWarn ? 'bad' : 'ok', inspKey: S.inspKey,
    items: [
      L([-0.26, Y0 + 0.140, 0.02], 'L', 'Động cơ (N_ĐC)', `Chọn ≥ ${vm.nReqKw} kW`, 'flywheel_1'),
      L([-0.088, Y0 + 0.125, 0.02], 'L', gb.isAt ? 'Hộp số Tự động' : 'Ly hợp & Hộp số', `${atTxt} · iΣ=${vm.totalRatio}`, 'input_shaft_1', vm.stalled ? 'bad' : 'ok'),
      L([0.215, Y0 + 0.125, 0.02], 'R', 'Con lăn Lực kéo', `F_k = ${vm.tractiveN} N`, 'dyno_rollers', vm.stalled ? 'bad' : 'on'),
      L([0.295, Y0 + 0.210, -0.09], 'R', 'Đèn an toàn B22', (S.grindWarn || vm.stalled) ? 'CẢNH BÁO ĐỎ!' : (gb.gear === 'N' || (gb.isAt && gb.atPos === 'P') ? 'Sẵn sàng đề máy' : gb.isReverse ? 'Đang chạy lùi' : 'Đang chạy tiến'), 'dyno_rollers', (S.grindWarn || vm.stalled) ? 'bad' : 'ok'),
    ],
  };
}