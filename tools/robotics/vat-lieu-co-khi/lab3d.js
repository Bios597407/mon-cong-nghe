// Sân khấu Studio 3D: Kệ 12 mẫu bậc thang 2 hàng chạm bàn 0,000 mm, Đấu đôi song song A vs B & Highlight Chi tiết 3D.
import * as THREE from 'three';
import {createStage, MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongY} from '../kit/shapes.js';
import {MATERIALS} from './materials_db.js';
import {createRigUnit} from './twin_rig3d.js';
import {attachMatCutaways} from './cutaway_mat3d.js';
import {applyXray} from '../kit/cad_cut.js';

const D2R = Math.PI / 180;
const cylY = (r, h, f = 0.0018, seg = 20) => alongY(roundCyl(r, -h / 2, h / 2, f, f, seg));

function slotPos(idx) {
  const row = Math.floor(idx / 6), col = idx % 6;
  return [-0.25 + col * 0.10, 0.028, row === 0 ? 0.148 : 0.196];
}

export function anchorOf(station, matId = 'thep_c45', twin = false) {
  const x = twin ? -0.15 : 0;
  if (station === 'tray') { const i = Math.max(0, MATERIALS.findIndex((m) => m.id === matId)); const [sx, , sz] = slotPos(i); return [sx, 0.068, sz]; }
  if (station === 'forge') return [x, 0.15, -0.02];
  if (station === 'cast') return [x, 0.13, -0.02];
  return [x, 0.165, -0.02];
}

export function buildLab() {
  const root = new THREE.Group();
  const bench = new THREE.Mesh(rbox(0.84, 0.028, 0.48, 0.006), MAT.shell('#e9ecef'));
  bench.position.set(0, 0.014, 0); bench.castShadow = true; bench.receiveShadow = true;
  bench.userData.part = 'ban_may';
  const twinLine = new THREE.Mesh(rbox(0.004, 0.002, 0.28, 0.0005), MAT.plastic('#f97316'));
  twinLine.position.set(0, 0.015, -0.04); twinLine.visible = false;
  bench.add(twinLine); root.add(bench);

  // Kệ trưng bày 12 mẫu 2 hàng × 6 cột (chạm bàn khít y = 0.0280 m)
  const trayGrp = new THREE.Group(), ringsA = {}, ringsB = {}; root.add(trayGrp);
  const ringMatB = new THREE.MeshStandardMaterial({color: '#2563eb', roughness: 0.38});
  MATERIALS.forEach((m, i) => {
    const [sx, sy, sz] = slotPos(i);
    const g = new THREE.Group(); g.position.set(sx, sy, sz);
    const mat = new THREE.MeshStandardMaterial({color: m.color, metalness: m.conductive && !m.polymerMatrix ? 0.75 : 0.08, roughness: m.isRubber ? 0.88 : 0.44});
    const pad = new THREE.Mesh(rbox(0.056, 0.005, 0.038, 0.002), MAT.dark()); pad.position.y = 0.0025;
    const rA = new THREE.Mesh(rbox(0.062, 0.004, 0.044, 0.002), MAT.accent()); rA.position.y = 0.003; rA.visible = false;
    const rB = new THREE.Mesh(rbox(0.062, 0.004, 0.044, 0.002), ringMatB); rB.position.y = 0.0034; rB.visible = false;
    const bar = new THREE.Mesh(cylY(0.0105, 0.042, 0.0018), mat); bar.position.y = 0.026;
    g.add(pad, rA, rB, bar);
    g.traverse((o) => { o.userData.part = 'mat_' + m.id; if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    ringsA[m.id] = rA; ringsB[m.id] = rB; trayGrp.add(g);
  });

  const rigA = createRigUnit('rig_a'), rigB = createRigUnit('rig_b');
  const cutA = attachMatCutaways(rigA.root), cutB = attachMatCutaways(rigB.root);
  rigA.root.position.z = -0.032; rigB.root.position.z = -0.032;
  root.add(rigA.root, rigB.root);

  // Cấp bản sao Material cho các chi tiết máy tĩnh để Highlight 3D khi mở Thẻ Kỹ thuật (.vl-insp)
  root.traverse((x) => {
    if (x.isMesh && x.userData.part && x.userData.part !== 'ban_may' && x.material && x.material.emissive && (x.material.emissiveIntensity || 0) < 0.35) {
      x.material = x.material.clone();
      x.userData.baseEmissive = x.material.emissive.getHex();
      x.userData.canHi = true;
    }
  });

  let prevInsp = null;
  function update(S, T = 0) {
    const twin = !!S.twin && !S.mystery;
    twinLine.visible = twin;
    trayGrp.visible = !(S.mystery && !S.mCase?.solved); // Ẩn khay mẫu mồi khi đang Giám định Mù để học sinh tập trung vào mẫu trên máy!
    rigA.root.position.x = twin ? -0.150 : 0;
    rigB.root.position.x = 0.150;
    rigB.root.visible = twin;
    rigA.update(S.matId, S, T); cutA.sync(S);
    if (twin) { rigB.update(S.compareId || 'thep_c45', S, T); cutB.sync(S); }
    for (const m of MATERIALS) {
      ringsA[m.id].visible = !S.mystery && m.id === S.matId;
      ringsB[m.id].visible = twin && m.id === (S.compareId || 'thep_c45');
    }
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

export function createLabScene(canvas) {
  const st = createStage({canvas, extent: 0.50, grid: 0.02, fade: 2.5, fov: 28});
  const lab = buildLab(); st.scene.add(lab.root);
  const VIEWS = {hero: {t: [0, 0.135, 0.02], az: 20, el: 21, d: 1.02}, close: {t: [0, 0.145, -0.02], az: 10, el: 15, d: 0.66}, twin: {t: [0, 0.145, 0], az: 6, el: 18, d: 0.98}};
  const cam = {t: [...VIEWS.hero.t], az: VIEWS.hero.az, el: VIEWS.hero.el, d: VIEWS.hero.d};
  let goal = null, need = 3, size = {w: 0, h: 0}, lowSpec = false;
  const dirty = () => { need = Math.max(need, 3); };
  const setView = (k) => { const v = VIEWS[k]; if (!v) return; goal = {t: [...v.t], az: v.az, el: v.el, d: v.d}; dirty(); };
  const orbit = (dx, dy) => { goal = null; cam.az -= dx * 0.3; cam.el = Math.max(-8, Math.min(84, cam.el + dy * 0.28)); dirty(); };
  const zoom = (k) => { goal = null; cam.d = Math.max(0.28, Math.min(1.95, cam.d * k)); dirty(); };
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
    for (const h of rc.intersectObjects(lab.root.children, true)) {
      if (h.object.isMesh && shown(h.object) && (h.object.userData.part || h.object.userData.dragRole)) {
        return {part: h.object.userData.part || '', dragRole: h.object.userData.dragRole || null};
      }
    }
    return null;
  };
  const setXray = (on) => { applyXray(lab.root, on, (o) => o.userData.part === 'ban_may'); dirty(); };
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
    need--; lab.update(S, T);
    const lui = Math.max(1, 1.5 * size.h / Math.max(1, size.w)); // khung hẹp như điện thoại dựng đứng thì lùi máy quay để thấy trọn máy
    st.frame({tx: cam.t[0], ty: cam.t[1], tz: cam.t[2], az: cam.az * D2R, el: cam.el * D2R, d: cam.d * lui, sx: 0, sy: 0}, new THREE.Vector3(0, 0.12, 0));
    return true;
  };
  return {st, cam, setView, setXray, orbit, zoom, pan, resize, setLowSpec, pick, toScreen, partAnchor: lab.partAnchor, frame, dirty, get lowSpec() { return lowSpec; }};
}
