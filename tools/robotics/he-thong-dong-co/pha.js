// Nút pha dùng chung: mốc nào đang sáng và bấm vào thì máy làm gì, theo đúng trạng thái thật của từng trạm.
import {STATION_PHASES} from './systems_db.js';

/** Số kiểu Việt Nam: dấu phẩy thập phân, giữ nguyên số hiệu hình (H20.2, Hình 19.6–19.7) và số chương mục. */
export const vn = (s) => String(s).replace(/(?<!(?:H|Hình |–)\d{0,2})(?<=\d)\.(?=\d)/giu, ',');
/** Đổi dấu thập phân chỉ trong phần chữ của HTML/SVG, không đụng toạ độ và thuộc tính. */
export const vnHtml = (h) => h.replace(/>([^<]+)</g, (_, t) => `>${vn(t)}<`);

export function phaKey(S) {
  if (S.station === 'two_diesel') return S.subCyc === 'valves' ? 'valves' : 'two_diesel';
  if (S.station === 'fuel') return S.fuelType === 'carb' ? 'fuel_carb' : S.fuelType === 'efi' ? 'fuel_efi' : 'fuel';
  if (S.station === 'cool') return S.coolMode === 'air' ? 'cool_air' : 'cool';
  if (S.station !== 'ign_start') return S.station;
  return S.st6Mode === 'exhaust_egr' ? 'ign_6c' : S.st6Mode === 'ignition' ? (S.ignType === 'dist_4' ? 'ign_6b' : 'ign_cdi') : 'ign_start';
}
/** Một chu kì của nút pha chiếm bao nhiêu phần của thanh tiến trình: 2 kì chạy hai chu trình khi Diesel chạy một; CDI đánh lửa bốn lần. */
const CHU_KI = {two_diesel: 0.5, ign_cdi: 0.25};

export const phaList = (S) => STATION_PHASES[phaKey(S)] || [];
export function phaDang(S) {
  const k = phaKey(S), ds = phaList(S);
  if (k === 'cool') return S.coolTemp < 80 ? 0 : S.coolTemp <= 95 ? 1 : 2;
  if (k === 'ign_start' && S.startSeq === 'manual') return S.cranking ? 2 : 0;
  const c = CHU_KI[k] || 1, p = (S.prog % c) / c; let i = 0;
  ds.forEach((d, j) => { if (p >= d[0] - 1e-6) i = j; });
  return i;
}
/** Bấm nút pha: trạm có chu trình thì dừng đúng mốc; trạm chảy liên tục thì chỉ ra chi tiết của mốc đó. */
export function phaBam(S, i) {
  const k = phaKey(S), d = phaList(S)[i]; if (!d) return;
  if (k === 'cool') { S.coolTemp = [52, 88, 99][i]; S.stuckThermostat = false; return; }
  if (k === 'ign_start') S.startSeq = 'auto';
  S.prog = (d[0] + 0.004) * (CHU_KI[k] || 1);
  if (d[2]) S.inspKey = d[2]; else S.auto = false;
}
