// Thư viện Cơ cấu Cơ khí Chuẩn Phòng Lab số 9 (0 cấp phát Geometry trong vòng lặp 60 FPS): Ống mềm động, Xi-lanh thủy lực biến thiên D₂, Thanh truyền cứng, Vít me Encoder & Gương quét Galvo 45°.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut} from '../kit/cad_cut.js';

const UP = new THREE.Vector3(0, 1, 0);

/** Ống dẫn thủy lực / Sợi nhựa PLA uốn mềm động cập nhật trực tiếp BufferAttribute (0 tạo rác GPU mỗi frame!). */
export function makeFlexTube(radius, mat, tubularSegs = 22, radialSegs = 8) {
  const posCount = (tubularSegs + 1) * (radialSegs + 1);
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(posCount * 3), nrm = new Float32Array(posCount * 3), idx = [];
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j, b = (i + 1) * (radialSegs + 1) + j;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, mat); mesh.userData.isLink = true; mesh.frustumCulled = false;
  const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), p2 = new THREE.Vector3(), p3 = new THREE.Vector3();
  const pt = new THREE.Vector3(), nxt = new THREE.Vector3(), tan = new THREE.Vector3(), nVec = new THREE.Vector3(), bVec = new THREE.Vector3();
  const evalBez = (t, out) => {
    const u = 1 - t, b0 = u * u * u, b1 = 3 * u * u * t, b2 = 3 * u * t * t, b3 = t * t * t;
    out.set(b0 * p0.x + b1 * p1.x + b2 * p2.x + b3 * p3.x, b0 * p0.y + b1 * p1.y + b2 * p2.y + b3 * p3.y, b0 * p0.z + b1 * p1.z + b2 * p2.z + b3 * p3.z);
  };
  function setBezier(a, c1, c2, b) {
    p0.copy(a); p1.copy(c1); p2.copy(c2); p3.copy(b);
    let k = 0;
    for (let i = 0; i <= tubularSegs; i++) {
      const t = i / tubularSegs;
      evalBez(t, pt);
      evalBez(Math.min(1, t + 0.01), nxt);
      if (t > 0.99) { evalBez(t - 0.01, nxt); tan.subVectors(pt, nxt).normalize(); }
      else tan.subVectors(nxt, pt).normalize();
      if (Math.abs(tan.y) > 0.94) nVec.set(1, 0, 0).cross(tan).normalize();
      else nVec.copy(UP).cross(tan).normalize();
      bVec.crossVectors(tan, nVec).normalize();
      for (let j = 0; j <= radialSegs; j++) {
        const ang = (j / radialSegs) * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = nVec.x * ca + bVec.x * sa, ny = nVec.y * ca + bVec.y * sa, nz = nVec.z * ca + bVec.z * sa;
        nrm[k] = nx; nrm[k + 1] = ny; nrm[k + 2] = nz;
        pos[k] = pt.x + nx * radius; pos[k + 1] = pt.y + ny * radius; pos[k + 2] = pt.z + nz * radius;
        k += 3;
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.normal.needsUpdate = true;
    geo.computeBoundingSphere();
  }
  return {mesh, setBezier};
}

/** Xi-lanh thủy lực trong suốt có vạch chia, biến thiên đường kính thực D₂ = D₁·ratioD và nối khít 2 chốt bản lề (pA, pB). */
export function makeHydCylinder(rBase, barrelLen, colFluid, partKey) {
  const root = new THREE.Group();
  root.userData.isLink = true;
  const radGrp = new THREE.Group();
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(rBase, rBase, barrelLen, 18), new THREE.MeshPhysicalMaterial({color: '#f1f5f9', roughness: 0.14, transparent: true, opacity: 0.46}));
  barrel.position.y = barrelLen * 0.5;
  const port = new THREE.Mesh(new THREE.CylinderGeometry(rBase * 0.34, rBase * 0.34, 0.008, 10), MAT.dark());
  port.rotation.z = Math.PI / 2; port.position.set(-rBase * 1.05, 0.010, 0);
  const fluid = new THREE.Mesh(new THREE.CylinderGeometry(rBase * 0.78, rBase * 0.78, 1, 16), MAT.plastic(colFluid));
  const piston = new THREE.Mesh(new THREE.CylinderGeometry(rBase * 0.82, rBase * 0.82, 0.007, 16), MAT.rubber());
  radGrp.add(barrel, port, fluid, piston);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(rBase * 0.30, rBase * 0.30, 1, 12), MAT.steel());
  const eyeA = new THREE.Mesh(new THREE.CylinderGeometry(rBase * 0.55, rBase * 0.55, rBase * 1.1, 14), MAT.dark());
  eyeA.geometry.rotateX(Math.PI / 2);
  const eyeB = eyeA.clone();
  root.add(radGrp, rod, eyeA, eyeB);
  tagCut(root, partKey, 'prog', true);

  const vDir = new THREE.Vector3(), portLocal = new THREE.Vector3();
  function setState(pA, pB, dScale = 1.0) {
    vDir.subVectors(pB, pA);
    const L = Math.max(barrelLen + 0.010, vDir.length());
    root.position.copy(pA);
    root.quaternion.setFromUnitVectors(UP, vDir.normalize());
    radGrp.scale.set(dScale, 1, dScale);
    const pY = Math.max(0.010, Math.min(barrelLen - 0.008, L - barrelLen * 0.48));
    fluid.scale.y = Math.max(0.006, pY); fluid.position.y = pY * 0.5;
    piston.position.y = pY;
    const rLen = Math.max(0.010, L - pY);
    rod.scale.y = rLen; rod.position.y = pY + rLen * 0.5;
    eyeB.position.y = L;
  }
  function getPortWorld(out = new THREE.Vector3()) {
    portLocal.set(-rBase * 1.15 * radGrp.scale.x, 0.010, 0);
    return out.copy(portLocal).applyMatrix4(root.matrixWorld);
  }
  return {root, setState, getPortWorld};
}

/** Cụm Quang học Laser đặt ngang + Gương quét phản xạ điện kế Galvo 45° + Chùm tia quét hội tụ (chuẩn SLA H9.3a & SLS H9.8b). */
export function makeGalvoLaserUnit(beamHex, spotHex, partKey) {
  const grp = new THREE.Group();
  const tubeSrc = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.072, 16), MAT.anod('#1e293b'));
  tubeSrc.geometry.rotateZ(Math.PI / 2); tubeSrc.position.set(-0.076, 0, 0);
  const galvoMount = new THREE.Mesh(rbox(0.030, 0.028, 0.032, 0.003), MAT.dark());
  galvoMount.position.set(0, 0.010, 0);
  const mirrorPivot = new THREE.Group();
  const mirrorPlate = new THREE.Mesh(rbox(0.022, 0.003, 0.022, 0.0008), MAT.alu());
  mirrorPivot.add(mirrorPlate);
  mirrorPivot.userData.isLink = true;
  const incBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 0.040, 8), new THREE.MeshStandardMaterial({color: beamHex, emissive: beamHex, emissiveIntensity: 1.5}));
  incBeam.geometry.rotateZ(Math.PI / 2); incBeam.position.set(-0.020, 0, 0);
  const refBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 1, 10), incBeam.material);
  refBeam.userData.isLink = true;
  const spot = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 12, 10), new THREE.MeshStandardMaterial({color: spotHex, emissive: beamHex, emissiveIntensity: 2.0}));
  grp.add(tubeSrc, galvoMount, mirrorPivot, incBeam);
  tagCut(grp, partKey, null, true); tagCut(refBeam, partKey, null, true); tagCut(spot, partKey, null, true);

  const vM = new THREE.Vector3(), vT = new THREE.Vector3(), vD = new THREE.Vector3(), vN = new THREE.Vector3();
  const IN_DIR = new THREE.Vector3(-1, 0, 0); // ngược chiều tia tới (+X) để lấy phân giác pháp tuyến gương!
  function aimWorld(worldParent, targetWorld, on) {
    incBeam.visible = on; refBeam.visible = on; spot.visible = on;
    grp.updateMatrixWorld(true);
    mirrorPivot.getWorldPosition(vM);
    vT.copy(targetWorld);
    vD.subVectors(vT, vM);
    const dist = Math.max(0.01, vD.length());
    vD.normalize();
    // Pháp tuyến gương phản xạ = phân giác giữa (-tia tới) và (tia phản xạ)
    vN.copy(IN_DIR).add(vD).normalize();
    mirrorPivot.quaternion.setFromUnitVectors(UP, vN);
    if (!on) return;
    const pLocM = worldParent.worldToLocal(vM.clone());
    const pLocT = worldParent.worldToLocal(vT.clone());
    vD.subVectors(pLocT, pLocM);
    const L = vD.length();
    refBeam.scale.y = L;
    refBeam.position.copy(pLocM).addScaledVector(vD, 0.5);
    refBeam.quaternion.setFromUnitVectors(UP, vD.normalize());
    spot.position.copy(pLocT);
  }
  return {grp, mirrorPivot, refBeam, spot, aimWorld};
}

/** Vật thể In 3D cắt lớp Slicer 16 lớp thật: Vành bám bàn Brim + 10 cung Đường viền Wall + 6 thanh Lưới điền đầy Infill % bồi đắp tuần tự theo đầu in/Laser! */
export const N_PRINT_LAY = 16, PRINT_STEP = 0.0042;
export function makeSlicedPart(wallHex, infillHex, partKey, {brim = false} = {}) {
  const grp = new THREE.Group(), layers = [], wallMat = MAT.plastic(wallHex), infMat = MAT.plastic(infillHex);
  if (brim) {
    const brimGeo = new THREE.RingGeometry(0.041, 0.049, 28);
    brimGeo.rotateX(-Math.PI / 2);
    const brimMesh = new THREE.Mesh(brimGeo, MAT.plastic(infillHex));
    brimMesh.position.y = 0.0005; grp.add(brimMesh);
  }
  for (let i = 0; i < N_PRINT_LAY; i++) {
    const r = i < 4 ? 0.040 : i < 11 ? 0.027 : 0.036;
    const layGrp = new THREE.Group(); layGrp.position.y = (i + 0.5) * PRINT_STEP;
    const walls = [], infills = [];
    for (let k = 0; k < 10; k++) {
      const a = ((k + 0.5) / 10) * Math.PI * 2;
      const seg = new THREE.Mesh(rbox(0.0065, PRINT_STEP * 0.94, r * 0.64, 0.001), wallMat);
      seg.position.set(Math.cos(a) * (r - 0.003), 0, Math.sin(a) * (r - 0.003));
      seg.rotation.y = -a;
      layGrp.add(seg); walls.push(seg);
    }
    const span = (r - 0.007) * 1.65;
    for (let j = 0; j < 6; j++) {
      const off = ((j - 2.5) / 3) * (r - 0.009);
      const bar = new THREE.Mesh(i % 2 === 0 ? rbox(span, PRINT_STEP * 0.88, 0.0024, 0.0004) : rbox(0.0024, PRINT_STEP * 0.88, span, 0.0004), infMat);
      if (i % 2 === 0) bar.position.z = off; else bar.position.x = off;
      layGrp.add(bar); infills.push(bar);
    }
    grp.add(layGrp); layers.push({layGrp, walls, infills});
  }
  tagCut(grp, partKey, null, true);
  function syncSlices(curLayer, depU, infillPct = 40) {
    const nInfTarget = Math.max(1, Math.round((infillPct / 100) * 6));
    for (let i = 0; i < N_PRINT_LAY; i++) {
      const L = layers[i];
      if (i < curLayer - 1) {
        L.layGrp.visible = true;
        L.walls.forEach((w) => { w.visible = true; });
        L.infills.forEach((b, j) => { b.visible = j < nInfTarget; });
      } else if (i === curLayer - 1) {
        L.layGrp.visible = true;
        const nW = Math.min(10, Math.max(1, Math.ceil((depU / 0.72) * 10)));
        const nI = depU <= 0.72 ? 0 : Math.min(nInfTarget, Math.ceil(((depU - 0.72) / 0.28) * nInfTarget));
        L.walls.forEach((w, k) => { w.visible = k < nW; });
        L.infills.forEach((b, j) => { b.visible = j < nI; });
      } else {
        L.layGrp.visible = false;
      }
    }
  }
  return {grp, layers, syncSlices};
}
