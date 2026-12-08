// Điều phối Sân khấu Studio 3D Phòng Lab số 9: 7 Không gian Cơ khí Độc lập Chuẩn Kỹ thuật (1A/1B · 2A/2B · 3A/3B/3C).
import * as THREE from 'three';
import {createStage, MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {applyXray} from '../kit/cad_cut.js';
import {computeProjectState, computeCncState, computePrint3dState} from './kinematics_cd.js';
import {buildHydArm1A} from './st1a_hyd_arm3d.js';
import {buildSanitizer1B} from './st1b_sanitizer3d.js';
import {buildCncMill2A} from './st2a_cnc_mill3d.js';
import {buildCncLathe2B} from './st2b_cnc_lathe3d.js';
import {buildFdmPrinter3A} from './st3a_fdm3d.js';
import {buildSlaPrinter3B} from './st3b_sla3d.js';
import {buildSlsPrinter3C} from './st3c_sls3d.js';

const D2R = Math.PI / 180;
export const STATION_VIEWS = {
  cd1_project: {t: [-0.01, 0.14, 0.01], az: 18, el: 22, d: 1.24},
  hyd_arm: {t: [-0.01, 0.14, 0.01], az: 18, el: 22, d: 1.24},
  sanitizer_pedal: {t: [-0.01, 0.22, 0], az: 24, el: 16, d: 1.36},
  cd2_cnc: {t: [-0.01, 0.18, 0.02], az: 16, el: 21, d: 1.22},
  mill_3axis: {t: [-0.01, 0.18, 0.02], az: 16, el: 21, d: 1.22},
  lathe_revolve: {t: [-0.01, 0.17, 0.01], az: 18, el: 20, d: 1.24},
  cd3_print3d: {t: [0, 0.22, 0], az: 18, el: 18, d: 1.36},
  fdm: {t: [0, 0.22, 0], az: 18, el: 18, d: 1.36},
  sla: {t: [0, 0.19, 0], az: 16, el: 18, d: 1.20},
  sls: {t: [0, 0.19, 0], az: 15, el: 19, d: 1.32},
};

export function buildChuyenDeWorld() {
  const root = new THREE.Group();
  const pad = new THREE.Mesh(rbox(0.96, 0.026, 0.60, 0.006), MAT.shell('#e9ecef'));
  pad.position.set(0, 0.013, 0); pad.castShadow = true; pad.receiveShadow = true;
  pad.userData.part = 'be_san'; pad.userData.keepXray = true;
  root.add(pad);

  const m1a = buildHydArm1A(), m1b = buildSanitizer1B();
  const m2a = buildCncMill2A(), m2b = buildCncLathe2B();
  const m3a = buildFdmPrinter3A(), m3b = buildSlaPrinter3B(), m3c = buildSlsPrinter3C();
  root.add(m1a.group, m1b.group, m2a.group, m2b.group, m3a.group, m3b.group, m3c.group);

  root.traverse((x) => {
    if (x.isMesh && x.userData.part && x.userData.part !== 'be_san' && x.material && x.material.emissive && (x.material.emissiveIntensity || 0) < 0.45) {
      x.material = x.material.clone(); x.userData.baseEmissive = x.material.emissive.getHex(); x.userData.canHi = true;
    }
  });

  let prevInsp = null;
  function update(S, T = 0) {
    const isS1 = S.station === 'cd1_project', isS2 = S.station === 'cd2_cnc', isS3 = S.station === 'cd3_print3d';
    const pm = S.projMode || 'hyd_arm', cm = S.cncMode || 'mill_3axis', prm = S.printMode || 'fdm';
    m1a.group.visible = isS1 && pm !== 'sanitizer_pedal';
    m1b.group.visible = isS1 && pm === 'sanitizer_pedal';
    m2a.group.visible = isS2 && cm !== 'lathe_revolve';
    m2b.group.visible = isS2 && cm === 'lathe_revolve';
    m3a.group.visible = isS3 && prm === 'fdm';
    m3b.group.visible = isS3 && prm === 'sla';
    m3c.group.visible = isS3 && prm === 'sls';

    if (m1a.group.visible) m1a.update(computeProjectState(S), T);
    if (m1b.group.visible) m1b.update(computeProjectState(S), T);
    if (m2a.group.visible) m2a.update(computeCncState(S), T);
    if (m2b.group.visible) m2b.update(computeCncState(S), T);
    if (m3a.group.visible) m3a.update(computePrint3dState(S), T);
    if (m3b.group.visible) m3b.update(computePrint3dState(S), T);
    if (m3c.group.visible) m3c.update(computePrint3dState(S), T);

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
  return {root, update, partAnchor, machines: {m1a, m1b, m2a, m2b, m3a, m3b, m3c}};
}

export function createChuyenDeScene(canvas) {
  const st = createStage({canvas, extent: 0.56, grid: 0.02, fade: 2.5, fov: 28});
  const world = buildChuyenDeWorld(); st.scene.add(world.root);
  const cam = {...STATION_VIEWS.cd1_project, t: [...STATION_VIEWS.cd1_project.t]};
  let goal = null, need = 3, size = {w: 0, h: 0}, lowSpec = false;
  const dirty = () => { need = Math.max(need, 3); };
  const setView = (k = 'cd1_project') => { const v = STATION_VIEWS[k] || STATION_VIEWS.cd1_project; goal = {t: [...v.t], az: v.az, el: v.el, d: v.d}; dirty(); };
  const orbit = (dx, dy) => { goal = null; cam.az -= dx * 0.3; cam.el = Math.max(-5, Math.min(84, cam.el + dy * 0.28)); dirty(); };
  const zoom = (k) => { goal = null; cam.d = Math.max(0.32, Math.min(2.0, cam.d * k)); dirty(); };
  const pan = (dx, dy) => {
    goal = null; const a = cam.az * D2R, e = cam.el * D2R, s = cam.d * 0.0012;
    const rt = [Math.cos(a), 0, -Math.sin(a)], up = [-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a)];
    for (let i = 0; i < 3; i++) cam.t[i] += (-rt[i] * dx + up[i] * dy) * s;
    cam.t[1] = Math.max(0.03, Math.min(0.45, cam.t[1])); dirty();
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
    st.frame({tx: cam.t[0], ty: cam.t[1], tz: cam.t[2], az: cam.az * D2R, el: cam.el * D2R, d: fitD, sx: 0, sy: 0}, new THREE.Vector3(0, 0.14, 0));
    return true;
  };
  return {st, cam, setView, setXray, orbit, zoom, pan, resize, setLowSpec, pick, toScreen, partAnchor: world.partAnchor, frame, dirty};
}
