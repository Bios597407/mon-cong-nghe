// Hiển thị Nhãn gióng 3D SVG/HTML chống đè lấn tuyệt đối (đo chiều cao thật, không chạm Banner & StBar).
import {getStationCallouts} from './callouts3d.js';
import {vn} from './pha.js';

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

/** Xếp nhãn thành các hàng trên và dưới, chừa giữa cho mô hình. Màn hình rộng: một trên, một dưới; điện thoại: hai nhãn một hàng. */
function layoutRows(all, W, topY, botY, insp, hep) {
  const muc = (o) => (o.it.tone === 'bad' ? 2 : o.it.tone === 'on' ? 1 : 0), s = [...all].sort((a, b) => a.py - b.py), gap = hep ? 6 : 8, kept = [];
  const soHang = hep ? Math.ceil(s.length / 2) : 2, tren = Math.ceil(soHang / 2), moi = hep ? 2 : Math.ceil(s.length / 2);
  for (let k = 0; k < soHang; k++) {
    const duoi = k >= tren, lo = hep ? 6 : 10, hi = !hep && !duoi && insp ? W - 370 : W - lo;
    if (hep && insp && duoi) continue; // điện thoại: hồ sơ chi tiết nằm ở dưới
    const ds = s.slice(k * moi, (k + 1) * moi).sort((a, b) => a.px - b.px);
    while (ds.length && ds.reduce((t, o) => t + o.w + gap, -gap) > hi - lo) ds.splice(ds.indexOf([...ds].sort((a, b) => muc(a) - muc(b))[0]), 1);
    let x = lo; ds.forEach((o) => { o.left = Math.max(x, o.px - o.w / 2); x = o.left + o.w + gap; });
    x = hi; for (let i = ds.length - 1; i >= 0; i--) { ds[i].left = Math.min(ds[i].left, x - ds[i].w); x = ds[i].left - gap; }
    ds.forEach((o) => { const b = o.h + 5; o.top = duoi ? botY - o.h - (soHang - 1 - k) * b : topY + k * b; o.yn = duoi ? o.top : o.top + o.h; kept.push(o); });
  }
  return kept;
}

export function syncCalloutsOverlay(ov, S, toScreen, rect) {
  const data = getStationCallouts(S), bn = ov.banner;
  bn.className = `vl-banner ${data.bannerTone}`;
  const tEl = bn.firstElementChild, dEl = bn.lastElementChild;
  const bT = vn(data.bannerTitle), bD = vn(data.bannerDetail);
  if (tEl.textContent !== bT) tEl.textContent = bT;
  if (dEl.textContent !== bD) dEl.textContent = bD;

  const narrow = rect.width < 540, canLabels = rect.width >= 300 && rect.height >= 240;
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
  const ds = [], items = data.items.slice(0, ov.calls.length);

  items.forEach((it, idx) => {
    const [sx, sy, vis] = toScreen(it.pos), px = sx - rect.left, py = sy - rect.top;
    if (!vis || px < 14 || px > rect.width - 14 || py < topSafe - 20 || py > botSafe + 20) {
      ov.calls[idx].style.display = 'none'; return;
    }
    const c = ov.calls[idx];
    c.style.display = 'block'; c.style.visibility = 'hidden'; c.dataset.part = it.part || '';
    c.className = `vl-call ${it.tone || ''} ${S.inspKey === it.part ? 'hi' : ''}`;
    const bt = c.querySelector('.t'), bs = c.querySelector('.s');
    if (bt.textContent !== it.title) bt.textContent = it.title;
    const sub = vn(it.sub); if (bs.textContent !== sub) bs.textContent = sub;
    const h = c.offsetHeight || 36, w = c.offsetWidth || 164;
    ds.push({it, idx, px, py, h, w});
  });

  const mau = (t) => (t === 'bad' ? '#dc2626' : t === 'on' ? '#ea580c' : t === 'ok' ? '#16a34a' : '#475569');
  let duong = ''; const dung = new Set();
  for (const o of layoutRows(ds, rect.width, topSafe - 10, botSafe + 8, !!S.inspKey, compact)) {
    const c = ov.calls[o.idx], x = Math.max(o.left + 12, Math.min(o.left + o.w - 12, o.px)); dung.add(o.idx);
    c.style.visibility = 'visible'; c.style.right = ''; c.style.left = `${Math.round(o.left)}px`; c.style.top = `${Math.round(o.top)}px`;
    const col = mau(o.it.tone);
    duong += `<path d="M${o.px.toFixed(1)},${o.py.toFixed(1)} L${x.toFixed(1)},${o.yn.toFixed(1)}" stroke="#fff" stroke-width="3.4" opacity=".7"/><path d="M${o.px.toFixed(1)},${o.py.toFixed(1)} L${x.toFixed(1)},${o.yn.toFixed(1)}" stroke="${col}" stroke-width="1.5"/><circle cx="${o.px.toFixed(1)}" cy="${o.py.toFixed(1)}" r="4" fill="${col}" stroke="#fff" stroke-width="1.5"/>`;
  }
  ov.calls.forEach((c, i) => { if (!dung.has(i)) c.style.display = 'none'; });
  ov.svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`); ov.svg.innerHTML = duong;
}
