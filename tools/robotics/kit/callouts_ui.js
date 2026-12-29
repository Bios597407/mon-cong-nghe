// Hệ thống Nhãn gióng 3D SVG/HTML chống đè lấn & Thanh điều khiển nổi dùng chung cho Chặng 1–3.
export const CALLOUT_CSS = `
.vl-banner{position:absolute;left:10px;right:10px;top:8px;padding:5px 11px;border-radius:11px;background:rgba(255,255,255,.92);backdrop-filter:blur(8px);border:1px solid rgba(15,23,42,.12);box-shadow:0 4px 16px -10px rgba(15,23,42,.25);pointer-events:none;z-index:5;display:flex;flex-direction:column;gap:2px}
.vl-banner b{font-size:12px;font-weight:700;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vl-banner span{font-size:11.5px;color:#475569;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vl-banner.on{border-color:#f97316;background:rgba(255,247,237,.95)}.vl-banner.on b{color:#c2410c}
.vl-banner.bad{border-color:#ef4444;background:rgba(254,242,242,.96)}.vl-banner.bad b,.vl-banner.bad span{color:#991b1b}
.vl-call-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
.vl-call{position:absolute;z-index:4;text-align:left;padding:3px 7px;border-radius:7px;border:.5px solid rgba(15,23,42,.16);background:rgba(255,255,255,.92);backdrop-filter:blur(6px);box-shadow:0 2px 8px -4px rgba(15,23,42,.28);max-width:214px}
.vl-call:hover{border-color:#0284c7;background:#fff}
.vl-call b{display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:198px}
.vl-call b i{width:5px;height:5px;border-radius:50%;background:#475569;flex:none}
.vl-call .s{display:block;font-size:11.5px;color:#64748b;padding-left:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:198px}
.vl-call.on{border-color:#ea580c}.vl-call.on b i{background:#ea580c}.vl-call.on .s{color:#c2410c;font-weight:600}
.vl-call.ok{border-color:#16a34a}.vl-call.ok b i{background:#16a34a}.vl-call.ok .s{color:#15803d;font-weight:600}
.vl-call.bad{border-color:#dc2626;background:rgba(254,242,242,.96)}.vl-call.bad b i{background:#dc2626}.vl-call.bad b,.vl-call.bad .s{color:#b91c1c;font-weight:700}
.vl-call.hi{outline:2px solid #0284c7;outline-offset:1px}
.vl-stage.compact-call .vl-call{max-width:162px;padding:2px 6px}
.vl-stage.compact-call .vl-call b,.vl-stage.compact-call .vl-call .s{max-width:148px}
.vl-stbar{position:absolute;left:10px;bottom:10px;display:flex;gap:4px;flex-wrap:nowrap;z-index:5;pointer-events:auto;max-width:calc(100% - 20px);overflow-x:auto;scrollbar-width:none}
.vl-stbar::-webkit-scrollbar{display:none}
.vl-stbar .vl-chip{height:32px;padding:0 10px;border-radius:999px;border:1px solid rgba(15,23,42,.16);background:rgba(255,255,255,.94);backdrop-filter:blur(8px);font-weight:600;font-size:11.5px;color:#16181d;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;flex:none}
.vl-stbar .vl-chip.on{background:#0f172a;color:#fff;border-color:#0f172a}
.vl-insp{z-index:6!important}.vl-zc{z-index:6!important}.vl-toast{z-index:7!important;top:62px!important}
html[data-chieu] .vl-banner b{font-size:13.5px}html[data-chieu] .vl-banner span,html[data-chieu] .vl-call b,html[data-chieu] .vl-call .s{font-size:12.5px}
`;

function layoutColumn(arr, topY, botY) {
  if (!arr.length || botY <= topY + 20) return [];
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

/** Kiểu hàng (opts.hang): nhãn nằm một hàng trên, một hàng dưới, chừa giữa cho mô hình; điện thoại hai nhãn một hàng. */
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

/** Gắn lớp phủ Banner + Nhãn gióng SVG + Thanh điều khiển nổi (Chạy, Nhìn xuyên, Nhãn 3D, Trạm) vào .vl-stage. */
export function mountCalloutsOverlay(stageEl, onAct, opts = {}) {
  const banner = document.createElement('div'); banner.className = 'vl-banner'; banner.id = 'liveBanner';
  banner.innerHTML = '<b></b><span></span>';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'vl-call-svg'); svg.id = 'callSvg';
  const calls = Array.from({length: 8}, () => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'vl-call'; b.style.display = 'none';
    b.innerHTML = '<b><i></i><span class="t"></span></b><span class="s"></span>';
    b.onclick = () => { if (b.dataset.part) onAct('inspect', b.dataset.part); };
    return b;
  });
  const bar = document.createElement('div'); bar.className = 'vl-stbar'; bar.id = 'stBar';
  bar.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    e.stopPropagation();
    if (b.dataset.st !== undefined) onAct('station', b.dataset.st, b);
    else onAct(b.dataset.op || b.dataset.a || '', b.dataset.val, b);
  };
  stageEl.append(banner, svg, ...calls, bar);
  return {stage: stageEl, banner, svg, calls, bar, extraTopEl: opts.extraTopEl || null, stations: opts.stations || [], hang: !!opts.hang, chu: opts.chu || ((t) => t)};
}

/** Đồng bộ vị trí nhãn gióng 3D theo camera hiện tại, đo chiều cao thực để chống đè lấn Banner / StBar / Inspector. */
export function syncCalloutsOverlay(ov, S, toScreen, rect, getCallouts) {
  const data = getCallouts(S), bn = ov.banner;
  bn.className = `vl-banner ${data.bannerTone || ''}`;
  const tEl = bn.firstElementChild, dEl = bn.lastElementChild;
  const bT = ov.chu(data.bannerTitle), bD = ov.chu(data.bannerDetail);
  if (tEl.textContent !== bT) tEl.textContent = bT;
  if (dEl.textContent !== bD) dEl.textContent = bD;

  const narrow = rect.width < 540, canLabels = rect.width >= (ov.hang ? 300 : 380) && rect.height >= 240;
  const stHtml = (ov.stations || []).map(([k, lb]) => `<button class="vl-chip ${!data.hideStOn && data.station === k ? 'on' : ''}" data-st="${k}">${lb}</button>`).join('');
  const barHtml = `<button class="vl-chip ${S.auto ? 'on' : ''}" data-op="play">${S.auto ? '⏸ Dừng' : '▶ Chạy'}</button>`
    + `<button class="vl-chip ${S.xrayOn ? 'on' : ''}" data-op="xray">🔪 ${narrow ? 'Xuyên' : 'Nhìn xuyên'}</button>`
    + (canLabels ? `<button class="vl-chip ${S.labelsOn !== false ? 'on' : ''}" data-op="labels">🏷️ ${narrow ? 'Nhãn' : 'Nhãn 3D'}</button>` : '')
    + (data.extraChips || '') + stHtml;
  if (ov.bar.dataset.k !== barHtml) { ov.bar.dataset.k = barHtml; ov.bar.innerHTML = barHtml; }

  const show = S.labelsOn !== false && canLabels && !data.hideLabels;
  const compact = rect.width < 600;
  ov.stage?.classList?.toggle('compact-call', compact);
  if (!show) { ov.calls.forEach((c) => { c.style.display = 'none'; }); ov.svg.innerHTML = ''; return; }

  const extraBot = ov.extraTopEl && ov.extraTopEl.offsetHeight ? (ov.extraTopEl.offsetTop + ov.extraTopEl.offsetHeight) : 0;
  const topSafe = Math.max((bn.offsetTop || 8) + (bn.offsetHeight || 44), extraBot) + 12;
  const botSafe = rect.height - (ov.bar.offsetHeight || 28) - 18;
  const lefts = [], rights = [], activeInsp = data.inspKey || S.inspKey || S.selPart || '';

  for (const [idx, it] of (data.items || []).slice(0, ov.calls.length).entries()) {
    const [sx, sy, vis] = toScreen(it.pos), px = sx - rect.left, py = sy - rect.top;
    if (vis === false || px < 14 || px > rect.width - 14 || py < topSafe - 20 || py > botSafe + 20 || (!ov.hang && it.side === 'R' && activeInsp)) {
      ov.calls[idx].style.display = 'none'; continue;
    }
    const c = ov.calls[idx];
    c.style.display = 'block'; c.style.visibility = 'hidden'; c.dataset.part = it.part || '';
    c.className = `vl-call ${it.tone || ''} ${activeInsp === it.part ? 'hi' : ''}`;
    const bt = c.querySelector('.t'), bs = c.querySelector('.s');
    if (bt.textContent !== it.title) bt.textContent = it.title;
    const sub = ov.chu(it.sub || ''); if (bs.textContent !== sub) bs.textContent = sub;
    (it.side === 'L' ? lefts : rights).push({it, idx, px, py, h: c.offsetHeight || 36, w: c.offsetWidth || 164});
  }

  if (ov.hang) {
    let duong = ''; const dung = new Set(), mau = (t) => (t === 'bad' ? '#dc2626' : t === 'on' ? '#ea580c' : t === 'ok' ? '#16a34a' : '#475569');
    for (const o of layoutRows([...lefts, ...rights], rect.width, topSafe - 2, botSafe + 4, !!activeInsp, compact)) {
      const c = ov.calls[o.idx], x = Math.max(o.left + 12, Math.min(o.left + o.w - 12, o.px)), d = `M${o.px.toFixed(1)},${o.py.toFixed(1)} L${x.toFixed(1)},${o.yn.toFixed(1)}`, m = mau(o.it.tone); dung.add(o.idx);
      c.style.visibility = 'visible'; c.style.right = ''; c.style.left = `${Math.round(o.left)}px`; c.style.top = `${Math.round(o.top)}px`;
      duong += `<path d="${d}" stroke="#fff" stroke-width="3.4" opacity=".7"/><path d="${d}" stroke="${m}" stroke-width="1.5"/><circle cx="${o.px.toFixed(1)}" cy="${o.py.toFixed(1)}" r="4" fill="${m}" stroke="#fff" stroke-width="1.5"/>`;
    }
    ov.calls.forEach((c, i) => { if (!dung.has(i)) c.style.display = 'none'; });
    ov.svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`); ov.svg.innerHTML = duong; return;
  }

  const kL = layoutColumn(lefts, topSafe, botSafe), kR = layoutColumn(rights, topSafe, botSafe), used = new Set();
  let svgStr = '';
  for (const grp of [kL, kR]) {
    for (const o of grp) {
      used.add(o.idx); const c = ov.calls[o.idx]; c.style.visibility = 'visible';
      const isL = o.it.side === 'L', ly = o.top + o.h * 0.5, padL = compact ? 8 : 10, padR = compact ? 48 : 56;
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
