// Mô hình vật lí 5 trạm chuẩn cơ học vật liệu: đóng băng sau đứt, cao su 750%, nhựa dẻo/rắn, FGM 2000°C, Nitinol H6.5 & Giám định Mù không lộ tên.
import {BY_ID} from './materials_db.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (t) => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); };

/** Vật liệu đứt không thắt cổ: gang, nhựa rắn, composite, ống nano; FGM có mặt gốm nứt trước. */
export const dutGion = (mat) => mat.brittle > 0.6 || !!mat.isNano || !!mat.isFgm;
/** Mốc 3–4 giai đoạn kéo tính theo chính vật liệu trên máy (máy có hai mẫu thì theo mẫu dẻo hơn), không đặt cứng. */
export function tensilePhases(a, b) {
  const m = [a, b].filter((x) => x && !x.isRubber).sort((x, y) => dutGion(x) - dutGion(y) || y.epsBreak - x.epsBreak)[0];
  if (!m) return [[0.13, '1·Giãn 100%'], [0.53, '2·Giãn 400%'], [1, '3·Giãn 750%']];
  const ey = clamp(m.sigmaY / (m.E * 1000), 0.0022, 0.016), at = (t) => +((ey + (m.epsBreak - ey) * t) / 0.24).toFixed(4);
  if (dutGion(m)) return [[+(ey * 0.8 / 0.24).toFixed(4), '1·Đàn hồi'], [at(0.9), '2·Sát giới hạn bền'], [Math.min(1, at(1) + 0.03), '3·Đứt giòn']];
  return [[+(ey * 0.8 / 0.24).toFixed(4), '1·Đàn hồi'], [at(0.25), '2·Chảy dẻo σch'], [at(0.65), '3·Đỉnh bền σb'], [at(0.95), '4·Thắt cổ / Đứt']];
}

/** Độ giãn thật của mẫu khi máy ở mức e: hành trình máy vẽ gọn trong 24%, còn inox giãn ~40%, đồng ~32%, nhựa PA ~85%, cao su 750%. */
export const gianThat = (m, e) => (m.isRubber ? (e / 0.24) * 7.5 : (e * m.realElongPct) / (100 * m.epsBreak));

export function tensileState(mat, epsCmd, tempC = 25) {
  const e = clamp(epsCmd, 0, 0.24);
  if (mat.isRubber) {
    // Cao su đàn hồi giãn tới 750% (tương đương hết hành trình máy 0.24 -> hiển thị giãn thực 0..750% đúng SGK tr.27!)
    const sigma = mat.sigmaU * Math.pow(e / 0.24, 0.78) * (tempC > 130 ? 0.5 : 1);
    return {eps: e, effEps: e * 1.35, dispPct: (e / 0.24) * 750, sigma, neck: clamp(e * 0.55, 0, 0.18), broken: false,
      phase: e < 0.005 ? 'Chưa tải' : 'Đàn hồi siêu lớn ~700–800% (thả tải co về 0)'};
  }
  const heatSoft = mat.isFgm ? 1 : (tempC > 160 && mat.thermoplastic ? 0.28 : tempC > 250 && (mat.Tmelt || 999) < 800 ? 0.55 : 1 - clamp((tempC - 25) / 1800, 0, 0.22));
  const sy = mat.sigmaY * heatSoft, su = mat.sigmaU * heatSoft;
  const ey = clamp(sy / (mat.E * 1000), 0.0022, 0.016);
  if (e > mat.epsBreak) {
    // ĐÓNG BĂNG biến dạng dư của 2 nửa mẫu ngay tại epsBreak (tuyệt đối không tự giãn tiếp trong không khí sau khi đã đứt!)
    const frozenNeck = dutGion(mat) ? 0.015 : 0.44;
    const frozenPlastic = Math.max(0, mat.epsBreak - ey);
    return {eps: e, effEps: frozenPlastic, dispPct: mat.realElongPct, sigma: 0, neck: frozenNeck, broken: true,
      phase: dutGion(mat) ? 'Đứt gãy giòn phẳng đột ngột (không thắt cổ)' : 'Đã đứt lìa sau khi thắt cổ chai dẻo'};
  }
  if (e <= ey) {
    return {eps: e, effEps: e, dispPct: gianThat(mat, e) * 100, sigma: (e / ey) * sy, neck: 0, broken: false, phase: 'Đàn hồi tuyến tính Hooke (thả tải tự về 0)'};
  }
  if (mat.shapeMemory && tempC < mat.Af && e < 0.085) {
    const t = clamp((e - ey) / Math.max(1e-4, 0.085 - ey), 0, 1);
    return {eps: e, effEps: e, dispPct: gianThat(mat, e) * 100, sigma: sy * (1 + 0.08 * t), neck: 0.03 * t, broken: false, phase: 'Martensite đổi hướng, dây biến dạng (đun >55 °C sẽ về hình gốc)'};
  }
  const t = clamp((e - ey) / Math.max(1e-4, mat.epsBreak - ey), 0, 1);
  if (dutGion(mat)) {
    return {eps: e, effEps: e, dispPct: gianThat(mat, e) * 100, sigma: sy + (su - sy) * Math.pow(t, 0.72), neck: 0.015 * t, broken: false, phase: 'Sát giới hạn bền giòn — sắp gãy đột ngột'};
  }
  const peakT = 0.65;
  const sigma = t <= peakT ? sy + (su - sy) * (1 - Math.pow(1 - t / peakT, 2)) : su - (su * 0.16) * Math.pow((t - peakT) / (1 - peakT), 2);
  const neck = t <= peakT ? 0.06 * (t / peakT) : 0.06 + 0.38 * smooth((t - peakT) / (1 - peakT));
  return {eps: e, effEps: e, dispPct: gianThat(mat, e) * 100, sigma, neck, broken: false, phase: t <= peakT ? 'Chảy dẻo & hóa bền biến dạng' : 'Thắt cổ chai cục bộ — sắp đứt'};
}

export function buildStressCurve(mat, tempC = 25, n = 96) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const e = (0.24 * i) / n; const st = tensileState(mat, e, tempC); pts.push([e, st.broken ? 0 : st.sigma]); }
  return pts;
}

export function forgeState(mat, progress, tempC = 25) {
  const p = clamp(progress, 0, 1);
  if (mat.isRubber) {
    const pulse = Math.sin(p * Math.PI * 6) * (p > 0.01 && p < 0.98 ? 0.30 : 0);
    return {flatRatio: Math.max(0, pulse), cracked: false, shattered: false, verdict: 'Cao su đàn hồi: búa nảy bật lại, đập không vỡ & giữ nguyên chiều cao (SGK tr.28).'};
  }
  if (mat.brittle > 0.6) {
    const cracked = p >= 1 / 12, shattered = p >= 5 / 12; // nứt ở nhát búa thứ nhất, vỡ ở nhát thứ ba, đúng lúc đầu búa chạm phôi
    return {flatRatio: clamp(p * 0.03, 0, 0.025), cracked, shattered,
      verdict: shattered ? 'VỠ VỤN GIÒN! Tính giòn cao — cấm gia công rèn/dập (SGK tr.22, 24, 28).' : cracked ? 'Xuất hiện vết nứt giòn ngay nhát đầu!' : 'Chuẩn bị đập thử trên đe.'};
  }
  const flatRatio = clamp(p * mat.forgeability * 0.46 * (mat.conductive && !mat.polymerMatrix && tempC >= 500 ? 1.25 : 1), 0, 0.52);
  return {flatRatio, cracked: false, shattered: false,
    verdict: flatRatio > 0.22 ? `Mẫu chùn dẹt đều ${(flatRatio * 100).toFixed(0)}%, không nứt — khả năng biến dạng dẻo tốt!` : 'Đang đập thử biến dạng dẻo trên đe.'};
}

/** Mẫu không chảy thành lỏng ở nhiệt độ này: nhựa rắn, cao su, composite/nano, và nhựa dẻo khi chưa tới điểm chảy. */
export const khongChay = (m, tempC) => !!(m.thermoset || m.isRubber || (m.thermoplastic ? tempC < (m.Tmelt || 220) : m.castability < 0.2));

export function castState(mat, progress, tempC = 25) {
  const p = clamp(progress, 0, 1);
  if (mat.thermoplastic) {
    const du = tempC >= (mat.Tmelt || 220), fill = du ? clamp(p * 0.94, 0, 0.94) : 0; // chưa tới nhiệt độ chảy thì nhựa vẫn rắn, không điền khuôn
    return {fill, shrink: 0.04, ok: true, recyclable: true, charred: false,
      defect: !du ? `Mới ${Math.round(tempC)} °C: nhựa còn rắn, phải nung tới ~${mat.Tmelt || 220} °C mới chảy mềm.` : p > 0.45 ? `Nhựa nhiệt dẻo: chảy mềm ở ${Math.round(tempC)} °C điền khuôn 94% — TÁI CHẾ ĐƯỢC (SGK tr.26)!` : 'Gia nhiệt làm chảy mềm hạt nhựa nhiệt dẻo...'};
  }
  if (mat.thermoset || mat.isRubber) {
    const ch = tempC >= mat.Tdecomp, ten = mat.isRubber ? 'Cao su lưu hóa' : 'Nhựa nhiệt rắn'; // chỉ hóa than khi vượt nhiệt độ phân hủy; dưới mức đó vẫn là khối rắn, không chảy
    return {fill: 0.04, shrink: 0.45, ok: false, recyclable: false, charred: ch,
      defect: ch ? `${ten}: quá ~${mat.Tdecomp} °C thì phân hủy hóa than, KHÔNG nóng chảy!` : p > 0.38 ? `${ten} ở ${Math.round(tempC)} °C: KHÔNG nóng chảy lại, không đúc tái sinh được!` : 'Thử nung lại phế phẩm...'};
  }
  if (mat.castability < 0.2) return {fill: clamp(p * 0.16, 0, 0.16), shrink: 0.4, ok: false, charred: false, defect: 'Vật liệu cốt sợi/nano không đúc rót lỏng thông thường!'};
  const fill = clamp(p * (0.45 + 0.55 * mat.castability), 0, mat.castability), shrink = (1 - mat.castability) * 0.35;
  return {fill, shrink, ok: mat.castability >= 0.75, charred: false,
    defect: p < 0.62 ? 'Đang rót thẳng đứng kim loại lỏng vào cốc khuôn cát...' : mat.castability >= 0.75 ? `Điền đầy ${(fill * 100).toFixed(0)}% hốc mỏng sắc nét — tính đúc rất tốt!` : `Chỉ điền ${(fill * 100).toFixed(0)}% hốc mỏng, bị lõm co ngót ${(shrink * 100).toFixed(0)}%!`};
}

export function corrosionState(mat, progress, tempC = 25) {
  const hours = clamp(progress, 0, 1) * 720, accel = 1 + clamp((tempC - 25) / 80, 0, 1.2);
  const rust = clamp(clamp(1 - mat.corrosionRes, 0, 1) * Math.pow(hours / 720, 0.68) * accel, 0, 1);
  const massLossPct = +(rust * 14.5).toFixed(1);
  const status = rust < 0.06 ? 'Bề mặt sáng nguyên vẹn — chống oxi hóa & ăn mòn tốt!' : rust < 0.35 ? 'Bắt đầu xỉn màu oxi hóa nhẹ.' : `Bị gỉ nặng trong acid/muối (số minh hoạ của mô hình: hao ~${massLossPct}% tiết diện)!`;
  return {hours: Math.round(hours), rust, massLossPct, status};
}

export function smartBendState(mat, bendCmd, tempC) {
  const b = clamp(bendCmd, 0, 1);
  if (mat.isFgm) {
    return {angleDeg: b * 5, snapped: false, recovered: false, kRec: 1,
      note: tempC > 55 ? 'Rào cản nhiệt FGM 10 mm: chịu lửa 2000 °C (chênh 1000 °C) không cong, KHÔNG bong tách lớp (SGK tr.32)!' : 'Chuyển tiếp liên tục Gốm → Kim loại không mặt phân cách.'};
  }
  if (mat.brittle > 0.6 && b > 0.38) return {angleDeg: 22, snapped: true, recovered: false, kRec: 0, note: 'Gãy đôi giòn khi uốn vượt biến dạng cho phép (SGK tr.24, 28)!'};
  if (mat.thermoplastic) return {angleDeg: b * 66, snapped: false, recovered: false, kRec: 0, note: tempC >= 220 ? 'Từ 220 °C nhựa nhiệt dẻo chảy mềm rũ xuống!' : 'Uốn cong ở nhiệt độ phòng.'};
  if (mat.isRubber) return {angleDeg: b * 72 * 0.15, snapped: false, recovered: true, kRec: 1, note: 'Cao su tự bật đàn hồi về thẳng ngay khi buông tay uốn!'};
  if (mat.shapeMemory) {
    const kRec = smooth((tempC - 42) / (mat.Af + 8 - 42)), angleDeg = b * 65 * (1 - 0.99 * kRec), recovered = b > 0.15 && kRec > 0.85;
    return {angleDeg, snapped: false, recovered, kRec,
      note: recovered ? `ĐUN NƯỚC ${Math.round(tempC)} °C (>55 °C): Dây Nitinol tự duỗi thẳng về 0° (pha Austenite — Hình 6.5)!` : `Trong nước lạnh ${Math.round(tempC)} °C: Dây Nitinol giữ góc uốn ${angleDeg.toFixed(0)}° (Martensite). Hãy đun > 55 °C!`};
  }
  const angleDeg = b * 58 * 0.86;
  return {angleDeg, snapped: false, recovered: false, kRec: 0, note: b > 0.2 && tempC > 55 ? `Ở ${Math.round(tempC)} °C mẫu vẫn cong vĩnh viễn ${angleDeg.toFixed(0)}° — không có hiệu ứng nhớ hình!` : 'Biến dạng dẻo giữ nguyên sau khi uốn (SGK tr.24).'};
}

/** Phòng Giám định Mù: 4 dụng cụ đo manh mối khách quan — KHÔNG BAO GIỜ lộ tên mẫu! */
export function probeMystery(mat, tool) {
  if (tool === 'magnet') return {label: 'Nam châm từ tính', positive: mat.magnetic, text: mat.magnetic ? 'HÚT MẠNH! Có từ tính (hợp kim nền Sắt Ferit/Martensit).' : 'KHÔNG HÚT! Không có từ tính sắt từ.'};
  if (tool === 'led') return {label: 'Mạch thử dẫn điện LED', positive: mat.conductive, text: mat.polymerMatrix ? 'ĐÈN LED SÁNG YẾU! Có dẫn điện nhưng kém kim loại nhiều.' : mat.conductive ? 'ĐÈN LED SÁNG RỰC! Vật liệu dẫn điện tốt.' : 'ĐÈN TẮT! Vật liệu cách điện hoàn toàn.'};
  if (tool === 'scale') {
    const grp = mat.rho < 2.0 ? 'Nhóm siêu nhẹ (0,9÷2,0 g/cm³)' : mat.rho < 3.5 ? 'Kim loại nhẹ (~2,7 g/cm³)' : mat.rho > 8.2 ? 'Hợp kim rất nặng (>8,3 g/cm³)' : 'Nhóm tỉ trọng trung bình–nặng';
    return {label: 'Cân khối lượng riêng ρ', positive: mat.rho < 3, text: `Đo được ρ = ${mat.rho.toFixed(2).replace('.', ',')} g/cm³ → ${grp}.`};
  }
  const snd = mat.soundTone === 'ring' ? 'tiếng KENG thanh vang' : mat.soundTone === 'dull' ? 'tiếng CỘC đục ngắn & dễ vỡ giòn' : 'tiếng BỘP êm';
  const extra = mat.shapeMemory ? ' Uốn lạnh rồi nhúng nước nóng >55 °C tự duỗi thẳng 100%!' : mat.thermoset ? ' Nung nóng không chảy lại, quá ~320 °C thì cháy thành than.' : mat.thermoplastic ? ' Nung ~220 °C chảy mềm tái chế được.' : mat.isRubber ? ' Kéo giãn tới ~750% thả ra tự co về 0.' : mat.isFgm ? ' Một mặt chịu lửa 2000 °C không bong lớp.' : mat.isNano ? ' Độ cứng lớp phủ rất cao, ~1400 HV.' : ` Độ cứng đo được: ${mat.hardness}.`;
  return {label: 'Thử Búa đập, Độ cứng & Nhiệt', positive: mat.brittle < 0.5, text: `Gõ búa nghe ${snd}.${extra}`};
}

export function evaluateChoice(challenge, matId) {
  if (challenge.best === matId) return {ok: true, message: `CHÍNH XÁC! ${challenge.why}`};
  const chosen = BY_ID[matId];
  return {ok: false, message: `CHƯA ĐẠT cho "${challenge.part}": ${chosen && challenge.wrongWhy ? challenge.wrongWhy(chosen) : challenge.why}`};
}
