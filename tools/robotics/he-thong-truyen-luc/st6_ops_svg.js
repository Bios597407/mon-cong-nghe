// Sơ đồ Tương tác Trạm 6: Cần số sàn H22.7a (1–4, R, N) ⇄ Cần số tự động H22.7b (P–R–N–D có liên động phanh) & Cân bằng Lực kéo 0 N sai lệch.
import {computeGearboxState, computeVehicleMetrics} from './kinematics_sim.js';

export function renderDynoOpsSvg(S) {
  const gb = computeGearboxState(S), vm = computeVehicleMetrics(S);
  const isAt = S.opsMode === 'auto', atP = S.atGear || 'D';
  const leftGate = isAt
    ? `<rect x="18" y="38" width="224" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="130" y="58" text-anchor="middle" font-size="11.8" font-weight="700" fill="#0f172a">H22.7b: Cần số tự động (${atP})</text>
      <path d="M50 76 V100 H66 V126 H50 V152 H66 V178" fill="none" stroke="#334155" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      ${[['P', 50, 78, 'Đỗ xe (Khóa số)'], ['R', 66, 110, 'Lùi xe (Dừng hẳn)'], ['N', 50, 142, 'Trung gian (Ngắt)'], ['D', 66, 174, `Tiến (Tự về Số ${gb.gear})`]].map(([k, x, y, lb]) =>
        `<g data-atgear="${k}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="12.5" fill="${atP === k ? (k === 'R' ? '#dc2626' : '#0f172a') : '#fff'}" stroke="#334155" stroke-width="2"/>
          <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${atP === k ? '#fff' : '#0f172a'}">${k}</text>
          <text x="86" y="${y + 4}" font-size="11.5" font-weight="${atP === k ? 700 : 500}" fill="${atP === k ? '#0f172a' : '#64748b'}">${lb}</text></g>`).join('')}
      <text x="130" y="204" text-anchor="middle" font-size="11.5" font-weight="700" fill="${S.brakeHold ? '#15803d' : '#b45309'}">${S.brakeHold ? 'Đang giữ phanh (Mở khóa P/R)' : 'Chưa đạp phanh (Khóa P/R)'}</text>`
    : `<rect x="18" y="38" width="224" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="130" y="58" text-anchor="middle" font-size="11.8" font-weight="700" fill="#0f172a">H22.7a: Cần số sàn (Đang: ${gb.gear})</text>
      <path d="M68 86 V164 M130 86 V164 M192 86 V164 M68 125 H192" fill="none" stroke="#334155" stroke-width="5" stroke-linecap="round"/>
      ${[['1', 68, 84], ['2', 68, 170], ['3', 130, 84], ['4', 130, 170], ['R', 192, 170], ['N', 130, 128]].map(([k, x, y]) =>
        `<g data-gear="${k}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="13" fill="${gb.gear === k ? (k === 'R' ? '#dc2626' : '#ea580c') : '#fff'}" stroke="#334155" stroke-width="2"/>
          <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${gb.gear === k ? '#fff' : '#0f172a'}">${k}</text></g>`).join('')}
      <text x="130" y="204" text-anchor="middle" font-size="11.5" fill="#475569">Bấm trực tiếp số trên sơ đồ H</text>`;

  const bars = ['1', '2', '3', '4'];
  const maxFk = Math.max(vm.gearForceOf('1'), vm.resistN, 2500);
  const scaleX = (v) => Math.min(220, Math.round((v / maxFk) * 216));
  const rxLine = 316 + scaleX(vm.resistN), rAnc = rxLine > 520 ? 'end' : 'start', rTx = rxLine > 520 ? rxLine - 6 : rxLine + 6;
  return `<svg class="vl-svg" viewBox="0 0 680 260" role="img" aria-label="Sơ đồ cần số Hình 22.7 và Cân bằng lực kéo">
    <text x="340" y="20" text-anchor="middle" font-size="12.2" font-weight="700" fill="#0f172a">KNTT H22.7 &amp; SC tr.136 — Điều khiển Cần số &amp; Cân bằng Lực kéo (Dốc ${vm.gradePct}%)</text>
    ${leftGate}
    <rect x="254" y="38" width="408" height="174" rx="10" fill="#fff" stroke="#cbd5e1"/>
    <text x="458" y="58" text-anchor="middle" font-size="11.8" font-weight="700" fill="#0f172a">Lực kéo F_k từng số so với lực cản (${vm.resistN} N)</text>
    <line x1="${rxLine}" y1="68" x2="${rxLine}" y2="188" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="4 3"/>
    ${bars.map((k, idx) => {
      const fk = vm.gearForceOf(k), w = Math.max(4, scaleX(fk)), act = gb.gear === k && (!isAt || atP === 'D');
      return `<text x="270" y="${88 + idx * 28}" font-size="11.5" font-weight="700" fill="#0f172a">Số ${k}</text>
        <rect x="316" y="${74 + idx * 28}" width="${w}" height="18" rx="4" fill="${act ? (vm.stalled ? '#dc2626' : '#ea580c') : '#3b82f6'}"/>
        <text x="${w > 70 ? 310 + w : 322 + w}" y="${87 + idx * 28}" ${w > 70 ? 'text-anchor="end" fill="#fff"' : 'fill="#0f172a" stroke="#fff" stroke-width="3.5" paint-order="stroke"'} font-size="11.5" font-weight="700">${fk} N</text>`;
    }).join('')}
    <text x="${rTx}" y="203" text-anchor="${rAnc}" font-size="11.5" font-weight="700" fill="#dc2626">F_cản = ${vm.resistN} N</text>
    <text x="340" y="238" text-anchor="middle" font-size="11.5" font-weight="700" fill="${vm.stalled ? '#b91c1c' : '#0f172a'}">${vm.stalled ? `ĐUỐI MÁY (Số ${gb.gear}: ${vm.tractiveN} N < F_cản ${vm.resistN} N) — Hãy về Số 1 hoặc Số 2!` : `Chọn N_ĐC (SC tr.136): (${vm.nWorkKw} + ${vm.nLossKw})×1,15 = ${vm.nReqKw} kW · ${isAt ? 'Giữ phanh về P!' : 'Về N trước khi đề!'}`}</text></svg>`;
}
