// Khung hộp 3 mặt phẳng chiếu P1–P2–P3, giá đỡ, vật thể CAD, lưới khối ghép và nét vẽ trên mặt phẳng.
import * as THREE from 'three';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';
import {MAT} from '../kit/stage.js';
import {hole} from '../kit/shapes.js';
import {N, UNIT} from './voxel.js';

export const COL = {front: '#2563eb', top: '#16a34a', side: '#ea580c', ink: '#16181d', hid: '#475569', cen: '#b45309', hi: '#f97316'};
export const BOXG = {S: 210, YB: 230, CY: 335, ZB: -105, XR: 105};
export const D2R = Math.PI / 180;

export const lineMat = (color, px, o = {}) => new LineMaterial({color, linewidth: px, transparent: true, opacity: 1, depthWrite: false, ...o});

export function segLines(pairs, mat) {
  const pos = [];
  for (const [a, b] of pairs) pos.push(a[0], a[1], a[2], b[0], b[1], b[2]);
  const g = new LineSegmentsGeometry();
  g.setPositions(pos.length ? pos : [0, 0, 0, 0, 0, 0]);
  const l = new LineSegments2(g, mat);
  if (mat.dashed) l.computeLineDistances();
  l.visible = pos.length > 0;
  l.userData.noPick = true;
  return l;
}

function planeTex(code, sub, hex) {
  if (typeof document === 'undefined') return null;
  const W = 512, cv = document.createElement('canvas');
  cv.width = W; cv.height = W;
  const g = cv.getContext('2d');
  g.fillStyle = '#fdfdfb'; g.fillRect(0, 0, W, W);
  const st = W / 21;
  g.strokeStyle = 'rgba(29,27,22,.06)'; g.lineWidth = 1;
  for (let i = 1; i < 21; i++) { g.beginPath(); g.moveTo(i * st, 0); g.lineTo(i * st, W); g.stroke(); g.beginPath(); g.moveTo(0, i * st); g.lineTo(W, i * st); g.stroke(); }
  g.strokeStyle = hex; g.globalAlpha = 0.55; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, W - 6); g.globalAlpha = 1;
  g.fillStyle = hex; g.font = '700 30px "Be Vietnam Pro",system-ui,sans-serif'; g.fillText(code, 20, 44);
  g.fillStyle = '#5b6472'; g.font = '600 19px "Be Vietnam Pro",system-ui,sans-serif'; g.fillText(sub, 70, 42);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function makePlateTex() {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'); cv.width = cv.height = 500;
  const g = cv.getContext('2d'); g.fillStyle = '#eef2f7'; g.fillRect(0, 0, 500, 500);
  g.strokeStyle = '#94a3b8'; g.lineWidth = 3;
  for (let i = 0; i <= N; i++) { const p = (i / N) * 500; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 500); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(500, p); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function cadMesh(solid, mat) {
  const grp = new THREE.Group();
  const holesFor = (axis, rect, range) => (solid.sub || []).filter((c) => c.k === 'cyl' && c.axis === axis && c.t[0] <= range[0] + 0.01 && c.t[1] >= range[1] - 0.01)
    .filter((c) => {
      const [u, v] = axis === 'x' ? [c.c[2], c.c[1]] : axis === 'y' ? [c.c[0], c.c[2]] : [c.c[0], c.c[1]];
      return u - c.r > rect[0] && u + c.r < rect[2] && v - c.r > rect[1] && v + c.r < rect[3];
    });
  for (const P of solid.add) {
    let geo;
    if (P.k === 'prism') {
      const sh = new THREE.Shape(P.poly.map(([x, y]) => new THREE.Vector2(x, y)));
      geo = new THREE.ExtrudeGeometry(sh, {depth: P.z[1] - P.z[0], bevelEnabled: false});
      geo.translate(0, 0, P.z[0]);
    } else if (P.k === 'box') {
      const [x0, y0, z0] = P.min, [x1, y1, z1] = P.max;
      let axis = 'z', hs = [];
      for (const ax of ['x', 'y', 'z']) {
        const rect = ax === 'x' ? [z0, y0, z1, y1] : ax === 'y' ? [x0, z0, x1, z1] : [x0, y0, x1, y1];
        const range = ax === 'x' ? [x0, x1] : ax === 'y' ? [y0, y1] : [z0, z1];
        const h = holesFor(ax, rect, range);
        if (h.length) { axis = ax; hs = h; break; }
      }
      const sh = new THREE.Shape();
      if (axis === 'z') {
        sh.moveTo(x0, y0); sh.lineTo(x1, y0); sh.lineTo(x1, y1); sh.lineTo(x0, y1); sh.closePath();
        for (const c of hs) sh.holes.push(hole(c.c[0], c.c[1], c.r, 48));
        geo = new THREE.ExtrudeGeometry(sh, {depth: z1 - z0, bevelEnabled: false, curveSegments: 48});
        geo.translate(0, 0, z0);
      } else if (axis === 'y') {
        sh.moveTo(x0, -z1); sh.lineTo(x1, -z1); sh.lineTo(x1, -z0); sh.lineTo(x0, -z0); sh.closePath();
        for (const c of hs) sh.holes.push(hole(c.c[0], -c.c[2], c.r, 48));
        geo = new THREE.ExtrudeGeometry(sh, {depth: y1 - y0, bevelEnabled: false, curveSegments: 48});
        geo.rotateX(-Math.PI / 2); geo.translate(0, y0, 0);
      } else {
        sh.moveTo(-z1, y0); sh.lineTo(-z0, y0); sh.lineTo(-z0, y1); sh.lineTo(-z1, y1); sh.closePath();
        for (const c of hs) sh.holes.push(hole(-c.c[2], c.c[1], c.r, 48));
        geo = new THREE.ExtrudeGeometry(sh, {depth: x1 - x0, bevelEnabled: false, curveSegments: 48});
        geo.rotateY(Math.PI / 2); geo.translate(x0, 0, 0);
      }
    }
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true; m.receiveShadow = true; m.userData.part = 'solid';
    grp.add(m);
  }
  return grp;
}

export function buildProjectionRig(LM = (c, px, o) => lineMat(c, px, o)) {
  const {S, YB, CY, ZB, XR} = BOXG;
  const rig = new THREE.Group(); rig.scale.setScalar(0.001);
  const standM = MAT.satin('#d9dde3').clone();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, YB - 4, 24), standM);
  post.position.set(0, (YB - 4) / 2, 0); post.castShadow = true;
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(60, 64, 6, 48), standM);
  foot.position.set(0, 3, 0); foot.castShadow = true; foot.receiveShadow = true;
  rig.add(post, foot);

  const pmat = (code, sub, hex) => new THREE.MeshStandardMaterial({map: planeTex(code, sub, hex), roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.96, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1});
  const matP = {front: pmat('P₁', 'HÌNH CHIẾU ĐỨNG', COL.front), top: pmat('P₂', 'HÌNH CHIẾU BẰNG', COL.top), side: pmat('P₃', 'HÌNH CHIẾU CẠNH', COL.side)};
  const geoP = new THREE.PlaneGeometry(S, S);
  const P1 = new THREE.Group(); P1.position.set(0, CY, ZB); rig.add(P1);
  const mP1 = new THREE.Mesh(geoP, matP.front); mP1.receiveShadow = true; mP1.userData.part = 'p1'; P1.add(mP1);
  const dP1 = new THREE.Group(); dP1.position.z = 0.6; P1.add(dP1);

  const H2 = new THREE.Group(); H2.position.set(0, YB, ZB); rig.add(H2);
  const P2 = new THREE.Group(); P2.position.set(0, 0, S / 2); P2.rotation.x = -Math.PI / 2; H2.add(P2);
  const mP2 = new THREE.Mesh(geoP, matP.top); mP2.receiveShadow = true; mP2.userData.part = 'p2'; P2.add(mP2);
  const dP2 = new THREE.Group(); dP2.position.z = 0.6; P2.add(dP2);

  const H3 = new THREE.Group(); H3.position.set(XR, CY, ZB); rig.add(H3);
  const P3 = new THREE.Group(); P3.position.set(0, 0, S / 2); P3.rotation.y = -Math.PI / 2; H3.add(P3);
  const mP3 = new THREE.Mesh(geoP, matP.side); mP3.receiveShadow = true; mP3.userData.part = 'p3'; P3.add(mP3);
  const dP3 = new THREE.Group(); dP3.position.z = 0.6; P3.add(dP3);

  const gripMat = new THREE.MeshStandardMaterial({color: '#1f2937', roughness: 0.4});
  const g2Geo = new THREE.CapsuleGeometry(3.2, 60, 6, 16); g2Geo.rotateZ(Math.PI / 2);
  const grip2 = new THREE.Mesh(g2Geo, gripMat); grip2.position.set(0, -S / 2 - 1, 2); grip2.userData.part = 'p2'; grip2.userData.isGrip = true; P2.add(grip2);
  const grip3 = new THREE.Mesh(new THREE.CapsuleGeometry(3.2, 60, 6, 16), gripMat); grip3.position.set(S / 2 + 1, 0, 2); grip3.userData.part = 'p3'; grip3.userData.isGrip = true; P3.add(grip3);

  const axMat = new THREE.MeshStandardMaterial({color: '#111827', roughness: 0.35, metalness: 0.2});
  const axXGeo = new THREE.CylinderGeometry(1.4, 1.4, S + 10, 16); axXGeo.rotateZ(Math.PI / 2);
  const axX = new THREE.Mesh(axXGeo, axMat); axX.position.set(0, YB, ZB);
  const axZ = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, S + 10, 16), axMat); axZ.position.set(XR, CY, ZB);
  rig.add(axX, axZ);

  const drawMats = {}, drawGroups = {front: dP1, top: dP2, side: dP3};
  const mapLocal = {front: (u, v) => [u, v, 0], top: (u, v) => [u, -v, 0], side: (u, v) => [u, v, 0]};
  for (const k of ['front', 'top', 'side']) {
    drawMats[k] = {
      v: LM(COL.ink, 2.2), h: LM(COL.hid, 1.5, {dashed: true, dashSize: 3.2, gapSize: 2.0}),
      c: LM(COL.cen, 1.1, {dashed: true, dashSize: 7, gapSize: 2.2}), x: LM(COL.hi, 4.5),
    };
  }
  function setDrawings(views, dirty) {
    for (const k of ['front', 'top', 'side']) {
      const g = drawGroups[k]; g.clear();
      const L = views ? views[k] : [], f = mapLocal[k];
      for (const t of ['v', 'h', 'c']) {
        const ls = segLines(L.filter((l) => l.t === t).map((l) => [f(...l.a), f(...l.b)]), drawMats[k][t]);
        ls.position.z = t === 'v' ? 0.3 : t === 'h' ? 0.2 : 0.1; ls.renderOrder = 5; g.add(ls);
      }
      const hi = segLines([], drawMats[k].x); hi.position.z = 0.5; hi.name = 'hi'; hi.renderOrder = 6; g.add(hi);
    }
    dirty?.();
  }
  function setPlaneHighlight(byView, dirty) {
    for (const k of ['front', 'top', 'side']) {
      const g = drawGroups[k], old = g.getObjectByName('hi'); if (old) g.remove(old);
      const f = mapLocal[k];
      const hi = segLines((byView?.[k] || []).map(([a, b]) => [f(...a), f(...b)]), drawMats[k].x);
      hi.position.z = 0.5; hi.name = 'hi'; hi.renderOrder = 6; g.add(hi);
    }
    dirty?.();
  }

  const obj = new THREE.Group(); obj.position.set(0, CY, 0); rig.add(obj);
  const orient = new THREE.Group(); obj.add(orient);
  const solidMat = MAT.satin('#c9d2de'); solidMat.polygonOffset = true; solidMat.polygonOffsetFactor = 1; solidMat.polygonOffsetUnits = 1; solidMat.side = THREE.DoubleSide;
  const edgeMat = LM('#1b1f27', 1.6), hiMat = LM(COL.hi, 5, {depthTest: false});
  const hiGroup = new THREE.Group(); hiGroup.renderOrder = 10; obj.add(hiGroup);
  const voxGroup = new THREE.Group(); obj.add(voxGroup);
  const voxMat = MAT.satin('#c9d2de'); voxMat.polygonOffset = true; voxMat.polygonOffsetFactor = 1; voxMat.polygonOffsetUnits = 1; voxMat.side = THREE.DoubleSide;
  const voxGeo = new THREE.BoxGeometry(UNIT, UNIT, UNIT), pt = makePlateTex();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(N * UNIT, 3, N * UNIT), [0, 1, 2, 3, 4, 5].map((i) => (i === 2 ? new THREE.MeshStandardMaterial({map: pt, roughness: 0.8, transparent: true, opacity: 0.92}) : new THREE.MeshStandardMaterial({color: '#cbd5e1', transparent: true, opacity: 0.92}))));
  plate.position.set(0, -50 - 1.5, 0); plate.userData.part = 'plate'; plate.receiveShadow = true; plate.visible = false; obj.add(plate);
  const ghost = new THREE.Mesh(voxGeo, new THREE.MeshStandardMaterial({color: '#22c55e', transparent: true, opacity: 0.35, depthWrite: false}));
  ghost.visible = false; obj.add(ghost);
  const applyUnfold = (deg) => { const r = deg * D2R; H2.rotation.x = r; H3.rotation.y = r;
    const o = Math.max(0, 1 - deg / 60); standM.transparent = o < 1; standM.opacity = o; post.visible = foot.visible = o > 0.02; // chân đỡ mờ đi, không che P₂ khi trải phẳng
  };

  return {
    rig, P1, H2, P2, H3, P3, mP1, mP2, mP3, matP, drawMats,
    obj, orient, solidMat, edgeMat, hiMat, hiGroup, voxGroup, voxMat, voxGeo, plate, ghost,
    setDrawings, setPlaneHighlight, applyUnfold,
  };
}
