// Dữ liệu Nhãn gióng 3D tinh gọn (5–6 nhãn cốt lõi mỗi trạm, chuẩn số thứ tự SGK) & Thanh Diễn giải Sống.
import {MACHINES_DB} from './systems_db.js';
import {computeTwoStrokeState, computeDiesel4State, computeLubeMetrics, computeCoolingMetrics, computeFuelAndIgnMetrics, computeStartIgnExhState} from './thermo_sim.js';

const Y0 = 0.026;
const L = (pos, side, title, sub, part, tone = '') => ({pos, side, title, sub, part, tone});

export function getStationCallouts(S) {
  if (S.station === 'power_sys') {
    const m = MACHINES_DB[S.machIdx || 0], fm = computeFuelAndIgnMetrics(S);
    return {
      bannerTitle: `BÀI 15–17 · ${m.name.toUpperCase()} (${fm.nMay} v/p${S.machIdx === 2 ? ` · ${fm.genHz} Hz` : ''})`,
      bannerDetail: S.machIdx === 2 && S.govOff ? `Bộ điều tốc TẮT: tải ${S.loadPct}% làm máy quay ${fm.nMay} v/p, tần số ${fm.genHz === 50 ? 'chỉ tình cờ đúng 50 Hz' : fm.genHz < 50 ? 'tụt, đèn tối đi' : 'tăng, đèn chói lên'}!` : `${m.src} → ${m.trans} → ${m.work}`,
      bannerTone: S.machIdx === 2 && S.govOff ? 'bad' : '',
      items: [
        L([-0.26, Y0 + 0.13, 0.02], 'L', '(1) Nguồn động lực (4 XL)', `${fm.nMay} v/p · Nổ 1-3-4-2`, 'pwr_source', 'on'),
        L([-0.21, Y0 + 0.21, 0.01], 'L', 'Bộ điều tốc ly tâm', S.govOff ? 'ĐANG TẮT!' : S.machIdx === 2 ? 'Giữ 1500 v/p → 50 Hz' : 'Giữ tốc độ khi tải đổi', 'pwr_source', S.govOff ? 'bad' : 'ok'),
        S.machIdx === 2 ? L([-0.049, Y0 + 0.10, 0.02], 'L', '(2) Khớp nối đàn hồi', 'Nối thẳng, i = 1', 'pwr_trans') : L([-0.04, Y0 + 0.11, 0.02], 'L', '(2) Hộp số', 'Đổi mô-men và tốc độ', 'pwr_trans'),
        L([0.09, Y0 + 0.075, 0.01], 'R', 'Trục truyền lực', S.machIdx === 0 ? 'Các-đăng chữ thập' : S.machIdx === 1 ? 'Trục chân vịt' : 'Quay cùng tốc độ máy', 'pwr_trans'),
        L([0.23, Y0 + 0.13, 0.03], 'R', `(3) ${m.name}`, S.machIdx === 2 ? `${fm.genHz} Hz · 3 đèn tải` : S.machIdx === 1 ? 'Chân vịt 4 cánh đồng' : 'Bánh xe truyền lực', 'pwr_work', 'on'),
      ],
    };
  }
  if (S.station === 'two_diesel' && S.subCyc === 'valves') {
    return {
      bannerTitle: 'BÀI 19 (H19.6–19.7) · XUPAP TREO (TRÁI) vs XUPAP ĐẶT (PHẢI)',
      bannerDetail: 'Trục cam = 1/2 n_khuỷu: Xupap treo qua Đũa đẩy & Cần mở đi XUỐNG; Xupap đặt dùng Con đội đẩy trực tiếp.',
      bannerTone: '',
      items: [
        L([-0.24, Y0 + 0.07, 0.02], 'L', 'Trục cam 1:2 (OHV)', 'Quay nửa trục khuỷu', 'ohv_rocker'),
        L([-0.24, Y0 + 0.16, 0.01], 'L', 'Con đội → Đũa đẩy', 'Truyền lực lên nắp máy', 'ohv_rocker', 'on'),
        L([-0.19, Y0 + 0.24, 0.01], 'L', 'Cần mở & Xupap treo', 'Buồng cháy gọn, ε cao', 'ohv_rocker', 'on'),
        L([0.17, Y0 + 0.07, 0.02], 'R', 'Bánh răng cam 1:2 (Đặt)', 'Ăn khớp trực tiếp', 'sv_direct'),
        L([0.17, Y0 + 0.16, 0.01], 'R', 'Con đội & Xupap đặt', 'Đặt ngay trong thân máy', 'sv_direct', 'on'),
      ],
    };
  }
  if (S.station === 'two_diesel') {
    const s2 = computeTwoStrokeState(S.prog * 720), s4 = computeDiesel4State(S.prog * 720, S.dieselEps || 18);
    return {
      bannerTitle: `BÀI 18 · XĂNG 2 KÌ (${Math.round(s2.deg)}°/360°) vs DIESEL 4 KÌ (${Math.round(s4.deg)}°/720°)`,
      bannerDetail: `2 kì: ${s2.ngan} | Diesel, kì ${s4.stroke}: ${s4.ngan}`,
      bannerTone: s2.spark || s4.inject ? 'on' : '',
      items: [
        L([-0.195, Y0 + 0.24, 0], 'L', 'Bugi (2 kì)', s2.spark ? 'ĐANG ĐÁNH LỬA!' : 'Chờ cuối nén', 'cdi_coil', s2.spark ? 'on' : ''),
        L([-0.25, Y0 + 0.16, 0], 'L', 'Cửa quét & Đường quét', s2.trfOpen ? 'ĐANG MỞ · Quét vòng' : 'Đang đóng', 'port_transfer', s2.trfOpen ? 'ok' : ''),
        L([-0.12, Y0 + 0.172, 0], 'L', 'Cửa thải (Cao hơn)', s2.exhOpen ? 'MỞ SỚM XẢ KHÍ!' : 'Đóng kín', 'port_exhaust', s2.exhOpen ? 'on' : ''),
        L([0.195, Y0 + 0.25, 0], 'R', 'Vòi phun Diesel', s4.inject ? 'ĐANG PHUN DẦU!' : 'Chờ cuối kì nén', 'diesel_inj', s4.inject ? 'on' : ''),
        L([0.175, Y0 + 0.215, 0], 'R', 'Xupap Nạp / Thải', s4.inOpen && s4.exOpen ? 'Cùng hé (trùng điệp)' : s4.inOpen ? 'Nạp MỞ' : s4.exOpen ? 'Thải MỞ' : 'Cả 2 ĐÓNG', 'diesel_inj', s4.inOpen ? 'ok' : ''),
        L([0.195, Y0 + 0.135, 0.02], 'R', 'Pít-tông & Khí trong xi lanh', `${s4.pBar} bar · ${s4.tempC}°C`, 'diesel_inj'),
      ],
    };
  }
  if (S.station === 'lube') {
    const lb = computeLubeMetrics(S);
    return {
      bannerTitle: `HÌNH 20.2 · BÔI TRƠN CƯỠNG BỨC (${lb.mainGalleryBar} bar · dầu ${S.oilTemp}°C)`,
      bannerDetail: lb.modeText,
      bannerTone: lb.bypassFilterOpen || lb.reliefPumpOpen ? 'bad' : lb.coolerShare > 0.5 ? 'on' : '',
      items: [
        L([-0.31, Y0 + 0.12, 0.02], 'L', '(8) Két làm mát dầu', `Dầu ra còn ${lb.outTempC}°C`, 'oil_cooler'),
        L([-0.24, Y0 + 0.22, 0.02], 'L', '(7) Van khống chế', lb.coolerShare > 0.5 ? 'ĐÓNG → Ép qua két' : 'Mở đi thẳng', 'oil_cooler', lb.coolerShare > 0.5 ? 'on' : ''),
        L([-0.17, Y0 + 0.11, 0.02], 'L', '(5–6) Lọc tinh & Van (5)', lb.bypassFilterOpen ? 'TẮC → MỞ NỐI TẮT!' : 'Lõi giấy xếp nếp sạch', 'oil_filter', lb.bypassFilterOpen ? 'bad' : 'ok'),
        L([-0.06, Y0 + 0.085, 0.02], 'R', '(3–4) Bơm & Van an toàn', lb.reliefPumpOpen ? 'QUÁ ÁP · MỞ XẢ!' : `${lb.pumpBar} bar`, 'oil_pump', lb.reliefPumpOpen ? 'bad' : ''),
        L([-0.06, Y0 + 0.25, 0.02], 'R', '(9–10) Đồng hồ & Đường dầu', `${lb.mainGalleryBar} bar`, 'oil_main', 'on'),
        L([0.15, Y0 + 0.09, 0.03], 'R', '(1,2,11) Các-te & Khuỷu', 'Dầu, trục khuỷu, trục cam', 'oil_sump'),
      ],
    };
  }
  if (S.station === 'cool') {
    const cl = computeCoolingMetrics(S);
    if (S.coolMode === 'air') {
      return {
        bannerTitle: 'HÌNH 20.4 · LÀM MÁT KHÔNG KHÍ (QUẠT GIÓ & TẤM HƯỚNG GIÓ)',
        bannerDetail: 'Quạt (1) thổi qua vỏ bọc (4), tấm hướng gió (3) chia đều gió qua cánh tản nhiệt (2) ra cửa (5).',
        bannerTone: '',
        items: [
          L([-0.21, Y0 + 0.115, 0.02], 'L', '(1) Quạt gió', 'Tạo luồng khí mạnh', 'air_baffle', 'ok'),
          L([-0.06, Y0 + 0.105, 0.03], 'L', '(2) Cánh tản nhiệt', 'Tăng diện tích tỏa nhiệt', 'air_baffle'),
          L([0.04, Y0 + 0.165, 0.02], 'R', '(3–4) Tấm hướng gió & Vỏ', 'Chia gió đều 3 xi lanh', 'air_baffle', 'on'),
          L([0.24, Y0 + 0.10, 0.02], 'R', '(5) Cửa thoát gió nóng', 'Xả khí nóng ra ngoài', 'air_baffle'),
        ],
      };
    }
    return {
      bannerTitle: `HÌNH 20.3 · LÀM MÁT NƯỚC (${cl.effectiveTemp}°C · Két ${Math.round(cl.radShare * 100)}%)`,
      bannerDetail: cl.stateLabel,
      bannerTone: cl.boiling || S.stuckThermostat ? 'bad' : cl.radShare > 0.5 ? 'on' : '',
      items: [
        L([-0.26, Y0 + 0.14, 0.04], 'L', '(5–6) Két & Giàn tản nhiệt', cl.radShare > 0.1 ? 'Nước nóng vào, nguội ra' : 'Đóng (<80°C)', 'radiator_fan', cl.radShare > 0.5 ? 'ok' : ''),
        L([-0.19, Y0 + 0.135, 0.02], 'L', '(7) Quạt gió hút qua két', `${cl.fanRpm} v/p`, 'radiator_fan'),
        L([-0.04, Y0 + 0.130, 0.02], 'L', '(10–11) Bơm ly tâm & Ống (11)', 'Bơm nước mát vào máy', 'radiator_fan'),
        L([-0.04, Y0 + 0.214, 0.02], 'R', '(4) Van hằng nhiệt KÉP', S.stuckThermostat ? 'KẸT ĐÓNG KÉT!' : `Mở két ${Math.round(cl.radShare * 100)}%`, 'thermostat', S.stuckThermostat ? 'bad' : 'on'),
        L([-0.046, Y0 + 0.170, 0.01], 'R', '(8) Ống tắt về bơm', `Lưu lượng ${Math.round(cl.bypassShare * 100)}%`, 'thermostat'),
        L([0.19, Y0 + 0.125, 0.04], 'R', '(1–3) Áo nước Thân & Nắp', `${cl.effectiveTemp}°C ${cl.boiling ? '· SÔI!' : ''}`, 'thermostat', cl.boiling ? 'bad' : ''),
      ],
    };
  }
  if (S.station === 'fuel') {
    const fm = computeFuelAndIgnMetrics(S);
    if (S.fuelType === 'carb') {
      return {
        bannerTitle: `HÌNH 20.5 · BỘ CHẾ HÒA KHÍ VENTURI (Bướm ga ${S.loadPct}%)`,
        bannerDetail: 'Khí nạp qua cổ thắt Venturi (6) giảm áp, hút xăng từ buồng phao (4) qua gíc-lơ (5) tán sương.',
        bannerTone: 'on',
        items: [
          L([-0.20, Y0 + 0.08, 0], 'L', '(1–3) Bình, Lọc & Bơm', 'Cấp xăng ổn định', 'carb_venturi'),
          L([-0.025, Y0 + 0.10, 0.03], 'L', '(4–5) Buồng phao & Gíc-lơ', 'Giữ mức xăng không đổi', 'carb_venturi', 'on'),
          L([0.115, Y0 + 0.132, 0.03], 'R', '(6) Họng Venturi', 'Hút sương xăng vào khí', 'carb_venturi', 'on'),
          L([0.115, Y0 + 0.068, 0.03], 'R', '(7) Bướm ga & Xi lanh', `Độ mở ${S.loadPct}%`, 'carb_venturi'),
        ],
      };
    }
    const isD = S.fuelType === 'diesel';
    return {
      bannerTitle: isD ? `H20.7 & H21.4 · DIESEL COMMON RAIL (${fm.railBar} bar)` : `H20.6 · PHUN XĂNG EFI (${fm.pulseMs} ms)`,
      bannerDetail: fm.cloggedInjector ? 'CẢNH BÁO: Hoán đổi Lọc thô ⇄ Lọc tinh làm kẹt Vòi phun!' : isD ? 'Lọc thô → Bơm chuyển (2) → Lọc tinh (3) → Bơm cao áp (4) → Common Rail (5) → 4 Vòi phun (7).' : 'Thùng → Lọc → Bơm → Ổn áp 3,5 bar → Vòi phun phun xăng trước xupap nạp theo lệnh ECU.',
      bannerTone: fm.cloggedInjector ? 'bad' : 'ok',
      items: [
        isD ? L([-0.175, Y0 + 0.09, 0], 'L', '(1) Thùng & Lọc thô', fm.cloggedInjector ? 'ĐANG LẮP NHẦM!' : 'Chứa & lọc cặn lớn', 'common_rail', fm.cloggedInjector ? 'bad' : '') : L([-0.26, Y0 + 0.09, 0], 'L', 'Thùng xăng & Bầu lọc', 'Chứa và lọc xăng', 'efi_ecu'),
        isD ? L([-0.035, Y0 + 0.07, 0.02], 'L', '(2–3) Bơm & Lọc tinh', fm.cloggedInjector ? 'SAI THỨ TỰ LỌC!' : 'Chặn cặn mịn µm', 'common_rail', fm.cloggedInjector ? 'bad' : 'ok') : L([-0.10, Y0 + 0.07, 0.02], 'L', 'Bơm xăng điện', 'Đẩy xăng tới bộ ổn áp', 'efi_ecu', 'ok'),
        L([-0.08, Y0 + 0.19, -0.02], 'L', isD ? '(8–9) ECU & Cảm biến' : 'ECU & Cảm biến', fm.cloggedInjector ? 'BÁO LỖI PHUN!' : `Mở vòi ${fm.pulseMs} ms`, 'efi_ecu', fm.cloggedInjector ? 'bad' : 'ok'),
        ...(isD
          ? [L([0.045, Y0 + 0.08, 0.02], 'R', '(4) Bơm cao áp Diesel', `Nén ${fm.railBar} bar`, 'common_rail'), L([0.20, Y0 + 0.205, 0.02], 'R', '(5–6) Ống Rail & Hồi (10)', `${fm.railBar} bar ổn định`, 'common_rail', 'on'), L([0.22, Y0 + 0.135, 0.02], 'R', '(7) 4 Vòi phun điện tử', fm.cloggedInjector ? 'BỊ KẸT XƯỚC!' : 'Phun 1-3-4-2', 'common_rail', fm.cloggedInjector ? 'bad' : 'on')]
          : [L([0.11, Y0 + 0.12, 0.02], 'R', 'Bộ ổn áp 3,5 bar', 'Hồi xăng dư về thùng', 'efi_ecu'), L([0.16, Y0 + 0.165, 0.02], 'R', 'Vòi phun EFI & Xi lanh', 'Phun trước xupap nạp', 'efi_ecu', 'on')]),
      ],
    };
  }
  const st6 = computeStartIgnExhState(S);
  if (st6.mode === 'starter') {
    return {
      bannerTitle: `6A · KNTT H20.8 — KHỞI ĐỘNG ĐIỆN 14 CT (${st6.engaged ? 'ĐANG ĐỀ ĂN KHỚP' : 'ĐÃ TÁCH KHỚP'} · ${st6.battV}V)`,
      bannerDetail: st6.engaged
        ? 'Khóa (8) đóng → Lõi rơ-le (10) hút TRÁI đóng K–K & Cần chốt giữa (11) đẩy Khớp 1 chiều (12) sang PHẢI quay Bánh đà (14)!'
        : 'Khóa (8) ngắt → Lò xo (9) đẩy lõi rơ-le về phải mở K–K & rút tách Khớp 1 chiều (12) khỏi vành răng Bánh đà (14).',
      bannerTone: st6.weakBatt ? 'bad' : st6.engaged ? 'on' : '',
      items: [
        L([-0.245, Y0 + 0.088, 0.078], 'L', '(7–8) Ắc quy & Khóa đề', st6.engaged ? `Đóng · ${st6.battV}V ${st6.startAmp}A` : `Chờ · ${st6.battV}V`, 'starter_bendix', st6.weakBatt ? 'bad' : st6.engaged ? 'on' : ''),
        L([-0.086, Y0 + 0.238, -0.018], 'L', '(9–10) Rơ-le & Đĩa K–K', st6.engaged ? 'Hút trái · Đóng K–K!' : 'Lò xo 9 đẩy mở K–K', 'starter_bendix', st6.engaged ? 'on' : ''),
        L([-0.030, Y0 + 0.176, -0.018], 'L', '(2,4,6) Động cơ đề DC', st6.engaged ? 'Cổ góp 6 cấp điện quay' : 'Ngắt dòng công suất', 'starter_bendix'),
        L([0.106, Y0 + 0.206, -0.018], 'R', '(11) Cần gạt chốt giữa', st6.engaged ? 'Đẩy khớp (12) sang phải' : 'Kéo khớp (12) về trái', 'starter_bendix', st6.engaged ? 'ok' : ''),
        L([st6.engaged ? 0.165 : 0.112, Y0 + 0.176, -0.018], 'R', '(12) Khớp 1 chiều Bendix', st6.engaged ? 'Ăn khớp vành bánh đà!' : 'Đã tách khỏi bánh đà', 'starter_bendix', st6.engaged ? 'ok' : ''),
        L([0.168, Y0 + 0.094, -0.018], 'R', '(1,3,14) Bánh đà & Khuỷu', st6.crankRpm > 0 ? `Quay ${st6.crankRpm} v/p` : 'Chờ khởi động', 'starter_bendix'),
      ],
    };
  }
  if (st6.mode === 'ignition') {
    if (st6.ignType === 'dist_4') {
      return {
        bannerTitle: `6B · KNTT H20.10 — ĐÁNH LỬA ẮC QUY & BỘ CHIA ĐIỆN 4 BUGI (${st6.sparkKv} kV · NỔ XL${st6.firingCyl})`,
        bannerDetail: 'Cam (7) mở cắt dòng sơ cấp W1 → Cảm ứng W2 cao áp đưa qua Bộ chia điện (9) tới 4 Bugi theo thứ tự nổ 1–3–4–2.',
        bannerTone: st6.bypassRes ? 'on' : 'ok',
        items: [
          L([-0.275, Y0 + 0.08, 0.048], 'L', '(1–2) Ắc quy & Khóa điện', 'Cấp nguồn sơ cấp 12V', 'dist_ign_2010'),
          L([-0.165, Y0 + 0.065, 0.068], 'L', '(3–4) Điện trở & Khóa đề', st6.bypassRes ? 'Đóng (4) nối tắt R!' : 'Qua R bảo vệ cuộn W1', 'dist_ign_2010', st6.bypassRes ? 'on' : ''),
          L([-0.155, Y0 + 0.12, -0.035], 'L', '(5) Biến áp đánh lửa', `W1 → W2 (${st6.sparkKv} kV)`, 'dist_ign_2010', 'on'),
          L([-0.065, Y0 + 0.055, 0.055], 'R', '(6–7) Tụ & Cam tiếp điểm', st6.dwellClosed ? 'Đóng nạp từ thông' : 'Mở cắt dòng sơ cấp!', 'dist_ign_2010'),
          L([0.028, Y0 + 0.10, -0.015], 'R', '(9) Bộ chia điện 4 cực', 'Chia thứ tự 1–3–4–2', 'dist_ign_2010', 'ok'),
          L([0.22, Y0 + 0.145, 0.010], 'R', '(11) Dàn 4 Bugi (XL1–4)', `Đang nổ Bugi XL${st6.firingCyl}!`, 'dist_ign_2010', 'on'),
        ],
      };
    }
    return {
      bannerTitle: `6B · SÁCH CŨ H29.2 & CD H22.2 — ĐÁNH LỬA ĐIỆN TỬ CDI (${st6.kill ? 'TẮT MÁY' : `${st6.sparkKv} kV · ${st6.freqHz} Hz`})`,
      bannerDetail: st6.kill ? 'Khóa điện (4) đóng nối mát cuộn nguồn WN → Tụ CT ngừng nạp → Ngắt tia lửa tắt động cơ!' : 'Cuộn WN qua Đ1 nạp đầy tụ CT; đúng cuối kì nén cuộn WĐK kích mở SCR (ĐĐK) phóng CT qua W1 → W2 phóng lửa Bugi!',
      bannerTone: st6.kill ? 'bad' : 'on',
      items: [
        L([-0.23, Y0 + 0.145, 0], 'L', '(1) Ma-nhê-tô WN & WĐK', `Quay ${st6.ignRpm} v/p phát điện`, 'cdi_coil', 'ok'),
        L([-0.11, Y0 + 0.04, 0.075], 'L', '(4) Khóa điện nối mát', st6.kill ? 'ĐÓNG → TẮT TIA LỬA!' : 'Mở cho động cơ nổ', 'cdi_coil', st6.kill ? 'bad' : ''),
        L([-0.01, Y0 + 0.095, 0], 'L', 'Hộp CDI (Đ1,Đ2 · CT · SCR)', st6.kill ? 'Ngừng nạp tụ CT' : 'WĐK kích SCR phóng CT', 'cdi_coil', st6.kill ? 'bad' : 'on'),
        L([0.145, Y0 + 0.115, -0.015], 'R', '(2) Biến áp đánh lửa W1/W2', st6.kill ? '0 kV' : `Cảm ứng ${st6.sparkKv} kV`, 'cdi_coil'),
        L([0.255, Y0 + 0.15, 0.015], 'R', '(3) Bugi phóng tia lửa', st6.kill ? 'Mất tia lửa điện' : `Tần số ${st6.freqHz} Hz`, 'cdi_coil', st6.kill ? 'bad' : 'on'),
      ],
    };
  }
  return {
    bannerTitle: `6C · KNTT H20.11 — XỬ LÍ KHÍ THẢI EGR (${st6.egrPct}%) + XÚC TÁC DOC & LỌC MUỘI DPF`,
    bannerDetail: st6.dpfClogged
      ? 'CẢNH BÁO NGHẸT MUỘI DPF ≥80%: Áp cản đường xả tăng vọt — Bấm [Tái sinh đốt muội DPF] đốt sạch muội ở 615°C!'
      : `EGR trích khí xả qua két mát về đường nạp giảm −${st6.noxCutPct}% NOx; DOC đốt −${st6.coHcCutPct}% CO/HC; DPF giữ ${st6.pmCutPct}% bụi PM.`,
    bannerTone: st6.dpfClogged ? 'bad' : st6.regenOn ? 'on' : 'ok',
    items: [
      L([-0.245, Y0 + 0.16, 0.010], 'L', 'Két làm mát khí EGR', 'Hạ nhiệt khí tuần hoàn', 'egr_doc_dpf_2011', 'ok'),
      L([-0.045, Y0 + 0.06, 0.025], 'L', 'Van luân hồi khí EGR', `Mở ${st6.egrPct}% → −${st6.noxCutPct}% NOx`, 'egr_doc_dpf_2011', st6.egrPct > 0 ? 'on' : ''),
      L([-0.01, Y0 + 0.21, -0.01], 'L', 'Động cơ Diesel 4 XL', `Xả ${st6.exhTempC}°C · ${st6.backPressKpa} kPa`, 'egr_doc_dpf_2011'),
      L([0.148, Y0 + 0.125, 0.015], 'R', 'Bộ xúc tác oxi hóa DOC', `Đốt −${st6.coHcCutPct}% khí CO & HC`, 'egr_doc_dpf_2011', 'ok'),
      L([0.245, Y0 + 0.072, 0.015], 'R', 'Bộ lọc hạt muội gốm DPF', st6.regenOn ? 'Đang đốt muội 615°C!' : st6.dpfClogged ? `NGHẸT MUỘI ${st6.sootPct}%!` : `Muội ${st6.sootPct}% · −${st6.pmCutPct}% PM`, 'egr_doc_dpf_2011', st6.dpfClogged ? 'bad' : st6.regenOn ? 'on' : 'ok'),
    ],
  };
}
