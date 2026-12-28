// Toán học thiết diện mặt cắt TCVN 8-50 / ISO 128: sinh đường gạch 45° và đường bao Marching Squares.
export const CUT_DEF = {
  front: {code: 'A', label: 'Cắt đứng A–A', targetView: 'front', markView: 'top', axis: 2, keepSign: -1},
  top:   {code: 'B', label: 'Cắt bằng B–B', targetView: 'top',   markView: 'front', axis: 1, keepSign: -1},
  side:  {code: 'C', label: 'Cắt cạnh C–C', targetView: 'side',  markView: 'front', axis: 0, keepSign: +1},
};

export function makeWorldPt(viewKey, u, v, wCoord) {
  if (viewKey === 'front') return [u, v, wCoord];
  if (viewKey === 'top') return [u, wCoord, v];
  return [-wCoord, v, u];
}

export function computeCrossSection(inRaw, bbox, planeKey, pos, hatchStep = 4.0) {
  const wCoord = planeKey === 'side' ? -pos : pos;
  // Vật liền khối được khai báo bằng nhiều khối con áp mặt vào nhau. Điểm nằm đúng trên mặt áp chung hay đúng trên mép
  // phải tính là "trong vật"; nếu không hình cắt sẽ hiện nét liền không có thật giữa hai khối con và góc bị vẹt.
  const NH = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => { const o = makeWorldPt(planeKey, 0, 0, 0), q = makeWorldPt(planeKey, a * 1e-3, b * 1e-3, 0); return [q[0] - o[0], q[1] - o[1], q[2] - o[2]]; });
  const inWorld = (p) => inRaw(p) || NH.some((d) => inRaw([p[0] + d[0], p[1] + d[1], p[2] + d[2]]));
  const uMin = planeKey === 'side' ? bbox.min[2] : bbox.min[0];
  const uMax = planeKey === 'side' ? bbox.max[2] : bbox.max[0];
  const vMin = planeKey === 'top' ? bbox.min[2] : bbox.min[1];
  const vMax = planeKey === 'top' ? bbox.max[2] : bbox.max[1];

  const hatch2D = [], hatch3D = [];
  const sg = planeKey === 'top' ? -1 : 1; // hình chiếu bằng có trục v hướng xuống: đổi dấu để mọi hình cắt gạch nghiêng cùng một chiều
  const cMin = (sg > 0 ? uMin - vMax : uMin + vMin) - 1, cMax = (sg > 0 ? uMax - vMin : uMax + vMax) + 1;
  const ds = 0.4;
  for (let c = Math.ceil(cMin / hatchStep) * hatchStep; c <= cMax; c += hatchStep) {
    const t0 = Math.max(vMin - 0.5, (sg > 0 ? uMin - c : c - uMax) - 0.5);
    const t1 = Math.min(vMax + 0.5, (sg > 0 ? uMax - c : c - uMin) + 0.5);
    let inside = false, s0 = 0;
    for (let v = t0; v <= t1 + ds * 0.5; v += ds) {
      const u = sg * v + c;
      const p = makeWorldPt(planeKey, u, v, wCoord);
      const on = v <= t1 && inWorld(p);
      if (on && !inside) { inside = true; s0 = v; }
      else if (!on && inside) {
        inside = false;
        const vEnd = v - ds * 0.5, vBeg = s0 - ds * 0.5;
        if (vEnd - vBeg > 0.35) {
          const a2 = [sg * vBeg + c, vBeg], b2 = [sg * vEnd + c, vEnd];
          hatch2D.push({t: 'x', a: a2, b: b2});
          hatch3D.push([makeWorldPt(planeKey, a2[0], a2[1], wCoord), makeWorldPt(planeKey, b2[0], b2[1], wCoord)]);
        }
      }
    }
  }

  const step = 1.0;
  const nu = Math.ceil((uMax - uMin + 4) / step), nv = Math.ceil((vMax - vMin + 4) / step);
  const ou = uMin - 2, ov = vMin - 2;
  const grid = new Uint8Array((nu + 1) * (nv + 1));
  for (let j = 0; j <= nv; j++) {
    const v = ov + j * step;
    for (let i = 0; i <= nu; i++) {
      const u = ou + i * step;
      grid[j * (nu + 1) + i] = inWorld(makeWorldPt(planeKey, u, v, wCoord)) ? 1 : 0;
    }
  }

  const refine = (u1, v1, u2, v2, on1) => {
    let ax = u1, ay = v1, bx = u2, by = v2;
    for (let k = 0; k < 5; k++) {
      const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
      if ((inWorld(makeWorldPt(planeKey, mx, my, wCoord)) ? 1 : 0) === on1) { ax = mx; ay = my; }
      else { bx = mx; by = my; }
    }
    return [(ax + bx) * 0.5, (ay + by) * 0.5];
  };

  const rawSegs = [];
  for (let j = 0; j < nv; j++) {
    const v0 = ov + j * step, v1 = v0 + step;
    for (let i = 0; i < nu; i++) {
      const u0 = ou + i * step, u1 = u0 + step;
      const b0 = grid[j * (nu + 1) + i], b1 = grid[j * (nu + 1) + i + 1];
      const b2 = grid[(j + 1) * (nu + 1) + i + 1], b3 = grid[(j + 1) * (nu + 1) + i];
      const mask = b0 | (b1 << 1) | (b2 << 2) | (b3 << 3);
      if (mask === 0 || mask === 15) continue;
      const eB = (b0 !== b1) ? refine(u0, v0, u1, v0, b0) : null;
      const eR = (b1 !== b2) ? refine(u1, v0, u1, v1, b1) : null;
      const eT = (b3 !== b2) ? refine(u0, v1, u1, v1, b3) : null;
      const eL = (b0 !== b3) ? refine(u0, v0, u0, v1, b0) : null;
      const addS = (p, q) => p && q && rawSegs.push([p, q]);
      switch (mask) {
        case 1: case 14: addS(eL, eB); break;
        case 2: case 13: addS(eB, eR); break;
        case 3: case 12: addS(eL, eR); break;
        case 4: case 11: addS(eR, eT); break;
        case 5: addS(eL, eT); addS(eB, eR); break;
        case 6: case 9: addS(eB, eT); break;
        case 7: case 8: addS(eL, eT); break;
        case 10: addS(eL, eB); addS(eR, eT); break;
      }
    }
  }
  const contour2D = rawSegs.map(([a, b]) => ({t: 'v', a, b}));
  const contour3D = rawSegs.map(([a, b]) => [makeWorldPt(planeKey, a[0], a[1], wCoord), makeWorldPt(planeKey, b[0], b[1], wCoord)]);
  return {hatch2D, hatch3D, contour2D, contour3D, hasHit: hatch2D.length > 0 || contour2D.length > 0};
}
