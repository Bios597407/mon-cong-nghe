// Hệ thống CSS Split-Studio chuẩn Industrial Materials Lab: Số liệu JetBrains Mono, Thẻ 3D Inspector nổi, Thanh Mốc Pha & Sơ đồ cây.
export const STUDIO_CSS = `
html,body{margin:0;background:#eef1f5;overflow:hidden}
#app{position:static}
.mono{font-family:'JetBrains Mono',ui-monospace,Consolas,monospace;font-variant-numeric:tabular-nums}
.vl{position:fixed;left:0;right:0;top:var(--bg-bar,54px);bottom:0;display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"tabs tabs" "stage paper" "guide guide";gap:10px;padding:10px 14px 12px;box-sizing:border-box;font-family:var(--bg-font,'Be Vietnam Pro',system-ui,sans-serif);font-variant-numeric:tabular-nums;color:#16181d;-webkit-font-smoothing:antialiased}
.vl *{box-sizing:border-box}.vl button{font-family:inherit;cursor:pointer;transition:transform .12s,background .15s,border-color .15s,box-shadow .15s}
.vl :is(a,button,input,select,[tabindex]):focus-visible{outline:2px solid #2563eb;outline-offset:2px}
.vl button:active:not(:disabled){transform:scale(.97)}
.vl-card{background:#fff;border-radius:16px;box-shadow:0 0 0 .5px rgba(15,23,42,.09),0 14px 32px -20px rgba(15,23,42,.38)}
.vl-tabs{grid-area:tabs;display:flex;align-items:center;gap:clamp(4px,0.42vw,6px);row-gap:5px;flex-wrap:wrap}
.vl-tab{height:clamp(34px,2.35vw,36px);padding:0 clamp(7px,0.75vw,11px) 0 4px;border-radius:999px;border:1px solid #dce1e8;background:#fff;display:inline-flex;align-items:center;gap:clamp(4px,0.45vw,6px);font-weight:600;font-size:clamp(11.5px,0.82vw,13px);color:#16181d;white-space:nowrap;flex:none}
.vl-tab:hover:not(.on){border-color:#94a3b8;background:#f8fafc}
.vl-tab b{width:25px;height:25px;border-radius:50%;background:#eef0f3;display:grid;place-items:center;font-size:12px}
.vl-tab.on{background:#0f172a;border-color:#0f172a;color:#fff;box-shadow:0 6px 14px -8px rgba(15,23,42,.6)}.vl-tab.on b{background:#f97316;color:#fff}.vl-tab.done:not(.on) b{background:#16a34a;color:#fff}
.vl-tools{margin-left:auto;display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.vl-seg{display:inline-flex;border:1px solid #d9dde3;border-radius:999px;overflow:hidden;background:#fff}
.vl-seg button{height:clamp(31px,2.2vw,33px);padding:0 clamp(7px,0.7vw,10px);border:0;background:transparent;font-size:clamp(11.5px,0.78vw,12px);font-weight:600;color:#334155;white-space:nowrap}
.vl-seg button.on{background:#0f172a;color:#fff}
.vl-util{height:clamp(32px,2.25vw,34px);padding:0 clamp(7px,0.7vw,10px);border-radius:999px;border:1px solid #d9dde3;background:#fff;font-size:clamp(11.5px,0.78vw,12px);font-weight:600;color:#1e293b;display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.vl-util:hover{border-color:#94a3b8;background:#f8fafc}
.vl-util.on{background:#eef2ff;border-color:#818cf8;color:#3730a3}
.vl-util.twin.on{background:#fff7ed;border-color:#f97316;color:#9a3412}
.vl-util.mys.on{background:#fef2f2;border-color:#ef4444;color:#991b1b}
.vl-util.eco.on{background:#dcfce7;border-color:#22c55e;color:#166534}
.vl-stage{grid-area:stage;position:relative;overflow:hidden;min-height:260px}
.vl-stage canvas{position:absolute;inset:0;width:100%!important;height:100%!important;touch-action:none;cursor:grab;outline:none}
.vl-stage canvas.drag{cursor:grabbing}.vl-stage canvas.grip{cursor:ns-resize}
.vl-ov{position:absolute;left:10px;right:52px;display:flex;gap:4px;flex-wrap:wrap;pointer-events:none;z-index:3}
.vl-ov.tl{top:8px}.vl-ov.bl{bottom:10px}.vl-ov>*{pointer-events:auto}
.vl-chip{height:29px;padding:0 10px;border-radius:999px;border:1px solid rgba(15,23,42,.15);background:rgba(255,255,255,.94);backdrop-filter:blur(8px);font-weight:600;font-size:12px;color:#16181d;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.vl-chip:hover:not(.on){background:#fff;border-color:#64748b}
.vl-chip.on{background:#0f172a;color:#fff;border-color:#0f172a}.vl-chip.b{border-color:#3b82f6;background:rgba(239,246,255,.95);color:#1e3a8a}
.vl-chip .dot{width:8px;height:8px;border-radius:50%;flex:none}
.vl-insp{position:absolute;right:54px;top:72px;width:min(305px,calc(100% - 66px));padding:10px 12px;border-radius:14px;background:rgba(15,23,42,.93);backdrop-filter:blur(10px);border:1px solid rgba(56,189,248,.45);color:#f8fafc;box-shadow:0 16px 34px -14px rgba(0,0,0,.6);z-index:5;display:none}
.vl-insp.on{display:block;animation:vlPop .18s ease-out}
@keyframes vlPop{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
.vl-insp-h{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px}
.vl-insp-h span{font-size:11.5px;font-weight:700;padding:2px 7px;border-radius:999px;background:rgba(14,165,233,.25);color:#7dd3fc}
.vl-insp-x{width:22px;height:22px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font-size:13px;font-weight:700;display:grid;place-items:center}
.vl-insp h4{margin:0 0 4px;font-size:13.5px;color:#fff}.vl-insp p{margin:0;font-size:11.8px;line-height:1.45;color:#cbd5e1}
.vl-pin{position:absolute;left:10px;bottom:44px;max-width:min(520px,calc(100% - 64px));padding:5px 10px;border-radius:10px;background:rgba(15,23,42,.82);backdrop-filter:blur(6px);color:#f8fafc;font-size:11.6px;font-weight:500;display:inline-flex;align-items:center;gap:7px;pointer-events:none;z-index:3}
.vl-pin i{flex:none;width:18px;height:18px;border-radius:50%;background:#f59e0b;color:#0f172a;font-style:normal;font-weight:800;font-size:11.5px;display:grid;place-items:center}
.vl-zc{position:absolute;right:10px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:6px;z-index:4}
.vl-zb{width:36px;height:36px;padding:0;border-radius:50%;border:1px solid rgba(15,23,42,.15);background:rgba(255,255,255,.96);box-shadow:0 6px 16px -8px rgba(15,23,42,.45);font:700 17px/1 inherit;color:#16181d;display:grid;place-items:center}
.vl-zb.on{background:#0f172a;color:#fff}
.vl-coach{position:absolute;pointer-events:none;padding:5px 10px;border-radius:10px;background:#ea580c;color:#fff;font-size:12px;font-weight:700;white-space:nowrap;transform:translate(-50%,-135%);box-shadow:0 8px 20px -10px rgba(0,0,0,.55);animation:vlBob 1.4s ease-in-out infinite;z-index:4;display:none}
.vl-coach:after{content:'';position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#ea580c}
@keyframes vlBob{50%{transform:translate(-50%,-155%)}}
.vl-toast{position:absolute;left:50%;top:64px;transform:translateX(-50%) translateY(6px);max-width:min(540px,calc(100% - 24px));padding:8px 15px;border-radius:12px;background:#0f172a;color:#fff;font-size:13px;font-weight:600;opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;text-align:center;z-index:6}
.vl-toast.on{opacity:1;transform:translateX(-50%)}.vl-toast.ok{background:#15803d}.vl-toast.bad{background:#b91c1c}
.vl-paper{grid-area:paper;display:flex;flex-direction:column;min-height:0;overflow:hidden}
.vl-ph{display:flex;align-items:center;gap:5px;padding:8px 12px;border-bottom:1px solid #eef0f3;flex-wrap:wrap}
.vl-ph h3{margin:0 auto 0 2px;font-size:13.6px;font-weight:700}
.vl-tg{height:28px;padding:0 9px;border-radius:999px;border:1px solid #e2e5ea;background:#fff;font-size:11.6px;font-weight:600;color:#16181d}
.vl-tg.on{background:#0f172a;border-color:#0f172a;color:#fff}
.vl-pbody{flex:1;min-height:0;display:flex;flex-direction:column;padding:9px 12px;overflow:auto;background:#fbfbfc;gap:7px}
.vl-svg{width:100%;height:auto;max-height:100%;border-radius:10px;border:1px solid #e2e8f0;background:#fffdf8;display:block}
.vl-tnode:hover rect{stroke:#0f172a;stroke-width:2.2}
.vl-metrics{display:grid;grid-template-columns:1.15fr 1fr;gap:8px}
.vl-metrics>div{padding:7px 10px;border-radius:10px;background:#fff;border:1px solid #e2e8f0}
.vl-metrics small{display:block;font-size:11.5px;font-weight:700;color:#475569}.vl-metrics b{display:block;margin-top:2px;font-size:12.6px}
.vl-metrics .hi b{color:#ea580c}
.vl-cmpbar{display:flex;flex-wrap:wrap;align-items:center;gap:4px;padding-top:2px;font-size:11.5px;color:#475569;font-weight:600}
.vl-mini{height:27px;padding:0 9px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;font-size:11.5px;font-weight:600;color:#1e293b}
.vl-mini.on{background:#0f172a;color:#fff;border-color:#0f172a}.vl-mini.pri{background:#2563eb;color:#fff;border-color:#2563eb}
.vl-phases{display:flex;gap:3px;flex-wrap:wrap}
.vl-phbtn{height:24px;padding:0 8px;border-radius:999px;border:1px solid #dbe2ea;background:#f8fafc;font-size:11.5px;font-weight:700;color:#475569}
.vl-phbtn.on{background:#fff7ed;border-color:#f97316;color:#c2410c}
.vl-sheet{display:flex;flex-direction:column;gap:5px;flex:1}
.vl-sheet h3{margin:4px 0 2px;font-size:15.2px}.vl-chhead{display:flex;justify-content:space-between;align-items:center;font-size:11.6px;font-weight:700;color:#475569}
.vl-chreq{margin:0 0 4px;font-size:12.6px;color:#334155;line-height:1.42}
.vl-chgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:5px}
.vl-chopt{height:33px;padding:0 8px;border-radius:10px;border:1px solid #d9dde3;background:#fff;font-size:11.8px;font-weight:600;display:flex;align-items:center;gap:5px;color:#16181d}
.vl-chopt i{width:8px;height:8px;border-radius:50%;flex:none}.vl-chopt.ok{background:#f0fdf4;border-color:#22c55e;color:#166534}.vl-chopt.bad{background:#fef2f2;border-color:#ef4444;color:#991b1b}
.vl-fb{margin-top:4px;padding:8px 10px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12.4px;line-height:1.42;color:#334155}
.vl-fb.ok{background:#f0fdf4;border-color:#bbf7d0;color:#166534}.vl-fb.bad{background:#fef2f2;border-color:#fecaca;color:#991b1b}
.vl-printbox{margin-top:auto;padding-top:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px dashed #cbd5e1;font-size:12px;color:#475569}
.vl-guide{grid-area:guide;display:grid;grid-template-columns:minmax(0,1.18fr) minmax(0,1fr) auto;gap:10px 14px;padding:9px 14px;align-items:center;max-height:29svh;overflow:auto}
.vl-do{padding:5px 10px;border-radius:10px;background:linear-gradient(90deg,#fffbeb,#fef3c7);border:1px solid #fcd34d;color:#78350f;font-size:12.6px;font-weight:600;display:flex;align-items:center;gap:8px;margin-bottom:4px}
.vl-do b{flex:none;padding:2px 8px;border-radius:999px;background:#d97706;color:#fff;font-size:11.5px}
.vl-gt{margin:2px 0;font-size:16px;font-weight:700;line-height:1.24}.vl-gb{margin:0;font-size:12.8px;line-height:1.42;color:#3f4652}
.vl-diag{padding:7px 10px;border-radius:12px;border:1px solid #c7d2fe;background:linear-gradient(180deg,#eef2ff,#fff)}
.vl-diag-q{font-size:12.2px;font-weight:700;color:#1e1b4b;margin-bottom:4px;line-height:1.34}
.vl-dopts{display:flex;flex-direction:column;gap:4px}
.vl-dopt{text-align:left;padding:5px 8px;border-radius:8px;border:1px solid #d9dde3;background:#fff;font-size:11.8px;color:#1e293b;line-height:1.28}
.vl-dopt.ok{background:#f0fdf4;border-color:#22c55e;color:#166534;font-weight:600}.vl-dopt.bad{background:#fef2f2;border-color:#ef4444;color:#991b1b}
.vl-ctrls{display:flex;flex-direction:column;gap:5px;min-width:296px}
.vl-slrow{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;background:#f8fafc;border:1px solid #e2e8f0;padding:3px 9px;border-radius:999px}
.vl-slrow input{flex:1;min-width:65px;cursor:pointer}.vl-slrow b{min-width:48px;text-align:right;color:#ea580c;font-size:11.5px}
.vl-acts{display:flex;gap:5px;flex-wrap:wrap}
.vl-btn{height:34px;padding:0 11px;border-radius:999px;border:1px solid #d9dde3;background:#fff;font-size:12.5px;font-weight:600;color:#16181d;display:inline-flex;align-items:center;gap:5px}
.vl-btn.pri{background:#0f172a;border-color:#0f172a;color:#fff}.vl-btn.on{background:#eef2ff;border-color:#818cf8;color:#3730a3}
.vl-modal{position:fixed;inset:0;z-index:9998;background:rgba(15,23,42,.52);display:none;place-items:center;padding:16px}.vl-modal.on{display:grid}
.vl-mcard{background:#fff;border-radius:18px;padding:20px 24px;max-width:560px;width:100%;box-shadow:0 24px 60px -20px rgba(0,0,0,.45)}
@media (min-width:901px){
  .vl.l-3d{grid-template-columns:minmax(0,1fr);grid-template-areas:"tabs" "stage" "guide"}.vl.l-3d .vl-paper{display:none}
  .vl.l-a4{grid-template-columns:minmax(0,1fr);grid-template-areas:"tabs" "paper" "guide"}.vl.l-a4 .vl-stage{display:none}
}
@media (min-width:1000px) and (max-height:780px){
  .vl{grid-template-columns:minmax(0,1.06fr) minmax(0,1fr) 340px;grid-template-rows:auto minmax(0,1fr);grid-template-areas:"tabs tabs tabs" "stage paper guide"}
  .vl.l-3d{grid-template-columns:minmax(0,1fr) 340px;grid-template-areas:"tabs tabs" "stage guide"}
  .vl.l-a4{grid-template-columns:minmax(0,1fr) 340px;grid-template-areas:"tabs tabs" "paper guide"}
  .vl-guide{max-height:none;grid-template-columns:minmax(0,1fr);align-content:start;padding:10px 12px}
}
@media (max-width:900px){
  html,body{overflow:auto!important}.vl{position:relative;top:auto;bottom:auto;grid-template-columns:minmax(0,1fr);grid-template-rows:auto 54svh auto auto;grid-template-areas:"tabs" "stage" "paper" "guide";padding:calc(var(--bg-bar,48px) + 8px) 10px calc(84px + env(safe-area-inset-bottom))}
  .vl-guide{grid-template-columns:minmax(0,1fr);max-height:none}
}
html[data-chieu] .vl-gb,html[data-chieu] .vl-dopt{font-size:15.5px;color:#000}html[data-chieu] .vl-gt{font-size:21px;color:#000}html[data-chieu] .vl-tab,html[data-chieu] .vl-util,html[data-chieu] .vl-chip,html[data-chieu] .vl-tg{font-size:13.5px;border-color:#475569}html[data-chieu] .vl-metrics b{font-size:14.5px}
`;
