// Trợ giúp vẽ lưới học sinh, phản hồi chấm bài, đường gióng theo con trỏ và giải thích khi rê chuột trên tờ A4 (1188×840).
import {K_SVG, LABEL, VK, f1} from './sheet_css.js';

export function createSheetHelpers({st, el, getLayers, cb}) {
  function guideAt(X, Y) {
    const {gHover} = getLayers();
    if (!gHover) return;
    gHover.innerHTML = '';
    const sp = st.spec, L = st.L;
    if (!sp || !L || !sp.guides || sp.grid) return;
    let best = null, bd = 2.6 * K_SVG;
    for (const v of VK) {
      if (sp.hide && sp.hide[v]) continue;
      for (const l of sp.views[v] || []) {
        if (l.t === 'c') continue;
        for (const p of [l.a, l.b]) {
          const [px, py] = L.map[v](...p), d = Math.hypot(px - X, py - Y);
          if (d < bd) { bd = d; best = {v, p}; }
        }
      }
    }
    if (!best) return;
    const {v, p} = best, {fx0, fy0, ty0, sx0, sk, W} = L;
    const ln = (x1, y1, x2, y2) => el('line', {x1, y1, x2, y2, class: 'gio'}, gHover);
    let x, y, z;
    if (v === 'front') [x, y] = p; else if (v === 'top') [x, z] = p; else [z, y] = p;
    if (x !== undefined) { const X0 = L.map.front(x, 0)[0]; ln(X0, fy0 - 12, X0, ty0 + W * sk + 12); }
    if (y !== undefined) { const Y0 = L.map.front(0, y)[1]; ln(fx0 - 12, Y0, sx0 + W * sk + 12, Y0); }
    if (z !== undefined) {
      const Yt = L.map.top(0, z)[1], Xs = L.map.side(z, 0)[0];
      ln(fx0 - 12, Yt, Xs, Yt); ln(Xs, Yt, Xs, fy0 - 12);
      el('circle', {cx: Xs, cy: Yt, r: 6, class: 'gio-d'}, gHover);
    }
    const [px, py] = L.map[v](...p);
    el('circle', {cx: px, cy: py, r: 7, class: 'gio-p'}, gHover);
    const parts = [x !== undefined ? `x = ${f1(x - L.bb.min[0])}` : null, y !== undefined ? `y = ${f1(y - L.bb.min[1])}` : null, z !== undefined ? `z = ${f1(z - L.bb.min[2])}` : null].filter(Boolean);
    el('text', {x: px + 10, y: py - 10, class: 'gio-t'}, gHover).textContent = parts.join(' · ') + ' mm';
    cb.onGuide?.(v, p);
    return true;
  }

  function nearestGrid(X, Y, viewOverride = null) {
    const sp = st.spec, L = st.L;
    if (sp.multiGrid && !viewOverride) {
      const n = sp.multiGrid.size || 4;
      let best = null, bd = Infinity, bv = 'front';
      for (const v of VK) for (let a = 0; a <= n; a++) for (let b = 0; b <= n; b++) {
        const [px, py] = L.gridPt(v, a, b), d = Math.hypot(px - X, py - Y);
        if (d < bd) { bd = d; best = [a, b]; bv = v; }
      }
      return {g: best, d: bd, v: bv};
    }
    const v = viewOverride || sp.grid;
    const [nu, nv] = sp.multiGrid ? [sp.multiGrid.size || 4, sp.multiGrid.size || 4] : (sp.gridSize || [5, 5]);
    let best = null, bd = Infinity;
    for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
      const [px, py] = L.gridPt(v, a, b), d = Math.hypot(px - X, py - Y);
      if (d < bd) { bd = d; best = [a, b]; }
    }
    return {g: best, d: bd, v};
  }

  function segAt(X, Y, view = null) {
    const sp = st.spec, L = st.L;
    const arr = sp.multiGrid ? (st.multi[view] || []) : st.draw;
    const gv = sp.multiGrid ? view : sp.grid;
    let best = -1, bd = 1.6 * K_SVG;
    arr.forEach((s, i) => {
      const [x1, y1] = L.gridPt(gv, s.u0, s.v0), [x2, y2] = L.gridPt(gv, s.u1, s.v1);
      const vx = x2 - x1, vy = y2 - y1, L2 = vx * vx + vy * vy;
      const t = Math.max(0, Math.min(1, L2 ? ((X - x1) * vx + (Y - y1) * vy) / L2 : 0));
      const d = Math.hypot(X - x1 - t * vx, Y - y1 - t * vy);
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  }

  function drawStudent() {
    const {gDraw} = getLayers();
    if (!gDraw) return;
    gDraw.innerHTML = '';
    const sp = st.spec, L = st.L;
    if (!sp || !L || (!sp.grid && !sp.multiGrid)) return;
    if (sp.multiGrid) {
      for (const v of VK) (st.multi[v] || []).forEach((s, i) => {
        const [x1, y1] = L.gridPt(v, s.u0, s.v0), [x2, y2] = L.gridPt(v, s.u1, s.v1);
        el('line', {x1, y1, x2, y2, class: `ln stu t-${s.t}`, 'data-k': i, 'data-mv': v}, gDraw);
      });
    } else {
      st.draw.forEach((s, i) => {
        const [x1, y1] = L.gridPt(sp.grid, s.u0, s.v0), [x2, y2] = L.gridPt(sp.grid, s.u1, s.v1);
        el('line', {x1, y1, x2, y2, class: `ln stu t-${s.t}`, 'data-k': i}, gDraw);
      });
    }
    if (st.drag && st.drag.to) {
      const dv = st.drag.v || sp.grid;
      const [x1, y1] = L.gridPt(dv, ...st.drag.from), [x2, y2] = L.gridPt(dv, ...st.drag.to);
      el('line', {x1, y1, x2, y2, class: `ln rub t-${st.tool === 'erase' ? 'v' : st.tool}`}, gDraw);
    }
  }

  function drawFeedback() {
    const {gOver} = getLayers();
    if (!gOver) return;
    gOver.innerHTML = '';
    const sp = st.spec, L = st.L, fb = st.fb;
    if (!fb || !L) return;
    const view = fb.view;
    const seg = (k, cls, vw = view) => {
      const [a, b, c, d] = k.split(',').map(Number);
      const [x1, y1] = L.gridPt(vw, a, b), [x2, y2] = L.gridPt(vw, c, d);
      el('line', {x1, y1, x2, y2, class: `fb ${cls}`}, gOver);
    };
    for (const k of fb.focus || []) seg(k, 'focus', fb.focusView || view);
    for (const k of fb.right || []) seg(k, 'ok');
    for (const k of fb.bad || []) seg(k, 'bad');
    for (const k of fb.missing || []) seg(k, 'miss');
    if (fb.compare) for (const v of VK) for (const l of fb.compare[v] || []) {
      const [x1, y1] = L.map[v](...l.a), [x2, y2] = L.map[v](...l.b);
      el('line', {x1, y1, x2, y2, class: `fb cmp t-${l.t} ${fb.viewOk?.[v] ? 'good' : 'off'}`}, gOver);
    }
    if (fb.badge) for (const v of VK) {
      if (fb.badge[v] === undefined) continue;
      const [x, y, w] = L.rect[v];
      el('text', {x: x + w + 8, y: y + 16, class: `badge ${fb.badge[v] ? 'ok' : 'bad'}`}, gOver).textContent = fb.badge[v] ? '✓' : '✗';
    }
  }

  function describeSheetHover(e, X, Y, h) {
    const sp = st.spec, L = st.L;
    if (!sp) return null;
    if (e.target.closest?.('[data-dim]')) return '📏 Chạm để bật/tắt kích thước này (với lỗ tròn: bấm tiếp để đổi Ø → số trơn → R → tắt)';
    if (e.target.closest?.('.cv-axo')) return '🧊 Hình chiếu trục đo giúp hình dung dáng 3D của vật ngay trên bản vẽ';
    if (e.target.closest?.('.cv-slices')) return '🧁 Khay 12 lát cắt ngang (Z-Slicer): viền đậm là thành ngoài, gạch mảnh là ruột in 3D';
    if (e.target.closest?.('.cv-cutmark') || e.target.classList?.contains('t-x')) return '🔪 Gạch nghiêng 45°: phần đặc của vật thể chạm vào dao cắt (TCVN)';
    if (e.target.closest?.('.cv-title')) return '📋 Khung tên bản vẽ: tên chi tiết, vật liệu, tỉ lệ và góc chiếu thứ nhất';
    if (h) {
      const vn = LABEL[h.v] || h.v;
      if (h.line.t === 'v') return `━ Nét liền đậm (${vn}): cạnh nhìn thấy trực tiếp · Chạm để soi cạnh 3D bên trái`;
      if (h.line.t === 'h') return `┅ Nét đứt (${vn}): cạnh khuất nằm phía sau bị che · Chạm để xem nằm ở đâu trên vật`;
      return `─·─ Đường tâm gạch chấm (${vn}): trục đối xứng của lỗ trụ`;
    }
    if ((sp.grid || sp.multiGrid) && L) return '✏️ Lưới chấm vẽ: nhấn giữ và kéo từ chấm này sang chấm khác để kẻ nét · chạm vào nét đã vẽ để xoá';
    if (L) for (const v of VK) {
      const [rx, ry, rw, rh] = L.rect[v];
      if (X >= rx - 16 && X <= rx + rw + 16 && Y >= ry - 16 && Y <= ry + rh + 16) {
        return {
          front: '📐 Hình chiếu đứng (nhìn từ trước A): cho biết Chiều Dài & Chiều Cao',
          top: '📐 Hình chiếu bằng (nhìn từ trên B, nằm dưới Đứng): cho biết Chiều Dài & Chiều Rộng',
          side: '📐 Hình chiếu cạnh (nhìn từ trái C, nằm bên phải Đứng): cho biết Chiều Rộng & Chiều Cao',
        }[v];
      }
    }
    return null;
  }

  return {guideAt, nearestGrid, segAt, drawStudent, drawFeedback, describeSheetHover};
}
