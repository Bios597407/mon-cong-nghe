// Hình học CAD chuẩn kỹ thuật Trạm 1: Mặt cắt chữ U 7 lớp Lốp không săm (KNTT H23.4), Vành lòng trũng (H23.3a/b) & Biến dạng bẹp đáy giữ tròn vành.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {slab, hole, merge} from '../kit/shapes.js';
import {tagCut} from '../kit/cad_cut.js';
import {cylZ} from './cad_chs.js';

export const R_TIRE_OUT = 0.124;
export const R_RIM_FLANGE = 0.078;

/** Đường cong tiết diện chữ U chuẩn của lốp radial không săm: s ∈ [-1..1] từ tanh trái → hông → vai → đỉnh → tanh phải. */
function tireProfilePt(s) {
  const a = Math.abs(s), sgn = s < 0 ? -1 : 1;
  // Nội suy mượt 6 mốc kỹ thuật (r tính theo mét, z là tọa độ ngang mặt lốp)
  const keys = [
    [0.00, 0.1055, 0.000], [0.28, 0.1045, 0.022], [0.48, 0.1010, 0.036],
    [0.68, 0.0925, 0.0415], [0.86, 0.0815, 0.0365], [1.00, 0.0725, 0.0285],
  ];
  for (let i = 0; i < keys.length - 1; i++) {
    const [s0, r0, z0] = keys[i], [s1, r1, z1] = keys[i + 1];
    if (a <= s1 + 1e-6) {
      const t = (a - s0) / Math.max(1e-6, s1 - s0);
      return [r0 + (r1 - r0) * t, sgn * (z0 + (z1 - z0) * t)];
    }
  }
  return [0.0725, sgn * 0.0285];
}

/** Tạo tiết diện dải lớp uốn cong theo pháp tuyến đường chữ U trong khoảng s ∈ [sMin..sMax], dày từ offIn đến offOut. */
export function makeTireRibbon(sMin, sMax, offIn, offOut, mat, aStart, aLen, segS = 22, segPhi = 44) {
  const cPts = [];
  for (let i = 0; i <= segS; i++) cPts.push(tireProfilePt(sMin + (sMax - sMin) * (i / segS)));
  const nrm = cPts.map((_, i) => {
    const p0 = cPts[Math.max(0, i - 1)], p1 = cPts[Math.min(segS, i + 1)];
    const dr = p1[0] - p0[0], dz = p1[1] - p0[1], L = Math.hypot(dr, dz) || 1;
    // Pháp tuyến hướng ra ngoài (tăng r tại đỉnh z=0, tăng |z| tại thành bên)
    let nr = dz / L, nz = -dr / L;
    if (cPts[i][0] > 0.098 && nr < 0) { nr = -nr; nz = -nz; }
    else if (cPts[i][0] <= 0.098 && nz * cPts[i][1] < 0) { nr = -nr; nz = -nz; }
    return [nr, nz];
  });
  const outPts = cPts.map(([r, z], i) => new THREE.Vector2(r + nrm[i][0] * offOut, z + nrm[i][1] * offOut));
  const inPts = cPts.map(([r, z], i) => new THREE.Vector2(r + nrm[i][0] * offIn, z + nrm[i][1] * offIn)).reverse();
  const closed = [...outPts, ...inPts, outPts[0].clone()];
  const g = new THREE.LatheGeometry(closed, segPhi, aStart, aLen);
  g.rotateX(Math.PI / 2);
  const m = mat.clone(); m.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.keepXray = true;
  mesh.userData.origPos = new Float32Array(g.attributes.position.array);
  return mesh;
}

/** Tạo vòng tiết diện đa giác kín bất kỳ xoay quanh trục Z (dùng cho lòng vành trũng, tanh thép 6, đệm tanh tam giác 7). */
export function makePolyLatheZ(polyRZ, mat, aStart = 0, aLen = Math.PI * 2, segPhi = 44, storeOrig = false) {
  const pts = polyRZ.map(([r, z]) => new THREE.Vector2(r, z));
  pts.push(pts[0].clone());
  const g = new THREE.LatheGeometry(pts, segPhi, aStart, aLen);
  g.rotateX(Math.PI / 2);
  const m = mat.clone(); m.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.keepXray = true;
  if (storeOrig) mesh.userData.origPos = new Float32Array(g.attributes.position.array);
  return mesh;
}

/** Tạo vành lòng trũng tiêu chuẩn lốp không săm (Drop-Center Rim Well + Gờ chặn tanh + Đĩa ô tô con H23.3a & Xe tải H23.3b). */
export function makeDropCenterRims() {
  // Biên dạng lòng vành trũng (trái → gờ định vị tanh → hõm giữa drop-center R=0.060 → gờ phải)
  const rimOuter = [
    [0.0785, -0.0345], [0.0720, -0.0320], [0.0720, -0.0215], [0.0735, -0.0195],
    [0.0605, -0.0125], [0.0605, 0.0125], [0.0735, 0.0195],
    [0.0720, 0.0215], [0.0720, 0.0320], [0.0785, 0.0345],
  ];
  const rimInner = rimOuter.slice().reverse().map(([r, z]) => [r - 0.0038, z]);
  const rimProf = [...rimOuter, ...rimInner];

  // 1) Vành hợp kim đúc liền đĩa 5 chấu đôi (Ô tô con · KNTT H23.3a)
  const rimCar = new THREE.Group();
  rimCar.add(makePolyLatheZ(rimProf, MAT.alu(), 0, Math.PI * 2, 48));
  const sCar = new THREE.Shape(); sCar.absarc(0, 0, 0.061, 0, Math.PI * 2, false); sCar.holes.push(hole(0, 0, 0.014, 18));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.15;
    sCar.holes.push(hole(Math.cos(a) * 0.039, Math.sin(a) * 0.039, 0.0125, 16));
  }
  const discCar = new THREE.Mesh(slab(sCar, 0.010, 0.001, 20), MAT.alu()); discCar.position.z = 0.012;
  const capCar = cylZ(0.016, 0.016, 0.018, 18, MAT.dark()); capCar.position.z = 0.014;
  rimCar.add(discCar, capCar);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.46, lug = cylZ(0.0032, 0.0032, 0.015, 6, MAT.steel());
    lug.position.set(Math.cos(a) * 0.023, Math.sin(a) * 0.023, 0.016); rimCar.add(lug);
  }
  tagCut(rimCar, 'rim_disc_1', null, true);

  // 2) Vành thép lòng sâu lệch tâm hàn với đĩa lỗ tròn 8 bu-lông (Ô tô tải · KNTT H23.3b)
  const rimTruck = new THREE.Group();
  rimTruck.add(makePolyLatheZ(rimProf, MAT.anod('#475569'), 0, Math.PI * 2, 48));
  // Lòng bát thép lệch tâm sâu của vành xe tải
  const dishProf = [[0.060, 0.008], [0.056, 0.008], [0.044, -0.014], [0.020, -0.014], [0.020, -0.020], [0.048, -0.020], [0.060, 0.002]];
  rimTruck.add(makePolyLatheZ(dishProf, MAT.anod('#334155'), 0, Math.PI * 2, 40));
  const sTrk = new THREE.Shape(); sTrk.absarc(0, 0, 0.056, 0, Math.PI * 2, false); sTrk.holes.push(hole(0, 0, 0.018, 18));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    sTrk.holes.push(hole(Math.cos(a) * 0.043, Math.sin(a) * 0.043, 0.0062, 12));
  }
  const discTrk = new THREE.Mesh(slab(sTrk, 0.008, 0.001, 18), MAT.anod('#64748b')); discTrk.position.z = -0.014;
  const hubTrk = cylZ(0.020, 0.022, 0.042, 18, MAT.dark()); hubTrk.position.z = -0.002;
  rimTruck.add(discTrk, hubTrk);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8, stud = cylZ(0.0028, 0.0028, 0.016, 6, MAT.steel());
    stud.position.set(Math.cos(a) * 0.029, Math.sin(a) * 0.029, -0.010); rimTruck.add(stud);
  }
  tagCut(rimTruck, 'rim_disc_1', null, true);

  // (3) Van bơm khí bằng đồng xuyên thẳng qua thành lòng vành trũng vào khoang khí nén (r = 0.0605)
  const valveGrp = new THREE.Group();
  const vPhi = Math.PI * 0.72; // Nằm trọn trong cửa sổ cắt mở góc trên-phải để thấy rõ cả đầu vào khoang hơi
  const vStem = new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0030, 0.022, 12), MAT.gold());
  const vBase = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0052, 0.004, 12), MAT.dark()); vBase.position.y = -0.007;
  const vNut = new THREE.Mesh(new THREE.CylinderGeometry(0.0046, 0.0046, 0.0035, 6), MAT.steel()); vNut.position.y = 0.002;
  const vCap = new THREE.Mesh(new THREE.CylinderGeometry(0.0030, 0.0030, 0.0045, 10), MAT.dark()); vCap.position.y = 0.012;
  valveGrp.add(vStem, vBase, vNut, vCap);
  const vx = Math.sin(vPhi) * 0.056, vy = -Math.cos(vPhi) * 0.056;
  valveGrp.position.set(vx, vy, 0.002);
  valveGrp.rotation.z = vPhi; // Trục +Y hướng vào tâm vành (nắp bơm), đầu -Y xuyên ra lòng vành vào khoang hơi
  tagCut(valveGrp, 'rim_disc_1', null, true);

  return {rimCar, rimTruck, valveGrp};
}

/** Biến dạng ĐÚNG VẬT LÝ chỉ phần đáy cao su tiếp xúc mặt đường (vành kim loại giữ tròn 100%, không méo elip!). */
export function applyTireBottomDeflect(rubberMeshes, flatDrop, treadScale = 1.0) {
  const yCut = -R_RIM_FLANGE - 0.003; // Không bao giờ chạm tới vùng vành kim loại r <= 0.078
  const yFloor = -R_TIRE_OUT + flatDrop;
  const denom = Math.max(1e-4, yCut - (-R_TIRE_OUT));
  const bulgeK = (flatDrop / 0.014) * 0.20;
  for (const mesh of rubberMeshes) {
    const orig = mesh.userData.origPos;
    if (!orig) continue;
    const isTread = !!mesh.userData.isTreadRib;
    const pos = mesh.geometry.attributes.position, arr = pos.array;
    for (let i = 0; i < orig.length; i += 3) {
      let x = orig[i], y = orig[i + 1], z = orig[i + 2];
      if (isTread) {
        const r = Math.hypot(x, y);
        if (r > 0.1179) {
          const rNew = 0.1179 + (r - 0.1179) * treadScale;
          const f = rNew / r; x *= f; y *= f;
        }
      }
      if (y < yCut && flatDrop > 0.0005) {
        const t = Math.min(1, (yCut - y) / denom);
        const hx = Math.exp(-Math.pow(x / 0.056, 2));
        const yComp = yCut - (yCut - y) * ((yCut - yFloor) / denom);
        y = y + (yComp - y) * hx;
        if (y < yFloor) y = yFloor;
        z = z * (1 + bulgeK * Math.sin(Math.PI * t) * hx);
      }
      arr[i] = x; arr[i + 1] = y; arr[i + 2] = z;
    }
    pos.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  }
}
