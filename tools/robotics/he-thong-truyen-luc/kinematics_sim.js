// Mô hình Động học & Lực kéo Hệ thống Truyền lực Ô tô chuẩn 5 SGK PDF (0 phụ thuộc DOM/Three.js).
import {GEAR_SPECS} from './drivetrain_db.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Kiểu bố trí (xe điện, hai cầu, xe máy…) chỉ có tác dụng ở bước 1. Các bước sau luôn là ô tô cầu sau, số liệu không bị dính theo. */
export const kieuXe = (S) => (!S.station || S.station === 'overview' ? S.layoutMode || 'fr' : 'fr');
/** Xe máy số: cặp sơ cấp 16–40, cặp số 21–35, đĩa xích 14–28 (đúng số răng trong mô hình); bánh sau bán kính 0,28 m. */
export const XE_MAY = {i: (40 / 16) * (35 / 21), xich: 28 / 14, r: 0.28};
/** Nửa bề rộng vệt bánh xe (m): bánh trong, bánh ngoài lệch tốc độ so với vỏ đúng bằng nửa vệt chia bán kính quay vòng. */
export const NUA_VET = 0.75;

export function computeClutchState(S) {
  const pct = clamp(S.clutchPct ?? 0, 0, 100);
  const rpm = S.rpm || 2200;
  const load = S.loadPct ?? 60;
  const worn = !!S.wornDisc;
  // Hành trình tự do 0..12%, vùng rà bán côn 12..78%, cắt hoàn toàn >= 78%
  const rawEngage = pct <= 12 ? 1.0 : pct >= 78 ? 0.0 : +(1 - (pct - 12) / 66).toFixed(3);
  const engageK = worn ? +(rawEngage * (pct < 50 ? 0.62 : 0.72)).toFixed(3) : rawEngage;
  const gapMm = pct <= 12 ? 0 : +(((pct - 12) / 88) * 2.0).toFixed(2);
  const activeSlip = (pct > 12 && pct < 78) || (worn && rawEngage > 0.2);
  const slipPct = activeSlip ? Math.round((1 - engageK) * (worn ? 52 : 70) + (load * 0.22)) : (pct >= 78 ? 0 : 0);
  const discTempC = Math.round(68 + (worn ? 125 : 0) + (activeSlip ? 60 + slipPct * 1.4 : 0) + (load * 0.15));
  const outRpm = Math.round(rpm * engageK);
  let stateText = 'Đóng hoàn toàn: Lò xo ép (4) kẹp cứng đĩa ma sát (2) · Truyền 100% mô-men';
  if (worn && rawEngage > 0.25) stateText = '🚨 Mòn đĩa ma sát (2): Đã nhả hết bàn đạp mà đĩa vẫn trượt, nhiệt cao & tụt lực kéo!';
  else if (pct >= 78) stateText = `Mở ngắt hoàn toàn (đĩa ép lùi ${String(gapMm).replace('.', ',')} mm, hình vẽ phóng to): Tách đĩa ma sát khỏi bánh đà để sang số / dừng xe`;
  else if (pct > 12) stateText = `Đang rà bán côn (${Math.round(engageK * 100)}%): Đĩa ma sát trượt êm dịu tăng nhiệt ${discTempC}°C`;
  return {pct, engageK, gapMm, slipPct, discTempC, outRpm, activeSlip, stateText};
}

export function computeGearboxState(S) {
  const isAt = (!S.station || S.station === 'dyno_ops') && S.opsMode === 'auto';
  const atPos = S.atGear || 'D';
  let gear = S.gear || '2';
  if (isAt) {
    if (atPos === 'P' || atPos === 'N') gear = 'N';
    else if (atPos === 'R') gear = 'R';
    else gear = (S.gradePct ?? 12) >= 16 ? '1' : (S.gradePct ?? 12) >= 9 ? '2' : '3';
  }
  const mode2 = (!S.station || S.station === 'gearbox') ? S.gbMode === '2shaft' : kieuXe(S) === 'ff';
  const spec = GEAR_SPECS[gear] || GEAR_SPECS['2'];
  const cl = computeClutchState(S);
  const baseRatio = mode2 ? spec.ratio2 : spec.ratio;
  const kx = kieuXe(S), ratio = kx === 'ev' ? 8.2 : kx === 'moto' ? +XE_MAY.i.toFixed(2) : baseRatio;
  const inRpm = isAt ? (S.brakeHold ? 0 : (S.rpm || 2200)) : cl.outRpm;
  const layRpm = Math.round(-inRpm * (14 / 24));
  const outRpm = ratio === 0 ? 0 : Math.round(inRpm / ratio);
  const isDirect = gear === '4' && !mode2 && kx !== 'ev' && kx !== 'moto';
  const isReverse = gear === 'R';
  const pathText = mode2 ? (spec.path2 || spec.path) : spec.path;
  return {gear, isAt, atPos, mode2, spec, ratio, inRpm, layRpm, outRpm, isDirect, isReverse, pathText};
}

/** Phương trình động học chuẩn xác khớp Các-đăng (0 nhảy nhánh): tan(θ_mid)=tan(θ1)/cos(β); đúng pha triệt tiêu 0,000 rad. */
/**
 * Tốc độ quay thật của trục vào (I) và trục ra (III) theo thời gian, đơn vị vòng/phút, dương là chiều tiến.
 * k: mức đóng li hợp (0 cắt hẳn, 1 đóng hẳn); i: tỉ số truyền có dấu, 0 là số N; phanh: đang đạp phanh.
 * Đã vào số thì hai trục khoá với nhau (vao = ra·i). Li hợp cắt thì trục ra vẫn quay theo đà bánh xe và kéo trục vào quay theo.
 */
export function buocTruc(q, {rpm = 2000, k = 1, i = 0, phanh = false}, dt = 0) {
  if (!q.coDau) { q.coDau = true; const n = k > 0.02 ? rpm : 0; q.vao = n; q.ra = i ? n / i : 0; return q; }
  const nhan = (tau) => Math.exp(-dt / tau), keo = (v, dich, tau) => dich + (v - dich) * nhan(tau);
  if (phanh) q.ra *= nhan(0.28); else if (i && k > 0.02) q.ra = keo(q.ra, rpm / i, 0.35 / k); else q.ra *= nhan(7);
  if (Math.abs(q.ra) < 3 && !(i && k > 0.02)) q.ra = 0;
  if (i) q.vao = q.ra * i; else if (k > 0.02) q.vao = keo(q.vao, rpm, 0.12 / k); else q.vao = keo(q.vao, 0, 0.9);
  if (Math.abs(q.vao) < 3) q.vao = 0; return q;
}

export function computeCardanAngles(thetaIn, betaRad, badPhase = false) {
  const cB = Math.max(0.35, Math.cos(betaRad)), k = (1 - cB) / (1 + cB);
  const mid = thetaIn + Math.atan2(k * Math.sin(2 * thetaIn), 1 - k * Math.cos(2 * thetaIn));
  const out = badPhase
    ? mid + Math.atan2(k * Math.sin(2 * mid), 1 - k * Math.cos(2 * mid))
    : mid + Math.atan2(-k * Math.sin(2 * mid), 1 + k * Math.cos(2 * mid));
  return {mid, out};
}

export function computeCardanState(S, thetaRad = 0) {
  const baseDeg = clamp(S.cardanDeg ?? 14, 0, 24);
  const bump = S.bumpOn ? 7.5 * Math.sin((S.prog || 0) * Math.PI * 2) : 0;
  const betaDeg = +clamp(baseDeg + bump, 0, 25).toFixed(1);
  const b = (betaDeg * Math.PI) / 180;
  const badPhase = !!S.badPhase;
  const cB = Math.cos(b), sB = Math.sin(b), sT = Math.sin(thetaRad);
  const rSingle = +(cB / Math.max(0.25, 1 - sB * sB * sT * sT)).toFixed(3);
  const rOut = badPhase ? +((cB * cB) / Math.pow(Math.max(0.25, 1 - sB * sB * sT * sT), 2)).toFixed(3) : 1.0;
  // Chênh lệch giữa lúc nhanh nhất và lúc chậm nhất trong một vòng quay, so với tốc độ trục vào
  const fluctPct = badPhase ? +(((1 / Math.max(0.3, cB * cB)) - cB * cB) * 100).toFixed(1) : 0.0;
  const singleFluctPct = +(((1 / Math.max(0.3, cB)) - cB) * 100).toFixed(1);
  // Độ co giãn khớp trượt then hoa (7) bù sai lệch khoảng cách AB (Hình 24.9 & H33.5)
  const splineSlideMm = +((1 / Math.max(0.6, cB) - 1) * 620).toFixed(1);
  const abDistMm = +(620 + splineSlideMm).toFixed(1);
  return {betaDeg, badPhase, rSingle, rOut, fluctPct, singleFluctPct, splineSlideMm, abDistMm};
}

export function computeDiffState(S) {
  const kx = kieuXe(S), i0 = kx === 'ev' ? 1 : kx === 'moto' ? XE_MAY.xich : 4.10; // xe điện: 8,2 đã gồm cả truyền lực chính
  const banKinh = clamp(S.banKinh ?? 5, 4, 30), kCua = NUA_VET / banKinh, cl = computeClutchState(S);
  const gb = computeGearboxState(S);
  const useFallback = (S.station === 'cardan' || S.station === 'differential') && gb.outRpm === 0 && cl.pct < 78;
  const propRpm = useFallback ? ((S.rpm || 2200) * cl.engageK) / 2.37 : gb.outRpm;
  const caseRpm = propRpm / i0;
  const mode = S.diffMode || 'straight';
  const lock = !!S.diffLock;
  let leftRpm = caseRpm, rightRpm = caseRpm, planetSpinRpm = 0, tractionLost = false;
  if (lock) {
    // Khóa vi sai cứng: ép hai bán trục quay đồng tốc bằng vỏ vi sai, bánh răng hành tinh đứng im (0 v/p) ở mọi chế độ!
    leftRpm = caseRpm;
    rightRpm = caseRpm;
    planetSpinRpm = 0;
  } else if (mode === 'left') {
    const k = kCua;
    leftRpm = caseRpm * (1 - k);
    rightRpm = caseRpm * (1 + k);
    planetSpinRpm = caseRpm * k * 1.4; // bán trục 14 răng, hành tinh 10 răng
  } else if (mode === 'right') {
    const k = kCua;
    leftRpm = caseRpm * (1 + k);
    rightRpm = caseRpm * (1 - k);
    planetSpinRpm = -caseRpm * k * 1.4;
  } else if (mode === 'slip') {
    leftRpm = 0;
    rightRpm = 2 * caseRpm;
    planetSpinRpm = caseRpm * 1.4;
    tractionLost = Math.abs(caseRpm) > 0.5;
  }
  return {i0, banKinh, propRpm, caseRpm, leftRpm, rightRpm, planetSpinRpm, mode, lock, tractionLost};
}

export function computeVehicleMetrics(S) {
  const cl = computeClutchState(S);
  const gb = computeGearboxState(S);
  const kx = kieuXe(S), i0 = kx === 'ev' ? 1.0 : kx === 'moto' ? XE_MAY.xich : 4.10;
  const iTransfer = kx === 'awd' && S.lowRange ? 1.95 : 1.0;
  const totalRatio = +(Math.abs(gb.ratio) * i0 * iTransfer).toFixed(2);
  const eta = +clamp(0.92 * (1 - cl.slipPct * 0.0055) * (S.badPhase ? 0.94 : 1), 0.15, 0.96).toFixed(2);
  const rpm = S.rpm || 2200;
  const load = S.loadPct ?? 60;
  const engTorqueNm = Math.round((kx === 'moto' ? 0.07 : 1) * (115 + 36 * Math.sin(clamp(rpm / 3800, 0.1, 1) * Math.PI * 0.72)) * (0.38 + 0.62 * (load / 100)));
  const clK = gb.isAt ? (S.brakeHold || gb.ratio === 0 ? 0 : 1) : cl.engageK;
  const wheelTorqueNm = gb.ratio === 0 ? 0 : Math.round(engTorqueNm * clK * totalRatio * eta);
  const rWheel = kx === 'moto' ? XE_MAY.r : 0.31;
  const wheelRpm = iTransfer * i0 > 0 ? gb.outRpm / (i0 * iTransfer) : 0;
  const speedKmh = +(Math.abs(wheelRpm) * 2 * Math.PI * rWheel / 60 * 3.6).toFixed(1);
  const tractiveN = Math.round(wheelTorqueNm / rWheel);
  const gradePct = clamp(S.gradePct ?? 12, 0, 32);
  const resistN = Math.round(1250 * 9.81 * (0.015 + Math.sin(Math.atan(gradePct / 100))));
  const stalled = !gb.isAt && gb.ratio !== 0 && (S.clutchPct ?? 0) < 35 && tractiveN < resistN * 0.9;
  const gearForceOf = (gKey) => {
    const sp = GEAR_SPECS[gKey], rG = Math.abs((gb.mode2 ? sp?.ratio2 : sp?.ratio) || 0), iTot = +(rG * i0 * iTransfer).toFixed(2);
    return Math.round(Math.round(engTorqueNm * clK * iTot * eta) / rWheel);
  };
  const nWorkKw = +((resistN * (speedKmh / 3.6)) / 1000).toFixed(1);
  const nLossKw = +(nWorkKw * (1 / Math.max(0.25, eta) - 1)).toFixed(1);
  // Công thức chọn công suất Sách cũ tr.136: N_ĐC = (N_CT + N_TT) * K (K = 1.15)
  const nReqKw = +((nWorkKw + nLossKw) * 1.15).toFixed(1);
  return {totalRatio, iTransfer, eta, engTorqueNm, wheelTorqueNm, speedKmh, tractiveN, resistN, gradePct, stalled, gearForceOf, nWorkKw, nLossKw, nReqKw};
}
