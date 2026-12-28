// Sân khấu Studio 3D Xưởng Tự động hóa & Nhà máy 4.0: 5 trạm, Đối sánh Cứng vs Mềm chạm sàn 0,000 mm & Highlight Chi tiết 3D.
import * as THREE from 'three';
import {createStage, MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {buildCamRig} from './cam_rig3d.js';
import {buildRobotLineRig} from './robot_cell3d.js';
import {buildFlowLineRig} from './flow_line3d.js';
import {buildCpsSafetyRigs} from './cps_safety3d.js';
import {attachAutoCutaways} from './cutaway_auto3d.js';
import {applyXray} from '../kit/cad_cut.js';

const D2R = Math.PI / 180;

export function anchorOf(station, compareMode = false) {
  if (compareMode) return [-0.18, 0.21, 0];
  if (station === 'cam') return [-0.13, 0.22, 0];
  if (station === 'robot_line') return [0, 0.23, -0.04];
  if (station === 'prod_flow') return [0.095, 0.21, 0];
  if (station === 'cps_40') return [0, 0.21, -0.02];
  return [0.095, 0.19, 0];
}

export function buildFactory() {
  const root = new THREE.Group();
  const pad = new THREE.Mesh(rbox(0.92, 0.026, 0.46, 0.006), MAT.shell('#e9ecef'));
  pad.position.set(0, 0.013, 0); pad.castShadow = true; pad.receiveShadow = true;
  pad.userData.part = 'be_san';
  const cmpDivider = new THREE.Mesh(rbox(0.005, 0.002, 0.42, 0.0005), MAT.plastic('#f97316'));
  cmpDivider.position.set(-0.045, 0.014, 0); cmpDivider.visible = false;
  pad.add(cmpDivider); root.add(pad);

  const cam = buildCamRig(), rob = buildRobotLineRig(), flow = buildFlowLineRig(), cs = buildCpsSafetyRigs();
  const cutSync = attachAutoCutaways(cam, rob, flow, cs);
  root.add(cam.group, rob.group, flow.group, cs.gCps, cs.gSafety);

  // Clone riêng material cho từng mesh tiêu chuẩn để highlight độc lập không ảnh hưởng đèn LED / Hologram!
  root.traverse((x) => {
    if (x.isMesh && x.userData.part && x.userData.part !== 'be_san' && x.material && x.material.emissive && (x.material.emissiveIntensity || 0) < 0.5) {
      x.material = x.material.clone();
      x.userData.baseEmissive = x.material.emissive.getHex();
      x.userData.canHi = true;
    }
  });

  let prevInsp = null;
  function update(S, T = 0) {
    const cmp = !!S.compareMode;
    cmpDivider.visible = cmp;
    cam.group.visible = cmp || S.station === 'cam';
    rob.group.visible = cmp || S.station === 'robot_line';
    cam.group.position.set(cmp ? -0.235 : 0, 0, 0);
    // Bù cao độ y = (1 - 0.72) * 0.026 = 0.00728 m để mọi bánh xe AGV & chân băng tải chạm sàn y = 0.0260 m khít 0,000 mm!
    rob.group.scale.setScalar(cmp ? 0.72 : 1.0);
    rob.group.position.set(cmp ? 0.175 : 0, cmp ? (1 - 0.72) * 0.026 : 0, 0);

    flow.group.visible = !cmp && S.station === 'prod_flow';
    cs.gCps.visible = !cmp && S.station === 'cps_40';
    cs.gSafety.visible = !cmp && S.station === 'safety_env';
    if (cam.group.visible) cam.update(S, cmp);
    if (rob.group.visible) rob.update(S, T);
    if (flow.group.visible) flow.update(S, T);
    if (!cmp && (cs.gCps.visible || cs.gSafety.visible)) cs.updateCpsSafety(S, T);
    cutSync.sync(S, T);

    // Hiệu ứng Highlight phát sáng nhẹ chi tiết đang mở Thẻ Kỹ thuật 3D
    if (S.inspKey || prevInsp) {
      const pulse = 0.38 + 0.22 * Math.sin(T * 6);
      root.traverse((x) => {
        if (!x.isMesh || !x.userData.canHi) return;
        if (S.inspKey && x.userData.part === S.inspKey) {
          x.material.emissive.setHex(0x0ea5e9); x.material.emissiveIntensity = pulse;
        } else if (prevInsp && x.userData.part === prevInsp) {
          x.material.emissive.setHex(x.userData.baseEmissive); x.material.emissiveIntensity = 0;
        }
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
  return {root, update, partAnchor};
}

export function createFactoryScene(canvas) {
  const st = createStage({canvas, extent: 0.54, grid: 0.02, fade: 2.6, fov: 28});
  const fac = buildFactory(); st.scene.add(fac.root);
  const VIEWS = {
    hero: {t: [0, 0.13, 0], az: 22, el: 22, d: 1.10},
    close: {t: [0, 0.145, 0], az: 14, el: 18, d: 0.88},
    compare: {t: [0.03, 0.13, 0], az: 8, el: 21, d: 1.28},
    prod_flow: {t: [0.01, 0.105, 0], az: 16, el: 24, d: 0.96}, robot_line: {t: [0, 0.120, 0.01], az: 20, el: 21, d: 1.02},
    cps_40: {t: [-0.01, 0.115, 0.02], az: 12, el: 21, d: 0.92}, safety_env: {t: [-0.01, 0.150, 0], az: 24, el: 17, d: 0.93},
  };
  const cam = {t: [...VIEWS.hero.t], az: VIEWS.hero.az, el: VIEWS.hero.el, d: VIEWS.hero.d};
  let goal = null, need = 3, size = {w: 0, h: 0}, lowSpec = false;
  const dirty = () => { need = Math.max(need, 3); };
  const setView = (k) => { const v = VIEWS[k]; if (!v) return; goal = {t: [...v.t], az: v.az, el: v.el, d: v.d}; dirty(); };
  const orbit = (dx, dy) => { goal = null; cam.az -= dx * 0.3; cam.el = Math.max(-6, Math.min(84, cam.el + dy * 0.28)); dirty(); };
  const zoom = (k) => { goal = null; cam.d = Math.max(0.32, Math.min(2.1, cam.d * k)); dirty(); };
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
    const shown = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
    for (const h of rc.intersectObjects(fac.root.children, true)) {
      if (h.object.isMesh && shown(h.object) && (h.object.userData.part || h.object.userData.dragRole)) {
        return {part: h.object.userData.part || '', dragRole: h.object.userData.dragRole || null};
      }
    }
    return null;
  };
  const setXray = (on) => { applyXray(fac.root, on, (o) => o.userData.part === 'be_san'); dirty(); };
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
    need--; fac.update(S, T);
    const lui = Math.max(1, 1.5 * size.h / Math.max(1, size.w)); // khung hẹp như điện thoại dựng đứng thì lùi máy quay để thấy trọn máy
    st.frame({tx: cam.t[0], ty: cam.t[1], tz: cam.t[2], az: cam.az * D2R, el: cam.el * D2R, d: cam.d * lui, sx: 0, sy: 0}, new THREE.Vector3(0, 0.14, 0));
    return true;
  };
  return {st, cam, setView, setXray, orbit, zoom, pan, resize, setLowSpec, pick, toScreen, partAnchor: fac.partAnchor, frame, dirty, get lowSpec() { return lowSpec; }};
}
