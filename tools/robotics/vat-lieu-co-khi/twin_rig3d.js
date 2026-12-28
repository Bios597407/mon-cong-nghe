// Cụm 5 trạm thí nghiệm 3D chuẩn cơ học (Box3 = 0,000 mm, tách riêng Material, Khuôn cát rỗng, Giá chữ V & Cốc nước Hình 6.5).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongY} from '../kit/shapes.js';
import {BY_ID, MATERIALS} from './materials_db.js';
import {tensileState, forgeState, castState, khongChay, corrosionState, smartBendState} from './physics.js';

const D2R = Math.PI / 180;
const cylY = (r, h, f = 0.0015, seg = 22) => alongY(roundCyl(r, -h / 2, h / 2, f, f, seg));
const setDrag = (obj, role) => { obj.traverse((o) => { o.userData.dragRole = role; }); return obj; };
const tag = (obj, p) => { obj.traverse((o) => { if (!o.userData.part) o.userData.part = p; }); return obj; };

/** Độ nhấc đầu búa: hạ từ vị trí chờ xuống nhát đầu (1/12 chu trình), đập 6 nhát, sau nhát cuối (11/12) nhấc êm về vị trí chờ. */
const nhacBua = (p, dap) => { const e = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); }; return p < 1 / 12 ? 0.050 * (1 - e(p * 12)) : p > 11 / 12 ? 0.050 * e((p - 11 / 12) * 12) : (1 - dap) * 0.045; };

export function createRigUnit(label) {
  const root = new THREE.Group(), dark = MAT.dark(), steel = MAT.steel();
  const sampleMat = new THREE.MeshStandardMaterial({color: '#8e959e', metalness: 0.72, roughness: 0.45});
  const fracMat = new THREE.MeshStandardMaterial({color: '#6d727a', metalness: 0.35, roughness: 0.82});
  // TÁCH BIỆT HOÀN TOÀN vật liệu lỏng Trạm Đúc và vật liệu ngọn lửa Trạm Nhiệt (chống nhiễm đen #231f1e!)
  const castLiquidMat = new THREE.MeshStandardMaterial({color: '#ff6a1a', emissive: '#e34814', emissiveIntensity: 1.35, roughness: 0.38});
  const burnerFlameMat = new THREE.MeshStandardMaterial({color: '#ff6a1a', emissive: '#ea580c', emissiveIntensity: 1.5, transparent: true, opacity: 0.9});
  const waterMat = new THREE.MeshStandardMaterial({color: '#38bdf8', transparent: true, opacity: 0.28, roughness: 0.1});
  const beakerGlass = new THREE.MeshStandardMaterial({color: '#e0f2fe', transparent: true, opacity: 0.32, roughness: 0.08, side: THREE.DoubleSide});
  const rustCol = new THREE.Color('#8f3a10'), patinaCol = new THREE.Color('#4f8f78'), dullCol = new THREE.Color('#9aa1a8'), baseCol = new THREE.Color('#8e959e'), ceramicCol = new THREE.Color('#f8fafc');

  // === 1. Máy kéo vạn năng (khít 0,000 mm, đóng băng chiều dài 2 nửa mẫu ngay sau khi đứt!) ===
  const stTensile = new THREE.Group(); root.add(stTensile);
  const tBase = new THREE.Mesh(rbox(0.24, 0.028, 0.16, 0.004), dark); tBase.position.y = 0.042;
  const colL = new THREE.Mesh(cylY(0.010, 0.31), steel); colL.position.set(-0.088, 0.205, 0);
  const colR = new THREE.Mesh(cylY(0.010, 0.31), steel); colR.position.set(0.088, 0.205, 0);
  const topBeam = new THREE.Mesh(rbox(0.22, 0.022, 0.058, 0.004), dark); topBeam.position.y = 0.365;
  const gripBot = new THREE.Mesh(rbox(0.056, 0.032, 0.056, 0.003), steel); gripBot.position.y = 0.072; // đỉnh ngàm dưới y = 0.0880
  const crosshead = new THREE.Group(); crosshead.position.y = 0.232;
  const xBeam = new THREE.Mesh(rbox(0.21, 0.024, 0.060, 0.004), MAT.anod('#46505e'));
  const loadCell = new THREE.Mesh(cylY(0.020, 0.022), MAT.accent()); loadCell.position.y = -0.022;
  const gripTop = new THREE.Mesh(rbox(0.056, 0.032, 0.056, 0.003), steel); gripTop.position.y = -0.048; // đáy ngàm trên = crosshead.y - 0.064
  crosshead.add(xBeam, tag(loadCell, 'loadcell'), tag(gripTop, 'ngam_kep')); setDrag(crosshead, 'prog');
  // 2 nửa thân mẫu chuẩn hóa chiều cao = 1.0 để khóa chính xác 0,000 mm vào 2 mặt ngàm!
  const neckB = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0125, 1, 22), sampleMat);
  const neckT = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0095, 1, 22), sampleMat);
  const capB = new THREE.Mesh(cylY(0.0095, 0.0025, 0.0003), fracMat);
  const capT = new THREE.Mesh(cylY(0.0095, 0.0025, 0.0003), fracMat);
  stTensile.add(tBase, colL, colR, topBeam, tag(gripBot, 'ngam_kep'), crosshead, neckB, neckT, capB, capT);

  // === 2. Búa máy rèn có Dầm dẫn hướng nối liền cột (không bay lơ lửng, đe chạm bàn 0.0280 m) ===
  const stForge = new THREE.Group(); root.add(stForge);
  const anvil = new THREE.Mesh(rbox(0.20, 0.068, 0.14, 0.005), dark); anvil.position.y = 0.062; // min.y = 0.0280, top = 0.0960
  const frameF = new THREE.Mesh(rbox(0.050, 0.296, 0.054, 0.004), MAT.anod('#485260')); frameF.position.set(0, 0.176, -0.082);
  const guideHead = new THREE.Mesh(rbox(0.068, 0.030, 0.132, 0.004), MAT.anod('#384250')); guideHead.position.set(0, 0.312, -0.042);
  const ramGrp = new THREE.Group(); ramGrp.position.y = 0.235;
  const ramBlock = new THREE.Mesh(rbox(0.092, 0.054, 0.092, 0.004), steel);
  const ramRod = new THREE.Mesh(cylY(0.013, 0.180), steel); ramRod.position.y = 0.100;
  ramGrp.add(ramBlock, ramRod); setDrag(ramGrp, 'prog');
  const billet = new THREE.Mesh(cylY(0.028, 0.068, 0.003), sampleMat); billet.position.y = 0.130;
  const shards = Array.from({length: 6}, (_, i) => {
    const shG = rbox(0.021, 0.017, 0.020, 0.002); shG.rotateX(i * 0.55); shG.rotateZ(i * 0.35);
    const sh = new THREE.Mesh(shG, fracMat); sh.userData.ang = (i / 6) * Math.PI * 2; sh.visible = false; stForge.add(sh); return sh;
  });
  const forgeGlowGeo = new THREE.TorusGeometry(0.036, 0.0024, 8, 24); forgeGlowGeo.rotateX(Math.PI / 2);
  const forgeGlowMat = new THREE.MeshStandardMaterial({color: '#f97316', emissive: '#ea580c', emissiveIntensity: 1.5, transparent: true, opacity: 0.78});
  const forgeGlow = new THREE.Mesh(forgeGlowGeo, forgeGlowMat); forgeGlow.position.set(0, 0.0975, 0); forgeGlow.visible = false;
  stForge.add(tag(anvil, 'de_ren'), frameF, tag(guideHead, 'bua_ren'), tag(ramGrp, 'bua_ren'), billet, forgeGlow);

  // === 3. Hòm khuôn cát cắt bổ RỖNG LÒNG (không Z-fighting) & Tia rót rơi THẲNG ĐỨNG theo trọng lực! ===
  const stCast = new THREE.Group(); root.add(stCast);
  const sandMat = MAT.plastic('#b89b72'), moldGrp = new THREE.Group();
  const sBot = new THREE.Mesh(rbox(0.22, 0.022, 0.076, 0.003), sandMat); sBot.position.set(0, 0.039, 0); // min.y = 0.0280, top = 0.050
  const sBack = new THREE.Mesh(rbox(0.22, 0.126, 0.018, 0.003), sandMat); sBack.position.set(0, 0.091, -0.029);
  const sWallL = new THREE.Mesh(rbox(0.034, 0.104, 0.040, 0.002), sandMat); sWallL.position.set(-0.093, 0.102, -0.002);
  const sWallR = new THREE.Mesh(rbox(0.034, 0.104, 0.040, 0.002), sandMat); sWallR.position.set(0.093, 0.102, -0.002);
  const sMidTop = new THREE.Mesh(rbox(0.066, 0.032, 0.040, 0.002), sandMat); sMidTop.position.set(0.005, 0.138, -0.002); // chừa cốc rót trái (-0.052) & đậu hơi phải (+0.058)
  const kinhMong = new THREE.MeshStandardMaterial({color: '#e0f2fe', transparent: true, opacity: 0.1, roughness: 0.08, side: THREE.DoubleSide, depthWrite: false});
  const flaskGlass = new THREE.Mesh(rbox(0.22, 0.126, 0.005, 0.001), kinhMong); flaskGlass.position.set(0, 0.091, 0.021);
  moldGrp.add(sBot, sBack, sWallL, sWallR, sMidTop, flaskGlass);
  // Gáo rót xoay quanh tâm miệng vòi (-0.052, 0.222, 0) để dòng chảy luôn rơi thẳng đứng vào đúng miệng cốc rót!
  const ladlePivot = new THREE.Group(); ladlePivot.position.set(-0.052, 0.222, 0);
  const cup = new THREE.Mesh(cylY(0.030, 0.054, 0.003), dark); cup.position.set(-0.028, 0.012, 0);
  const handle = new THREE.Mesh(rbox(0.055, 0.008, 0.010, 0.002), steel); handle.position.set(-0.068, 0.022, 0);
  ladlePivot.add(cup, handle); setDrag(ladlePivot, 'prog');
  const pourStream = new THREE.Mesh(cylY(0.0048, 0.155, 0.001), castLiquidMat); pourStream.position.set(-0.052, 0.140, -0.002); // Luôn thẳng đứng 90°!
  const fillMesh = new THREE.Mesh(rbox(0.146, 0.070, 0.034, 0.003), castLiquidMat); fillMesh.position.set(0, 0.085, -0.002);
  const shrinkVoid = new THREE.Mesh(cylY(0.016, 0.018, 0.002), dark); shrinkVoid.position.set(0.056, 0.116, 0.001);
  stCast.add(tag(moldGrp, 'khuon_cat'), tag(ladlePivot, 'gao_rot'), pourStream, fillMesh, shrinkVoid);

  // === 4. Buồng phun muối có Giá đỡ chữ V cách điện chuẩn (không bay lơ lửng!) ===
  const stCorrode = new THREE.Group(); root.add(stCorrode);
  const trayC = new THREE.Mesh(rbox(0.23, 0.028, 0.16, 0.004), MAT.anod('#5c6672')); trayC.position.y = 0.042; // top = 0.056
  const rackMat = MAT.plastic('#0284c7');
  const vRackL = new THREE.Mesh(rbox(0.014, 0.052, 0.044, 0.002), rackMat); vRackL.position.set(-0.032, 0.082, 0);
  const vRackR = new THREE.Mesh(rbox(0.014, 0.052, 0.044, 0.002), rackMat); vRackR.position.set(0.032, 0.082, 0);
  const chamber = new THREE.Mesh(rbox(0.21, 0.196, 0.148, 0.005), kinhMong); chamber.position.y = 0.154;
  const nozzle = new THREE.Mesh(cylY(0.012, 0.030, 0.002), MAT.accent()); nozzle.position.y = 0.244; setDrag(nozzle, 'prog');
  const plateMat = sampleMat.clone(), testPlate = new THREE.Mesh(rbox(0.094, 0.090, 0.012, 0.002), plateMat);
  testPlate.position.y = 0.146; testPlate.rotation.x = -0.14;
  const mist = Array.from({length: 10}, (_, i) => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.004, 7, 7), waterMat); d.userData.seed = i * 0.73; stCorrode.add(d); return d;
  });
  stCorrode.add(trayC, tag(vRackL, 'gia_chu_v'), tag(vRackR, 'gia_chu_v'), chamber, tag(nozzle, 'voi_muoi'), testPlate);

  // === 5. Trạm Cơ–Nhiệt thông minh: Cốc thủy tinh có vạch chia đun nước Hình 6.5 (Nitinol) & Ngọn lửa chạm mặt FGM ===
  const stSmart = new THREE.Group(); root.add(stSmart);
  const clampPost = new THREE.Mesh(rbox(0.044, 0.160, 0.058, 0.004), dark); clampPost.position.set(-0.102, 0.108, 0); // min.y = 0.0280
  const tripod = new THREE.Mesh(rbox(0.110, 0.006, 0.090, 0.002), steel); tripod.position.set(0.012, 0.098, 0);
  const leg1 = new THREE.Mesh(cylY(0.004, 0.070), steel); leg1.position.set(-0.036, 0.063, -0.036);
  const leg2 = new THREE.Mesh(cylY(0.004, 0.070), steel); leg2.position.set(0.060, 0.063, -0.036);
  const leg3 = new THREE.Mesh(cylY(0.004, 0.070), steel); leg3.position.set(0.012, 0.063, 0.038);
  const burner = new THREE.Mesh(cylY(0.020, 0.036, 0.003), MAT.anod('#464e59')); burner.position.set(0.012, 0.046, 0); // min.y = 0.0280
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.068, 16), burnerFlameMat); flame.position.set(0.012, 0.092, 0);
  setDrag(burner, 'temp'); setDrag(flame, 'temp');

  // Cốc thủy tinh có vạch chia ml chứa nước (chuẩn Hình 6.5 SGK tr.32)
  const beakerGrp = new THREE.Group(); beakerGrp.position.set(0.012, 0.101, 0);
  const bCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.046, 0.094, 24, 1, true), beakerGlass); bCyl.position.y = 0.047;
  const bWater = new THREE.Mesh(cylY(0.044, 0.074, 0.001, 22), waterMat); bWater.position.y = 0.038;
  for (let k = 0; k < 4; k++) {
    const tick = new THREE.Mesh(rbox(0.014, 0.0018, 0.002, 0.0003), dark); tick.position.set(0.018, 0.020 + k * 0.018, 0.047); beakerGrp.add(tick);
  }
  beakerGrp.add(bCyl, bWater); tag(beakerGrp, 'coc_nitinol');

  const segs = [], segMats = []; let parentSeg = new THREE.Group(); parentSeg.position.set(-0.080, 0.162, 0); stSmart.add(parentSeg);
  for (let i = 0; i < 10; i++) {
    const pv = new THREE.Group(); if (i > 0) pv.position.x = 0.0165;
    const sm = sampleMat.clone(), pc = new THREE.Mesh(rbox(0.0175, 0.0085, 0.020, 0.0015), sm); pc.position.x = 0.0082;
    setDrag(pc, 'prog'); pv.add(pc); parentSeg.add(pv); segs.push(pv); segMats.push(sm); parentSeg = pv;
  }
  stSmart.add(clampPost, tripod, leg1, leg2, leg3, tag(burner, 'den_kho'), tag(flame, 'den_kho'), beakerGrp);

  const STATIONS = {tensile: stTensile, forge: stForge, cast: stCast, corrode: stCorrode, smart: stSmart};
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (!o.userData.part) o.userData.part = label; } });

  function update(matId, S, T = 0) {
    const mat = BY_ID[matId] || MATERIALS[0], masked = !!(S.mystery && !S.mCase?.solved);
    sampleMat.color.set(masked ? '#7c8591' : mat.color);
    sampleMat.metalness = masked ? 0.45 : (mat.conductive && !mat.polymerMatrix ? 0.75 : 0.08);
    sampleMat.roughness = masked ? 0.55 : (mat.isRubber ? 0.88 : 0.44);
    sampleMat.emissive.set('#d9480f'); sampleMat.emissiveIntensity = !masked && mat.conductive && !mat.polymerMatrix && S.tempC > 450 ? Math.min(0.65, (S.tempC - 450) / 700) : 0;
    fracMat.color.set(masked ? '#64748b' : mat.fractureColor);
    for (const [k, g] of Object.entries(STATIONS)) g.visible = S.station === k;

    if (S.station === 'tensile') {
      const ts = tensileState(mat, S.prog * 0.24, S.tempC);
      const hHalf = 0.040 * (1 + ts.effEps * 1.55); // Khóa cứng tại frozenPlastic sau khi đứt!
      const sep = ts.broken ? Math.max(0.015, (ts.eps - mat.epsBreak) * 0.16 + 0.015) : 0;
      const nk = 1 - ts.neck * 0.52;
      neckB.scale.set(nk, hHalf, nk); neckB.position.y = 0.088 + hHalf / 2;
      neckT.scale.set(nk, hHalf, nk); neckT.position.y = 0.088 + hHalf + sep + hHalf / 2;
      crosshead.position.y = 0.088 + 2 * hHalf + sep + 0.064;
      capB.visible = capT.visible = ts.broken;
      capB.position.y = 0.088 + hHalf; capT.position.y = 0.088 + hHalf + sep;
    } else if (S.station === 'forge') {
      const fs = forgeState(mat, S.prog, S.tempC), strike = Math.abs(Math.sin(S.prog * Math.PI * 6));
      const h = 0.068 * (1 - fs.flatRatio), rs = 1 / Math.sqrt(Math.max(0.35, 1 - fs.flatRatio));
      billet.visible = !fs.shattered; billet.scale.set(rs, Math.max(0.25, 1 - fs.flatRatio), rs); billet.position.y = 0.096 + h / 2;
      ramGrp.position.y = 0.096 + (fs.shattered ? Math.max(0.022, h - (h - 0.022) * Math.min(1, (S.prog - 5 / 12) / 0.05)) : h) + 0.027 + nhacBua(S.prog, strike);
      shards.forEach((sh) => { sh.visible = fs.shattered; const r = 0.026 + S.prog * 0.048; sh.position.set(Math.cos(sh.userData.ang) * r, 0.105, Math.sin(sh.userData.ang) * r); sh.rotation.y = sh.userData.ang + S.prog * 3; });
      forgeGlow.visible = S.prog > 0.02 && S.prog < 0.98 && !fs.shattered;
      if (forgeGlow.visible) { forgeGlow.scale.setScalar(0.88 + strike * 0.32); forgeGlowMat.opacity = 0.35 + strike * 0.55; }
    } else if (S.station === 'cast') {
      const cs = castState(mat, S.prog, S.tempC);
      ladlePivot.rotation.z = -Math.min(0.82, S.prog * 1.15);
      pourStream.visible = S.prog > 0.06 && S.prog < 0.88 && (mat.thermoplastic ? S.tempC >= (mat.Tmelt || 220) : mat.castability >= 0.2);
      // Vật liệu không chảy thì trong khuôn là MỘT KHỐI RẮN giữ nguyên hình, không phải lớp chất lỏng
      const ran = khongChay(mat, S.tempC), h = ran ? 0.55 : Math.max(0.06, cs.fill);
      fillMesh.visible = ran || cs.fill > 0.02; fillMesh.scale.set(ran ? 0.42 : 1, h, ran ? 0.8 : 1); fillMesh.position.set(ran ? -0.028 : 0, 0.050 + 0.035 * h, -0.002);
      castLiquidMat.color.set(cs.charred ? '#231f1e' : ran ? (masked ? '#7c8591' : mat.color) : mat.thermoplastic ? '#38bdf8' : '#ff6a1a');
      castLiquidMat.emissive.set(cs.charred || ran ? '#000000' : mat.thermoplastic ? '#0284c7' : '#e34814');
      castLiquidMat.emissiveIntensity = cs.charred || ran ? 0 : Math.max(0.25, 1.35 - S.prog * 0.95);
      shrinkVoid.visible = S.prog > 0.72 && cs.shrink > 0.12 && !ran;
    } else if (S.station === 'corrode') {
      const cr = corrosionState(mat, S.prog, S.tempC);
      baseCol.set(masked ? '#7c8591' : mat.color); plateMat.color.copy(baseCol).lerp(mat.group === 'kim_loai_den' ? rustCol : mat.id === 'hop_kim_dong' ? patinaCol : dullCol, Math.min(1, cr.rust * (mat.group === 'kim_loai_den' ? 1.35 : 1)));
      plateMat.roughness = 0.42 + cr.rust * 0.52; plateMat.metalness = (mat.conductive && !mat.polymerMatrix ? 0.75 : 0.08) * (1 - cr.rust * 0.85);
      mist.forEach((d, i) => { const u = (T * 0.7 + d.userData.seed) % 1; d.visible = S.prog > 0.02; d.position.set(Math.sin(i * 2.1 + T) * 0.06, 0.225 - u * 0.14, Math.cos(i * 1.7) * 0.036); });
    } else {
      const sm = smartBendState(mat, S.prog, S.tempC), per = (-sm.angleDeg * D2R) / segs.length;
      const useBeaker = !masked && (mat.shapeMemory || (!mat.isFgm && !mat.thermoset && !mat.thermoplastic && S.tempC <= 110));
      beakerGrp.visible = tripod.visible = leg1.visible = leg2.visible = leg3.visible = useBeaker;
      segs.forEach((sg, i) => {
        sg.visible = !(sm.snapped && i >= 5); sg.rotation.z = per;
        const m = segMats[i];
        if (!masked && mat.isFgm) { baseCol.set('#475569').lerp(ceramicCol, i / 9); m.color.copy(baseCol); m.emissive.set('#ea580c'); m.emissiveIntensity = S.tempC > 45 ? (i / 9) * 0.65 : 0; }
        else { m.color.set(masked ? '#7c8591' : mat.color); m.emissive.set('#e34814'); m.emissiveIntensity = !useBeaker && S.tempC > 65 && i >= 3 && i <= 7 ? 0.35 : 0; }
      });
      const heatOn = S.tempC > 42; flame.visible = heatOn;
      if (heatOn) {
        const k = Math.min(1.4, (S.tempC - 40) / 55);
        flame.position.y = useBeaker ? 0.080 : 0.112; // Khi không có cốc nước, ngọn lửa vươn cao chạm sát mặt dưới thanh FGM!
        flame.scale.set(0.85 + 0.22 * k, (useBeaker ? 0.65 : 1.35) + 0.08 * Math.sin(T * 18), 0.85 + 0.22 * k);
        burnerFlameMat.color.set('#ff6a1a'); burnerFlameMat.emissive.set('#ea580c'); burnerFlameMat.emissiveIntensity = 1.2 + 0.7 * k;
      }
    }
  }
  return {root, update};
}
