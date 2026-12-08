// Mô hình Vật lý & Động học Phòng Lab số 9: Thủy lực Pascal & Đòn bẩy (CĐ1), Nội suy G-code CNC (CĐ2), Cắt lớp In 3D FDM/SLA/SLS (CĐ3).
import {GCODE_MILL} from './chuyende_db.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sstep = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-6, b - a), 0, 1); return t * t * (3 - 2 * t); };

// 1. Chuyên đề 1: Tay gắp thủy lực Pascal (KNTT H4.4) & Dụng cụ lấy dung dịch sát khuẩn đạp chân (Cánh Diều H4.3).
export function computeProjectState(S) {
  const mode = S.projMode || 'hyd_arm', p = clamp(S.prog ?? 0.4, 0, 1);
  // Định luật Pascal: D1 = 14 mm cố định, D2 = D1 * cylRatio => A2/A1 = cylRatio^2, s2 = s1 / (A2/A1) => A1*s1 === A2*s2!
  const ratioD = clamp(S.cylRatio ?? 1.4, 1.0, 2.0);
  const D1 = 14, D2 = +(D1 * ratioD).toFixed(1);
  const A1 = Math.PI * (D1 / 2) ** 2, A2 = Math.PI * (D2 / 2) ** 2, gain = A2 / A1;
  const F1 = clamp(S.handForceN ?? 18, 8, 45), F2 = F1 * gain;
  const pKpa = (F1 / (A1 * 1e-6)) / 1000;

  // Chu trình 5 pha gắp lon nhôm: [0..0.2] Hạ tay -> [0.2..0.36] Khép ngàm -> [0.36..0.54] Nâng tay -> [0.54..0.76] Xoay cột 56° -> [0.76..0.94] Hạ & Mở thả lon
  const liftU = p < 0.20 ? 1 - sstep(0.02, 0.18, p) * 0.85
    : p < 0.36 ? 0.15
      : p < 0.54 ? 0.15 + sstep(0.36, 0.52, p) * 0.80
        : p < 0.76 ? 0.95
          : 0.95 - sstep(0.76, 0.88, p) * 0.72;
  const gripU = p < 0.18 ? 0 : p < 0.34 ? sstep(0.18, 0.32, p) : p < 0.84 ? 1 : 1 - sstep(0.84, 0.95, p);
  const rotU = p < 0.52 ? 0 : p < 0.76 ? sstep(0.52, 0.74, p) : 1;
  const holdCan = p >= 0.31 && p <= 0.87, placedCan = p > 0.87;

  // Hành trình s2 (mm) của 3 xi-lanh chấp hành (4: kẹp, 5: nâng, 6: xoay) và hành trình s1 = s2 * gain của 3 bơm chủ động
  const s2LiftMm = liftU * 26, s1LiftMm = s2LiftMm * gain;
  const s2GripMm = gripU * 18, s1GripMm = s2GripMm * gain;
  const s2RotMm = rotU * 24, s1RotMm = s2RotMm * gain;
  const armPitch = -0.34 + liftU * 0.66; // rad
  const colYaw = -0.48 + rotU * 0.98;    // rad (~56°)
  const jawOpenMm = 38 - gripU * 22;     // kẹp lon Ø32 mm ở 16 mm bán kính
  const phaseName = p < 0.20 ? '1. Hạ cánh tay đón vật' : p < 0.36 ? '2. Khép ngàm kẹp chặt (H4.2)' : p < 0.54 ? '3. Nâng vật lên cao' : p < 0.76 ? '4. Thanh truyền (8) xoay cột (1)' : '5. Hạ & Mở ngàm đặt vật';

  // Chế độ 1B: Dụng cụ sát khuẩn đạp chân (Cánh Diều H4.2a đòn bẩy vs H4.2b trực tiếp)
  const leverMode = S.pedalLink === 'lever';
  const pedIn = S.auto ? (p < 0.45 ? sstep(0.08, 0.40, p) : 1 - sstep(0.55, 0.88, p)) : clamp((S.pedalPct ?? 75) / 100, 0, 1);
  const pedalDropMm = pedIn * 36;
  const leverage = leverMode ? 1.45 : 1.0;
  const rodDropMm = leverMode ? pedalDropMm / leverage : pedalDropMm; // trực tiếp H4.2b: bàn đạp, thanh dẫn & cần ép đi xuống cùng hành trình!
  const springForceN = 14 + pedalDropMm * 0.85;
  const footForceN = springForceN / leverage;
  const sprayOn = rodDropMm >= 18;

  return {
    mode, ratioD, D1, D2, A1, A2, gain, F1, F2, pKpa,
    liftU, gripU, rotU, holdCan, placedCan,
    s1LiftMm, s2LiftMm, s1GripMm, s2GripMm, s1RotMm, s2RotMm,
    volMasterMm3: A1 * s1LiftMm, volSlaveMm3: A2 * s2LiftMm,
    armPitch, colYaw, jawOpenMm, phaseName,
    leverMode, pedIn, pedalDropMm, rodDropMm, leverage, springForceN, footForceN, sprayOn,
  };
}

// 2. Chuyên đề 2: Nội suy đường chạy dao G-code CAM/CNC (G00, G01, G02) & Chế độ cắt Phay/Tiện CNC.
export function computeCncState(S) {
  const mode = S.cncMode || 'mill_3axis', p = clamp(S.prog ?? 0.45, 0, 1);
  const nRpm = clamp(S.spindleRpm ?? 2400, 600, 6000);
  const feedRate = clamp(S.feedMmMin ?? 360, 80, 900);
  const toolD = mode === 'mill_3axis' ? 12 : 40; // Ø12 mm dao phay hoặc Ø40 mm phôi tiện
  const vcMmin = (Math.PI * toolD * nRpm) / 1000;

  const segs = GCODE_MILL.length - 1;
  const fIdx = p * segs, idx = Math.min(segs - 1, Math.floor(fIdx)), u = fIdx - idx;
  const a = GCODE_MILL[idx], b = GCODE_MILL[idx + 1];
  let xMm = a.x + (b.x - a.x) * u, yMm = a.y + (b.y - a.y) * u, zMm = a.z + (b.z - a.z) * u;
  if (b.arc) {
    // Cung tròn G02 từ (30, 20) sang (-30, 20) qua đỉnh vòm +Y
    const ang = (1 - u) * 0 + u * Math.PI;
    xMm = Math.cos(ang) * 30;
    yMm = 20 + Math.sin(ang) * 12;
  }
  const activeIdx = u > 0.12 ? idx + 1 : idx;
  const blk = GCODE_MILL[activeIdx];
  const cutting = zMm < 0 && !blk.rapid;
  const coolantOn = S.coolantOn !== false && activeIdx >= 2 && activeIdx <= 6;
  const mrrCm3Min = cutting ? (12 * 6 * feedRate) / 1000 : 0;
  // Tiện CNC (H7.1–7.6): bàn dao Z chạy từ +55 mm về -35 mm, bàn dao ngang X ăn bậc Ø44 -> Ø32 -> Ø24
  const latheZmm = 48 - p * 86;
  const latheXmm = p < 0.18 ? 26 : p < 0.55 ? 20 : 16;
  const turretSlot = p < 0.55 ? 1 : p < 0.85 ? 3 : 5;

  return {
    mode, nRpm, feedRate, toolD, vcMmin, activeIdx, blk,
    xMm, yMm, zMm, cutting, coolantOn, mrrCm3Min,
    latheZmm, latheXmm, turretSlot,
  };
}

// 3. Chuyên đề 3: Cắt lớp Bồi đắp 3D (Slicing) cho FDM (H10.3), SLA (H10.1) & SLS (H10.5).
export function computePrint3dState(S) {
  const mode = S.printMode || 'fdm', p = clamp(S.prog ?? 0.6, 0, 1);
  const layerHmm = clamp(S.layerHmm ?? 0.20, 0.05, 0.40);
  const totalLayers = 16;
  const exact = clamp(p * totalLayers, 0.25, totalLayers);
  const curLayer = Math.min(totalLayers, Math.max(1, Math.ceil(exact)));
  const layerU = exact >= totalLayers ? 1 : exact - Math.floor(exact);
  const builtHmm = curLayer * (48 / totalLayers); // mô hình cao quy chuẩn 48 mm

  const nozzleTempC = mode === 'fdm' ? clamp(S.nozzleTempC ?? 210, 180, 250) : mode === 'sls' ? 175 : 28;
  const speedMmS = clamp(S.printSpeed ?? 55, 20, 120);
  const estMin = Math.round(((4200 / layerHmm) / speedMmS) / 60 * (mode === 'sla' ? 0.82 : mode === 'sls' ? 1.15 : 1));
  const massG = +(18.5 * (exact / totalLayers) * (mode === 'sls' ? 2.4 : 1)).toFixed(1);

  // Tọa độ đầu in / gương quét chạy dọc vành bánh răng trong từng lớp
  const theta = layerU * Math.PI * 2;
  const rad = 0.036 * (0.72 + 0.28 * Math.cos(6 * theta) * 0.25);
  const headX = Math.cos(theta) * rad, headZ = Math.sin(theta) * rad;
  // Trong SLS (H10.5): 25% đầu mỗi lớp trục rải bột (6) lăn ngang từ trái sang phải, 75% sau tia laser (10) quét thiêu kết!
  const recoating = mode === 'sls' && layerU < 0.26 && exact < totalLayers;
  const recoaterU = recoating ? layerU / 0.26 : 0;

  return {
    mode, layerHmm, totalLayers, curLayer, layerU, exact, builtHmm,
    nozzleTempC, speedMmS, estMin, massG, headX, headZ, theta,
    recoating, recoaterU, needSupport: mode !== 'sls',
  };
}
