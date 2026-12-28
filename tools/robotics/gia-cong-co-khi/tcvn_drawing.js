// Bản vẽ Kỹ thuật 2D Mặt bích C45 (Hình 9.2 SGK tr.46): Chuẩn TCVN Hình cắt một nửa, PPCG1, đủ 2 đầu mũi tên & 8 vùng bấm Bước 1–8.
import {FLANGE_STEPS, DEFECT_CASES, soDo} from './process_db.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const vnDim = (v) => String(v).replace('.', ',');

export function renderBlueprintTab(S) {
  const st = FLANGE_STEPS[S.fStep] || FLANGE_STEPS[0], df = DEFECT_CASES[S.defectId || 'none'];
  const hi = (arr) => (arr.includes(st.step) ? '#e3562a' : '#16181d'), hw = (arr) => (arr.includes(st.step) ? 3.4 : 1.9);
  const x0 = 108, y0 = 158, sc = 2.0, xM = x0 + st.lenLeft * sc, xR = xM + st.lenRight * sc;
  const rL = st.dLeft, rR = st.dRight, lech = S.defectId === 'unclamp_early' && st.step >= 5 ? 6 : 0; // gá lần 2 kẹp lệch: vành Ø100 lệch, cổ Ø50 vẫn đúng tâm máy
  const chL = st.chamfLeft ? 3.5 : 0, chS = st.chamfStep && rL > rR ? 3.5 : 0, chR = st.chamfRight || st.step === 3 ? 3.5 : 0;
  const yHT = y0 - 75, yHB = y0 + 75, cbW = 18;
  const yT = y0 - rL - lech, yB = y0 + rL - lech;
  const hatchPoly = `M${x0} ${y0} V${yT + chL} L${x0 + chL} ${yT} H${xM - chS} L${xM} ${yT + chS} V${y0 - rR} H${xR - chR} L${xR} ${y0 - rR + chR} V${y0} Z`;
  const topEdge = `M${x0} ${y0} V${yT + chL} L${x0 + chL} ${yT} H${xM - chS} L${xM} ${yT + chS} V${y0 - rR} H${xR - chR} L${xR} ${y0 - rR + chR} V${y0}`;
  const botEdge = `M${x0} ${y0} V${yB - chL} L${x0 + chL} ${yB} H${xM - chS} L${xM} ${yB - chS} V${y0 + rR} H${xR - chR} L${xR} ${y0 + rR - chR} V${y0}`;

  // Bước 1–3 phôi còn chưa đảo đầu: đầu đang gia công nằm BÊN PHẢI. Từ Bước 4 đã đảo đầu nên phần Ø100 nằm bên trái như Hình 9.2.
  const chuaDao = st.step <= 3, dem = (b, d) => `<${d} data-fstep="${b}"/>`;
  const vung = chuaDao
    ? [[1, `line x1="${xR}" y1="${y0 - rR + 12}" x2="${xR}" y2="${y0 + rR - 12}"`], [2, `line x1="${xM + 4}" y1="${y0 - rR}" x2="${xR - 8}" y2="${y0 - rR}"`], [3, `circle cx="${xR - 2}" cy="${y0 + rR - 2}" r="9"`],
      [4, `line x1="${x0}" y1="${y0 - rL + 12}" x2="${x0}" y2="${y0 + rL - 12}"`], [5, `line x1="${x0 + 8}" y1="${y0 - rL}" x2="${xM - 4}" y2="${y0 - rL}"`], [6, `circle cx="${x0 + 2}" cy="${y0 - rL + 2}" r="9"`]]
    : [[1, `line x1="${x0}" y1="${y0 - rL + 12}" x2="${x0}" y2="${y0 + rL - 12}"`], [2, `line x1="${x0 + 8}" y1="${y0 - rL}" x2="${xM - 8}" y2="${y0 - rL}"`], [3, `circle cx="${x0 + 2}" cy="${y0 + rL - 2}" r="9"`],
      [4, `line x1="${xR}" y1="${y0 - rR + 10}" x2="${xR}" y2="${y0 + rR - 10}"`], [5, `line x1="${xM}" y1="${y0 - rR}" x2="${xR - 8}" y2="${y0 - rR}"`], [6, `circle cx="${xR - 2}" cy="${y0 - rR + 2}" r="10"`], [6, `circle cx="${xM - 2}" cy="${y0 - rL + 2}" r="9"`]];

  let holeCutSvg = '';
  if (st.holes > 0) {
    holeCutSvg = st.counterbore
      ? `<g style="cursor:pointer" data-fstep="8">
          <path d="M${x0 - 1} ${yHT - 14} H${x0 + cbW} V${yHT - 9} H${xM + 1} V${yHT + 9} H${x0 + cbW} V${yHT + 14} H${x0 - 1} Z" fill="#fffdf8" stroke="none"/>
          <path d="M${x0} ${yHT - 14} H${x0 + cbW} V${yHT + 14} H${x0}" fill="none" stroke="${hi([8])}" stroke-width="${hw([8])}"/>
          <line x1="${x0 + cbW}" y1="${yHT - 9}" x2="${xM}" y2="${yHT - 9}" stroke="${hi([7])}" stroke-width="${hw([7])}"/>
          <line x1="${x0 + cbW}" y1="${yHT + 9}" x2="${xM}" y2="${yHT + 9}" stroke="${hi([7])}" stroke-width="${hw([7])}"/>
          <path d="M${x0} ${yHB - 14} H${x0 + cbW} V${yHB + 14} H${x0}" fill="none" stroke="${hi([8])}" stroke-width="1.3" stroke-dasharray="5 3"/>
          <line x1="${x0 + cbW}" y1="${yHB - 9}" x2="${xM}" y2="${yHB - 9}" stroke="${hi([7])}" stroke-width="1.3" stroke-dasharray="5 3"/>
          <line x1="${x0 + cbW}" y1="${yHB + 9}" x2="${xM}" y2="${yHB + 9}" stroke="${hi([7])}" stroke-width="1.3" stroke-dasharray="5 3"/></g>`
      : `<g style="cursor:pointer" data-fstep="7">
          <rect x="${x0 - 1}" y="${yHT - 9}" width="${xM - x0 + 2}" height="18" fill="#fffdf8" stroke="none"/>
          <line x1="${x0}" y1="${yHT - 9}" x2="${xM}" y2="${yHT - 9}" stroke="${hi([7])}" stroke-width="${hw([7])}"/>
          <line x1="${x0}" y1="${yHT + 9}" x2="${xM}" y2="${yHT + 9}" stroke="${hi([7])}" stroke-width="${hw([7])}"/>
          <line x1="${x0}" y1="${yHB - 9}" x2="${xM}" y2="${yHB - 9}" stroke="${hi([7])}" stroke-width="1.3" stroke-dasharray="5 3"/>
          <line x1="${x0}" y1="${yHB + 9}" x2="${xM}" y2="${yHB + 9}" stroke="${hi([7])}" stroke-width="1.3" stroke-dasharray="5 3"/></g>`;
    holeCutSvg += `<line x1="${x0 - 8}" y1="${yHT}" x2="${xM + 8}" y2="${yHT}" stroke="#b45309" stroke-width="0.95" stroke-dasharray="10 3 2 3"/>
      <line x1="${x0 - 8}" y1="${yHB}" x2="${xM + 8}" y2="${yHB}" stroke="#b45309" stroke-width="0.95" stroke-dasharray="10 3 2 3"/>`;
  }

  const cx = 436, rOut = st.dBig * 0.95, rBoss = st.dSmall * 0.95, rP = 71.25;
  const c38 = Math.cos(0.66), s38 = Math.sin(0.66), c45 = Math.SQRT1_2;
  return `<svg class="vl-svg" viewBox="0 0 600 338" aria-label="Bản vẽ 2D TCVN Mặt bích Hình 9.2">
    <defs><pattern id="tcvnHatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#475569" stroke-width="1.15"/></pattern>
      <marker id="arr" viewBox="0 0 8 6" refX="7.2" refY="3" markerWidth="6" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L8 3 L0 6 Z" fill="#16181d"/></marker></defs>
    <rect width="600" height="338" fill="#fffdf8"/>
    <text x="14" y="19" font-size="12.2" font-weight="700" fill="#16181d">Bản vẽ TCVN Mặt bích (Hình 9.2 · Hình cắt một nửa &amp; PPCG1) · Bấm lên nét vẽ để nhảy Bước 1→8!</text>
    <rect x="105.5" y="53" width="90" height="210" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="5 4"/>
    <text x="14" y="42" font-size="11.5" fill="#64748b">Phôi Ø105×45</text>
    <g><path d="${hatchPoly}" fill="url(#tcvnHatch)" stroke="none"/>${holeCutSvg}<path d="${topEdge}" fill="none" stroke="#16181d" stroke-width="1.9"/></g>
    <path d="${botEdge}" fill="none" stroke="#16181d" stroke-width="1.9"/>
    ${rL > rR ? `<line x1="${xM}" y1="${y0}" x2="${xM}" y2="${y0 + rL - chS}" stroke="${hi([5])}" stroke-width="${hw([5])}"/>` : ''}
    ${chL > 0 ? `<line x1="${x0 + chL}" y1="${y0}" x2="${x0 + chL}" y2="${y0 + rL}" stroke="#16181d" stroke-width="1"/>` : ''}
    ${st.step === 3 ? `<line x1="${xR - chR}" y1="${y0}" x2="${xR - chR}" y2="${y0 + rR}" stroke="#e3562a" stroke-width="2.8"/>` : ''}
    ${st.step === 1 ? `<line x1="${xR}" y1="${y0 - rR}" x2="${xR}" y2="${y0 + rR}" stroke="#e3562a" stroke-width="3.4"/>` : ''}
    ${st.step === 2 ? `<line x1="${xM}" y1="${y0 - rR}" x2="${xR}" y2="${y0 - rR}" stroke="#e3562a" stroke-width="3.4"/>` : ''}
    ${st.step === 4 ? `<line x1="${xR}" y1="${y0 - rR}" x2="${xR}" y2="${y0 + rR}" stroke="#e3562a" stroke-width="3.4"/>` : ''}
    ${st.step === 5 ? `<line x1="${xM}" y1="${y0 - rR}" x2="${xR}" y2="${y0 - rR}" stroke="#e3562a" stroke-width="3.4"/>` : ''}
    ${st.step === 6 ? `<circle cx="${xM}" cy="${y0 - rL}" r="5" fill="#e3562a"/><circle cx="${xR}" cy="${y0 - rR}" r="5" fill="#e3562a"/>` : ''}
    ${S.defectId === 'wrong_tool_step5' ? `<circle cx="${xM + 2}" cy="${y0 - rR - 3}" r="5" fill="#dc2626"/><circle cx="${xM + 2}" cy="${y0 + rR + 3}" r="5" fill="#dc2626"/>` : ''}
    <!-- Lớp đệm hit-box rộng 10px cho đủ cả Bước 1, 2, 3, 4, 5, 6 trên hình cắt -->
    <g stroke="rgba(0,0,0,0)" stroke-width="10" fill="none" style="cursor:pointer">
      ${vung.map(([b, d]) => dem(b, d)).join('')}
    </g>
    <line x1="78" y1="${y0}" x2="554" y2="${y0}" stroke="#0f172a" stroke-width="0.95" stroke-dasharray="16 4 2.5 4"/>
    <g stroke="#475569" stroke-width="0.9">
      ${st.counterbore ? `<line x1="${x0}" y1="${y0 - rL}" x2="${x0}" y2="36"/><line x1="${x0 + cbW}" y1="${yHT - 14}" x2="${x0 + cbW}" y2="36"/>
      <line x1="${x0}" y1="${yHT - 14}" x2="68" y2="${yHT - 14}"/><line x1="${x0}" y1="${yHT + 14}" x2="68" y2="${yHT + 14}"/>` : ''}
      <line x1="${xR}" y1="${y0 - rR}" x2="226" y2="${y0 - rR}"/><line x1="${xR}" y1="${y0 + rR}" x2="226" y2="${y0 + rR}"/>
      <line x1="${x0}" y1="${y0 + rL}" x2="${x0}" y2="308"/><line x1="${xM}" y1="${y0 + rL}" x2="${xM}" y2="285"/><line x1="${xR}" y1="${y0 + rR}" x2="${xR}" y2="308"/>
    </g>
    ${st.counterbore ? `<line x1="${x0}" y1="41" x2="${x0 + cbW}" y2="41" stroke="#16181d" stroke-width="1.05" marker-start="url(#arr)" marker-end="url(#arr)"/><text x="${x0 + 9}" y="37" text-anchor="middle" font-size="11.5" font-weight="700">9</text>
    <line x1="74" y1="${yHT - 14}" x2="74" y2="${yHT + 14}" stroke="#16181d" stroke-width="1.05" marker-start="url(#arr)" marker-end="url(#arr)"/><text x="68" y="${yHT + 4}" text-anchor="end" font-size="11.5" font-weight="700">Ø14</text>` : ''}
    <line x1="220" y1="${y0 - rR}" x2="220" y2="${y0 + rR}" stroke="#16181d" stroke-width="1.05" marker-start="url(#arr)" marker-end="url(#arr)"/><text x="225" y="${y0 - 4}" font-size="11.5" font-weight="700" fill="#2563eb">Ø${st.dRight}</text>
    <line x1="${x0}" y1="280" x2="${xM}" y2="280" stroke="#16181d" stroke-width="1.05" marker-start="url(#arr)" marker-end="url(#arr)"/><text x="${(x0 + xM) / 2}" y="276" text-anchor="middle" font-size="11.5" font-weight="700">${vnDim(st.lenLeft)}</text>
    <line x1="${x0}" y1="302" x2="${xR}" y2="302" stroke="#16181d" stroke-width="1.05" marker-start="url(#arr)" marker-end="url(#arr)"/><text x="${(x0 + xR) / 2}" y="298" text-anchor="middle" font-size="11.5" font-weight="700">${vnDim(st.lenTotal)}</text>
    ${st.step >= 3 ? `<path d="${st.step === 3 ? `M${xR + 72} 288 H${xR + 34} L${xR - 1} ${y0 + rR - 2}` : `M58 256 H86 L${x0 + 1} ${y0 + rL - 1}`}" fill="none" stroke="#16181d" stroke-width="1" marker-end="url(#arr)" style="cursor:pointer" data-fstep="3"/><text x="${st.step === 3 ? xR + 36 : 58}" y="${st.step === 3 ? 284 : 252}" font-size="11.5" font-weight="700">1×45°</text>` : ''}
    <circle cx="${cx}" cy="${y0 - lech}" r="${rOut}" fill="none" stroke="${hi([2])}" stroke-width="${hw([2])}" style="cursor:pointer" data-fstep="2"/>
    <circle cx="${cx}" cy="${y0}" r="${rBoss}" fill="none" stroke="${hi([5])}" stroke-width="1.6" stroke-dasharray="${st.dSmall < st.dBig ? '7 4' : ''}" style="cursor:pointer" data-fstep="5"/>
    <circle cx="${cx}" cy="${y0}" r="${rP}" fill="none" stroke="#b45309" stroke-width="1" stroke-dasharray="11 3 2 3"/>
    <line x1="${cx}" y1="52" x2="${cx}" y2="264" stroke="#0f172a" stroke-width="0.9" stroke-dasharray="14 4 2 4"/>
    ${[0, 90, 180, 270].map((d) => { const a = (d * Math.PI) / 180, hx = cx + Math.cos(a) * rP, hy = y0 + Math.sin(a) * rP;
      return `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="13.3" fill="none" stroke="${st.counterbore ? hi([8]) : '#cbd5e1'}" stroke-width="${st.counterbore ? 1.8 : 0.9}" stroke-dasharray="${st.counterbore ? '' : '3 3'}" style="cursor:pointer" data-fstep="8"/>
        <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="8.6" fill="${st.holes ? '#fffdf8' : '#f8fafc'}" stroke="${st.holes ? hi([7]) : '#94a3b8'}" stroke-width="${st.holes ? 1.8 : 1}" stroke-dasharray="${st.holes ? '' : '3 3'}" style="cursor:pointer" data-fstep="7"/>`; }).join('')}
    <!-- Đường kích thước đường kính Ø100 & Ø75 đủ 2 đầu mũi tên đối xứng qua tâm -->
    <line x1="${(cx - rOut * c38).toFixed(1)}" y1="${(y0 + rOut * s38).toFixed(1)}" x2="${(cx + rOut * c38).toFixed(1)}" y2="${(y0 - rOut * s38).toFixed(1)}" stroke="#16181d" stroke-width="1" marker-start="url(#arr)" marker-end="url(#arr)"/>
    <path d="M${(cx + rOut * c38).toFixed(1)} ${(y0 - rOut * s38).toFixed(1)} L536 78 H584" fill="none" stroke="#16181d" stroke-width="1"/><text x="540" y="74" font-size="11.5" font-weight="700">Ø${st.dBig}</text>
    <line x1="${(cx - rP * c45).toFixed(1)}" y1="${(y0 - rP * c45).toFixed(1)}" x2="${(cx + rP * c45).toFixed(1)}" y2="${(y0 + rP * c45).toFixed(1)}" stroke="#b45309" stroke-width="1" marker-start="url(#arr)" marker-end="url(#arr)"/>
    <path d="M${(cx + rP * c45).toFixed(1)} ${(y0 + rP * c45).toFixed(1)} L522 246 H574" fill="none" stroke="#b45309" stroke-width="1"/><text x="528" y="242" font-size="11.5" font-weight="700" fill="#b45309">Ø75</text>
    ${st.holes ? `<path d="M312 52 H382 L${(cx - 5).toFixed(1)} ${(y0 - rP - 6).toFixed(1)}" fill="none" stroke="#16181d" stroke-width="1" marker-end="url(#arr)"/><text x="314" y="48" font-size="11.5" font-weight="700">4 lỗ Ø9</text>` : ''}
    <text x="300" y="326" text-anchor="middle" font-size="11.5" font-weight="600" fill="#475569">PPCG1: ${st.step >= 5 ? 'cổ Ø50 khuất nét đứt' : 'nét đứt mảnh là chỗ sẽ khoan'} · ${esc(st.name)}</text>
  </svg><div class="vl-metrics"><div><small>NGUYÊN CÔNG (${esc(st.fig)})</small><b>${esc(st.machine)} · ${esc(st.tool)}</b></div>
    <div class="hi" style="border-color:${df.ok ? '#86efac' : '#fca5a5'};background:${df.ok ? '#f0fdf4' : '#fef2f2'}">
      <small>ĐỒNG HỒ SO &amp; THƯỚC CẶP</small><b style="color:${df.ok ? '#15803d' : '#b91c1c'}">${esc(df.ok ? soDo(st) : df.dim)}${df.ok && (st.step === 0 || st.step >= 7) ? '' : ` · Đảo ${esc(df.runout)}`}</b></div></div>`;
}
