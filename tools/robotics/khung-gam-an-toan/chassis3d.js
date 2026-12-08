// Điều phối Sân khấu Studio 3D Chặng 6: 6 Trạm CAD Khung gầm – Điện – An toàn Ô tô, Camera preset, X-ray & Raycast.
import * as THREE from 'three';
import {createStage, MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {applyXray} from '../kit/cad_cut.js';
import {buildWheelStation} from './st1_wheel3d.js';
import {buildSuspAssemblies} from './st2_susp3d.js';
import {buildDamperCutaway} from './st2_damper3d.js';
import {buildSteerStation} from './st3_steer3d.js';
import {buildHydBrakeStation} from './st4_hydbrake3d.js';
import {buildAirAbsStation} from './st5_airabs3d.js';
import {buildElecSafetyStation} from './st6_elecsafe3d.js';

const D2R = Math.PI / 180;
export const STATION_VIEWS = {
  wheel_tire: {t: [0, 0.16, 0], az: 24, el: 18, d: 1.12},
  suspension: {t: [0, 0.15, 0], az: 16, el: 16, d: 1.24},
  steering: {t: [0, 0.09, 0.02], az: 16, el: 36, d: 1.44},
  hyd_brake: {t: [0.01, 0.14, 0.01], az: 18, el: 18, d: 1.58},
  air_abs: {t: [-0.01, 0.13, 0.01], az: 14, el: 21, d: 1.54},
  elec_safety: {t: [-0.02, 0.14, 0.02], az: -12, el: 20, d: 1.26},
  bendix_supply: {t: [-0.02, 0.14, 0.02], az: -12, el: 20, d: 1.26},
  ext_lights: {t: [-0.03, 0.10, 0.0], az: 16, el: 21, d: 1.44},
  ext_lights_front: {t: [0.0, 0.09, 0.0], az: -54, el: 17, d: 1.04},
  ext_lights_rear: {t: [0.22, 0.09, 0.0], az: 60, el: 18, d: 0.96},
  cockpit_srs: {t: [0.01, 0.17, 0.02], az: 12, el: 16, d: 1.06},
  safety_50m: {t: [0, 0.11, 0.01], az: 8, el: 23, d: 1.48},
};

export function buildChassisWorld() {
  const root = new THREE.Group();
  const pad = new THREE.Mesh(rbox(0.98, 0.026, 0.62, 0.006), MAT.shell('#e9ecef'));
  pad.position.set(0, 0.013, 0); pad.castShadow = true; pad.receiveShadow = true;
  pad.userData.part = 'be_san'; pad.userData.keepXray = true;
  root.add(pad);

  const st1 = buildWheelStation();
  const st2A = buildSuspAssemblies();
  const st2B = buildDamperCutaway();
  const st3 = buildSteerStation();
  const st4 = buildHydBrakeStation();
  const st5 = buildAirAbsStation();
  const st6 = buildElecSafetyStation();
  root.add(st1.group, st2A.group, st2B.group, st3.group, st4.group, st5.group, st6.group);

  root.traverse((x) => {
    if (x.isMesh && x.userData.part && x.userData.part !== 'be_san' && x.material && x.material.emissive && (x.material.emissiveIntensity || 0) < 0.5) {
      x.material = x.material.clone(); x.userData.baseEmissive = x.material.emissive.getHex(); x.userData.canHi = true;
    }
  });

  let prevInsp = null;
  function update(S, T = 0) {
    const isSusp = S.station === 'suspension', isDmp = S.suspMode === 'damper_cut';
    st1.group.visible = S.station === 'wheel_tire';
    st2A.group.visible = isSusp && !isDmp;
    st2B.group.visible = isSusp && isDmp;
    st3.group.visible = S.station === 'steering';
    st4.group.visible = S.station === 'hyd_brake';
    st5.group.visible = S.station === 'air_abs';
    st6.group.visible = S.station === 'elec_safety';

    if (st1.group.visible) st1.update(S, T);
    if (st2A.group.visible) st2A.update(S, T);
    if (st2B.group.visible) st2B.update(S, T);
    if (st3.group.visible) st3.update(S, T);
    if (st4.group.visible) st4.update(S, T);
    if (st5.group.visible) st5.update(S, T);
    if (st6.group.visible) st6.update(S, T);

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
  return {root, update, partAnchor, stations: {st1, st2A, st2B, st3, st4, st5, st6}};
}

export function createChassisScene(canvas) {
  const st = createStage({canvas, extent: 0.58, grid: 0.02, fade: 2.6, fov: 28});
  const world = buildChassisWorld(); st.scene.add(world.root);
  const cam = {...STATION_VIEWS.wheel_tire, t: [...STATION_VIEWS.wheel_tire.t]};
  let goal = null, need = 3, size = {w: 0, h: 0}, lowSpec = false;
  const dirty = () => { need = Math.max(need, 3); };
  const setView = (k = 'wheel_tire') => { const v = STATION_VIEWS[k] || STATION_VIEWS.wheel_tire; goal = {t: [...v.t], az: v.az, el: v.el, d: v.d}; dirty(); };
  const orbit = (dx, dy) => { goal = null; cam.az -= dx * 0.3; cam.el = Math.max(-5, Math.min(84, cam.el + dy * 0.28)); dirty(); };
  const zoom = (k) => { goal = null; cam.d = Math.max(0.32, Math.min(2.0, cam.d * k)); dirty(); };
  const pan = (dx, dy) => {
    goal = null; const a = cam.az * D2R, e = cam.el * D2R, s = cam.d * 0.0012;
    const rt = [Math.cos(a), 0, -Math.sin(a)], up = [-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a)];
    for (let i = 0; i < 3; i++) cam.t[i] += (-rt[i] * dx + up[i] * dy) * s;
    cam.t[1] = Math.max(0.03, Math.min(0.4, cam.t[1])); dirty();
  };
  const setXray = (on) => { applyXray(world.root, on, (o) => o.userData.part === 'be_san'); dirty(); };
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
  const frame = (S, T, anim) => {
    if (goal) {
      const k = 0.28; for (let i = 0; i < 3; i++) cam.t[i] += (goal.t[i] - cam.t[i]) * k;
      const da = ((goal.az - cam.az + 540) % 360) - 180; cam.az += da * k; cam.el += (goal.el - cam.el) * k; cam.d += (goal.d - cam.d) * k;
      if (Math.abs(da) < 0.05 && Math.abs(goal.el - cam.el) < 0.05 && Math.abs(goal.d - cam.d) < 0.0005) goal = null;
      need = 2;
    }
    if (!anim && need <= 0) return false;
    need--; world.update(S, T);
    const asp = size.h > 10 ? size.w / size.h : 1.35;
    const fitD = cam.d * (asp < 1.25 ? Math.min(1.52, 1.26 / Math.max(0.7, asp)) : 1);
    st.frame({tx: cam.t[0], ty: cam.t[1], tz: cam.t[2], az: cam.az * D2R, el: cam.el * D2R, d: fitD, sx: 0, sy: 0}, new THREE.Vector3(0, 0.13, 0));
    return true;
  };
  return {st, cam, setView, setXray, orbit, zoom, pan, resize, setLowSpec, pick, toScreen, partAnchor: world.partAnchor, frame, dirty};
}
