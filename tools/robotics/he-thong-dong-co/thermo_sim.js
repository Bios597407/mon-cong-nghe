// Mô hình Vật lý Nhiệt – Thủy lực – Điện tử Động cơ đốt trong (SGK CN11 Chương V–VI, Bài 15–20).
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function computeTwoStrokeState(deg360) {
  const d = ((deg360 % 360) + 360) % 360;
  const rad = (d * Math.PI) / 180;
  // yNorm = 1 tại ĐCT (0°), yNorm = 0 tại ĐCD (180°)
  const r = 1, lam = 0.28;
  const x = r * (1 - Math.cos(rad) + (lam / 2) * Math.sin(rad) ** 2);
  const yNorm = 1 - x / 2;
  const exhOpen = d >= 112 && d <= 248;
  const trfOpen = d >= 128 && d <= 232;
  const inlOpen = d >= 305 || d <= 55;
  let phase = 'Cháy – giãn nở sinh công', pBar = 1.1;
  const ngan = d < 18 ? 'Cháy' : d < 112 ? 'Cháy, giãn nở sinh công' : d < 128 ? 'Thải tự do' : d <= 232 ? 'Quét, thải khí' : d < 248 ? 'Lọt khí ra cửa thải' : d < 352 ? 'Nén, hút vào các-te' : 'Bugi đánh lửa';
  // Áp suất tính theo thể tích (không theo góc) nên liền mạch qua các mốc 0°, 18°, 112°, 128°, 248°.
  const V = (yy) => 1 + (1 - yy) * 6.5, yAt = (g) => { const q = (g * Math.PI) / 180; return 1 - (1 - Math.cos(q) + (lam / 2) * Math.sin(q) ** 2) / 2; };
  const pNen = 1.25 * Math.pow(V(yAt(248)), 1.32), p112 = 38 * Math.pow(V(yAt(112)) / V(yAt(18)), -1.28);
  if (d < 112) {
    phase = d < 18 ? 'Bugi đánh lửa · Cháy đẳng tích' : 'Kì 1: Cháy – giãn nở sinh công & Nén sơ bộ các-te';
    pBar = d < 18 ? pNen + (d / 18) * (38 - pNen) : 38 * Math.pow(V(yNorm) / V(yAt(18)), -1.28);
  } else if (d <= 232) {
    phase = d < 128 ? 'Mở sớm cửa thải · Xả giảm áp khí cháy' : 'Quét vòng: Hòa khí từ các-te lùa khí cháy ra cửa thải';
    pBar = d < 128 ? p112 - ((d - 112) / 16) * (p112 - 1.35) : 1.35 - ((d - 128) / 104) * 0.1;
  } else {
    phase = 'Kì 2: Đóng cửa quét/thải · Nén buồng cháy & Hút hòa khí vào các-te';
    pBar = d < 248 ? 1.25 : 1.25 * Math.pow(V(yAt(248)) / V(yNorm), 1.32);
  }
  return {deg: d, ngan, yNorm, exhOpen, trfOpen, inlOpen, phase, pBar: +pBar.toFixed(2), spark: d >= 352 || d <= 10};
}

/** Độ nâng xupap 0..1 theo góc trục khuỷu 0..720°, giống vấu cam: nhấc lên và hạ xuống êm giữa góc mở và góc đóng. */
export const VX4 = {nap: [708, 915], thai: [522, 720]};
export function nangXupap(deg, [mo, dong]) { const x = ((((deg - mo) % 720) + 720) % 720) / (dong - mo); return x < 1 ? Math.sin(Math.PI * x) ** 2 : 0; }

export function computeDiesel4State(deg720, eps = 18) {
  const d = ((deg720 % 720) + 720) % 720;
  const rad = (d * Math.PI) / 180;
  const yNorm = 0.5 * (1 + Math.cos(rad));
  const inOpen = d < 195 || d > 708;
  const exOpen = d > 522 && d < 720;
  const inject = d >= 348 && d <= 382;
  // Nén, cháy đẳng áp rồi giãn nở đều tính theo thể tích xi lanh, liền mạch tại 360° và 382°.
  const Vd = 1 + (1 - yNorm) * (eps - 1), V382 = 1 + 0.5 * (1 - Math.cos((22 * Math.PI) / 180)) * (eps - 1);
  const pMax = Math.pow(eps, 1.36) + 28, tNen = 315 * Math.pow(eps, 0.36);
  let stroke = 1, phase = 'Kì 1 (0–180°): Nạp không khí sạch', pBar = 0.96, tempK = 315;
  if (d >= 180 && d < 360) {
    stroke = 2; phase = d >= 348 ? 'Cuối kì nén: Vòi phun sương dầu Diesel tự bốc cháy!' : 'Kì 2 (180–360°): Nén khí sạch tỉ số nén cao';
    const ratio = eps / Vd;
    pBar = 1.0 * Math.pow(ratio, 1.36) + (d >= 348 ? ((d - 348) / 12) * 28 : 0);
    tempK = 315 * Math.pow(ratio, 0.36) + (d >= 348 ? ((d - 348) / 12) * (2150 - tNen) : 0);
  } else if (d >= 360 && d < 540) {
    stroke = 3; phase = 'Kì 3 (360–540°): Cháy – giãn nở sinh công (Diesel)';
    pBar = d < 382 ? pMax : pMax * Math.pow(Vd / V382, -1.32);
    tempK = d < 382 ? 2150 : 2150 * Math.pow(Vd / V382, -0.32);
  } else if (d >= 540) {
    stroke = 4; phase = 'Kì 4 (540–720°): Thải khí cháy ra ống xả';
    pBar = 1.18; tempK = 740;
  }
  const ngan = inject ? 'Phun dầu, tự bốc cháy' : ['Nạp không khí', 'Nén không khí', 'Cháy, giãn nở sinh công', 'Thải khí cháy'][stroke - 1];
  return {deg: d, ngan, stroke, yNorm, inOpen, exOpen, inject, phase, pBar: +pBar.toFixed(2), tempC: Math.round(tempK - 273)};
}

export function computeLubeMetrics(S) {
  const rpm = S.rpm || 2400;
  const oilTemp = S.oilTemp ?? 75;
  const filterClog = !!S.filterClog;
  const overPress = !!S.overPress;
  // Van khống chế (7) đóng dần khi T_dầu >= 80°C để ép dầu qua két làm mát (8)
  const coolerShare = oilTemp < 78 ? 0.08 : oilTemp >= 90 ? 1.0 : +((oilTemp - 78) / 12).toFixed(2);
  const rawBar = (rpm / 2400) * 3.6 * (overPress ? 1.85 : 1.0) * (oilTemp > 95 ? 0.86 : 1.0);
  const reliefPumpOpen = rawBar > 5.2;
  const pumpBar = reliefPumpOpen ? 5.2 : rawBar;
  const bypassFilterOpen = filterClog;
  const mainGalleryBar = +(pumpBar - (filterClog ? 0.55 : 0.25) - coolerShare * 0.18).toFixed(2);
  const outTempC = Math.round(oilTemp - coolerShare * Math.max(0, (oilTemp - 68) * 0.48));
  let modeText = 'Bình thường: Dầu lọc sạch qua bầu lọc (6) → van (7) → đường dầu chính (10)';
  if (reliefPumpOpen) modeText = '⚠️ Quá áp (>5,2 bar): Van an toàn bơm (4) mở xả dầu về trước bơm!';
  else if (bypassFilterOpen) modeText = '⚠️ Tắc bầu lọc (6): Van an toàn lọc (5) mở cấp dầu nối tắt cứu trục khuỷu!';
  else if (coolerShare > 0.6) modeText = '🌡️ Dầu nóng ≥ 80°C: Van khống chế (7) đóng, ép dầu qua Két làm mát (8)!';
  return {pumpBar: +pumpBar.toFixed(2), mainGalleryBar, coolerShare, reliefPumpOpen, bypassFilterOpen, outTempC, modeText};
}

export function computeCoolingMetrics(S) {
  const T = S.coolTemp ?? 86;
  const stuck = !!S.stuckThermostat;
  // Theo SGK tr.101-102: <80°C đóng két mở ống tắt (8); 80-95°C mở cả 2; >95°C mở 100% két (5) đóng ống tắt (8)
  let radShare = T < 80 ? 0 : T > 95 ? 1 : +((T - 80) / 15).toFixed(2);
  if (stuck) radShare = 0; // Kẹt đóng van hằng nhiệt -> sôi nước!
  const bypassShare = +(1 - radShare).toFixed(2);
  const fanRpm = T < 82 ? 650 : Math.round(900 + clamp((T - 82) / 25, 0, 1.3) * 1600);
  const boiling = T >= 104 || (stuck && T >= 92);
  const effectiveTemp = stuck && T > 85 ? Math.min(118, T + 18) : T;
  const stateLabel = stuck
    ? '🚨 SỰ CỐ KẸT ĐÓNG VAN (4): Nước không ra được két (5) → Quá nhiệt sôi nước!'
    : T < 80
      ? 'Chế độ 1 (< 80°C): Đóng đường két (5) · Mở 100% ống tắt (8) hâm nóng máy nhanh'
      : T <= 95
        ? `Chế độ 2 (80–95°C): Mở cả 2 đường (${Math.round(radShare * 100)}% qua két · ${Math.round(bypassShare * 100)}% ống tắt)`
        : 'Chế độ 3 (> 95°C): Mở 100% qua két nước (5) · Đóng kín ống tắt (8) · Quạt hút tối đa';
  return {radShare, bypassShare, fanRpm, boiling, effectiveTemp, stateLabel};
}

export function computeFuelAndIgnMetrics(S) {
  const load = S.loadPct ?? 60;
  const rpm = S.rpm || 2400;
  const isDiesel = S.fuelType === 'diesel';
  const swap = !!S.swapFilters;
  const railBar = isDiesel ? Math.round(350 + (load / 100) * 1450) : 3.5;
  const pulseMs = +(isDiesel ? 0.4 + (load / 100) * 1.2 : 2.1 + (load / 100) * 6.4).toFixed(1); // Common Rail phun rất nhanh, dưới 2 ms
  const afr = isDiesel ? +(28 - (load / 100) * 10).toFixed(1) : 14.7;
  const cloggedInjector = isDiesel && swap;
  const freqHz = +((rpm / 60) * (S.engMode === '2t' ? 1 : 0.5)).toFixed(1);
  const sparkKv = S.cranking ? 21.5 : 19.2;
  const govThrottle = S.machIdx === 2 ? clamp(Math.round(28 + load * 0.68), 15, 98) : load;
  const genHz = S.machIdx === 2 ? (S.govOff ? +(54.5 - load * 0.09).toFixed(1) : 50.0) : 50.0;
  // Máy phát 4 cực nối đồng trục: n = 60·f/2 nên 50 Hz ứng với 1500 vòng/phút
  const nMay = S.machIdx === 2 ? Math.round(genHz * 30) : rpm;
  return {nMay, railBar, pulseMs, afr, cloggedInjector, freqHz, sparkKv, govThrottle, genHz};
}

export function computeStartIgnExhState(S) {
  const mode = S.st6Mode === 'ignition' || S.st6Mode === 'exhaust_egr' ? S.st6Mode : 'starter';
  const p = ((S.prog ?? 0.3) % 1 + 1) % 1;
  const autoCrank = S.startSeq === 'auto';
  const engaged = autoCrank ? (p >= 0.16 && p <= 0.62) : !!S.cranking;
  const battNom = clamp(+(S.battNomV ?? 12.6), 9.6, 12.8), weakBatt = battNom < 10.6;
  const battV = engaged ? +(battNom - (weakBatt ? 2.4 : 1.8)).toFixed(1) : +battNom.toFixed(1);
  const startAmp = engaged ? (weakBatt ? 84 : 138) : 0;
  const crankRpm = engaged ? (weakBatt ? 125 : 260) : (autoCrank && p > 0.62 && !weakBatt ? 1150 : 0);

  const ignType = S.ignType === 'dist_4' ? 'dist_4' : 'cdi';
  const ignRpm = clamp(+(S.rpm ?? 2400), 600, 3800), advDeg = clamp(+(S.advDeg ?? 15), 5, 32);
  const kill = !!S.killSwitch, bypassRes = !!S.startBoost;
  // p: một vòng bộ chia điện = hai vòng trục khuỷu = bốn lần đánh lửa. Tiếp điểm mở ở 0,64 của mỗi phần tư vòng thì có tia lửa
  const sec = Math.floor(p * 4) % 4, subP = (p * 4) % 1;
  const firingCyl = [1, 3, 4, 2][sec], dwellClosed = subP < 0.64, sparkFlash = !kill && subP >= 0.64 && subP <= 0.88;
  const sparkKv = kill ? 0 : (ignType === 'dist_4' ? (bypassRes ? 20.6 : 17.8) : 21.5);
  const freqHz = +((ignRpm / 60) * (ignType === 'dist_4' ? 2 : 1)).toFixed(1);

  const egrPct = clamp(+(S.egrPct ?? 18), 0, 45), sootPct = clamp(+(S.sootPct ?? 28), 0, 100);
  const regenOn = !!S.regenOn, dpfClogged = sootPct >= 80 && !regenOn;
  const noxCutPct = Math.round(egrPct * 1.35), coHcCutPct = 94, pmCutPct = regenOn ? 99 : 98;
  const backPressKpa = +(8 + sootPct * 0.36).toFixed(1);
  const exhTempC = regenOn ? 615 : Math.round(310 + (S.loadPct ?? 65) * 1.8 - egrPct * 1.4);
  return {
    mode, autoCrank, engaged, contactClosed: engaged, battNom, weakBatt, battV, startAmp, crankRpm,
    ignType, ignRpm, advDeg, kill, bypassRes, firingCyl, sec, phan: p * 4, dwellClosed, sparkFlash, sparkKv, freqHz,
    egrPct, sootPct, regenOn, dpfClogged, noxCutPct, coHcCutPct, pmCutPct, backPressKpa, exhTempC,
  };
}
