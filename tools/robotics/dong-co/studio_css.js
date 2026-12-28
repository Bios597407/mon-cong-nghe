import {CALLOUT_CSS} from '../kit/callouts_ui.js';

export const STUDIO_CSS = CALLOUT_CSS + `
*{box-sizing:border-box}
html,body{margin:0;height:100%;background:var(--bg-canvas,#f4f2ee);color:var(--bg-ink,#18202c);font-family:var(--bg-font,'Be Vietnam Pro',system-ui,sans-serif);font-size:14px;line-height:1.45;overflow:hidden}
#app{position:static}
.vl{position:fixed;left:0;right:0;top:var(--bg-bar,56px);bottom:0;display:grid;grid-template-rows:46px minmax(0,1fr)}
.vl-top{display:flex;align-items:center;gap:6px;padding:0 12px;background:var(--bg-surface,#fff);border-bottom:1px solid var(--bg-line,#dcd6cc);z-index:20;overflow:hidden}
.vl-brand{display:flex;align-items:center;gap:7px;font-weight:800;font-size:13.5px;white-space:nowrap;color:var(--bg-ink)}
.vl-brand .vl-dot{width:9px;height:9px;border-radius:50%;background:var(--bg-accent,#e3562a);flex:none}
.vl-tabs{display:flex;align-items:center;gap:4px;overflow-x:auto;scrollbar-width:none}
.vl-tab{border:1px solid transparent;background:transparent;color:var(--bg-muted,#526074);border-radius:8px;padding:6px 10px;min-height:36px;font:600 12.5px/1.1 inherit;cursor:pointer;white-space:nowrap;transition:.14s}
.vl-tab:hover{background:#f1ede6;color:var(--bg-ink)}
.vl-tab[aria-selected="true"]{background:#18202c;color:#fff;border-color:#18202c}
.vl-tools{margin-left:auto;display:flex;align-items:center;gap:6px;flex:none}
.vl-util{border:1px solid var(--bg-line,#dcd6cc);background:#fff;color:var(--bg-ink);border-radius:8px;padding:5px 10px;min-height:36px;font:600 12.5px/1.1 inherit;cursor:pointer;white-space:nowrap}
.vl-util[aria-pressed="true"]{background:#18202c;color:#fff;border-color:#18202c}
.vl-main{display:grid;grid-template-columns:minmax(0,1fr) minmax(380px,430px);min-height:0;overflow:hidden}
.vl-stage{position:relative;min-width:0;min-height:0;background:linear-gradient(180deg,#ebe7df 0%,#e2ddd3 100%);overflow:hidden}
.vl-stage canvas{display:block;width:100%;height:100%;cursor:grab}
.vl-stage canvas:active{cursor:grabbing}.vl-stage canvas.grip{cursor:ew-resize}
.vl-paper{display:flex;flex-direction:column;min-height:0;background:#faf8f4;border-left:1px solid var(--bg-line,#dcd6cc);overflow:hidden}
.vl-guide{flex:0 0 auto;background:#fff;border-bottom:1px solid var(--bg-line);padding:10px 12px 9px}
.vl-ghead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
.vl-gsteps{display:flex;gap:4px;align-items:center}
.vl-gdot{min-width:28px;height:28px;border-radius:7px;border:1px solid var(--bg-line);background:#f7f5f0;font:700 12px/1 inherit;color:var(--bg-muted);cursor:pointer;padding:0 6px}
.vl-gdot.on{background:#18202c;color:#fff;border-color:#18202c}
.vl-gdot.ok{border-color:#15803d;color:#15803d;background:#edf9f0}
.vl-gtitle{font-size:14px;font-weight:800;color:var(--bg-ink);margin:0 0 3px}
.vl-gbody{font-size:12.5px;color:#334155;margin:0 0 7px;line-height:1.45}
.vl-play{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-bottom:7px}
.vl-pbtn{border:1px solid var(--bg-line);background:#f7f5f0;color:var(--bg-ink);border-radius:8px;padding:5px 7px;min-height:36px;font:700 11.8px/1 inherit;cursor:pointer;white-space:nowrap}
.vl-pbtn.pri{background:#e3562a;border-color:#e3562a;color:#fff}
.vl-pbtn.on{background:#18202c;border-color:#18202c;color:#fff}
.vl-gquiz{background:#f7f5f0;border:1px solid #e4ded4;border-radius:8px;padding:7px 9px;margin-bottom:7px}
.vl-gq-q{font-size:12px;font-weight:700;margin-bottom:5px;color:var(--bg-ink)}
.vl-gq-opts{display:flex;flex-wrap:wrap;gap:5px}
.vl-gq-btn{border:1px solid #d5cec2;background:#fff;border-radius:7px;padding:4px 8px;min-height:32px;font:600 12px/1.2 inherit;cursor:pointer;color:#1e293b}
.vl-gq-btn.ok{background:#e6f6ec;border-color:#15803d;color:#14532d}
.vl-gq-btn.bad{background:#fdecec;border-color:#b91c1c;color:#7f1d1d}
.vl-gmsg{font-size:12px;color:#0f5132;margin-top:4px;font-weight:600}
.vl-pbody{flex:1 1 auto;min-height:0;overflow-y:auto;padding:10px 12px 14px;display:flex;flex-direction:column;gap:9px}
.eng-card{background:#fff;border:1px solid var(--bg-line);border-radius:10px;padding:9px 10px}
.eng-ctitle{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;font-weight:800;letter-spacing:.03em;text-transform:uppercase;color:#475569;margin-bottom:6px}
.eng-cockpit{display:grid;grid-template-columns:148px minmax(0,1fr);gap:10px;align-items:center}
.eng-kpis{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.eng-kpi{background:#f7f5f0;border:1px solid #e8e2d8;border-radius:7px;padding:5px 7px}
.eng-kpi span{display:block;font-size:11.5px;color:#526074;font-weight:600}
.eng-kpi strong{display:block;font:800 13px/1.25 'JetBrains Mono',monospace;color:var(--bg-ink)}
.eng-charts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.eng-svg{display:block;width:100%;height:auto}
.eng-sysgrid{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.eng-sysbtn{text-align:left;border:1px solid var(--bg-line);background:#faf8f4;border-radius:8px;padding:7px 8px;cursor:pointer;min-height:36px;font:inherit}
.eng-sysbtn strong{display:block;font-size:12.5px;color:var(--bg-ink)}
.eng-sysbtn span{display:block;font-size:11.5px;color:#526074}
.eng-sysbtn.on{background:#18202c;border-color:#18202c;color:#fff}
.eng-sysbtn.on strong,.eng-sysbtn.on span{color:#fff}
.eng-rows{display:flex;flex-direction:column;gap:4px}
.eng-row{display:flex;justify-content:space-between;gap:8px;font-size:12px;border-bottom:1px dashed #e5dfd5;padding-bottom:3px}
.eng-row span{color:#526074}
.eng-row strong{font:700 12px/1.3 'JetBrains Mono',monospace;color:var(--bg-ink);text-align:right}
.eng-qitem{border:1px solid #e5dfd5;border-radius:8px;padding:8px 9px;background:#fcfbf8;margin-bottom:7px}
.eng-qitem h4{margin:0 0 4px;font-size:13px;font-weight:800}
.eng-qitem p{margin:0 0 6px;font-size:12px;color:#475569}
.eng-ten{display:none;margin:0 0 10px;font-size:13px}
.eng-qans{display:none;margin-top:6px;padding-top:6px;border-top:1px dashed #d8d0c4;font-size:12px;color:#0f5132;font-weight:600}
.eng-qitem.open .eng-qans{display:block}
.vl-slgrid{display:flex;flex-direction:column;gap:6px;margin-top:4px}
.vl-slrow{display:grid;grid-template-columns:104px minmax(0,1fr) 74px;align-items:center;gap:8px;font-size:12px}
.vl-slrow span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600;color:#334155;min-width:96px}
.vl-slrow input[type=range]{width:100%;accent-color:#e3562a;height:22px;cursor:pointer}
.vl-slrow output{flex:none;min-width:68px;font:700 12px/1 'JetBrains Mono',monospace;text-align:right;color:#18202c}
.vl-help-ov{position:fixed;inset:0;background:rgba(15,23,42,.52);z-index:60;display:none;align-items:center;justify-content:center;padding:16px}
.vl-help-ov.on{display:flex}
.vl-help-box{background:#fff;border-radius:12px;max-width:460px;width:100%;padding:16px 18px;box-shadow:0 20px 50px rgba(0,0,0,.25)}
body.lap .lapw{display:flex;position:fixed;top:calc(var(--bg-bar,56px) + 52px);left:auto!important;right:12px!important;bottom:14px;width:min(410px,calc(100vw - 24px))!important;z-index:30;border-radius:12px;box-shadow:0 18px 40px rgba(15,23,42,.22)}
body.lap .vl-paper{opacity:.1;pointer-events:none}
html[data-cinema] .vl{grid-template-rows:46px minmax(0,1fr)!important;grid-template-areas:none!important}
html[data-cinema] .vl-paper{display:none!important}
html[data-cinema] .vl-main{grid-template-columns:1fr!important}
html[data-chieu] .vl-guide .vl-gbody{display:none}
@media (max-width:1360px){.vl-brand{display:none}}
@media (min-width:901px) and (max-height:780px){
  .vl{grid-template-rows:44px minmax(0,1fr)}
  .vl-main{grid-template-columns:minmax(0,1fr) 395px}
  .vl-guide{padding:7px 10px 6px}
  .vl-paper{overflow-y:auto}.vl-pbody{flex:none;overflow:visible}
  .eng-cockpit{grid-template-columns:126px minmax(0,1fr)}
}
@media (max-width:900px){
  html,body{overflow:auto}
  .vl{position:static;margin-top:var(--bg-bar,48px);height:auto;min-height:calc(100vh - var(--bg-bar,48px));grid-template-rows:auto auto}
  .vl-top{flex-wrap:wrap;padding:6px 10px;height:auto;gap:5px}
  .vl-tabs,.vl-tools{flex-wrap:wrap;margin-left:0;width:100%}
  .vl-main{grid-template-columns:1fr;grid-template-rows:52vh auto}
  .vl-stage{min-height:330px}
  .vl-paper{border-left:0;border-top:1px solid var(--bg-line)}
  .eng-charts{grid-template-columns:1fr}
  body.lap .lapw{top:auto;left:8px!important;right:8px!important;bottom:8px;width:auto!important;height:46vh}
}
@media print{
  .vl-top,.vl-stage,.vl-guide,.vl-stbar,.vl-ov{display:none!important}
  .vl,.vl-main,.vl-paper,.vl-pbody{display:block!important;height:auto!important;overflow:visible!important;border:0!important}
  .eng-qans,.eng-ctitle .vl-pbtn{display:none!important}.eng-ten{display:block!important}
  .vl-gq-btn,.vl-gq-btn.ok,.vl-gq-btn.bad{background:#fff!important;border-color:#94a3b8!important;color:#111!important}
  .eng-qitem{break-inside:avoid}html,body{overflow:visible!important;height:auto!important}.vl{position:static!important}.bgs-bar,.bg-skip,.lapw,#arBar,#arOpen,#phimOpen,.vl-help-ov{display:none!important}
}
`;
