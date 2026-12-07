// Bộ Giải phương trình Vật lý & Động học Ô tô Chặng 6 (Bám sát 5 SGK PDF & Chuẩn cơ học Ackermann / Pascal / μ(λ)).
const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function computeTireState(S) {
  const bar = clamp(+(S.tireBar ?? 2.3), 1.3, 3.1);
  const diffPct = +(((bar - 2.3) / 2.3) * 100).toFixed(1);
  const underRatio = Math.max(0, (2.3 - bar) / 2.3);
  const fuelExtraPct = +(underRatio * 20).toFixed(1); // 25% non hơi -> +5.0% nhiên liệu (KNTT tr.121)
  const lifeLossPct = Math.round(underRatio * 100);   // 25% non hơi -> -25% tuổi thọ (KNTT tr.121)
  const deflectMm = +(7 + (2.5 - bar) * 14).toFixed(1);
  const contactLenMm = Math.round(135 + Math.max(0, 2.3 - bar) * 75);
  const wornTwi = !!S.wornTwi;
  const status = bar < 1.85 ? 'Non hơi nguy hiểm' : bar > 2.65 ? 'Quá căng mòn giữa' : 'Đạt chuẩn 2.3 bar';
  return {bar: +bar.toFixed(2), diffPct, fuelExtraPct, lifeLossPct, deflectMm, contactLenMm, wornTwi, status};
}

export function computeSuspState(S, T = 0) {
  const mode = S.suspMode || 'indep';
  const bumpMm = clamp(+(S.bumpMm ?? 38), 0, 55);
  const worn = !!S.wornDamper;
  const phase = ((S.prog ?? 0.25) * Math.PI * 2);
  const hit = Math.max(0, Math.sin(phase)); // bánh trái leo qua mô đất nửa chu kì
  const u = Math.max(0, ((S.prog ?? 0.25) * 4) % 4);
  const zeta = worn ? 0.06 : 0.38;
  const osc = Math.exp(-zeta * u * 3.1) * Math.cos(u * Math.PI * 2.2);
  const wheelL = bumpMm * hit + (worn ? bumpMm * 0.28 * osc : bumpMm * 0.06 * osc);
  const isDep = mode === 'dep_leaf' || mode === 'dep_air';
  const wheelR = isDep ? wheelL * 0.14 : wheelL * 0.015;
  const trackMm = 480;
  const axleTiltDeg = isDep ? +(Math.atan2(wheelL - wheelR, trackMm) * R2D * 1.65).toFixed(1) : 0.0;
  const bodyRollDeg = isDep ? +(axleTiltDeg * 0.72).toFixed(1) : +(wheelL * 0.014).toFixed(1);
  const damperStrokeMm = +((mode === 'damper_cut' ? Math.sin(phase * 2) * bumpMm : (wheelL - bodyRollDeg * 2))).toFixed(1);
  const damperVelMs = +(Math.abs(Math.cos(phase * 2)) * (bumpMm / 40) * (worn ? 1.45 : 0.72)).toFixed(2);
  const heatW = Math.round((worn ? 18 : 115) * damperVelMs);
  return {mode, bumpMm, worn, hit, wheelL: +wheelL.toFixed(1), wheelR: +wheelR.toFixed(1), axleTiltDeg, bodyRollDeg, damperStrokeMm, damperVelMs, heatW, osc: +osc.toFixed(3)};
}

/** Động học 4 khâu Hình thang lái Ackermann: cot(δ_out) - cot(δ_in) = B / L */
export function computeSteerState(S) {
  const raw = clamp(+(S.steerDeg ?? -24), -35, 35);
  const L = 2.65, B = 1.48, kBL = B / L;
  const absIn = Math.abs(raw);
  let degIn = 0, degOut = 0, leftDeg = 0, rightDeg = 0, turnRadiusM = 999;
  if (absIn > 0.4) {
    degIn = absIn;
    const cotIn = 1 / Math.tan(degIn * D2R);
    degOut = Math.atan(1 / (cotIn + kBL)) * R2D;
    leftDeg = raw < 0 ? -degIn : degOut;   // Steer < 0 -> rẽ trái -> bánh trái là bánh trong
    rightDeg = raw < 0 ? -degOut : degIn;
    turnRadiusM = +(L / Math.tan(((degIn + degOut) * 0.5) * D2R)).toFixed(2);
  }
  const rackShiftMm = +((-raw / 35) * 62).toFixed(1);
  const hpsOff = !!S.hpsOff;
  const assistBar = hpsOff ? 0 : +(Math.min(72, absIn * 2.1)).toFixed(1);
  const pLeftBar = raw < -1 && !hpsOff ? +(12 + assistBar).toFixed(1) : 4.0;
  const pRightBar = raw > 1 && !hpsOff ? +(12 + assistBar).toFixed(1) : 4.0;
  const handForceN = Math.round((8 + absIn * 0.55) * (hpsOff ? 4.4 : 1));
  return {
    raw, kBL: +kBL.toFixed(4), degIn: +degIn.toFixed(2), degOut: +degOut.toFixed(2),
    leftDeg: +leftDeg.toFixed(2), rightDeg: +rightDeg.toFixed(2), turnRadiusM,
    rackShiftMm, pLeftBar, pRightBar, handForceN, hpsOff,
  };
}

export function computeHydBrakeState(S) {
  const pct = clamp(+(S.brakePct ?? 0), 0, 100);
  const leakA = !!S.leakCircuitA, parkOn = !!S.parkOn;
  const pedalDeg = +(pct * 0.28).toFixed(1);
  const x1Mm = +((pct / 100) * 24).toFixed(1);
  const x2Mm = +((pct / 100) * (leakA ? 18 : 21)).toFixed(1);
  const pABar = leakA ? 0 : Math.round((pct / 100) * 95);
  const pBBar = leakA ? Math.round(Math.max(0, (pct - 12) / 88) * 82) : Math.round((pct / 100) * 95);
  const clampKN = +((pABar * 0.08 + pBBar * 0.08)).toFixed(1);
  const rotorTempC = Math.round(45 + clampKN * 11 + (S.hillFade ? 190 : 0));
  const status = leakA ? 'Rò rỉ Khoang A — Khoang B cứu phanh!' : pct > 10 ? `Đang phanh thủy lực (${pct}%)` : 'Nhả phanh · Lỗ bù mở';
  return {pct, leakA, parkOn, pedalDeg, x1Mm, x2Mm, pABar, pBBar, clampKN, rotorTempC, status};
}

export function computeAirAbsState(S) {
  const pct = clamp(+(S.brakePct ?? 0), 0, 100);
  const absOn = S.absOn !== false;
  const wet = S.wetRoad !== false;
  const tankBar = 8.4;
  const chamberBar = +((pct / 100) * 6.8).toFixed(1);
  const sCamDeg = +((pct / 100) * 34).toFixed(1);
  const shoeSpreadMm = +((pct / 100) * 4.2).toFixed(2);
  const v = 70 / 3.6; // thử chuẩn 70 km/h
  const muNoAbs = wet ? 0.34 : 0.62;
  const muAbs = wet ? 0.54 : 0.78;
  const stopDistLock = +((v * v) / (2 * muNoAbs * 9.81)).toFixed(1);
  const stopDistAbs = +((v * v) / (2 * muAbs * 9.81)).toFixed(1);
  const pulseHz = absOn && pct > 25 ? 15 : 0;
  const slipPct = pct < 15 ? 2 : (absOn ? 18 : 100);
  const yawLossDeg = !absOn && pct > 35 && wet ? 28 : 0;
  return {pct, absOn, wet, tankBar, chamberBar, sCamDeg, shoeSpreadMm, stopDistLock, stopDistAbs, pulseHz, slipPct, yawLossDeg};
}

export function computeElecSafetyState(S) {
  const ign = S.ignState || 'START';
  const battV = ign === 'START' ? 10.6 : ign === 'ON' ? 14.2 : 12.4;
  const bendixEngaged = ign === 'START';
  const altCharging = ign === 'ON';
  const speedKmh = clamp(+(S.speedKmh ?? 60), 20, 110);
  const wet = !!S.wetRoad;
  const vMs = speedKmh / 3.6;
  const reactM = +(vMs * 1.0).toFixed(1); // thời gian phản xạ 1.0 s
  const mu = wet ? 0.42 : 0.75;
  const brakeM = +((vMs * vMs) / (2 * mu * 9.81)).toFixed(1);
  const totalStopM = +(reactM + brakeM).toFixed(1);
  const gapRemainM = +(50 - totalStopM).toFixed(1);
  const safe50m = totalStopM <= 48;
  return {
    ign, battV, bendixEngaged, altCharging, speedKmh, wet,
    reactM, brakeM, totalStopM, gapRemainM, safe50m,
    seatbeltOn: S.seatbeltOn !== false, crashTest: !!S.crashTest,
    lightsOn: S.lightsOn !== false, hazardOn: !!S.hazardOn,
  };
}
