// Dữ liệu Nhãn gióng 3D Chặng 1 (5 trạm, Đấu đôi A/B) — khóa TUYỆT ĐỐI không lộ tên mẫu khi Giám định Mù!
import {BY_ID} from './materials_db.js';
import {tensileState, forgeState, castState, khongChay, corrosionState, smartBendState} from './physics.js';

const L = (pos, side, title, sub, part, tone = '') => ({pos, side, title, sub, part, tone});
const vn = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n).replace('.', ',') : '0');

/** Lời mô tả đúng với cái đang thấy: chưa đập, đã nứt, vỡ; vẫn rắn hay đã chảy; gỉ, xỉn hay còn sáng. */
const renTxt = (m, f, p) => (m.isRubber ? 'Nảy búa lại, không vỡ' : f.shattered ? 'VỠ GIÒN!' : f.cracked ? 'Đã nứt!' : p < 1 / 12 ? 'Chờ nhát búa đầu' : f.flatRatio < 0.03 ? 'Hầu như chưa dẹt' : `Dẹt ${Math.round(f.flatRatio * 100)}%, không nứt`);
const ducTxt = (m, c, t) => (c.charred ? 'Cháy thành than' : khongChay(m, t) ? 'Vẫn rắn, không chảy' : `Điền đầy ${Math.round(c.fill * 100)}%`);
const giTxt = (m, r) => (r < 0.06 ? 'Bề mặt còn sáng' : m.group === 'kim_loai_den' ? `${r > 0.45 ? 'Gỉ mạnh' : 'Đang gỉ'} ${Math.round(r * 100)}%` : `${m.conductive && !m.polymerMatrix ? 'Xỉn màu' : 'Suy giảm'} ${Math.round(r * 100)}%`);

export function getMaterialCallouts(S) {
  const masked = !!(S.mystery && !S.mCase?.solved);
  const mA = BY_ID[masked ? S.mCase.secretId : S.matId] || BY_ID.gang_xam;
  const twin = !!S.twin && !masked;
  const mB = twin ? (BY_ID[S.compareId] || BY_ID.thep_c45) : null;
  const nameA = masked ? `Mẫu Ẩn Danh #${(S.mCase?.idx || 0) + 1}` : mA.short;
  const xA = twin ? -0.15 : 0, z0 = -0.032;

  if (S.station === 'tensile') {
    const tsA = tensileState(mA, S.prog * 0.24, S.tempC), tsB = mB ? tensileState(mB, S.prog * 0.24, S.tempC) : null;
    const toneA = tsA.broken ? 'bad' : tsA.sigma > 50 ? 'on' : 'ok';
    const items = [
      L([xA, 0.398, z0], 'L', 'Hộp vít-me cắt dọc', 'Bánh răng quay hai vít me', 'loadcell'),
      L([xA, 0.210, z0], 'L', 'Loadcell & Ngàm trên', `Kéo δ = ${vn(tsA.dispPct, 1)}%`, 'ngam_kep', 'on'),
      L([xA, 0.130, z0], 'L', twin ? `Mẫu A: ${nameA}` : nameA, tsA.broken ? `ĐỨT ở ${vn(tsA.dispPct, 1)}%` : `σ = ${Math.round(tsA.sigma)} MPa`, masked ? 'rig_a' : 'mat_' + mA.id, toneA),
      twin
        ? L([0.15, 0.130, z0], 'R', `Mẫu B: ${mB.short}`, tsB.broken ? `ĐỨT ở ${vn(tsB.dispPct, 1)}%` : `σ = ${Math.round(tsB.sigma)} MPa`, 'mat_' + mB.id, tsB.broken ? 'bad' : 'ok')
        : L([0.088, 0.195, z0], 'R', 'Vít-me & Ngàm dưới', 'Giữ chặt vai mẫu TCVN', 'ngam_kep'),
      L([twin ? 0.15 : 0, 0.042, z0 + 0.08], 'R', 'Bệ máy', 'Đỡ ngàm dưới, chịu phản lực kéo', 'loadcell'),
    ];
    return {
      station: S.station,
      bannerTitle: masked ? `GIÁM ĐỊNH MÙ #${S.mCase.idx + 1} · MÁY KÉO VẠN NĂNG` : (twin ? `ĐẤU ĐÔI KÉO σ–ε: ${nameA} vs ${mB.short}` : `THỬ KÉO σ–ε: ${nameA} (ρ = ${vn(mA.rho, 2)} g/cm³)`),
      bannerDetail: twin ? `${nameA}: σ=${Math.round(tsA.sigma)} MPa (ε=${vn(tsA.dispPct)}%) | ${mB.short}: σ=${Math.round(tsB.sigma)} MPa (ε=${vn(tsB.dispPct)}%)` : `${nameA}: σ = ${Math.round(tsA.sigma)} MPa · ε = ${vn(tsA.dispPct, 1)}% (${tsA.broken ? 'Đã đứt' : 'Đang chịu kéo'})`,
      bannerTone: tsA.broken ? 'bad' : 'on',
      items,
    };
  }
  if (S.station === 'forge') {
    const fsA = forgeState(mA, S.prog, S.tempC), fsB = mB ? forgeState(mB, S.prog, S.tempC) : null;
    return {
      station: S.station,
      bannerTitle: masked ? `GIÁM ĐỊNH MÙ #${S.mCase.idx + 1} · BÚA RÈN ĐỘ CỨNG` : `BÚA RÈN DẬP: ${nameA}${twin ? ` vs ${mB.short}` : ''}`,
      bannerDetail: twin ? `${nameA}: ${renTxt(mA, fsA, S.prog)} | ${mB.short}: ${renTxt(mB, fsB, S.prog)}` : `Trạng thái: ${fsA.shattered ? 'VỠ VỤN GIÒN (cấm rèn!)' : `Biến dạng dẹt ${Math.round(fsA.flatRatio * 100)}%`}`,
      bannerTone: fsA.shattered || fsB?.shattered ? 'bad' : '',
      items: [
        L([xA, 0.370, z0 - 0.018], 'L', 'Xi-lanh cắt dọc 252°', 'Piston dẫn động đầu búa', 'bua_ren', 'on'),
        L([xA, 0.130, z0], 'L', twin ? `Phôi A: ${nameA}` : nameA, renTxt(mA, fsA, S.prog), 'de_ren', fsA.cracked ? 'bad' : 'ok'),
        twin
          ? L([0.15, 0.130, z0], 'R', `Phôi B: ${mB.short}`, renTxt(mB, fsB, S.prog), 'de_ren', fsB.cracked ? 'bad' : 'ok')
          : L([0.08, 0.062, z0], 'R', 'Đe thép xung lực', 'Chịu va đập & phản âm', 'de_ren'),
      ],
    };
  }
  if (S.station === 'cast') {
    const csA = castState(mA, S.prog, S.tempC), csB = mB ? castState(mB, S.prog, S.tempC) : null, ranA = !csA.charred && khongChay(mA, S.tempC);
    return {
      station: S.station,
      bannerTitle: masked ? `GIÁM ĐỊNH MÙ #${S.mCase.idx + 1} · KHUÔN ĐÚC CẮT BỔ (${Math.round(S.tempC)}°C)` : `${mA.thermoplastic || mA.thermoset || mA.isRubber ? `NUNG LẠI PHẾ PHẨM (${Math.round(S.tempC)}°C)` : mA.castability < 0.2 ? 'ĐÚC THỬ' : `ĐÚC KHUÔN CÁT (rót ~${mA.Tmelt + 80}°C)`}: ${nameA}`,
      bannerDetail: csA.charred ? `CẢNH BÁO: ${masked ? 'Mẫu này' : nameA} KHÔNG chảy lại mà cháy hóa than!` : ranA ? `${Math.round(S.tempC)}°C: vẫn là khối rắn, chưa chảy vào khuôn` : `Điền đầy khuôn ${Math.round(csA.fill * 100)}% · Độ co ngót ~${Math.round(csA.shrink * 100)}%`,
      bannerTone: csA.charred ? 'bad' : 'on',
      items: [
        L([xA - 0.08, 0.228, z0], 'L', 'Gáo rót thẳng đứng', 'Kéo nghiêng để rót khuôn', 'gao_rot', 'on'),
        L([xA, 0.102, z0 + 0.019], 'L', 'Khuôn cắt viền đỏ', ducTxt(mA, csA, S.tempC), 'khuon_cat', csA.charred ? 'bad' : 'ok'),
        L([twin ? 0.15 : 0.056, 0.116, z0], 'R', twin ? `Khuôn B: ${mB.short}` : 'Đậu hơi & Lõm co', twin ? ducTxt(mB, csB, S.tempC) : 'Bù ngót & thoát khí', 'khuon_cat'),
      ],
    };
  }
  if (S.station === 'corrode') {
    const crA = corrosionState(mA, S.prog, S.tempC), crB = mB ? corrosionState(mB, S.prog, S.tempC) : null;
    return {
      station: S.station,
      bannerTitle: masked ? `GIÁM ĐỊNH MÙ #${S.mCase.idx + 1} · BUỒNG MÙ MUỐI (${Math.round(S.prog * 720)}h)` : `ĂN MÒN 720H (${Math.round(S.prog * 720)} giờ): ${nameA}`,
      bannerDetail: `${nameA}: ${masked || mA.group === 'kim_loai_den' ? 'Mức gỉ' : mA.conductive && !mA.polymerMatrix ? 'Mức xỉn màu' : 'Mức suy giảm bề mặt'} ${Math.round(crA.rust * 100)}% trong sương muối NaCl ${Math.round(S.tempC)}°C (số minh hoạ)`,
      bannerTone: crA.rust > 0.45 ? 'bad' : 'ok',
      items: [
        L([xA, 0.246, z0], 'L', 'Vòi phun mù NaCl', 'Tạo sương gia tốc 720h', 'voi_muoi', 'on'),
        L([xA, 0.146, z0], 'L', twin ? `Tấm A: ${nameA}` : nameA, giTxt(mA, crA.rust), 'gia_chu_v', crA.rust > 0.45 ? 'bad' : 'ok'),
        L([twin ? 0.15 : 0.04, 0.082, z0], 'R', twin ? `Tấm B: ${mB.short}` : 'Giá chữ V cách điện', twin ? giTxt(mB, crB.rust) : 'Chống gỉ tiếp xúc điện', 'gia_chu_v'),
      ],
    };
  }
  const smA = smartBendState(mA, S.prog, S.tempC);
  return {
    station: S.station,
    bannerTitle: masked ? `GIÁM ĐỊNH MÙ #${S.mCase.idx + 1} · THỬ NHIỆT (${Math.round(S.tempC)}°C)` : `CƠ–NHIỆT THÔNG MINH (${Math.round(S.tempC)}°C): ${nameA}`,
    bannerDetail: smA.snapped ? 'GÃY MẪU do uốn vượt giới hạn!' : smA.recovered && mA.shapeMemory ? 'NITINOL BẬT THẲNG 0° (chuyển pha > 55°C)!' : `Góc uốn ${Math.round(smA.angleDeg)}° · Nhiệt độ ${Math.round(S.tempC)}°C`,
    bannerTone: smA.recovered && mA.shapeMemory ? 'ok' : smA.snapped ? 'bad' : 'on',
    items: [
      L([xA + 0.012, 0.148, z0], 'L', 'Cốc & Cuộn nhiệt (H6.5)', `T = ${Math.round(S.tempC)}°C`, 'coc_nitinol', S.tempC > 55 ? 'on' : ''),
      L([xA - 0.02, 0.165, z0], 'L', twin ? `Thanh A: ${nameA}` : nameA, mA.isFgm ? 'Vẫn thẳng, không bong lớp' : smA.recovered ? 'Hồi hình gốc 0°' : `Uốn ${Math.round(smA.angleDeg)}°`, 'den_kho', smA.recovered ? 'ok' : ''),
      L([twin ? 0.15 : 0.012, 0.068, z0], 'R', twin ? `Thanh B: ${mB.short}` : 'Đèn khò / Cuộn đốt', twin ? `${mB.isFgm ? 'FGM chịu 2000°C' : 'Giữ uốn vĩnh viễn'}` : 'Kéo lên xuống chỉnh T°C', 'den_kho'),
    ],
  };
}
