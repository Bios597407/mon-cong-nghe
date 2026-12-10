// Gia sư hình học 3D: giải thích nguyên nhân từng nét thừa, thiếu, sai loại bằng khối che & tia nhìn.
import {UNIT, toUnits, compareUnits, mergeUnits, explainUnit} from './voxel.js';
import {VIEW_NAME} from './models.js';
import {VK, DIRP} from './curriculum_steps.js';

export const TU_COL = {nenDut: '#dc2626', nenLien: '#2563eb', thua: '#7c3aed', thieu: '#f97316'};

export function createTutorLogic(ctx) {
  const {S, scene, sheet} = ctx;

  function tutorItem(kind, view, keys, A, t) {
    const mid = keys[Math.floor(keys.length / 2)], exp = explainUnit(A, view, mid), n = exp.occ.length, d = DIRP[view];
    let label, text, occ = null, ray = null, edge = null;
    if (kind === 'nenDut') {
      label = 'Phải là nét đứt';
      text = `Đoạn này phải là <b>nét đứt</b>: nhìn ${d}, cạnh tô cam nằm sau <b>${n} khối tô đỏ</b> nên bị che. Tia đỏ là tia nhìn bị chặn.`;
      occ = exp.occ; ray = exp.ray; edge = exp.edge;
    } else if (kind === 'nenLien') {
      label = 'Phải là nét liền';
      text = `Đoạn này phải là <b>nét liền</b>: nhìn ${d}, tia xanh đi thẳng từ cạnh tô cam tới mắt, <b>không khối nào chắn</b>.`;
      ray = exp.ray; edge = exp.edge;
    } else if (kind === 'thua') {
      label = 'Thừa nét';
      text = exp.edges.length ? `Chỗ này có cạnh, nhưng loại nét chưa đúng.`
        : exp.cols[0] && exp.cols[1] ? `Thừa nét: nhìn ${d}, chỗ này là một <b>mặt phẳng liền</b> của vật. Không có cạnh nào nên không vẽ nét.`
          : exp.cols[0] || exp.cols[1] ? `Thừa nét: không có cạnh nào của vật chiếu vào đúng chỗ này.`
            : `Thừa nét: nhìn ${d}, chỗ này <b>nằm ngoài vật</b>.`;
    } else {
      label = t === 'h' ? 'Thiếu nét đứt' : 'Thiếu nét liền';
      text = t === 'h' ? `Thiếu <b>nét đứt</b>: cạnh tô cam bị ${n} khối đỏ che khi nhìn ${d}, nhưng vẫn phải vẽ bằng nét đứt.`
        : `Thiếu <b>nét liền</b>: cạnh tô cam nhìn thấy được khi nhìn ${d}.`;
      occ = t === 'h' ? exp.occ : null; ray = exp.ray; edge = exp.edge;
    }
    return {kind, view, keys, label, text, occ, ray, edge};
  }

  const groupItems = (kind, view, m, A) => mergeUnits(m).map((sg) => tutorItem(kind, view, [...toUnits([sg]).keys()], A, sg.t));

  function tutorDraw(s, stu, r) {
    const v = s.c.miss, A = s.A, wH = new Map(), wV = new Map(), ex = new Map(), mi = new Map();
    for (const k of r.wrongType) (stu.get(k) === 'v' ? wH : wV).set(k, 'v');
    for (const k of r.extra) ex.set(k, 'v');
    for (const k of r.missing) mi.set(k, A.norm[v].get(k));
    const items = [...groupItems('nenDut', v, wH, A), ...groupItems('nenLien', v, wV, A), ...groupItems('thua', v, ex, A)];
    return {items, miss: groupItems('thieu', v, mi, A), sel: -1, shownMiss: false};
  }

  function tutorBuild(s, B) {
    const items = [];
    for (const v of VK) {
      const r = compareUnits(B.norm[v], s.A.norm[v]);
      if (r.ok) continue;
      const ex = new Map(), wt = new Map();
      for (const k of r.extra) ex.set(k, B.norm[v].get(k));
      for (const k of r.wrongType) wt.set(k, B.norm[v].get(k));
      for (const sg of mergeUnits(ex)) {
        const keys = [...toUnits([sg]).keys()], e = explainUnit(B, v, keys[Math.floor(keys.length / 2)]);
        items.push({kind: 'thua', view: v, keys, label: `Thừa nét · ${VIEW_NAME[v]}`, text: `Vật em dựng có cạnh tô cam này, nên ${VIEW_NAME[v]} của em có một nét mà đề không có.`, edge: e.edge, ray: null, occ: null});
      }
      for (const sg of mergeUnits(wt)) {
        const keys = [...toUnits([sg]).keys()], e = explainUnit(B, v, keys[Math.floor(keys.length / 2)]);
        const want = s.A.norm[v].get(keys[0]) === 'h' ? 'nét đứt' : 'nét liền';
        items.push({kind: sg.t === 'v' ? 'nenDut' : 'nenLien', view: v, keys, label: `Sai loại nét · ${VIEW_NAME[v]}`, text: `Đề vẽ chỗ này bằng <b>${want}</b>. ${sg.t === 'v' ? 'Ở vật của em, cạnh tô cam chưa bị khối nào che (tia xanh). Thêm khối đúng chỗ để che nó.' : `Ở vật của em, cạnh tô cam đang bị ${e.occ.length} khối đỏ che.`}`, edge: e.edge, ray: e.ray, occ: sg.t === 'h' ? e.occ : null});
      }
      if (r.missing.length) items.push({kind: 'thieu', view: v, keys: r.missing, label: `Thiếu nét · ${VIEW_NAME[v]}`, text: `${VIEW_NAME[v]} của đề có ${r.missing.length} đoạn nét (cam nhấp nháy) mà vật của em chưa tạo ra.`, edge: null, ray: null, occ: null});
    }
    return {items, miss: [], sel: -1, shownMiss: true};
  }

  function selectTutor(i) {
    const s = S.chs, T = s && s.tutor; if (!T) return;
    const list = T.shownMiss ? [...T.items, ...T.miss] : T.items, it = list[i]; if (!it) return;
    T.sel = i;
    sheet.setFeedback({...(s.fb || {}), focus: it.keys, focusView: it.view});
    scene.setTutor({occ: it.occ, ray: it.ray});
    scene.highlight3(it.edge ? [[it.edge.a3, it.edge.b3]] : null);
    ctx.renderGuide();
  }

  function showMissing() {
    const s = S.chs, T = s && s.tutor;
    if (!T || T.shownMiss || !T.miss.length) return;
    T.shownMiss = true; s.tutorMiss = true;
    selectTutor(T.items.length);
  }

  function lineKey(A, v, l) {
    const U = {front: [0, 1], top: [0, 2], side: [2, 1]}[v];
    const g = (p) => [Math.round((p[0] - A.bb.min[U[0]]) / UNIT), Math.round((p[1] - A.bb.min[U[1]]) / UNIT)];
    const [a, b] = [g(l.a), g(l.b)];
    if (a[1] === b[1]) { const u = Math.min(a[0], b[0]); return `${u},${a[1]},${u + 1},${a[1]}`; }
    const w = Math.min(a[1], b[1]); return `${a[0]},${w},${a[0]},${w + 1}`;
  }

  function explainLine(v, i) {
    const s = S.chs, A = s.A, l = A.lines[v][i], key = lineKey(A, v, l);
    const it = tutorItem(l.t === 'h' ? 'nenDut' : 'nenLien', v, [key], A, l.t);
    s.tutor = {items: [it], miss: [], sel: -1, shownMiss: false};
    selectTutor(0);
  }

  return {tutorItem, tutorDraw, tutorBuild, selectTutor, showMissing, explainLine};
}
