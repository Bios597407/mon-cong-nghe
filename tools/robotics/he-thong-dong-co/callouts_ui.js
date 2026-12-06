// Hiển thị Nhãn gióng 3D SVG/HTML chống đè lấn tuyệt đối (đo chiều cao thật, không chạm Banner & StBar).
import {getStationCallouts} from './callouts3d.js';

export function mountCalloutsOverlay(stageEl, onAct) {
  const banner = document.createElement('div'); banner.className = 'vl-banner'; banner.id = 'liveBanner';
  banner.innerHTML = '<b id="bnT"></b><span id="bnD"></span>';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'vl-call-svg'); svg.id = 'callSvg';
  const calls = Array.from({length: 8}, () => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'vl-call'; b.style.display = 'none';
    b.innerHTML = '<b><i></i><span class="t"></span></b><span class="s"></span>';
    b.onclick = () => { if (b.dataset.part) onAct('inspect', b.dataset.part); };
    return b;
  });
  const bar = document.createElement('div'); bar.className = 'vl-stbar'; bar.id = 'stBar';
  bar.onclick = (e) => { const b = e.target.closest('button'); if (b) onAct(b.dataset.op, b.dataset.val); };
  stageEl.append(banner, svg, ...calls, bar);
  return {stage: stageEl, banner, svg, calls, bar};
}

function layoutColumn(arr, topY, botY) {
  if (!arr.length) return [];
  arr.sort((a, b) => a.py - b.py);
  const gap = 8;
  // Tính từ trên xuống theo chiều cao THẬT h + gap
  let y = topY;
  const kept = [];
  for (const it of arr) {
    const start = Math.max(y, it.py - it.h * 0.5);
    if (start + it.h <= botY) {
      it.top = start;
      kept.push(it);
      y = start + it.h + gap;
    } else if (y + it.h <= botY) {
      it.top = y;
      kept.push(it);
      y += it.h + gap;
    }
  }
  return kept;
}

export function syncCalloutsOverlay(ov, S, toScreen, rect) {
  const data = getStationCallouts(S), bn = ov.banner;
  bn.className = `vl-banner ${data.bannerTone}`;
  const tEl = bn.firstElementChild, dEl = bn.lastElementChild;
  if (tEl.textContent !== data.bannerTitle) tEl.textContent = data.bannerTitle;
  if (dEl.textContent !== data.bannerDetail) dEl.textContent = data.bannerDetail;

  const narrow = rect.width < 540, canLabels = rect.width >= 380 && rect.height >= 240;
  const barHtml = `<button class="vl-chip ${S.auto ? 'on' : ''}" data-op="play">${S.auto ? '⏸ Dừng' : '▶ Chạy'}</button>`
    + [0.25, 0.5, 1.0].map((v) => `<button class="vl-chip ${Math.abs((S.speed || 0.5) - v) < 0.08 ? 'on' : ''}" data-op="spd" data-val="${v}">×${v}</button>`).join('')
    + `<button class="vl-chip ${S.xrayOn ? 'on' : ''}" data-op="xray">🔪 ${narrow ? 'Xuyên' : 'Nhìn xuyên'}</button>`
    + (canLabels ? `<button class="vl-chip ${S.labelsOn !== false ? 'on' : ''}" data-op="labels">🏷️ ${narrow ? 'Nhãn' : 'Nhãn 3D'}</button>` : '');
  if (ov.bar.dataset.k !== barHtml) { ov.bar.dataset.k = barHtml; ov.bar.innerHTML = barHtml; }

  const show = S.labelsOn !== false && canLabels;
  const compact = rect.width < 600;
  ov.stage?.classList?.toggle('compact-call', compact);
  if (!show) { ov.calls.forEach((c) => { c.style.display = 'none'; }); ov.svg.innerHTML = ''; return; }

  const topSafe = (bn.offsetHeight || 46) + 20;
  const botSafe = rect.height - (ov.bar.offsetHeight || 28) - 22;
  const lefts = [], rights = [], items = data.items.slice(0, ov.calls.length);

  items.forEach((it, idx) => {
    const [sx, sy, vis] = toScreen(it.pos), px = sx - rect.left, py = sy - rect.top;
    if (!vis || px < 14 || px > rect.width - 14 || py < topSafe - 20 || py > botSafe + 20) {
      ov.calls[idx].style.display = 'none'; return;
    }
    if (it.side === 'R' && S.inspKey) { ov.calls[idx].style.display = 'none'; return; }
    const c = ov.calls[idx];
    c.style.display = 'block'; c.style.visibility = 'hidden'; c.dataset.part = it.part || '';
    c.className = `vl-call ${it.tone || ''} ${S.inspKey === it.part ? 'hi' : ''}`;
    const bt = c.querySelector('.t'), bs = c.querySelector('.s');
    if (bt.textContent !== it.title) bt.textContent = it.title;
    if (bs.textContent !== it.sub) bs.textContent = it.sub;
    const h = c.offsetHeight || 36, w = c.offsetWidth || 164;
    (it.side === 'L' ? lefts : rights).push({it, idx, px, py, h, w});
  });

  const kL = layoutColumn(lefts, topSafe, botSafe);
  const kR = layoutColumn(rights, topSafe, botSafe);
  const used = new Set(); let svgStr = '';
  for (const grp of [kL, kR]) {
    for (const o of grp) {
      used.add(o.idx); const c = ov.calls[o.idx];
      c.style.visibility = 'visible';
      const isL = o.it.side === 'L', ly = o.top + o.h * 0.5, padL = compact ? 8 : 10, padR = compact ? 48 : 54;
      c.style.left = isL ? `${padL}px` : ''; c.style.right = isL ? '' : `${padR}px`; c.style.top = `${Math.round(o.top)}px`;
      const ex = isL ? o.w + padL : rect.width - padR - o.w;
      const midX = isL ? Math.max(ex + 10, (o.px + ex) * 0.5) : Math.min(ex - 10, (o.px + ex) * 0.5);
      const col = o.it.tone === 'bad' ? '#dc2626' : o.it.tone === 'on' ? '#ea580c' : o.it.tone === 'ok' ? '#16a34a' : '#475569';
      svgStr += `<path d="M${o.px.toFixed(1)},${o.py.toFixed(1)} L${midX.toFixed(1)},${ly.toFixed(1)} L${ex.toFixed(1)},${ly.toFixed(1)}" stroke="${col}" stroke-width="1.25" fill="none" opacity="0.88"/><circle cx="${o.px.toFixed(1)}" cy="${o.py.toFixed(1)}" r="3.2" fill="${col}" stroke="#fff" stroke-width="1.2"/>`;
    }
  }
  ov.calls.forEach((c, i) => { if (!used.has(i)) c.style.display = 'none'; });
  ov.svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
  ov.svg.innerHTML = svgStr;
}
