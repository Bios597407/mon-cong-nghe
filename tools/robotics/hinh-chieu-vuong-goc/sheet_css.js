// Hằng số hệ toạ độ SVG A4 (1188 × 840, 1 mm = 4 đơn vị SVG) và bộ CSS nét vẽ TCVN >= 11,5px.
export const W_SVG = 1188;
export const H_SVG = 840;
export const K_SVG = 4;
export const NS = 'http://www.w3.org/2000/svg';
export const VK = ['front', 'top', 'side'];
export const LABEL = {front: 'Hình chiếu đứng', top: 'Hình chiếu bằng', side: 'Hình chiếu cạnh'};
export const f1 = (v) => (Math.round(v * 10) / 10).toString().replace('.', ',');

export const SHEET_CSS = `
.cv-sheet{display:block;width:100%;height:100%;touch-action:none;user-select:none;-webkit-user-select:none}
.cv-sheet .ln{stroke-linecap:round;fill:none}
.cv-sheet .t-v{stroke:#111827;stroke-width:2.8}
.cv-sheet .t-h{stroke:#475569;stroke-width:1.52;stroke-dasharray:10.4 5.6}
.cv-sheet .t-c{stroke:#b45309;stroke-width:1.04;stroke-dasharray:28 5.6 4 5.6}
.cv-sheet .t-x{stroke:#475569;stroke-width:.92}
.cv-sheet .ln.hi{stroke:#f97316!important;stroke-width:4.4}
.cv-sheet .ln.t-h.hi{stroke-width:3.2}
.cv-sheet .ln.ask{stroke:#f97316!important;stroke-width:4.4;animation:cvBlink 1s steps(2) infinite}
.cv-sheet .ln.pick-ok{stroke:#16a34a!important;stroke-width:4.4}
.cv-sheet .ln.pick-bad{stroke:#dc2626!important;stroke-width:4.4}
.cv-sheet .hit{stroke:transparent;stroke-width:12.8;cursor:pointer;pointer-events:stroke}
.cv-sheet .vlab{font:600 16.8px 'Be Vietnam Pro',system-ui,sans-serif;letter-spacing:.02em}
.cv-sheet .cv-dim line{stroke:#334155;stroke-width:1}
.cv-sheet .cv-dim line.ext{stroke-width:.8}
.cv-sheet .cv-dim text{font:600 22px 'JetBrains Mono',ui-monospace,monospace;fill:#1f2937;paint-order:stroke;stroke:#fffdf8;stroke-width:6px;stroke-linejoin:round}
.cv-sheet .tb{font:500 12.4px 'Be Vietnam Pro',system-ui,sans-serif;fill:#1f2937}
.cv-sheet .tb.big{font-weight:700;font-size:16px}
.cv-sheet .gio{stroke:#f97316;stroke-width:1.2;stroke-dasharray:6.4 4}
.cv-sheet .gio-p{fill:#f97316}
.cv-sheet .gio-d{fill:#b45309}
.cv-sheet .gio-t{font:600 12.8px 'JetBrains Mono',ui-monospace,monospace;fill:#c2410c;paint-order:stroke;stroke:#fffdf8;stroke-width:4.8}
.cv-sheet .stu{stroke:#1d4ed8}
.cv-sheet .stu.t-v{stroke-width:3.2}
.cv-sheet .stu.t-h{stroke-width:2}
.cv-sheet .rub{stroke:#60a5fa;opacity:.8}
.cv-sheet .fb{stroke-linecap:round}
.cv-sheet .fb.focus{stroke:#f97316;stroke-width:13.6;opacity:.35;animation:cvPulse 1.2s ease-in-out infinite}
@keyframes cvPulse{50%{opacity:.12}}
.cv-sheet .fb.ok{stroke:#16a34a;stroke-width:5.2;opacity:.55}
.cv-sheet .fb.bad{stroke:#dc2626;stroke-width:5.2;opacity:.75}
.cv-sheet .fb.miss{stroke:#f97316;stroke-width:4.4;stroke-dasharray:5.6 4.8;animation:cvBlink 1s steps(2) infinite}
.cv-sheet .fb.cmp{stroke-width:3.6;opacity:.6}
.cv-sheet .fb.cmp.good{stroke:#16a34a}
.cv-sheet .fb.cmp.off{stroke:#dc2626}
.cv-sheet .fb.cmp.t-h{stroke-dasharray:8 4.8}
.cv-sheet .badge{font:700 28px 'Be Vietnam Pro',system-ui,sans-serif}
.cv-sheet .badge.ok{fill:#16a34a}.cv-sheet .badge.bad{fill:#dc2626}
.cv-sheet .ghost-box{fill:rgba(241,245,249,.45);stroke-width:1.4;stroke-dasharray:8 6}
.cv-sheet .ghost-ln{stroke:#94a3b8;stroke-width:1.4;opacity:.42;stroke-linecap:round}
.cv-sheet .ghost-ln.h{stroke-dasharray:8 5;opacity:.35}
.cv-sheet .ghost-tag{font:600 13.5px 'Be Vietnam Pro',system-ui,sans-serif;fill:#64748b}
@keyframes cvBlink{50%{opacity:.25}}
html[data-chieu] .cv-sheet .t-v{stroke-width:4}
html[data-chieu] .cv-sheet .t-h{stroke-width:2.4}
`;
