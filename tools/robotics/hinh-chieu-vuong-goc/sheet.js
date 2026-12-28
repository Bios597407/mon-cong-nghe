// Tờ A4 kĩ thuật (SVG viewBox 1188×840, 1 mm = 4 đơn vị): khung bản vẽ, khung tên, 3 hình chiếu, phóng/kéo, tương tác.
import {UNIT} from './voxel.js';
import {COL} from './scene3d.js';
import {W_SVG, H_SVG, K_SVG, NS, VK, LABEL, SHEET_CSS} from './sheet_css.js';
import {renderGhostPreview, renderCutMark, renderAxoInset, renderDimChallenge, renderSliceSheet, renderDims, renderTitleBlock} from './sheet_insets.js';
import {createSheetHelpers} from './sheet_draw.js';
import {bindSheetEvents} from './sheet_events.js';

export {SHEET_CSS};

export function createSheet(host, cb = {}) {
  host.innerHTML = '';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W_SVG} ${H_SVG}`);
  svg.setAttribute('class', 'cv-sheet');
  svg.setAttribute('role', 'img');
  host.appendChild(svg);

  const st = {spec: null, L: null, draw: [], multi: {front: [], top: [], side: []}, tool: 'v', drag: null, fb: null, hoverLine: null, tapLine: null};
  const view = {k: 1, cx: W_SVG / 2, cy: H_SVG / 2, pan: null, ptrs: new Map(), pinch: null}, KMAX = 10;
  function applyView() {
    const w = W_SVG / view.k, h = H_SVG / view.k;
    view.cx = Math.max(w / 2, Math.min(W_SVG - w / 2, view.cx));
    view.cy = Math.max(h / 2, Math.min(H_SVG - h / 2, view.cy));
    svg.setAttribute('viewBox', view.k === 1 ? `0 0 ${W_SVG} ${H_SVG}` : `${(view.cx - w / 2).toFixed(2)} ${(view.cy - h / 2).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`);
    cb.onZoom?.(view.k);
  }
  function zoomAt(f, X, Y) {
    const k0 = view.k, k1 = Math.max(1, Math.min(KMAX, k0 * f));
    if (k1 === k0) return;
    const w0 = W_SVG / k0, h0 = H_SVG / k0, x0 = view.cx - w0 / 2, y0 = view.cy - h0 / 2;
    const fx = (X - x0) / w0, fy = (Y - y0) / h0, w1 = W_SVG / k1, h1 = H_SVG / k1;
    view.k = k1; view.cx = X - fx * w1 + w1 / 2; view.cy = Y - fy * h1 + h1 / 2;
    applyView();
  }
  const resetZoom = () => { view.k = 1; view.cx = W_SVG / 2; view.cy = H_SVG / 2; applyView(); };

  function layout(bb, ha = 0) { // ha: hạ cả bản vẽ xuống (mm) để chừa chỗ ghi kích thước phía trên
    const L = bb.max[0] - bb.min[0], H = bb.max[1] - bb.min[1], W = bb.max[2] - bb.min[2], g = 18;
    let s = 0.5;
    for (const k of [2, 1, 0.5]) if ((L + W) * k + g <= 248 && (H + W) * k + g <= 158) { s = k; break; }
    const cw = (L + W) * s + g, ch = (H + W) * s + g;
    const fx0 = (28 + (258 - cw) / 2) * K_SVG, fy0 = (14 + ha + (158 - ch) / 2) * K_SVG;
    const sk = s * K_SVG, gk = g * K_SVG, ty0 = fy0 + H * sk + gk, sx0 = fx0 + L * sk + gk;
    const [xmin, ymin, zmin] = bb.min, ymax = bb.max[1];
    const map = {
      front: (u, v) => [fx0 + (u - xmin) * sk, fy0 + (ymax - v) * sk],
      top: (u, v) => [fx0 + (u - xmin) * sk, ty0 + (v - zmin) * sk],
      side: (u, v) => [sx0 + (u - zmin) * sk, fy0 + (ymax - v) * sk],
    };
    const inv = {
      front: (X, Y) => [xmin + (X - fx0) / sk, ymax - (Y - fy0) / sk],
      top: (X, Y) => [xmin + (X - fx0) / sk, zmin + (Y - ty0) / sk],
      side: (X, Y) => [zmin + (X - sx0) / sk, ymax - (Y - fy0) / sk],
    };
    const rect = {front: [fx0, fy0, L * sk, H * sk], top: [fx0, ty0, L * sk, W * sk], side: [sx0, fy0, W * sk, H * sk]};
    const gmin = {front: [xmin, ymin], top: [xmin, zmin], side: [zmin, ymin]};
    const gridPt = (v, gu, gv) => map[v](gmin[v][0] + gu * UNIT, gmin[v][1] + gv * UNIT);
    return {L, H, W, s, sk, g: gk, fx0, fy0, ty0, sx0, map, inv, rect, gridPt, bb};
  }

  const el = (tag, attrs = {}, parent = svg) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    parent.appendChild(n);
    return n;
  };
  let gLines, gGuide, gOver, gDraw, gHover, clips = {};
  const H = createSheetHelpers({st, el, getLayers: () => ({gOver, gDraw, gHover}), cb});

  function setReveal(r) {
    if (!st.L) return;
    for (const v of VK) if (clips[v]) clips[v].setAttribute('width', (r[v] ?? 1) * +clips[v].dataset.w);
  }

  function render() {
    const sp = st.spec;
    svg.innerHTML = '';
    const defs = el('defs');
    const mk = el('marker', {id: 'cv-ar', viewBox: '0 0 10 10', refX: 10, refY: 5, markerWidth: 20, markerHeight: 20, orient: 'auto-start-reverse'}, defs);
    el('path', {d: 'M0 1.5 L10 5 L0 8.5 Z', fill: '#334155'}, mk);
    el('rect', {x: 0, y: 0, width: W_SVG, height: H_SVG, fill: '#fffdf8'});
    if (sp?.bgImage) el('image', {href: sp.bgImage, x: 88, y: 28, width: 1072, height: 672, preserveAspectRatio: 'xMidYMid meet', opacity: sp.bgOpacity ?? 0.36});
    el('rect', {x: 80, y: 20, width: 1088, height: 800, fill: 'none', stroke: '#1f2937', 'stroke-width': 2.4});
    if (!sp || !sp.bb) { st.L = null; gLines = gGuide = gOver = gDraw = gHover = null; renderTitleBlock(el, svg, null, sp); return; }
    const L = (st.L = layout(sp.bb, sp.dimChallenge ? 13 : 0));

    for (const v of VK) {
      const cp = el('clipPath', {id: `cv-clip-${v}`}, defs), [x, y, w, h] = L.rect[v];
      const du = v === 'side' ? Math.max(0, 128 - w) : 0; // hình chiếu cạnh hẹp hơn chữ tên hình chiếu
      clips[v] = el('rect', {x: x - 24 - du, y: y - 84, width: 0, height: h + 124}, cp);
      clips[v].dataset.w = w + 48 + du;
    }
    renderGhostPreview(el, svg, L, sp);
    gGuide = el('g', {class: 'cv-guide'});
    if (sp.guides) {
      const {sx0, ty0, W, sk} = L;
      el('line', {x1: sx0 - 24, y1: ty0 - 24, x2: sx0 + W * sk + 40, y2: ty0 + W * sk + 40, stroke: COL.cen, 'stroke-width': 1.2, 'stroke-dasharray': '16 6'}, gGuide);
    }
    if (sp.grid) {
      const gv = sp.grid, g = el('g', {class: 'cv-grid'}), [nu, nv] = sp.gridSize || [5, 5];
      const [x, y] = L.gridPt(gv, 0, 0), [x2, y2] = L.gridPt(gv, nu, nv);
      el('rect', {x: Math.min(x, x2) - 12, y: Math.min(y, y2) - 12, width: Math.abs(x2 - x) + 24, height: Math.abs(y2 - y) + 24, rx: 8, fill: '#eff6ff', stroke: '#93c5fd', 'stroke-width': 1.6, 'stroke-dasharray': '8 6'}, g);
      for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) { const [px, py] = L.gridPt(gv, a, b); el('circle', {cx: px, cy: py, r: 3.4, fill: '#3b82f6'}, g); }
    }
    if (sp.multiGrid) {
      const n = sp.multiGrid.size || 4, g = el('g', {class: 'cv-grid'});
      for (const gv of VK) {
        const [x, y] = L.gridPt(gv, 0, 0), [x2, y2] = L.gridPt(gv, n, n);
        el('rect', {x: Math.min(x, x2) - 10, y: Math.min(y, y2) - 10, width: Math.abs(x2 - x) + 20, height: Math.abs(y2 - y) + 20, rx: 8, fill: 'rgba(239,246,255,.72)', stroke: COL[gv], 'stroke-opacity': 0.45, 'stroke-width': 1.4, 'stroke-dasharray': '8 6'}, g);
        for (let a = 0; a <= n; a++) for (let b = 0; b <= n; b++) { const [px, py] = L.gridPt(gv, a, b); el('circle', {cx: px, cy: py, r: 3.2, fill: COL[gv], opacity: 0.75}, g); }
      }
    }

    const catDoc = sp.cutMark?.code === 'C'; // vết cắt thẳng đứng thò ra trên và dưới hình chiếu đứng
    gLines = el('g', {class: 'cv-lines'});
    for (const v of VK) {
      if (sp.hide && sp.hide[v]) continue;
      const g = el('g', {'clip-path': `url(#cv-clip-${v})`, 'data-v': v}, gLines);
      for (const h of sp.hatch?.[v] || []) { const [x1, y1] = L.map[v](...h.a), [x2, y2] = L.map[v](...h.b); el('line', {x1, y1, x2, y2, class: 'ln t-x'}, g); }
      const hits = [];
      (sp.views[v] || []).forEach((l, i) => {
        if (l.t === 'h' && sp.hidden === false) return;
        const [x1, y1] = L.map[v](...l.a), [x2, y2] = L.map[v](...l.b);
        el('line', {x1, y1, x2, y2, class: `ln t-${l.t}`, 'data-i': i}, g);
        if (l.t !== 'c' && sp.interactive) hits.push([Math.hypot(x2 - x1, y2 - y1), {x1, y1, x2, y2, class: 'hit', 'data-i': i, 'data-v': v}]);
      });
      hits.sort((a, b) => a[0] - b[0]).forEach((h) => el('line', h[1], g)); // nét chồng nhau: bấm trúng cạnh dài, không trúng mẩu miệng lỗ nằm trên cạnh
      if (sp.labels !== false) {
        const [x, y, w, h] = L.rect[v], ty = v === 'top' ? y + h + 26 : v === 'front' && sp.dimChallenge ? y - 66 : v === 'front' && catDoc ? y - 40 : y - 14;
        el('text', {x: x + (v === 'side' ? w : 0), y: ty, 'text-anchor': v === 'side' ? 'end' : 'start', class: 'vlab', fill: COL[v]}, g).textContent = sp.viewLabels?.[v] || LABEL[v];
      }
    }
    if (sp.cutMark) renderCutMark(el, gLines, L, sp.cutMark);
    if (sp.dims && !sp.dimChallenge) renderDims(el, svg, L, catDoc ? 58 : 38);
    if (sp.dimChallenge) renderDimChallenge(el, svg, L, sp.dimChallenge);
    if (sp.axoInset) renderAxoInset(el, svg, L, sp.axoInset);
    if (sp.sliceSheet) renderSliceSheet(el, svg, sp.sliceSheet);
    gOver = el('g', {class: 'cv-over'}); gDraw = el('g', {class: 'cv-draw'}); gHover = el('g', {class: 'cv-hover'});
    renderTitleBlock(el, svg, L, sp);
    setReveal(sp.reveal || {front: 1, top: 1, side: 1});
    H.drawStudent(); H.drawFeedback();
  }

  const toSheet = (e) => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = svg.getScreenCTM(); return m ? [pt.matrixTransform(m.inverse()).x, pt.matrixTransform(m.inverse()).y] : [0, 0]; };
  const hitLine = (e) => { const n = e.target.closest?.('line.hit'); return n ? {v: n.dataset.v, i: +n.dataset.i, line: st.spec.views[n.dataset.v][+n.dataset.i]} : null; };
  bindSheetEvents({svg, st, view, KMAX, W_SVG, toSheet, hitLine, H, getHoverLayer: () => gHover, zoomAt, resetZoom, applyView, cb});

  return {
    svg, set(spec) { st.spec = spec; st.fb = spec.feedback || null; render(); },
    patch(p) { Object.assign(st.spec, p); if ('feedback' in p) st.fb = p.feedback; render(); },
    setReveal, setFeedback(fb) { st.fb = fb; H.drawFeedback(); },
    highlight(fn) { gLines?.querySelectorAll('line.ln').forEach((n) => n.classList.toggle('hi', !!fn && fn(n.parentNode.dataset.v, st.spec.views[n.parentNode.dataset.v][+n.dataset.i], +n.dataset.i))); },
    flash(view, i, cls = 'ask') { gLines?.querySelectorAll('line.ln').forEach((n) => n.classList.toggle(cls, n.parentNode.dataset.v === view && +n.dataset.i === i)); },
    clearClass(cls) { gLines?.querySelectorAll('.' + cls).forEach((n) => n.classList.remove(cls)); },
    setTool(t) { st.tool = t; }, get tool() { return st.tool; },
    get drawing() { return st.draw; }, setDrawing(d) { st.draw = d.slice(); H.drawStudent(); }, clearDrawing() { st.draw = []; H.drawStudent(); },
    get multiDrawing() { return st.multi; }, setMultiDrawing(m) { st.multi = {front: (m.front || []).slice(), top: (m.top || []).slice(), side: (m.side || []).slice()}; H.drawStudent(); },
    clearMultiDrawing() { st.multi = {front: [], top: [], side: []}; H.drawStudent(); },
    get layout() { return st.L; }, zoomBy(f) { zoomAt(f, view.cx, view.cy); }, resetZoom, get zoom() { return view.k; },
  };
}
