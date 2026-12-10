// Chặng 12 thử thách (Vẽ hình chiếu thiếu / Tìm nét sai / Ghép khối) + chấm sao + giao diện Gia sư.
import {analyze, ckey, UNIT, toUnits, compareUnits} from './voxel.js';
import {CHALLENGES, VIEW_NAME} from './models.js';
import {VK, DIR, esc} from './curriculum_steps.js';
import {saveProg} from './state.js';
import {btn} from './topbar_ui.js';
import {TU_COL} from './tutor_logic.js';

export function createTutorChallenge(ctx) {
  const {S, scene, sheet, toast, aud, tu} = ctx;
  const seedPick = (arr, seed) => (arr.length ? arr[seed % arr.length] : null);
  const rWrongCount = (res) => res?.wrongType?.length || 0;

  function sheetChallenge() {
    const s = S.chs, c = s.c, A = s.A;
    const base = {bb: A.bb, name: `Thử thách ${S.ch + 1} · ${c.name}`, material: 'Gỗ', hidden: true, reveal: {front: 1, top: 1, side: 1}, feedback: s.fb};
    if (c.type === 'draw') {
      const span = (a) => A.gmax[a] - A.gmin[a] + 1;
      const gs = {front: [span(0), span(1)], top: [span(0), span(2)], side: [span(2), span(1)]}[c.miss];
      sheet.set({...base, views: A.lines, hide: {[c.miss]: true}, grid: c.miss, gridSize: gs, dims: false, guides: true, interactive: false});
    } else if (c.type === 'build') {
      sheet.set({...base, views: A.lines, dims: S.dims, guides: S.guides, interactive: false});
    } else {
      sheet.set({...base, views: s.lines, dims: S.dims, guides: S.guides, interactive: true});
    }
  }

  function openChallenge(idx) {
    S.ch = Math.max(0, Math.min(CHALLENGES.length - 1, idx));
    const c = CHALLENGES[S.ch], A = analyze(c.cells);
    S.chs = {c, A, hint: 0, checks: 0, fb: null, solved: false, err: null, picked: null, tutor: null, tutorMiss: false};
    scene.setTutor(null); scene.highlight3(null);
    sheet.clearDrawing(); sheet.setTool('v');
    if (c.type === 'build') {
      S.cells = new Set(); S.undo = [];
      ctx.vox.refreshBuild(); S.rays = false; scene.setView('build');
    } else {
      scene.setVoxels(A, {plateOn: false});
      const v = {...A.lines};
      if (c.type === 'draw') v[c.miss] = [];
      if (c.type === 'error') {
        const cand = [];
        for (const vk of VK) A.lines[vk].forEach((l, i) => {
          const bb = A.bb, U = {front: [0, 1], top: [0, 2], side: [2, 1]}[vk];
          const onEdge = (l.a[0] === l.b[0] && (Math.abs(l.a[0] - bb.min[U[0]]) < 0.1 || Math.abs(l.a[0] - bb.max[U[0]]) < 0.1))
            || (l.a[1] === l.b[1] && (Math.abs(l.a[1] - bb.min[U[1]]) < 0.1 || Math.abs(l.a[1] - bb.max[U[1]]) < 0.1));
          if (l.t === 'h' || !onEdge) cand.push({vk, i, pr: l.t === 'h' ? 0 : 1});
        });
        const pr0 = cand.filter((x) => x.pr === 0), pick = seedPick(pr0.length ? pr0 : cand, c.seed);
        const lines = {front: A.lines.front.slice(), top: A.lines.top.slice(), side: A.lines.side.slice()};
        if (pick) { const l = lines[pick.vk][pick.i]; lines[pick.vk][pick.i] = {...l, t: l.t === 'h' ? 'v' : 'h'}; S.chs.err = {v: pick.vk, i: pick.i, from: l.t}; }
        S.chs.lines = lines; v.front = lines.front; v.top = lines.top; v.side = lines.side;
      }
      scene.setDrawings(v); scene.setBeamBox(A.bb); scene.setRayPoints({front: [], top: [], side: []}); scene.setView('hero');
    }
    sheetChallenge();
  }

  const stars = (s) => { const n = s.hint >= 3 ? 1 : s.checks <= 1 && s.hint === 0 ? 3 : s.checks <= 3 && s.hint <= 1 ? 2 : 1; return s.tutorMiss ? Math.min(2, n) : n; };

  function solve(s) {
    if (s.solved) return;
    s.solved = true;
    const n = stars(s);
    S.prog[s.c.id] = Math.max(S.prog[s.c.id] || 0, n); saveProg(S);
    if (S.arena.player) { S.arena.answered[s.c.id] = true; ctx.ar.reportArenaProgress(); }
    aud.ok(); toast(`Chính xác! ${'★'.repeat(n)}${'☆'.repeat(3 - n)}`, 'ok'); ctx.renderTabs();
  }

  function check() {
    const s = S.chs, c = s.c; s.checks++;
    if (c.type === 'draw') {
      const stu = toUnits(sheet.drawing), tgt = s.A.norm[c.miss], r = compareUnits(stu, tgt);
      s.fb = {view: c.miss, right: r.right, bad: [...r.extra, ...r.wrongType], missing: s.hint >= 3 ? r.missing : []};
      s.res = r; s.tutor = r.ok ? null : tu.tutorDraw(s, stu, r);
      if (r.ok) solve(s);
      else { aud.bad(); ctx.ar.reportArenaProgress(c.id); toast(`${r.right.length} đoạn đúng · ${r.extra.length + r.wrongType.length} đoạn sai · còn thiếu ${r.missing.length}`, 'bad'); }
    } else if (c.type === 'build') {
      const B = ctx.vox.analysisNow();
      if (!B.bb) { toast('Chưa có khối nào', 'bad'); s.checks--; return; }
      const ok = {}, cmp = {};
      for (const v of VK) {
        ok[v] = compareUnits(B.norm[v], s.A.norm[v]).ok;
        const d = [s.A.bb.min[0] - B.bb.min[0], s.A.bb.min[1] - B.bb.min[1], s.A.bb.min[2] - B.bb.min[2]];
        const U = {front: [0, 1], top: [0, 2], side: [2, 1]}[v];
        cmp[v] = B.lines[v].map((l) => ({t: l.t, a: [l.a[0] + d[U[0]], l.a[1] + d[U[1]]], b: [l.b[0] + d[U[0]], l.b[1] + d[U[1]]]}));
      }
      s.fb = {badge: ok, compare: cmp, viewOk: ok}; s.res = ok;
      s.tutor = VK.every((v) => ok[v]) ? null : tu.tutorBuild(s, B);
      if (VK.every((v) => ok[v])) solve(s);
      else { aud.bad(); ctx.ar.reportArenaProgress(c.id); toast(`Khớp ${VK.filter((v) => ok[v]).length}/3 hình chiếu. Nét đỏ là chỗ khác đề.`, 'bad'); }
    }
    sheetChallenge(); ctx.renderGuide();
    if (s.tutor && s.tutor.items.length) tu.selectTutor(0);
  }

  function tapError(h) {
    const s = S.chs; if (s.solved) return;
    s.checks++;
    if (s.err && h.v === s.err.v && h.i === s.err.i) { sheet.flash(h.v, h.i, 'pick-ok'); s.picked = 'ok'; solve(s); tu.explainLine(h.v, h.i); }
    else { sheet.flash(h.v, h.i, 'pick-bad'); s.picked = 'bad'; aud.bad(); ctx.ar.reportArenaProgress(s.c.id); toast('Nét này vẽ đúng rồi. Tìm nét khác.', 'bad'); tu.explainLine(h.v, h.i); }
    ctx.renderGuide();
  }

  function hint() {
    const s = S.chs, c = s.c; s.hint = Math.min(3, s.hint + 1);
    if (c.type === 'draw') {
      if (s.hint === 2) { scene.setView(c.miss); toast(`Camera đã quay về hướng chiếu ${DIR[c.miss]}`); }
      if (s.hint === 3) { const r = compareUnits(toUnits(sheet.drawing), s.A.norm[c.miss]); s.fb = {view: c.miss, right: r.right, bad: [...r.extra, ...r.wrongType], missing: r.missing}; sheetChallenge(); }
    } else if (c.type === 'build') {
      if (s.hint >= 2) ctx.vox.refreshBuild({ghostTarget: s.A.cells});
    } else if (s.hint === 2) toast(`Nét sai nằm trên ${VIEW_NAME[s.err.v]}`);
    else if (s.hint === 3) sheet.flash(s.err.v, s.err.i, 'ask');
    ctx.renderGuide();
  }

  function challengeGuide() {
    const s = S.chs, c = s.c, lvN = ['', 'Dễ', 'Vừa', 'Khó'][c.lv];
    const arenaBanner = S.arena.player ? `<div class="cv-abanner"><span>⚡ <b>Đấu trường Phòng ${esc(S.arena.roomCode)}</b> · Điểm <b>${S.arena.score}/${S.arena.pack.length}</b></span><label>Tên: <input id="arenaName" value="${esc(S.arena.studentName)}"></label>${S.arena.pack.map((cid, idx) => `<button class="cv-tg ${c.id === cid ? 'on' : ''}" data-a="arenaGo:${idx}">Câu ${idx + 1}${S.arena.answered[cid] ? ' ✓' : ''}</button>`).join('')}</div>` : '';
    const list = arenaBanner + `<div class="cv-chs">${CHALLENGES.map((x, i) => `<button class="cv-ch lv${x.lv} ${i === S.ch ? 'on' : ''}" data-ch="${i}" title="${esc(x.title)} · ${esc(x.name)}">${i + 1}<small>${S.prog[x.id] ? '★'.repeat(S.prog[x.id]) : ''}</small></button>`).join('')}</div>`;
    let b = '', acts = '', note = '';
    if (c.type === 'draw') {
      b = `Vật thể ở bên trái. Bản vẽ đã có hai hình chiếu. Hãy <b>vẽ ${VIEW_NAME[c.miss]}</b> trên lưới chấm xanh: kéo từ chấm này sang chấm khác để kẻ nét; chạm vào nét để xoá.`;
      acts = btn('pen:v', 'Nét liền', sheet.tool === 'v' ? 'on' : '') + btn('pen:h', 'Nét đứt', sheet.tool === 'h' ? 'on' : '') + btn('pen:erase', 'Tẩy', sheet.tool === 'erase' ? 'on' : '') + btn('drawClear', 'Xoá hết') + btn('check', 'Kiểm tra', 'pri');
    } else if (c.type === 'build') {
      b = 'Bản vẽ bên phải là đề bài. Hãy <b>ghép khối</b> trên bàn kính sao cho ba hình chiếu của em khớp đề.';
      acts = btn('tool:add', 'Thêm khối', S.tool === 'add' ? 'on' : '') + btn('tool:remove', 'Gỡ khối', S.tool === 'remove' ? 'on' : '') + btn('undo', 'Hoàn tác', '', S.undo.length ? '' : 'disabled') + btn('check', 'Kiểm tra', 'pri');
    } else {
      b = 'Bản vẽ của vật bên trái có <b>đúng một nét bị vẽ sai loại</b> (nét thấy thành nét đứt, hoặc ngược lại). Chạm vào nét sai đó.';
    }
    if (s.solved) {
      note = `<div class="cv-note ok"><span class="cv-stars">${'★'.repeat(S.prog[c.id] || 1)}${'☆'.repeat(3 - (S.prog[c.id] || 1))}</span> Chính xác!${c.type === 'error' && s.err ? ` Nét đó phải là <b>${s.err.from === 'h' ? 'nét đứt' : 'nét liền'}</b> vì cạnh ${s.err.from === 'h' ? 'bị phần vật phía trước che' : 'nhìn thấy trực tiếp'}.` : ''}</div>`;
      acts = (S.arena.player && S.arena.idx + 1 < S.arena.pack.length ? btn(`arenaGo:${S.arena.idx + 1}`, 'Câu tiếp trong Đấu trường →', 'pri') : (S.ch < CHALLENGES.length - 1 ? btn('chNext', 'Thử thách tiếp →', 'pri') : btn('chList', 'Xem tổng kết →', 'pri'))) + btn('chRetry', 'Làm lại');
    } else if (s.res && c.type === 'draw') note = `<div class="cv-note bad">Xanh: đúng (${s.res.right.length}) · Đỏ: sai (${s.res.extra.length + rWrongCount(s.res)}) · Còn thiếu ${s.res.missing.length} đoạn${s.hint >= 3 ? ' (cam nhấp nháy)' : ''}.</div>`;
    else if (s.res && c.type === 'build') note = `<div class="cv-note bad">Khớp ${VK.filter((v) => s.res[v]).map((v) => VIEW_NAME[v]).join(', ') || 'chưa hình nào'}. Nét đỏ là hình chiếu của em ở chỗ khác đề.</div>`;
    else if (s.picked === 'bad') note = '<div class="cv-note bad">Nét vừa chạm vẽ đúng. Xét lại: nhìn theo hướng chiếu, cạnh đó có bị che không?</div>';
    if (s.hint && !s.solved) note += `<div class="cv-note hint">Gợi ý ${s.hint}/3: ${esc(c.hints[Math.min(s.hint, c.hints.length) - 1] || '')}${s.hint === 3 ? ' (đã hiện đáp án)' : ''}</div>`;
    if (s.tutor) {
      const T = s.tutor, tList = T.shownMiss ? [...T.items, ...T.miss] : T.items, cur = tList[T.sel];
      const title = c.type === 'error' ? (s.picked === 'ok' ? 'Vì sao nét này sai?' : 'Vì sao nét này đúng?') : `Gia sư · ${tList.length} điểm cần xem${!T.shownMiss && T.miss.length ? ` · còn ${T.miss.length} nét thiếu` : ''}`;
      note += `<div class="cv-tutor"><h4><i>?</i>${title}</h4>`
        + (tList.length > 1 || (!T.shownMiss && T.miss.length) ? `<div class="cv-tus">${tList.map((x, j) => `<button class="cv-tu ${j === T.sel ? 'on' : ''}" data-tu="${j}"><span class="dot" style="background:${TU_COL[x.kind]}"></span>${j + 1}. ${esc(x.label)}</button>`).join('')}${!T.shownMiss && T.miss.length ? `<button class="cv-tu" data-a="tuMiss"><span class="dot" style="background:${TU_COL.thieu}"></span>Chỉ chỗ thiếu (tối đa 2 sao)</button>` : ''}</div>` : '')
        + (cur ? `<div class="cv-tux">${cur.text}</div>` : '') + '</div>';
    }
    if (!s.solved) acts += btn('hint', `Gợi ý (${s.hint}/3)`, '', s.hint >= 3 ? 'disabled' : '');
    return {k: `Chặng 4 · Thử thách ${S.ch + 1}/12 · ${lvN}`, t: `${c.title}: ${c.name}`, b, acts, extra: list + note};
  }

  return {openChallenge, sheetChallenge, check, tapError, hint, challengeGuide};
}
