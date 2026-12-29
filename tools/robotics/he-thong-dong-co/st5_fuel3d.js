// Trạm 5 (3D Cutaway CAD Công nghiệp): Bài 20 (H20.5–7 & CD H21.1–4) — ECU gá trụ nối dây thật, lọc & thùng cắt bổ viền đỏ.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {computeFuelAndIgnMetrics, nangXupap, VX4} from './thermo_sim.js';
import {Y0, tagPart, latY, makeCutHousing, makeFlange, makePipe, makeFlowStream, makePiston, makeConRod, makePoppetValve, makeHelix, makeCrankThrow, poseSliderCrank} from './cad_parts.js';

export function buildFuelStation() {
  // Một xi lanh 4 kì cắt mở dùng chung cho chế hoà khí và phun xăng: khuỷu, thanh truyền, pít-tông, xupap nạp đúng pha
  const RX = 0.015, LX = 0.048, YX = Y0 + 0.044, NX = 0.006;
  const daiO = (cha, x) => { const kh = makeCrankThrow(RX, 0.020); cha.add(kh); for (const z of [-0.022, 0.022]) { const t = new THREE.Mesh(rbox(0.020, 0.042, 0.008, 0.002), MAT.anod('#475569')); t.position.set(x, Y0 + 0.033, z); t.userData.keepXray = true; cha.add(t); } return kh; };
  const chayXl = (deg, x, kh, rod, pis, van, yDong, lx, yNap) => { poseSliderCrank((deg * Math.PI) / 180, RX, LX, YX, 0, kh, rod, pis); kh.position.set(x, YX, 0); rod.position.x += x; pis.position.x = x; const k = nangXupap(deg, VX4.nap); van.position.y = yDong - k * NX; lx.scale.y = (van.position.y + 0.0365 - yNap) / 0.022; return k; };
  const g = new THREE.Group(), carbGrp = new THREE.Group(), comGrp = new THREE.Group(), efiSub = new THREE.Group(), crSub = new THREE.Group();

  // ================= 1. BỘ CHẾ HÒA KHÍ VENTURI (Hình 20.5 & CD H21.1) =================
  const cBase = new THREE.Mesh(rbox(0.60, 0.014, 0.16, 0.004), MAT.dark()); cBase.position.set(0, Y0 + 0.007, 0); carbGrp.add(cBase);
  const cTankCut = makeCutHousing(0.088, 0.092, 0.095, 0.005, MAT.anod('#475569'), true); cTankCut.position.set(-0.24, Y0 + 0.060, 0);
  const cTankF = new THREE.Mesh(rbox(0.074, 0.052, 0.078, 0.003), MAT.glossy('#f59e0b')); cTankF.position.set(-0.24, Y0 + 0.044, 0); cTankF.userData.keepXray = true;
  const cFlt2 = latY([[0.015, 0], [0.018, 0], [0.018, 0.048], [0.015, 0.048]], 18, Math.PI * 0.22, Math.PI * 1.56, MAT.anod('#c2410c')); cFlt2.position.set(-0.165, Y0 + 0.032, 0);
  const cPump = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.044, 16), MAT.steel()); cPump.position.set(-0.11, Y0 + 0.042, 0);
  const fPost = new THREE.Mesh(rbox(0.088, 0.022, 0.074, 0.004), MAT.anod('#334155')); fPost.position.set(-0.025, Y0 + 0.024, 0);
  const fBowlCut = makeCutHousing(0.100, 0.096, 0.084, 0.005, MAT.anod('#475569'), true); fBowlCut.position.set(-0.025, Y0 + 0.082, 0);
  const fuelLvl = new THREE.Mesh(rbox(0.086, 0.048, 0.070, 0.003), MAT.glossy('#eab308')); fuelLvl.position.set(-0.025, Y0 + 0.060, 0); fuelLvl.userData.keepXray = true;
  const floatBall = new THREE.Mesh(new THREE.SphereGeometry(0.021, 16, 12), MAT.glossy('#f97316')); floatBall.position.set(-0.025, Y0 + 0.088, 0); floatBall.userData.keepXray = true;
  const needleV = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.022, 12), MAT.gold()); needleV.position.set(-0.025, Y0 + 0.116, 0);

  const airClean = latY([[0.046, 0], [0.050, 0], [0.050, 0.024], [0.046, 0.024]], 24, Math.PI * 0.2, Math.PI * 1.58, MAT.anod('#334155')); airClean.position.set(0.115, Y0 + 0.208, 0);
  const venturi = latY([[0.040, 0], [0.040, 0.028], [0.018, 0.074], [0.018, 0.090], [0.040, 0.138], [0.040, 0.160]], 32, Math.PI * 0.18, Math.PI * 1.62, MAT.alu());
  venturi.position.set(0.115, Y0 + 0.048, 0);
  const vStand = new THREE.Mesh(rbox(0.068, 0.036, 0.068, 0.004), MAT.dark()); vStand.position.set(0.115, Y0 + 0.032, 0);
  const throttle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.004, 20), MAT.plastic('#dc2626')); throttle.position.set(0.115, Y0 + 0.066, 0); throttle.userData.keepXray = true;
  const thShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.076, 10), MAT.gold()); thShaft.rotation.x = Math.PI / 2; thShaft.position.set(0.115, Y0 + 0.066, 0);

  const cCyl = latY([[0.032, 0], [0.038, 0], [0.038, 0.060], [0.032, 0.060]], 26, Math.PI * 0.18, Math.PI * 1.62, MAT.steel()); cCyl.position.set(0.245, Y0 + 0.075, 0);
  const cHead = new THREE.Mesh(rbox(0.092, 0.022, 0.082, 0.004), MAT.alu()); cHead.position.set(0.245, Y0 + 0.146, -0.01);
  const cValve = makePoppetValve(0.011, 0.044, '#16a34a'); cValve.position.set(0.232, Y0 + 0.1355, 0);
  const cSpr = makeHelix(0.007, 0.0014, 4, 0.022, MAT.steel()); cSpr.position.set(0.232, Y0 + 0.157, 0);
  const cPis = makePiston({r: 0.030, h: 0.034}); cPis.position.set(0.245, Y0 + 0.074, 0);
  const cRod = makeConRod(LX, 0.010, 0.007, 0.007), cKh = daiO(carbGrp, 0.245);
  const pJet = makePipe([[-0.025, Y0 + 0.056, 0], [0.055, Y0 + 0.092, 0], [0.112, Y0 + 0.130, 0]], 0.0055, MAT.gold());
  const pAirV = makePipe([[0.115, Y0 + 0.226, 0], [0.115, Y0 + 0.130, 0], [0.115, Y0 + 0.052, 0], [0.19, Y0 + 0.095, 0], [0.232, Y0 + 0.128, 0]], 0.005, MAT.anod('#0284c7'));
  const pCarbIn = makePipe([[-0.24, Y0 + 0.052, 0], [-0.165, Y0 + 0.052, 0], [-0.11, Y0 + 0.052, 0], [-0.025, Y0 + 0.082, 0]], 0.005, MAT.gold());
  const fAirV = makeFlowStream(pAirV.curve, 14, 0.0046, '#38bdf8'), fJetV = makeFlowStream(pJet.curve, 10, 0.0040, '#fde047');
  carbGrp.add(cTankCut, cTankF, cFlt2, cPump, fPost, fBowlCut, fuelLvl, floatBall, needleV, airClean, venturi, vStand, throttle, thShaft, cCyl, cHead, cValve, cSpr, cPis, cRod, pJet.mesh, pAirV.mesh, pCarbIn.mesh, fAirV.mesh, fJetV.mesh);
  tagPart(carbGrp, 'carb_venturi', 'prog');

  // ================= 2. THÙNG – LỌC THÔ/TINH – BƠM CHUYỂN – ECU GÁ TRỤ NỐI DÂY THẬT =================
  const fBase = new THREE.Mesh(rbox(0.68, 0.014, 0.16, 0.004), MAT.dark()); fBase.position.set(0, Y0 + 0.007, 0); comGrp.add(fBase);
  const tCut = makeCutHousing(0.105, 0.105, 0.120, 0.005, MAT.anod('#334155'), true); tCut.position.set(-0.27, Y0 + 0.068, 0);
  const fuelFluid = new THREE.Mesh(rbox(0.090, 0.062, 0.102, 0.003), MAT.glossy('#f59e0b')); fuelFluid.position.set(-0.27, Y0 + 0.050, 0); fuelFluid.userData.keepXray = true;
  const fltCoarse = latY([[0.022, 0], [0.025, 0], [0.025, 0.070], [0.022, 0.070]], 22, Math.PI * 0.2, Math.PI * 1.6, MAT.anod('#b45309')); fltCoarse.position.set(-0.175, Y0 + 0.022, 0);
  const pumpTrans = new THREE.Mesh(rbox(0.056, 0.058, 0.056, 0.005), MAT.steel()); pumpTrans.position.set(-0.105, Y0 + 0.044, 0);
  const fltFine = latY([[0.022, 0], [0.025, 0], [0.025, 0.076], [0.022, 0.076]], 22, Math.PI * 0.2, Math.PI * 1.6, MAT.anod('#0369a1')); fltFine.position.set(-0.035, Y0 + 0.022, 0);
  // ECU gắn cứng trên trụ giá thép + Cáp tín hiệu nối xuống bơm/vòi phun
  const ecuPost = new THREE.Mesh(rbox(0.014, 0.18, 0.016, 0.003), MAT.steel()); ecuPost.position.set(-0.08, Y0 + 0.104, -0.052);
  const ecuFoot = makeFlange(0.022, 0.006, 4, MAT.steel()); ecuFoot.position.set(-0.08, Y0 + 0.016, -0.052);
  const ecuBox = new THREE.Mesh(rbox(0.095, 0.072, 0.024, 0.005), MAT.pcb('#1e293b')); ecuBox.position.set(-0.08, Y0 + 0.205, -0.048);
  const ecuLed = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 12, 10), new THREE.MeshStandardMaterial({color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.6}));
  ecuLed.position.set(-0.045, Y0 + 0.222, -0.034); ecuLed.userData.keepXray = true;
  const ecuWire = makePipe([[-0.035, Y0 + 0.185, -0.045], [0.04, Y0 + 0.165, -0.038], [0.15, Y0 + 0.165, -0.02]], 0.003, MAT.plastic('#7c3aed'), 18);
  const pLow = makePipe([[-0.27, Y0 + 0.054, 0], [-0.175, Y0 + 0.054, 0], [-0.105, Y0 + 0.054, 0], [-0.035, Y0 + 0.054, 0], [0.035, Y0 + 0.068, 0]], 0.006, MAT.gold());
  const fLow = makeFlowStream(pLow.curve, 14, 0.0042, '#fde047');
  comGrp.add(tCut, fuelFluid, fltCoarse, pumpTrans, fltFine, ecuPost, ecuFoot, ecuBox, ecuLed, ecuWire.mesh, pLow.mesh, fLow.mesh);
  tagPart(comGrp, 'common_rail'); tagPart(ecuBox, 'efi_ecu');
  const chung = [tCut, fuelFluid, fltCoarse, pumpTrans, pLow.mesh]; // dùng chung cho xăng và diesel, nên hồ sơ chi tiết phải đổi theo loại nhiên liệu

  // ---- 2A. DIESEL COMMON RAIL (Bơm cao áp -> Rail -> Van điều áp -> 4 Vòi phun & 4 Xi lanh cắt bổ) ----
  const hpPump = new THREE.Mesh(rbox(0.068, 0.078, 0.068, 0.005), MAT.anod('#475569')); hpPump.position.set(0.045, Y0 + 0.054, 0);
  const rail5 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.24, 18), MAT.alu()); rail5.rotation.z = Math.PI / 2; rail5.position.set(0.20, Y0 + 0.200, 0);
  const railPost = new THREE.Mesh(rbox(0.012, 0.062, 0.012, 0.002), MAT.steel()); railPost.position.set(0.11, Y0 + 0.165, -0.018);
  const reg6 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.030, 14), MAT.gold()); reg6.rotation.z = Math.PI / 2; reg6.position.set(0.328, Y0 + 0.200, 0);
  crSub.add(hpPump, rail5, railPost, reg6);
  const crSprays = [-0.09, -0.03, 0.03, 0.09].map((dx, i) => {
    const cx = 0.20 + dx;
    const cyl = latY([[0.020, 0], [0.025, 0], [0.025, 0.098], [0.020, 0.098]], 22, Math.PI * 0.20, Math.PI * 1.60, MAT.steel());
    cyl.position.set(cx, Y0 + 0.018, 0);
    const ps = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.024, 16), MAT.anod('#e2e8f0')); ps.position.set(cx, Y0 + 0.052, 0); ps.userData.keepXray = true;
    const inj = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.004, 0.045, 12), MAT.gold()); inj.position.set(cx, Y0 + 0.142, 0);
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.030, 12), new THREE.MeshBasicMaterial({color: '#fb923c', transparent: true, opacity: 0.9}));
    sp.position.set(cx, Y0 + 0.104, 0); sp.userData.keepXray = true;
    const ln = makePipe([[cx, Y0 + 0.200, 0], [cx, Y0 + 0.162, 0]], 0.0032, MAT.steel(), 8);
    crSub.add(cyl, ps, inj, sp, ln.mesh); return {ps, sp, cx, ord: [0, 3, 1, 2][i]}; // thứ tự nổ 1–3–4–2: XL1 nổ đầu, XL3 thứ hai, XL4 thứ ba, XL2 cuối
  });
  const pCrHi = makePipe([[0.045, Y0 + 0.092, 0], [0.065, Y0 + 0.200, 0], [0.31, Y0 + 0.200, 0]], 0.0055, MAT.anod('#dc2626'));
  const pCrRet = makePipe([[0.328, Y0 + 0.200, -0.02], [0.16, Y0 + 0.240, -0.03], [-0.27, Y0 + 0.120, -0.03]], 0.0045, MAT.anod('#16a34a'));
  const fCrHi = makeFlowStream(pCrHi.curve, 12, 0.0042, '#fca5a5'), fCrRet = makeFlowStream(pCrRet.curve, 12, 0.0036, '#86efac');
  crSub.add(pCrHi.mesh, pCrRet.mesh, fCrHi.mesh, fCrRet.mesh); tagPart(crSub, 'common_rail');

  // ---- 2B. PHUN XĂNG EFI (Đủ giá đỡ Lọc khí/Ổn áp + ống xăng nối thông lên Vòi phun) ----
  const airPost = new THREE.Mesh(rbox(0.014, 0.145, 0.016, 0.003), MAT.steel()); airPost.position.set(0.045, Y0 + 0.086, 0);
  const airFilter = new THREE.Mesh(rbox(0.070, 0.064, 0.086, 0.006), MAT.anod('#334155')); airFilter.position.set(0.045, Y0 + 0.172, 0);
  const regPost = new THREE.Mesh(rbox(0.010, 0.095, 0.010, 0.002), MAT.steel()); regPost.position.set(0.11, Y0 + 0.062, 0);
  const efiReg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.032, 16), MAT.gold()); efiReg.position.set(0.11, Y0 + 0.116, 0);
  const efiCyl = latY([[0.032, 0], [0.038, 0], [0.038, 0.060], [0.032, 0.060]], 26, Math.PI * 0.18, Math.PI * 1.62, MAT.steel()); efiCyl.position.set(0.24, Y0 + 0.076, 0);
  const efiHead = new THREE.Mesh(rbox(0.095, 0.024, 0.084, 0.004), MAT.alu()); efiHead.position.set(0.24, Y0 + 0.148, -0.01);
  const efiValve = makePoppetValve(0.011, 0.044, '#16a34a'); efiValve.position.set(0.228, Y0 + 0.1365, 0); const eSpr = makeHelix(0.007, 0.0014, 4, 0.022, MAT.steel()); eSpr.position.set(0.228, Y0 + 0.160, 0);
  const efiPis = makePiston({r: 0.030, h: 0.034}); const eRod = makeConRod(LX, 0.010, 0.007, 0.007), eKh = daiO(efiSub, 0.24); efiSub.add(eRod, eSpr);
  const efiInj = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.005, 0.042, 14), MAT.anod('#0284c7')); efiInj.position.set(0.158, Y0 + 0.162, 0); efiInj.rotation.z = -0.68;
  const efiSpray = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.046, 14), new THREE.MeshBasicMaterial({color: '#38bdf8', transparent: true, opacity: 0.85}));
  efiSpray.position.set(0.185, Y0 + 0.142, 0); efiSpray.rotation.z = -0.68; efiSpray.userData.keepXray = true;
  const pEfiFeed = makePipe([[0.030, Y0 + 0.068, 0], [0.075, Y0 + 0.082, 0.022], [0.11, Y0 + 0.116, 0], [0.145, Y0 + 0.175, 0]], 0.005, MAT.gold());
  const pEfiAir = makePipe([[0.07, Y0 + 0.172, 0], [0.16, Y0 + 0.148, 0], [0.228, Y0 + 0.130, 0]], 0.011, MAT.anod('#0284c7'));
  const pEfiRet = makePipe([[0.11, Y0 + 0.128, -0.02], [0.02, Y0 + 0.175, -0.03], [-0.27, Y0 + 0.120, -0.03]], 0.0045, MAT.anod('#16a34a'));
  const fEfiAir = makeFlowStream(pEfiAir.curve, 12, 0.0046, '#7dd3fc'), fEfiFuel = makeFlowStream(pEfiFeed.curve, 10, 0.0038, '#fde047');
  efiSub.add(airPost, airFilter, regPost, efiReg, efiCyl, efiHead, efiValve, efiPis, efiInj, efiSpray, pEfiFeed.mesh, pEfiAir.mesh, pEfiRet.mesh, fEfiAir.mesh, fEfiFuel.mesh); tagPart(efiSub, 'efi_ecu');
  comGrp.add(crSub, efiSub); g.add(carbGrp, comGrp);

  g.userData = {crSprays, cPis, cRod, cKh, cValve, efiPis, eRod, eKh, efiValve, efiSpray, RX, LX, YX, Y0};
  function update(S, T) {
    const isCarb = S.fuelType === 'carb', isD = S.fuelType === 'diesel', sp = S.speed || 0.5, ph = (T * 0.72 * sp) % 1;
    carbGrp.visible = isCarb; comGrp.visible = !isCarb;
    if (isCarb) {
      const ld = (S.loadPct || 60) / 100, deg = ((T * 5 * sp * 180) / Math.PI) % 720;
      throttle.rotation.z = 0.22 + ld * 1.25; floatBall.position.y = Y0 + 0.088 + Math.sin(T * 3.5 * sp) * 0.004;
      const k = chayXl(deg, 0.245, cKh, cRod, cPis, cValve, Y0 + 0.1355, cSpr, Y0 + 0.157), kk = Math.sqrt(k); g.userData.deg = deg; g.userData.nap = k; // chỉ kì nạp, xupap nạp mở, mới có dòng khí qua họng và hút xăng
      fAirV.update(ph * 1.3, k > 0.02, '#7dd3fc', (0.8 + ld * 0.35) * kk); fJetV.update(ph * 1.3, k > 0.02, '#fde047', (0.8 + ld * 0.35) * kk); return;
    }
    const fm = computeFuelAndIgnMetrics(S); crSub.visible = isD; efiSub.visible = !isD; fltFine.visible = isD;
    chung.forEach((m) => m.traverse((x) => { x.userData.part = isD ? 'common_rail' : 'efi_ecu'; }));
    fltCoarse.position.x = S.swapFilters ? -0.035 : -0.175; fltFine.position.x = S.swapFilters ? -0.175 : -0.035;
    ecuLed.material.color.set(fm.cloggedInjector ? '#ef4444' : '#22c55e'); ecuLed.material.emissive.set(fm.cloggedInjector ? '#ef4444' : '#22c55e');
    fLow.update(ph, true, fm.cloggedInjector ? '#ef4444' : '#fde047', 1);
    if (isD) {
      const cyc = (T * 0.9 * sp) % 1;
      crSprays.forEach((c) => {
        const d = (((cyc * 4 - c.ord) % 4) + 4) % 4, fired = d < 0.17 || d > 3.93; // phun quanh ĐCT cuối kì nén: từ 12° trước tới 30° sau
        c.sp.visible = !fm.cloggedInjector && fired;
        c.ps.position.y = Y0 + 0.056 + Math.cos((cyc * 4 - c.ord) * Math.PI) * 0.014;
      });
      fCrHi.update(ph * 1.2, !fm.cloggedInjector, '#fca5a5', 1); fCrRet.update(ph * 0.9, true, '#86efac', 1);
    } else {
      const deg = ((T * 5 * sp * 180) / Math.PI) % 720, k = chayXl(deg, 0.24, eKh, eRod, efiPis, efiValve, Y0 + 0.1365, eSpr, Y0 + 0.160); g.userData.deg = deg; g.userData.nap = k;
      efiSpray.visible = (deg + 20) % 720 < 100; // phun ngay trước và đầu kì nạp, mỗi chu trình một lần
      fEfiAir.update(ph * 1.2, k > 0.02, '#7dd3fc', Math.sqrt(k)); fEfiFuel.update(ph * 1.1, true, '#fde047', 1);
    }
  }
  return {group: g, update};
}
