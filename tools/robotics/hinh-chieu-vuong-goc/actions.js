// Điều hướng 19 bước (enter) và bộ xử lý toàn bộ nút bấm / hành động (act).
import {mat3mul, ROT_X, ROT_Y} from './projector.js';
import {exportBinarySTL} from './import3d.js';
import {openPrintSheet} from './teacher.js';
import {ckey, parseKey} from './voxel.js';
import {CAD_BY_ID, CHALLENGES, SAMPLES, VIEW_NAME} from './models.js';
import {VK, DIR, STEPS, stepIdx, vn} from './curriculum_steps.js';
import {prepOf, bestCache, bestScore, saveProg} from './state.js';

export function createActions(ctx) {
  const {$, S, scene, sheet, canvas, toast, aud, ui} = ctx;

  function enter(i, fromShell = false) {
    i = Math.max(0, Math.min(STEPS.length - 1, i));
    const prev = STEPS[S.step];
    S.step = i; S.visited.add(i);
    const st = STEPS[i];
    S.sel = null; S.focus = null; S.quiz = null; ctx.setCoach(null);
    if (st.id !== 'in3d') S.slicer.playing = false;
    sheet.resetZoom();
    scene.highlight3(null); scene.setPlaneHighlight(null); scene.setGhost(null); scene.setTutor(null); scene.setSection3D(null); scene.setPrint3D(null);
    sheet.setFeedback(null);
    if (st.c <= 1 || st.id === 'trucdo' || st.id === 'tongket') {
      if (scene.mode !== 'cad' || !S.views) { scene.setCAD(CAD_BY_ID[S.cadId], prepOf(S.cadId), S.R); ctx.lq.computeCAD(); }
      S.dims = st.id === 'giong' || st.id === 'huong' || st.id === 'trucdo' ? true : S.dims && st.c === 1;
      S.guides = st.c === 1;
      S.xray = st.id === 'khuat' ? 0.55 : 0;
      if (st.id === 'hop') { S.reveal = {front: 0, top: 0, side: 0}; S.shone = {front: false, top: false, side: false}; S.unfoldGoal = 0; S.rays = false; scene.setView('hero'); }
      if (st.id === 'chieu') { S.reveal = {front: 0, top: 0, side: 0}; S.shone = {front: false, top: false, side: false}; S.unfoldGoal = 0; S.rays = true; scene.setView('hero'); }
      if (st.id === 'trai') { S.reveal = {front: 1, top: 1, side: 1}; S.rays = true; S.unfoldGoal = S.unfold > 45 ? 90 : 0; scene.setView('hero'); setTimeout(() => { if (S.step === i && S.unfold < 5) ctx.setCoach('Kéo tay nắm xuống', [0, -100, 108]); }, 700); }
      if (st.id === 'huong') { S.reveal = {front: 1, top: 1, side: 1}; S.unfoldGoal = 0; S.rays = true; scene.setView('hero'); bestScore(S.cadId).then(() => S.step === i && ctx.renderGuide()); }
      if (st.c === 1) { S.reveal = {front: 1, top: 1, side: 1}; S.rays = false; S.unfoldGoal = 0; scene.setView('hero'); }
      if (st.id === 'khuat') ctx.lq.startQuiz();
      if (st.id === 'trucdo') { S.reveal = {front: 1, top: 1, side: 1}; S.rays = false; S.unfoldGoal = 0; scene.setView('hero'); }
      if (st.id === 'tongket') { S.reveal = {front: 1, top: 1, side: 1}; S.rays = false; S.dims = true; S.guides = true; S.unfoldGoal = 90; scene.setView('flat'); }
      ctx.lq.sheetCAD();
    } else if (st.id === 'xuong') {
      S.reveal = {front: 1, top: 1, side: 1}; S.rays = true; S.xray = 0; S.dims = true; S.guides = true; S.unfoldGoal = 0;
      if (!S.cells.size) ctx.vox.loadSample(SAMPLES[0].cells, false);
      ctx.vox.sheetBuild(ctx.vox.refreshBuild()); scene.setView('build');
    } else if (st.id === 'phoi') {
      S.reveal = {front: 1, top: 1, side: 1}; S.rays = false; S.xray = 0.25; S.dims = true; S.guides = true; S.unfoldGoal = 0;
      scene.setView('hero'); ctx.md.refreshMachining();
    } else if (st.id === 'thuthach') {
      S.reveal = {front: 1, top: 1, side: 1}; S.rays = false; S.xray = 0; S.unfoldGoal = 0; ctx.chal.openChallenge(S.ch);
    } else if (st.id === 'kichthuoc') {
      S.reveal = {front: 1, top: 1, side: 1}; S.rays = false; S.xray = 0.22; S.unfoldGoal = 0; scene.setView('hero'); ctx.md.refreshDimCheck();
    } else if (st.id === 'nhap3d') {
      S.reveal = {front: 1, top: 1, side: 1}; S.rays = true; S.xray = 0; S.dims = true; S.guides = true; S.unfoldGoal = 0; scene.setView('hero'); ctx.io.refreshImport3D();
    } else if (st.id === 'suyluan') {
      S.reveal = {front: 1, top: 1, side: 1}; S.rays = false; S.xray = 0; S.dims = false; S.guides = true; S.unfoldGoal = 0; scene.setView('build');
      if (!VK.some((v) => sheet.multiDrawing[v]?.length)) ctx.io.loadReconPreset('chu-l'); else ctx.io.runReconstruct(false);
    } else if (st.id === 'daocat') {
      S.reveal = {front: 1, top: 1, side: 1}; S.rays = false; S.xray = 0; S.dims = false; S.guides = false; S.unfoldGoal = 0;
      scene.setCAD(CAD_BY_ID[S.cadId], prepOf(S.cadId), S.R); ctx.lq.computeCAD(); scene.setView('hero'); ctx.sc.refreshSection();
    } else if (st.id === 'in3d') {
      S.reveal = {front: 1, top: 1, side: 1}; S.rays = false; S.xray = 0.8; S.dims = false; S.guides = false; S.unfoldGoal = 0;
      scene.setView('hero'); ctx.sc.rebuildSlicer();
    } else if (st.id === 'taode') {
      S.reveal = {front: 1, top: 1, side: 1}; S.rays = false; S.xray = 0; S.dims = true; S.guides = true; S.unfoldGoal = 0;
      if (!S.cells.size) ctx.vox.loadSample(SAMPLES[3].cells, false);
      ctx.vox.sheetBuild(ctx.vox.refreshBuild()); scene.setView('build');
    } else if (st.id === 'dautruong') {
      S.reveal = {front: 1, top: 1, side: 1}; S.rays = false; S.xray = 0; S.dims = true; S.guides = false; S.unfoldGoal = 0;
      scene.setCAD(CAD_BY_ID[S.cadId], prepOf(S.cadId), S.R); ctx.lq.computeCAD(); ctx.lq.sheetCAD(); scene.setView('hero'); ctx.ar.ensureArenaHost();
    }
    ui.renderTabs(); ui.renderOverlay(); ui.renderPaperHead(); ctx.renderGuide();
    if (!fromShell && window.BGShell?.update) window.BGShell.update(i);
    if (prev && prev.c !== st.c) canvas.focus({preventScroll: true});
  }

  function rotStep(Rmat, st) {
    S.R = mat3mul(Rmat, S.R);
    if (st.id === 'nhap3d') ctx.io.refreshImport3D();
    else if (st.id === 'phoi') ctx.md.refreshMachining();
    else if (st.id === 'in3d') ctx.sc.rebuildSlicer();
    else { scene.setOrientation(S.R); ctx.lq.computeCAD(); if (st.id === 'daocat') ctx.sc.refreshSection(); else ctx.lq.sheetCAD(); }
  }

  function act(a) {
    const [k, arg] = a.split(':'), st = STEPS[S.step];
    switch (k) {
      case 'next': enter(S.step + 1); return;
      case 'prev': enter(S.step - 1); return;
      case 'shine': ctx.lq.shine(arg); break;
      case 'unfold': S.unfoldGoal = S.unfoldGoal > 45 ? 0 : 90; aud.unfold(S.unfoldGoal === 90); scene.setView(S.unfoldGoal === 90 ? 'flat' : (ctx.vox.building() ? 'build' : 'hero')); ctx.setCoach(null); break;
      case 'view': scene.setView(arg); break;
      case 'xray': S.xray = S.xray > 0.3 ? 0 : 0.6; break;
      case 'rays': S.rays = !S.rays; break;
      case 'toggleLabels3d': S.labels3dOn = !S.labels3dOn; aud.click(); ui.renderOverlay(); scene.dirty(); return;
      case 'cycleSpeed': S.speed = S.speed === 1 ? 0.5 : S.speed === 0.5 ? 0.25 : 1; aud.click(); ui.renderTabs(); ctx.renderGuide(); toast(`⏱ Tốc độ mô phỏng: ${vn(S.speed, 2)}×`); return;
      case 'toggleSound': S.soundOn = !S.soundOn; aud.setOn(S.soundOn); if (S.soundOn) aud.click(); ui.renderTabs(); toast(S.soundOn ? '🔊 Đã bật âm thanh mô phỏng' : '🔇 Đã tắt âm thanh'); return;
      case 'rotY': rotStep(ROT_Y, st); break;
      case 'rotX': rotStep(ROT_X, st); break;
      case 'bestR': if (bestCache[S.cadId]) { S.R = bestCache[S.cadId].R; scene.setOrientation(S.R); ctx.lq.computeCAD(); ctx.lq.sheetCAD(); } break;
      case 'machOp': ctx.md.toggleMachOp(arg); break;
      case 'machPre': ctx.md.loadMachPreset(arg); break;
      case 'machToSlice': S.slicer.source = 'mach'; enter(stepIdx('in3d')); return;
      case 'dimAudit': ctx.md.runDimAudit(); return;
      case 'dimBroken': ctx.md.loadDimPreset('broken'); break;
      case 'dimEmpty': ctx.md.loadDimPreset('empty'); break;
      case 'dimClean': ctx.md.loadDimPreset('clean'); return;
      case 'axoM': S.axoMode = arg; if (st.id === 'xuong' || st.id === 'taode') ctx.vox.sheetBuild(ctx.vox.analysisNow()); else if (st.id === 'phoi') ctx.md.sheetMachined(); else ctx.lq.sheetCAD(); ui.renderPaperHead(); break;
      case 'axoHid': S.axoHidden = !S.axoHidden; ctx.lq.sheetCAD(); break;
      case 'axoQ': S.axoQuizAns = arg; break;
      case 'open3d': $('in3d').click(); return;
      case 'demoStl': ctx.io.handleFile3D({name: `${S.cadId}_xuat_thu.stl`, arrayBuffer: async () => exportBinarySTL(scene.obj)}); return;
      case 'exportStl': ctx.io.downloadCurrentSTL(); return;
      case 'openImg': $('inImg').click(); return;
      case 'demoScanImg': ctx.io.handleImageVectorize(ctx.io.makeDemoShadedDrawingDataUrl('ham')); return;
      case 'clearImg': S.recon.bgImage = null; S.recon.vecMsg = ''; ctx.io.runReconstruct(false); return;
      case 'reconClear': sheet.clearMultiDrawing(); S.recon.vecMsg = ''; ctx.io.runReconstruct(false); return;
      case 'reconPre': S.recon.vecMsg = ''; ctx.io.loadReconPreset(arg); return;
      case 'reconSol': S.recon.solIdx = +arg; ctx.io.applyReconSolution(); break;
      case 'cutP': S.cut.plane = arg; S.cut.pos = 0; ctx.sc.refreshSection(); break;
      case 'cutM': S.cut.mode = arg; ctx.sc.refreshSection(); break;
      case 'cutResetLab': ctx.sc.resetCutLabels(); break;
      case 'slicePlay': if (!S.slicer.playing && S.slicer.progress >= 0.99) S.slicer.progress = 0.04; S.slicer.playing = !S.slicer.playing; break;
      case 'sliceSheetTg': S.slicer.showSheet = !S.slicer.showSheet; ctx.sc.refreshSlicerVisuals(true); break;
      case 'sliceSrc': S.slicer.source = arg; ctx.sc.rebuildSlicer(); break;
      case 'tType': { const [, tp, ms] = a.split(':'); S.teach.type = tp; S.teach.miss = ms; break; }
      case 'tryCustomDe': {
        const cells = [...S.cells].map(parseKey);
        if (!cells.length) { toast('Chưa có khối nào trong đề', 'bad'); return; }
        CHALLENGES[0] = {...CHALLENGES[0], name: S.teach.title.slice(0, 24) || 'Đề giáo viên', type: S.teach.type, miss: S.teach.miss, title: S.teach.type === 'draw' ? `Vẽ ${VIEW_NAME[S.teach.miss]}` : 'Dựng lại vật thể', cells};
        S.ch = 0; enter(stepIdx('thuthach')); toast('Đã nạp đề vào Thử thách số 1 để giải thử!', 'ok'); return;
      }
      case 'printA4': if (!openPrintSheet({cells: [...S.cells].map(parseKey), title: S.teach.title, school: S.teach.school, cls: S.teach.cls, taskType: S.teach.type, missView: S.teach.miss})) toast('Trình duyệt chặn cửa sổ bật lên', 'bad'); return;
      case 'arenaSim': ctx.ar.ensureArenaHost(); S.arena.host.simulateStudents(); toast('Đã mô phỏng 5 học sinh nộp bài trực tiếp!', 'ok'); break;
      case 'showArenaQR': ctx.ar.openQRModal('arena'); return;
      case 'arenaReset': ctx.ar.ensureArenaHost(true); toast(`Đã tạo phòng mới ${S.arena.state.code}`, 'ok'); break;
      case 'arenaJoinSelf': ctx.ar.ensureArenaHost(); ctx.ar.startArenaPlayer(S.arena.state.code, 'Em thử bài'); return;
      case 'arenaGo': { S.arena.idx = +arg; const ci = CHALLENGES.findIndex((x) => x.id === S.arena.pack[+arg]); if (ci >= 0) ctx.chal.openChallenge(ci); break; }
      case 'arenaFix': {
        const ci = CHALLENGES.findIndex((x) => x.id === arg);
        if (ci >= 0) {
          S.ch = ci; enter(stepIdx('thuthach')); const s = S.chs;
          if (s.c.type === 'draw') { sheet.setDrawing([]); ctx.chal.check(); ctx.tu.showMissing(); }
          else if (s.c.type === 'error' && s.err) { ctx.tu.explainLine(s.err.v, s.err.i); ctx.renderGuide(); }
          else if (s.c.type === 'build') { S.cells = new Set(s.c.cells.slice(1).map((x) => ckey(x[0], x[1], x[2]))); ctx.vox.refreshBuild(); ctx.chal.check(); }
          toast(`Đã mở Gia sư chữa câu "${s.c.name}"`, 'ok');
        }
        return;
      }
      case 'showQR': ctx.ar.openQRModal(); return;
      case 'closeQR': $('qrModal').classList.remove('on'); return;
      case 'copyQR': navigator.clipboard?.writeText($('qrModal').dataset.url || '').then(() => toast('Đã chép đường dẫn!', 'ok')); return;
      case 'showHelp': ui.openHelpModal(); return;
      case 'viewMenu': S.viewMenu = !S.viewMenu; ui.renderPaperHead(); return;
      case 'layout': ui.setLayout(arg); return;
      case 'sz': if (arg === 'in') sheet.zoomBy(1.4); else if (arg === 'out') sheet.zoomBy(1 / 1.4); else sheet.resetZoom(); return;
      case 'z3': if (arg === 'in') scene.zoom(0.78); else if (arg === 'out') scene.zoom(1.28); else if (arg === 'fit') scene.setView(S.unfoldGoal > 45 ? 'flat' : (ctx.vox.building() ? 'build' : 'hero')); else if (arg === 'pan') { S.pan3d = !S.pan3d; ui.renderZoomCtl(); } return;
      case 'closeHelp': $('helpModal').classList.remove('on'); return;
      case 'goStep': $('helpModal').classList.remove('on'); enter(stepIdx(arg)); return;
      case 'toggleTips': S.tipsOn = !S.tipsOn; ui.showHoverTip(null); ui.renderTabs(); ui.renderPins(); ctx.renderGuide(); toast(S.tipsOn ? 'Đã bật chỉ dẫn & chú thích nổi' : 'Đã ẩn bớt nhãn gợi ý'); return;
      case 'toggleEco': S.lowSpec = !S.lowSpec; scene.setLowSpec(S.lowSpec); try { localStorage.setItem('cvg:lowspec', S.lowSpec ? '1' : '0'); } catch {} ui.renderTabs(); if ($('helpModal').classList.contains('on')) ui.openHelpModal(); toast(S.lowSpec ? '⚡ Đã bật Chế độ Máy yếu' : 'Đã khôi phục đồ hoạ cao', 'ok'); return;
      case 'quizNew': ctx.lq.startQuiz(); break;
      case 'quizHint': if (S.quiz && !S.quiz.done) { const it = S.quiz.list[S.quiz.i]; scene.setView(it.v); toast(`Nhìn theo hướng chiếu ${DIR[it.v]}: nét đứt là cạnh nằm sau.`); } break;
      case 'tool': S.tool = arg; break;
      case 'undo': if (S.undo.length) { S.cells = new Set(S.undo.pop()); ctx.vox.afterEdit(); } break;
      case 'clear': if (S.cells.size) { S.undo.push([...S.cells]); S.cells = new Set(); ctx.vox.afterEdit(); } break;
      case 'sample': ctx.vox.loadSample(SAMPLES.find((s) => s.id === arg).cells); ctx.vox.afterEdit(); break;
      case 'pen': sheet.setTool(arg); break;
      case 'drawClear': sheet.clearDrawing(); S.chs.fb = null; sheet.setFeedback(null); break;
      case 'check': ctx.chal.check(); return;
      case 'hint': ctx.chal.hint(); return;
      case 'chNext': ctx.chal.openChallenge(S.ch + 1); break;
      case 'chRetry': ctx.chal.openChallenge(S.ch); break;
      case 'chList': enter(STEPS.length - 1); return;
      case 'tuMiss': ctx.tu.showMissing(); return;
      case 'restart': enter(0); return;
      case 'resetProg': S.prog = {}; saveProg(S); toast('Đã xoá tiến độ thử thách'); ui.renderTabs(); break;
    }
    ui.renderOverlay(); ctx.renderGuide(); scene.dirty();
  }

  return {enter, act};
}
