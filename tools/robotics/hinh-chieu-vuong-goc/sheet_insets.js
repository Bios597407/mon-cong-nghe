// Các lớp vẽ phụ trên tờ A4 (1188×840): Ghost xem trước Bước 1, Vết cắt A–A, Trục đo, Thẩm định kích thước, Z-Slicer, Kích thước bao & Khung tên.
import {COL} from './scene3d.js';
import {K_SVG, LABEL, VK, f1} from './sheet_css.js';

export function renderGhostPreview(el, svg, L, sp) {
  if (!sp?.ghostPreview) return;
  const rev = sp.reveal || {front: 1, top: 1, side: 1};
  const unlit = VK.filter((v) => (rev[v] ?? 1) < 0.05);
  if (!unlit.length) return;
  const g = el('g', {class: 'cv-ghost', 'pointer-events': 'none'}, svg);
  const {sx0, ty0, W, sk} = L;
  el('line', {x1: sx0 - 24, y1: ty0 - 24, x2: sx0 + W * sk + 40, y2: ty0 + W * sk + 40, stroke: COL.cen, 'stroke-width': 1, 'stroke-dasharray': '14 8', opacity: 0.35}, g);
  for (const v of unlit) {
    const [rx, ry, rw, rh] = L.rect[v];
    el('rect', {x: rx - 8, y: ry - 8, width: rw + 16, height: rh + 16, rx: 8, class: 'ghost-box', stroke: COL[v], opacity: 0.55}, g);
    for (const l of sp.views?.[v] || []) {
      if (l.t === 'c') continue;
      const [x1, y1] = L.map[v](...l.a), [x2, y2] = L.map[v](...l.b);
      el('line', {x1, y1, x2, y2, class: `ghost-ln ${l.t}`}, g);
    }
    const ty = v === 'top' ? ry + rh + 26 : ry - 14;
    el('text', {x: rx + (v === 'side' ? rw : 0), y: ty, 'text-anchor': v === 'side' ? 'end' : 'start', class: 'vlab', fill: COL[v], opacity: 0.52}, g).textContent = `${LABEL[v]} (chờ đèn)`;
  }
  if (unlit.length === 3) {
    el('text', {x: 104, y: 50, class: 'ghost-tag'}, g).textContent = '👁️ Phác thảo mờ bố cục A4 (góc chiếu thứ nhất, TCVN 7582-2) · Sang Bước 2 bật Đèn A, B, C để chiếu nét chính thức';
  }
}

export function renderCutMark(el, gLines, L, cm) {
  const [x1, y1] = L.map[cm.view](...cm.a), [x2, y2] = L.map[cm.view](...cm.b);
  // Kích thước mũi tên/chữ/nét tỉ lệ theo cạnh ngắn của hình chiếu để luôn hài hòa với bố cục (mẫu: chữ ≈ 11%, mũi tên ≈ 18–20% chiều cao hình).
  const V = Math.max(120, Math.min(L.L, L.H) * L.sk), U = (k, lo, hi) => Math.max(lo, Math.min(hi, V * k));
  const RED = '#dc2626', INK = '#111827', gm = el('g', {class: 'cv-cutmark'}, gLines);
  const dx = x2 - x1, dy = y2 - y1, dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
  const wCut = U(0.008, 1.5, 2.4), wEnd = U(0.013, 2.6, 4.0), endL = U(0.12, 20, 34);
  el('line', {x1, y1, x2, y2, stroke: RED, 'stroke-width': wCut, 'stroke-dasharray': `${U(0.14, 28, 46)} ${U(0.03, 6, 10)} ${U(0.03, 6, 10)} ${U(0.03, 6, 10)}`}, gm);
  el('line', {x1, y1, x2: x1 + ux * endL, y2: y1 + uy * endL, stroke: RED, 'stroke-width': wEnd}, gm);
  el('line', {x1: x2 - ux * endL, y1: y2 - uy * endL, x2, y2, stroke: RED, 'stroke-width': wEnd}, gm);
  const vx = cm.arrowDir[0], vy = -cm.arrowDir[1], LEN = U(0.20, 34, 56), HL = U(0.075, 11, 18), HW = HL * 0.44, wStem = U(0.015, 2.5, 4.2), fs = U(0.12, 23, 34);
  const isV = Math.abs(uy) > 0.5;
  el('line', {x1, y1, x2, y2, stroke: 'transparent', 'stroke-width': 20, 'data-cut-drag': 'line', style: `cursor:${isV ? 'ew-resize' : 'ns-resize'}`}, gm);
  [[x1 + ux * 5, y1 + uy * 5, -1], [x2 - ux * 5, y2 - uy * 5, 1]].forEach(([px, py, o], idx) => {
    const tx = px - vx * LEN, ty = py - vy * LEN, bx = px - vx * HL, by = py - vy * HL;
    el('line', {x1: tx, y1: ty, x2: bx, y2: by, stroke: INK, 'stroke-width': wStem, 'data-cut-drag': 'line', style: `cursor:${isV ? 'ew-resize' : 'ns-resize'}`}, gm);
    el('polygon', {points: `${px},${py} ${bx - vy * HW},${by + vx * HW} ${bx + vy * HW},${by - vx * HW}`, fill: INK, 'data-cut-drag': 'line', style: `cursor:${isV ? 'ew-resize' : 'ns-resize'}`}, gm);
    const [odx, ody] = cm.labelOff?.[idx] || [0, 0];
    const lx = (isV ? tx - vx * fs * 0.45 : tx + o * ux * fs * 0.45) + odx;
    const ly = (isV ? ty + fs * 0.35 : ty + o * uy * fs * 0.45 + fs * 0.35) + ody;
    const gl = el('g', {'data-cut-label': idx, style: 'cursor:grab'}, gm);
    el('circle', {cx: lx, cy: ly - fs * 0.32, r: fs * 0.65, fill: 'transparent'}, gl);
    el('text', {x: lx, y: ly, fill: INK, 'font-family': "'Be Vietnam Pro',system-ui,sans-serif", 'font-size': fs, 'font-weight': 800, 'text-anchor': 'middle', 'paint-order': 'stroke', stroke: '#fffdf8', 'stroke-width': 5, 'stroke-linejoin': 'round'}, gl).textContent = cm.code;
  });
}

export function renderAxoInset(el, svg, L, axo) {
  const g = el('g', {class: 'cv-axo'}, svg);
  const bx = Math.max(696, L ? L.fx0 + L.L * L.sk + 40 : 720);
  const by = Math.max(384, L ? L.fy0 + L.H * L.sk + 50 : 384);
  const bw = Math.max(240, 1160 - bx), bh = Math.max(184, 692 - by);
  el('rect', {x: bx, y: by, width: bw, height: bh, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1', 'stroke-width': 1.4, 'stroke-dasharray': '8 4.8'}, g);
  const {u0, u1, v0, v1} = axo.bounds;
  const uw = Math.max(10, u1 - u0), vh = Math.max(10, v1 - v0);
  const sc = Math.min((bw - 72) / uw, (bh - 80) / vh);
  const cx = bx + bw / 2 - ((u0 + u1) / 2) * sc;
  const cy = by + bh / 2 + 12 + ((v0 + v1) / 2) * sc;
  for (const l of axo.lines) {
    el('line', {x1: cx + l.a[0] * sc, y1: cy - l.a[1] * sc, x2: cx + l.b[0] * sc, y2: cy - l.b[1] * sc, class: `ln t-${l.t}`}, g);
  }
  const ox = bx + 44, oy = by + bh - 40, al = 30, m = axo.mode;
  for (const [vec, lab, col] of [[m.ex, "X'", COL.front], [m.ey, "Y'", COL.top], [m.ez, "Z'", COL.side]]) {
    const tx = ox + vec[0] * al, ty = oy - vec[1] * al;
    el('line', {x1: ox, y1: oy, x2: tx, y2: ty, stroke: col, 'stroke-width': 1.6}, g);
    el('text', {x: tx + (vec[0] >= 0 ? 6 : -7.2), y: ty + (vec[1] > 0.5 ? -4 : 8.8), 'font-size': 12, 'font-weight': 700, fill: col, 'text-anchor': 'middle'}, g).textContent = lab;
  }
  el('text', {x: bx + 12, y: by + 22, class: 'vlab', fill: '#334155'}, g).textContent = `Trục đo · ${m.short}`;
}

export function renderDimChallenge(el, svg, L, dc) {
  const g = el('g', {class: 'cv-dimch'}, svg);
  const sel = new Set(dc.selectedIds || []), bad = new Set(dc.badIds || []), good = new Set(dc.goodIds || []);
  const mui = (x, y, ux, uy, col, p) => el('polygon', {points: `${x},${y} ${x + ux * 13 - uy * 3.4},${y + uy * 13 + ux * 3.4} ${x + ux * 13 + uy * 3.4},${y + uy * 13 - ux * 3.4}`, fill: col}, p);
  for (const s of dc.slots) {
    const on = sel.has(s.id), isBad = on && bad.has(s.id), isGood = on && good.has(s.id);
    const col = isBad ? '#dc2626' : isGood ? '#16a34a' : on ? '#1d4ed8' : '#94a3b8';
    const item = el('g', {class: 'dim-slot', 'data-dim': s.id, opacity: on ? 1 : 0.42, style: 'cursor:pointer'}, g);
    if (s.kind === 'lin') {
      const [x1, y1] = L.map[s.view](...s.a), [x2, y2] = L.map[s.view](...s.b), off = s.off * K_SVG;
      if (s.dir === 'h') {
        const yd = y1 - off, vt = yd - Math.sign(off) * 6;
        el('line', {x1, y1, x2: x1, y2: vt, stroke: col, 'stroke-width': 0.88}, item);
        el('line', {x1: x2, y1: y2, x2, y2: vt, stroke: col, 'stroke-width': 0.88}, item);
        if (on) { mui(x1, yd, 1, 0, col, item); mui(x2, yd, -1, 0, col, item); }
        el('line', {x1, y1: yd, x2, y2: yd, stroke: col, 'stroke-width': on ? 1.52 : 1.04, 'stroke-dasharray': on ? '' : '6 4'}, item);
        el('line', {x1, y1: yd, x2, y2: yd, stroke: 'transparent', 'stroke-width': 18}, item);
        el('text', {x: (x1 + x2) / 2, y: yd - 8.5, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: col, 'font-family': 'JetBrains Mono,monospace'}, item).textContent = on ? s.val : `+ ${s.val}`;
      } else {
        const xd = x1 + off, my = (y1 + y2) / 2, vt = xd + Math.sign(off) * 6, dy = Math.sign(y2 - y1);
        el('line', {x1, y1, x2: vt, y2: y1, stroke: col, 'stroke-width': 0.88}, item);
        el('line', {x1: x2, y1: y2, x2: vt, y2, stroke: col, 'stroke-width': 0.88}, item);
        if (on) { mui(xd, y1, 0, dy, col, item); mui(xd, y2, 0, -dy, col, item); }
        el('line', {x1: xd, y1, x2: xd, y2, stroke: col, 'stroke-width': on ? 1.52 : 1.04, 'stroke-dasharray': on ? '' : '6 4'}, item);
        el('line', {x1: xd, y1, x2: xd, y2, stroke: 'transparent', 'stroke-width': 18}, item);
        el('text', {x: xd - 9, y: my, transform: `rotate(-90 ${xd - 9} ${my})`, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: col, 'font-family': 'JetBrains Mono,monospace'}, item).textContent = on ? s.val : `+ ${s.val}`;
      }
    } else if (s.kind === 'dia') {
      const [cx, cy] = L.map[s.view](...s.c), rr = s.r * L.sk, dx = rr * 0.707, dy = -rr * 0.707;
      const lx = cx + rr + 24, ly = cy - rr - 16;
      el('line', {x1: cx - dx, y1: cy - dy, x2: cx + dx, y2: cy + dy, stroke: col, 'stroke-width': on ? 1.44 : 1, 'stroke-dasharray': on ? '' : '4.8 4'}, item);
      el('line', {x1: cx + dx, y1: cy + dy, x2: lx, y2: ly, stroke: col, 'stroke-width': 1.2}, item);
      if (on) { mui(cx - dx, cy - dy, 0.707, -0.707, col, item); mui(cx + dx, cy + dy, -0.707, 0.707, col, item); }
      el('line', {x1: lx, y1: ly, x2: lx + 44, y2: ly, stroke: col, 'stroke-width': 1.2}, item);
      el('circle', {cx: lx + 20, cy: ly - 8, r: 20, fill: 'transparent'}, item);
      const txtVal = dc.variantOf?.[s.id] || s.variants[0];
      el('text', {x: lx + 22, y: ly - 7.5, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: col, 'font-family': 'JetBrains Mono,monospace'}, item).textContent = on ? txtVal : '+ Ø?';
    }
  }
}

export function renderSliceSheet(el, svg, ss) {
  const g = el('g', {class: 'cv-slices'}, svg);
  el('rect', {x: 88, y: 28, width: 1072, height: 672, fill: '#fffdf8'}, g);
  const all = ss.layers;
  const picks = Array.from({length: Math.min(12, all.length)}, (_, k) => all[Math.min(all.length - 1, Math.round((k * (all.length - 1)) / 11))]);
  const bb = ss.bbox, uw = bb.max[0] - bb.min[0], vh = bb.max[2] - bb.min[2], cw = 252, ch = 204;
  const sc = Math.min((cw - 40) / Math.max(10, uw), (ch - 56) / Math.max(10, vh));
  picks.forEach((ly, k) => {
    const col = k % 4, row = Math.floor(k / 4), x0 = 104 + col * 264, y0 = 44 + row * 216, active = ly.idx === ss.activeIdx;
    el('rect', {x: x0, y: y0, width: cw, height: ch, rx: 8, fill: active ? '#fff7ed' : '#f8fafc', stroke: active ? '#ea580c' : '#cbd5e1', 'stroke-width': active ? 2.6 : 1.2}, g);
    const cx = x0 + cw / 2 - ((bb.min[0] + bb.max[0]) / 2) * sc, cy = y0 + ch / 2 + 8 - ((bb.min[2] + bb.max[2]) / 2) * sc;
    for (const s of ly.infill2D) el('line', {x1: cx + s.a[0] * sc, y1: cy + s.a[1] * sc, x2: cx + s.b[0] * sc, y2: cy + s.b[1] * sc, stroke: '#d97706', 'stroke-width': 0.8, opacity: 0.75}, g);
    for (const s of ly.contour2D) el('line', {x1: cx + s.a[0] * sc, y1: cy + s.a[1] * sc, x2: cx + s.b[0] * sc, y2: cy + s.b[1] * sc, stroke: '#111827', 'stroke-width': 2.2}, g);
    el('text', {x: x0 + 10, y: y0 + 23, 'font-size': 15, 'font-weight': 700, fill: active ? '#c2410c' : '#475569', 'font-family': 'Be Vietnam Pro,sans-serif'}, g).textContent = `Lớp ${ly.idx + 1} · h = ${Math.round(ly.y - bb.min[1])} mm`;
  });
}

export function renderDims(el, svg, L, cach = 38) {
  const g = el('g', {class: 'cv-dim'}, svg);
  const line = (x1, y1, x2, y2, txt, vert) => {
    el('line', {x1, y1, x2, y2, 'marker-start': 'url(#cv-ar)', 'marker-end': 'url(#cv-ar)'}, g);
    const t = el('text', vert ? {x: x1 - 9.5, y: (y1 + y2) / 2, transform: `rotate(-90 ${x1 - 9.5} ${(y1 + y2) / 2})`, 'text-anchor': 'middle'} : {x: (x1 + x2) / 2, y: y1 - 8.5, 'text-anchor': 'middle'}, g);
    t.textContent = txt;
  };
  const ext = (x1, y1, x2, y2) => el('line', {x1, y1, x2, y2, class: 'ext'}, g);
  const {fx0, fy0, sx0, sk, L: Lx, H, W} = L, yb = fy0 + H * sk, y = yb + cach, x = fx0 - 32;
  // Dài và rộng ghi ở khoảng trống dưới hình chiếu đứng và hình chiếu cạnh: phía trên đã có tên hình chiếu và khung bản vẽ.
  ext(fx0, yb + 4, fx0, y + 6); ext(fx0 + Lx * sk, yb + 4, fx0 + Lx * sk, y + 6);
  line(fx0, y, fx0 + Lx * sk, y, f1(Lx));
  ext(fx0 - 4, fy0, x - 6, fy0); ext(fx0 - 4, fy0 + H * sk, x - 6, fy0 + H * sk);
  line(x, fy0 + H * sk, x, fy0, f1(H), true);
  ext(sx0, yb + 4, sx0, y + 6); ext(sx0 + W * sk, yb + 4, sx0 + W * sk, y + 6);
  line(sx0, y, sx0 + W * sk, y, f1(W));
}

export function renderTitleBlock(el, svg, L, sp) {
  const g = el('g', {class: 'cv-title'}, svg);
  const x0 = 688, y0 = 708, w = 480, h = 112;
  el('rect', {x: x0, y: y0, width: w, height: h, fill: '#fffdf8', stroke: '#1f2937', 'stroke-width': 2.4}, g);
  for (const yy of [y0 + 37.2, y0 + 74.4]) el('line', {x1: x0, y1: yy, x2: x0 + w, y2: yy, stroke: '#1f2937', 'stroke-width': 1.2}, g);
  el('line', {x1: x0 + 288, y1: y0, x2: x0 + 288, y2: y0 + h, stroke: '#1f2937', 'stroke-width': 1.2}, g);
  const tx = (x, y, s, cls = '') => { const t = el('text', {x, y, class: `tb ${cls}`}, g); t.textContent = s; return t; };
  const rawName = sp?.name || 'Vật thể';
  tx(x0 + 10, y0 + 25.6, rawName.length > 27 ? rawName.slice(0, 26) + '…' : rawName, 'big');
  tx(x0 + 10, y0 + 62.4, `Vật liệu: ${sp?.material || 'Thép'}`);
  tx(x0 + 10, y0 + 99.6, 'Bài: Hình chiếu vuông góc');
  tx(x0 + 298, y0 + 25.6, `Tỉ lệ ${L ? (L.s >= 1 ? `${L.s}:1` : `1:${1 / L.s}`) : '1:1'}`);
  tx(x0 + 298, y0 + 62.4, 'Góc chiếu thứ nhất');
  tx(x0 + 298, y0 + 99.6, 'Công nghệ 10');
}
