// Cụm li hợp ma sát một đĩa, cắt dọc, dùng chung cho Trạm 2 và trang Gạt số. Trục nằm theo X, động cơ ở phía −X.
// Kích thước nối nhau thật: đóng thì bánh đà, đĩa ma sát, đĩa ép áp khít; đạp thì vòng bi tì đẩy đầu trong đòn mở, đầu ngoài đòn mở kéo đĩa ép rời ra.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, merge} from '../kit/shapes.js';
import {makeHelix, tagCut, markKeepXray} from '../kit/cad_cut.js';
import {latY, cylX, flangeX, makeGearX} from './cad_drv.js';

export const LH = {
  matBanhDa: -0.0675, nuaDia: 0.0058, nuaEp: 0.008, mo: 0.0126, // mặt ma sát bánh đà; nửa bề dày đĩa ma sát, đĩa ép; quãng đĩa ép lùi lại khi cắt hẳn (vẽ phóng to, thật khoảng 1 đến 2 mm)
  rGoi: 0.046, xGoi: -0.004, ngoai: 0.014, trong: 0.024, // đòn mở: chỗ tựa trên vỏ, cánh tay ngoài (kéo đĩa ép) và cánh tay trong (chịu vòng bi tì)
  nuaDon: 0.0023, tuDo: 0.0020, matVong: -0.0410, // khe tự do giữa vòng bi tì và đòn mở khi nhả; mặt đẩy của vòng bi tì tính từ chốt
  xCang: 0.040, hCang: 0.054, dCang: 0.050, // càng mở: gối xoay cố định, cánh tay trên và dưới
};
/** Vị trí mọi chi tiết theo phần trăm đạp bàn đạp. Phép tính thuần, kiểm thử được. */
export function viTriLiHop(pct) {
  const p = Math.max(0, Math.min(100, pct)), tuDo = Math.min(1, p / 12) * LH.tuDo, lui = (Math.max(0, p - 12) / 88) * LH.mo;
  const dia = LH.matBanhDa + LH.nuaDia + lui / 2, ep = LH.matBanhDa + LH.nuaDia * 2 + LH.nuaEp + lui, goc = Math.asin(Math.max(-1, Math.min(1, (lui - LH.mo / 2) / LH.ngoai))), goc0 = Math.asin(-LH.mo / 2 / LH.ngoai);
  const dauTrong = (a) => LH.xGoi - LH.trong * Math.sin(a) + LH.nuaDon * Math.cos(a), dichVong = tuDo + dauTrong(goc0) - dauTrong(goc); // vòng bi tì sang trái
  const chot = dauTrong(goc0) + LH.tuDo - LH.matVong - dichVong, cang = Math.atan2(LH.xCang - chot, LH.hCang);
  return {pct: p, lui, dia, ep, goc, dauTrong: dauTrong(goc), matVong: chot + LH.matVong, chot, cang, duoiCang: LH.xCang + LH.dCang * Math.sin(cang), khe1: dia - LH.nuaDia - LH.matBanhDa, khe2: ep - LH.nuaEp - (dia + LH.nuaDia), loXo: 0.011 - (ep + LH.nuaEp)};
}

export function nuaVoCat(prof, seg, matNgoai, matCat) { // vỏ tròn xoay cắt bỏ nửa trước, mặt cắt tô màu
  const grp = new THREE.Group(), n = prof.length, pos = [], pt = (x, r, a) => [x, r * Math.cos(a), r * Math.sin(a)];
  for (let s = 0; s < seg; s++) { const a0 = -Math.PI + (Math.PI * s) / seg, a1 = -Math.PI + (Math.PI * (s + 1)) / seg; for (let i = 0; i < n; i++) { const [x0, r0] = prof[i], [x1, r1] = prof[(i + 1) % n], A = pt(x0, r0, a0), B = pt(x1, r1, a0), C = pt(x1, r1, a1), D = pt(x0, r0, a1); pos.push(...A, ...B, ...C, ...A, ...C, ...D); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); const m2 = matNgoai.clone(); m2.side = THREE.DoubleSide; const vo = new THREE.Mesh(g, m2); vo.castShadow = vo.receiveShadow = true;
  const tris = THREE.ShapeUtils.triangulateShape(prof.map(([x, r]) => new THREE.Vector2(x, r)), []);
  for (const a of [-Math.PI, 0]) { const c = []; for (const t of tris) for (const i of t) c.push(...pt(prof[i][0], prof[i][1], a)); const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(c, 3)); cg.computeVertexNormals(); const cap = new THREE.Mesh(cg, matCat); cap.position.z = 0.0004; grp.add(cap); }
  grp.add(vo); return grp;
}
const hop = (w, h, d, x, y, z, mat) => { const m = new THREE.Mesh(rbox(w, h, d, Math.min(w, h, d) * 0.18), mat); m.position.set(x, y, z); m.castShadow = true; return m; };

/** dai: tọa độ X đầu phải của trục li hợp. coCang: có vẽ càng mở và gối càng hay không. */
export function dungLiHop({dai = 0.21, coCang = true} = {}) {
  const g = new THREE.Group(), matCut = new THREE.MeshStandardMaterial({color: '#dc2626', roughness: 0.35, metalness: 0.1, side: THREE.DoubleSide}), matCutEp = new THREE.MeshStandardMaterial({color: '#93c5fd', roughness: 0.32, metalness: 0.25, side: THREE.DoubleSide});
  // 1. Phần quay cùng trục khuỷu: bánh đà, vỏ, đĩa ép, lò xo ép, đòn mở
  const chuDong = new THREE.Group(), crankTail = cylX(0.015, 0.015, 0.068, 20, MAT.steel()); crankTail.position.x = -0.115;
  const flywheel = makeGearX(0.088, 0.020, 40, MAT.anod('#334155'), 0.012); flywheel.position.x = -0.082;
  const fwFriction = cylX(0.0705, 0.0705, 0.005, 36, MAT.alu()); fwFriction.position.x = LH.matBanhDa - 0.0025;
  const pilotBrg = cylX(0.012, 0.012, 0.006, 18, MAT.anod('#b45309')); pilotBrg.position.x = -0.0695;
  const coverBolts = flangeX(0.0815, 0.004, 12, MAT.anod('#64748b')); { const gg = []; for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * Math.PI * 2, b = new THREE.CylinderGeometry(0.0028, 0.0028, 0.005, 6); b.rotateZ(Math.PI / 2); b.translate(0, 0.0785 * Math.cos(a), 0.0785 * Math.sin(a)); gg.push(b); } coverBolts.geometry = merge(gg); } coverBolts.position.x = -0.0615;
  chuDong.add(crankTail, flywheel, fwFriction, pilotBrg, coverBolts); tagCut(chuDong, 'flywheel_1', null, true);
  const vo = nuaVoCat([[-0.072, 0.0725], [-0.072, 0.0845], [-0.064, 0.0845], [-0.064, 0.0785], [0.018, 0.0785], [0.018, 0.030], [0.011, 0.030], [0.011, 0.0725]], 30, MAT.anod('#cbd5e1'), matCut); tagCut(vo, 'pressure_plate_3');
  const ep = nuaVoCat([[-LH.nuaEp, 0.025], [-LH.nuaEp, 0.069], [LH.nuaEp, 0.069], [LH.nuaEp, 0.025]], 28, MAT.anod('#64748b'), matCutEp); tagCut(ep, 'pressure_plate_3', null, true);
  // Đĩa ép và vỏ là khối tròn xoay nên nhìn không ra là đang quay: lò xo, đòn mở và tai kéo quay theo để thấy rõ
  const quay = new THREE.Group(), loXo = [], don = [], tai = [];
  for (let i = 0; i < 4; i++) { const o = new THREE.Group(); o.rotation.x = Math.PI / 4 + (i * Math.PI) / 2; const s = makeHelix(0.0068, 0.0016, 5, 0.040, MAT.gold()); s.rotation.z = Math.PI / 2; s.position.set(0.011, 0.056, 0); o.add(s); quay.add(o); loXo.push(s); }
  for (let i = 0; i < 2; i++) {
    const o = new THREE.Group(); o.rotation.x = i * Math.PI; const piv = new THREE.Group(); piv.position.set(LH.xGoi, LH.rGoi, 0);
    piv.add(hop(LH.nuaDon * 2, LH.ngoai + LH.trong, 0.009, 0, (LH.ngoai - LH.trong) / 2, 0, MAT.anod('#eab308'))); const chot = new THREE.Mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 0.020, 12), MAT.dark()); chot.rotation.x = Math.PI / 2; piv.add(chot);
    const taiEp = new THREE.Group(); taiEp.add(hop(0.030, 0.005, 0.004, 0.015, LH.rGoi + LH.ngoai, 0.0068, MAT.anod('#64748b')), hop(0.030, 0.005, 0.004, 0.015, LH.rGoi + LH.ngoai, -0.0068, MAT.anod('#64748b'))); const ct = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.018, 10), MAT.steel()); ct.rotation.x = Math.PI / 2; ct.position.set(0.0296, LH.rGoi + LH.ngoai, 0); taiEp.add(ct);
    o.add(piv, taiEp, hop(0.017, 0.007, 0.0035, 0.0035, LH.rGoi, 0.0082, MAT.anod('#cbd5e1')), hop(0.017, 0.007, 0.0035, 0.0035, LH.rGoi, -0.0082, MAT.anod('#cbd5e1'))); quay.add(o); don.push(piv); tai.push(taiEp);
  }
  tagCut(quay, 'pressure_plate_3', null, true);
  // 2. Phần bị động: đĩa ma sát trượt trên then hoa của trục li hợp
  const dia = new THREE.Group(), matFriction = new THREE.MeshStandardMaterial({color: '#d97706', emissive: '#ef4444', emissiveIntensity: 0, roughness: 0.55, metalness: 0.08});
  const linL = latY([[0.038, -0.0020], [0.068, -0.0020], [0.068, 0.0020], [0.038, 0.0020], [0.038, -0.0020]], 36, 0, Math.PI * 2, matFriction); linL.geometry.rotateZ(-Math.PI / 2); linL.position.x = -(LH.nuaDia - 0.0020); linL.userData.dynMat = true; const linR = linL.clone(); linR.position.x = LH.nuaDia - 0.0020; linR.userData.dynMat = true;
  dia.add(cylX(0.066, 0.066, 0.0036, 32, MAT.alu()), linL, linR, cylX(0.019, 0.019, 0.020, 20, MAT.anod('#334155'))); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; dia.add(hop(0.0215, 0.006, 0.0026, 0, 0.0165 * Math.cos(a), 0.0165 * Math.sin(a), MAT.gold())); } tagCut(dia, 'clutch_disc_2', 'clutch', true);
  const truc = new THREE.Group(), shPilot = cylX(0.0075, 0.0075, 0.022, 14, MAT.steel()); shPilot.position.x = -0.066; const shSpline = makeGearX(0.0112, 0.050, 12, MAT.anod('#475569'), 0.005); shSpline.position.x = -0.040; const dTr = dai + 0.016, shSmooth = cylX(0.0100, 0.0100, dTr, 20, MAT.anod('#60a5fa')); shSmooth.position.x = dai - dTr / 2; truc.add(shPilot, shSpline, shSmooth); for (const s of [1, -1]) truc.add(hop(Math.max(0.02, dai - 0.085), 0.0016, 0.0024, (dai + 0.075) / 2, s * 0.0103, 0, MAT.dark())); tagCut(truc, 'clutch_disc_2', null, true);
  // 3. Vòng bi tì trượt trên ống dẫn, càng mở xoay quanh gối cố định
  const ong = cylX(0.0135, 0.0135, 0.080, 20, MAT.anod('#94a3b8')); ong.position.x = 0.026;
  const vong = new THREE.Group(), race = cylX(0.0255, 0.0255, 0.010, 26, MAT.anod('#0284c7')); race.position.x = LH.matVong + 0.005; const bac = cylX(0.0172, 0.0172, 0.041, 22, MAT.alu()); bac.position.x = -0.0115; const chotV = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.056, 12), MAT.steel()); chotV.rotation.x = Math.PI / 2; for (const a of [0, 2.1, 4.2]) race.add(hop(0.0008, 0.005, 0.002, -0.0052, 0.0215 * Math.cos(a), 0.0215 * Math.sin(a), MAT.shell('#e2e8f0'))); vong.add(bac, race, chotV); tagCut(vong, 'release_bearing_5', 'clutch', true);
  const cang = new THREE.Group(); cang.position.set(LH.xCang, -LH.hCang, 0);
  if (coCang) { const boss = new THREE.CylinderGeometry(0.010, 0.010, 0.022, 16); boss.rotateX(Math.PI / 2); const duoi = rbox(0.010, 0.046, 0.013, 0.002); duoi.translate(0, -0.026, 0); const cau = rbox(0.011, 0.012, 0.062, 0.002); cau.translate(0, 0.013, 0); const t1 = rbox(0.009, 0.050, 0.008, 0.002); t1.translate(0, 0.036, 0.0265); const t2 = t1.clone(); t2.translate(0, 0, -0.053); const m = new THREE.Mesh(merge([boss, duoi, cau, t1, t2]), MAT.anod('#94a3b8')); m.castShadow = true; const chot = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0052, 0.052, 14), MAT.gold()); chot.rotation.x = Math.PI / 2; cang.add(m, chot); tagCut(cang, 'release_bearing_5', 'clutch', true); }
  g.add(chuDong, vo, ep, quay, dia, truc, ong, vong, cang); [chuDong, quay, dia, truc, vong, cang].forEach(markKeepXray);

  /** pct: đạp bàn đạp; aDc: góc trục khuỷu; aTr: góc trục li hợp (trục vào hộp số). */
  function dat(pct, aDc, aTr) {
    const v = viTriLiHop(pct); ep.position.x = v.ep; dia.position.x = v.dia; loXo.forEach((s) => { s.scale.y = v.loXo / 0.040; }); don.forEach((p) => { p.rotation.z = -v.goc; }); tai.forEach((t) => { t.position.x = v.ep + LH.nuaEp; });
    vong.position.x = v.chot; cang.rotation.z = v.cang; chuDong.rotation.x = quay.rotation.x = aDc; dia.rotation.x = truc.rotation.x = aTr; race.rotation.x = v.matVong - v.dauTrong < 2e-4 ? aDc : race.rotation.x; return v;
  }
  dat(0, 0, 0); return {group: g, dat, chuDong, vo, ep, quay, dia, truc, vong, race, cang, don, loXo, linL, matFriction, flywheel};
}
