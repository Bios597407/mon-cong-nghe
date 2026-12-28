import * as THREE from 'three';
import {createStage} from '../kit/stage.js';
import {buildEngine, CROWN_TDC, CROWN_BDC, YC, DECK} from './engine.js';
import {UNITS} from './cum.js';

const D = Math.PI / 180;
const PRESETS = {
  whole: {tx: 0, ty: 0.172, tz: 0, az: 24, el: 12, d: 0.98},
  hanhtrinh: {tx: 0, ty: 0.182, tz: 0, az: 10, el: 5, d: 0.90},
  xich: {tx: 0, ty: 0.18, tz: 0, az: 194, el: 8, d: 0.92},
  pha: {tx: 0, ty: DECK + 0.022, tz: 0, az: 10, el: 6, d: 0.50},
  head: {tx: 0, ty: DECK + 0.03, tz: 0, az: 16, el: 10, d: 0.44},
  crank: {tx: 0, ty: YC + 0.02, tz: 0, az: 30, el: 6, d: 0.54},
  inside: {tx: 0, ty: DECK - 0.02, tz: 0, az: 5, el: 3, d: 0.32},
  asm: {tx: 0.17, ty: 0.06, tz: -0.02, az: 4, el: 38, d: 1.70},
};

export function createEngineStage(stageEl, canvas, onPick, onQuay = () => {}) {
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
    return m;
  };
  const vach = [mk(CROWN_TDC), mk(CROWN_BDC)];

  // Khay chi tiết: xếp ba hàng bên phải máy, mỗi cụm đặt đáy chạm sàn, không cụm nào lơ lửng hay chồng lên nhau
  const HANG = [['cam', 'xa', 'nap_nl', 'xilanh'], ['khuyu', 'nap', 'napday', 'khoidong'], ['pitong', 'truyen', 'xupap', 'como', 'bugi', 'dau']], Z = [-0.30, -0.04, 0.17], TRAY = {};
  eng.update({psi: 0, spark: true, real: false});
  HANG.forEach((h, r) => { let x = 0.15; for (const id of h) { const b = eng.box(id); TRAY[id] = [x + b.s.x / 2 - b.c.x, 0.002 - (b.c.y - b.s.y / 2), Z[r] - b.c.z]; x += b.s.x + (r === 2 ? 0.028 : 0.045); } });
  { const b = eng.box('cacte'); TRAY.cacte = [-0.30 - b.c.x, 0, -0.02 - b.c.z]; }
  const cam = {...PRESETS.whole, sx: 0, sy: -26};
  let target = {...PRESETS.whole};
  let lui = 1; // khung hẹp (điện thoại dựng đứng) thì máy quay lùi ra cho thấy trọn máy
  const renderCam = () => stage.frame({...cam, d: cam.d * lui, az: cam.az * D, el: cam.el * D}, shadowAt);
  const tam = new THREE.Vector3();
  // góc của con trỏ quanh tâm trục khuỷu trên màn hình: nắm trục khuỷu rồi xoay tay thì máy quay theo
  const gocTay = (e) => { const r = canvas.getBoundingClientRect(); tam.set(0, YC, 0).project(stage.camera); return Math.atan2(e.clientX - r.left - (tam.x * 0.5 + 0.5) * r.width, -(e.clientY - r.top - (-tam.y * 0.5 + 0.5) * r.height)) / D; };
  const trung = (e) => { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, stage.camera); return hitPart(); };
  // bỏ qua phần đã bị mặt cắt lấy đi, nếu không sẽ bấm trúng vỏ máy vô hình
  const hitPart = () => { const h = ray.intersectObjects(eng.root.children, true).find((x) => x.object?.userData?.part && x.object.visible && (x.object.material?.opacity ?? 1) > 0.3 && !(x.object.material?.clippingPlanes || []).some((p) => p.distanceToPoint(x.point) < 0)); return h ? h.object.userData.part : null; };
  const QUAY = new Set(['khuyu', 'truyen']);
  let lapDang = false, luotTro = 0;
  let drag = null;
  let downPt = null;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const v3 = new THREE.Vector3();

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    downPt = {x: e.clientX, y: e.clientY};
    drag = {x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey, goc: null};
    if (!drag.pan && !lapDang && QUAY.has(trung(e))) drag.goc = gocTay(e);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) { const t = performance.now(); if (t - luotTro > 90) { luotTro = t; canvas.classList.toggle('grip', !lapDang && QUAY.has(trung(e))); } return; }
    if (drag.goc !== null) { const g = gocTay(e), d = ((g - drag.goc + 540) % 360) - 180; drag.goc = g; onQuay(Math.cos(cam.az * D) >= 0 ? d : -d); return; }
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
      onPick?.(trung(e));
    }
    drag = null;
    downPt = null;
  });
  canvas.addEventListener('pointercancel', () => { drag = null; downPt = null; });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    target = null;
    cam.d = Math.max(0.24, Math.min(2.6, cam.d * (1 + e.deltaY * 0.001)));
  }, {passive: false});

  function resize() {
    const r = stageEl.getBoundingClientRect();
    stage.resize(Math.max(100, r.width), Math.max(100, r.height), Math.min(window.devicePixelRatio || 1, 2));
    lui = Math.max(1, (0.80 * r.height) / Math.max(1, r.width));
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
      // chặng 1: nhấc khỏi khay, đi vòng phía trên tới đầu lối vào; chặng 2: đi thẳng theo lối vào của chi tiết
      const m = k < 0.6 ? k / 0.6 : (k - 0.6) / 0.4, a = k < 0.6 ? p : from, b = k < 0.6 ? from : [0, 0, 0], cao = k < 0.6 ? Math.sin(m * Math.PI) * 0.12 : 0;
      g.position.set(a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m + cao, a[2] + (b[2] - a[2]) * m);
    },
    ghostPart(id, ghost) {
      if (eng.look.ghost.has(id) === !!ghost) return;
      if (ghost) eng.look.ghost.add(id); else eng.look.ghost.delete(id);
      eng.look(); // cụm nằm ngoài khay hiện nguyên vẹn, chỉ cụm đã lắp mới bị mặt cắt
    },
    toScreen(pos) {
      const r = stageEl.getBoundingClientRect();
      v3.set(pos[0], pos[1], pos[2]).project(stage.camera);
      return [r.left + (v3.x * 0.5 + 0.5) * r.width, r.top + (-v3.y * 0.5 + 0.5) * r.height, v3.z < 1];
    },
    frame(S, lapOn, dt) {
      lapDang = lapOn; for (const v of vach) v.visible = !lapOn && (!S.sys || S.sys === 'crank');
      if (target) {
        const s = 1 - Math.exp(-dt * 6);
        for (const k of ['tx', 'ty', 'tz', 'az', 'el', 'd']) cam[k] += (target[k] - cam[k]) * s;
        if (Math.abs(target.d - cam.d) < 0.002 && Math.abs(target.az - cam.az) < 0.1) target = null;
      } else if (S.play && !drag && !lapOn && S.mode === 'whole') { // chỉ xoay vòng khi xem nguyên khối; đang cắt dọc mà xoay thì mất mặt cắt
        cam.az += dt * 4.5;
      }
      cam.sy = lapOn ? -10 : -24;
      renderCam();
    },
  };
}
