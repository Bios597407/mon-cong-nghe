// Nâng cấp CAD Cắt dọc viền đỏ (#b91c1c) & bánh răng/trục/xi-lanh nội thất cho Xưởng Gia công Chặng 2.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongX, alongY} from '../kit/shapes.js';
import {tagCut, markKeepXray, makeCutHousing, makeCutCylChamber, makeGear, makeFlange, makeCutStrips} from '../kit/cad_cut.js';

const cylX = (r, l, f = 0.001) => alongX(roundCyl(r, -l / 2, l / 2, f, f, 20));
const cylY = (r, h, f = 0.001) => alongY(roundCyl(r, -h / 2, h / 2, f, f, 20));

/** Biến đổi hộp tốc độ Tiện/Phay/Khoan + Khuôn Đúc/Rèn sang cấu trúc CAD cắt dọc lộ cơ cấu quay bên trong. */
export function attachShopCutaways(turn, mill, drill, cw, fl) {
  const dark = MAT.dark(), steel = MAT.steel(), gold = MAT.gold(), beltM = MAT.rubber();

  // 1. Máy Tiện: ẩn hộp hs đặc -> thay hộp tốc độ cắt dọc lộ 2 trục + 3 bánh răng quay đồng bộ RPM
  const tGrp = turn.group; tGrp.children[1].visible = false; // giữ nguyên tag hop_toc_do từ shell ngoài
  markKeepXray(tGrp.children[2]); markKeepXray(tGrp.children[3]); markKeepXray(tGrp.children[4]); // ts, chuck, car
  const tHead = makeCutHousing(0.11, 0.14, 0.145, 0.006, dark); tHead.position.set(-0.175, 0.148, -0.01);
  const tSpd = new THREE.Group(); tSpd.position.set(-0.175, 0.158, -0.01);
  const tShaft = new THREE.Mesh(cylX(0.012, 0.115), steel);
  const tG1 = makeGear(0.028, 0.012, 16, steel, 0.011); tG1.geometry.rotateY(Math.PI / 2); tG1.position.x = -0.022;
  const tG2 = makeGear(0.021, 0.012, 12, gold, 0.011); tG2.geometry.rotateY(Math.PI / 2); tG2.position.x = 0.018;
  tSpd.add(tShaft, tG1, tG2);
  const tLay = new THREE.Group(); tLay.position.set(-0.175, 0.112, -0.01);
  const tG3 = makeGear(0.022, 0.012, 14, steel, 0.006); tG3.geometry.rotateY(Math.PI / 2); tG3.position.x = -0.022;
  tLay.add(new THREE.Mesh(cylX(0.008, 0.095), steel), tG3);
  tGrp.add(tagCut(tHead, 'hop_toc_do'), tagCut(tSpd, 'hop_toc_do', null, true), tagCut(tLay, 'hop_toc_do', null, true));

  // 2. Máy Phay: ẩn đầu phay đặc -> vỏ cắt dọc lộ bánh răng & trục chính dọc
  const mGrp = mill.group; mGrp.children[2].visible = false;
  markKeepXray(mGrp.children[3]); markKeepXray(mGrp.children[4]); // cutter, tbl
  const mHead = makeCutHousing(0.10, 0.095, 0.15, 0.005, dark); mHead.position.set(0, 0.295, -0.02);
  const mSpd = new THREE.Group(); mSpd.position.set(0, 0.295, 0.02);
  const mShaft = new THREE.Mesh(cylY(0.012, 0.088), steel);
  const mG1 = makeGear(0.028, 0.012, 16, gold, 0.010); mG1.geometry.rotateX(Math.PI / 2); mG1.position.y = -0.008;
  mSpd.add(mShaft, mG1);
  const mMot = new THREE.Mesh(cylY(0.024, 0.064), steel); mMot.position.set(0, 0.300, -0.056);
  const mG2 = makeGear(0.020, 0.011, 12, steel, 0.008); mG2.geometry.rotateX(Math.PI / 2); mG2.position.set(0, 0.287, -0.030);
  mGrp.add(tagCut(mHead, 'dao_phay'), tagCut(mSpd, 'dao_phay', null, true), tagCut(mMot, 'dao_phay', null, true), tagCut(mG2, 'dao_phay', null, true));

  // 3. Máy Khoan: ẩn vỏ đầu khoan -> cắt dọc lộ puly đai thang + bánh răng dẫn trục chính & thanh răng tay quay
  const dGrp = drill.group; dGrp.children[2].visible = false;
  markKeepXray(dGrp.children[3]); markKeepXray(dGrp.children[8]); markKeepXray(dGrp.children[9]); markKeepXray(dGrp.children[10]); // wheel, work, hole, spindle
  const dHead = makeCutHousing(0.10, 0.09, 0.17, 0.005, dark); dHead.position.set(0, 0.325, -0.04);
  const dPulB = new THREE.Mesh(cylY(0.022, 0.028), steel); dPulB.position.set(0, 0.332, -0.095);
  const dPulF = new THREE.Mesh(cylY(0.024, 0.028), gold); dPulF.position.set(0, 0.332, 0.01);
  const dBelt = new THREE.Mesh(rbox(0.048, 0.010, 0.115, 0.002), beltM); dBelt.position.set(0, 0.338, -0.042);
  const dPinion = makeGear(0.016, 0.009, 12, steel, 0.005); dPinion.geometry.rotateY(Math.PI / 2); dPinion.position.set(0.022, 0.312, 0.01);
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

  return {
    sync(S, T) {
      const spin = T * ((S.rpm || 800) / 60) * 0.48;
      tSpd.rotation.x = spin; tLay.rotation.x = -spin * 1.25;
      mSpd.rotation.y = -spin * 1.4; mG2.rotation.y = spin * 2.1;
      dPulB.rotation.y = spin * 1.8; dPulF.rotation.y = spin * 1.4; dPinion.rotation.x = -S.prog * 3.0;
    },
  };
}
