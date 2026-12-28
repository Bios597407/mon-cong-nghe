// Trạm 3 · Tuyến 5 giai đoạn (Bài 11 H11.2): Phôi đã tiện → Cổng vòm Tôi cao tần → Đá mài mặt đầu phẳng (H11.4) → Cổng vòm Laser QC + Xy-lanh → Lắp lẫn & Thùng mở.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongY} from '../kit/shapes.js';

const cylY = (r, h, f = 0.0015, seg = 24) => alongY(roundCyl(r, -h / 2, h / 2, f, f, seg));
const cylZ = (r, d, f = 0.0012, seg = 20) => roundCyl(r, -d / 2, d / 2, f, f, seg);
const setDrag = (o, role = 'prog') => { o.traverse((x) => { x.userData.dragRole = role; }); return o; };
const tag = (o, p) => { o.traverse((x) => { if (!x.userData.part) x.userData.part = p; if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return o; };

// Đá mài hình chén trụ rỗng có MẶT ĐẦU ĐÁY PHẲNG chuẩn Hình 11.4 SGK tr.56
function makeCupWheelGeo(rOut = 0.026, rIn = 0.012, h = 0.018) {
  const s = new THREE.Shape(); s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
  const hole = new THREE.Path(); hole.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, {depth: h, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, curveSegments: 32});
  g.rotateX(-Math.PI / 2); return g; // Đáy phẳng tại y = 0, đỉnh tại y = +h
}

function makePortalUFrame(wX, hY, spanZ, mat, ho = 0) {
  const g = new THREE.Group(), legW = 0.012;
  if (ho) { // hai cổng trước và sau chừa khoảng hở ở giữa để cần đẩy và phế phẩm đi qua
    for (const z of [spanZ / 2 - legW / 2, -spanZ / 2 + legW / 2]) for (const s of [-1, 1]) { const w = (wX - ho) / 2, c = new THREE.Mesh(rbox(w, hY, legW, 0.002), mat); c.position.set(s * (ho + w) / 2, 0.090 + hY / 2, z); g.add(c); }
    const mai = new THREE.Mesh(rbox(wX, 0.014, spanZ, 0.002), mat); mai.position.set(0, 0.090 + hY + 0.005, 0); g.add(mai); return g;
  }
  const legF = new THREE.Mesh(rbox(wX, hY, legW, 0.002), mat); legF.position.set(0, 0.090 + hY / 2, spanZ / 2 - legW / 2);
  const legB = new THREE.Mesh(rbox(wX, hY, legW, 0.002), mat); legB.position.set(0, 0.090 + hY / 2, -spanZ / 2 + legW / 2);
  const roof = new THREE.Mesh(rbox(wX, 0.014, spanZ, 0.002), mat); roof.position.set(0, 0.090 + hY + 0.005, 0);
  g.add(legF, legB, roof); return g;
}

export function buildFlowLineRig() {
  const gFlow = new THREE.Group(), dark = MAT.dark(), steel = MAT.steel(), X_NGUOI = -0.078;
  const okLed = new THREE.MeshStandardMaterial({color: '#22c55e', emissive: '#16a34a', emissiveIntensity: 1.2});
  const badLed = new THREE.MeshStandardMaterial({color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 1.4});
  const choLed = new THREE.MeshStandardMaterial({color: '#94a3b8', emissive: '#64748b', emissiveIntensity: 0.35});
  const heatMat = new THREE.MeshStandardMaterial({color: '#f97316', emissive: '#ea580c', emissiveIntensity: 1.2, roughness: 0.32});
  const laserMat = new THREE.MeshBasicMaterial({color: '#ef4444', transparent: true, opacity: 0.5});

  // Bệ băng chuyền dài 5 công đoạn chạm sàn khít y = 0.026
  const lineBed = new THREE.Mesh(rbox(0.60, 0.062, 0.076, 0.004), MAT.anod('#384250')); lineBed.position.set(0, 0.057, 0);
  const beltTop = new THREE.Mesh(rbox(0.58, 0.004, 0.060, 0.001), dark); beltTop.position.set(0, 0.090, 0);
  const chute = new THREE.Mesh(rbox(0.044, 0.014, 0.062, 0.002), MAT.plastic('#d97706')); chute.position.set(-0.265, 0.098, 0);

  // Bước 3 (x = -0.015, sau khi tôi): Máy mài phẳng bằng mặt đầu đá mài chuẩn Hình 11.4 (đáy đá y = 0.116 tiếp xúc đỉnh phôi y = 0.116!)
  const grinder = new THREE.Group(); grinder.position.set(-0.015, 0, -0.056);
  const grCol = new THREE.Mesh(rbox(0.050, 0.19, 0.050, 0.003), dark); grCol.position.y = 0.121;
  const grArm = new THREE.Mesh(rbox(0.042, 0.022, 0.076, 0.003), MAT.anod('#475569')); grArm.position.set(0, 0.196, 0.028);
  const grWheel = new THREE.Group(); grWheel.position.set(0, 0.116, 0.056);
  const wheelBody = new THREE.Mesh(makeCupWheelGeo(), MAT.plastic('#ec4899'));
  const wheelMark = new THREE.Mesh(rbox(0.050, 0.003, 0.004, 0.0005), dark); wheelMark.position.y = 0.018;
  grWheel.add(wheelBody, wheelMark);
  const grShaft = new THREE.Mesh(cylY(0.0065, 0.056), steel); grShaft.position.set(0, 0.162, 0.056);
  const grSparkGeo = new THREE.TorusGeometry(0.024, 0.0018, 6, 18, Math.PI * 1.4); grSparkGeo.rotateX(Math.PI / 2);
  const grindSpark = new THREE.Mesh(grSparkGeo, heatMat); grindSpark.position.set(0, 0.115, 0.056); grindSpark.visible = false;
  grinder.add(grCol, grArm, grWheel, grShaft, grindSpark);

  // Bước 2 (x = -0.13): Buồng tôi cảm ứng cao tần KHUNG VÒM CHỮ U RỖNG LÒNG (nhìn rõ 2 vòng đồng cảm ứng!)
  const furnace = new THREE.Group(); furnace.position.set(-0.13, 0, 0);
  const furArch = makePortalUFrame(0.068, 0.072, 0.094, MAT.anod('#1e293b'));
  // Vòng cảm ứng hình vòm úp qua băng chuyền, chân nối nhau dọc băng: chi tiết chạy lọt bên dưới, vòng không cắt mặt băng
  const vom = () => { const g = new THREE.TorusGeometry(0.0255, 0.0032, 10, 24, Math.PI); g.rotateY(Math.PI / 2); return g; };
  const coil1 = new THREE.Mesh(vom(), heatMat); coil1.position.set(-0.014, 0.102, 0);
  const coil2 = new THREE.Mesh(vom(), heatMat); coil2.position.set(0.014, 0.102, 0);
  for (const z of [-0.0255, 0.0255]) { const th = new THREE.Mesh(rbox(0.032, 0.006, 0.006, 0.002), heatMat); th.position.set(0, 0.101, z); furnace.add(th); }
  furnace.add(furArch, coil1, coil2);
  // Tôi = nung rồi làm nguội nhanh: vòm vòi phun nước đặt ngay sau vòng cảm ứng
  const nuocMat = new THREE.MeshStandardMaterial({color: '#38bdf8', transparent: true, opacity: 0.75, roughness: 0.2}), voiGeo = new THREE.TorusGeometry(0.0265, 0.0036, 10, 24, Math.PI); voiGeo.rotateY(Math.PI / 2);
  const voi = new THREE.Mesh(voiGeo, MAT.plastic('#0284c7')); voi.position.set(0.052, 0.102, 0); furnace.add(voi);
  const giot = Array.from({length: 14}, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.0013, 6, 6), nuocMat); m.visible = false; furnace.add(m); return m; });

  // Bước 4 (x = +0.095): Cổng đo Laser QC VÒM CHỮ U RỖNG LÒNG + Xy-lanh khí nén gạt phế phẩm
  const qcGrp = new THREE.Group(); qcGrp.position.set(0.095, 0, 0);
  const qcArch = makePortalUFrame(0.060, 0.078, 0.096, MAT.anod('#0f172a'), 0.044);
  const qcLaser = new THREE.Mesh(rbox(0.002, 0.072, 0.068, 0.0005), laserMat); qcLaser.position.y = 0.128;
  const qcLamp = new THREE.Mesh(cylY(0.010, 0.016), okLed); qcLamp.position.y = 0.184;
  const pneuCyl = new THREE.Mesh(cylZ(0.010, 0.074), dark); pneuCyl.position.set(0, 0.106, -0.078);
  const pneuRod = new THREE.Group(); pneuRod.position.set(0, 0.106, -0.044);
  const rodShaft = new THREE.Mesh(cylZ(0.0045, 0.075), steel); rodShaft.position.z = -0.0165;
  const rodPad = new THREE.Mesh(rbox(0.026, 0.016, 0.005, 0.001), MAT.plastic('#eab308')); rodPad.position.z = 0.021;
  pneuRod.add(rodShaft, rodPad);
  const scrapBin = new THREE.Group(), doT = MAT.plastic('#dc2626'); scrapBin.position.set(0, 0.026, 0.088); // thùng hở miệng, rỗng lòng
  for (const [w, h, d, x, y, z] of [[0.084, 0.004, 0.068, 0, 0.002, 0], [0.084, 0.034, 0.004, 0, 0.017, -0.032], [0.084, 0.034, 0.004, 0, 0.017, 0.032], [0.004, 0.034, 0.068, -0.040, 0.017, 0], [0.004, 0.034, 0.068, 0.040, 0.017, 0]]) { const m = new THREE.Mesh(rbox(w, h, d, 0.001), doT); m.position.set(x, y, z); scrapBin.add(m); }
  qcGrp.add(qcArch, qcLaser, qcLamp, pneuCyl, pneuRod, scrapBin);

  // Bước 5 (x = +0.195): Đầu ép Lắp lẫn hoàn toàn đồng tâm tại p = 0.87 + Thùng carton mở miệng rỗng lòng (x = +0.268)
  const assyGrp = new THREE.Group(); assyGrp.position.set(0.195, 0, 0);
  const assyPost = new THREE.Mesh(rbox(0.022, 0.175, 0.022, 0.003), dark); assyPost.position.set(0, 0.1135, -0.052);
  const assyOver = new THREE.Mesh(rbox(0.024, 0.015, 0.068, 0.002), dark); assyOver.position.set(0, 0.194, -0.024);
  const assyHead = new THREE.Group(); assyHead.position.set(0, 0.168, 0);
  const assyRam = new THREE.Mesh(cylY(0.006, 0.048), steel); assyRam.position.y = 0.016;
  const mateRing = new THREE.Mesh(new THREE.TorusGeometry(0.0194, 0.0038, 10, 28), MAT.plastic('#16a34a')); mateRing.rotation.x = Math.PI / 2;
  assyHead.add(assyRam, mateRing); assyGrp.add(assyPost, assyOver, assyHead);

  const packBox = new THREE.Group(); packBox.position.set(0.268, 0.0885, 0);
  const boxMat = MAT.plastic('#d97706');
  const bBot = new THREE.Mesh(rbox(0.062, 0.004, 0.064, 0.001), boxMat); bBot.position.y = 0.002;
  const bBack = new THREE.Mesh(rbox(0.062, 0.042, 0.004, 0.001), boxMat); bBack.position.set(0, 0.022, -0.030);
  const bFront = new THREE.Mesh(rbox(0.062, 0.042, 0.004, 0.001), boxMat); bFront.position.set(0, 0.022, 0.030);
  const bRight = new THREE.Mesh(rbox(0.004, 0.042, 0.064, 0.001), boxMat); bRight.position.set(0.029, 0.022, 0);
  packBox.add(bBot, bBack, bFront, bRight);

  const partMat = steel.clone(); partMat.emissive = new THREE.Color('#ea580c'); partMat.emissiveIntensity = 0;
  const partItem = new THREE.Group(); partItem.position.set(-0.24, 0.104, 0);
  const partBody = new THREE.Mesh(cylY(0.0155, 0.024), partMat);
  const fittedRing = new THREE.Mesh(new THREE.TorusGeometry(0.0194, 0.0038, 10, 28), MAT.plastic('#16a34a'));
  fittedRing.rotation.x = Math.PI / 2; fittedRing.position.y = 0.006; fittedRing.visible = false;
  partItem.add(partBody, fittedRing); setDrag(partItem);

  gFlow.add(tag(lineBed, 'bang_tai'), beltTop, tag(chute, 'bang_tai'), tag(grinder, 'da_mai'), tag(furnace, 'lo_nhiet'), tag(qcGrp, 'cong_qc'), tag(assyGrp, 'cum_lap_lan'), packBox, tag(partItem, 'cum_lap_lan'));

  gFlow.userData = {partItem, pneuRod, assyHead, fittedRing, scrapBin};
  function update(S, T) {
    const p = S.prog || 0, reject = (S.tolMm || 0.02) > 0.05;
    grWheel.rotation.y = T * 14; // Quay đúng quanh trục thẳng đứng chuẩn Hình 11.4!
    grindSpark.visible = p > 0.385 && p < 0.515; grindSpark.rotation.y = -T * 18;
    coil1.material.emissiveIntensity = 0.9 + 0.45 * Math.sin(T * 8);
    const em = (a, b) => { const x = Math.max(0, Math.min(1, (p - a) / (b - a))); return x * x * (3 - 2 * x); };
    const pNguoi = (X_NGUOI + 0.24) / 0.5; // lúc chi tiết tới giữa vòm phun
    partMat.emissiveIntensity = 1.15 * (em(0.15, 0.24) - em(pNguoi - 0.025, pNguoi + 0.02)); // đỏ dần trong vòng cảm ứng, tắt nhanh dưới vòi phun
    giot.forEach((m, i) => { const u = (T * 2.6 + i / 14) % 1, a = Math.PI * (0.12 + 0.76 * ((i * 5) % 14) / 13), r = 0.0235 - u * 0.008; m.visible = Math.abs(p - pNguoi) < 0.055; m.position.set(0.052 + (i % 3 - 1) * 0.003, 0.102 + Math.sin(a) * r, Math.cos(a) * r); });
    qcLamp.material = p < 0.655 ? choLed : reject ? badLed : okLed;
    if (reject && p > 0.67) {
      // Tấm gạt chạm rồi mới đẩy phôi; phôi ra quá mép băng thì rơi vào thùng, sau đó cần gạt rút về
      const day = 0.046 * (em(0.67, 0.76) - em(0.79, 0.87)), matGat = -0.044 + day + 0.0235, r = Math.max(0, Math.min(1, (p - 0.76) / 0.09));
      pneuRod.position.z = -0.044 + day;
      const zDay = Math.max(0, (p < 0.76 ? matGat : 0.0255) + 0.0155);
      partItem.position.set(0.095, 0.104 - r * r * 0.0585, zDay + r * 0.047);
      partItem.rotation.x = r * (Math.PI / 2); fittedRing.visible = false; fittedRing.scale.setScalar(0.5);
      assyHead.position.y = 0.168; mateRing.visible = true;
    } else {
      pneuRod.position.z = -0.044; partItem.rotation.x = 0;
      // Băng chạy theo nhịp: dừng dưới đầu ép (x = 0,195) đủ lâu để lắp vòng rồi mới chạy tiếp vào thùng
      const x = p < 0.80 ? -0.24 + p * 0.50 : p < 0.84 ? 0.16 + em(0.80, 0.84) * 0.035 : 0.195 + em(0.915, 1) * 0.070;
      partItem.position.set(x, 0.104, 0);
      assyHead.position.y = 0.168 - 0.058 * (em(0.825, 0.87) - em(0.874, 0.912)); // vòng (6 mm trên tâm phôi) tới đúng y = 0,110
      fittedRing.visible = p >= 0.872; fittedRing.scale.setScalar(1);
      mateRing.visible = p < 0.872;
    }
  }
  return {group: gFlow, update};
}
