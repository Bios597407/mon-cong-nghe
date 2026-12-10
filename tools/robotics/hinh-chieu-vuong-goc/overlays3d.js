// Các lớp phủ kỹ thuật 3D trên cảnh: Gia sư 3D, Dao cắt ảo (clipping + gạch 45°), Đầu phun FDM và Tia chiếu / Chùm sáng.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {gx, gy, gz, UNIT} from './voxel.js';
import {BOXG, COL, segLines} from './rig3d.js';

export function createSceneOverlays({obj, solidMat, voxMat, edgeMat, voxGeo, LM, dirty}) {
  const {YB, CY, ZB, XR} = BOXG;

  // ---------------------------------------------------------------- lớp gia sư
  const tutorGroup = new THREE.Group(); obj.add(tutorGroup);
  const occMat = new THREE.MeshBasicMaterial({color: '#ef4444', transparent: true, opacity: 0.3, depthWrite: false});
  const occEdge = LM('#dc2626', 2.4, {depthTest: false});
  const rayOk = LM('#16a34a', 3.2, {depthTest: false});
  const rayBad = LM('#dc2626', 3.2, {depthTest: false, dashed: true, dashSize: 4, gapSize: 2.4});
  const tipMat = new THREE.MeshBasicMaterial({color: '#16a34a', depthTest: false});

  function setTutor(t) {
    tutorGroup.clear();
    if (t) {
      const pairs = [];
      for (const [i, j, k] of t.occ || []) {
        const x0 = gx(i), y0 = gy(j), z0 = gz(k), x1 = x0 + UNIT, y1 = y0 + UNIT, z1 = z0 + UNIT;
        const m = new THREE.Mesh(voxGeo, occMat); m.scale.setScalar(1.06); m.position.set(x0 + UNIT / 2, y0 + UNIT / 2, z0 + UNIT / 2); m.userData.noPick = true; m.renderOrder = 8; tutorGroup.add(m);
        const c = (a, b, d) => [a ? x1 : x0, b ? y1 : y0, d ? z1 : z0];
        for (let p = 0; p < 2; p++) for (let q = 0; q < 2; q++) pairs.push([c(0, p, q), c(1, p, q)], [c(p, 0, q), c(p, 1, q)], [c(p, q, 0), c(p, q, 1)]);
      }
      if (pairs.length) { const l = segLines(pairs, occEdge); l.renderOrder = 9; tutorGroup.add(l); }
      if (t.ray) {
        const l = segLines([[t.ray.a, t.ray.b]], t.ray.blocked ? rayBad : rayOk); l.renderOrder = 11; tutorGroup.add(l);
        if (!t.ray.blocked) {
          const dir = new THREE.Vector3(...t.ray.b).sub(new THREE.Vector3(...t.ray.a)).normalize();
          const cone = new THREE.Mesh(new THREE.ConeGeometry(3, 9, 16), tipMat);
          cone.position.set(...t.ray.b); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); cone.renderOrder = 11; cone.userData.noPick = true; tutorGroup.add(cone);
        }
      }
    }
    dirty?.();
  }

  // ---------------------------------------------------------------- dao cắt ảo 3D
  const cutGroup = new THREE.Group(); obj.add(cutGroup);
  const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const knifeMat = new THREE.MeshBasicMaterial({color: '#fb923c', transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false});
  const knifeBorderMat = LM('#ea580c', 2.0, {dashed: true, dashSize: 5, gapSize: 3});
  const cutHatchMat = LM('#c2410c', 1.8, {depthTest: true});
  const cutContourMat = LM('#9a3412', 3.0, {depthTest: true});

  function setSection3D(sec) {
    cutGroup.clear();
    if (!sec) {
      solidMat.clippingPlanes = []; voxMat.clippingPlanes = []; edgeMat.clippingPlanes = [];
      solidMat.needsUpdate = true; voxMat.needsUpdate = true;
      dirty?.();
      return;
    }
    const {planeKey, pos, hatch3D, contour3D} = sec;
    if (planeKey === 'front') clipPlane.set(new THREE.Vector3(0, 0, -1), pos * 0.001);
    else if (planeKey === 'top') clipPlane.set(new THREE.Vector3(0, -1, 0), (CY + pos) * 0.001);
    else clipPlane.set(new THREE.Vector3(1, 0, 0), -pos * 0.001);

    solidMat.clippingPlanes = [clipPlane]; voxMat.clippingPlanes = [clipPlane]; edgeMat.clippingPlanes = [clipPlane];
    solidMat.needsUpdate = true; voxMat.needsUpdate = true;

    const kw = 72, kh = 62;
    const kp = new THREE.Mesh(new THREE.PlaneGeometry(kw * 2, kh * 2), knifeMat);
    kp.userData.noPick = true; kp.renderOrder = 7;
    let bCorners;
    if (planeKey === 'front') {
      kp.position.set(0, 0, pos);
      bCorners = [[-kw, -kh, pos], [kw, -kh, pos], [kw, kh, pos], [-kw, kh, pos]];
    } else if (planeKey === 'top') {
      kp.rotation.x = -Math.PI / 2; kp.position.set(0, pos, 0);
      bCorners = [[-kw, pos, -kh], [kw, pos, -kh], [kw, pos, kh], [-kw, pos, kh]];
    } else {
      kp.rotation.y = Math.PI / 2; kp.position.set(pos, 0, 0);
      bCorners = [[pos, -kh, -kw], [pos, kh, -kw], [pos, kh, kw], [pos, -kh, kw]];
    }
    cutGroup.add(kp);
    const kb = segLines(bCorners.map((c, i) => [c, bCorners[(i + 1) % 4]]), knifeBorderMat);
    kb.renderOrder = 8; cutGroup.add(kb);

    const off = planeKey === 'front' ? [0, 0, 0.25] : planeKey === 'top' ? [0, 0.25, 0] : [-0.25, 0, 0];
    const shift = (pairs) => pairs.map(([a, b]) => [[a[0] + off[0], a[1] + off[1], a[2] + off[2]], [b[0] + off[0], b[1] + off[1], b[2] + off[2]]]);
    if (hatch3D && hatch3D.length) { const hl = segLines(shift(hatch3D), cutHatchMat); hl.renderOrder = 9; cutGroup.add(hl); }
    if (contour3D && contour3D.length) { const cl = segLines(shift(contour3D), cutContourMat); cl.renderOrder = 10; cutGroup.add(cl); }
    dirty?.();
  }

  // ---------------------------------------------------------------- đầu phun máy in 3D (Z-Slicer)
  const printGroup = new THREE.Group(); obj.add(printGroup);
  const prWallMat = LM('#ea580c', 2.4), prInfillMat = LM('#d97706', 1.3);
  const nozzleHead = new THREE.Group();
  {
    const brass = new THREE.MeshStandardMaterial({color: '#f59e0b', roughness: 0.32, metalness: 0.4}), blk = MAT.dark();
    const tipGeo = new THREE.ConeGeometry(3.2, 7, 20); tipGeo.rotateX(Math.PI);
    const tip = new THREE.Mesh(tipGeo, brass); tip.position.y = 3.5; tip.userData.noPick = true;
    const heat = new THREE.Mesh(new THREE.BoxGeometry(11, 8, 11), brass); heat.position.y = 11; heat.userData.noPick = true;
    const sink = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 16, 20), blk); sink.position.y = 23; sink.userData.noPick = true;
    nozzleHead.add(tip, heat, sink);
  }
  function setPrint3D(st3d) {
    printGroup.clear();
    if (!st3d) { dirty?.(); return; }
    if (st3d.wallPairs?.length) { const wl = segLines(st3d.wallPairs, prWallMat); wl.renderOrder = 8; printGroup.add(wl); }
    if (st3d.infillPairs?.length) { const il = segLines(st3d.infillPairs, prInfillMat); il.renderOrder = 7; printGroup.add(il); }
    if (st3d.nozzle) {
      nozzleHead.position.set(st3d.nozzle[0], st3d.nozzle[1], st3d.nozzle[2]);
      printGroup.add(nozzleHead);
    }
    dirty?.();
  }

  // ---------------------------------------------------------------- tia chiếu & đèn chiếu
  const rayGroup = new THREE.Group(); obj.add(rayGroup);
  const rayMats = {
    front: LM(COL.front, 1.3, {dashed: true, dashSize: 4, gapSize: 3}),
    top: LM(COL.top, 1.3, {dashed: true, dashSize: 4, gapSize: 3}),
    side: LM(COL.side, 1.3, {dashed: true, dashSize: 4, gapSize: 3}),
  };
  const target = {front: (p) => [p[0], p[1], ZB], top: (p) => [p[0], YB - CY, p[2]], side: (p) => [XR, p[1], p[2]]};
  let rayPts = {front: [], top: [], side: []};
  function buildRays() {
    rayGroup.clear();
    for (const k of ['front', 'top', 'side']) {
      const l = segLines(rayPts[k].map((p) => [p, target[k](p)]), rayMats[k]);
      l.name = k; l.renderOrder = 4; rayGroup.add(l);
    }
    dirty?.();
  }
  const setRayPoints = (pts) => { rayPts = pts; buildRays(); };

  const beamMats = {}, beams = {};
  for (const k of ['front', 'top', 'side']) {
    beamMats[k] = new THREE.MeshBasicMaterial({color: COL[k], transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide});
    beams[k] = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), beamMats[k]);
    beams[k].visible = false; beams[k].userData.noPick = true;
    obj.add(beams[k]);
  }
  function setBeamBox(bb) {
    const [x0, y0, z0] = bb.min, [x1, y1, z1] = bb.max;
    beams.front.scale.set(x1 - x0, y1 - y0, z0 - ZB); beams.front.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + ZB) / 2);
    beams.top.scale.set(x1 - x0, y0 - (YB - CY), z1 - z0); beams.top.position.set((x0 + x1) / 2, (y0 + YB - CY) / 2, (z0 + z1) / 2);
    beams.side.scale.set(XR - x1, y1 - y0, z1 - z0); beams.side.position.set((x1 + XR) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  }

  return {
    tutorGroup, cutGroup, printGroup, nozzleHead, rayGroup, rayMats, beams, beamMats,
    setTutor, setSection3D, setPrint3D, setRayPoints, setBeamBox,
  };
}
