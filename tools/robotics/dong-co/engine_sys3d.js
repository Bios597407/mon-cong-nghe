// Các hệ thống phụ trợ 3D Động cơ xăng 4 kì (Wave Alpha 110): Đánh lửa, Nạp – Chế hòa khí – Thải, Bôi trơn vung té & Khởi động điện.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {rangZ, theoTru, huongZ} from '../kit/banh_rang.js';
import {E, R, pinDist, coTiaLua} from './kin.js';

const V3 = THREE.Vector3;
const lat = (pts, seg = 36) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 0), y)), seg);
const tube = (pts, r, seg = 56) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p))), seg, r, 14, false);

export function buildAuxEngineSystems({root, mesh, YC, DECK, CAMY, VX}) {
  const steel = MAT.steel(), black = MAT.rubber(), ceramic = MAT.shell('#f1eee8');
  const pipeMat = MAT.satin('#5d6166'), carbMat = MAT.anod('#a9adb1');
  const oilMat = new THREE.MeshPhysicalMaterial({color: '#d97706', roughness: 0.22, transparent: true, opacity: 0.62, clearcoat: 0.7});

  // 1. Hệ thống đánh lửa: Bugi nghiêng vào buồng cháy, bô-bin sườn & dây cao áp
  const plug = new THREE.Group(); plug.position.set(0, DECK + 0.001, -0.013); plug.rotation.x = -0.6; root.add(plug);
  mesh(lat([[0.0007, -0.0015], [0.0026, -0.0015], [0.0026, 0.012], [0.0045, 0.012], [0.0045, 0.02]], 24), steel, 'ign', {parent: plug});
  mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.008, 6).translate(0, 0.024, 0), steel, 'ign', {parent: plug});
  mesh(lat([[0.004, 0.028], [0.0048, 0.03], [0.004, 0.045], [0.0024, 0.05], [0, 0.05]], 24), ceramic, 'ign', {parent: plug});
  const sparkMat = new THREE.MeshBasicMaterial({color: '#ffe9a8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending});
  sparkMat.userData.shared = true;
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 16, 12), sparkMat); spark.position.set(0, -0.003, 0); plug.add(spark);
  const mCoil = mesh(rbox(0.028, 0.042, 0.022, 0.004).translate(-0.035, CAMY + 0.02, -0.07), black, 'ign');
  const mLead = mesh(tube([[-0.035, CAMY + 0.04, -0.07], [-0.02, CAMY + 0.06, -0.06], [0, DECK + 0.05, -0.04], [0, DECK + 0.045, -0.032]], 0.0022, 40), black, 'ign');

  // 2. Hệ thống nhiên liệu & không khí: Cổ nạp, Chế hòa khí họng khuếch tán, Bầu lọc gió & Ống xả
  const intakePts = [[-VX, DECK + 0.006, 0], [-0.032, DECK + 0.02, 0], [-0.062, DECK + 0.03, 0], [-0.09, DECK + 0.034, 0]];
  const mIn = mesh(tube(intakePts, 0.0092), pipeMat, 'fuel', {clip: 'giua'});
  const mCarb = mesh(rbox(0.040, 0.046, 0.044, 0.007).translate(-0.11, DECK + 0.034, 0), carbMat, 'fuel', {clip: 'giua'});
  // Họng khuếch tán (chỗ thắt làm không khí tăng tốc, áp suất giảm, hút xăng lên) và vòi phun nối xuống buồng phao
  const mHong = mesh(lat([[0.0205, -0.0195], [0.0094, -0.0195], [0.0088, -0.012], [0.0056, 0], [0.0088, 0.012], [0.0094, 0.0195], [0.0205, 0.0195]], 40).rotateZ(Math.PI / 2).translate(-0.11, DECK + 0.034, 0), MAT.satin('#8d9298'), 'fuel', {clip: 'giua'});
  const mVoi = mesh(new THREE.CylinderGeometry(0.0011, 0.0011, 0.030, 12).translate(-0.11, DECK + 0.017, 0), MAT.anod('#ca8a04'), 'fuel');
  const mFloat = mesh(rbox(0.032, 0.020, 0.036, 0.004).translate(-0.11, DECK + 0.004, 0), MAT.anod('#ca8a04'), 'fuel', {clip: 'giua'});
  const mAir = mesh(rbox(0.058, 0.068, 0.068, 0.014).translate(-0.165, DECK + 0.04, 0), MAT.satin('#3b3f44'), 'fuel', {clip: 'giua'});
  const exPts = [[VX, DECK + 0.006, 0], [0.042, DECK + 0.014, 0], [0.086, DECK, 0], [0.122, DECK - 0.055, 0], [0.132, YC + 0.02, 0], [0.19, YC - 0.032, 0]];
  const mEx = mesh(tube(exPts, 0.0102, 72), MAT.satin('#4a4f55'), 'fuel', {clip: 'giua'});

  const curveIn = new THREE.CatmullRomCurve3([[-0.19, DECK + 0.034, 0], ...[...intakePts].reverse()].map((p) => new V3(...p)).concat([new V3(-VX, DECK - 0.004, 0)]));
  const curveEx = new THREE.CatmullRomCurve3([new V3(VX, DECK - 0.004, 0), ...exPts.map((p) => new V3(...p))]);
  const NP = 36;
  const pdot = (col) => {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0022, 8, 6), new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: 0.9}), NP);
    m.frustumCulled = false; root.add(m); return m;
  };
  const dIn = pdot('#3c79a8'), dEx = pdot('#d8d0c4');

  // 3. Hệ thống bôi trơn vung té (KNTT Bài 20 tr.99): Dầu các-te + Thìa múc dầu đầu to thanh truyền + Tia dầu vung té động
  const mOil = mesh(rbox(0.168, 0.024, 0.098, 0.006).translate(0, YC - 0.062, -0.004), oilMat, 'lube', {cast: false, clip: true});
  const dipper = mesh(rbox(0.005, 0.016, 0.008, 0.0015).translate(0.005, -0.021, 0), MAT.anod('#d97706'), 'lube');
  const NOIL = 22;
  const oilSplash = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0020, 7, 5), new THREE.MeshBasicMaterial({color: '#f59e0b', transparent: true, opacity: 0.85}), NOIL);
  oilSplash.frustumCulled = false; oilSplash.userData.sys = 'lube'; root.add(oilSplash);

  // 4. Hệ thống khởi động điện: mô-tơ đề 10 răng → bánh trung gian 16 răng → vành đề 24 răng, cùng mô-đun; vành đề nối trục khuỷu qua khớp một chiều
  const IX = 0.045, IY = -0.022, mDe = (2 * Math.hypot(IX, IY)) / 40, PX = 0.0747, PY = -0.0354;
  const startGrp = new THREE.Group(); root.add(startGrp);
  const stBody = new THREE.CylinderGeometry(0.017, 0.017, 0.058, 28); stBody.rotateX(Math.PI / 2); stBody.translate(PX, YC + PY, -0.032);
  mesh(stBody, MAT.satin('#30353a'), 'start', {parent: startGrp, clip: true});
  const stPinion = new THREE.Group(); stPinion.position.set(PX, YC + PY, -0.070); startGrp.add(stPinion);
  const banhDe = (z, mat, lo, parent) => { const g = rangZ(z, mDe, 0.007, mat, lo); mesh(g.geometry, mat, 'start', {parent}).userData.rang = g.userData.rang; };
  banhDe(10, steel, 0.004, stPinion);
  const stRing = new THREE.Group(); stRing.position.set(0, YC, -0.070); startGrp.add(stRing);
  banhDe(24, steel, 0.0082, stRing);
  const stIdler = new THREE.Group(); stIdler.position.set(IX, YC + IY, -0.070); startGrp.add(stIdler);
  banhDe(16, MAT.anod('#ca8a04'), 0.004, stIdler);

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new V3(), Sc = new V3(1, 1, 1);
  let psiCu = null, gocDe = 0;
  function updateAux(s, li, le, dangDe) {
    const k = ((s.psi % 720) + 720) % 720, th = s.psi % 360, rad = (th * Math.PI) / 180;
    const px = R * Math.sin(rad), py = YC + R * Math.cos(rad), pinY = YC + pinDist(th);
    dipper.position.set(px, py, 0); dipper.rotation.z = Math.atan2(px, pinY - py);

    sparkMat.opacity = coTiaLua(k, s.spark) ? 0.95 * Math.sin(((k - 350) / 14) * Math.PI) : 0;
    spark.scale.setScalar(1 + 0.6 * Math.sin(k * 5));

    const flow = (inst, curve, open) => {
      for (let i = 0; i < NP; i++) {
        const u = ((i / NP + s.psi / 180) % 1 + 1) % 1;
        curve.getPointAt(u, P); M.compose(P, Q.identity(), Sc.setScalar(open > 0.04 ? 1 : 0.0001)); inst.setMatrixAt(i, M);
      }
      Sc.setScalar(1); inst.instanceMatrix.needsUpdate = true;
    };
    flow(dIn, curveIn, li / E.lift); flow(dEx, curveEx, le / E.lift);

    const splashOn = !s.stalled && (s.rpm || 0) >= 10 && s.play !== false; // máy đang quay thì thìa mới vung dầu lên
    for (let i = 0; i < NOIL; i++) {
      const ph = ((i / NOIL + s.psi / 360) % 1 + 1) % 1;
      const ang = 0.35 + (i % 7) * 0.34, radS = 0.022 + ph * 0.058;
      P.set(Math.cos(ang) * radS * 0.85, (YC - 0.052) + Math.sin(ph * Math.PI) * (0.048 + (i % 4) * 0.014), -0.016 + (i % 5) * 0.007);
      M.compose(P, Q.identity(), Sc.setScalar(splashOn ? 0.7 + 0.5 * Math.sin(ph * Math.PI) : 0.0001));
      oilSplash.setMatrixAt(i, M);
    }
    Sc.setScalar(1); oilSplash.instanceMatrix.needsUpdate = true;

    // Chỉ lúc đề máy (đang xem hệ thống khởi động) mô-tơ mới kéo trục khuỷu. Máy nổ rồi thì khớp một chiều nhả, cả bộ bánh răng đề đứng yên
    const d = psiCu === null ? 0 : s.psi - psiCu; psiCu = s.psi; if (dangDe && Math.abs(d) < 300) gocDe += (d * Math.PI) / 180;
    stRing.rotation.z = -gocDe; stIdler.rotation.z = theoTru(-gocDe, 24, 16, huongZ(0, 0, IX, IY)); stPinion.rotation.z = theoTru(stIdler.rotation.z, 16, 10, huongZ(IX, IY, PX, PY));
  }

  return {
    plug, spark, mCoil, mLead, mIn, mCarb, mFloat, mAir, mHong, mVoi, mEx, dIn, dEx,
    mOil, dipper, oilSplash, startGrp, stPinion, stIdler, stRing, mDe, updateAux,
  };
}
