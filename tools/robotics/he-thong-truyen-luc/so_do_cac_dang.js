// Sơ đồ các-đăng (Cánh Diều H24.9b, Sách cũ H33.5): hai khớp chữ thập, khớp trượt, hướng nạng trên trục nối và đồ thị tốc độ trong một vòng quay.
import {computeCardanAngles} from './kinematics_sim.js';

/** Tỉ số tốc độ tức thời so với trục vào: gi = trục nối giữa hai khớp, ra = trục ra cầu sau. */
export function tiSoTucThoi(th, beta, lech) {
  const h = 1e-4, a = computeCardanAngles(th - h, beta, lech), b = computeCardanAngles(th + h, beta, lech), dao = (x, y) => { let d = y - x; d -= Math.PI * 2 * Math.round(d / (Math.PI * 2)); return d / (2 * h); };
  return {gi: dao(a.mid, b.mid), ra: dao(a.out, b.out)};
}

export function renderCardanSvg(cd) {
  const dy = Math.round(355 * 0.62 * Math.tan((cd.betaDeg * Math.PI) / 180)), yA = 66, xA = 120, xB = 340, yB = yA + dy, beta = (cd.betaDeg * Math.PI) / 180, lech = cd.badPhase, mau = lech ? '#dc2626' : '#16a34a';
  const goc = (Math.atan2(dy, xB - xA) * 180) / Math.PI, L = Math.hypot(xB - xA, dy);
  // Nạng trên trục nối nhìn từ cạnh: cùng pha thì hai nạng cùng xoè lên xuống, lệch 90° thì nạng cuối quay ngang nên chỉ thấy một bản
  const nang = (x, s, dung) => (dung ? `<path d="M${x} 0 H${x + s * 14} M${x + s * 14} -11 V11 M${x + s * 14} -11 H${x + s * 30} M${x + s * 14} 11 H${x + s * 30}" fill="none" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>` : `<path d="M${x} 0 H${x + s * 30}" stroke="#dc2626" stroke-width="9" stroke-linecap="round"/>`);
  const X0 = 424, W = 224, yM = 128, K = 105, N = 72; let p1 = '', p2 = '';
  for (let i = 0; i <= N; i++) { const t = tiSoTucThoi((i / N) * Math.PI * 2, beta, lech), x = (X0 + (i / N) * W).toFixed(1), y = (v) => (yM - Math.max(-0.62, Math.min(0.62, v - 1)) * K).toFixed(1); p1 += `${x},${y(t.gi)} `; p2 += `${x},${y(t.ra)} `; }
  return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ các-đăng Hình 24.9 và đồ thị tốc độ trục ra trong một vòng quay">
    <text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Cánh Diều H24.9b &amp; Sách cũ H33.5 — Truyền lực các-đăng (β = ${cd.betaDeg}° · AB = ${cd.abDistMm} mm)</text>
    <line x1="24" y1="${yA}" x2="${xA - 20}" y2="${yA}" stroke="#334155" stroke-width="8"/><text x="58" y="${yA + 24}" text-anchor="middle" font-size="11.5" font-weight="700">1. Trục hộp số</text>
    <line x1="${xB + 20}" y1="${yB}" x2="398" y2="${yB}" stroke="#334155" stroke-width="8"/><text x="366" y="${yB + 28}" text-anchor="middle" font-size="11.5" font-weight="700">6. Cầu sau</text>
    <g transform="translate(${xA} ${yA}) rotate(${goc.toFixed(2)})"><line x1="30" y1="0" x2="${(L * 0.55).toFixed(1)}" y2="0" stroke="#0284c7" stroke-width="13"/><line x1="${(L * 0.42).toFixed(1)}" y1="0" x2="${(L - 30).toFixed(1)}" y2="0" stroke="#94a3b8" stroke-width="7"/>
      <rect x="${(L * 0.40).toFixed(1)}" y="-10" width="${(L * 0.2).toFixed(1)}" height="20" rx="4" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/>${nang(30, -1, true)}${nang(L - 30, 1, !lech)}</g>
    <circle cx="${xA}" cy="${yA}" r="8" fill="#fef3c7" stroke="#d97706" stroke-width="2.6"/><circle cx="${xB}" cy="${yB}" r="8" fill="${lech ? '#fee2e2' : '#fef3c7'}" stroke="${lech ? '#dc2626' : '#d97706'}" stroke-width="2.6"/>
    <text x="${xA}" y="${yA - 20}" text-anchor="middle" font-size="11.5" font-weight="700">2. Khớp A</text><text x="${xB}" y="${yB - 20}" text-anchor="middle" font-size="11.5" font-weight="700">5. Khớp B</text>
    <text x="${(xA + xB) / 2 - 34}" y="${yA + dy / 2 + 46}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c2410c">7. Khớp trượt: dài thêm ${cd.splineSlideMm} mm</text>
    <text x="24" y="206" font-size="11.5" fill="#334155">Hai nạng trên trục nối: <tspan font-weight="700" fill="${mau}">${lech ? 'lệch nhau 90° (lắp sai)' : 'cùng một mặt phẳng (đúng)'}</tspan></text>
    <rect x="410" y="34" width="256" height="182" rx="9" fill="#fff" stroke="#cbd5e1"/><text x="538" y="52" text-anchor="middle" font-size="11.5" font-weight="700">Tốc độ trong một vòng quay</text>
    <line x1="${X0}" y1="${yM}" x2="${X0 + W}" y2="${yM}" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4 3"/><polyline points="${p1}" fill="none" stroke="#0284c7" stroke-width="2" stroke-dasharray="6 4"/><polyline points="${p2}" fill="none" stroke="${mau}" stroke-width="3"/>
    <text x="${X0}" y="206" font-size="11.5" fill="#0369a1">- - Trục nối</text><text x="${X0 + W}" y="206" text-anchor="end" font-size="11.5" font-weight="700" fill="${mau}">— Trục ra cầu sau</text>
    <text x="340" y="242" text-anchor="middle" font-size="11.5" font-weight="700" fill="${lech ? '#b91c1c' : '#15803d'}">${lech ? `LỆCH PHA 90°: trục ra lúc nhanh lúc chậm, chênh nhau ${cd.fluctPct}% trong một vòng, gây rung giật!` : 'CÙNG PHA, β₁ = β₂: khớp B bù đúng phần khớp A làm lệch, trục ra quay đều'}</text></svg>`;
}
