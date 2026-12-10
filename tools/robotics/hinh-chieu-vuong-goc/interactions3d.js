// Gắn toàn bộ sự kiện chuột, chạm, bàn phím, kéo-thả tệp 3D/ảnh và thao tác xoay/kéo bản lề/đặt khối trên cảnh 3D.
import {I3} from './projector.js';
import {CUT_DEF} from './section.js';
import {CAD_BY_ID} from './models.js';
import {STEPS, firstOf, vn} from './curriculum_steps.js';
import {prepOf} from './state.js';

export function bindInteractions(ctx) {
  const {$, S, scene, canvas, toast, ui} = ctx;

  function describe3DHover(hit) {
    const id = STEPS[S.step].id;
    if (!hit) return '🖱️ Cảnh 3D: nhấn giữ chuột kéo để xoay góc nhìn · lăn chuột phóng to/thu nhỏ';
    if (hit.isGrip) return hit.part === 'p2' ? '🖐️ Tay nắm P₂: kéo xuống (hoặc bấm) để mở mặt phẳng chiếu bằng 90°' : '🖐️ Tay nắm P₃: kéo sang phải (hoặc bấm) để mở mặt phẳng chiếu cạnh 90°';
    if (hit.part === 'p1') return '🟦 Mặt phẳng chiếu đứng P₁ (sau vật): nhận hình chiếu hướng A';
    if (hit.part === 'p2') return '🟩 Mặt phẳng chiếu bằng P₂ (dưới vật): nhận hình chiếu hướng B';
    if (hit.part === 'p3') return '🟧 Mặt phẳng chiếu cạnh P₃ (phải vật): nhận hình chiếu hướng C';
    if (hit.part === 'plate') return '🏁 Bàn kính 5×5 ô: bấm chuột trái để đặt khối lập phương 20 mm';
    if (hit.part === 'vox') return ctx.vox.building() ? '🧱 Khối gỗ 20 mm: bấm vào mặt để chồng thêm · Shift + bấm để gỡ' : '🧱 Vật thể ghép từ các khối 20 mm';
    if (hit.part === 'solid') {
      if (id === 'lienket' || id === 'giong') return '🔩 Vật thể 3D: bấm vào gần một cạnh để tô sáng nét chiếu tương ứng!';
      if (id === 'khuat') return '🎯 Nhiệm vụ: bấm đúng vào cạnh khuất tạo ra nét đứt nhấp nháy bên phải!';
      return '🔩 Chi tiết 3D: nhấn giữ chuột kéo để xoay mọi phía · lăn chuột thu phóng';
    }
    return null;
  }

  $('qrModal').addEventListener('click', (e) => { if (e.target === $('qrModal')) $('qrModal').classList.remove('on'); });
  $('helpModal').addEventListener('click', (e) => { if (e.target === $('helpModal')) $('helpModal').classList.remove('on'); });

  document.addEventListener('click', (e) => {
    if (S.viewMenu && !e.target.closest('.cv-vmenu') && !e.target.closest('[data-a="viewMenu"]')) { S.viewMenu = false; ui.renderPaperHead(); }
    const a = e.target.closest('[data-a]'); if (a && !a.disabled) { ctx.act(a.dataset.a); return; }
    const tab = e.target.closest('[data-tab]'); if (tab) { ctx.enter(firstOf(+tab.dataset.tab)); return; }
    const mv = e.target.closest('[data-model]'); if (mv) { S.cadId = mv.dataset.model; S.R = I3; scene.setCAD(CAD_BY_ID[S.cadId], prepOf(S.cadId), S.R); ctx.lq.computeCAD(); ctx.enter(S.step); return; }
    const vw = e.target.closest('[data-view]'); if (vw) { scene.setView(vw.dataset.view); return; }
    const tg = e.target.closest('[data-tg]');
    if (tg) {
      S[tg.dataset.tg] = !S[tg.dataset.tg];
      const st = STEPS[S.step];
      if (st.c <= 1 || st.id === 'trucdo' || st.id === 'dautruong' || st.id === 'tongket') ctx.lq.sheetCAD();
      else if (st.id === 'xuong' || st.id === 'taode') ctx.vox.sheetBuild(ctx.vox.analysisNow());
      else if (st.id === 'phoi') ctx.md.sheetMachined();
      else if (st.id === 'nhap3d') ctx.io.refreshImport3D();
      else if (st.id === 'daocat') ctx.sc.refreshSection();
      else if (st.id === 'thuthach') ctx.chal.sheetChallenge();
      ui.renderPaperHead(); scene.dirty(); return;
    }
    const ch = e.target.closest('[data-ch]'); if (ch) { ctx.chal.openChallenge(+ch.dataset.ch); ui.renderOverlay(); ui.renderPaperHead(); ctx.renderGuide(); return; }
    const tu = e.target.closest('[data-tu]'); if (tu) ctx.tu.selectTutor(+tu.dataset.tu);
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'cutRange') {
      S.cut.pos = +e.target.value; ctx.sc.refreshSection();
      const lb = e.target.closest('.cv-sl'); if (lb) lb.firstChild.textContent = `${CUT_DEF[S.cut.plane].label} · vị trí ${vn(S.cut.pos)} mm `;
    } else if (e.target.id === 'sliceRange') {
      S.slicer.playing = false; S.slicer.progress = +e.target.value / 100; ctx.sc.refreshSlicerVisuals(false);
      const sd = S.slicer.data, curL = sd ? Math.min(sd.layerCount, Math.floor(S.slicer.progress * sd.layerCount) + 1) : 1;
      const lb = e.target.closest('.cv-sl'); if (lb) lb.firstChild.textContent = `Tiến độ đắp lớp ${Math.round(S.slicer.progress * 100)}% (Lớp ${curL}/${sd?.layerCount || 20}) `;
    } else if (e.target.id === 'arenaName') S.arena.studentName = e.target.value;
    else if (e.target.id === 'tTitle') S.teach.title = e.target.value;
    else if (e.target.id === 'tSchool') S.teach.school = e.target.value;
    else if (e.target.id === 'tCls') S.teach.cls = e.target.value;
  });

  $('in3d').addEventListener('change', (e) => { const f = e.target.files?.[0]; if (f) ctx.io.handleFile3D(f); e.target.value = ''; });
  $('inImg').addEventListener('change', (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => ctx.io.handleImageVectorize(r.result); r.readAsDataURL(f); e.target.value = ''; });
  addEventListener('dragover', (e) => { e.preventDefault(); $('dropHint').classList.add('on'); });
  addEventListener('dragleave', (e) => { if (!e.relatedTarget) $('dropHint').classList.remove('on'); });
  addEventListener('drop', (e) => {
    e.preventDefault(); $('dropHint').classList.remove('on');
    const f = e.dataTransfer?.files?.[0]; if (!f) return;
    if (/\.(stl|obj|glb|gltf)$/i.test(f.name)) ctx.io.handleFile3D(f);
    else if (f.type.startsWith('image/')) { const r = new FileReader(); r.onload = () => ctx.io.handleImageVectorize(r.result); r.readAsDataURL(f); }
    else toast('Chỉ hỗ trợ file 3D (.stl, .obj, .glb) hoặc file ảnh', 'bad');
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if ($('helpModal')?.classList.contains('on')) $('helpModal').classList.remove('on'); else if (S.layout !== 'both') ui.setLayout('both'); }
    if (e.target.closest?.('input,textarea')) return;
    if ((e.key === 'z' || e.key === 'Z') && ctx.vox.building() && !e.ctrlKey) ctx.act('undo');
  });

  document.addEventListener('pointerover', (e) => { if (e.pointerType !== 'touch') { const t = e.target.closest?.('[data-tip]'); if (t) ui.showHoverTip(t.dataset.tip, e.clientX, e.clientY); } });
  document.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { const t = e.target.closest?.('[data-tip]'); if (t) ui.showHoverTip(t.dataset.tip, e.clientX, e.clientY); } });
  document.addEventListener('pointerout', (e) => { const t = e.target.closest?.('[data-tip]'); if (t && !t.contains(e.relatedTarget)) ui.showHoverTip(null); });

  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    ui.showHoverTip(null); canvas.setPointerCapture(e.pointerId);
    const hit = scene.pick(e.clientX, e.clientY), panning = S.pan3d || e.button === 1 || e.altKey;
    if (e.button === 1) e.preventDefault();
    const plane = !panning && hit && (hit.part === 'p2' || hit.part === 'p3') && STEPS[S.step].c !== 3 ? hit.part : null;
    drag = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: false, plane, panning, u0: S.unfold, shift: e.shiftKey || e.button === 2};
    if (!plane) canvas.classList.add('drag');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) > 5) drag.moved = true;
      if (drag.plane) {
        const d = drag.plane === 'p2' ? e.clientY - drag.y0 : e.clientX - drag.x0;
        S.unfold = S.unfoldGoal = Math.max(0, Math.min(90, drag.u0 + d * 0.45)); ctx.setCoach(null);
        if (STEPS[S.step].id === 'trai') ctx.renderGuide();
      } else if (drag.moved) { if (drag.panning) scene.pan(dx, dy); else scene.orbit(dx, dy); }
      drag.x = e.clientX; drag.y = e.clientY; return;
    }
    const hit = scene.pick(e.clientX, e.clientY);
    if (ctx.vox.building()) {
      const tgt = ctx.vox.buildTarget(hit, S.tool === 'remove' || e.shiftKey);
      S.hoverCell = tgt; scene.setGhost(tgt && tgt.add ? tgt.cell : null);
      canvas.className = tgt ? (tgt.add ? 'build' : 'erase') : '';
    } else canvas.className = hit && (hit.part === 'p2' || hit.part === 'p3') && STEPS[S.step].c !== 3 ? 'grip' : '';
    if (e.pointerType !== 'touch') ui.showHoverTip(describe3DHover(hit), e.clientX, e.clientY);
  });
  canvas.addEventListener('pointerup', (e) => {
    const d = drag; drag = null; canvas.classList.remove('drag'); if (!d) return;
    if (d.plane) {
      S.unfoldGoal = !d.moved ? (S.unfold > 45 ? 0 : 90) : (S.unfold > 45 ? 90 : 0);
      if (S.unfoldGoal === 90 && STEPS[S.step].id === 'trai') setTimeout(() => scene.setView('flat'), 250);
      ui.renderOverlay(); ctx.renderGuide(); return;
    }
    if (d.moved || d.panning) return;
    const hit = scene.pick(e.clientX, e.clientY), id = STEPS[S.step].id;
    if (ctx.vox.building()) { const tgt = ctx.vox.buildTarget(hit, S.tool === 'remove' || d.shift); if (tgt) ctx.vox.editCell(tgt.cell, tgt.add); return; }
    if (!hit || hit.part !== 'solid') { if (id === 'lienket') { ctx.lq.clearSel(); ctx.renderGuide(); } return; }
    if (id === 'lienket' || id === 'giong') { const src = ctx.lq.nearestSrc(hit.point); if (src) ctx.lq.selectSrc(src); else toast('Chạm gần một cạnh của vật hơn'); }
    else if (id === 'khuat' && S.quiz && !S.quiz.done) ctx.lq.quizAnswer(hit.point);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerleave', () => { if (!drag) { scene.setGhost(null); canvas.className = ''; } ui.showHoverTip(null); });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); scene.zoom(Math.exp(e.deltaY * 0.001)); }, {passive: false});
  ctx.setDragRef(() => drag);
}
