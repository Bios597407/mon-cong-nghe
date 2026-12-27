// Nhãn gióng giải phẫu 3D cho hộp chiếu P1–P2–P3, vật thể CAD, dao cắt A–A và đầu phun FDM (chống đè lấn, pointer-events:none).
import {apply3} from './projector.js';
import {CUT_DEF} from './section.js';
import {samplePrintState} from './slicer3d.js';

export const PROJ_CALLOUT_CSS = `
.cv-call-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
.cv-call{position:absolute;z-index:3;text-align:left;padding:3px 8px;border-radius:8px;border:1px solid rgba(15,23,42,.16);background:rgba(255,255,255,.92);backdrop-filter:blur(6px);box-shadow:0 3px 10px -5px rgba(15,23,42,.28);max-width:210px;pointer-events:none}
.cv-call b{display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:192px}
.cv-call b i{width:6px;height:6px;border-radius:50%;flex:none;background:#475569}
.cv-call .s{display:block;font-size:11.5px;color:#475569;padding-left:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:192px}
html[data-chieu] .cv-call b,html[data-chieu] .cv-call .s{font-size:12.5px}
`;

export function mountProjCallouts(stageEl) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'cv-call-svg');
  const calls = Array.from({length: 6}, () => {
    const d = document.createElement('div'); d.className = 'cv-call'; d.style.display = 'none';
    d.innerHTML = '<b><i></i><span class="t"></span></b><span class="s"></span>';
    return d;
  });
  stageEl.append(svg, ...calls);
  return {stage: stageEl, svg, calls};
}

function layoutCol(arr, topY, botY) {
  if (!arr.length || botY <= topY + 24) return [];
  arr.sort((a, b) => a.py - b.py);
  const gap = 8, kept = [];
  let y = topY;
  for (const it of arr) {
    const start = Math.max(y, it.py - it.h * 0.5);
    if (start + it.h <= botY) { it.top = start; kept.push(it); y = start + it.h + gap; }
    else if (y + it.h <= botY) { it.top = y; kept.push(it); y += it.h + gap; }
  }
  return kept;
}

const CAD_PINS = {
  'gia-chu-l': [
    {pos: [-31, 18, 0], side: 'L', col: '#0f172a', title: 'Thành đứng · Lỗ Ø18', sub: 'Xuyên thành (khuất trên P₁)'},
    {pos: [16, -23, 0], side: 'R', col: '#0f172a', title: 'Đế ngang · Lỗ Ø20', sub: 'Xuyên đế (tròn trên P₂)'},
  ],
  'goi-do': [
    {pos: [0, 18, 0], side: 'R', col: '#0f172a', title: 'Gờ nổi · Lỗ Ø22', sub: 'Xuyên trước–sau (nét khuất P₂)'},
    {pos: [0, -28, 24], side: 'L', col: '#0f172a', title: 'Rãnh thoát đáy 44×10', sub: 'Tạo 2 nét khuất trên P₂'},
  ],
  'khoi-vat': [
    {pos: [30, 15, 0], side: 'R', col: '#0f172a', title: 'Mặt vát nghiêng', sub: 'Độ dốc thật trên P₁'},
    {pos: [-20, 24, 0], side: 'L', col: '#0f172a', title: 'Rãnh chữ U đỉnh', sub: 'Rộng 24 · sâu 20 mm'},
  ],
};

function buildItems(S, scene, stepId) {
  const r = (S.unfold || 0) * Math.PI / 180;
  const items = [
    {pos: [-74, 76, -105], side: 'L', col: '#2563eb', title: 'P₁ · Chiếu đứng', sub: 'Hướng A · Dài × Cao'},
    {pos: [-70, -105 - 105 * Math.sin(r), -105 + 105 * Math.cos(r)], side: 'L', col: '#16a34a', title: 'P₂ · Chiếu bằng', sub: S.unfold > 5 ? `Đã mở ${Math.round(S.unfold)}° quanh Ox` : 'Hướng B · Dài × Rộng'},
    {pos: [105 + 105 * Math.sin(r), 56, -105 + 105 * Math.cos(r)], side: 'R', col: '#ea580c', title: 'P₃ · Chiếu cạnh', sub: S.unfold > 5 ? `Đã mở ${Math.round(S.unfold)}° quanh Oz` : 'Hướng C · Rộng × Cao'},
  ];
  if (stepId === 'daocat') {
    const def = CUT_DEF[S.cut.plane];
    const p = S.cut.plane === 'front' ? [0, 28, S.cut.pos] : S.cut.plane === 'top' ? [0, S.cut.pos, 26] : [S.cut.pos, 28, 0];
    items.push({pos: p, side: 'R', col: '#c2410c', title: `Mặt phẳng cắt ${def.code}–${def.code}`, sub: 'Gạch nghiêng 45° phần đặc'});
  } else if (stepId === 'in3d' && S.slicer?.data) {
    const st3 = samplePrintState(S.slicer.data, S.slicer.progress);
    if (st3?.nozzle) items.push({pos: [st3.nozzle[0], st3.nozzle[1] + 16, st3.nozzle[2]], side: 'R', col: '#d97706', title: 'Đầu phun đồng 0,4 mm', sub: `Đắp lớp ${st3.layerIdx + 1}/${S.slicer.data.layerCount}`});
  } else if (stepId === 'phoi') {
    items.push({pos: [0, 22, 0], side: 'R', col: '#334155', title: 'Phôi thép C45', sub: `${S.mach.ops.length} nguyên công cắt gọt`});
  } else if (S.unfold < 45 && scene.mode === 'cad' && CAD_PINS[S.cadId] && !['xuong', 'thuthach', 'suyluan', 'taode'].includes(stepId)) {
    for (const it of CAD_PINS[S.cadId]) items.push({...it, pos: apply3(S.R, it.pos)});
  }
  return items;
}

export function syncProjCallouts(ov, S, scene, stepId) {
  const rect = ov.stage.getBoundingClientRect();
  const show = S.labels3dOn && rect.width >= 420 && rect.height >= 260 && !['xuong', 'thuthach', 'suyluan', 'taode'].includes(stepId);
  if (!show) { ov.calls.forEach((c) => { c.style.display = 'none'; }); ov.svg.innerHTML = ''; return; }
  const items = buildItems(S, scene, stepId);
  const pin = ov.stage.querySelector('#pin3d');
  const topSafe = (pin && pin.style.display !== 'none' && pin.offsetHeight ? pin.offsetTop + pin.offsetHeight : 44) + 8;
  const botSafe = rect.height - 48;
  const lefts = [], rights = [];
  items.slice(0, ov.calls.length).forEach((it, idx) => {
    const [sx, sy, vis] = scene.toScreen(it.pos), px = sx - rect.left, py = sy - rect.top;
    const c = ov.calls[idx];
    if (!vis || px < 14 || px > rect.width - 14 || py < topSafe - 24 || py > botSafe + 24) { c.style.display = 'none'; return; }
    c.style.display = 'block'; c.style.visibility = 'hidden'; c.style.borderColor = it.col;
    c.querySelector('i').style.background = it.col;
    const bt = c.querySelector('.t'), bs = c.querySelector('.s');
    if (bt.textContent !== it.title) bt.textContent = it.title;
    if (bs.textContent !== it.sub) bs.textContent = it.sub;
    (it.side === 'L' ? lefts : rights).push({it, idx, px, py, h: c.offsetHeight || 36, w: c.offsetWidth || 168});
  });
  const kL = layoutCol(lefts, topSafe, botSafe), kR = layoutCol(rights, topSafe, botSafe), used = new Set();
  let svgStr = '';
  for (const o of [...kL, ...kR]) {
    used.add(o.idx);
    const c = ov.calls[o.idx], isL = o.it.side === 'L', ly = o.top + o.h * 0.5, padL = 10, padR = 56;
    c.style.visibility = 'visible'; c.style.left = isL ? `${padL}px` : ''; c.style.right = isL ? '' : `${padR}px`; c.style.top = `${Math.round(o.top)}px`;
    const ex = isL ? o.w + padL : rect.width - padR - o.w;
    const midX = isL ? Math.max(ex + 10, (o.px + ex) * 0.5) : Math.min(ex - 10, (o.px + ex) * 0.5);
    svgStr += `<path d="M${o.px.toFixed(1)},${o.py.toFixed(1)} L${midX.toFixed(1)},${ly.toFixed(1)} L${ex.toFixed(1)},${ly.toFixed(1)}" stroke="${o.it.col}" stroke-width="1.3" fill="none" opacity="0.86"/><circle cx="${o.px.toFixed(1)}" cy="${o.py.toFixed(1)}" r="3.2" fill="${o.it.col}" stroke="#fff" stroke-width="1.2"/>`;
  }
  ov.calls.forEach((c, i) => { if (!used.has(i)) c.style.display = 'none'; });
  ov.svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
  ov.svg.innerHTML = svgStr;
}
