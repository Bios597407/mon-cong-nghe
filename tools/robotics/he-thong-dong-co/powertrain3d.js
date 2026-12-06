// Sân khấu Studio 3D Tổng thể Chặng 4: Trạm 1 Hệ thống Cơ khí động lực + Điều phối 6 trạm chuẩn Box3 = 0,000 mm & Highlight 3D.
import * as THREE from 'three';
import {createStage, MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {buildTwoStrokeVsDieselRig} from './cycle2_diesel3d.js';
import {buildValvetrainRig} from './valvetrain3d.js';
import {buildLubeAndCoolRigs} from './lube_cool3d.js';
import {buildFuelAndIgnRigs} from './fuel_ign3d.js';

const D2R = Math.PI / 180;

export function anchorOf(station) {
  if (station === 'two_diesel') return [-0.18, 0.30, 0];
  if (station === 'lube') return [-0.18, 0.25, 0];
  if (station === 'cool') return [-0.04, 0.27, 0];
  if (station === 'fuel') return [0.20, 0.25, 0];
  if (station === 'ign_start') return [-0.04, 0.22, 0];
  return [0, 0.22, 0];
}

function buildPowertrainStation() {
  const Y0 = 0.026, g = new THREE.Group();
  // 1. Nguồn động lực (Động cơ đốt trong bên trái)
  const eStand = new THREE.Mesh(rbox(0.18, 0.032, 0.15, 0.004), MAT.dark());
  eStand.position.set(-0.24, Y0 + 0.016, 0); g.add(eStand);
  const eng = new THREE.Mesh(rbox(0.16, 0.125, 0.13, 0.008), MAT.anod('#0891b2'));
  eng.position.set(-0.24, Y0 + 0.0945, 0); eng.castShadow = true; eng.userData.part = 'pwr_source'; g.add(eng);

  // 2. Hệ thống truyền lực (Hộp số + Trục truyền ở giữa)
  const tStand = new THREE.Mesh(rbox(0.16, 0.032, 0.13, 0.004), MAT.dark());
  tStand.position.set(0, Y0 + 0.016, 0); g.add(tStand);
  const gbox = new THREE.Mesh(rbox(0.14, 0.096, 0.11, 0.007), MAT.anod('#2563eb'));
  gbox.position.set(0, Y0 + 0.080, 0); gbox.castShadow = true; gbox.userData.part = 'pwr_trans'; g.add(gbox);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.38, 18), MAT.steel());
  shaft.rotation.z = Math.PI / 2; shaft.position.set(0, Y0 + 0.092, 0); shaft.userData.part = 'pwr_trans'; g.add(shaft);

  // 3. Máy công tác (Đổi hình thái: Bánh xe ô tô / Chân vịt tàu thủy / Đầu máy phát điện 50Hz)
  const wStand = new THREE.Mesh(rbox(0.18, 0.032, 0.16, 0.004), MAT.dark());
  wStand.position.set(0.24, Y0 + 0.016, 0); g.add(wStand);
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.048, 28), MAT.tire());
  wheel.rotation.x = Math.PI / 2; wheel.position.set(0.24, Y0 + 0.114, 0); wheel.castShadow = true; wheel.userData.part = 'pwr_work'; g.add(wheel);
  const propHub = new THREE.Group(); propHub.position.set(0.24, Y0 + 0.114, 0);
  for (let i = 0; i < 4; i++) {
    const bl = new THREE.Mesh(rbox(0.008, 0.072, 0.026, 0.003), MAT.gold());
    const a = (i * Math.PI) / 2; bl.position.set(0, Math.cos(a) * 0.042, Math.sin(a) * 0.042); bl.rotation.x = a; bl.userData.part = 'pwr_work'; propHub.add(bl);
  }
  const genStator = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.13, 24), MAT.anod('#6d28d9'));
  genStator.rotation.z = Math.PI / 2; genStator.position.set(0.24, Y0 + 0.096, 0); genStator.userData.part = 'pwr_work';
  g.add(propHub, genStator);

  function update(S, T) {
    const idx = S.machIdx || 0, w = T * ((S.rpm || 2400) / 360) * (S.speed || 1);
    shaft.rotation.x = w;
    wheel.visible = idx === 0; propHub.visible = idx === 1; genStator.visible = idx === 2;
    wheel.rotation.z = -w * 0.6; propHub.rotation.x = w * 0.8;
  }
  return {group: g, update};
}

export function buildEngineSystemsWorld() {
  const root = new THREE.Group();
  // Bệ chuẩn cao 0.026 m (tâm y = 0.013 -> mặt đáy y = 0.0000 m tuyệt đối!)
  const pad = new THREE.Mesh(rbox(0.92, 0.026, 0.46, 0.006), MAT.shell('#e9ecef'));
  pad.position.set(0, 0.013, 0); pad.castShadow = true; pad.receiveShadow = true; pad.userData.part = 'be_san';
  root.add(pad);

  const pwr = buildPowertrainStation(), cyc = buildTwoStrokeVsDieselRig(), vlv = buildValvetrainRig(), lc = buildLubeAndCoolRigs(), fi = buildFuelAndIgnRigs();
  root.add(pwr.group, cyc.group, vlv.group, lc.gLube, lc.gCool, fi.gFuel, fi.gIgn);

  root.traverse((x) => {
    if (x.isMesh && x.userData.part && x.userData.part !== 'be_san' && x.material && x.material.emissive && (x.material.emissiveIntensity || 0) < 0.5) {
      x.material = x.material.clone(); x.userData.baseEmissive = x.material.emissive.getHex(); x.userData.canHi = true;
    }
  });

  let prevInsp = null;
  function update(S, T = 0) {
    pwr.group.visible = S.station === 'power_sys';
    cyc.group.visible = S.station === 'two_diesel' && S.subCyc !== 'valves';
    vlv.group.visible = S.station === 'two_diesel' && S.subCyc === 'valves';
    lc.gLube.visible = S.station === 'lube';
    lc.gCool.visible = S.station === 'cool';
    fi.gFuel.visible = S.station === 'fuel';
    fi.gIgn.visible = S.station === 'ign_start';
    if (pwr.group.visible) pwr.update(S, T);
    if (cyc.group.visible) cyc.update(S);
    if (vlv.group.visible) vlv.update(S);
    if (lc.gLube.visible || lc.gCool.visible) lc.update(S, T);
    if (fi.gFuel.visible || fi.gIgn.visible) fi.update(S, T);

    if (S.inspKey || prevInsp) {
      const pulse = 0.38 + 0.22 * Math.sin(T * 6);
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
  return {root, update, partAnchor};
}

export function createSystemsScene(canvas) {
  const st = createStage({canvas, extent: 0.54, grid: 0.02, fade: 2.6, fov: 28});
  const world = buildEngineSystemsWorld(); st.scene.add(world.root);
  const VIEWS = {hero: {t: [0, 0.14, 0], az: 18, el: 21, d: 1.08}, close: {t: [0, 0.15, 0], az: 10, el: 18, d: 0.92}};
  const cam = {t: [...VIEWS.hero.t], az: VIEWS.hero.az, el: VIEWS.hero.el, d: VIEWS.hero.d};
  let goal = null, need = 3, size = {w: 0, h: 0}, lowSpec = false;
  const dirty = () => { need = Math.max(need, 3); };
  const setView = (k) => { const v = VIEWS[k] || VIEWS.hero; goal = {t: [...v.t], az: v.az, el: v.el, d: v.d}; dirty(); };
  const orbit = (dx, dy) => { goal = null; cam.az -= dx * 0.3; cam.el = Math.max(-5, Math.min(84, cam.el + dy * 0.28)); dirty(); };
  const zoom = (k) => { goal = null; cam.d = Math.max(0.35, Math.min(2.0, cam.d * k)); dirty(); };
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
    for (const h of rc.intersectObjects(world.root.children, true)) {
      if (h.object.isMesh && shown(h.object) && (h.object.userData.part || h.object.userData.dragRole)) {
        return {part: h.object.userData.part || '', dragRole: h.object.userData.dragRole || null};
      }
    }
    return null;
  };
  const toScreen = (p) => { const v = new THREE.Vector3(p[0], p[1], p[2]).project(st.camera), r = canvas.getBoundingClientRect(); return [r.left + (v.x * 0.5 + 0.5) * r.width, r.top + (-v.y * 0.5 + 0.5) * r.height]; };
  const frame = (S, T, anim) => {
    if (goal) {
      const k = 0.16; for (let i = 0; i < 3; i++) cam.t[i] += (goal.t[i] - cam.t[i]) * k;
      const da = ((goal.az - cam.az + 540) % 360) - 180; cam.az += da * k; cam.el += (goal.el - cam.el) * k; cam.d += (goal.d - cam.d) * k;
      if (Math.abs(da) < 0.05 && Math.abs(goal.el - cam.el) < 0.05 && Math.abs(goal.d - cam.d) < 0.0005) goal = null;
      need = 2;
    }
    if (!anim && need <= 0) return false;
    need--; world.update(S, T);
    st.frame({tx: cam.t[0], ty: cam.t[1], tz: cam.t[2], az: cam.az * D2R, el: cam.el * D2R, d: cam.d, sx: 0, sy: 0}, new THREE.Vector3(0, 0.14, 0));
    return true;
  };
  return {st, cam, setView, orbit, zoom, pan, resize, setLowSpec, pick, toScreen, partAnchor: world.partAnchor, frame, dirty};
}
