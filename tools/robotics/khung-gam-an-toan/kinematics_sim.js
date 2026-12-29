// Bộ Giải phương trình Vật lý & Động học Ô tô Chặng 6 (Bám sát 5 SGK PDF & Chuẩn cơ học thực tế).
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function computeTireState(S) {
  const bar = clamp(+(S.tireBar ?? 2.3), 1.4, 3.0);
  const treadMm = clamp(+(S.treadMm ?? 7.2), 1.0, 8.0);
  const diffPct = +(((bar - 2.3) / 2.3) * 100).toFixed(1);
  const underRatio = Math.max(0, (2.3 - bar) / 2.3);
  const fuelExtraPct = +(underRatio * 20).toFixed(1); // 25% non hơi -> +5.0% nhiên liệu (KNTT tr.121)
  const lifeLossPct = Math.round(underRatio * 100);   // 25% non hơi -> -25% tuổi thọ (KNTT tr.121)
  const deflectMm = +(7 + Math.max(0, 2.5 - bar) * 14).toFixed(1);
  const contactLenMm = Math.round(135 + Math.max(0, 2.3 - bar) * 75);
  const wornTwi = treadMm <= 1.65;
  const xeTai = S.rimType === 'truck_steel' && S.wheelMode !== 'x_rotate', chuanBar = xeTai ? 8.0 : 2.3, barThuc = +((bar / 2.3) * chuanBar).toFixed(2); // lốp xe tải bơm căng hơn nhiều lốp xe con
  const status = wornTwi ? 'Mòn chạm TWI 1,6 mm — Phải thay lốp!'
    : bar < 1.85 ? 'Non hơi nguy hiểm' : bar > 2.65 ? 'Quá căng mòn giữa' : `Đạt chuẩn ${xeTai ? '8' : '2,3'} bar`;
  return {bar: +bar.toFixed(2), barThuc, chuanBar, xeTai, treadMm: +treadMm.toFixed(1), diffPct, fuelExtraPct, lifeLossPct, deflectMm, contactLenMm, wornTwi, status};
}

export function bumpSurfaceY(z, zBump, hBump, halfL) {
  const d = Math.abs(z - zBump);
  return d >= halfL ? 0 : hBump * 0.5 * (1 + Math.cos((Math.PI * d) / halfL));
}
export function tireLiftOverBump(zBump, hBump, halfL = 0.072, R = 0.068) {
  if (hBump <= 0 || Math.abs(zBump) >= halfL + R) return 0;
  let lift = 0;
  for (let i = -16; i <= 16; i++) {
    const s = (i / 16) * R, h = bumpSurfaceY(s, zBump, hBump, halfL);
    if (h > 0) { const cy = h + Math.sqrt(Math.max(0, R * R - s * s)) - R; if (cy > lift) lift = cy; }
  }
  return lift;
}

export function computeSuspState(S, T = 0) {
  const mode = S.suspMode || 'indep';
  const bumpMm = clamp(+(S.bumpMm ?? 38), 10, 55);
  const worn = !!S.wornDamper;
  const prog = ((S.prog ?? 0.25) % 1 + 1) % 1, zBump = (prog - 0.25) * 0.56, hBumpM = bumpMm / 1000;
  const liftM = tireLiftOverBump(zBump, hBumpM, 0.072, 0.068);
  const after = prog >= 0.25 ? (prog - 0.25) * 4.2 : (prog + 0.75) * 4.2;
  const osc = Math.exp(-(worn ? 0.06 : 0.38) * after * 2.8) * Math.cos(after * Math.PI * 2.4);
  const wheelLM = liftM, wheelRM = 0, isDep = mode === 'dep_leaf' || mode === 'dep_air';
  const tiltRad = isDep ? Math.atan2(wheelLM - wheelRM, 0.49) : 0;
  const axleTiltDeg = +(tiltRad * R2D).toFixed(1);
  const bodyRollDeg = isDep ? +(axleTiltDeg * 0.68).toFixed(1) : +(wheelLM * 18).toFixed(1);

  // Giảm chấn ống kép: dịch chuyển & VẬN TỐC chuẩn vật lý (velSign < 0: Nén, > 0: Trả)
  const dPhase = prog * Math.PI * 2;
  const damperStrokeMm = +((mode === 'damper_cut' ? -Math.sin(dPhase) * bumpMm : (wheelLM * 1000))).toFixed(1);
  const velSign = mode === 'damper_cut' ? -Math.cos(dPhase) : Math.cos(dPhase);
  const strokeDir = velSign < -0.06 ? 'compress' : velSign > 0.06 ? 'rebound' : 'dead';
  const damperVelMs = +(Math.abs(velSign) * (bumpMm / 40) * (worn ? 1.45 : 0.72)).toFixed(2);
  const rebMult = strokeDir === 'rebound' ? 1.8 : 1.0; // Hành trình trả cản mạnh hơn hành trình nén
  const heatW = Math.round((worn ? 16 : 95) * damperVelMs * rebMult);
  // Mức dầu ống dự trữ ngoài: dâng lên khi cần pít-tông đi xuống (Nén), hạ khi rút lên (Trả)
  const reserveFill = worn ? 0.22 : clamp(0.56 - (damperStrokeMm / 55) * 0.22, 0.30, 0.82);
  return {
    mode, bumpMm, worn, prog, zBump, hBumpM,
    wheelLM, wheelRM, wheelL: +(wheelLM * 1000).toFixed(1), wheelR: 0,
    tiltRad, axleTiltDeg, bodyRollDeg,
    damperStrokeMm, damperVelMs, velSign: +velSign.toFixed(3), strokeDir, reserveFill: +reserveFill.toFixed(3),
    heatW, osc: +osc.toFixed(3),
  };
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
    turnRadiusM = +(L * cotIn + B / 2).toFixed(2); // tính tới giữa cầu sau
  }
  const vanhDeg = Math.round(raw * 16); // tỉ số truyền cơ cấu lái khoảng 16 : 1, vành lái quay nhiều hơn bánh xe
  const rackShiftMm = +((-raw / 35) * 62).toFixed(1);
  const hpsOff = !!S.hpsOff;
  const assistBar = hpsOff ? 0 : +(Math.min(72, absIn * 2.1)).toFixed(1);
  const pLeftBar = raw < -1 && !hpsOff ? +(12 + assistBar).toFixed(1) : 4.0;
  const pRightBar = raw > 1 && !hpsOff ? +(12 + assistBar).toFixed(1) : 4.0;
  const handForceN = Math.round((8 + absIn * 0.55) * (hpsOff ? 4.4 : 1));
  return {
    raw, vanhDeg, vanhVong: +(Math.abs(vanhDeg) / 360).toFixed(1), L, B, kBL: +kBL.toFixed(4), degIn: +degIn.toFixed(2), degOut: +degOut.toFixed(2),
    leftDeg: +leftDeg.toFixed(2), rightDeg: +rightDeg.toFixed(2), turnRadiusM,
    rackShiftMm, pLeftBar, pRightBar, handForceN, hpsOff,
  };
}

/** Góc bàn đạp theo hành trình pít-tông P1: chốt bàn đạp cách tâm quay 61,5 mm, ty đẩy dài 44 mm, mô hình 1,2 mm cho mỗi mm hành trình. */
export function gocBanDap(x1Mm) { let g = 0; for (let i = 0; i < 6; i++) g = Math.asin(Math.min(0.9, (x1Mm * 0.0012 + 0.044 - Math.sqrt(0.044 ** 2 - (0.0615 * (1 - Math.cos(g))) ** 2)) / 0.0615)); return g; }

export function computeHydBrakeState(S) {
  const pct = clamp(+(S.brakePct ?? 0), 0, 100);
  const leakA = !!S.leakCircuitA, parkOn = !!S.parkOn, drumMode = S.hydMode === 'drum_park';
  const portClosed = pct >= 6;
  let x1Mm = 0, x2Mm = 0, pABar = 0, pBBar = 0, p1TouchesP2 = false;
  if (!leakA) {
    const uEff = Math.max(0, (pct - 6) / 94);
    x1Mm = +((pct / 100) * 22).toFixed(2);
    x2Mm = +((pct / 100) * 20).toFixed(2);
    pABar = Math.round(uEff * 95);
    pBBar = Math.round(uEff * 95);
  } else if (pct < 35) {
    // Giai đoạn 1 khi rò Khoang A: bàn đạp hẫng, P1 trôi qua khoang A rỗng (0 bar) tiến tới đụng P2
    x1Mm = +((pct / 35) * 18.0).toFixed(2);
    x2Mm = 0;
  } else {
    // Giai đoạn 2 khi rò Khoang A: chuôi cơ khí P1 ĐỤNG KHÍT đuôi P2 (x1 - x2 === 18,0 mm), đẩy cứng P2 nén Khoang B!
    p1TouchesP2 = true;
    const pushB = ((pct - 35) / 65) * 8.0;
    x1Mm = +(18.0 + pushB).toFixed(2);
    x2Mm = +pushB.toFixed(2);
    pBBar = Math.round(Math.max(0, (pct - 40) / 60) * 82);
  }
  const pedalDeg = +((gocBanDap(x1Mm) * 180) / Math.PI).toFixed(1);
  const clampKN = drumMode
    ? +(pBBar * 0.09 + (parkOn ? 4.8 : 0)).toFixed(1)
    : +((pABar * 0.08 + pBBar * 0.08)).toFixed(1);
  const rotorTempC = Math.round(42 + (drumMode ? pBBar * 0.85 : clampKN * 10.5) + (S.hillFade ? 195 : 0));
  const status = drumMode
    ? (parkOn && pct > 8 ? 'Phanh chân + Phanh đỗ khóa cứng trống!'
      : parkOn ? 'Đang kéo Phanh đỗ cơ khí — Khóa cứng trống!'
      : pct >= 6 ? `Đang phanh tang trống (${pct}%)` : 'Nhả phanh tang trống · Má cách trống khoảng 0,3–0,5 mm')
    : (leakA ? (p1TouchesP2 ? 'Rò Khoang A: Chuôi P1 đụng cơ khí P2 nén Khoang B cứu phanh!' : 'Rò Khoang A: Bàn đạp hẫng — P1 đang tiến chạm P2!')
      : portClosed ? `Đang phanh 2 dòng chéo (${pct}%) · Đã bịt lỗ bù` : 'Nhả phanh · Lỗ bù thông bình dầu 2 ngăn');
  return {pct, leakA, parkOn, portClosed, p1TouchesP2, pedalDeg, x1Mm, x2Mm, pABar, pBBar, clampKN, rotorTempC, status};
}

export function computeAirAbsState(S) {
  const pct = clamp(+(S.brakePct ?? 0), 0, 100);
  const absOn = S.absOn !== false;
  const wet = S.wetRoad !== false;
  const tankBar = clamp(+(S.airTankBar ?? 8.4), 5.0, 10.0);
  const chamberBar = +((pct / 100) * Math.min(7.8, tankBar * 0.82)).toFixed(1);
  const sCamDeg = +((pct / 100) * 34).toFixed(1);
  const shoeSpreadMm = +((pct / 100) * 4.2).toFixed(2);
  const speedKmh = clamp(+(S.speedKmh ?? 70), 40, 100);
  const v = speedKmh / 3.6;
  const muNoAbs = wet ? 0.34 : 0.62;
  const muAbs = wet ? 0.54 : 0.78;
  const stopDistLock = +((v * v) / (2 * muNoAbs * 9.81)).toFixed(1);
  const stopDistAbs = +((v * v) / (2 * muAbs * 9.81)).toFixed(1);
  // Bánh chỉ bị hãm cứng khi lực phanh vượt lực bám: đường ướt sớm hơn đường khô (ngưỡng minh hoạ).
  const lockPct = wet ? 35 : 60, overGrip = pct > lockPct;
  const pulseHz = absOn && overGrip ? 15 : 0;
  const slipPct = overGrip ? (absOn ? 18 : 100) : Math.round(1 + (pct / lockPct) * 9);
  const yawLossNoAbs = wet ? 28 : 10;
  const yawLossDeg = !absOn && overGrip ? yawLossNoAbs : 0;
  return {pct, absOn, wet, tankBar: +tankBar.toFixed(1), chamberBar, sCamDeg, shoeSpreadMm, speedKmh, stopDistLock, stopDistAbs, pulseHz, lockPct, slipPct, yawLossNoAbs, yawLossDeg};
}

export function computeElecSafetyState(S) {
  const rawM = S.elecMode;
  const mode = rawM === 'ext_lights' || rawM === 'cockpit_srs' || rawM === 'safety_50m' ? rawM
    : rawM === 'cabin_lights' ? 'ext_lights' : rawM === 'tablo_50m' ? 'safety_50m' : 'bendix_supply';
  const p = ((S.prog ?? 0.3) % 1 + 1) % 1;
  const autoCrank = S.ignState === 'AUTO_CRANK';
  const ign = autoCrank ? (p < 0.14 ? 'OFF' : p < 0.54 ? 'START' : 'ON') : (S.ignState || 'START');
  const engRpm = clamp(+(S.engRpm ?? 1800), 800, 3600);
  const battNom = clamp(+(S.battNominalV ?? 12.6), 9.6, 12.8);
  const weakBatt = battNom < 10.6;
  const bendixEngaged = ign === 'START', altCharging = ign === 'ON';
  const battV = bendixEngaged ? +(battNom - (weakBatt ? 2.2 : 1.8)).toFixed(1)
    : altCharging ? +(Math.min(14.2, 13.6 + ((engRpm - 800) / 800) * 0.6)).toFixed(1) : +battNom.toFixed(1);
  const ampA = bendixEngaged ? (weakBatt ? -82 : -145) : altCharging ? Math.round(14 + ((engRpm - 800) / 2800) * 26) : 0;
  const rpmNow = bendixEngaged ? (weakBatt ? 130 : 260) : altCharging ? engRpm : 0;
  const beam = S.lightBeam || (S.lightsOn === false ? 'off' : 'low');
  const lightsOn = beam !== 'off', fogOn = !!S.fogOn, hazardOn = !!S.hazardOn, brakeLightOn = !!S.brakeLightOn;
  const nightPct = clamp(+(S.nightPct ?? 80), 0, 100);
  const beamRangeM = beam === 'high' ? 100 : beam === 'low' ? 50 : (fogOn ? 18 : 0);
  const seatbeltOn = S.seatbeltOn !== false, crashTest = !!S.crashTest;
  const impactKmh = clamp(+(S.impactKmh ?? 50), 20, 70);
  const crashMs = clamp(+(S.crashMs ?? 56), 0, 120);
  const srsTriggered = crashTest && impactKmh >= 28;
  const srsDeploy = !srsTriggered || crashMs < 14 ? 0 : crashMs < 42 ? (crashMs - 14) / 28 : crashMs < 76 ? 1 : 1 - ((crashMs - 76) / 44) * 0.28;
  const tF = !crashTest || crashMs < 8 ? 0 : crashMs < 62 ? Math.sin(((crashMs - 8) / 54) * Math.PI * 0.5) : 1 - ((crashMs - 62) / 58) * 0.24;
  const torsoRad = crashTest ? +((seatbeltOn ? 0.14 : 0.62) * Math.min(1.24, impactKmh / 50) * tF).toFixed(3) : -0.08;
  const roadScene = S.roadScene === 'downhill_gear' ? 'downhill_gear' : 'headon_50m';
  const lowGearOn = S.lowGearOn !== false, slopeDeg = clamp(+(S.slopeDeg ?? 10), 6, 14);
  const downhillSpeedKmh = lowGearOn ? Math.round(28 + slopeDeg * 0.8) : Math.round(54 + slopeDeg * 2.4);
  const downhillBrakeC = lowGearOn ? Math.round(68 + slopeDeg * 1.6) : Math.round(255 + slopeDeg * 14);
  const speedKmh = clamp(+(S.speedKmh ?? 60), 30, 110), reactSec = clamp(+(S.reactSec ?? 1.0), 0.5, 1.5);
  const wet = !!S.wetRoad, vMs = speedKmh / 3.6, reactM = +(vMs * reactSec).toFixed(1);
  const brakeM = +((vMs * vMs) / (2 * (wet ? 0.42 : 0.75) * 9.81)).toFixed(1);
  const totalStopM = +(reactM + brakeM).toFixed(1), gapRemainM = +(50 - totalStopM).toFixed(1), safe50m = totalStopM <= 50, tGapS = +(50 / (2 * vMs)).toFixed(1); // hai xe cùng lao tới nhau
  return {
    mode, autoCrank, ign, engRpm, battNom, weakBatt, battV, ampA, rpmNow, bendixEngaged, altCharging,
    beam, lightsOn, fogOn, hazardOn, brakeLightOn, nightPct, beamRangeM,
    seatbeltOn, crashTest, impactKmh, crashMs, srsTriggered, srsDeploy: +srsDeploy.toFixed(3), torsoRad,
    roadScene, lowGearOn, slopeDeg, downhillSpeedKmh, downhillBrakeC,
    speedKmh, reactSec: +reactSec.toFixed(1), wet, reactM, brakeM, totalStopM, gapRemainM, safe50m, tGapS,
  };
}
