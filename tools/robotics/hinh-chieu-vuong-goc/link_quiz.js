// Chiếu CAD, bật/tắt 3 đèn chiếu, liên kết cạnh 3D ⇄ nét 2D và câu đố nét khuất.
import {projectAll} from './projector.js';
import {computeAxonometric} from './axonometric.js';
import {CAD_BY_ID, VIEW_NAME} from './models.js';
import {VK, DIRP, STEPS} from './curriculum_steps.js';
import {prepOf} from './state.js';

export function createLinkQuiz(ctx) {
  const {S, scene, sheet, toast, aud} = ctx;

  function computeCAD() {
    const prep = prepOf(S.cadId), V = projectAll(prep, S.R);
    S.views = {front: V.front, top: V.top, side: V.side};
    S.bb = V.bbox;
    scene.setDrawings(S.views);
    scene.setBeamBox(S.bb);
    const pts = {};
    for (const v of VK) {
      const seen = new Map();
      for (const l of S.views[v]) if (l.t === 'v' && l.p3) for (const p of l.p3) { const k = p.map((x) => Math.round(x / 2)).join(','); if (!seen.has(k)) seen.set(k, p); }
      const arr = [...seen.values()], step = Math.max(1, Math.floor(arr.length / 12));
      pts[v] = arr.filter((_, i) => i % step === 0).slice(0, 12);
    }
    scene.setRayPoints(pts);
  }

  function currentAxo(force = false) {
    if (!force && !S.axoOn) return null;
    const st = STEPS[S.step];
    if (st.id === 'xuong' || st.id === 'taode') {
      const A = ctx.vox.analysisNow();
      return A.bb ? computeAxonometric({voxAnalysis: A, modeKey: S.axoMode, includeHidden: S.axoHidden}) : null;
    }
    if (st.id === 'phoi' && S.mach.prep) return computeAxonometric({prep: S.mach.prep, R: S.R, modeKey: S.axoMode, includeHidden: S.axoHidden});
    return computeAxonometric({prep: prepOf(S.cadId), R: S.R, modeKey: S.axoMode, includeHidden: S.axoHidden});
  }

  function sheetCAD(extra = {}) {
    const m = CAD_BY_ID[S.cadId], st = STEPS[S.step];
    const axoInset = currentAxo(st.id === 'trucdo');
    const ghostPreview = st.id === 'hop' || st.id === 'chieu';
    sheet.set({views: S.views, bb: S.bb, name: m.name, material: 'Thép', dims: S.dims, guides: S.guides, hidden: S.hidden, interactive: true, reveal: S.reveal, axoInset, ghostPreview, dinhTruoc: st.id === 'giong', ...extra});
    if (st.id === 'khuat' && S.quiz && !S.quiz.done) { const it = S.quiz.list[S.quiz.i]; sheet.flash(it.v, it.i, 'ask'); } // vẽ lại tờ A4 thì nét đang hỏi vẫn phải nhấp nháy
  }

  function shine(v) {
    S.beam = {v, t0: performance.now()};
    S.focus = v;
    aud.shine(v);
    scene.setView('hero');
  }

  function tickBeam(now) {
    const b = S.beam;
    if (!b) return false;
    const D = 1.6 / (S.speed || 1), t = (now - b.t0) / 1000;
    scene.vis.beam = {front: 0, top: 0, side: 0};
    scene.vis.beam[b.v] = Math.sin(Math.min(1, t / D) * Math.PI);
    S.reveal[b.v] = Math.max(S.reveal[b.v], Math.max(0, Math.min(1, (t - D * 0.18) / (D * 0.62))));
    sheet.setReveal(S.reveal);
    if (t >= D) {
      S.shone[b.v] = true; S.reveal[b.v] = 1; S.beam = null; S.focus = null;
      scene.vis.beam = {front: 0, top: 0, side: 0};
      sheet.setReveal(S.reveal); ctx.renderGuide();
      const n = VK.filter((x) => S.shone[x]).length;
      toast(n === 3 ? 'Đủ ba hình chiếu!' : `Đã có ${VIEW_NAME[b.v]}`, n === 3 ? 'ok' : '');
    }
    return true;
  }

  function linesBySrc(src) {
    const out = [];
    for (const v of VK) (S.views[v] || []).forEach((l, i) => { if (l.src === src) out.push({v, i, l}); });
    return out;
  }
  function selectSrc(src) {
    const L = linesBySrc(src); if (!L.length) return;
    sheet.highlight((v, l) => l.src === src);
    scene.highlight3(L.filter((x) => x.l.p3).map((x) => x.l.p3));
    const byView = {};
    for (const x of L) (byView[x.v] = byView[x.v] || []).push([x.l.a, x.l.b]);
    scene.setPlaneHighlight(byView);
    const u = (a) => a.filter((x, i) => a.indexOf(x) === i);
    const hid = L.filter((x) => x.l.t === 'h').map((x) => VIEW_NAME[x.v]), vis = L.filter((x) => x.l.t === 'v').map((x) => VIEW_NAME[x.v]);
    S.sel = {
      src, lines: L, kind: src[0] === 'l' ? 'Đường bao của mặt lỗ trụ' : 'Cạnh của vật',
      tip: (u(vis).length ? `Thấy (nét liền) trên ${u(vis).join(', ')}. ` : '') + (u(hid).length ? `Bị che (nét đứt) trên ${u(hid).join(', ')}.` : ''),
    };
    if (STEPS[S.step].id === 'lienket') ctx.renderGuide();
  }
  const clearSel = () => { S.sel = null; sheet.highlight(null); scene.highlight3(null); scene.setPlaneHighlight(null); };
  const onSheetHover = (h) => { const id = STEPS[S.step].id; if (id === 'lienket' || id === 'giong') { if (h && h.line.src) selectSrc(h.line.src); else if (!h && id === 'giong') clearSel(); } };
  const onSheetTap = (h) => {
    const id = STEPS[S.step].id;
    if (id === 'lienket' || id === 'giong') { if (h.line.src) selectSrc(h.line.src); return; }
    if (id === 'thuthach' && S.chs && S.chs.c.type === 'error') ctx.chal.tapError(h);
  };
  function d3seg(p, a, b) {
    const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
    const L2 = v[0] ** 2 + v[1] ** 2 + v[2] ** 2, t = Math.max(0, Math.min(1, L2 ? (w[0] * v[0] + w[1] * v[1] + w[2] * v[2]) / L2 : 0));
    return Math.hypot(w[0] - t * v[0], w[1] - t * v[1], w[2] - t * v[2]);
  }
  function nearestSrc(p) {
    let best = null, bd = 9;
    for (const v of VK) for (const l of S.views[v]) if (l.p3 && l.src) { const d = d3seg(p, l.p3[0], l.p3[1]); if (d < bd) { bd = d; best = l.src; } }
    return best;
  }

  function showQuiz() {
    const q = S.quiz;
    sheet.clearClass('ask'); clearSel();
    if (q && !q.done) { const it = q.list[q.i]; sheet.flash(it.v, it.i, 'ask'); }
  }
  function startQuiz() {
    const pool = [], seen = new Set();
    for (const v of VK) S.views[v].forEach((l, i) => {
      if (l.t !== 'h' || !l.src || seen.has(l.src) || Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]) < 6) return;
      seen.add(l.src); pool.push({v, i, l});
    });
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    S.quiz = {list: pool.slice(0, 3), i: 0, tries: 0, score: 0, done: !pool.length, msg: pool.length ? null : {k: 'ok', t: 'Vật này không có nét khuất.'}};
    showQuiz();
  }
  function quizAnswer(p) {
    const q = S.quiz, it = q.list[q.i], U = {front: [0, 1], top: [0, 2], side: [2, 1]}[it.v], pu = [p[U[0]], p[U[1]]];
    const ax = it.l.a, bx = it.l.b, vx = bx[0] - ax[0], vy = bx[1] - ax[1], L2 = vx * vx + vy * vy;
    const t = Math.max(0, Math.min(1, ((pu[0] - ax[0]) * vx + (pu[1] - ax[1]) * vy) / (L2 || 1)));
    const d = Math.hypot(pu[0] - ax[0] - t * vx, pu[1] - ax[1] - t * vy);
    if (d <= 6) {
      if (q.tries === 0) q.score++;
      selectSrc(it.l.src); aud.ok(); toast('Đúng! Đó là cạnh tạo ra nét đứt này.', 'ok'); q.msg = {k: 'ok', t: 'Đúng rồi.'};
      setTimeout(() => { if (S.quiz !== q) return; q.i++; q.tries = 0; q.msg = null; if (q.i >= q.list.length) { q.done = true; sheet.clearClass('ask'); } showQuiz(); ctx.renderGuide(); }, 1400);
    } else {
      q.tries++; aud.bad();
      q.msg = {k: 'bad', t: q.tries >= 2 ? `Chưa đúng. Gợi ý: cạnh nằm phía sau phần bị che khi nhìn ${DIRP[it.v]}.` : 'Chưa đúng, thử lại.'};
      toast('Chưa đúng, thử chỗ khác', 'bad');
      if (q.tries >= 3) scene.highlight3([it.l.p3]);
    }
    ctx.renderGuide();
  }

  return {computeCAD, currentAxo, sheetCAD, shine, tickBeam, selectSrc, clearSel, onSheetHover, onSheetTap, nearestSrc, startQuiz, showQuiz, quizAnswer};
}
