// Mô hình Động học & Lực kéo Hệ thống Truyền lực Ô tô chuẩn 5 SGK PDF (0 phụ thuộc DOM/Three.js).
import {GEAR_SPECS} from './drivetrain_db.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function computeClutchState(S) {
  const pct = clamp(S.clutchPct ?? 0, 0, 100);
  const rpm = S.rpm || 2200;
  const load = S.loadPct ?? 60;
  const worn = !!S.wornDisc;
  // Hành trình tự do 0..12%, vùng rà bán côn 12..78%, cắt hoàn toàn >= 78%
  const rawEngage = pct <= 12 ? 1.0 : pct >= 78 ? 0.0 : +(1 - (pct - 12) / 66).toFixed(3);
  const engageK = worn ? +(rawEngage * (pct < 50 ? 0.62 : 0.72)).toFixed(3) : rawEngage;
  const gapMm = pct <= 12 ? 0 : +(((pct - 12) / 88) * 3.2).toFixed(2);
  const activeSlip = (pct > 12 && pct < 78) || (worn && rawEngage > 0.2);
  const slipPct = activeSlip ? Math.round((1 - engageK) * (worn ? 52 : 70) + (load * 0.22)) : (pct >= 78 ? 0 : 0);
  const discTempC = Math.round(68 + (worn ? 125 : 0) + (activeSlip ? 60 + slipPct * 1.4 : 0) + (load * 0.15));
  const outRpm = Math.round(rpm * engageK);
  let stateText = 'Đóng hoàn toàn: Lò xo ép (4) kẹp cứng đĩa ma sát (2) · Truyền 100% mô-men';
  if (worn && rawEngage > 0.25) stateText = '🚨 Mòn đĩa ma sát (2): Đóng hết bàn đạp nhưng vẫn bị trượt, nhiệt cao & tụt lực kéo!';
  else if (pct >= 78) stateText = `Mở ngắt hoàn toàn (Khe hở ${gapMm} mm): Tách đĩa ma sát khỏi bánh đà để sang số / dừng xe`;
  else if (pct > 12) stateText = `Đang rà bán côn (${Math.round(engageK * 100)}%): Đĩa ma sát trượt êm dịu tăng nhiệt ${discTempC}°C`;
  return {pct, engageK, gapMm, slipPct, discTempC, outRpm, activeSlip, stateText};
}

export function computeGearboxState(S) {
  const gear = S.gear || '2';
  const mode2 = S.gbMode === '2shaft';
  const spec = GEAR_SPECS[gear] || GEAR_SPECS['2'];
  const cl = computeClutchState(S);
  const baseRatio = mode2 ? spec.ratio2 : spec.ratio;
  const ratio = S.layoutMode === 'ev' ? 8.2 : baseRatio;
  const inRpm = cl.outRpm;
  const layRpm = Math.round(-inRpm * (18 / 30));
  const outRpm = ratio === 0 ? 0 : Math.round(inRpm / ratio);
  const isDirect = gear === '4' && !mode2 && S.layoutMode !== 'ev';
  const isReverse = gear === 'R';
  return {gear, mode2, spec, ratio, inRpm, layRpm, outRpm, isDirect, isReverse};
}

export function computeCardanState(S, thetaRad = 0) {
  const baseDeg = clamp(S.cardanDeg ?? 14, 0, 32);
  const bump = S.bumpOn ? 7.5 * Math.sin((S.prog || 0) * Math.PI * 2) : 0;
  const betaDeg = +clamp(baseDeg + bump, 0, 34).toFixed(1);
  const b = (betaDeg * Math.PI) / 180;
  const badPhase = !!S.badPhase;
  const cB = Math.cos(b), sB = Math.sin(b), cT = Math.cos(thetaRad);
  const rSingle = +(cB / Math.max(0.25, 1 - sB * sB * cT * cT)).toFixed(3);
  const rOut = badPhase ? +((cB * cB) / Math.pow(Math.max(0.25, 1 - sB * sB * cT * cT), 2)).toFixed(3) : 1.0;
  const fluctPct = badPhase ? +(((1 / Math.max(0.3, cB * cB)) - cB * cB) * 100).toFixed(1) : 0.0;
  const singleFluctPct = +(((1 / Math.max(0.3, cB)) - cB) * 100).toFixed(1);
  // Độ co giãn khớp trượt then hoa (7) bù sai lệch khoảng cách AB (Hình 24.9 & H33.5)
  const splineSlideMm = +((1 / Math.max(0.6, cB) - 1) * 165).toFixed(1);
  const abDistMm = +(620 + splineSlideMm).toFixed(1);
  return {betaDeg, badPhase, rSingle, rOut, fluctPct, singleFluctPct, splineSlideMm, abDistMm};
}

export function computeDiffState(S) {
  const i0 = 4.10;
  const cl = computeClutchState(S);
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
    const k = 0.28;
    leftRpm = caseRpm * (1 - k);
    rightRpm = caseRpm * (1 + k);
    planetSpinRpm = caseRpm * k * 1.8;
  } else if (mode === 'right') {
    const k = 0.28;
    leftRpm = caseRpm * (1 + k);
    rightRpm = caseRpm * (1 - k);
    planetSpinRpm = -caseRpm * k * 1.8;
  } else if (mode === 'slip') {
    leftRpm = 0;
    rightRpm = 2 * caseRpm;
    planetSpinRpm = caseRpm * 1.8;
    tractionLost = Math.abs(caseRpm) > 0.5;
  }
  return {i0, propRpm, caseRpm, leftRpm, rightRpm, planetSpinRpm, mode, lock, tractionLost};
}

export function computeVehicleMetrics(S) {
  const cl = computeClutchState(S);
  const gb = computeGearboxState(S);
  const i0 = S.layoutMode === 'ev' ? 1.0 : 4.10;
  const iTransfer = S.layoutMode === 'awd' && S.lowRange ? 1.95 : 1.0;
  const totalRatio = +(Math.abs(gb.ratio) * i0 * iTransfer).toFixed(2);
  const eta = +clamp(0.92 * (1 - cl.slipPct * 0.0055) * (S.badPhase ? 0.94 : 1), 0.15, 0.96).toFixed(2);
  const rpm = S.rpm || 2200;
  const load = S.loadPct ?? 60;
  const engTorqueNm = Math.round((115 + 36 * Math.sin(clamp(rpm / 3800, 0.1, 1) * Math.PI * 0.72)) * (0.38 + 0.62 * (load / 100)));
  const wheelTorqueNm = gb.ratio === 0 ? 0 : Math.round(engTorqueNm * cl.engageK * totalRatio * eta);
  const rWheel = 0.31;
  const wheelRpm = iTransfer * i0 > 0 ? gb.outRpm / (i0 * iTransfer) : 0;
  const speedKmh = +(Math.abs(wheelRpm) * 2 * Math.PI * rWheel / 60 * 3.6).toFixed(1);
  const tractiveN = Math.round(wheelTorqueNm / rWheel);
  const gradePct = clamp(S.gradePct ?? 6, 0, 32);
  const resistN = Math.round(1250 * 9.81 * (0.015 + Math.sin(Math.atan(gradePct / 100))));
  const stalled = gb.ratio !== 0 && cl.engageK > 0.7 && tractiveN < resistN * 0.9;
  const nWorkKw = +((resistN * (speedKmh / 3.6)) / 1000).toFixed(1);
  const nLossKw = +(nWorkKw * (1 / Math.max(0.25, eta) - 1)).toFixed(1);
  // Công thức chọn công suất Sách cũ tr.136: N_ĐC = (N_CT + N_TT) * K (K = 1.15)
  const nReqKw = +((nWorkKw + nLossKw) * 1.15).toFixed(1);
  return {totalRatio, iTransfer, eta, engTorqueNm, wheelTorqueNm, speedKmh, tractiveN, resistN, gradePct, stalled, nWorkKw, nLossKw, nReqKw};
}
