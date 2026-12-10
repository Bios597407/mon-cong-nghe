// Bộ CSS tổng hợp cho Phòng Lab 1: bố cục Studio chia đôi, tờ A4, bảng hướng dẫn, lớp phủ 3D & chế độ máy chiếu.
import {SHEET_CSS} from './sheet.js';
import {PROJ_CALLOUT_CSS} from './callouts3d_proj.js';

export const STUDIO_CSS = `
html,body{margin:0;background:#f4f5f7}#app{position:static}
.cv{position:fixed;left:0;right:0;top:var(--bg-bar,56px);bottom:0;display:grid;grid-template-columns:minmax(0,1.06fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"tabs tabs" "stage paper" "guide guide";gap:8px;padding:8px clamp(8px,0.9vw,14px) 10px;box-sizing:border-box;font-family:var(--bg-font,'Be Vietnam Pro',system-ui,sans-serif);color:#16181d;-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums}
.cv *{box-sizing:border-box}.cv button{font-family:inherit}
.cv-tabs{grid-area:tabs;display:flex;align-items:center;gap:clamp(4px,0.42vw,7px);row-gap:5px;flex-wrap:wrap}
.cv-tab{height:clamp(34px,2.35vw,38px);padding:0 clamp(7px,0.78vw,13px) 0 clamp(3.5px,0.35vw,5px);border-radius:999px;border:1px solid #e2e5ea;background:#fff;display:flex;align-items:center;gap:clamp(4px,0.45vw,7px);font-weight:600;font-size:clamp(11.5px,0.83vw,13.5px);color:#16181d;cursor:pointer;flex:none;white-space:nowrap;transition:background .15s,border-color .15s}
.cv-tab b{width:clamp(22px,1.65vw,28px);height:clamp(22px,1.65vw,28px);border-radius:50%;background:#eef0f3;display:grid;place-items:center;font-size:clamp(11.5px,0.78vw,12.5px);flex:none}
.cv-tab.on{background:#16181d;border-color:#16181d;color:#fff}.cv-tab.on b{background:#fff;color:#16181d}.cv-tab.done:not(.on) b{background:#16a34a;color:#fff}
.cv-prog{margin-left:auto;display:flex;align-items:center;gap:8px;font-size:13px;color:#5b6472}
.cv-prog i{display:block;width:clamp(44px,3.6vw,64px);height:6px;border-radius:3px;background:#e5e7eb;overflow:hidden}.cv-prog i s{display:block;height:100%;background:#16181d;border-radius:3px;transition:width .4s}
.cv-card{background:#fff;border-radius:16px;box-shadow:0 0 0 .5px rgba(16,24,40,.08),0 10px 30px -20px rgba(16,24,40,.35)}
.cv-stage{grid-area:stage;position:relative;overflow:hidden}
.cv-stage canvas{position:absolute;inset:0;width:100%!important;height:100%!important;touch-action:none;cursor:grab;outline:none}
.cv-stage canvas.drag{cursor:grabbing}.cv-stage canvas.build{cursor:copy}.cv-stage canvas.erase{cursor:not-allowed}.cv-stage canvas.grip{cursor:ns-resize}
.cv-ov{position:absolute;display:flex;gap:4px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;pointer-events:none;z-index:5}.cv-ov::-webkit-scrollbar{display:none}.cv-ov>*{pointer-events:auto;flex:none}
.cv-ov.tl{left:8px;top:8px;right:8px}.cv-ov.tr{right:8px;bottom:8px;justify-content:flex-end;left:8px}
.cv-chip{height:32px;padding:0 9px;border-radius:999px;border:1px solid rgba(16,24,40,.14);background:rgba(255,255,255,.94);backdrop-filter:blur(8px);font-weight:600;font-size:12px;color:#16181d;cursor:pointer;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.cv-chip.on{background:#16181d;color:#fff;border-color:#16181d}.cv-chip .dot{width:8px;height:8px;border-radius:50%}
.cv-toast{position:absolute;left:50%;top:56px;transform:translateX(-50%) translateY(8px);max-width:min(560px,calc(100% - 24px));padding:10px 16px;border-radius:12px;background:#16181d;color:#fff;font-size:14px;font-weight:500;line-height:1.4;opacity:0;transition:opacity .25s,transform .25s;pointer-events:none;text-align:center;z-index:7}
.cv-toast.on{opacity:1;transform:translateX(-50%)}.cv-toast.ok{background:#15803d}.cv-toast.bad{background:#b91c1c}
.cv-coach{position:absolute;pointer-events:none;padding:6px 10px;border-radius:10px;background:#f97316;color:#fff;font-size:13px;font-weight:700;white-space:nowrap;transform:translate(-50%,-130%);box-shadow:0 8px 20px -10px rgba(0,0,0,.5);animation:cvBob 1.4s ease-in-out infinite;display:none;z-index:6}
.cv-coach:after{content:'';position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#f97316}
@keyframes cvBob{50%{transform:translate(-50%,-150%)}}
.cv-paper{grid-area:paper;display:flex;flex-direction:column;min-height:0;overflow:hidden}
.cv-ph{display:flex;align-items:center;gap:6px;padding:6px 10px;border-bottom:1px solid #eef0f3;flex-wrap:nowrap;position:relative;min-height:48px}
.cv-ph h3{flex:1;min-width:0;margin:0 0 0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px;font-weight:700}
.cv-tg{flex:none;height:36px;padding:0 12px;border-radius:999px;border:1px solid #e2e5ea;background:#fff;font-size:13px;font-weight:600;cursor:pointer;color:#16181d}
.cv-tg.on{background:#eef2ff;border-color:#c7d2fe;color:#3730a3}
.cv-pinh{display:inline-flex;align-items:center;gap:7px;min-width:0;flex:1;font-size:12.5px;font-weight:600;color:#1e3a8a}
.cv-pinh i{flex:none;width:20px;height:20px;border-radius:50%;background:#2563eb;color:#fff;font-style:normal;font-weight:800;font-size:12px;display:grid;place-items:center}
.cv-pinh span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cv-vmenu{position:absolute;right:10px;top:44px;z-index:20;min-width:230px;padding:10px;border-radius:14px;background:#fff;border:1px solid #e2e5ea;box-shadow:0 18px 40px -16px rgba(16,24,40,.45);display:flex;flex-direction:column;gap:6px}
.cv-vmenu .cv-tg{height:38px;width:100%;text-align:left;padding:0 12px}.cv-vmenu h5{margin:0 0 2px;font-size:11.5px;color:#64748b;letter-spacing:.04em;text-transform:uppercase}
.cv-sw{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:6px;background:#eceef1;container-type:size;position:relative}
.cv-sb{width:min(100cqw,calc(100cqh * 297 / 210));aspect-ratio:297/210;background:#fffdf8;box-shadow:0 14px 30px -18px rgba(16,24,40,.5);border-radius:2px}
.cv-leg{display:flex;gap:12px;padding:5px 12px;font-size:11.5px;color:#5b6472;border-top:1px solid #eef0f3;flex-wrap:nowrap;overflow:hidden;white-space:nowrap}
.cv-leg span{display:inline-flex;align-items:center;gap:6px}.cv-leg svg{width:28px;height:8px}
.cv-guide{grid-area:guide;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 16px;padding:10px 14px;align-items:start;max-height:27svh;overflow:auto}
.cv-gk{font-size:12px;font-weight:600;color:#5b6472;display:flex;gap:8px;align-items:center}
.cv-gk em{font-style:normal;padding:2px 8px;border-radius:999px;background:#f1f2f5;color:#16181d}
.cv-gt{font-size:17px;font-weight:700;letter-spacing:-.01em;margin:2px 0 4px;line-height:1.25}
.cv-gb{font-size:14.5px;line-height:1.55;color:#3f4652;max-width:78ch}.cv-gb b{color:#16181d}
.cv-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.cv-btn{min-height:38px;padding:0 14px;border-radius:999px;border:1px solid #d9dde3;background:#fff;font-size:13.5px;font-weight:600;color:#16181d;cursor:pointer;display:inline-flex;align-items:center;gap:8px;transition:background .15s,transform .1s}
.cv-btn:active{transform:scale(.97)}.cv-btn.pri{background:#16181d;border-color:#16181d;color:#fff}.cv-btn.on{background:#eef2ff;border-color:#a5b4fc;color:#3730a3}.cv-btn.done{border-color:#86efac;background:#f0fdf4;color:#166534}.cv-btn .dot{width:10px;height:10px;border-radius:50%}.cv-btn:disabled{opacity:.45;cursor:default}
.cv-nav{position:sticky;top:0;display:flex;flex-direction:row;gap:6px;align-self:start;min-width:0}
.cv-nav .cv-btn{min-height:38px;padding:0 14px}
.cv-meter{margin-top:8px;display:flex;align-items:center;gap:10px;font-size:13.5px;color:#3f4652}
.cv-meter i{display:block;width:220px;height:10px;border-radius:5px;background:#e5e7eb;overflow:hidden}.cv-meter i s{display:block;height:100%;border-radius:5px;transition:width .35s,background .35s}
.cv-note{margin-top:6px;padding:7px 10px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;font-size:13px;line-height:1.45;color:#334155}
.cv-note.ok{background:#f0fdf4;border-color:#bbf7d0;color:#166534}.cv-note.bad{background:#fef2f2;border-color:#fecaca;color:#991b1b}.cv-note.hint{background:#fff7ed;border-color:#fed7aa;color:#9a3412}
.cv-chs{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.cv-ch{width:52px;height:52px;border-radius:12px;border:1px solid #e2e5ea;background:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:700;font-size:15px;color:#16181d;gap:1px}
.cv-ch small{font-size:11.5px;letter-spacing:1px;color:#f59e0b;font-weight:700;min-height:12px}.cv-ch.on{border-color:#16181d;box-shadow:0 0 0 2px #16181d inset}.cv-ch.lv2{background:#fffbeb}.cv-ch.lv3{background:#fef2f2}
.cv-stars{font-size:18px;letter-spacing:2px;color:#f59e0b}.cv-kbd{font:600 12px var(--bg-mono,monospace);padding:1px 6px;border-radius:5px;background:#f1f2f5;border:1px solid #e2e5ea}
.cv-tutor{margin-top:8px;border-radius:14px;border:1px solid #c7d2fe;background:linear-gradient(180deg,#eef2ff,#fff);padding:10px 12px}
.cv-tutor h4{margin:0 0 8px;font-size:13.5px;color:#3730a3;display:flex;align-items:center;gap:8px}
.cv-tutor h4 i{width:22px;height:22px;border-radius:50%;background:#4f46e5;color:#fff;display:grid;place-items:center;font-style:normal;font-size:12px}
.cv-tus{display:flex;flex-wrap:wrap;gap:6px}.cv-tu{min-height:36px;padding:0 12px;border-radius:999px;border:1px solid #e2e5ea;background:#fff;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;color:#16181d}
.cv-tu .dot{width:9px;height:9px;border-radius:50%}.cv-tu.on{border-color:#4f46e5;box-shadow:0 0 0 2px #4f46e5 inset}.cv-tux{margin-top:8px;font-size:14.5px;line-height:1.55;color:#1e1b4b}
.cv-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:8px}
.cv-sl{display:flex;align-items:center;gap:10px;font-size:13.5px;font-weight:600;color:#16181d;background:#f8fafc;border:1px solid #e2e8f0;padding:6px 14px;border-radius:999px}
.cv-sl input[type=range]{width:180px;cursor:pointer}.cv-inp{height:38px;padding:0 12px;border-radius:10px;border:1px solid #d9dde3;font:500 13.5px inherit;color:#16181d;background:#fff}
.cv-qrbox{display:flex;align-items:center;gap:12px;margin-top:8px;padding:8px 12px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;font-size:13.5px}
.cv-qrbox svg{flex:none;border-radius:6px;border:1px solid #e2e8f0}
.cv-qrmodal{position:fixed;inset:0;z-index:9998;background:rgba(16,24,40,.52);display:none;place-items:center;padding:16px}.cv-qrmodal.on{display:grid}
.cv-qrcard{background:#fff;border-radius:20px;padding:22px 26px;max-width:420px;width:100%;text-align:center;box-shadow:0 24px 60px -20px rgba(0,0,0,.45)}
.cv-qrcard h3{margin:0 0 6px;font-size:19px}.cv-qrcard p{margin:0 0 14px;font-size:13.5px;color:#5b6472;line-height:1.45}
.cv-qrcard .qr-big svg{width:210px!important;height:210px!important;border:1px solid #e2e8f0;border-radius:12px;padding:6px;background:#fff}
.cv-qrcard .qr-url{margin:12px 0;padding:8px 10px;border-radius:8px;background:#f1f5f9;font:600 12px var(--bg-mono,monospace);word-break:break-all;color:#1e293b}
.cv-drop{position:fixed;inset:0;z-index:9999;background:rgba(22,24,29,.68);display:none;place-items:center;color:#fff;font-size:22px;font-weight:700;pointer-events:none}.cv-drop.on{display:grid}
.cv-ops{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.cv-op{height:38px;padding:0 13px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;font:600 13px inherit;color:#1e293b;cursor:pointer;display:inline-flex;align-items:center;gap:6px}.cv-op.on{background:#0f172a;border-color:#0f172a;color:#fff}
.cv-board{width:100%;border-collapse:collapse;margin-top:8px;font-size:13px;background:#fff;border-radius:10px;overflow:hidden;border:1px solid #e2e8f0}
.cv-board th,.cv-board td{padding:6px 10px;text-align:left;border-bottom:1px solid #f1f5f9}.cv-board th{background:#f8fafc;color:#475569;font-weight:700}
.cv-abanner{margin-bottom:8px;padding:8px 12px;border-radius:12px;background:linear-gradient(90deg,#1e1b4b,#312e81);color:#fff;font-size:13.5px;display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.cv-abanner input{height:30px;padding:0 8px;border-radius:8px;border:none;font:600 13px inherit;color:#0f172a;width:140px}
.cv-tools{margin-left:auto;display:flex;align-items:center;gap:clamp(4px,0.42vw,6px);flex-wrap:wrap}
.cv-util,.vl-tools .vl-util{height:clamp(34px,2.35vw,38px);padding:0 clamp(7px,0.72vw,12px);border-radius:999px;border:1px solid #d9dde3;background:#fff;font:600 clamp(11.5px,0.8vw,13px) inherit;color:#1e293b;cursor:pointer;display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.cv-util.on{background:#fef3c7;border-color:#f59e0b;color:#92400e}.cv-util.eco.on{background:#dcfce7;border-color:#22c55e;color:#166534}.cv-util.help{background:#eef2ff;border-color:#a5b4fc;color:#3730a3}
.cv-do{margin:2px 0 4px;padding:5px 9px;border-radius:10px;background:linear-gradient(90deg,#fffbeb,#fef3c7);border:1px solid #fcd34d;color:#78350f;font-size:12.8px;font-weight:600;line-height:1.38;display:flex;align-items:center;gap:7px}
.cv-do b.tag{flex:none;padding:2px 8px;border-radius:999px;background:#d97706;color:#fff;font-size:11.5px;letter-spacing:.02em}
.cv-pin{position:absolute;left:8px;top:46px;max-width:min(440px,calc(100% - 16px));padding:5px 10px;border-radius:10px;background:rgba(15,23,42,.84);backdrop-filter:blur(6px);color:#f8fafc;font-size:12px;font-weight:500;line-height:1.35;pointer-events:none;display:inline-flex;align-items:center;gap:6px;z-index:4}
.cv-pin i{flex:none;width:20px;height:20px;border-radius:50%;background:#f59e0b;color:#0f172a;font-style:normal;font-weight:800;font-size:12px;display:grid;place-items:center}
.cv-htip{position:fixed;left:0;top:0;z-index:10000;max-width:310px;padding:7px 11px;border-radius:10px;background:rgba(15,23,42,.94);color:#fff;font:500 12.8px/1.42 var(--bg-font,'Be Vietnam Pro',system-ui,sans-serif);box-shadow:0 10px 26px -8px rgba(0,0,0,.5);pointer-events:none;display:none}.cv-htip.on{display:block}
.cv-helpcard{background:#fff;border-radius:20px;padding:20px 24px;max-width:680px;width:100%;max-height:86svh;overflow:auto;text-align:left;box-shadow:0 24px 60px -20px rgba(0,0,0,.45)}
.cv-helpcard h3{margin:0 0 10px;font-size:19px;color:#0f172a}.cv-hgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:10px;margin-bottom:14px}
.cv-hbox{padding:10px 12px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;font-size:13.2px;line-height:1.55;color:#334155}.cv-hbox h4{margin:0 0 6px;font-size:13.8px;color:#0f172a}
.cv-more{margin:2px 0 4px}.cv-more summary{cursor:pointer;font-size:12.5px;font-weight:600;color:#475569;padding:2px 0}.cv-more .cv-gb{font-size:13.5px;line-height:1.5;margin-top:4px}
.cv-zc{position:absolute;right:8px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:6px;z-index:5}
.cv-zb{width:40px;height:40px;padding:0;border-radius:50%;border:1px solid rgba(16,24,40,.14);background:rgba(255,255,255,.96);box-shadow:0 6px 16px -8px rgba(16,24,40,.45);font:700 18px/1 inherit;color:#16181d;cursor:pointer;display:grid;place-items:center}
.cv-zb:hover{background:#eef2ff}.cv-zb.on{background:#16181d;color:#fff}
.cv-zlab{font:700 11.5px var(--bg-mono,monospace);text-align:center;color:#475569;background:rgba(255,255,255,.92);border-radius:8px;padding:2px 0}
.cv-seg{display:inline-flex;border:1px solid #d9dde3;border-radius:999px;overflow:hidden;background:#fff;flex:none}
.cv-seg button{height:clamp(32px,2.25vw,36px);padding:0 clamp(8px,0.75vw,12px);border:0;background:transparent;font:600 clamp(11.5px,0.8vw,12.5px) inherit;color:#334155;cursor:pointer;white-space:nowrap}.cv-seg button.on{background:#16181d;color:#fff}
@media (max-width:900px),(orientation:portrait) and (max-width:1100px){
  .cv{position:absolute;bottom:auto;grid-template-columns:minmax(0,1fr);grid-template-rows:auto 56svh auto auto;grid-template-areas:"tabs" "stage" "paper" "guide";padding:10px 10px calc(84px + env(safe-area-inset-bottom))}
  html,body{overflow:auto!important}.cv-sw{container-type:inline-size}.cv-sb{width:100%}.cv-guide{grid-template-columns:minmax(0,1fr);max-height:none}
  .cv-nav{flex-direction:row;min-width:0}.cv-nav .cv-btn{flex:1;justify-content:center}.cv-prog i{width:64px}.cv-ov.tl{right:12px}
}
@media (max-width:640px){.cv-chip .nm{display:none}}
@media (min-width:901px){.cv.l-3d{grid-template-columns:minmax(0,1fr);grid-template-areas:"tabs" "stage" "guide"}.cv.l-3d .cv-paper{display:none}.cv.l-a4{grid-template-columns:minmax(0,1fr);grid-template-areas:"tabs" "paper" "guide"}.cv.l-a4 .cv-stage{display:none}}
@media (min-width:1000px) and (max-height:780px){
  #cv.l-3d{grid-template-columns:minmax(0,1fr) 340px;grid-template-areas:"tabs tabs" "stage guide"}#cv.l-a4{grid-template-columns:minmax(0,1fr) 340px;grid-template-areas:"tabs tabs" "paper guide"}
  .cv{grid-template-columns:minmax(0,1.05fr) minmax(0,1fr) 340px;grid-template-rows:auto minmax(0,1fr);grid-template-areas:"tabs tabs tabs" "stage paper guide"}
  .cv-guide{max-height:none;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;align-content:space-between;padding:12px 14px 10px;overflow:auto}
  .cv-nav{position:sticky;bottom:0;background:#fff;padding:8px 0 2px;margin-top:8px;border-top:1px solid #eef0f3;z-index:3}.cv-nav .cv-btn{flex:1;justify-content:center}
  .cv-gt{font-size:16px}.cv-chs{gap:4px}.cv-ch{width:40px;height:44px;font-size:13px}.cv-sl input[type=range]{width:120px}
}
html[data-chieu] .cv-gb{font-size:18px;color:#000}html[data-chieu] .cv-gt{font-size:24px}html[data-chieu] .cv-tab{height:40px;font-size:14px;border-color:#475569}html[data-chieu] .cv-util,html[data-chieu] .cv-tg,html[data-chieu] .cv-chip{font-size:13.5px;border-color:#475569;color:#000}html[data-chieu] .cv-chip.on,html[data-chieu] .cv-tab.on{color:#fff}html[data-chieu] .cv-leg{font-size:13.5px;color:#000;font-weight:600}html[data-chieu] .cv-do,html[data-chieu] .cv-note{font-size:15.5px;color:#000;border-width:1.5px}
.cv :is(a,button,input,select,summary,[tabindex]):focus-visible{outline:2px solid #2563eb;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.cv-coach{animation:none}}
` + SHEET_CSS + PROJ_CALLOUT_CSS;
