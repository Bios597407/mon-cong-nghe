// Hệ thống CSS Split-Studio Chặng 4: Thẩm mỹ Kỹ thuật Tối giản, Zero-Overlap, chuẩn >= 11.5px.
export const STUDIO_CSS = `
html,body{margin:0;background:#eef1f5;overflow:hidden}
#app{position:static}
.mono{font-family:'JetBrains Mono',ui-monospace,Consolas,monospace;font-variant-numeric:tabular-nums}
.vl{position:fixed;left:0;right:0;top:var(--bg-bar,54px);bottom:0;display:grid;grid-template-columns:minmax(0,1.16fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"tabs tabs" "stage paper" "guide guide";gap:9px;padding:8px clamp(8px,0.9vw,14px) 10px;box-sizing:border-box;font-family:var(--bg-font,'Be Vietnam Pro',system-ui,sans-serif);font-variant-numeric:tabular-nums;color:#16181d;-webkit-font-smoothing:antialiased}
.vl *{box-sizing:border-box}.vl button{font-family:inherit;cursor:pointer;transition:transform .12s,background .15s,border-color .15s}
.vl :is(a,button,input,select,[tabindex]):focus-visible{outline:2px solid #2563eb;outline-offset:2px}
.vl button:active:not(:disabled){transform:scale(.97)}
.vl-card{background:#fff;border-radius:16px;box-shadow:0 0 0 .5px rgba(15,23,42,.09),0 14px 32px -20px rgba(15,23,42,.38)}
.vl-tabs{grid-area:tabs;display:flex;align-items:center;gap:clamp(4px,0.42vw,6px);row-gap:5px;flex-wrap:wrap}
.vl-tab{height:clamp(34px,2.3vw,36px);padding:0 clamp(7px,0.7vw,11px) 0 4px;border-radius:999px;border:1px solid #dce1e8;background:#fff;display:inline-flex;align-items:center;gap:clamp(4px,0.42vw,6px);font-weight:600;font-size:clamp(11.5px,0.8vw,13px);color:#16181d;white-space:nowrap;flex:none}
.vl-tab:hover:not(.on){border-color:#94a3b8;background:#f8fafc}
.vl-tab b{width:clamp(22px,1.6vw,24px);height:clamp(22px,1.6vw,24px);border-radius:50%;background:#eef0f3;display:grid;place-items:center;font-size:11.5px;flex:none}
.vl-tab.on{background:#0f172a;border-color:#0f172a;color:#fff;box-shadow:0 6px 14px -8px rgba(15,23,42,.6)}.vl-tab.on b{background:#ea580c;color:#fff}.vl-tab.done:not(.on) b{background:#16a34a;color:#fff}
.vl-tools{margin-left:auto;display:flex;align-items:center;gap:clamp(4px,0.38vw,6px);flex-wrap:wrap}
.vl-seg{display:inline-flex;border:1px solid #d9dde3;border-radius:999px;overflow:hidden;background:#fff}
.vl-seg button{height:clamp(31px,2.15vw,33px);padding:0 clamp(7px,0.65vw,10px);border:0;background:transparent;font-size:clamp(11.5px,0.76vw,12px);font-weight:600;color:#334155;white-space:nowrap}
.vl-seg button.on{background:#0f172a;color:#fff}
.vl-util{height:clamp(32px,2.2vw,34px);padding:0 clamp(7px,0.65vw,10px);border-radius:999px;border:1px solid #d9dde3;background:#fff;font-size:clamp(11.5px,0.76vw,12px);font-weight:600;color:#1e293b;display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.vl-util:hover{border-color:#94a3b8;background:#f8fafc}.vl-util.on{background:#eef2ff;border-color:#818cf8;color:#3730a3}
.vl-util.warn{background:#fff7ed;border-color:#f97316;color:#9a3412}.vl-util.eco.on{background:#dcfce7;border-color:#22c55e;color:#166534}
.vl-stage{grid-area:stage;position:relative;overflow:hidden;min-height:280px}
.vl-stage canvas{position:absolute;inset:0;width:100%!important;height:100%!important;touch-action:none;cursor:grab;outline:none}
.vl-stage canvas.drag{cursor:grabbing}.vl-stage canvas.grip{cursor:ns-resize}
.vl-banner{position:absolute;left:12px;right:12px;top:10px;padding:6px 12px;border-radius:11px;background:rgba(255,255,255,.92);backdrop-filter:blur(8px);border:1px solid rgba(15,23,42,.1);box-shadow:0 4px 16px -10px rgba(15,23,42,.25);pointer-events:none;z-index:5;display:flex;flex-direction:column;gap:2px}
.vl-banner b{font-size:12px;font-weight:700;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vl-banner span{font-size:11.5px;color:#475569;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vl-banner.on{border-color:#f97316;background:rgba(255,247,237,.95)}.vl-banner.on b{color:#c2410c}
.vl-banner.bad{border-color:#ef4444;background:rgba(254,242,242,.96)}.vl-banner.bad b,.vl-banner.bad span{color:#991b1b}
.vl-call-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
.vl-call{position:absolute;z-index:4;text-align:left;padding:3px 7px;border-radius:7px;border:.5px solid rgba(15,23,42,.16);background:rgba(255,255,255,.92);backdrop-filter:blur(6px);box-shadow:0 2px 8px -4px rgba(15,23,42,.28);max-width:194px}
.vl-call:hover{border-color:#0284c7;background:#fff}
.vl-call b{display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:178px}
.vl-call b i{width:5px;height:5px;border-radius:50%;background:#475569;flex:none}
.vl-call .s{display:block;font-size:11.5px;color:#64748b;padding-left:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:178px}
.vl-call.on{border-color:#ea580c}.vl-call.on b i{background:#ea580c}.vl-call.on .s{color:#c2410c;font-weight:600}
.vl-call.ok{border-color:#16a34a}.vl-call.ok b i{background:#16a34a}.vl-call.ok .s{color:#15803d;font-weight:600}
.vl-call.bad{border-color:#dc2626;background:rgba(254,242,242,.96)}.vl-call.bad b i{background:#dc2626}.vl-call.bad b,.vl-call.bad .s{color:#b91c1c;font-weight:700}
.vl-call.hi{outline:2px solid #0284c7;outline-offset:1px}
.vl-stage.compact-call .vl-call{max-width:144px;padding:2px 6px}
.vl-stage.compact-call .vl-call b,.vl-stage.compact-call .vl-call .s{max-width:130px}
.vl-stbar{position:absolute;left:10px;bottom:10px;display:flex;gap:4px;flex-wrap:nowrap;z-index:5;pointer-events:auto;max-width:calc(100% - 20px);overflow-x:auto;scrollbar-width:none}
.vl-stbar::-webkit-scrollbar{display:none}
.vl-chip{height:28px;padding:0 8px;border-radius:999px;border:1px solid rgba(15,23,42,.15);background:rgba(255,255,255,.94);backdrop-filter:blur(8px);font-weight:600;font-size:11.5px;color:#16181d;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;flex:none}
.vl-chip.on{background:#0f172a;color:#fff;border-color:#0f172a}
.vl-insp{position:absolute;right:54px;top:62px;width:min(296px,calc(100% - 68px));padding:10px 12px;border-radius:14px;background:rgba(15,23,42,.95);backdrop-filter:blur(10px);border:1px solid rgba(56,189,248,.5);color:#f8fafc;box-shadow:0 16px 34px -14px rgba(0,0,0,.6);z-index:6;display:none}
.vl-insp.on{display:block}
.vl-insp-h{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px}
.vl-insp-h span{font-size:11.5px;font-weight:700;padding:2px 7px;border-radius:999px;background:rgba(14,165,233,.25);color:#7dd3fc}
.vl-insp-x{width:22px;height:22px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font-size:13px;font-weight:700;display:grid;place-items:center}
.vl-insp h4{margin:0 0 4px;font-size:13.5px;color:#fff}.vl-insp p{margin:0;font-size:12px;line-height:1.45;color:#cbd5e1}
.vl-zc{position:absolute;right:10px;top:52%;transform:translateY(-50%);display:flex;flex-direction:column;gap:6px;z-index:6}
.vl-zb{width:36px;height:36px;padding:0;border-radius:50%;border:1px solid rgba(15,23,42,.15);background:rgba(255,255,255,.95);box-shadow:0 6px 16px -8px rgba(15,23,42,.45);font:700 16px/1 inherit;color:#16181d;display:grid;place-items:center}
.vl-zb.on{background:#0f172a;color:#fff}
.vl-toast{position:absolute;left:50%;top:62px;transform:translateX(-50%);max-width:min(520px,calc(100% - 24px));padding:8px 14px;border-radius:12px;background:#0f172a;color:#fff;font-size:12.5px;font-weight:600;opacity:0;transition:opacity .2s;pointer-events:none;text-align:center;z-index:7}
.vl-toast.on{opacity:1}.vl-toast.ok{background:#15803d}.vl-toast.bad{background:#b91c1c}
.vl-paper{grid-area:paper;display:flex;flex-direction:column;min-height:0;overflow:hidden}
.vl-ph{display:flex;align-items:center;gap:5px;padding:8px 12px;border-bottom:1px solid #eef0f3;flex-wrap:wrap}
.vl-ph h3{margin:0 auto 0 2px;font-size:13.6px;font-weight:700}
.vl-tg{height:30px;padding:0 10px;border-radius:999px;border:1px solid #e2e5ea;background:#fff;font-size:11.6px;font-weight:600;color:#16181d}
.vl-tg.on{background:#0f172a;border-color:#0f172a;color:#fff}
.vl-pbody{flex:1;min-height:0;display:flex;flex-direction:column;padding:9px 12px;overflow:auto;background:#fbfbfc;gap:8px}
.vl-pbody>*{flex-shrink:0}
.vl-svg{width:100%;height:auto;border-radius:10px;border:1px solid #e2e8f0;background:#fffdf8;display:block;flex-shrink:0}
.vl-metrics{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.vl-metrics>div{padding:7px 10px;border-radius:10px;background:#fff;border:1px solid #e2e8f0}
.vl-metrics small{display:block;font-size:11.5px;font-weight:700;color:#475569}.vl-metrics b{display:block;margin-top:2px;font-size:12.4px}
.vl-metrics .hi b{color:#ea580c}
.vl-tbl{width:100%;border-collapse:collapse;font-size:11.6px;background:#fff;border-radius:8px;overflow:hidden;border:1px solid #e2e8f0}
.vl-tbl th,.vl-tbl td{padding:5px 8px;border-bottom:1px solid #eef2f6;text-align:left}
.vl-tbl th{background:#f1f5f9;font-weight:700;color:#1e293b}
.vl-mini{height:29px;padding:0 10px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;font-size:11.5px;font-weight:600;color:#1e293b}
.vl-mini.on{background:#0f172a;color:#fff;border-color:#0f172a}.vl-mini.bad{background:#fef2f2;border-color:#ef4444;color:#b91c1c}
.vl-modebar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;padding:4px;border-radius:12px;background:#e2e8f0;border:1px solid #cbd5e1}
.vl-modebar button{height:31px;padding:0 7px;border:0;border-radius:8px;background:transparent;font-size:11.5px;font-weight:700;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vl-modebar button:hover:not(.on){background:rgba(255,255,255,.65);color:#0f172a}
.vl-modebar button.on{background:#0f172a;color:#fff;box-shadow:0 4px 10px -4px rgba(15,23,42,.55)}
.vl-phases{display:flex;gap:4px;flex-wrap:wrap}
.vl-phbtn{height:25px;padding:0 8px;border-radius:999px;border:1px solid #dbe2ea;background:#f8fafc;font-size:11.5px;font-weight:700;color:#475569}
.vl-phbtn.on{background:#fff7ed;border-color:#f97316;color:#c2410c}
.vl-guide{grid-area:guide;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr) auto;gap:10px 14px;padding:9px 14px;align-items:center;max-height:29svh;overflow:auto}
.vl-do{padding:5px 10px;border-radius:10px;background:linear-gradient(90deg,#fffbeb,#fef3c7);border:1px solid #fcd34d;color:#78350f;font-size:12px;font-weight:600;display:flex;align-items:center;gap:8px;margin-bottom:4px}
.vl-do b{flex:none;padding:2px 8px;border-radius:999px;background:#d97706;color:#fff;font-size:11.5px}
.vl-gt{margin:2px 0;font-size:15.5px;font-weight:700;line-height:1.24}.vl-gb{margin:0;font-size:12.4px;line-height:1.4;color:#3f4652}
.vl-diag{padding:7px 10px;border-radius:12px;border:1px solid #c7d2fe;background:linear-gradient(180deg,#eef2ff,#fff)}
.vl-diag-q{font-size:11.8px;font-weight:700;color:#1e1b4b;margin-bottom:4px;line-height:1.32}
.vl-dopts{display:flex;flex-direction:column;gap:4px}
.vl-dopt{text-align:left;padding:5px 8px;border-radius:8px;border:1px solid #d9dde3;background:#fff;font-size:11.5px;color:#1e293b;line-height:1.3}
.vl-dopt.ok{background:#f0fdf4;border-color:#22c55e;color:#166534;font-weight:600}.vl-dopt.bad{background:#fef2f2;border-color:#ef4444;color:#991b1b}
.vl-ctrls{display:flex;flex-direction:column;gap:5px;min-width:288px}
.vl-slrow{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;background:#f8fafc;border:1px solid #e2e8f0;padding:3px 9px;border-radius:999px}
.vl-slrow input{flex:1;min-width:65px;cursor:pointer}.vl-slrow b{min-width:50px;text-align:right;color:#ea580c;font-size:11.5px}
.vl-acts{display:flex;gap:5px;flex-wrap:wrap}
.vl-btn{height:34px;padding:0 12px;border-radius:999px;border:1px solid #d9dde3;background:#fff;font-size:12.4px;font-weight:600;color:#16181d;display:inline-flex;align-items:center;gap:5px}
.vl-btn.pri{background:#0f172a;border-color:#0f172a;color:#fff}
.vl-modal{position:fixed;inset:0;z-index:9998;background:rgba(15,23,42,.52);display:none;place-items:center;padding:16px}.vl-modal.on{display:grid}
.vl-mcard{background:#fff;border-radius:18px;padding:20px 24px;max-width:560px;width:100%;box-shadow:0 24px 60px -20px rgba(0,0,0,.45)}
@media (min-width:901px){
  .vl.l-3d{grid-template-columns:minmax(0,1fr);grid-template-areas:"tabs" "stage" "guide"}.vl.l-3d .vl-paper{display:none}
  .vl.l-a4{grid-template-columns:minmax(0,1fr);grid-template-areas:"tabs" "paper" "guide"}.vl.l-a4 .vl-stage{display:none}
}
@media (min-width:1000px) and (max-height:780px){
  .vl{grid-template-columns:minmax(0,1.08fr) minmax(0,1fr) 334px;grid-template-rows:auto minmax(0,1fr);grid-template-areas:"tabs tabs tabs" "stage paper guide"}
  .vl.l-3d{grid-template-columns:minmax(0,1fr) 334px;grid-template-areas:"tabs tabs" "stage guide"}
  .vl.l-a4{grid-template-columns:minmax(0,1fr) 334px;grid-template-areas:"tabs tabs" "paper guide"}
  .vl-guide{max-height:none;grid-template-columns:minmax(0,1fr);align-content:start;padding:10px 12px}
}
@media (max-width:900px){
  html,body{overflow:auto!important}.vl{position:relative;top:auto;bottom:auto;grid-template-columns:minmax(0,1fr);grid-template-rows:auto 54svh auto auto;grid-template-areas:"tabs" "stage" "paper" "guide";padding:calc(var(--bg-bar,48px) + 8px) 10px calc(84px + env(safe-area-inset-bottom))}
  .vl-guide{grid-template-columns:minmax(0,1fr);max-height:none}
}
html[data-chieu] .vl-gb,html[data-chieu] .vl-dopt{font-size:15px;color:#000}html[data-chieu] .vl-gt{font-size:20px;color:#000}html[data-chieu] .vl-tab,html[data-chieu] .vl-util,html[data-chieu] .vl-chip,html[data-chieu] .vl-tg{font-size:13.2px;border-color:#475569}
`;