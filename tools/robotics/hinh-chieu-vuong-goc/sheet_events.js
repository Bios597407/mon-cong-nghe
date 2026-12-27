// Gắn toàn bộ sự kiện chuột, chạm, kéo-vẽ, phóng/kéo tờ A4 (viewBox 1188×840).
export function bindSheetEvents({svg, st, view, KMAX, W_SVG, toSheet, hitLine, H, getHoverLayer, zoomAt, resetZoom, applyView, cb}) {
  const unitsPerPx = () => (W_SVG / view.k) / Math.max(1, svg.getBoundingClientRect().width);
  svg.addEventListener('pointermove', (e) => {
    if (view.ptrs.has(e.pointerId)) view.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (view.pinch && view.ptrs.size >= 2) {
      const [a, b] = [...view.ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      const [X, Y] = toSheet({clientX: (a[0] + b[0]) / 2, clientY: (a[1] + b[1]) / 2});
      zoomAt(Math.max(1, Math.min(KMAX, view.pinch.k * d / view.pinch.d)) / view.k, X, Y);
      return;
    }
    if (view.pan) {
      const u = unitsPerPx();
      view.cx = view.pan.cx - (e.clientX - view.pan.x) * u; view.cy = view.pan.cy - (e.clientY - view.pan.y) * u;
      applyView(); return;
    }
    const [X, Y] = toSheet(e);
    if (st.cutDrag && st.L) {
      cb.onTip?.(null);
      const d = st.cutDrag;
      if (d.kind === 'label') cb.onCutLabelDrag?.(d.idx, d.base[0] + (X - d.startX), d.base[1] + (Y - d.startY));
      else { const [u, v] = st.L.inv[d.view](X, Y); cb.onCutPosDrag?.(d.isV ? u : v); }
      return;
    }
    if (st.drag) {
      cb.onTip?.(null);
      const {g} = H.nearestGrid(X, Y, st.drag.v), f = st.drag.from;
      const to = Math.abs(g[0] - f[0]) >= Math.abs(g[1] - f[1]) ? [g[0], f[1]] : [f[0], g[1]];
      st.drag.to = to; st.drag.moved = st.drag.moved || to[0] !== f[0] || to[1] !== f[1];
      H.drawStudent(); return;
    }
    const gHover = getHoverLayer(), dinh = st.spec?.dinhTruoc && H.guideAt(X, Y); /* bước gióng hàng: gần đỉnh thì ưu tiên hiện đường gióng */
    const h = dinh ? null : hitLine(e), key = h ? `${h.v}:${h.i}` : null;
    if (key !== st.hoverLine) { st.hoverLine = key; cb.onHover?.(h); }
    if (dinh) return cb.onTip?.(null);
    if (!h) H.guideAt(X, Y); else if (gHover) gHover.innerHTML = '';
    if (e.pointerType !== 'touch') cb.onTip?.(H.describeSheetHover(e, X, Y, h), e.clientX, e.clientY);
  });
  svg.addEventListener('pointerleave', () => {
    if (st.hoverLine) { st.hoverLine = null; cb.onHover?.(null); }
    const gHover = getHoverLayer(); if (gHover) gHover.innerHTML = '';
    cb.onGuide?.(null); cb.onTip?.(null);
  });
  svg.addEventListener('pointerdown', (e) => {
    cb.onTip?.(null);
    view.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (view.ptrs.size === 2) { st.drag = null; st.cutDrag = null; view.pan = null; const [a, b] = [...view.ptrs.values()]; view.pinch = {d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, k: view.k}; return; }
    const sp = st.spec;
    if (sp?.cutMark && st.L) {
      const cutLab = e.target.closest?.('[data-cut-label]'), cutLn = e.target.closest?.('[data-cut-drag]');
      if (cutLab) {
        const [X, Y] = toSheet(e), idx = +cutLab.dataset.cutLabel;
        st.cutDrag = {kind: 'label', idx, startX: X, startY: Y, base: [...(sp.cutMark.labelOff?.[idx] || [0, 0])]};
        e.__used = true; svg.setPointerCapture(e.pointerId); e.preventDefault(); return;
      }
      if (cutLn) {
        const cm = sp.cutMark;
        st.cutDrag = {kind: 'line', view: cm.view, isV: Math.abs(cm.b[1] - cm.a[1]) > Math.abs(cm.b[0] - cm.a[0])};
        e.__used = true; svg.setPointerCapture(e.pointerId); e.preventDefault(); return;
      }
    }
    if (sp && (sp.grid || sp.multiGrid) && st.L) {
      const [X, Y] = toSheet(e), {g, d, v} = H.nearestGrid(X, Y), arr = sp.multiGrid ? st.multi[v] : st.draw, si = H.segAt(X, Y, v);
      if (st.tool === 'erase' || (d > 12.8 && si >= 0)) { e.__used = true; if (si >= 0) { arr.splice(si, 1); H.drawStudent(); sp.multiGrid ? cb.onMultiDraw?.(st.multi) : cb.onDraw?.(st.draw); } return; }
      if (d <= 12.8 * Math.max(1, st.L.s)) { e.__used = true; st.drag = {from: g, to: g, moved: false, si, v}; svg.setPointerCapture(e.pointerId); e.preventDefault(); return; }
    } else if (sp) {
      const dimEl = e.target.closest?.('[data-dim]');
      if (dimEl) { e.__used = true; cb.onDimClick?.(dimEl.dataset.dim); e.preventDefault(); return; }
      const h = hitLine(e); if (h) { e.__used = true; cb.onTap?.(h); e.preventDefault(); return; }
    }
    if ((e.__used && e.button !== 1) || (view.k <= 1 && e.button !== 1 && !e.shiftKey)) return;
    view.pan = {x: e.clientX, y: e.clientY, cx: view.cx, cy: view.cy};
    try { svg.setPointerCapture(e.pointerId); } catch {}
  });
  const endPtr = (e) => {
    view.ptrs.delete(e.pointerId); if (view.ptrs.size < 2) view.pinch = null; view.pan = null;
    if (st.cutDrag) { st.cutDrag = null; return; }
    const d = st.drag; if (!d) return; st.drag = null;
    const sp = st.spec, arr = sp.multiGrid ? st.multi[d.v] : st.draw;
    if (d.moved) { arr.push({u0: d.from[0], v0: d.from[1], u1: d.to[0], v1: d.to[1], t: st.tool}); sp.multiGrid ? cb.onMultiDraw?.(st.multi) : cb.onDraw?.(st.draw); }
    else if (d.si >= 0) { arr.splice(d.si, 1); sp.multiGrid ? cb.onMultiDraw?.(st.multi) : cb.onDraw?.(st.draw); }
    H.drawStudent();
  };
  svg.addEventListener('pointerup', endPtr); svg.addEventListener('pointercancel', endPtr);
  svg.addEventListener('wheel', (e) => { e.preventDefault(); const [X, Y] = toSheet(e); zoomAt(Math.exp(-e.deltaY * 0.0016), X, Y); }, {passive: false});
  svg.addEventListener('dblclick', () => resetZoom());
}
