// Hình khối 3D Động cơ xăng 4 kì 1 xi-lanh (Honda Wave Alpha 110): Tiếp xúc chuẩn Cam – Cò mổ – Xupap, Xích cam 2:1 & Box3 chạm sàn 0,000 m.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, slab, rrect, hole, merge} from '../kit/shapes.js';
import {E, R, pinDist, gapH, liftIn, liftEx, chargeOf, TIMING} from './kin.js';
import {buildAuxEngineSystems} from './engine_sys3d.js';

const V3 = THREE.Vector3;
export const YC = 0.085, DECK = YC + R + E.l + E.ch + gapH(E.eps);
export const CROWN_TDC = YC + R + E.l + E.ch, CROWN_BDC = YC - R + E.l + E.ch;
export const CAMY = DECK + 0.072, VX = 0.0150, CUT_Z = 0.012;
const BORE = E.D / 2;
const lat = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 0), y)), seg);

export function buildEngine() {
  const root = new THREE.Group(), clipPlane = new THREE.Plane(new V3(0, 0, -1), CUT_Z), clipGiua = new THREE.Plane(new V3(0, 0, -1), 0), ALL = []; // clipGiua: cắt đúng giữa ống nạp, bộ chế hoà khí, ống xả để thấy dòng khí
  const SYS = {frame: [], crank: [], valve: [], fuel: [], ign: [], cool: [], lube: [], start: [], gas: []};
  const mesh = (geo, mat0, sys, {clip = false, parent = root, cast = true, shell = false} = {}) => {
    const mat = mat0.userData.shared ? mat0 : mat0.clone(); if (clip) mat.side = THREE.DoubleSide;
    mat.userData.o = {op: mat.opacity, tr: mat.transparent, dw: mat.depthWrite};
    const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true;
    Object.assign(m.userData, {sys, clip, shell, cast}); parent.add(m); SYS[sys].push(m); ALL.push(m); return m;
  };
  const alu = MAT.satin('#c4c7ca'), aluDark = MAT.satin('#9ea3a8'), finMat = MAT.satin('#b9bdc1'), steel = MAT.steel(), dark = MAT.satin('#2c2f33');

  // 1. Thân máy, chân đế chạm sàn y = 0.0000 m, xi-lanh cánh tản nhiệt & nắp máy
  const mFeet = mesh(merge([rbox(0.038, 0.010, 0.126, 0.002).translate(-0.070, 0.005, -0.004), rbox(0.038, 0.010, 0.126, 0.002).translate(0.070, 0.005, -0.004)]), aluDark, 'frame', {clip: true, shell: true});
  const mCase = mesh(rbox(0.20, 0.15, 0.13, 0.03), alu, 'frame', {clip: true, shell: true}); mCase.position.set(0, YC - 0.005, -0.004);
  const barrelY0 = YC + 0.07;
  const mBarrel = mesh(lat([[BORE + 0.0002, barrelY0], [0.034, barrelY0], [0.034, DECK], [BORE + 0.0002, DECK]], 64), aluDark, 'frame', {clip: true, shell: true});
  const finShape = (w, d, r) => { const s = rrect(w, d, 0.008); if (r > 0) s.holes.push(hole(0, 0, r)); return s; };
  const fins = [];
  for (let y = barrelY0 + 0.008; y < DECK - 0.004; y += 0.0105) {
    const w = 0.10 - (DECK - y) * 0.12, g = slab(finShape(w, w * 0.92, 0.0335), 0.0028, 0.0008, 24);
    g.rotateX(Math.PI / 2); g.translate(0, y, 0); fins.push(g);
  }
  const mFins = mesh(merge(fins), finMat, 'cool', {clip: true, shell: true});
  const mHead = mesh(rbox(0.11, 0.05, 0.10, 0.012).translate(0, DECK + 0.025, 0), alu, 'frame', {clip: true, shell: true});
  const hf = [0, 1, 2].map((k) => slab(finShape(0.13 - k * 0.012, 0.12 - k * 0.012, 0), 0.0028, 0.0008, 16).rotateX(Math.PI / 2).translate(0, DECK + 0.006 + k * 0.013, 0));
  const mHf = mesh(merge(hf), finMat, 'cool', {clip: true, shell: true});
  const mCover = mesh(rbox(0.085, 0.04, 0.085, 0.014).translate(0, CAMY + 0.008, 0), alu, 'frame', {clip: true, shell: true});

  // 2. Cơ cấu Trục khuỷu – Thanh truyền – Pít-tông
  const crank = new THREE.Group(); crank.position.set(0, YC, 0); root.add(crank);
  // Hai cổ khuỷu nằm ngoài hai má khuỷu; khoảng giữa để trống cho đầu to và thân thanh truyền đi qua
  for (const [a, b, r] of [[-0.043, -0.0205, 0.0115], [-0.105, -0.043, 0.0075], [0.0205, 0.065, 0.0115]]) mesh(new THREE.CylinderGeometry(r, r, b - a, 32).rotateX(Math.PI / 2).translate(0, 0, (a + b) / 2), steel, 'crank', {parent: crank});
  const web = () => { const s = new THREE.Shape(); s.absarc(0, 0, 0.044, 0, Math.PI * 2, false); return slab(s, 0.009, 0.0012, 48); };
  for (const z of [-0.0185, 0.0185]) mesh(web().translate(0, 0, z), MAT.satin('#7d8287'), 'crank', {parent: crank}).userData.maTruoc = z > 0;
  const cw = new THREE.Shape(); cw.absarc(0, 0, 0.0435, Math.PI * 0.18, Math.PI * 0.82, false); cw.lineTo(0, -0.004);
  for (const z of [-0.0185, 0.0185]) mesh(slab(cw, 0.0115, 0.001, 32).rotateZ(Math.PI).translate(0, 0, z), MAT.satin('#6f7479'), 'crank', {parent: crank}).userData.maTruoc = z > 0;
  mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.028, 24).rotateX(Math.PI / 2).translate(0, R, 0), steel, 'crank', {parent: crank});
  mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.014, 64).rotateX(Math.PI / 2).translate(0, 0, -0.088), MAT.satin('#4a4e53'), 'crank', {parent: crank}).userData.banhDa = true;
  for (let k = 0; k < 6; k++) mesh(new THREE.BoxGeometry(0.014, 0.008, 0.003).translate(0, 0.042, -0.0805).rotateZ((k * Math.PI) / 3), MAT.satin('#c9a227'), 'crank', {parent: crank}).userData.banhDa = true;

  const spr = (r, n, z, parent, sys) => {
    const s = new THREE.Shape();
    for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? r : r - 0.0022; i ? s.lineTo(rr * Math.sin(a), rr * Math.cos(a)) : s.moveTo(0, rr); }
    return mesh(slab(s, 0.004, 0.0004, 4).translate(0, 0, z), MAT.satin('#d9822b'), sys, {parent}); // hai đĩa xích cùng màu cam để đối chiếu 16 và 32 răng
  };
  spr(0.0115, 16, -0.05, crank, 'valve');

  const rodS = new THREE.Shape(); rodS.absarc(0, 0, 0.0165, Math.PI * 1.05, Math.PI * 1.95, false); rodS.lineTo(0.007, E.l - 0.006);
  rodS.absarc(0, E.l, 0.0095, -Math.PI * 0.25, Math.PI * 1.25, false); rodS.lineTo(-0.007, E.l - 0.006); rodS.closePath();
  rodS.holes.push(hole(0, 0, 0.0087), hole(0, E.l, 0.0058));
  const rod = mesh(slab(rodS, 0.012, 0.0012, 32), steel, 'crank');
  const pist = new THREE.Group(); root.add(pist);
  const crownMat = mesh(lat([[0, -0.018], [BORE - 0.0006, -0.018], [BORE - 0.0003, 0.012], [BORE - 0.0002, E.ch - 0.0015], [BORE - 0.0016, E.ch], [0, E.ch]], 64), MAT.anod('#d3d6d9'), 'crank', {parent: pist}).material;
  for (const y of [0.0105, 0.0145, 0.0185]) mesh(lat([[BORE + 0.0001, y - 0.0007], [BORE + 0.0001, y + 0.0007]], 64), dark, 'crank', {parent: pist, cast: false});
  mesh(new THREE.CylinderGeometry(0.0058, 0.0058, 0.044, 20).rotateX(Math.PI / 2), steel, 'crank', {parent: pist});

  const gasMat = new THREE.MeshBasicMaterial({color: '#7fb0d8', transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide}); gasMat.userData.shared = true;
  const gas = mesh(new THREE.CylinderGeometry(BORE - 0.0004, BORE - 0.0004, 1, 64).translate(0, 0.5, 0), gasMat, 'gas', {clip: true, cast: false}); gas.renderOrder = 2;

  // 3. Cơ cấu Phân phối khí: Cam – Cò mổ (đồng phẳng Z với vấu cam, tỉ số đòn 1:1 chạm khít đuôi xupap 0,0 mm) – Xích cam 2:1
  const STEM_H = CAMY - DECK - 0.0105;
  const valve = (x) => {
    const g = new THREE.Group(); g.position.set(x, DECK, 0); root.add(g);
    mesh(lat([[0, -0.0018], [0.0085, -0.0018], [0.0085, -0.0006], [0.0034, 0.003], [0.0023, 0.006], [0.0023, STEM_H], [0, STEM_H]], 36), steel, 'valve', {parent: g});
    mesh(lat([[0.0025, STEM_H - 0.008], [0.0082, STEM_H - 0.008], [0.0082, STEM_H - 0.005], [0.0025, STEM_H - 0.005]], 28), steel, 'valve', {parent: g});
    return g;
  };
  const vIn = valve(-VX), vEx = valve(VX);
  const springG = (() => { const pts = []; for (let i = 0; i <= 200; i++) { const t = i / 200, a = t * Math.PI * 12; pts.push(new V3(0.0070 * Math.cos(a), t, 0.0070 * Math.sin(a))); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.0011, 6, false); })();
  const spIn = mesh(springG, MAT.satin('#3a6e9c'), 'valve'), spEx = mesh(springG, MAT.satin('#3a6e9c'), 'valve');

  const cam = new THREE.Group(); cam.position.set(0, CAMY, 0); root.add(cam);
  mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.09, 24).rotateX(Math.PI / 2).translate(0, 0, -0.02), steel, 'valve', {parent: cam});
  const camWheel = new THREE.Group(); camWheel.position.set(0, CAMY, 0); root.add(camWheel);
  spr(0.023, 32, -0.05, camWheel, 'valve');
  const lobes = new THREE.Group(); cam.add(lobes);
  const lobeMat = MAT.satin('#7d8287'); lobeMat.userData.o = {op: 1, tr: false, dw: true}; lobeMat.userData.shared = true;
  const buildLobes = (real) => {
    lobes.clear(); const T = real ? TIMING.real : TIMING.ideal;
    for (const [k, z, sign] of [['in', -0.009, -1], ['ex', 0.009, 1]]) {
      const [a, b] = T[k], dur = (b - a) / 2, mid = (a + b) / 4, s = new THREE.Shape();
      for (let i = 0; i <= 120; i++) {
        const phi = (i / 120) * 360 - 180, x = phi / dur + 0.5, rr = 0.0085 + E.lift * (x >= 0 && x <= 1 ? Math.sin(Math.PI * x) ** 2 : 0), ang = (phi * Math.PI) / 180;
        i ? s.lineTo(rr * Math.sin(ang), rr * Math.cos(ang)) : s.moveTo(rr * Math.sin(ang), rr * Math.cos(ang));
      }
      const m = new THREE.Mesh(slab(s, 0.007, 0.0006, 4).translate(0, 0, z), lobeMat);
      m.castShadow = true; Object.assign(m.userData, {sys: 'valve', part: 'cam', mid, k, sign}); lobes.add(m);
    }
    if (look.mode) look();
  };
  const rocker = (sign, zLobe) => {
    const g = new THREE.Group(); g.position.set(sign * 0.0055, CAMY - 0.0105, 0); root.add(g);
    const hub = new THREE.CylinderGeometry(0.0032, 0.0032, 0.024, 16).rotateX(Math.PI / 2).translate(0, 0, zLobe * 0.5);
    const outArm = rbox(0.0105, 0.0038, 0.0050, 0.001).translate(sign * 0.0048, 0.0022, 0);
    const screwTip = new THREE.SphereGeometry(0.0018, 12, 10).translate(sign * 0.0095, 0.0018, 0);
    const inArm = rbox(0.0042, 0.0102, 0.0055, 0.001).rotateZ(-sign * 0.28).translate(sign * 0.0015, 0.0048, zLobe);
    const pad = new THREE.CylinderGeometry(0.0022, 0.0022, 0.0062, 14).rotateX(Math.PI / 2).translate(sign * 0.0028, 0.0091, zLobe);
    mesh(merge([hub, outArm, screwTip, inArm, pad]), MAT.satin('#5f6469'), 'valve', {parent: g});
    const tipRef = new THREE.Object3D(); tipRef.position.set(sign * 0.0095, 0, 0);
    const padRef = new THREE.Object3D(); padRef.position.set(sign * 0.0028, 0.0091, zLobe);
    g.add(tipRef, padRef); g.userData.tipRef = tipRef; g.userData.padRef = padRef;
    return g;
  };
  const rkIn = rocker(-1, -0.009), rkEx = rocker(1, 0.009);

  const chainPath = (() => {
    const r1 = 0.0115, r2 = 0.023, phi = -Math.asin((r2 - r1) / (CAMY - YC)), pts = [];
    const arc = (cy, r, a0, a1, n) => { for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push(new V3(r * Math.cos(a), cy + r * Math.sin(a), -0.05)); } };
    const ln = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) { const t = i / n; pts.push(new V3(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, -0.05)); } };
    arc(CAMY, r2, phi, Math.PI - phi, 28); ln(r2 * Math.cos(Math.PI - phi), CAMY + r2 * Math.sin(Math.PI - phi), r1 * Math.cos(Math.PI - phi), YC + r1 * Math.sin(Math.PI - phi), 14);
    arc(YC, r1, Math.PI - phi, 2 * Math.PI + phi, 16); ln(r1 * Math.cos(phi), YC + r1 * Math.sin(phi), r2 * Math.cos(phi), CAMY + r2 * Math.sin(phi), 14);
    return new THREE.CatmullRomCurve3(pts, true, 'centripetal');
  })();
  const NL = 64, links = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0045, 0.0026, 0.005), MAT.satin('#3d4247'), NL);
  links.castShadow = true; links.userData.sys = 'valve'; links.material.userData.o = {op: 1, tr: false, dw: true}; root.add(links); SYS.valve.push(links); ALL.push(links);

  const aux = buildAuxEngineSystems({root, mesh, YC, DECK, CAMY, VX});
  ALL.push(aux.oilSplash); SYS.lube.push(aux.oilSplash);

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new V3(), Sc = new V3(1, 1, 1), GAS = ['#7fb0d8', '#9d86d6', '#ff8a3d', '#a39b92']; let lastReal = false;
  const update = (s) => {
    const th = s.psi % 360, rad = (th * Math.PI) / 180, px = R * Math.sin(rad), py = YC + R * Math.cos(rad), pinY = YC + pinDist(th);
    crank.rotation.z = -rad; pist.position.set(0, pinY, 0); rod.position.set(px, py, 0); rod.rotation.z = Math.atan2(px, pinY - py);
    const crown = pinY + E.ch, ch = chargeOf(s.psi, s.spark), k = ((s.psi % 720) + 720) % 720;
    gas.position.y = crown; gas.scale.y = Math.max(0.0005, DECK - crown); gasMat.color.set(GAS[ch]);
    let op = [0.42, 0.55, 0.8, 0.38][ch];
    if (ch === 2) { const f = Math.max(0, 1 - (k - 360) / 60); gasMat.color.lerp(new THREE.Color('#ffd27a'), f); op = 0.55 + 0.35 * f; }
    if (s.knock && s.spark && k >= 364 && k < 392) { op = 0.95; gasMat.color.set(Math.floor(k * 3) % 2 ? '#ff3b2f' : '#ffd27a'); }
    gasMat.opacity = op * (s.gasK ?? 1) * (look.sys && look.sys !== 'gas' && look.sys !== 'crank' ? 0.15 : 1);

    if (s.real !== lastReal) { buildLobes(s.real); lastReal = s.real; }
    const li = liftIn(s.psi, s.real) * E.lift, le = liftEx(s.psi, s.real) * E.lift, base = DECK + 0.018;
    vIn.position.y = DECK - li; vEx.position.y = DECK - le;
    spIn.position.set(-VX, base, 0); spIn.scale.y = DECK + STEM_H - 0.008 - li - base;
    spEx.position.set(VX, base, 0); spEx.scale.y = DECK + STEM_H - 0.008 - le - base;
    rkIn.rotation.z = Math.asin(Math.min(0.95, li / 0.0095));
    rkEx.rotation.z = -Math.asin(Math.min(0.95, le / 0.0095));
    const camAng = (s.psi / 2) % 360;
    for (const m of lobes.children) m.rotation.z = -((camAng - m.userData.mid + m.userData.sign * 109.8) * Math.PI) / 180;
    camWheel.rotation.z = -(camAng * Math.PI) / 180;
    for (let i = 0; i < NL; i++) {
      const u = ((i / NL + (s.psi / 360) * (0.0115 * 2 * Math.PI) / chainPath.getLength()) % 1 + 1) % 1;
      chainPath.getPointAt(u, P); Q.setFromUnitVectors(new V3(1, 0, 0), chainPath.getTangentAt(u)); M.compose(P, Q, Sc); links.setMatrixAt(i, M);
    }
    links.instanceMatrix.needsUpdate = true;
    aux.updateAux(s, li, le, look.sys === 'start');
    crownMat.emissive.set(k >= 360 && k < 540 && s.spark && gas.visible ? '#e3562a' : '#000000');
    crownMat.emissiveIntensity = k >= 360 && k < 540 ? 0.35 * Math.max(0, 1 - (k - 360) / 180) : 0;
  };

  function look(mode = look.mode, sys = look.sys) {
    look.mode = mode; look.sys = sys;
    for (const o of [...ALL, ...lobes.children]) {
      const u = o.userData, own = u.sys === 'gas' ? 'crank' : u.sys, on = !sys || own === sys, out = look.ghost.has(u.part);
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (m === gasMat) { m.clippingPlanes = mode === 'cut' ? [clipPlane] : []; continue; }
        const b = m.userData.o || {op: 1, tr: false, dw: true}; let op = b.op, tr = b.tr, dw = b.dw;
        if (u.shell && mode === 'glass') { op = 0.2; tr = true; dw = false; }
        if ((u.banhDa || u.sys === 'start' || o === aux.mCoil || o === aux.mLead) && mode === 'glass' && !sys && !out) { op = u.banhDa ? 0.22 : 0.1; tr = true; dw = false; } // nhìn xuyên bánh đà, nhông đề, cuộn đánh lửa để thấy hai đĩa xích nằm phía trong
        if (u.maTruoc && mode !== 'whole' && !out) { op = 0.16; tr = true; dw = false; } // má khuỷu trước trong suốt để thấy chốt khuỷu và đầu to thanh truyền
        if (!on) { op = Math.min(op, own === 'crank' && (sys === 'lube' || sys === 'start') ? 0.3 : 0.07); tr = true; dw = false; } // bôi trơn, khởi động: giữ bóng mờ trục khuỷu để thấy chúng ăn vào đâu
        if (out) { op = b.op; tr = b.tr; dw = b.dw; }
        m.opacity = op; m.transparent = tr; m.depthWrite = dw; m.clippingPlanes = u.clip && mode === 'cut' && !out ? [u.clip === 'giua' ? clipGiua : clipPlane] : []; m.needsUpdate = true;
      }
      o.castShadow = (on || out) && u.cast !== false;
    }
  }
  look.mode = 'cut'; look.sys = null; look.ghost = new Set(); buildLobes(false); look('cut', null);

  const UNIT = {}, put = (id, ...objs) => { const g = UNIT[id] || (UNIT[id] = new THREE.Group()); g.name = id; root.add(g); for (const o of objs) { g.add(o); o.traverse((x) => { x.userData.part = id; }); } };
  put('cacte', mFeet, mCase); put('khuyu', crank); put('truyen', rod, aux.dipper); put('pitong', pist); put('xilanh', mBarrel, mFins);
  put('xupap', vIn, vEx, spIn, spEx); put('nap', mHead, mHf); put('cam', cam, camWheel, links); put('como', rkIn, rkEx); put('napday', mCover);
  put('bugi', aux.plug, aux.mCoil, aux.mLead); put('nap_nl', aux.mIn, aux.mCarb, aux.mHong, aux.mVoi, aux.mFloat, aux.mAir, aux.dIn); put('xa', aux.mEx, aux.dEx);
  put('khoidong', aux.startGrp); put('dau', aux.mOil, aux.oilSplash);
  gas.userData.part = null; aux.spark.userData.part = null;

  const bx = new THREE.Box3(), box = (id) => { const g = UNIT[id]; g.updateMatrixWorld(true); bx.setFromObject(g); return {c: bx.getCenter(new V3()), s: bx.getSize(new V3())}; };
  const lit = new Set(), flash = (id, col) => {
    const g = UNIT[id]; if (!g || (!col && !lit.has(id))) return;
    g.traverse((o) => { if (o.isMesh && o.material && !o.material.userData.shared && o.material.emissive) { o.material.emissive.set(col || '#000000'); o.material.emissiveIntensity = col ? 0.55 : 0; } });
    col ? lit.add(id) : lit.delete(id);
  };
  const hideFx = (on) => { gas.visible = !on; aux.spark.visible = !on; aux.dIn.visible = !on; aux.dEx.visible = !on; aux.oilSplash.visible = !on; };
  return {root, update, look, matCat: [clipPlane, clipGiua], SYS, UNIT, box, flash, hideFx, STEM_H, parts: {vIn, vEx, rkIn, rkEx, lobes, plug: aux.plug, cam, pist, crank, rod, dipper: aux.dipper, stPinion: aux.stPinion, stRing: aux.stRing, mDe: aux.mDe, stIdler: aux.stIdler}};
}
