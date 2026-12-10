import * as THREE from 'three';
import {createStage} from '../kit/stage.js';
import {buildEngine, CROWN_TDC, CROWN_BDC, YC, DECK} from './engine.js';
import {UNITS} from './cum.js';

const D = Math.PI / 180;
const PRESETS = {
  whole: {tx: 0, ty: 0.165, tz: 0, az: 24, el: 12, d: 1.02},
  head: {tx: 0, ty: DECK + 0.03, tz: 0, az: 16, el: 10, d: 0.44},
  crank: {tx: 0, ty: YC + 0.02, tz: 0, az: 30, el: 6, d: 0.54},
  inside: {tx: 0, ty: DECK - 0.02, tz: 0, az: 5, el: 3, d: 0.32},
  asm: {tx: 0.24, ty: 0.05, tz: -0.04, az: 18, el: 30, d: 1.68},
};

export function createEngineStage(stageEl, canvas, onPick) {
  const stage = createStage({canvas, extent: 0.72, grid: 0.04, fade: 1.8, fov: 31});
  const eng = buildEngine();
  stage.scene.add(eng.root);
  const shadowAt = new THREE.Vector3(0, YC + 0.08, 0);

  const mk = (y) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.014, 0.0022),
      new THREE.MeshBasicMaterial({color: '#e3562a', side: THREE.DoubleSide}),
    );
    m.position.set(-0.056, y, 0.001);
    eng.root.add(m);
  };
  mk(CROWN_TDC);
  mk(CROWN_BDC);

  const TRAY = Object.fromEntries(UNITS.map((u, i) => [u.id, [0.22 + (i % 5) * 0.105, 0.015, -0.18 + Math.floor(i / 5) * 0.14]]));
  const cam = {...PRESETS.whole, sx: 0, sy: -26};
  let target = {...PRESETS.whole};
  const renderCam = () => stage.frame({...cam, az: cam.az * D, el: cam.el * D}, shadowAt);
  let drag = null;
  let downPt = null;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const v3 = new THREE.Vector3();

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    downPt = {x: e.clientX, y: e.clientY};
    drag = {x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey};
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    target = null;
    if (drag.pan) {
      cam.ty = Math.max(-0.1, Math.min(0.45, cam.ty + dy * 0.00055 * cam.d));
      cam.tx = Math.max(-0.35, Math.min(0.65, cam.tx - dx * 0.00055 * cam.d));
    } else {
      cam.az -= dx * 0.35;
      cam.el = Math.max(-25, Math.min(75, cam.el + dy * 0.28));
    }
  });
  canvas.addEventListener('pointerup', (e) => {
    if (downPt && Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y) < 5) {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, stage.camera);
      const hits = ray.intersectObjects(eng.root.children, true);
      const hit = hits.find((h) => h.object?.userData?.part);
      onPick?.(hit ? hit.object.userData.part : null);
    }
    drag = null;
    downPt = null;
  });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    target = null;
    cam.d = Math.max(0.24, Math.min(2.6, cam.d * (1 + e.deltaY * 0.001)));
  }, {passive: false});

  function resize() {
    const r = stageEl.getBoundingClientRect();
    stage.resize(Math.max(100, r.width), Math.max(100, r.height), Math.min(window.devicePixelRatio || 1, 2));
    renderCam();
  }
  resize();
  window.addEventListener('resize', resize);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resize).observe(stageEl);

  return {
    eng,
    stage,
    cam,
    resize,
    setQuality(low) { stage.setQuality({samples: low ? 0 : 8, ao: !low, shadow: low ? 1024 : 2048}); },
    focus(key) { target = {...(PRESETS[key] || PRESETS.whole)}; },
    posePart(id, k, from = [0, 0.1, 0]) {
      const g = eng.UNIT[id];
      if (!g) return;
      if (k >= 0.999) { g.position.set(0, 0, 0); return; }
      const p = TRAY[id] || [0.3, 0.02, 0];
      if (k <= 0.001) { g.position.set(p[0], p[1], p[2]); return; }
      const arc = Math.sin(k * Math.PI) * 0.09;
      g.position.set(p[0] * (1 - k) + from[0] * arc, p[1] * (1 - k) + from[1] * arc, p[2] * (1 - k) + from[2] * arc);
    },
    ghostPart(id, ghost) {
      if (ghost) eng.look.ghost.add(id);
      else eng.look.ghost.delete(id);
    },
    toScreen(pos) {
      const r = stageEl.getBoundingClientRect();
      v3.set(pos[0], pos[1], pos[2]).project(stage.camera);
      return [r.left + (v3.x * 0.5 + 0.5) * r.width, r.top + (-v3.y * 0.5 + 0.5) * r.height, v3.z < 1];
    },
    frame(S, lapOn, dt) {
      if (target) {
        const s = 1 - Math.exp(-dt * 6);
        for (const k of ['tx', 'ty', 'tz', 'az', 'el', 'd']) cam[k] += (target[k] - cam[k]) * s;
        if (Math.abs(target.d - cam.d) < 0.002 && Math.abs(target.az - cam.az) < 0.1) target = null;
      } else if (S.play && !drag && !lapOn) {
        cam.az += dt * 4.5;
      }
      cam.sy = lapOn ? -10 : -24;
      renderCam();
    },
  };
}
