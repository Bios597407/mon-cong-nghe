// Sân khấu Studio 3D Xưởng Gia công Cơ khí: 6 trạm máy, Đối sánh song song Tiện vs Phay, Orbit/Pan/Zoom, Máy yếu & Kéo dao trực tiếp.
import * as THREE from 'three';
import {createStage, MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {buildTurningRig, buildMillingRig, buildDrillingRig} from './machines3d.js';
import {buildCastWeldRigs} from './cast_weld3d.js';
import {buildFlangeRig} from './flange3d.js';
import {attachShopCutaways} from './cutaway_shop3d.js';
import {applyXray} from '../kit/cad_cut.js';

const D2R = Math.PI / 180;

export function anchorOf(station, compareMode = false) {
  if (compareMode) return [-0.14, 0.17, 0];
  if (station === 'turning') return [0.02, 0.16, 0.04];
  if (station === 'milling') return [0, 0.21, 0.02];
  if (station === 'drilling') return [0, 0.20, 0.01];
  if (station === 'casting') return [-0.03, 0.16, 0.02];
  if (station === 'welding') return [0, 0.12, 0];
  return [0, 0.17, 0];
}

export function buildShop() {
  const root = new THREE.Group();
  const pad = new THREE.Mesh(rbox(0.84, 0.026, 0.44, 0.006), MAT.shell('#e9ecef'));
  pad.position.set(0, 0.013, 0); pad.castShadow = true; pad.receiveShadow = true;
  pad.userData.part = 'be_may'; root.add(pad);

  const turn = buildTurningRig(), mill = buildMillingRig(), drill = buildDrillingRig(), cw = buildCastWeldRigs(), fl = buildFlangeRig();
  const cutSync = attachShopCutaways(turn, mill, drill, cw, fl);
  root.add(turn.group, mill.group, drill.group, cw.gCast, cw.gWeld, fl.gFlange);

  function update(S, T = 0) {
    const cmp = !!S.compareMode;
    turn.group.visible = cmp || S.station === 'turning';
    mill.group.visible = cmp || S.station === 'milling';
    pad.scale.x = cmp ? 1.18 : 1; // hai máy đứng cách nhau đủ rộng để bàn phay chạy hết hành trình không chạm băng máy tiện
    turn.group.position.x = cmp ? -0.25 : 0;
    mill.group.position.x = cmp ? 0.21 : 0;
    drill.group.visible = !cmp && S.station === 'drilling';
    cw.gCast.visible = !cmp && S.station === 'casting';
    cw.gWeld.visible = !cmp && S.station === 'welding';
    fl.gFlange.visible = !cmp && S.station === 'flange';
    if (turn.group.visible) turn.update(S, T);
    if (mill.group.visible) mill.update(S, T);
    if (drill.group.visible) drill.update(S, T);
    if (!cmp && (cw.gCast.visible || cw.gWeld.visible)) cw.updateCastWeld(S, T);
    if (!cmp && fl.gFlange.visible) fl.updateFlange(S, T);
    cutSync.sync(S, T);
  }
  return {root, update};
}

export function createShopScene(canvas) {
  const st = createStage({canvas, extent: 0.48, grid: 0.02, fade: 2.5, fov: 28});
  const shop = buildShop(); st.scene.add(shop.root);
  let hiKey = '', hiSaved = [];
  const shown = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
  function setHighlight(key = '') {
    if (key === hiKey) return;
    for (const [m, oldMat] of hiSaved) m.material = oldMat;
    hiSaved = []; hiKey = key;
    if (key) {
      shop.root.traverse((o) => {
        if (o.isMesh && shown(o) && o.userData.part === key && o.material?.clone) {
          const orig = o.material, cl = orig.clone();
          if (cl.emissive) { cl.emissive.set('#e3562a'); cl.emissiveIntensity = 0.36; }
          hiSaved.push([o, orig]); o.material = cl;
        }
      });
    }
    dirty();
  }
  function partAnchor(key) {
    if (!key) return null;
    const box = new THREE.Box3(), tmp = new THREE.Box3(); let found = false;
    shop.root.updateMatrixWorld(true);
    shop.root.traverse((o) => {
      if (o.isMesh && shown(o) && o.userData.part === key) { tmp.setFromObject(o); box.union(tmp); found = true; }
    });
    if (!found) return null;
    const c = box.getCenter(new THREE.Vector3());
    return [c.x, box.max.y + 0.018, c.z];
  }
  const VIEWS = {hero: {t: [0, 0.14, 0], az: 24, el: 20, d: 1.02}, close: {t: [0.01, 0.15, 0], az: 12, el: 14, d: 0.62}, top: {t: [0, 0.11, 0], az: 0, el: 62, d: 0.88}, compare: {t: [0, 0.14, 0], az: 8, el: 20, d: 1.32}, tienMB: {t: [-0.005, 0.160, 0], az: 40, el: 27, d: 0.56}};
  const cam = {t: [...VIEWS.hero.t], az: VIEWS.hero.az, el: VIEWS.hero.el, d: VIEWS.hero.d};
  let goal = null, need = 3, size = {w: 0, h: 0}, lowSpec = false;
  const dirty = () => { need = Math.max(need, 3); };
  const setView = (k) => { const v = VIEWS[k]; if (!v) return; goal = {t: [...v.t], az: v.az, el: v.el, d: v.d}; dirty(); };
  const orbit = (dx, dy) => { goal = null; cam.az -= dx * 0.3; cam.el = Math.max(-8, Math.min(84, cam.el + dy * 0.28)); dirty(); };
  const zoom = (k) => { goal = null; cam.d = Math.max(0.28, Math.min(2.0, cam.d * k)); dirty(); };
  const pan = (dx, dy) => {
    goal = null; const a = cam.az * D2R, e = cam.el * D2R, s = cam.d * 0.0012;
    const rt = [Math.cos(a), 0, -Math.sin(a)], up = [-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a)];
    for (let i = 0; i < 3; i++) cam.t[i] += (-rt[i] * dx + up[i] * dy) * s;
    cam.t[1] = Math.max(0.03, Math.min(0.4, cam.t[1])); dirty();
  };
  const resize = (w, h) => { if ((w === size.w && h === size.h) || w < 10 || h < 10) return; size = {w, h}; st.resize(w, h, lowSpec ? 1 : Math.min(2, devicePixelRatio || 1)); dirty(); };
  const setLowSpec = (on) => {
    lowSpec = !!on; st.renderer.shadowMap.enabled = !lowSpec; st.sun.castShadow = !lowSpec;
    st.setQuality(lowSpec ? {samples: 0, ao: false, shadow: 512} : {samples: 8, ao: true, shadow: 2048});
    if (size.w > 0) st.resize(size.w, size.h, lowSpec ? 1 : Math.min(2, devicePixelRatio || 1)); dirty();
  };
  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pick = (cx, cy) => {
    const r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    rc.setFromCamera(ndc, st.camera);
    for (const h of rc.intersectObjects(shop.root.children, true)) {
      if (h.object.isMesh && shown(h.object) && (h.object.userData.part || h.object.userData.dragRole)) {
        return {part: h.object.userData.part || '', dragRole: h.object.userData.dragRole || null};
      }
    }
    return null;
  };
  const setXray = (on) => { applyXray(shop.root, on, (o) => o.userData.part === 'be_may'); dirty(); };
  const toScreen = (p) => { const v = new THREE.Vector3(p[0], p[1], p[2]).project(st.camera), r = canvas.getBoundingClientRect(); return [r.left + (v.x * 0.5 + 0.5) * r.width, r.top + (-v.y * 0.5 + 0.5) * r.height, v.z <= 1]; };
  const frame = (S, T, anim) => {
    if (goal) {
      const k = 0.16; for (let i = 0; i < 3; i++) cam.t[i] += (goal.t[i] - cam.t[i]) * k;
      const da = ((goal.az - cam.az + 540) % 360) - 180;
      cam.az += da * k; cam.el += (goal.el - cam.el) * k; cam.d += (goal.d - cam.d) * k;
      if (Math.abs(da) < 0.05 && Math.abs(goal.el - cam.el) < 0.05 && Math.abs(goal.d - cam.d) < 0.0005) goal = null;
      need = 2;
    }
    if (!anim && need <= 0) return false;
    need--; shop.update(S, T);
    const lui = Math.max(1, 1.5 * size.h / Math.max(1, size.w)); // khung hẹp như điện thoại dựng đứng thì lùi máy quay để thấy trọn máy
    st.frame({tx: cam.t[0], ty: cam.t[1], tz: cam.t[2], az: cam.az * D2R, el: cam.el * D2R, d: cam.d * lui, sx: 0, sy: 0}, new THREE.Vector3(0, 0.14, 0));
    return true;
  };
  return {st, cam, setView, setXray, orbit, zoom, pan, resize, setLowSpec, pick, setHighlight, partAnchor, toScreen, frame, dirty, get lowSpec() { return lowSpec; }};
}
