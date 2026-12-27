// Dao cắt ảo · Hình cắt & Mặt cắt theo TCVN 8-40, 8-44 / ISO 128.
import {insideLocal, VIEW} from './projector.js';
import {CUT_DEF, computeCrossSection} from './section_math.js';

export {CUT_DEF, computeCrossSection};

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const applyT = (M, p) => [
  M[0][0] * p[0] + M[1][0] * p[1] + M[2][0] * p[2],
  M[0][1] * p[0] + M[1][1] * p[1] + M[2][1] * p[2],
  M[0][2] * p[0] + M[1][2] * p[1] + M[2][2] * p[2],
];

function tamConThay(c, lines) {
  const r = (c.r || 0) + 0.4, dx = c.b[0] - c.a[0], dy = c.b[1] - c.a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const m = [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2], tron = Math.abs(L - 2 * (c.r + 4)) < 0.01;
  return lines.some((l) => {
    if (l.t !== 'v') return false;
    const p = [(l.a[0] + l.b[0]) / 2 - m[0], (l.a[1] + l.b[1]) / 2 - m[1]], d = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]);
    if (d < 0.2) return false;
    if (tron && Math.abs(Math.hypot(...p) - c.r) < 0.4) return true;
    const doc = Math.abs((l.b[0] - l.a[0]) * uy - (l.b[1] - l.a[1]) * ux) / d < 0.05, cach = Math.abs(p[0] * uy - p[1] * ux);
    return doc && cach <= r && cach > 0.5 && Math.abs(p[0] * ux + p[1] * uy) < L / 2 - 4;
  });
}

export function computeSectionResult({prep, R, voxAnalysis, baseViews, bbox, planeKey, pos, mode = 'full', showHiddenAfter = false}) {
  const def = CUT_DEF[planeKey];
  const ax = def.axis, keepSign = def.keepSign;

  const inSolid = prep
    ? (p) => insideLocal(prep.S, applyT(R, p))
    : (p) => {
        if (!voxAnalysis || !voxAnalysis.bb) return false;
        const i = Math.floor(p[0] / 20 + 2.5), j = Math.floor(p[1] / 20 + 2.5), k = Math.floor(p[2] / 20 + 2.5);
        return voxAnalysis.set.has(`${i},${j},${k}`);
      };

  const sec = computeCrossSection(inSolid, bbox, planeKey, pos);

  let targetLines = [...sec.contour2D];
  if (mode === 'full') {
    const {w, U, V} = VIEW[planeKey];
    const P2 = (p) => [dot(p, U), dot(p, V)];
    const wCut = planeKey === 'side' ? -pos : pos;
    const hiddenBehind = (q0) => {
      for (let t = 0.35; ; t += 0.45) {
        const q = add(q0, mul(w, t));
        if (dot(q, w) > wCut - 0.15) return false;
        if (inSolid(q)) return true;
      }
    };

    const sourceLines = baseViews[planeKey] || [];
    for (const l of sourceLines) {
      if (!l.p3) continue; // đường tâm xét sau cùng, khi đã biết lỗ nào còn thấy
      const [a3, b3] = l.p3;
      const ka = (a3[ax] - pos) * keepSign, kb = (b3[ax] - pos) * keepSign;
      if (ka < -0.05 && kb < -0.05) continue;
      let p0 = a3, p1 = b3;
      if (ka < 0 || kb < 0) {
        const t = ka / (ka - kb);
        const mid = [a3[0] + (b3[0] - a3[0]) * t, a3[1] + (b3[1] - a3[1]) * t, a3[2] + (b3[2] - a3[2]) * t];
        if (ka < 0) p0 = mid; else p1 = mid;
      }
      const mp = [(p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, (p0[2] + p1[2]) * 0.5];
      const hid = hiddenBehind(add(mp, mul(w, 0.25)));
      if (hid && !showHiddenAfter) continue;
      targetLines.push({t: hid ? 'h' : 'v', a: P2(p0), b: P2(p1), p3: [p0, p1]});
    }

    if (!prep && voxAnalysis) {
      for (const [a3, b3] of voxAnalysis.edges3) {
        const d = [b3[0] - a3[0], b3[1] - a3[1], b3[2] - a3[2]];
        const len = Math.hypot(...d);
        if (len < 1e-4 || Math.abs(dot(d, w) / len) > 0.995) continue;
        const ka = (a3[ax] - pos) * keepSign, kb = (b3[ax] - pos) * keepSign;
        if (ka < -0.05 && kb < -0.05) continue;
        let p0 = a3, p1 = b3;
        if (ka < 0 || kb < 0) {
          const t = ka / (ka - kb);
          const mid = [a3[0] + d[0] * t, a3[1] + d[1] * t, a3[2] + d[2] * t];
          if (ka < 0) p0 = mid; else p1 = mid;
        }
        const mp = [(p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, (p0[2] + p1[2]) * 0.5];
        const hid = hiddenBehind(add(mp, mul(w, 0.35)));
        if (hid && !showHiddenAfter) continue;
        targetLines.push({t: hid ? 'h' : 'v', a: P2(p0), b: P2(p1)});
      }
    }
  }

  // Đường tâm chỉ vẽ cho lỗ còn nhìn thấy trên hình cắt (có đường tròn hoặc đường sinh của lỗ), không để đường tâm lơ lửng.
  for (const l of baseViews[planeKey] || []) if (l.t === 'c' && tamConThay(l, targetLines)) targetLines.push(l);

  let cutMark = null;
  if (planeKey === 'front') cutMark = {view: 'top', code: 'A', a: [bbox.min[0] - 14, pos], b: [bbox.max[0] + 14, pos], arrowDir: [0, 1]}; // mũi tên hướng LÊN (về phía phần giữ lại phía sau)
  else if (planeKey === 'top') cutMark = {view: 'front', code: 'B', a: [bbox.min[0] - 9, pos], b: [bbox.max[0] + 9, pos], arrowDir: [0, -1]};
  else cutMark = {view: 'front', code: 'C', a: [pos, bbox.min[1] - 5], b: [pos, bbox.max[1] + 5], arrowDir: [1, 0]};

  const views = {...baseViews, [planeKey]: targetLines};
  return {
    views,
    hatch: {[planeKey]: sec.hatch2D},
    hatch3D: sec.hatch3D,
    contour3D: sec.contour3D,
    cutMark,
    hasHit: sec.hasHit,
    title: `${mode === 'only' ? 'Mặt cắt' : 'Hình cắt'} ${def.code}–${def.code}`,
  };
}
