// Mô hình Toán học – Vật lý – Động học Phòng Lab số 9 (Chuyên đề CN11): Thủy lực Pascal & Slider-Crank cứng, Đòn bẩy H4.2a/b, G-code Phay 3 trục & Tiện X–Z, Slicer FDM/SLA/SLS.
import {GCODE_MILL, GCODE_LATHE} from './chuyende_db.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sstep = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-6, b - a), 0, 1); return t * t * (3 - 2 * t); };

export const HYD_GEOM = {colX: 0.010, colZ: 0, crankR: 0.020, sliderZ: 0.0175, link8Len: 0.068, pinY: 0.082, xl5A: [0.016, 0.028], xl5B: [0.029, -0.012], vaiY: 0.156, rBR: 0.0125, moNgam: 0.50, khepNgam: 0.0625};
// Ba xi-lanh chấp hành: hành trình đo thẳng từ hình học cơ cấu, nên số ghi trên màn hình đúng bằng quãng pít-tông đi trong mô hình
const G = HYD_GEOM;
const daiXl5 = (a) => Math.hypot(G.xl5B[0] * Math.cos(a) - G.xl5B[1] * Math.sin(a) - G.xl5A[0], G.vaiY + G.xl5B[0] * Math.sin(a) + G.xl5B[1] * Math.cos(a) - G.xl5A[1]);
const viTriTruot = (yaw) => { const cx = G.colX + G.crankR * Math.sin(yaw), cz = G.crankR * Math.cos(yaw); return [cx, cz, cx - Math.sqrt(G.link8Len ** 2 - (cz - G.sliderZ) ** 2)]; };
export const pedalWaveFromProg = (p) => (p < 0.48 ? sstep(0.06, 0.42, p) : 1 - sstep(0.54, 0.90, p));

// 1. Chuyên đề 1: 1A Tay gắp thủy lực Pascal (KNTT Bài 4 H4.1–4.4) & 1B Dụng cụ sát khuẩn đạp chân (Cánh Diều Bài 4 H4.1–4.3).
export function computeProjectState(S) {
  const mode = S.projMode || 'hyd_arm', p = clamp(S.prog ?? 0.4, 0, 1);
  // Định luật Pascal: D1 = 14 mm cố định, D2 = D1 * ratioD => A2/A1 = ratioD^2; s1 = s2 * gain => A1 * s1 === A2 * s2 tuyệt đối!
  const ratioD = clamp(S.cylRatio ?? 1.4, 1.0, 2.0);
  const D1 = 14, D2 = +(D1 * ratioD).toFixed(1);
  const A1 = Math.PI * (D1 / 2) ** 2, A2 = Math.PI * (D2 / 2) ** 2, gain = A2 / A1;
  const F1 = clamp(S.handForceN ?? 18, 8, 45), F2 = F1 * gain;
  const pKpa = (F1 / (A1 * 1e-6)) / 1000;

  // Chu trình khép kín: hạ đón, khép ngàm, nâng, xoay 54°, hạ và nhả lon, nâng tay rồi xoay về vị trí đầu
  const liftU = p < 0.20 ? 1 - sstep(0.02, 0.18, p) * 0.85
    : p < 0.36 ? 0.15
      : p < 0.54 ? 0.15 + sstep(0.36, 0.52, p) * 0.80
        : p < 0.76 ? 0.95
          : p < 0.86 ? 0.95 - sstep(0.76, 0.84, p) * 0.80 : 0.15 + sstep(0.89, 0.94, p) * 0.85;
  const gripU = p < 0.18 ? 0 : p < 0.34 ? sstep(0.18, 0.32, p) : p < 0.85 ? 1 : 1 - sstep(0.85, 0.89, p);
  const rotU = p < 0.52 ? 0 : p < 0.76 ? sstep(0.52, 0.74, p) : p < 0.93 ? 1 : 1 - sstep(0.93, 0.995, p);
  const holdCan = p >= 0.32 && p <= 0.85, placedCan = p > 0.85;

  // Hành trình s2 < 20 mm => ngay cả ở gain = 4,00× (D2/D1 = 2,0), s1 vẫn nằm trọn trong lòng ống chủ động 96 mm
  const armPitch = -0.33 + liftU * 0.65;
  const colYaw = -0.46 + rotU * 0.94; // ~54°
  // Tay quay – con trượt (H4.3): khoảng cách từ chốt tay quay tới con trượt luôn đúng bằng thanh truyền L8 = 68 mm
  const [crankX, crankZ, sliderX] = viTriTruot(colYaw);
  // Thanh răng (7) – bánh răng (H4.2): bánh răng lăn không trượt, góc quay = quãng thanh răng đi / bán kính vòng chia
  const pinionR = G.rBR, jawAngle = G.moNgam - gripU * (G.moNgam - G.khepNgam), rackShiftM = (G.moNgam - jawAngle) * pinionR;
  const s2LiftMm = (daiXl5(armPitch) - daiXl5(-0.33)) * 1000, s1LiftMm = s2LiftMm * gain;
  const s2GripMm = rackShiftM * 1000, s1GripMm = s2GripMm * gain;
  const s2RotMm = (sliderX - viTriTruot(-0.46)[2]) * 1000, s1RotMm = s2RotMm * gain;
  const jawOpenMm = 2 * (21 - 7 * Math.cos(jawAngle) + 40 * Math.sin(jawAngle)); // khoảng hở giữa hai má cao su, đo tại chỗ kẹp lon
  const phaseName = p < 0.20 ? '1. Hạ cánh tay đón vật' : p < 0.36 ? '2. Thanh răng đẩy hai ngàm khép' : p < 0.54 ? '3. Xi-lanh (5) nâng vật lên cao' : p < 0.76 ? '4. Tay quay – con trượt (6,8) xoay cột (1)' : p < 0.89 ? '5. Hạ & Mở ngàm đặt vật đích' : '6. Nâng tay, xoay về vị trí đầu';

  // Chế độ 1B: Dụng cụ sát khuẩn đạp chân — thống nhất 1 nguồn dữ liệu duy nhất từ pedalPct (khi auto, main.js cập nhật pedalPct đồng bộ 1:1!)
  const leverMode = S.pedalLink === 'lever';
  const pctVal = S.pedalPct !== undefined ? S.pedalPct : Math.round(pedalWaveFromProg(p) * 100);
  const pedIn = clamp(pctVal / 100, 0, 1);
  const pedalDropMm = pedIn * 36;
  const leverage = leverMode ? 1.46 : 1.0; // H4.2a tỉ số tay đòn l1/l2 = 82/56 = 1.464
  const rodDropMm = leverMode ? pedalDropMm / leverage : pedalDropMm; // ở H4.2a thanh sau đi LÊN rodDropMm và mũi đòn bẩy trên ép XUỐNG rodDropMm
  const springForceN = 14 + pedalDropMm * 0.85;
  const footForceN = springForceN / leverage;
  const sprayOn = rodDropMm >= 16.5;

  return {
    mode, ratioD, D1, D2, A1, A2, gain, F1, F2, pKpa,
    liftU, gripU, rotU, holdCan, placedCan,
    s1LiftMm, s2LiftMm, s1GripMm, s2GripMm, s1RotMm, s2RotMm,
    volMasterMm3: A1 * s1LiftMm, volSlaveMm3: A2 * s2LiftMm,
    armPitch, colYaw, crankX, crankZ, sliderX, rackShiftM, pinionR, jawAngle, jawOpenMm, phaseName,
    leverMode, pedIn, pedalPct: Math.round(pedIn * 100), pedalDropMm, rodDropMm, leverage, springForceN, footForceN, sprayOn,
  };
}

// 2. Chuyên đề 2: Nội suy riêng biệt Phay CNC 3 trục (X–Y–Z) và Tiện CNC 2 trục (X–Z, G95, bóc phôi trục bậc 40 lát).
// Cung G03 X-30 Y14 R50 từ (30, 14): tâm (0, -26), đỉnh vòm Y = 24, ngược chiều kim đồng hồ nhìn từ trên xuống.
export const MILL_ARC = {cx: 0, cy: -26, r: 50, a0: Math.atan2(40, 30), a1: Math.atan2(40, -30)};
export function millArcPoint(u) {
  const a = MILL_ARC.a0 + (MILL_ARC.a1 - MILL_ARC.a0) * u;
  return [MILL_ARC.cx + Math.cos(a) * MILL_ARC.r, MILL_ARC.cy + Math.sin(a) * MILL_ARC.r, a + Math.PI / 2];
}

export function computeCncState(S) {
  const mode = S.cncMode || 'mill_3axis', p = clamp(S.prog ?? 0.45, 0, 1);
  const nRpm = clamp(S.spindleRpm ?? 2400, 600, 6000);
  const feedK = clamp(S.feedPct ?? 100, 50, 150) / 100; // núm chỉnh tiến dao trên bảng máy: nhân với F trong chương trình
  const theoS = (L) => L.map((g) => ({...g, cmd: g.cmd.replace(/\bS\d+/, `S${nRpm}`)})); // chỉnh n là sửa số S trong chương trình

  if (mode !== 'lathe_revolve') {
    const prog = theoS(GCODE_MILL), segs = prog.length - 1, fIdx = p * segs, idx = Math.min(segs - 1, Math.floor(fIdx)), u = fIdx - idx;
    const a = GCODE_MILL[idx], b = GCODE_MILL[idx + 1];
    let xMm = a.x + (b.x - a.x) * u, yMm = a.y + (b.y - a.y) * u, zMm = a.z + (b.z - a.z) * u;
    if (b.arc) {
      [xMm, yMm] = millArcPoint(u);
    }
    const activeIdx = u > 0.004 ? idx + 1 : idx, blk = prog[activeIdx], feedRate = Math.round((+(blk.cmd.match(/F([\d.]+)/)?.[1] || 0)) * feedK);
    const toolD = 12; // T02 ở N80 chỉ gọi dao chờ trong ổ tích, trục chính vẫn kẹp dao Ø12 vì chưa có M06
    const vcMmin = (Math.PI * toolD * nRpm) / 1000;
    const cutting = zMm <= -0.5 && !blk.rapid;
    const coolantOn = S.coolantOn !== false && activeIdx >= 2 && activeIdx <= 6;
    // Tiến độ bóc phôi phay rãnh (0..1 dọc theo 3 đoạn cắt N50, N60, N70 tương ứng fIdx từ 3.0 -> 6.0)
    const cutFrac = clamp((fIdx - 3) / 3, 0, 1);
    const mrrCm3Min = cutting ? (toolD * 6 * feedRate) / 1000 : 0;
    // Thay dao trong lệnh N20: tay đôi vào kẹp hai dao, hạ rút dao, xoay 180° đổi chỗ, nâng cắm dao, tay về chỗ chờ
    const v = clamp((fIdx - 0.15) / 0.80, 0, 1);
    const atcSwing = 0.5 * sstep(0, 0.18, v) + sstep(0.34, 0.62, v) + 0.5 * sstep(0.82, 1, v), atcHa = sstep(0.20, 0.34, v) - sstep(0.62, 0.78, v), atcCam = v >= 0.19 && v < 0.79, daThay = v >= 0.79;
    const oDao = sstep(6.1, 6.8, fIdx); // ổ tích xoay đưa dao T02 tới vị trí chờ khi gọi T02 ở N80
    return {
      mode, progList: prog, quay: daThay && p < 0.995, nRpm, feedRate, toolD, vcMmin, activeIdx, blk,
      xMm, yMm, zMm, cutting, coolantOn, cutFrac, mrrCm3Min, atcSwing, atcHa, atcCam, daThay, oDao,
      latheZmm: 0, latheXdiaMm: 48, latheRmm: 24, turretSlot: 1, feedPerRev: 0.2, sliceRadiiMm: [],
    };
  }

  // CHẾ ĐỘ 2B: MÁY TIỆN CNC 2 TRỤC X–Z (0% trục Y!)
  const prog = theoS(GCODE_LATHE), segs = prog.length - 1, fIdx = p * segs, idx = Math.min(segs - 1, Math.floor(fIdx)), u0 = fIdx - idx;
  const a = GCODE_LATHE[idx], b = GCODE_LATHE[idx + 1];
  // Khối lệnh có đổi dao: đầu rơ-vôn-ve quay xong ở điểm an toàn rồi bàn dao mới chạy
  const doiDao = a.slot !== b.slot, u = doiDao ? clamp((u0 - 0.36) / 0.64, 0, 1) : u0, turretPos = a.slot + (b.slot - a.slot) * (doiDao ? sstep(0.02, 0.34, u0) : 0);
  const latheXdiaMm = a.xDia + (b.xDia - a.xDia) * u;
  const latheZmm = a.z + (b.z - a.z) * u;
  const latheRmm = latheXdiaMm * 0.5;
  const activeIdx = u0 > 0.004 ? idx + 1 : idx, blk = prog[activeIdx];
  const turretSlot = blk.slot;
  const dVc = blk.pass === 2 ? 36 : blk.pass === 3 ? Math.min(36, latheXdiaMm) : fIdx < 3 ? 48 : 36; // tốc độ cắt tính theo đường kính phôi tại chỗ cắt, không theo toạ độ dao ở ngoài
  const vcMmin = (Math.PI * dVc * nRpm) / 1000;
  const cutting = !blk.rapid && latheZmm <= 0.5 && latheXdiaMm < (blk.pass === 3 ? 24.5 : 47.5);
  const coolantOn = S.coolantOn !== false && activeIdx >= 1 && activeIdx <= 10;
  const feedPerRev = +((blk.fRev || 0) * feedK).toFixed(3), feedRate = Math.round(feedPerRev * nRpm);
  // Tính bán kính thực tế (mm) của 40 lát phôi tròn xoay dọc Z ∈ [-72..0 mm] sau các lượt dao tiện đi qua!
  const zPass1 = fIdx <= 2 ? 2 : fIdx < 3 ? 2 + (-68 - 2) * (fIdx - 2) : -68;
  const zPass2 = fIdx <= 5 ? 2 : fIdx < 6 ? 1 + (-34 - 1) * (fIdx - 5) : -34;
  const grooveR = 20 - 10 * clamp(fIdx - 8, 0, 1); // dao #5 đi từ X40 (R20) xuống X20 (R10) trong lệnh N100
  const sliceRadiiMm = Array.from({length: 40}, (_, i) => {
    const zSlice = -72 + (i + 0.5) * (72 / 40); // từ -71.1 mm (gần mâm cặp) đến -0.9 mm (mặt đầu phải Z=0)
    let r = 24; // phôi thô Ø48 mm (R = 24 mm)
    if (zSlice >= zPass1) r = Math.min(r, 18); // lượt thô T0101 tiện xuống Ø36 mm (R = 18 mm)
    if (zSlice >= zPass2) r = Math.min(r, 12); // lượt tinh T0303 tiện bậc xuống Ø24 mm (R = 12 mm)
    if (zSlice > -34 && zSlice < -30 && fIdx > 8) r = Math.min(r, grooveR); // T0505 chích rãnh Ø20 mm
    return r;
  });
  const mrrCm3Min = cutting ? (Math.PI * (dVc - 6) * 6 * feedPerRev * nRpm) / 1000 : 0; // π·D trung bình·chiều sâu 6 mm·f·n
  return {
    mode, progList: prog, quay: activeIdx >= 1 && p < 0.995, nRpm, feedRate, toolD: +latheXdiaMm.toFixed(1), vcMmin, activeIdx, blk,
    xMm: latheXdiaMm, yMm: null, zMm: latheZmm, cutting, coolantOn, cutFrac: clamp(fIdx / segs, 0, 1), mrrCm3Min, atcSwing: 0,
    latheZmm, latheXdiaMm, latheRmm, turretSlot, turretPos, feedPerRev, sliceRadiiMm,
  };
}

export const LAYER_RANGE = {fdm: [0.10, 0.30, 0.20], sla: [0.03, 0.10, 0.05], sls: [0.08, 0.15, 0.10]}; // chiều dày lớp thường dùng của từng công nghệ, mm
export const gioPhut = (m) => (m < 60 ? `${m} phút` : `${Math.floor(m / 60)} giờ ${m % 60} phút`);
// 3. Chuyên đề 3: Cắt lớp Slicer In 3D (Brim + Wall + Infill %) cho FDM (H10.3), SLA (H10.1 dao gạt + Galvo) & SLS (H10.5 trục rải + Galvo).
export function computePrint3dState(S) {
  const mode = S.printMode || 'fdm', p = clamp(S.prog ?? 0.6, 0, 1);
  const [hMin, hMax, hChuan] = LAYER_RANGE[mode], layerHmm = clamp(S.layerHmm ?? hChuan, hMin, hMax);
  const infillPct = mode === 'fdm' ? clamp(S.infillPct ?? 40, 20, 100) : 100; // SLA, SLS quét đặc cả tiết diện, không có lưới điền đầy
  const totalLayers = 16;
  const exact = clamp(p * totalLayers, 0.15, totalLayers);
  const curLayer = Math.min(totalLayers, Math.max(1, Math.ceil(exact)));
  const layerU = exact >= totalLayers ? 1 : exact - Math.floor(exact);
  const builtHmm = curLayer * (48 / totalLayers);

  const nozzleTempC = mode === 'fdm' ? clamp(S.nozzleTempC ?? 210, 180, 250) : mode === 'sls' ? 175 : 28;
  const bedTempC = mode === 'fdm' ? 55 : mode === 'sls' ? 165 : 28;
  // Vật in thật cao 48 mm, thể tích đặc 86,5 cm³. Hình 3D gộp còn 16 lớp cho dễ nhìn, số lớp thật = 48 / Δh.
  const speedMmS = clamp(S.printSpeed ?? 55, 20, 120), realLayers = Math.round(48 / layerHmm), V = 86.5;
  const vol = mode === 'fdm' ? V * (0.25 + 0.75 * infillPct / 100) : V, dienTich = (V * 1000) / 48; // vỏ ngoài chiếm khoảng 25% thể tích
  const quetMs = mode === 'sla' ? speedMmS * 25 : mode === 'sls' ? speedMmS * 40 : speedMmS; // laser quét nhanh hơn đầu đùn hàng chục lần
  const giay = mode === 'fdm' ? (vol * 1000 / (0.45 * layerHmm * speedMmS)) * 1.1 : realLayers * (dienTich / ((mode === 'sla' ? 0.10 : 0.25) * quetMs) + (mode === 'sla' ? 9 : 12));
  const estMin = Math.round(giay / 60), massG = Math.round(vol * (mode === 'fdm' ? 1.24 : mode === 'sla' ? 1.15 : 0.95));

  // Cả SLA (dao gạt số 4) và SLS (trục rải bột số 6) đều có Pha 1 (24% đầu mỗi lớp) phủ vật liệu mới, khi đó Laser NGẮT!
  const recoating = (mode === 'sla' || mode === 'sls') && layerU < 0.24 && exact < totalLayers;
  const recoaterU = recoating ? layerU / 0.24 : 0;
  const depU = mode === 'fdm' ? layerU : recoating ? 0 : clamp((layerU - 0.24) / 0.76, 0, 1);

  // Quỹ đạo trong mỗi lớp: 72% đầu chạy đường viền thành ngoài (Outer Wall), 28% sau chạy đường zig-zag điền đầy lõi (Infill)!
  const rPart = curLayer <= 4 ? 0.040 : curLayer <= 11 ? 0.027 : 0.036;
  let headX = 0, headZ = 0, scanningWall = true;
  if (depU <= 0.72) {
    const th = (depU / 0.72) * Math.PI * 2;
    const r = rPart * (0.92 + 0.08 * Math.cos(10 * th));
    headX = Math.cos(th) * r; headZ = Math.sin(th) * r;
  } else {
    scanningWall = false;
    const iu = (depU - 0.72) / 0.28, zig = Math.sin(iu * Math.PI * 6);
    headX = zig * rPart * 0.58; headZ = (-0.5 + iu) * rPart * 1.10;
  }

  return {
    mode, layerHmm, infillPct, totalLayers, curLayer, layerU, depU, exact, builtHmm,
    nozzleTempC, bedTempC, speedMmS, quetMs, realLayers, estMin, massG, headX, headZ, rPart, scanningWall,
    recoating, recoaterU, laserOn: !recoating && depU > 0.01, needSupport: mode !== 'sls',
  };
}
