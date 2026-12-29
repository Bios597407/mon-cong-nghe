// Điều phối Sân khấu Studio 3D Chặng 5: 6 Trạm CAD cắt dọc, Camera preset, X-quang (applyXray), Chiếu 3D->2D & Raycast.
import * as THREE from 'three';
import {createStage, MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {applyXray} from '../kit/cad_cut.js';
import {buildLayoutStation} from './st1_layout3d.js';
import {buildClutchStation} from './st2_clutch3d.js';
import {buildGearboxStation} from './st3_gearbox3d.js';
import {buildCardanStation} from './st4_cardan3d.js';
import {buildDiffStation} from './st5_diff3d.js';
import {buildDynoStation} from './st6_dyno3d.js';

const D2R = Math.PI / 180;
export const STATION_VIEWS = {
  overview: {t: [0, 0.115, 0], az: 16, el: 22, d: 1.24},
  clutch: {t: [-0.04, 0.136, 0.01], az: 8, el: 15, d: 1.20},
  gearbox: {t: [0, 0.172, 0], az: 10, el: 16, d: 1.34},
  cardan: {t: [0, 0.165, 0], az: 10, el: 16, d: 1.30},
  differential: {t: [0.015, 0.172, 0.02], az: 26, el: 16, d: 1.24},
  dyno_ops: {t: [-0.03, 0.115, 0], az: 15, el: 20, d: 1.32},
};

export function buildDrivetrainWorld() {
  const root = new THREE.Group();
  const pad = new THREE.Mesh(rbox(0.96, 0.026, 0.48, 0.006), MAT.shell('#e9ecef'));
  pad.position.set(0, 0.013, 0); pad.castShadow = true; pad.receiveShadow = true;
  pad.userData.part = 'be_san'; pad.userData.keepXray = true;
  root.add(pad);

  const st1 = buildLayoutStation();
  const st2 = buildClutchStation();
  const st3 = buildGearboxStation();
  const st4 = buildCardanStation();
  const st5 = buildDiffStation();
  const st6 = buildDynoStation();
  root.add(st1.group, st2.group, st3.group, st4.group, st5.group, st6.group);

  root.traverse((x) => {
    if (x.isMesh && !x.userData.dynMat && x.userData.part && x.userData.part !== 'be_san' && x.material && x.material.emissive && (x.material.emissiveIntensity || 0) < 0.5) {
      x.material = x.material.clone(); x.userData.baseEmissive = x.material.emissive.getHex(); x.userData.canHi = true;
    }
  });

  let prevInsp = null;
  function update(S, T = 0, dt = 0.016) {
    st1.group.visible = S.station === 'overview';
    st2.group.visible = S.station === 'clutch';
    st3.group.visible = S.station === 'gearbox';
    st4.group.visible = S.station === 'cardan';
    st5.group.visible = S.station === 'differential';
    st6.group.visible = S.station === 'dyno_ops';

    if (st1.group.visible) st1.update(S, T, dt);
    if (st2.group.visible) st2.update(S, T, dt);
    if (st3.group.visible) st3.update(S, T, dt);
    if (st4.group.visible) st4.update(S, T, dt);
    if (st5.group.visible) st5.update(S, T, dt);
    if (st6.group.visible) st6.update(S, T, dt);

    if (S.inspKey || prevInsp) {
      const pulse = 0.36 + 0.22 * Math.sin(T * 6);
      root.traverse((x) => {
        if (!x.isMesh || !x.userData.canHi) return;
        if (S.inspKey && x.userData.part === S.inspKey) { x.material.emissive.setHex(0x0ea5e9); x.material.emissiveIntensity = pulse; }
        else if (prevInsp && x.userData.part === prevInsp) { x.material.emissive.setHex(x.userData.baseEmissive); x.material.emissiveIntensity = 0; }
      });
      prevInsp = S.inspKey || null;
    }
  }

  function partAnchor(partKey) {
    if (!partKey) return null;
    const box = new THREE.Box3(); let found = false;
    root.updateMatrixWorld(true);
    root.traverse((x) => {
      if (!x.isMesh || x.userData.part !== partKey) return;
      for (let p = x; p; p = p.parent) if (!p.visible) return;
      box.expandByObject(x); found = true;
    });
    return found ? [(box.min.x + box.max.x) / 2, box.max.y + 0.012, (box.min.z + box.max.z) / 2] : null;
  }
  return {root, update, partAnchor, stations: {st1, st2, st3, st4, st5, st6}};
}

export function createDrivetrainScene(canvas) {
  const st = createStage({canvas, extent: 0.58, grid: 0.02, fade: 2.6, fov: 28});
  const world = buildDrivetrainWorld(), hs = world.stations.st3.group; hs.userData.muot = true; st.scene.add(world.root); // cần số đi theo khe, không nhảy cóc
  const cam = {...STATION_VIEWS.overview, t: [...STATION_VIEWS.overview.t]};
  let goal = null, ho = 0, need = 3, size = {w: 0, h: 0}, lowSpec = false;
  const dirty = () => { need = Math.max(need, 3); };
  const setView = (k = 'overview') => { const v = STATION_VIEWS[k] || STATION_VIEWS.overview; goal = {t: [...v.t], az: v.az, el: v.el, d: v.d}; dirty(); };
  const orbit = (dx, dy) => { goal = null; cam.az -= dx * 0.3; cam.el = Math.max(-5, Math.min(84, cam.el + dy * 0.28)); dirty(); };
  const zoom = (k) => { goal = null; cam.d = Math.max(0.32, Math.min(2.0, cam.d * k)); dirty(); };
  const pan = (dx, dy) => {
    goal = null; const a = cam.az * D2R, e = cam.el * D2R, s = cam.d * 0.0012;
    const rt = [Math.cos(a), 0, -Math.sin(a)], up = [-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a)];
    for (let i = 0; i < 3; i++) cam.t[i] += (-rt[i] * dx + up[i] * dy) * s;
    cam.t[1] = Math.max(0.03, Math.min(0.4, cam.t[1])); dirty();
  };
  const setXray = (on) => { applyXray(world.root, on, (o) => o.userData.part === 'be_san'); dirty(); };
  const resize = (w, h) => { if ((w === size.w && h === size.h) || w < 10 || h < 10) return; size = {w, h}; st.resize(w, h, lowSpec ? 1 : Math.min(2, devicePixelRatio || 1)); dirty(); return true; };
  const setLowSpec = (on) => {
    lowSpec = !!on; st.renderer.shadowMap.enabled = !lowSpec; st.sun.castShadow = !lowSpec;
    st.setQuality(lowSpec ? {samples: 0, ao: false, shadow: 512} : {samples: 8, ao: true, shadow: 2048});
    if (size.w > 0) st.resize(size.w, size.h, lowSpec ? 1 : Math.min(2, devicePixelRatio || 1)); dirty();
  };
  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pick = (cx, cy) => {
    const r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    rc.setFromCamera(ndc, st.camera);
    const shown = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
    for (const h of rc.intersectObjects(world.root.children, true)) {
      if (h.object.isMesh && shown(h.object) && (h.object.userData.part || h.object.userData.dragRole)) {
        return {part: h.object.userData.part || '', dragRole: h.object.userData.dragRole || null};
      }
    }
    return null;
  };
  const toScreen = (p) => {
    const v = new THREE.Vector3(p[0], p[1], p[2]).project(st.camera), r = canvas.getBoundingClientRect();
    return [r.left + (v.x * 0.5 + 0.5) * r.width, r.top + (-v.y * 0.5 + 0.5) * r.height, v.z <= 1];
  };
  const frame = (S, T, anim, dt = 0.016) => {
    if (goal) {
      const k = 0.28; for (let i = 0; i < 3; i++) cam.t[i] += (goal.t[i] - cam.t[i]) * k;
      const da = ((goal.az - cam.az + 540) % 360) - 180; cam.az += da * k; cam.el += (goal.el - cam.el) * k; cam.d += (goal.d - cam.d) * k;
      if (Math.abs(da) < 0.05 && Math.abs(goal.el - cam.el) < 0.05 && Math.abs(goal.d - cam.d) < 0.0005) goal = null;
      need = 2;
    }
    if (!anim && need <= 0) return false;
    const dich = S.inspKey && size.w >= 600 ? 1 : 0; ho += (dich - ho) * 0.18; if (Math.abs(dich - ho) > 0.004) need = Math.max(need, 2); else ho = dich; // mở hồ sơ chi tiết thì lùi máy sang trái, không để thẻ che mô hình
    need--; world.update(S, T, dt); if (hs.visible && hs.userData.dangGat) need = 2;
    const hep = size.w < 600 ? 1 : 0; // điện thoại: chừa mép phải cho cụm nút phóng
    const asp = size.h > 10 ? size.w / size.h : 1.35;
    const fitD = cam.d * (asp < 1.25 ? Math.min(1.52, 1.26 / Math.max(0.7, asp)) : 1);
    st.frame({tx: cam.t[0], ty: cam.t[1], tz: cam.t[2], az: cam.az * D2R, el: cam.el * D2R, d: fitD * (1 + 0.1 * hep) * (1 + 0.42 * ho * Math.min(1, 700 / size.w)), sx: (-172 * ho - 20 * hep) / st.framing.off, sy: 0}, new THREE.Vector3(0, 0.13, 0));
    return true;
  };
  return {st, cam, setView, setXray, orbit, zoom, pan, resize, setLowSpec, pick, toScreen, partAnchor: world.partAnchor, frame, dirty};
}
