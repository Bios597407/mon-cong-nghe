// Sân khấu Studio 3D Tổng thể Chặng 4: Điều phối 7 mô-đun CAD cắt dọc chuyên sâu, góc máy từng trạm, X-quang & chiếu 3D->2D.
import * as THREE from 'three';
import {createStage, MAT, xray} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {buildPowertrainStation} from './st1_powertrain3d.js';
import {buildCyclesStation} from './st2_cycles3d.js';
import {buildValvetrainRig} from './st2b_valvetrain3d.js';
import {buildLubeStation} from './st3_lubrication3d.js';
import {buildCoolingStation} from './st4_cooling3d.js';
import {buildFuelStation} from './st5_fuel3d.js';
import {buildStarterIgnStation} from './st6_starter_ign3d.js';

const D2R = Math.PI / 180;
export const STATION_VIEWS = {
  power_sys: {t: [0, 0.135, 0], az: 12, el: 17, d: 1.22},
  two_diesel: {t: [0, 0.145, 0], az: 9, el: 16, d: 1.16},
  lube: {t: [0, 0.145, 0], az: 11, el: 17, d: 1.2},
  cool: {t: [0, 0.140, 0], az: 11, el: 17, d: 1.18},
  fuel: {t: [0, 0.135, 0], az: 11, el: 17, d: 1.22},
  ign_start: {t: [0, 0.145, 0], az: 10, el: 18, d: 1.2},
  starter: {t: [-0.01, 0.148, 0], az: 10, el: 18, d: 1.2},
  ignition: {t: [0, 0.125, 0], az: 11, el: 19, d: 1.2},
  exhaust_egr: {t: [0.02, 0.138, 0], az: 10, el: 20, d: 1.32},
};

export function anchorOf(station) {
  if (station === 'two_diesel') return [-0.195, 0.25, 0];
  if (station === 'lube') return [-0.18, 0.24, 0];
  if (station === 'cool') return [-0.04, 0.25, 0];
  if (station === 'fuel') return [0.16, 0.23, 0];
  if (station === 'ign_start') return [-0.04, 0.20, 0];
  return [0, 0.21, 0];
}

export function buildEngineSystemsWorld() {
  const root = new THREE.Group();
  const pad = new THREE.Mesh(rbox(0.94, 0.026, 0.46, 0.006), MAT.shell('#e9ecef'));
  pad.position.set(0, 0.013, 0); pad.castShadow = true; pad.receiveShadow = true;
  pad.userData.part = 'be_san'; pad.userData.keepXray = true;
  root.add(pad);

  const pwr = buildPowertrainStation();
  const cyc = buildCyclesStation();
  const vlv = buildValvetrainRig();
  const lub = buildLubeStation();
  const clg = buildCoolingStation();
  const ful = buildFuelStation();
  const ign = buildStarterIgnStation();
  root.add(pwr.group, cyc.group, vlv.group, lub.group, clg.group, ful.group, ign.group);

  root.traverse((x) => {
    if (x.isMesh && !x.userData.dynMat && x.userData.part && x.userData.part !== 'be_san' && x.material && x.material.emissive && (x.material.emissiveIntensity || 0) < 0.5) {
      x.material = x.material.clone(); x.userData.baseEmissive = x.material.emissive.getHex(); x.userData.canHi = true;
    }
  });

  let prevInsp = null;
  function update(S, T = 0) {
    pwr.group.visible = S.station === 'power_sys';
    cyc.group.visible = S.station === 'two_diesel' && S.subCyc !== 'valves';
    vlv.group.visible = S.station === 'two_diesel' && S.subCyc === 'valves';
    lub.group.visible = S.station === 'lube';
    clg.group.visible = S.station === 'cool';
    ful.group.visible = S.station === 'fuel';
    ign.group.visible = S.station === 'ign_start';

    if (pwr.group.visible) pwr.update(S, T);
    if (cyc.group.visible) cyc.update(S);
    if (vlv.group.visible) vlv.update(S);
    if (lub.group.visible) lub.update(S, T);
    if (clg.group.visible) clg.update(S, T);
    if (ful.group.visible) ful.update(S, T);
    if (ign.group.visible) ign.update(S, T);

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
  return {root, update, partAnchor, stations: {pwr, cyc, vlv, lub, clg, ful, ign}};
}

export function createSystemsScene(canvas) {
  const st = createStage({canvas, extent: 0.56, grid: 0.02, fade: 2.6, fov: 28});
  const world = buildEngineSystemsWorld(); st.scene.add(world.root);
  const cam = {...STATION_VIEWS.power_sys, t: [...STATION_VIEWS.power_sys.t]};
  let goal = null, ho = 0, need = 3, size = {w: 0, h: 0}, lowSpec = false;
  const dirty = () => { need = Math.max(need, 3); };
  const setView = (k = 'power_sys') => { const v = STATION_VIEWS[k] || STATION_VIEWS.power_sys; goal = {t: [...v.t], az: v.az, el: v.el, d: v.d}; dirty(); };
  const orbit = (dx, dy) => { goal = null; cam.az -= dx * 0.3; cam.el = Math.max(-5, Math.min(84, cam.el + dy * 0.28)); dirty(); };
  const zoom = (k) => { goal = null; cam.d = Math.max(0.32, Math.min(2.0, cam.d * k)); dirty(); };
  const pan = (dx, dy) => {
    goal = null; const a = cam.az * D2R, e = cam.el * D2R, s = cam.d * 0.0012;
    const rt = [Math.cos(a), 0, -Math.sin(a)], up = [-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a)];
    for (let i = 0; i < 3; i++) cam.t[i] += (-rt[i] * dx + up[i] * dy) * s;
    cam.t[1] = Math.max(0.03, Math.min(0.4, cam.t[1])); dirty();
  };
  const setXray = (on) => { xray(world.root, on ? 0.72 : 0, (o) => o.userData.part === 'be_san' || !!o.userData.keepXray); dirty(); };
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
  const frame = (S, T, anim) => {
    if (goal) {
      const k = 0.16; for (let i = 0; i < 3; i++) cam.t[i] += (goal.t[i] - cam.t[i]) * k;
      const da = ((goal.az - cam.az + 540) % 360) - 180; cam.az += da * k; cam.el += (goal.el - cam.el) * k; cam.d += (goal.d - cam.d) * k;
      if (Math.abs(da) < 0.05 && Math.abs(goal.el - cam.el) < 0.05 && Math.abs(goal.d - cam.d) < 0.0005) goal = null;
      need = 2;
    }
    if (!anim && need <= 0) return false;
    const dich = S.inspKey && size.w >= 600 ? 1 : 0; ho += (dich - ho) * 0.18; if (Math.abs(dich - ho) > 0.004) need = Math.max(need, 2); else ho = dich; // mở hồ sơ chi tiết thì lùi máy sang trái, không để thẻ che mô hình
    need--; world.update(S, T);
    const hep = size.w < 600 ? 1 : 0; // điện thoại: chừa mép phải cho cụm nút phóng
    const asp = size.h > 10 ? size.w / size.h : 1.35;
    const fitD = cam.d * (asp < 1.25 ? Math.min(1.52, 1.26 / Math.max(0.7, asp)) : 1);
    st.frame({tx: cam.t[0], ty: cam.t[1], tz: cam.t[2], az: cam.az * D2R, el: cam.el * D2R, d: fitD * (1 + 0.1 * hep) * (1 + 0.42 * ho * Math.min(1, 700 / size.w)), sx: (-172 * ho - 20 * hep) / st.framing.off, sy: 0}, new THREE.Vector3(0, 0.14, 0));
    return true;
  };
  return {st, cam, setView, setXray, orbit, zoom, pan, resize, setLowSpec, pick, toScreen, partAnchor: world.partAnchor, frame, dirty};
}
