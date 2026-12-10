// Cảnh 3D: ghép sân khấu, hộp chiếu P1–P2–P3, các lớp phủ kỹ thuật, điều khiển camera & chọn đối tượng.
import * as THREE from 'three';
import {createStage, setOpacity} from '../kit/stage.js';
import {featureEdges} from './projector.js';
import {meshFeatureEdges} from './meshproj.js';
import {buildMachinedMesh3D} from './machining.js';
import {UNIT, gx, gy, gz} from './voxel.js';
import {COL, BOXG, D2R, lineMat, segLines, cadMesh, buildProjectionRig} from './rig3d.js';
import {createSceneOverlays} from './overlays3d.js';

export {COL, BOXG};

export function createScene3D(canvas) {
  const st = createStage({canvas, extent: 0.42, grid: 0.02, fade: 2.6, fov: 30});
  st.ground.position.y = 0;
  const scene = st.scene;
  const lineMats = [];
  const LM = (c, px, o) => { const m = lineMat(c, px, o); lineMats.push(m); return m; };
  const rigApi = buildProjectionRig(LM);
  const {rig, matP, drawMats, obj, orient, solidMat, edgeMat, hiMat, hiGroup, voxGroup, voxMat, voxGeo, plate, ghost} = rigApi;
  scene.add(rig);

  let need = 2, size = {w: 0, h: 0}, lowSpec = false, viewsNow = null, mode = 'cad';
  const dirty = () => { need = Math.max(need, 2); };
  const ovApi = createSceneOverlays({obj, solidMat, voxMat, edgeMat, voxGeo, LM, dirty});
  const setDrawings = (views) => { viewsNow = views; rigApi.setDrawings(views, dirty); };
  const setPlaneHighlight = (byView) => rigApi.setPlaneHighlight(byView, dirty);

  function setOrientation(R) {
    const M = new THREE.Matrix4().set(R[0][0], R[0][1], R[0][2], 0, R[1][0], R[1][1], R[1][2], 0, R[2][0], R[2][1], R[2][2], 0, 0, 0, 0, 1);
    orient.quaternion.setFromRotationMatrix(M);
    dirty();
  }
  function setCAD(model, prep, R) {
    mode = 'cad'; orient.clear(); voxGroup.visible = false; plate.visible = false; ghost.visible = false;
    const m = cadMesh(model.solid, solidMat);
    orient.add(m, segLines(featureEdges(prep), edgeMat));
    setOrientation(R);
  }
  function setCustomMesh(geometry, prep, R) {
    mode = 'mesh'; orient.clear(); voxGroup.visible = false; plate.visible = false; ghost.visible = false;
    const m = new THREE.Mesh(geometry, solidMat);
    m.castShadow = true; m.receiveShadow = true; m.userData.part = 'solid';
    orient.add(m, segLines(meshFeatureEdges(prep), edgeMat));
    setOrientation(R);
  }
  function setMachined(stock, ops, prep, R) {
    mode = 'machined'; orient.clear(); voxGroup.visible = false; plate.visible = false; ghost.visible = false;
    const grp = buildMachinedMesh3D(stock, ops, solidMat);
    orient.add(grp, segLines(featureEdges(prep), edgeMat));
    setOrientation(R);
  }
  function setVoxels(analysis, {plateOn = true, ghostTarget = null} = {}) {
    mode = 'vox'; orient.clear(); voxGroup.clear(); voxGroup.visible = true; plate.visible = plateOn;
    for (const [i, j, k] of analysis.cells) {
      const m = new THREE.Mesh(voxGeo, voxMat);
      m.position.set(gx(i) + UNIT / 2, gy(j) + UNIT / 2, gz(k) + UNIT / 2);
      m.castShadow = true; m.receiveShadow = true; m.userData.part = 'vox'; m.userData.cell = [i, j, k];
      voxGroup.add(m);
    }
    voxGroup.add(segLines(analysis.edges3, edgeMat));
    if (ghostTarget) {
      const gm = new THREE.MeshStandardMaterial({color: '#60a5fa', transparent: true, opacity: 0.22, depthWrite: false});
      for (const [i, j, k] of ghostTarget) { const m = new THREE.Mesh(voxGeo, gm); m.position.set(gx(i) + UNIT / 2, gy(j) + UNIT / 2, gz(k) + UNIT / 2); m.userData.noPick = true; voxGroup.add(m); }
    }
    dirty();
  }
  const setGhost = (cell) => { ghost.visible = !!cell; if (cell) ghost.position.set(gx(cell[0]) + UNIT / 2, gy(cell[1]) + UNIT / 2, gz(cell[2]) + UNIT / 2); dirty(); };
  const setSolidVisible = (on) => { obj.visible = on; dirty(); };
  const highlight3 = (pairs) => { hiGroup.clear(); if (pairs && pairs.length) hiGroup.add(segLines(pairs, hiMat)); dirty(); };

  const vis = {unfold: 0, xray: 0, rays: true, focus: null, reveal: {front: 1, top: 1, side: 1}, beam: {front: 0, top: 0, side: 0}, hidden: true};
  function applyVis() {
    rigApi.applyUnfold(vis.unfold);
    const fold = Math.max(0, 1 - vis.unfold / 40);
    const op = (1 - vis.xray * 0.75) * (0.15 + 0.85 * fold);
    for (const m of [solidMat, voxMat]) setOpacity(m, op, op > 0.7);
    edgeMat.opacity = 0.25 + 0.75 * fold;
    for (const k of ['front', 'top', 'side']) {
      const on = !vis.focus || vis.focus === k, rv = vis.reveal[k];
      drawMats[k].v.opacity = rv * (on ? 1 : 0.3);
      drawMats[k].h.opacity = vis.hidden ? rv * (on ? 0.95 : 0.25) : 0;
      drawMats[k].c.opacity = rv * (on ? 0.85 : 0.25);
      drawMats[k].v.color.set(vis.focus === k ? COL[k] : COL.ink);
      matP[k].opacity = on ? 0.96 : 0.55;
      const rl = ovApi.rayGroup.getObjectByName(k);
      if (rl) { rl.visible = vis.rays && fold > 0.05 && (on || !vis.focus); ovApi.rayMats[k].opacity = 0.85 * fold * (vis.beam[k] > 0 ? 1 : rv); }
      ovApi.beams[k].visible = vis.beam[k] > 0.01 && fold > 0.05;
      ovApi.beamMats[k].opacity = 0.2 * vis.beam[k];
    }
  }

  const VIEWS = {
    hero: {t: [0.005, 0.32, -0.01], az: -36, el: 22, d: 0.8}, front: {t: [0, 0.335, 0], az: 0, el: 2, d: 0.7},
    top: {t: [0, 0.335, 0], az: 0, el: 86, d: 0.72}, side: {t: [0, 0.335, 0], az: -90, el: 2, d: 0.7},
    flat: {t: [0.105, 0.23, -0.105], az: 0, el: 0, d: 1.3}, build: {t: [0, 0.32, 0], az: -32, el: 32, d: 0.55},
  };
  const cam = {t: [...VIEWS.hero.t], az: VIEWS.hero.az, el: VIEWS.hero.el, d: VIEWS.hero.d};
  let goal = null;
  const setView = (name) => { const v = VIEWS[name]; if (!v) return; goal = {t: [...v.t], az: v.az, el: v.el, d: v.d}; dirty(); };
  const orbit = (dx, dy) => { goal = null; cam.az -= dx * 0.3; cam.el = Math.max(-10, Math.min(88, cam.el + dy * 0.3)); dirty(); };
  const zoom = (k) => { goal = null; cam.d = Math.max(0.16, Math.min(2.2, cam.d * k)); dirty(); };
  function pan(dx, dy) {
    goal = null;
    const a = cam.az * D2R, e = cam.el * D2R, s = cam.d * 0.0012;
    const right = [Math.cos(a), 0, -Math.sin(a)], up = [-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a)];
    for (let i = 0; i < 3; i++) cam.t[i] += (-right[i] * dx + up[i] * dy) * s;
    cam.t[1] = Math.max(0.1, Math.min(0.6, cam.t[1])); dirty();
  }

  function resize(w, h) {
    if (w === size.w && h === size.h) return;
    size = {w, h}; st.resize(w, h, lowSpec ? 1 : Math.min(2, devicePixelRatio || 1));
    for (const m of lineMats) m.resolution.set(w, h);
    dirty();
  }
  function setLowSpec(on) {
    lowSpec = !!on; st.renderer.shadowMap.enabled = !lowSpec; st.sun.castShadow = !lowSpec;
    st.setQuality(lowSpec ? {samples: 0, ao: false, shadow: 512} : {samples: 8, ao: true, shadow: 2048});
    if (size.w > 0 && size.h > 0) st.resize(size.w, size.h, lowSpec ? 1 : Math.min(2, devicePixelRatio || 1));
    dirty();
  }
  function frame(anim) {
    if (goal) {
      const k = 0.14;
      for (let i = 0; i < 3; i++) cam.t[i] += (goal.t[i] - cam.t[i]) * k;
      const da = ((goal.az - cam.az + 540) % 360) - 180;
      cam.az += da * k; cam.el += (goal.el - cam.el) * k; cam.d += (goal.d - cam.d) * k;
      if (Math.abs(da) < 0.05 && Math.abs(goal.el - cam.el) < 0.05 && Math.abs(goal.d - cam.d) < 0.0005) goal = null;
      need = 2;
    }
    if (!anim && need <= 0) return;
    need--;
    applyVis();
    st.frame({tx: cam.t[0], ty: cam.t[1], tz: cam.t[2], az: cam.az * D2R, el: cam.el * D2R, d: cam.d, sx: 0, sy: 0}, new THREE.Vector3(cam.t[0], 0.2, cam.t[2]));
  }

  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    rc.setFromCamera(ndc, st.camera);
    const shown = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
    const hits = rc.intersectObjects(rig.children, true).filter((h) => h.object.isMesh && !h.object.userData.noPick && h.object.userData.part && shown(h.object));
    for (const h of hits) {
      const part = h.object.userData.part;
      if ((part === 'solid' || part === 'vox') && solidMat.opacity < 0.3 && voxMat.opacity < 0.3) continue;
      const pLocal = obj.worldToLocal(h.point.clone());
      const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : null;
      return {part, isGrip: !!h.object.userData.isGrip, point: [pLocal.x, pLocal.y, pLocal.z], normal: n ? [n.x, n.y, n.z] : null, cell: h.object.userData.cell || null};
    }
    return null;
  }
  function rayToPlaneY(cx, cy, yMM) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    rc.setFromCamera(ndc, st.camera);
    const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(BOXG.CY + yMM) * 0.001), out = new THREE.Vector3();
    if (!rc.ray.intersectPlane(pl, out)) return null;
    const p = obj.worldToLocal(out); return [p.x, p.y, p.z];
  }
  function toScreen(p) {
    const v = new THREE.Vector3(p[0], p[1], p[2]); obj.localToWorld(v); v.project(st.camera);
    const r = canvas.getBoundingClientRect();
    return [r.left + (v.x * 0.5 + 0.5) * r.width, r.top + (-v.y * 0.5 + 0.5) * r.height, v.z >= -1 && v.z <= 1];
  }

  return {
    st, vis, VIEWS, cam, frame, resize, dirty, setView, orbit, zoom, pan, pick, rayToPlaneY, toScreen,
    setCAD, setCustomMesh, setMachined, setOrientation, setVoxels, setGhost, setDrawings, setPlaneHighlight,
    highlight3, setRayPoints: ovApi.setRayPoints, setBeamBox: ovApi.setBeamBox, setSolidVisible,
    setTutor: ovApi.setTutor, setSection3D: ovApi.setSection3D, setPrint3D: ovApi.setPrint3D, setLowSpec,
    obj, orient, voxGroup, get mode() { return mode; }, get views() { return viewsNow; }, get lowSpec() { return lowSpec; },
  };
}
