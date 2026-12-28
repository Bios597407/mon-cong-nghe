// Tự kiểm thử toàn bộ 19 bước trong trình duyệt (?kiemthu) & các chế độ URL demo.
import {exportBinarySTL} from './import3d.js';
import {ckey} from './voxel.js';
import {CHALLENGES} from './models.js';
import {STEPS, stepIdx} from './curriculum_steps.js';
import {saveProg} from './state.js';

export function createSelfTest(ctx) {
  const {$, S, scene, sheet} = ctx;

  async function selfTest() {
    const R = [], keep = JSON.stringify(S.prog), keepEco = S.lowSpec, keepSpd = S.speed;
    S.lowSpec = true; scene.setLowSpec(true); S.speed = 1;
    const ok = (c, m) => { R.push(!!c); console.log(`KIEMTHU ${c ? 'PASS' : 'FAIL'} ${m}`); };
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    try {
      for (let i = 0; i < STEPS.length; i++) { ctx.enter(i); await wait(25); ok(S.step === i && $('guide').textContent.length > 40, `vào bước ${i + 1} (${STEPS[i].id})`); }
      ctx.enter(0);
      ok($('sheet').querySelectorAll('.cv-ghost .ghost-ln').length > 10, 'bước 1 có ghost xem trước mờ trên tờ A4');
      ok(!!$('vlTabs')?.querySelector('.vl-tools') && !!$('helpBtn') && !!$('sndBtn'), 'thanh đỉnh đủ .vl-tools, #helpBtn và #sndBtn');
      const spd0 = S.speed; ctx.act('cycleSpeed'); ok(S.speed !== spd0 && S.speed === 0.5, 'nút Tua chậm đổi tốc độ sang 0,5×'); S.speed = 1;

      const waitFor = async (fn, ms) => {
        const t0 = Date.now(), f0 = ctx.getFrames(); let sim = 0, last = f0;
        while (!fn() && Date.now() - t0 < ms) { await wait(16); if (ctx.getFrames() === last) { ctx.stepAnim(performance.now()); sim++; } last = ctx.getFrames(); }
        return `${ctx.getFrames() - f0} khung hình thật, ${sim} bước mô phỏng / ${Date.now() - t0} ms`;
      };
      ctx.enter(stepIdx('chieu')); ctx.act('shine:front'); let info = await waitFor(() => S.shone.front, 8000); ok(S.shone.front && S.reveal.front === 1, `đèn A chiếu xong (${info})`);
      ctx.enter(stepIdx('trai')); ctx.act('unfold'); info = await waitFor(() => S.unfold > 88, 8000); ok(S.unfold > 88, `trải phẳng tới ${S.unfold.toFixed(1)}° (${info})`);
      ctx.enter(stepIdx('huong')); const f0 = S.views.front.map((l) => l.t).join(''); ctx.act('rotY'); ok(S.views.front.map((l) => l.t).join('') !== f0, 'xoay vật làm hình chiếu đứng đổi');
      ctx.act('rotY'); ctx.act('rotY'); ctx.act('rotY');
      ctx.enter(stepIdx('lienket')); const lh = S.views.front.find((x) => x.t === 'h' && x.src); ctx.lq.selectSrc(lh.src); ok(S.sel && S.sel.lines.length >= 1, 'chọn nét khuất → tô sáng liên kết');
      ctx.enter(stepIdx('khuat')); ok(S.quiz && S.quiz.list.length > 0, `câu đố nét khuất có ${S.quiz.list.length} câu`);
      const qIt = S.quiz.list[0], mid = [0, 1, 2].map((a) => (qIt.l.p3[0][a] + qIt.l.p3[1][a]) / 2);
      ctx.lq.quizAnswer(mid); ok(S.quiz.score === 1, 'trả lời đúng câu đố được tính điểm');
      ctx.enter(stepIdx('xuong')); const n0 = S.cells.size; ctx.vox.editCell([4, 0, 4], true); ok(S.cells.size === n0 + 1, 'xưởng: thêm khối'); ctx.act('undo'); ok(S.cells.size === n0, 'xưởng: hoàn tác');

      ctx.enter(stepIdx('phoi')); ctx.md.loadMachPreset('chi-tiet-khoan-vat');
      ok(S.mach.ops.length === 5 && S.views.front.some((l) => l.t === 'h') && S.views.front.some((l) => l.t === 'c'), 'xưởng phôi thép: 5 nguyên công đủ nét đứt & tâm');
      ctx.md.toggleMachOp('slotTop'); ok(S.mach.ops.length === 6, 'xưởng phôi thép: bật rãnh U đỉnh');

      ctx.enter(stepIdx('thuthach'));
      for (let i = 0; i < CHALLENGES.length; i++) {
        ctx.chal.openChallenge(i); const s = S.chs, c = s.c;
        if (c.type === 'draw') {
          sheet.setDrawing([]); ctx.chal.check(); ok(!s.solved, `đề ${c.id}: bài trống sai`);
          ok(s.tutor && s.tutor.miss.length > 0 && s.tutor.miss.every((x) => x.edge), `đề ${c.id}: gia sư tìm được cạnh 3D`);
          const segs = [...s.A.norm[c.miss]].map(([k, t]) => { const [a, b, cc, d] = k.split(',').map(Number); return {u0: a, v0: b, u1: cc, v1: d, t}; });
          sheet.setDrawing(segs.map((x, j) => (j === 0 ? {...x, t: x.t === 'v' ? 'h' : 'v'} : x))); ctx.chal.check();
          const it = s.tutor && s.tutor.items[0];
          ok(it && (it.kind === 'nenDut' ? it.occ.length > 0 && it.ray.blocked : it.kind === 'nenLien' ? it.ray && !it.ray.blocked : false), `đề ${c.id}: gia sư giải thích`);
          sheet.setDrawing(segs); ctx.chal.check(); ok(s.solved, `đề ${c.id}: vẽ đúng được chấm đạt`);
        } else if (c.type === 'build') {
          S.cells = new Set(c.cells.slice(1).map((x) => ckey(x[0] + 1, x[1], x[2] + 1))); ctx.chal.check(); ok(!s.solved && s.tutor && s.tutor.items.length > 0, `đề ${c.id}: thiếu khối`);
          S.cells = new Set(c.cells.map((x) => ckey(x[0] + 1, x[1], x[2] + 1))); ctx.chal.check(); ok(s.solved, `đề ${c.id}: dựng đúng`);
        } else {
          ctx.chal.tapError({v: s.err.v === 'front' ? 'top' : 'front', i: 0}); ok(!s.solved, `đề ${c.id}: chạm nét đúng không tính`);
          ctx.chal.tapError({v: s.err.v, i: s.err.i}); ok(s.solved && s.tutor && s.tutor.items[0].edge, `đề ${c.id}: chạm đúng nét sai`);
        }
      }

      ctx.enter(stepIdx('kichthuoc')); ctx.md.loadDimPreset('broken'); ctx.md.runDimAudit();
      ok(S.dimCh.audit && !S.dimCh.audit.ok && S.dimCh.audit.issues.length >= 4, 'thẩm định TCVN bắt lỗi');
      ctx.md.loadDimPreset('clean'); ok(S.dimCh.audit && S.dimCh.audit.ok && S.dimCh.audit.goodIds.length === 9, 'thẩm định TCVN chuẩn 9 kích thước');

      ctx.enter(stepIdx('trucdo')); ctx.act('axoM:iso'); const isoCnt = $('sheet').querySelectorAll('.cv-axo line.ln').length;
      ctx.act('axoM:cab'); const cabCnt = $('sheet').querySelectorAll('.cv-axo line.ln').length;
      ok(isoCnt > 6 && cabCnt > 6, `hình chiếu trục đo (${isoCnt}/${cabCnt})`);

      ctx.enter(stepIdx('khuat')); ok($('sheet').querySelectorAll('.ask').length === 1, 'vào bước 7: nét đứt của câu đầu nhấp nháy ngay');
      ctx.enter(stepIdx('nhap3d')); const stlBytes = exportBinarySTL(scene.obj);
      await ctx.io.handleFile3D({name: 'test_gia_chu_l.stl', arrayBuffer: async () => stlBytes});
      ok(S.custom3D && S.views.front.length > 10 && S.views.side.length > 5, 'nhập STL → 3 hình chiếu'); ok(!S.views.front.some((l) => l.t === 'v' && Math.abs(l.a[1] + 11) < 0.5 && Math.abs(l.b[1] + 11) < 0.5 && Math.min(l.a[0], l.b[0]) < -20) && S.views.side.some((l) => l.t === 'h' && Math.abs(l.a[1] + 11) < 0.5 && Math.abs(l.b[1] + 11) < 0.5), 'STL nhiều khối áp nhau: không có nét nối giả'); ok(S.custom3D?.dims.join('×') === '90×70×60' || S.custom3D?.dims.join('×') === '90×60×70', `STL xuất ra đọc lại đúng cỡ vật: ${S.custom3D?.dims.join('×')} mm`); S.custom3D = null;

      ctx.enter(stepIdx('suyluan')); ctx.io.loadReconPreset('ambig'); ok(S.recon.res?.status === 'ambiguous', 'suy luận phát hiện đa nghiệm');
      ctx.io.loadReconPreset('conflict'); ok(S.recon.res?.status === 'conflict_dim', 'suy luận bắt mâu thuẫn kích thước');
      await ctx.io.handleImageVectorize(ctx.io.makeDemoShadedDrawingDataUrl('ham'));
      ok(S.recon.res?.status === 'unique' && S.recon.res.solutions[0].length === 15, 'bắt nét ảnh bóng râm → Khối có hầm');

      ctx.enter(stepIdx('daocat')); S.cut.plane = 'front'; S.cut.pos = 0; S.cut.mode = 'full'; ctx.sc.refreshSection();
      ok($('sheet').querySelectorAll('line.t-x').length > 15 && $('sheet').querySelector('.cv-cutmark'), 'dao cắt ảo A–A gạch 45°');

      ctx.enter(stepIdx('in3d')); S.slicer.progress = 0.5; ctx.sc.refreshSlicerVisuals(true);
      ok(S.slicer.data?.layers.length === 20 && $('sheet').querySelectorAll('.cv-slices rect').length >= 12, 'Z-Slicer 20 lớp & 12 lát cắt');

      ctx.enter(stepIdx('taode')); ok($('guide').querySelector('.cv-qrbox svg') !== null, 'tạo đề & QR offline');
      ctx.enter(stepIdx('dautruong')); ctx.act('arenaSim'); ok(S.arena.state?.players.length === 5 && S.arena.state?.hardestId === 'c9', 'đấu trường QR 5 học sinh');

      const eco0 = scene.lowSpec; ctx.act('toggleEco'); ok(scene.lowSpec === !eco0, 'chế độ Máy yếu bật/tắt'); ctx.act('toggleEco');
      ctx.act('showHelp'); ok($('helpModal').classList.contains('on') && $('helpCard').textContent.includes('Nét liền đậm'), 'bảng Chú giải'); ctx.act('closeHelp');
      sheet.resetZoom(); ctx.act('sz:in'); ctx.act('sz:in');
      ok(sheet.zoom > 1.9 && sheet.svg.getAttribute('viewBox') !== '0 0 1188 840', `tờ A4 zoom (${Math.round(sheet.zoom * 100)}%)`);
      ctx.act('sz:fit'); ok(sheet.zoom === 1 && sheet.svg.getAttribute('viewBox') === '0 0 1188 840', 'tờ A4 về 100%');
      const d3 = scene.cam.d; ctx.act('z3:in'); ok(scene.cam.d < d3, 'cảnh 3D phóng to'); ctx.act('z3:fit');
      ctx.act('layout:a4'); ok($('cv').classList.contains('l-a4'), 'bố cục A4 lớn');
      ctx.act('layout:3d'); ok($('cv').classList.contains('l-3d'), 'bố cục 3D lớn');
      ctx.act('layout:both'); ok(!$('cv').classList.contains('l-3d') && !$('cv').classList.contains('l-a4'), 'bố cục cả hai');
      ctx.enter(0); ok($('guide').querySelector('.cv-do') && $('pin3d').textContent.length > 5 && $('ph').textContent.length > 5, 'thanh LÀM NGAY & nhãn ① ②');
    } catch (e) { ok(false, 'lỗi: ' + (e && e.stack || e)); }
    S.prog = JSON.parse(keep); saveProg(S);
    S.lowSpec = keepEco; scene.setLowSpec(keepEco); S.speed = keepSpd;
    const pass = R.filter(Boolean).length;
    window.__KIEMTHU = {pass, total: R.length};
    console.log(`KIEMTHU KET QUA ${pass}/${R.length}`);
    ctx.enter(0);
  }

  function bootUrlModes(q) {
    if (q.has('kiemthu')) setTimeout(selfTest, 300);
    if (q.get('demo') === 'giasu' && S.chs && S.chs.c.type === 'draw') {
      const s = S.chs, segs = [...s.A.norm[s.c.miss]].map(([k, t]) => { const [a, b, cc, d] = k.split(',').map(Number); return {u0: a, v0: b, u1: cc, v1: d, t}; });
      const j = segs.findIndex((x) => x.t === 'h');
      sheet.setDrawing(segs.map((x, i) => (i === (j >= 0 ? j : 0) ? {...x, t: x.t === 'v' ? 'h' : 'v'} : x)).slice(0, -1));
      ctx.chal.check();
    }
    if (q.get('demo') === 'audit') ctx.md.runDimAudit();
    if (q.get('demo') === 'arena') ctx.act('arenaSim');
    if (q.get('demo') === 'scan') ctx.act('demoScanImg');
    if (q.get('demo') === 'help') ctx.ui.openHelpModal();
    if (q.get('demo') === 'tip') ctx.ui.showHoverTip('━ Nét liền đậm (Hình chiếu đứng): cạnh nhìn thấy trực tiếp · Chạm để soi cạnh 3D bên trái', 980, 290);
  }

  return {selfTest, bootUrlModes};
}
