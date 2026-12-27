// Trạm 2B (3D Cắt dọc CAD): Bài 19 Cơ cấu Phối khí Xupap treo (Hình 19.6 KNTT · Cánh Diều H19.8) vs Xupap đặt (Hình 19.7 KNTT).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, slab} from '../kit/shapes.js';
import {rangZ, theoTru, huongZ} from '../kit/banh_rang.js';
import {Y0, tagPart, latY, makeGear, makeHelix, makePiston, makeConRod, makeCrankThrow, poseSliderCrank, makePoppetValve, makeBelt} from './cad_parts.js';

// Vấu cam và con đội đáy phẳng: hàm nang(θ) là độ nâng khi cam quay góc θ tính từ đỉnh vấu, lấy thẳng từ biên dạng nên hai mặt luôn chạm nhau
const RB = 0.012, GOC = 1.05;
export function nang(th, H = 0.0075) { let t = Math.atan2(Math.sin(th), Math.cos(th)); return Math.abs(t) >= GOC ? 0 : H * Math.cos((Math.PI * t) / (2 * GOC)) ** 4 + 0; }
const LAN = 0.004; // bán kính con lăn ở chân con đội
function makeCamLobe(thick = 0.012) {
  const s = new THREE.Shape(), f = (u) => RB + LAN + nang(u);
  for (let i = 0; i <= 200; i++) {
    const c = (i / 200) * Math.PI * 2, h = f(c), d = (f(c + 1e-3) - f(c - 1e-3)) / 2e-3, l = Math.hypot(h, d), a = Math.PI / 2 + c; // đỉnh vấu ở +Y
    const nx = (Math.cos(a) * h + Math.sin(a) * d) / l, ny = (Math.sin(a) * h - Math.cos(a) * d) / l, of = LAN + 0.0004, px = Math.cos(a) * h - nx * of, py = Math.sin(a) * h - ny * of; // 0,4 mm là phần vát mép của slab()
    i ? s.lineTo(px, py) : s.moveTo(px, py);
  }
  s.closePath(); const m = new THREE.Mesh(slab(s, thick, 0.0004, 6), MAT.accent()); m.castShadow = true; m.userData.keepXray = true; return m;
}
// Xupap nạp: mở lớn nhất ở 110° trục khuỷu sau ĐCT kì nạp, tức 55° trục cam
export const DINH_NAP = 110;
function conDoi(dai) { const g = new THREE.Group(), th = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, dai, 16), MAT.steel()); th.position.y = dai / 2 + LAN + 0.001; const l = new THREE.Mesh(new THREE.CylinderGeometry(LAN, LAN, 0.012, 16), MAT.gold()); l.rotation.x = Math.PI / 2; const ma = new THREE.Mesh(rbox(0.012, 0.006, 0.012, 0.001), MAT.steel()); ma.position.y = LAN; g.add(th, l); g.userData.dinh = dai + LAN + 0.001; return g; }

export function buildValvetrainRig() {
  const g = new THREE.Group();
  const R = 0.016, L = 0.056, yc = Y0 + 0.064;

  // ================= TRÁI (x = -0.195): XUPAP TREO (Cam -> Con đội -> Đũa đẩy -> Cần mở -> Xupap nắp máy) =================
  const gOhv = new THREE.Group(); gOhv.position.set(-0.195, 0, 0);
  const b1 = new THREE.Mesh(rbox(0.24, 0.018, 0.16, 0.004), MAT.dark()); b1.position.set(0, Y0 + 0.009, 0); gOhv.add(b1);
  const blk1 = new THREE.Mesh(rbox(0.18, 0.145, 0.036, 0.005), MAT.anod('#475569')); blk1.position.set(0, Y0 + 0.090, -0.026); gOhv.add(blk1);
  const cyl1 = latY([[0.024, 0.026], [0.032, 0.026], [0.032, 0.105], [0.024, 0.105]], 28, Math.PI * 0.15, Math.PI * 1.7, MAT.steel());
  cyl1.position.set(0.032, yc, 0); gOhv.add(cyl1);
  const head1 = new THREE.Mesh(rbox(0.13, 0.032, 0.088, 0.005), MAT.alu()); head1.position.set(0.015, Y0 + 0.185, -0.012); gOhv.add(head1);

  const crk1 = makeCrankThrow(R, 0.018); crk1.position.set(0.032, yc, 0);
  const crkG1 = makeGear(0.018, 0.012, 12, MAT.steel(), 0.006); crkG1.position.set(0.032, yc, 0.022);
  const rod1 = makeConRod(L, 0.010, 0.007, 0.007);
  const pis1 = makePiston({r: 0.023, h: 0.030});
  const camG1 = makeGear(0.034, 0.012, 24, MAT.gold(), 0.007); camG1.position.set(-0.048, Y0 + 0.070, 0.022);
  const lobe1 = makeCamLobe(); lobe1.position.set(-0.048, Y0 + 0.070, 0.004);
  const chain1 = makeBelt(0.032, yc, 0.018, -0.048, Y0 + 0.070, 0.034, 0.022, 0.0026, MAT.dark());
  gOhv.add(crk1, crkG1, rod1, pis1, camG1, lobe1, chain1);

  const yLan1 = Y0 + 0.070 + RB + LAN, tap1 = conDoi(0.020), X1 = -0.048, XV = 0.032, XG = -0.006, YG = Y0 + 0.244, dayGo = YG - 0.006, yDinhDua = dayGo, yChanDua = yLan1 + tap1.userData.dinh, LD = yDinhDua - yChanDua;
  const push1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0034, 0.0034, LD, 12), MAT.glossy('#f97316')), STV = dayGo - (Y0 + 0.172); // đũa đẩy và đuôi xupap dài đúng tới cò mổ
  const rkr1 = new THREE.Group(); rkr1.position.set(XG, YG, 0.004);
  const rArm = new THREE.Mesh(rbox(0.094, 0.012, 0.014, 0.004), MAT.alu());
  const rPivot = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.028, 14), MAT.dark()); rPivot.rotation.x = Math.PI / 2;
  const rPost = new THREE.Mesh(rbox(0.016, 0.046, 0.016, 0.003), MAT.steel()); rPost.position.set(-0.006, Y0 + 0.222, -0.012);
  rkr1.add(rArm, rPivot);
  const v1 = makePoppetValve(0.012, STV, '#16a34a');
  const sp1 = makeHelix(0.0085, 0.0016, 5, 0.034, MAT.steel());
  gOhv.add(tap1, push1, rkr1, rPost, v1, sp1);
  tagPart(gOhv, 'ohv_rocker', 'prog'); g.add(gOhv);

  // ================= PHẢI (x = +0.195): XUPAP ĐẶT (Cam -> Con đội đẩy trực tiếp Xupap trong thân máy) =================
  const gSv = new THREE.Group(); gSv.position.set(0.195, 0, 0);
  const b2 = new THREE.Mesh(rbox(0.24, 0.018, 0.16, 0.004), MAT.dark()); b2.position.set(0, Y0 + 0.009, 0); gSv.add(b2);
  const blk2 = new THREE.Mesh(rbox(0.18, 0.145, 0.036, 0.005), MAT.anod('#334155')); blk2.position.set(0, Y0 + 0.090, -0.026); gSv.add(blk2);
  const cyl2 = latY([[0.024, 0.026], [0.032, 0.026], [0.032, 0.105], [0.024, 0.105]], 28, Math.PI * 0.15, Math.PI * 1.7, MAT.steel());
  cyl2.position.set(0.032, yc, 0); gSv.add(cyl2);
  const head2 = new THREE.Mesh(rbox(0.145, 0.024, 0.088, 0.005), MAT.alu()); head2.position.set(-0.005, Y0 + 0.180, -0.010); gSv.add(head2);

  const crk2 = makeCrankThrow(R, 0.018); crk2.position.set(0.032, yc, 0);
  const crkG2 = rangZ(16, (2 * Math.hypot(0.054, 0.002)) / 48, 0.012, MAT.steel(), 0.006); crkG2.position.set(0.032, yc, 0.022);
  const rod2 = makeConRod(L, 0.010, 0.007, 0.007);
  const pis2 = makePiston({r: 0.023, h: 0.030});
  const XC2 = -0.022, YC2 = Y0 + 0.066, m2 = (2 * Math.hypot(0.054, 0.002)) / 48, camG2 = rangZ(32, m2, 0.012, MAT.gold(), 0.007); camG2.position.set(XC2, YC2, 0.022);
  const lobe2 = makeCamLobe(); lobe2.position.set(-0.022, Y0 + 0.066, 0.004);
  gSv.add(crk2, crkG2, rod2, pis2, camG2, lobe2);

  const tap2 = conDoi(0.018), yLan2 = Y0 + 0.066 + RB + LAN, STV2 = Y0 + 0.160 - (yLan2 + tap2.userData.dinh); // đuôi xupap tì đúng đỉnh con đội
  const guide2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.036, 16, 1, false, Math.PI * 0.2, Math.PI * 1.6), MAT.anod('#64748b'));
  guide2.material.side = THREE.DoubleSide; guide2.position.set(-0.022, Y0 + 0.128, 0.004);
  const v2 = makePoppetValve(0.012, STV2, '#0284c7');
  const sp2 = makeHelix(0.009, 0.0016, 5, 0.034, MAT.steel());
  gSv.add(tap2, guide2, v2, sp2);
  tagPart(gSv, 'sv_direct', 'prog'); g.add(gSv);

  g.userData = {crkG1, camG1, lobe1, tap1, push1, rkr1, v1, crkG2, camG2, lobe2, tap2, v2, pis1, pis2, crk1, LD, STV, STV2, XG, XV, X1, YG, RB, LAN, m2, yc};
  function update(S) {
    const a720 = S.prog * Math.PI * 4, camA = a720 * 0.5;
    // Xích cam: trục cam quay cùng chiều trục khuỷu. Cặp bánh răng cam: quay ngược chiều. Cả hai đều bằng nửa tốc độ.
    const cam = camA - ((DINH_NAP / 2) * Math.PI) / 180, lift = nang(cam);
    crkG1.rotation.z = -a720; camG1.rotation.z = -camA; lobe1.rotation.z = -cam;
    poseSliderCrank(a720, R, L, yc, 0, crk1, rod1, pis1);
    pis1.position.x = 0.032; rod1.position.x += 0.032;

    crkG2.rotation.z = -a720; camG2.rotation.z = theoTru(-a720, 16, 32, huongZ(0.032, yc, XC2, YC2)); lobe2.rotation.z = cam;
    poseSliderCrank(a720, R, L, yc, 0, crk2, rod2, pis2);
    pis2.position.x = 0.032; rod2.position.x += 0.032;

    tap1.position.set(X1, yLan1 + lift, 0.004); push1.position.set(X1, yChanDua + lift + LD / 2, 0.004);
    // Cò mổ: đầu trái theo đũa đẩy, đầu phải đè đuôi xupap; tỉ số đòn 42 : 38
    const goc = Math.asin(lift / (XG - X1)), mo1 = Math.sin(goc) * (XV - XG); rkr1.rotation.z = -goc;
    v1.position.set(XV, Y0 + 0.172 - mo1, 0.004); sp1.position.set(XV, Y0 + 0.200, 0.004); sp1.scale.y = (STV - 0.030 - mo1 - 0.004) / 0.034;

    tap2.position.set(XC2, yLan2 + lift, 0.004); v2.position.set(XC2, Y0 + 0.160 + lift, 0.004); v2.rotation.z = Math.PI;
    // Lò xo ép giữa ống dẫn hướng cố định và đĩa chặn trên đuôi xupap, nên ngắn lại khi xupap mở
    const yDia = yLan2 + lift + tap2.userData.dinh + 0.003, yOng = Y0 + 0.128; sp2.position.set(XC2, yDia, 0.004); sp2.scale.y = (yOng - yDia) / 0.034;
    Object.assign(g.userData, {lift, mo1, cam});
  }
  return {group: g, update};
}
