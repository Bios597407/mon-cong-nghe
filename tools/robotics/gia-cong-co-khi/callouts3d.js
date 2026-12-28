// Dữ liệu Nhãn gióng 3D Chặng 2 (6 trạm + Đối sánh Tiện–Phay + 8 bước Mặt bích Bảng 9.1).
import {STATIONS, FLANGE_STEPS, WELD_JOINTS, DEFECT_CASES, computeCutting, daoTien} from './process_db.js';
import {viTriDao} from './machines3d.js';

const vn = (v, n = 2) => v.toFixed(n).replace('.', ',');
const DAU_QUE = [[0.0425, 0.117], [0, 0.120], [0.030, 0.117], [-0.0115, 0.118], [0, 0.185]]; // chỗ gắn nhãn que hàn theo từng kiểu mối
const L = (pos, side, title, sub, part, tone = '') => ({pos, side, title, sub, part, tone});

export function getShopCallouts(S) {
  const dao = viTriDao({prog: 0.25, ...S}), cut = computeCutting(S), fl = FLANGE_STEPS[S.fStep] || FLANGE_STEPS[0];
  if (S.compareMode) {
    return {
      station: S.station, hideStOn: true,
      bannerTitle: `ĐỐI SÁNH CHUYỂN ĐỘNG CẮT: TIỆN (PHÔI QUAY) vs PHAY (DAO QUAY) · ${S.rpm} vg/ph`,
      bannerDetail: `Tiện (trái): Vc=${Math.round(cut.Vc || 201)} m/ph (Sd=${vn(S.sd)}, Sng=${vn(S.sng)}) | Phay (phải): dao nhiều răng quay tròn, bàn phôi tiến`,
      bannerTone: cut.overload ? 'bad' : 'on',
      items: [
        L([-0.425, 0.148, -0.01], 'L', 'Ụ tốc độ cắt dọc (Tiện)', `${S.rpm} vg/ph · hộp bánh răng`, 'hop_toc_do'),
        L([-0.355, 0.158, -0.01], 'L', 'Mâm cặp & Phôi quay', 'Chuyển động chính Vc', 'mam_cap', 'on'),
        L([dao[0] - 0.25, dao[1], dao[2]], 'L', 'Bàn gá dao tiến Sd/Sng', `Sâu cắt t = ${vn(S.depth, 1)} mm`, 'ban_ga_dao'),
        L([0.21, 0.295, 0.01], 'R', 'Đầu phay cắt dọc', 'Cặp bánh răng trục chính', 'dao_phay'),
        L([0.21, 0.185, 0.02], 'R', 'Dao phay 8 răng quay', 'Chuyển động cắt chính V', 'dao_phay', 'on'),
        L([0.21, 0.090, 0.02], 'R', 'Bàn máy phôi tiến S', 'Tịnh tiến 3 phương', 'ban_may_phay'),
      ],
    };
  }
  if (S.station === 'turning') {
    return {
      station: S.station,
      bannerTitle: `TRẠM 1 · TIỆN VẠN NĂNG (${S.rpm} vg/ph · ${cut.summary})`,
      bannerDetail: `Góc dao chuẩn: trước γ = 15°, sau α = 8°, sắc β = 67° · Cắt chéo Sch = ${vn(cut.Sch)} mm/vg`,
      bannerTone: cut.overload ? 'bad' : '',
      items: [
        L([-0.175, 0.148, -0.01], 'L', '(1) Hộp tốc độ cắt dọc', `Trục quay n = ${S.rpm} vg/ph`, 'hop_toc_do'),
        L([-0.105, 0.165, -0.01], 'L', '(2) Mâm cặp 3 chấu', 'Kẹp phôi quay tạo Vc', 'mam_cap', 'on'),
        L(dao, 'R', '(3) Dao tiện & Bàn xe dao', cut.overload ? 'QUÁ TẢI MẺ DAO!' : `Sd=${vn(S.sd)} · Sng=${vn(S.sng)}`, 'ban_ga_dao', cut.overload ? 'bad' : 'on'),
        L([0.13, 0.155, -0.01], 'R', '(4) Ụ động mũi tâm', 'Đỡ tâm chống võng phôi', 'u_dong'),
      ],
    };
  }
  if (S.station === 'milling') {
    return {
      station: S.station,
      bannerTitle: `TRẠM 2 · PHAY (${S.rpm} vg/ph · Bàn tiến S = ${vn(cut.feedMmin)} m/ph)`,
      bannerDetail: cut.overload ? 'QUÁ TẢI: cắt quá sâu và bàn tiến quá nhanh, dễ mẻ răng dao. Giảm t hoặc S!' : STATIONS.milling.mainMotion + ' · ' + STATIONS.milling.feedMotion,
      bannerTone: cut.overload ? 'bad' : '',
      items: [
        L([0, 0.295, -0.02], 'L', 'Đầu phay cắt dọc', 'Bộ truyền động trục chính', 'dao_phay'),
        L([0, 0.185, 0.02], 'L', 'Dao phay 8 lưỡi cắt', cut.overload ? 'QUÁ TẢI, DỄ MẺ RĂNG DAO!' : `Quay tròn ${S.rpm} vg/ph (V)`, 'dao_phay', cut.overload ? 'bad' : 'on'),
        L([0.15, 0.088, 0.02], 'R', 'Bàn máy & Ê-tô tịnh tiến', `Chiều sâu t = ${vn(S.depth, 1)} mm`, 'ban_may_phay', 'ok'),
      ],
    };
  }
  if (S.station === 'drilling') {
    return {
      station: S.station,
      bannerTitle: `TRẠM 3 · KHOAN ĐỨNG (S = ${vn(cut.Sd)} mm/vg · n = ${S.rpm} vg/ph)`,
      bannerDetail: cut.overload ? 'CHẠY DAO QUÁ LỚN: mũi khoan Ø16 dễ gãy. Giảm S!' : STATIONS.drilling.mainMotion + ' · ' + STATIONS.drilling.feedMotion,
      bannerTone: cut.overload ? 'bad' : '',
      items: [
        L([0, 0.332, -0.04], 'L', 'Hộp puly & Bánh răng', 'Truyền đai & thanh răng', 'tay_quay'),
        L([0, 0.195, 0.01], 'L', 'Mũi khoan ruột gà 2 me', 'Vừa quay (Vc) vừa tiến (S)', 'mui_khoan', cut.overload ? 'bad' : 'on'),
        L([0.058, 0.315, -0.02], 'R', 'Tay quay ăn dao S', 'Kéo xuống điều chỉnh độ sâu', 'tay_quay'),
        L([0, 0.130, 0.01], 'R', 'Phôi cố định trên ê-tô', 'Không tự quay khi khoan', 'phoi_khoan'),
      ],
    };
  }
  if (S.station === 'casting') {
    const fm = S.forgeMode;
    return {
      station: S.station,
      bannerTitle: fm ? `H7.5–7.6 CÁNH DIỀU · ${fm === 'die' ? 'RÈN KHUÔN KÍN' : 'RÈN TỰ DO'}` : 'TRẠM 4 · ĐÚC KHUÔN CÁT CẮT BỔ (HÌNH 8.2)',
      bannerDetail: fm ? 'Ngoại lực P từ xi-lanh búa ép phôi biến dạng dẻo thành hình' : 'Kim loại lỏng đi qua Cốc rót → Ống rót → Rãnh dẫn → Điền lòng khuôn & Đậu hơi',
      bannerTone: 'on',
      items: fm ? [
        L([0, 0.328, 0], 'L', 'Xi-lanh búa cắt dọc', 'Tạo xung lực ép P', 'bua_ren', 'on'),
        L([0, 0.130, 0], 'L', fm === 'die' ? 'Lòng khuôn rèn ép' : 'Phôi thép nung dẻo', 'Biến dạng không phoi', 'bua_ren', 'ok'),
        L([0.08, 0.060, 0], 'R', 'Đe rèn chịu lực', 'Chống chấn động mặt bàn', 'bua_ren'),
      ] : [
        L([-0.10, 0.220, 0.015], 'L', 'Gáo rót & Phễu cốc rót', 'Nạp kim loại lỏng vào khuôn', 'vat_duc', 'on'),
        L([-0.08, 0.100, 0.015], 'L', 'Hòm khuôn cát viền đỏ', 'Hòm trên (cope) & dưới (drag)', 'vat_duc'),
        L([0.068, 0.130, 0.015], 'R', 'Đậu hơi bù ngót', 'Thoát khí & điền kim loại dư', 'vat_duc', 'ok'),
      ],
    };
  }
  if (S.station === 'welding') {
    const jName = (WELD_JOINTS[S.weldIdx] || WELD_JOINTS[0]).name;
    return {
      station: S.station,
      bannerTitle: `TRẠM 5 · HÀN HỒ QUANG (${jName} · I = ${S.amp} A)`,
      bannerDetail: cut.overload ? `CẢNH BÁO QUÁ DÒNG ${S.amp}A → Tấm mỏng cong vênh ${vn(cut.warpDeg, 1)}°!` : 'Hồ quang điện nung chảy mép vật hàn và que hàn tạo mối kết tinh kín',
      bannerTone: cut.overload ? 'bad' : 'on',
      items: [
        L([...(DAU_QUE[S.weldIdx] || DAU_QUE[0]), -0.057 + 0.114 * (S.prog ?? 0.5)], 'L', 'Que hàn & Tia hồ quang', `Dòng điện I = ${S.amp} A`, 'mo_han', cut.overload ? 'bad' : 'on'),
        L([0.04, 0.085, 0], 'R', jName, cut.overload ? `Vênh nhiệt ${vn(cut.warpDeg, 1)}°!` : 'Mối hàn kết tinh bền', 'vat_han', cut.overload ? 'bad' : 'ok'),
        L([-0.10, 0.066, 0], 'L', 'Bàn hàn nối mát', 'Đỡ phẳng hai tấm thép', 'be_may'),
      ],
    };
  }
  const df = DEFECT_CASES[S.defectId] || DEFECT_CASES.none, inD = fl.step >= 7;
  return {
    station: S.station,
    bannerTitle: `${fl.name} · ${fl.machine} (${fl.tool})`,
    bannerDetail: S.defectId !== 'none' ? df.msg : fl.note,
    bannerTone: S.defectId !== 'none' ? 'bad' : 'on',
    extraChips: `<button class="vl-chip on" data-a="fl_prev">‹ B${Math.max(0, S.fStep - 1)}</button><button class="vl-chip on" data-a="fl_next">B${Math.min(8, S.fStep + 1)} ›</button>`,
    items: fl.step === 0 ? [
      L([0, 0.165, 0], 'L', 'Phôi cán C45 Ø105×45', 'Chừa lượng dư tiện mặt/trụ', 'mat_bich', 'on'),
      L([0.06, 0.130, 0], 'R', 'Mục tiêu Bản vẽ 9.2', 'Ø100/Ø50 · L=40 · 4×Ø14/Ø9', 'mat_bich'),
    ] : inD ? [
      L([0.043, 0.200, 0], 'L', fl.tool, fl.step === 8 ? 'Khoét lỗ bậc Ø14 sâu 9' : 'Phôi xoay 90° từng lỗ', 'mui_khoan', 'on'),
      L([0, 0.115, 0], 'R', 'Đồ gá & Mặt bích C45', S.defectId === 'wrong_tap_drill' ? 'SAI MŨI KHOAN MỒI!' : 'Lưng Ø100 ngửa lên trên', 'mat_bich', S.defectId !== 'none' ? 'bad' : 'ok'),
    ] : [
      L([-0.19, 0.165, 0], 'L', 'Ụ trục chính cắt dọc', 'Bánh răng quay mâm cặp', 'hop_toc_do'),
      L([-0.04, 0.165, 0], 'L', `Mâm cặp · Gá lần ${fl.step >= 4 ? 2 : 1}`, S.defectId === 'unclamp_early' && fl.step >= 4 ? 'ĐẢO 2,8 mm (vẽ phóng to)' : fl.step >= 4 ? 'Đã rà đồng tâm sau khi đảo đầu' : 'Giữ nguyên gá qua Bước 1–2–3', 'mam_cap', S.defectId === 'unclamp_early' && fl.step >= 4 ? 'bad' : 'ok'),
      L([0.004 + daoTien(fl, S.prog).x * 0.00115, 0.165, daoTien(fl, S.prog).r * 0.00115 + 0.004], 'R', S.defectId === 'wrong_tool_step5' ? 'Dao đầu cong (sai dao)' : fl.tool, S.defectId === 'wrong_tool_step5' ? 'ĐỂ LẠI GỜ THỪA R4!' : fl.fig, 'dao_gia_cong', S.defectId === 'wrong_tool_step5' ? 'bad' : 'on'),
    ],
  };
}
