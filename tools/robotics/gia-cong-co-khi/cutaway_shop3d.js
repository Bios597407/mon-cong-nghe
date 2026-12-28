// Nâng cấp CAD Cắt dọc viền đỏ (#b91c1c) & bánh răng/trục/xi-lanh nội thất cho Xưởng Gia công Chặng 2.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongX, alongY} from '../kit/shapes.js';
import {tagCut, markKeepXray, makeCutHousing, makeCutCylChamber, makeFlange, makeCutStrips} from '../kit/cad_cut.js';
import {rangX, rangY, thanhRang, theoTru, huongTu, huongY} from '../kit/banh_rang.js';
import {R_KHOAN, Z_KHOAN} from './machines3d.js';

const cylX = (r, l, f = 0.001) => alongX(roundCyl(r, -l / 2, l / 2, f, f, 20));
const cylY = (r, h, f = 0.001) => alongY(roundCyl(r, -h / 2, h / 2, f, f, 20));

/** Đai vòng kín quanh hai puli trục đứng, nằm trong mặt phẳng ngang; hai nhánh thẳng tiếp xúc cả hai puli. */
function daiNgang(z1, r1, z2, r2, cao, mat) {
  const d = z1 - z2, f = Math.asin((r1 - r2) / d), ve = (e) => { const P = [], c = (z, r, a, b) => { for (let i = 0; i <= 20; i++) { const t = a + ((b - a) * i) / 20; P.push(new THREE.Vector2((r + e) * Math.cos(t), z + (r + e) * Math.sin(t))); } }; c(z1, r1, -f, Math.PI + f); c(z2, r2, Math.PI + f, 2 * Math.PI - f); return P; };
  const s = new THREE.Shape(ve(0.003)); s.holes.push(new THREE.Path(ve(0))); const g = new THREE.ExtrudeGeometry(s, {depth: cao, bevelEnabled: false}); g.rotateX(Math.PI / 2); g.translate(0, cao / 2, 0); return new THREE.Mesh(g, mat);
}

/** Biến đổi hộp tốc độ Tiện/Phay/Khoan + Khuôn Đúc/Rèn sang cấu trúc CAD cắt dọc lộ cơ cấu quay bên trong. */
export function attachShopCutaways(turn, mill, drill, cw, fl) {
  const dark = MAT.dark(), steel = MAT.steel(), gold = MAT.gold(), beltM = MAT.rubber();

  // 1. Máy Tiện: ẩn hộp hs đặc -> thay hộp tốc độ cắt dọc lộ 2 trục + 3 bánh răng quay đồng bộ RPM
  const tGrp = turn.group; tGrp.children[1].visible = false; // giữ nguyên tag hop_toc_do từ shell ngoài
  markKeepXray(tGrp.children[2]); markKeepXray(tGrp.children[3]); markKeepXray(tGrp.children[4]); // ts, chuck, car
  const tHead = makeCutHousing(0.11, 0.14, 0.145, 0.006, dark); tHead.position.set(-0.175, 0.148, -0.01);
  const tSpd = new THREE.Group(); tSpd.position.set(-0.175, 0.158, -0.01);
  const tShaft = new THREE.Mesh(cylX(0.012, 0.115), steel);
  // Hai trục cách nhau 46 mm, tổng số răng mỗi cặp là 30: cặp 16/14 truyền lực, cặp 12/18 là cặp chờ, bánh 18 quay trơn trên trục dưới
  const mT = 0.092 / 30, tG1 = rangX(16, mT, 0.012, steel, 0.011); tG1.position.x = -0.022;
  const tG2 = rangX(12, mT, 0.012, gold, 0.011); tG2.position.x = 0.018;
  tSpd.add(tShaft, tG1, tG2);
  const tLay = new THREE.Group(); tLay.position.set(-0.175, 0.112, -0.01);
  const tG3 = rangX(14, mT, 0.012, steel, 0.006); tG3.position.x = -0.022;
  tLay.add(new THREE.Mesh(cylX(0.008, 0.095), steel), tG3);
  const tG4 = rangX(18, mT, 0.012, steel, 0.0095); tG4.position.set(-0.175 + 0.018, 0.112, -0.01);
  tGrp.add(tagCut(tG4, 'hop_toc_do', null, true), tagCut(tHead, 'hop_toc_do'), tagCut(tSpd, 'hop_toc_do', null, true), tagCut(tLay, 'hop_toc_do', null, true));

  // 2. Máy Phay: ẩn đầu phay đặc -> vỏ cắt dọc lộ bánh răng & trục chính dọc
  const mGrp = mill.group; mGrp.children[2].visible = false;
  markKeepXray(mGrp.children[3]); markKeepXray(mGrp.children[4]); // cutter, tbl
  const mHead = makeCutHousing(0.10, 0.095, 0.15, 0.005, dark); mHead.position.set(0, 0.295, -0.02);
  const mSpd = new THREE.Group(); mSpd.position.set(0, 0.295, 0.02);
  const mShaft = new THREE.Mesh(cylY(0.012, 0.088), steel);
  const mM = 0.112 / 28, mG1 = rangY(16, mM, 0.012, gold, 0.010); mG1.position.y = -0.008;
  mSpd.add(mShaft, mG1);
  const mMot = new THREE.Mesh(cylY(0.019, 0.040), steel); mMot.position.set(0, 0.3185, -0.036); // động cơ đồng trục với bánh răng dẫn 12 răng
  const mG2 = rangY(12, mM, 0.012, steel, 0.008); mG2.position.set(0, 0.287, -0.036);
  mGrp.add(tagCut(mHead, 'dao_phay'), tagCut(mSpd, 'dao_phay', null, true), tagCut(mMot, 'dao_phay', null, true), tagCut(mG2, 'dao_phay', null, true));

  // 3. Máy Khoan: ẩn vỏ đầu khoan -> cắt dọc lộ puly đai thang + bánh răng dẫn trục chính & thanh răng tay quay
  const dGrp = drill.group; dGrp.children[2].visible = false;
  markKeepXray(dGrp.children[3]); markKeepXray(dGrp.children[8]); markKeepXray(dGrp.children[9]); markKeepXray(dGrp.children[10]); // wheel, work, hole, spindle
  const dHead = makeCutHousing(0.10, 0.09, 0.17, 0.005, dark); dHead.position.set(0, 0.325, -0.04);
  const dPulB = new THREE.Mesh(cylY(0.022, 0.022), steel); dPulB.position.set(0, 0.412, -0.150);
  const dPulF = new THREE.Mesh(cylY(0.024, 0.022), gold); dPulF.position.set(0, 0.412, 0.01);
  const vachB = new THREE.Mesh(rbox(0.004, 0.0235, 0.018, 0.001), gold), vachF = new THREE.Mesh(rbox(0.004, 0.0235, 0.018, 0.001), steel); vachB.position.z = 0.010; vachF.position.z = 0.011; dPulB.add(vachB); dPulF.add(vachF); // vạch để thấy puli quay
  const dBelt = daiNgang(0.01, 0.024, -0.150, 0.022, 0.010, beltM); dBelt.position.y = 0.412;
  const dMot = new THREE.Mesh(cylY(0.027, 0.070), dark); dMot.position.set(0, 0.366, -0.150); const dGia = new THREE.Mesh(rbox(0.040, 0.030, 0.040, 0.003), dark); dGia.position.set(0, 0.350, -0.118);
  // Ống trục chính không quay, mang thanh răng: bánh răng cùng trục tay quay lăn trên thanh răng để đưa mũi khoan xuống
  const dPinion = rangX(12, (2 * R_KHOAN) / 12, 0.012, steel, 0.005); dPinion.position.set(0, 0.315, Z_KHOAN);
  const trucTQ = new THREE.Mesh(cylX(0.005, 0.066), steel); trucTQ.position.set(0.028, 0.315, Z_KHOAN);
  const dOng = new THREE.Group(), ong = new THREE.Mesh(cylY(0.0125, 0.100), steel); ong.position.y = 0.092;
  const mK = (2 * R_KHOAN) / 12, tr = thanhRang(11, mK, 0.010, 0.0030, gold), trG = new THREE.Group(); tr.rotation.z = Math.PI / 2; trG.rotation.y = -Math.PI / 2; trG.position.set(0, 0.095, Z_KHOAN + R_KHOAN - 0.01); trG.add(tr); dOng.add(ong, trG); /* thanh răng dựng đứng, răng quay về phía bánh răng */ dOng.position.set(0, 0.256, 0.01);
  const dTruc = new THREE.Mesh(cylY(0.006, 0.184), steel); dTruc.position.y = 0.130; dGrp.children[10].add(dTruc); // trục then hoa trượt trong lòng puli
  dGrp.add(tagCut(dMot, 'tay_quay'), tagCut(dGia, 'tay_quay'), tagCut(dOng, 'tay_quay', null, true), tagCut(trucTQ, 'tay_quay', null, true));
  dGrp.add(tagCut(dHead, 'tay_quay'), tagCut(dPulB, 'tay_quay', null, true), tagCut(dPulF, 'tay_quay', null, true), tagCut(dBelt, 'tay_quay', null, true), tagCut(dPinion, 'tay_quay', null, true));

  // 4. Đúc khuôn cát + Rèn + Hàn + Mặt bích
  const [sandGrp, forgeGrp] = cw.gCast.children;
  for (let i = 2; i < sandGrp.children.length; i++) markKeepXray(sandGrp.children[i]);
  const sTrim = makeCutStrips([
    [-0.105, 0.061, 0.056, 0.062, 0.070, 0.002], [0.108, 0.061, 0.056, 0.056, 0.070, 0.002],
    [-0.105, 0.130, 0.056, 0.062, 0.068, 0.002], [0.108, 0.130, 0.056, 0.056, 0.068, 0.002],
  ]);
  sandGrp.add(tagCut(sTrim, 'vat_duc', null, true));
  const fCyl = makeCutCylChamber(0.032, 0.024, 0.072, dark); fCyl.position.set(0, 0.328, 0);
  const fFl = makeFlange(0.036, 0.005, 6, steel); fFl.position.set(0, 0.365, 0);
  forgeGrp.add(tagCut(fCyl, 'bua_ren'), tagCut(fFl, 'bua_ren', null, true));
  for (let i = 4; i < forgeGrp.children.length; i++) markKeepXray(forgeGrp.children[i]);
  for (let i = 3; i < cw.gWeld.children.length; i++) markKeepXray(cw.gWeld.children[i]);
  for (let i = 1; i < fl.gFlange.children.length; i++) markKeepXray(fl.gFlange.children[i]);

  // Pha ăn khớp: thanh răng ở phía +Z của bánh răng; khi ống trục ở vị trí đầu, khe răng ôm răng gần nhất
  const PHA_K = Math.PI / 2 + ((0.315 - (0.256 + 0.095)) / R_KHOAN) + Math.PI / 12;
  tGrp.userData.cc = {tSpd, tLay, tG4, mT}; mGrp.userData.cc = {mSpd, mG2, mM}; dGrp.userData.cc = {dPulB, dPulF, dPinion, dOng, tr, mK};
  return {
    sync(S, T) {
      const spin = T * ((S.rpm || 800) / 60) * 0.48;
      tSpd.rotation.x = spin; const hT = huongTu(0.158, -0.01, 0.112, -0.01); tLay.rotation.x = theoTru(spin, 16, 14, hT); tG4.rotation.x = theoTru(spin, 12, 18, hT);
      // Mỗi hộp truyền quay đúng bằng trục chính của máy đó
      const qP = mGrp.children[3].rotation.y, qK = dGrp.children[10].rotation.y; mSpd.rotation.y = qP; mG2.rotation.y = theoTru(qP, 16, 12, huongY(0, 0.02, 0, -0.036));
      dPulF.rotation.y = qK; dPulB.rotation.y = (qK * 0.024) / 0.022; dPinion.rotation.x = dGrp.children[3].rotation.x + PHA_K; dOng.position.y = dGrp.children[10].position.y;
    },
  };
}
