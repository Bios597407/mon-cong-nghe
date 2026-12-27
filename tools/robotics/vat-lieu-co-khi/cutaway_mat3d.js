// Nâng cấp CAD Cắt dọc viền đỏ kỹ thuật (#b91c1c) & chi tiết nội thất giữ đặc khi Nhìn xuyên (X-ray) cho 5 trạm Chặng 1.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongY} from '../kit/shapes.js';
import {rangY, theoTru} from '../kit/banh_rang.js';
import {tagCut, markKeepXray, makeCutHousing, makeCutCylChamber, makeFlange, makeHelix, makeCutStrips} from '../kit/cad_cut.js';

const cylY = (r, h, f = 0.001) => alongY(roundCyl(r, -h / 2, h / 2, f, f, 20));

/** Bổ sung vỏ cắt dọc viền đỏ & cơ cấu dẫn động trong cho 5 trạm (LUÔN nối vào cuối children để giữ nguyên index test!). */
export function attachMatCutaways(rigRoot) {
  const [stTensile, stForge, stCast, stCorrode, stSmart] = rigRoot.children;
  const steel = MAT.steel(), gold = MAT.gold(), cutRed = MAT.plastic('#b91c1c');

  // 1. Trạm Kéo: giữ nguyên children[0..9] (neckB=6, neckT=7). Bổ sung hộp truyền động cắt dọc đỉnh máy & vít-me đôi!
  for (let i = 3; i <= 9; i++) {
    stTensile.children[i].traverse((x) => { if (x.isMesh && i <= 5) x.material = x.material.clone(); });
    markKeepXray(stTensile.children[i]);
  }
  const driveGrp = new THREE.Group(), cSteel = MAT.steel();
  const topBox = makeCutHousing(0.186, 0.044, 0.062, 0.004, MAT.anod('#475569'), {top: false}); topBox.position.set(0, 0.398, 0);
  // Dãy 5 bánh răng bằng nhau trục đứng: hai bánh ngoài cùng gắn trên hai vít me nên hai vít quay cùng chiều, cùng tốc độ, dầm ngang lên đều hai bên
  const mV = 0.033 / 14, BUOC_REN = 0.006, day = [-2, -1, 0, 1, 2].map((i) => { const b = rangY(14, mV, 0.010, i % 2 ? gold : cSteel, 0.0045); b.position.set(i * 0.033, 0.396, 0); return b; });
  const vit = [-0.066, 0.066].map((x) => {
    const v = new THREE.Group(); v.position.set(x, 0, 0); const loi = new THREE.Mesh(cylY(0.0048, 0.340), cSteel); loi.position.y = 0.231;
    const ren = makeHelix(0.0052, 0.0010, 48, 48 * BUOC_REN, cSteel.clone()); ren.geometry.scale(1, 1, -1); ren.material.side = THREE.DoubleSide; ren.position.y = 0.063; v.add(loi, ren); return v; // ren phải
  });
  const hydWin = makeCutStrips([[0, 0.042, 0.0795, 0.140, 0.003, 0.002], [-0.070, 0.042, 0.0795, 0.003, 0.016, 0.002], [0.070, 0.042, 0.0795, 0.003, 0.016, 0.002]]);
  const hydCore = new THREE.Mesh(rbox(0.132, 0.012, 0.012, 0.002), gold); hydCore.position.set(0, 0.042, 0.072);
  driveGrp.add(topBox, ...day, ...vit, hydWin, hydCore);
  tagCut(driveGrp, 'loadcell', null, true);
  stTensile.add(driveGrp);

  // 2. Trạm Búa rèn: xi-lanh khí-thủy lực cắt dọc 252° trên đầu búa + piston lõi thép + mặt bích bu-lông
  const buaG = stForge.children.find((o) => o.isGroup); // cụm đầu búa là nhóm duy nhất trong trạm rèn
  for (const o of stForge.children) if (o !== buaG && o.userData.part !== 'bua_ren') markKeepXray(o); markKeepXray(buaG);
  const forgeCyl = new THREE.Group();
  const fShell = makeCutCylChamber(0.032, 0.024, 0.120, MAT.anod('#475569')); fShell.position.set(0, 0.387, 0);
  const fFlange = makeFlange(0.036, 0.006, 6, steel); fFlange.position.set(0, 0.450, 0);
  const fPiston = new THREE.Mesh(cylY(0.022, 0.018, 0.002), gold); fPiston.position.set(0, 0.370, 0);
  forgeCyl.add(fShell, fFlange, fPiston);
  tagCut(forgeCyl, 'bua_ren'); markKeepXray(fPiston); markKeepXray(fFlange);
  stForge.add(forgeCyl);

  // 3. Trạm Đúc: thêm viền mặt cắt đỏ chuẩn bản vẽ quanh miệng cắt lòng khuôn cát + phễu cốc rót
  for (let i = 1; i <= 4; i++) markKeepXray(stCast.children[i]);
  const castTrim = makeCutStrips([
    [-0.093, 0.102, 0.019, 0.034, 0.104, 0.0018], [0.093, 0.102, 0.019, 0.034, 0.104, 0.0018],
    [0.005, 0.138, 0.019, 0.066, 0.032, 0.0018], [0, 0.044, 0.0385, 0.218, 0.010, 0.0018],
  ]);
  const funnel = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.020, 16, 1, true), cutRed);
  funnel.rotation.x = Math.PI; funnel.position.set(-0.052, 0.158, -0.002); funnel.userData.keepXray = true;
  castTrim.add(funnel); tagCut(castTrim, 'khuon_cat', null, true);
  stCast.add(castTrim);

  // 4. Trạm Ăn mòn: viền cắt đỏ mặt trước buồng muối + mặt bích vòi phun + lõi gia nhiệt muối
  markKeepXray(stCorrode.children[11]); markKeepXray(stCorrode.children[12]); // vRackL, vRackR
  markKeepXray(stCorrode.children[14]); markKeepXray(stCorrode.children[15]); // nozzle, testPlate
  const corrCut = makeCutStrips([
    [-0.104, 0.154, 0.075, 0.004, 0.194, 0.002], [0.104, 0.154, 0.075, 0.004, 0.194, 0.002],
    [0, 0.251, 0.075, 0.210, 0.004, 0.002], [0, 0.056, 0.075, 0.210, 0.004, 0.002],
  ]);
  const nFlange = makeFlange(0.022, 0.005, 4, steel); nFlange.position.set(0, 0.253, 0);
  corrCut.add(nFlange); tagCut(corrCut, 'voi_muoi', null, true);
  stCorrode.add(corrCut);

  // 5. Trạm Thông minh: giữ nguyên children[7] (flame)! Gắn cuộn gia nhiệt xoắn & thanh cảm biến nhiệt vào cuối!
  markKeepXray(stSmart.children[0]); markKeepXray(stSmart.children[6]); markKeepXray(stSmart.children[7]);
  const heatGrp = new THREE.Group(), heaterMat = MAT.plastic('#ea580c');
  const coil = makeHelix(0.028, 0.0022, 3.2, 0.012, heaterMat); coil.position.set(0.012, 0.084, 0);
  const probe = new THREE.Mesh(cylY(0.0025, 0.068), steel); probe.position.set(-0.022, 0.148, 0);
  const probeTip = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 8), gold); probeTip.position.set(-0.022, 0.114, 0);
  const rimGeo = new THREE.TorusGeometry(0.048, 0.0018, 6, 24, Math.PI * 1.4);
  rimGeo.rotateZ(Math.PI * 0.3); rimGeo.rotateX(Math.PI / 2);
  const rimCut = new THREE.Mesh(rimGeo, cutRed); rimCut.position.set(0.012, 0.195, 0);
  heatGrp.add(coil, probe, probeTip, rimCut);
  tagCut(heatGrp, 'den_kho', null, true);
  stSmart.add(heatGrp);

  return {
    sync(S) {
      // Dầm ngang lên bao nhiêu thì vít me ren phải quay bấy nhiêu bước ren
      const g0 = (-(stTensile.children[5].position.y - 0.232) / BUOC_REN) * Math.PI * 2; vit[0].rotation.y = vit[1].rotation.y = g0;
      day.reduce((g, b, i) => { b.rotation.y = i ? theoTru(g, 14, 14, Math.PI / 2) : g; return b.rotation.y; }, g0);
      fPiston.position.y = buaG.position.y + 0.190 - 0.009; // pít-tông gắn cứng ở đầu cần búa
      heatGrp.visible = stSmart.children[8]?.visible ?? true;
    },
  };
}
