// Đồ thị HUD không nháy DOM (Zero-DOM-Thrashing 60 FPS) cho Động cơ xăng 4 kì:
// Khởi tạo cây SVG một lần duy nhất, cập nhật kim quay & điểm trạng thái p–V bằng setAttribute/textContent.
import {STROKES, strokeIdx} from './kin.js';

const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs = {}) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  return n;
};

export function createStrokeWheel(svg, inkColor, onPickStroke) {
  const c = 65, r = 56, rr = 39;
  svg.innerHTML = '';
  svg.style.pointerEvents = 'auto';
  const arcs = [], labels = [];

  STROKES.forEach((st, i) => {
    const a0 = (i * 90 - 90) * Math.PI / 180;
    const a1 = ((i + 1) * 90 - 90) * Math.PI / 180;
    const pt = (a, R0) => `${(c + R0 * Math.cos(a)).toFixed(1)} ${(c + R0 * Math.sin(a)).toFixed(1)}`;
    const d = `M${pt(a0, rr)} L${pt(a0, r)} A${r} ${r} 0 0 1 ${pt(a1, r)} L${pt(a1, rr)} A${rr} ${rr} 0 0 0 ${pt(a0, rr)}Z`;
    const path = svgEl('path', {d, fill: st.c, opacity: '0.24', stroke: '#fff', 'stroke-width': '2'});
    path.style.cursor = 'pointer';
    const title = svgEl('title');
    title.textContent = `Bấm để đưa máy tới ${st.t}`;
    path.appendChild(title);
    path.addEventListener('click', (ev) => { ev.stopPropagation(); if (onPickStroke) onPickStroke(i * 180 + 25); });
    svg.appendChild(path);
    arcs.push(path);

    const am = (a0 + a1) / 2;
    const tx = svgEl('text', {
      x: (c + 47.5 * Math.cos(am)).toFixed(1),
      y: (c + 47.5 * Math.sin(am) + 4).toFixed(1),
      'text-anchor': 'middle',
      'font-size': '12',
      'font-weight': '700',
      fill: inkColor,
      'font-family': 'Be Vietnam Pro,system-ui,sans-serif',
      'pointer-events': 'none',
    });
    tx.textContent = String(i + 1);
    svg.appendChild(tx);
    labels.push(tx);
  });

  const needle = svgEl('line', {
    x1: c, y1: c, x2: c, y2: c - 60,
    stroke: inkColor, 'stroke-width': '2.4', 'stroke-linecap': 'round', 'pointer-events': 'none',
  });
  const hub = svgEl('circle', {cx: c, cy: c, r: 4.2, fill: inkColor, 'pointer-events': 'none'});
  const angTxt = svgEl('text', {
    x: c, y: c + 21, 'text-anchor': 'middle', 'font-size': '11.5', 'font-weight': '600',
    fill: '#475569', 'font-family': 'JetBrains Mono,monospace', 'pointer-events': 'none',
  });
  svg.append(needle, hub, angTxt);

  let prevIdx = -1, prevAng = -1;
  return {
    update(ps, heldIdx = -1) {
      const idx = strokeIdx(ps);
      if (idx !== prevIdx || heldIdx !== -2) {
        for (let i = 0; i < 4; i++) {
          const active = i === idx;
          arcs[i].setAttribute('opacity', active ? '0.96' : (heldIdx === i ? '0.55' : '0.24'));
          arcs[i].setAttribute('stroke-width', heldIdx === i ? '2.8' : '2');
          labels[i].setAttribute('fill', active ? '#fff' : inkColor);
        }
        prevIdx = idx;
      }
      const a = (ps / 720) * 2 * Math.PI - Math.PI / 2;
      needle.setAttribute('x2', (c + 60 * Math.cos(a)).toFixed(1));
      needle.setAttribute('y2', (c + 60 * Math.sin(a)).toFixed(1));
      const deg = Math.round(ps);
      if (deg !== prevAng) {
        angTxt.textContent = `${deg}°`;
        prevAng = deg;
      }
    },
  };
}

export function createPVIndicator(svg, W, H, colors) {
  svg.innerHTML = '';
  const bg = svgEl('rect', {x: 0, y: 0, width: W, height: H, rx: 4, fill: colors.chart, stroke: colors.line});
  const loop = svgEl('path', {d: 'M0 0', fill: colors.or, 'fill-opacity': '0.12', stroke: colors.or, 'stroke-width': '1.8'});
  const dot = svgEl('circle', {cx: 8, cy: H - 6, r: 4.5, fill: colors.or, stroke: '#fff', 'stroke-width': '1.6'});
  const vAxis = svgEl('text', {
    x: W - 6, y: H - 8, 'text-anchor': 'end', 'font-size': '11.5', 'font-weight': '600',
    fill: '#475569', 'font-family': 'Be Vietnam Pro,system-ui,sans-serif',
  });
  vAxis.textContent = 'Vbc → Vtp';
  const pPeak = svgEl('text', {
    x: W - 6, y: 15, 'text-anchor': 'end', 'font-size': '11.5', 'font-weight': '600',
    fill: '#475569', 'font-family': 'JetBrains Mono,monospace',
  });
  svg.append(bg, loop, dot, vAxis, pPeak);

  let lastPath = '', lastPeak = '';
  return {
    update(pvPath, cx, cy, dotColor, peakTxt) {
      if (pvPath !== lastPath) {
        loop.setAttribute('d', `${pvPath}Z`);
        lastPath = pvPath;
      }
      dot.setAttribute('cx', cx.toFixed(1));
      dot.setAttribute('cy', cy.toFixed(1));
      dot.setAttribute('fill', dotColor);
      if (peakTxt !== lastPeak) {
        pPeak.textContent = peakTxt;
        lastPeak = peakTxt;
      }
    },
  };
}

export function createValvePressureHud(svg, W, H, colors) {
  svg.innerHTML = '';
  const pad = {l: 10, r: 10, t: 20, b: 18};
  const gw = W - pad.l - pad.r;
  const gh = H - pad.t - pad.b;
  const xAt = (deg) => pad.l + (deg / 720) * gw;
  const yLift = (v) => pad.t + gh - v * gh * 0.62;
  const yPres = (pNorm) => pad.t + gh - Math.min(1, pNorm) * gh * 0.78;

  const bg = svgEl('rect', {x: 0, y: 0, width: W, height: H, rx: 4, fill: colors.chart, stroke: colors.line});
  svg.appendChild(bg);
  for (let i = 1; i < 4; i++) {
    const x = xAt(i * 180).toFixed(1);
    svg.appendChild(svgEl('line', {x1: x, y1: pad.t, x2: x, y2: pad.t + gh, stroke: colors.line, 'stroke-dasharray': '3,3'}));
  }
  const labels = [['Nạp', 90], ['Nén', 270], ['Cháy', 450], ['Thải', 630]];
  for (const [txt, deg] of labels) {
    const t = svgEl('text', {
      x: xAt(deg).toFixed(1), y: H - 5, 'text-anchor': 'middle',
      'font-size': '11.5', 'font-weight': '600', fill: '#475569', 'font-family': 'Be Vietnam Pro,system-ui,sans-serif',
    });
    t.textContent = txt;
    svg.appendChild(t);
  }
  const pIn = svgEl('path', {d: 'M0 0', fill: 'none', stroke: '#2563eb', 'stroke-width': '1.8'});
  const pEx = svgEl('path', {d: 'M0 0', fill: 'none', stroke: '#e3562a', 'stroke-width': '1.8'});
  const pGas = svgEl('path', {d: 'M0 0', fill: 'none', stroke: '#b45309', 'stroke-width': '2'});
  const cur = svgEl('line', {x1: pad.l, y1: pad.t, x2: pad.l, y2: pad.t + gh, stroke: '#18202c', 'stroke-width': '1.5'});
  const dot = svgEl('circle', {cx: pad.l, cy: pad.t + gh, r: 4, fill: '#b45309', stroke: '#fff', 'stroke-width': '1.5'});
  const leg = svgEl('text', {
    x: W - 8, y: 13, 'text-anchor': 'end', 'font-size': '11.5', 'font-weight': '700',
    fill: '#475569', 'font-family': 'Be Vietnam Pro,system-ui,sans-serif',
  });
  leg.textContent = 'Nạp · Thải · Áp suất';
  svg.append(pIn, pEx, pGas, cur, dot, leg);

  let key = '';
  return {
    update(psi, real, eps, spark, knock, pressureFn, liftInFn, liftExFn) {
      const k = `${real}-${eps.toFixed(1)}-${spark}-${knock}`;
      if (k !== key) {
        key = k;
        let dI = '', dE = '', dP = '', maxP = 1;
        const pts = [];
        for (let a = 0; a <= 720; a += a >= 340 && a < 440 ? 2 : 10) {
          const p = pressureFn(a);
          if (p > maxP) maxP = p;
          pts.push([a, liftInFn(a, real), liftExFn(a, real), p]);
        }
        pts.forEach(([a, li, le, p], idx) => {
          const cmd = idx ? 'L' : 'M';
          const x = xAt(a).toFixed(1);
          dI += `${cmd}${x},${yLift(li).toFixed(1)}`;
          dE += `${cmd}${x},${yLift(le).toFixed(1)}`;
          dP += `${cmd}${x},${yPres(p / maxP).toFixed(1)}`;
        });
        pIn.setAttribute('d', dI);
        pEx.setAttribute('d', dE);
        pGas.setAttribute('d', dP);
      }
      const x = xAt(((psi % 720) + 720) % 720).toFixed(1);
      cur.setAttribute('x1', x);
      cur.setAttribute('x2', x);
      let maxP = 1;
      for (let a = 340; a <= 440; a += 2) maxP = Math.max(maxP, pressureFn(a));
      dot.setAttribute('cx', x);
      dot.setAttribute('cy', yPres(pressureFn(psi) / maxP).toFixed(1));
    },
  };
}
