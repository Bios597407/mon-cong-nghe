// Cảnh 3D: động cơ trong suốt phát sáng nổi trên hình camera. Dùng nguyên mô hình buildEngine() của bài Động cơ xăng 4 kì.
import * as THREE from 'three';
import {buildEngine, YC, DECK} from '../engine.js';
import {UNITS} from '../cum.js';

const V3 = THREE.Vector3, mem = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, kep = (v, a, b) => Math.max(a, Math.min(b, v));
const cau = (id) => UNITS.find((u) => u.id === id);
// Bảy cụm để học. di: quãng dời dọc trục máy khi bung (m); tre: cụm lớn ra trước, cụm nhỏ theo sau
export const CUM = [
  {id: 'khuyu', tv: ['khuyu'], di: -0.150, tre: 0, ten: 'Trục khuỷu, bánh đà', y: 'Đổi chuyển động lên xuống của pít-tông thành chuyển động quay.'},
  {id: 'truyen', tv: ['truyen'], di: -0.070, tre: 0.22, ten: 'Thanh truyền', y: 'Nối pít-tông với trục khuỷu.'},
  {id: 'pitong', tv: ['pitong'], di: 0, tre: 0.26, ten: 'Pít-tông', y: 'Nhận áp lực khí cháy rồi truyền xuống thanh truyền.'},
  {id: 'xilanh', tv: ['xilanh'], di: 0.110, tre: 0.05, ten: 'Xi lanh', y: 'Dẫn hướng cho pít-tông. Cánh bên ngoài toả nhiệt ra không khí.'},
  {id: 'nap', tv: ['nap'], di: 0.145, tre: 0.09, ten: 'Nắp máy', y: 'Cùng xi lanh và đỉnh pít-tông tạo thành buồng cháy.'},
  {id: 'bugi', tv: ['bugi'], di: 0.235, tre: 0.3, ten: 'Bugi', y: 'Phóng tia lửa điện đốt hoà khí ở cuối kì nén.'},
  {id: 'phoikhi', tv: ['xupap', 'cam', 'como'], di: 0.350, tre: 0.14, ten: 'Cơ cấu phân phối khí', y: 'Đóng, mở cửa nạp và cửa thải đúng lúc.'},
];
const PHU = ['cacte', 'nap_nl', 'xa', 'khoidong', 'dau', 'napday', 'cuonlua'];
const HUONG = {cacte: [0, -0.25, 0], nap_nl: [-0.25, 0, 0], xa: [0.25, 0, 0], khoidong: [0.2, -0.05, 0], dau: [0, -0.3, 0], napday: [0, 0.25, 0], cuonlua: [-0.15, 0.1, -0.1]};
const VO = [...PHU.filter((i) => i !== 'dau'), 'xilanh', 'nap'];
const TAMY = 0.180, MAU = {thuong: '#58c9ea', chua: '#58c9ea', roi: '#5fe08f', cam: '#ffb02e'};
export const R_TAY = 0.082;

export function dungCanh(canvas) {
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'high-performance'});
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.localClippingEnabled = true; renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 12); cam.position.z = 3.4;
  { // ánh sáng môi trường dựng sẵn, không cần tải ảnh
    const e = new THREE.Scene(); e.background = new THREE.Color('#5b6672');
    const den = (w, h, p, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(1, 1, 1).multiplyScalar(k), side: THREE.DoubleSide})); m.position.set(...p); m.lookAt(0, 0, 0); e.add(m); };
    den(10, 10, [0, 12, 4], 3); den(3, 12, [-10, 3, 6], 4); den(3, 12, [10, 3, 2], 2.5); den(14, 3, [0, -2, 12], 1.4);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(e, 0.03).texture; pm.dispose();
  }
  const sun = new THREE.DirectionalLight('#fff', 1.6); sun.position.set(-2, 4, 5); scene.add(sun, new THREE.HemisphereLight('#fff', '#8a93a0', 0.7));

  const G = buildEngine(), xoayG = new THREE.Group(), nghieng = new THREE.Group();
  scene.add(xoayG); xoayG.add(nghieng); nghieng.add(G.root);
  // Cuộn đánh lửa gắn trên khung: rút bugi thì chỉ bugi và dây đi theo tay
  const cl = new THREE.Group(); G.root.add(cl); cl.add(G.UNIT.bugi.children[1]); G.UNIT.cuonlua = cl;
  G.root.children.forEach((o) => { if (o.isInstancedMesh) o.frustumCulled = false; });

  // Xích cam và dây cao áp nối hai cụm nên chỉ hiện lúc máy ráp kín
  const noiCum = [G.UNIT.cam.children.find((o) => o.isInstancedMesh), G.UNIT.bugi.children[1]];

  // Tay quay gắn ở đầu trục khuỷu, cánh tay quay cùng phía chốt khuỷu
  const vang = new THREE.MeshStandardMaterial({color: '#ffb02e', metalness: 0.2, roughness: 0.4, emissive: '#ff8a00', emissiveIntensity: 0.35});
  const tay = new THREE.Group();
  const them = (g) => { const m = new THREE.Mesh(g, vang); tay.add(m); return m; };
  them(new THREE.CylinderGeometry(0.0075, 0.0075, 0.030, 24).rotateX(Math.PI / 2)).position.z = 0.076;
  them(new THREE.BoxGeometry(0.013, R_TAY, 0.007)).position.set(0, R_TAY / 2, 0.088);
  them(new THREE.CylinderGeometry(0.010, 0.010, 0.007, 24).rotateX(Math.PI / 2)).position.set(0, R_TAY, 0.088);
  const num = them(new THREE.CapsuleGeometry(0.0105, 0.030, 6, 20).rotateX(Math.PI / 2)); num.position.set(0, R_TAY, 0.112);
  G.parts.crank.add(tay);

  // Vật liệu "thuỷ tinh phát sáng": giữa trong, viền sáng
  const kinh = () => new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: {c: {value: new THREE.Color(MAU.thuong)}, a: {value: 1}, n: {value: 0.10}},
    vertexShader: 'varying vec3 N,V;void main(){vec4 m=modelViewMatrix*vec4(position,1.);N=normalize(normalMatrix*normal);V=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform vec3 c;uniform float a,n;varying vec3 N,V;void main(){float f=pow(1.-abs(dot(normalize(N),normalize(V))),2.6);gl_FragColor=vec4(mix(c,vec3(.93,1.,1.),f*.75),(n+f*.72)*a);}'});
  const KINH = {}, goc = new Map();
  for (const id of VO) { KINH[id] = kinh(); G.UNIT[id].traverse((o) => { if (o.isMesh) goc.set(o, o.material); }); }
  let catPlane = null; G.look('cut', null);
  G.root.traverse((o) => { if (!catPlane && o.isMesh && o.material.clippingPlanes?.length) catPlane = o.material.clippingPlanes[0]; });
  const catGoc = catPlane.clone();
  let vo = '';
  function datVo(v) {
    if (v === vo) return; vo = v;
    if (v === 'trong') { G.look('whole', null); goc.forEach((m, o) => { o.material = KINH[VO.find((id) => { let p = o; while (p && p !== G.UNIT[id]) p = p.parent; return p; })]; o.renderOrder = 3; }); }
    else { goc.forEach((m, o) => { o.material = m; o.renderOrder = 0; }); G.look(v === 'cat' ? 'cut' : 'whole', null); }
  }

  // Viền màu cho các cụm đặc
  const phat = {};
  for (const c of CUM) { phat[c.id] = []; for (const id of c.tv) G.UNIT[id].traverse((o) => { const m = goc.get(o) || o.material; if (o.isMesh && m?.emissive && !m.userData.shared && m !== vang) phat[c.id].push(m); }); }
  const mauCum = {};
  function toMau(id, mau, k) {
    const key = mau + k; if (mauCum[id] === key) return; mauCum[id] = key;
    for (const m of phat[id]) { m.emissive.set(mau || '#000'); m.emissiveIntensity = mau ? k : 0; }
    for (const u of CUM.find((c) => c.id === id).tv) if (KINH[u]) { KINH[u].uniforms.c.value.set(mau || MAU.thuong); KINH[u].uniforms.n.value = mau === MAU.cam ? 0.28 : 0.10; }
  }

  const S = {psi: 40, spark: true, real: false, eps: 9, gasK: 1, rpm: 0};
  const N = {yaw: 24, pitch: 10, zoom: 1, px: 0, py: 0, bung: 0, vo: 'trong', hien: 0};  // trạng thái nhìn
  const keo = {}; // độ dời của cụm đang cầm, theo hệ toạ độ động cơ
  let W = 1280, H = 720, pr = 1, le = null, soi = null, coNum = true; const camS = cam.clone();
  const v = new V3(), q = new THREE.Quaternion(), bx = new THREE.Box3(), by = new THREE.Box3();
  const doc = () => W / H < 0.95; // màn hình dọc thì bung dọc
  const caoM = 2 * 3.4 * Math.tan(Math.PI / 12);

  function khung(w, h, dpr) { W = w; H = h; pr = dpr; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  const tyLe = () => { // vừa khung lúc ráp và lúc bung
    // le: phần màn hình bị thanh và bảng của tiết dạy chiếm; động cơ chỉ dùng phần còn lại
    const f = le ? Math.max(0.2, (H - le.t - le.b) / H) : 1, fx = le ? (W - le.l - le.r) / W : 1, day = le ? 0.80 : 0.60;
    const rongM = caoM * W / H * fx, cM = caoM * f, e = mem(N.bung), a = Math.min(cM * day / 0.37, rongM * 0.88 / 0.40), b = doc() ? Math.min(cM * (le ? 0.86 : 0.55) / 0.86, rongM * 0.8 / 0.2) : Math.min(rongM * 0.88 / 0.86, cM * 0.55 / 0.24);
    return (a + (b - a) * e) * N.zoom * Math.max(0.001, mem(N.hien));
  };
  function capNhat() {
    const k = N.bung, ex = k > 0.004;
    datVo(ex ? 'trong' : N.vo);
    G.update(S); G.hideFx(k > 0.02); if (k < 0.03 && coNum) { if (!tay.parent) G.parts.crank.add(tay); } else tay.removeFromParent(); for (const o of noiCum) o.visible = k < 0.03;
    for (const c of CUM) { const e = mem((k - c.tre * 0.9) / (1 - 0.27)); for (const id of c.tv) { const u = G.UNIT[id]; u.position.set(0, c.di * e, 0); u.quaternion.identity(); } }
    for (const id of PHU) {
      const u = G.UNIT[id], e = mem(k / 0.42), d = HUONG[id]; u.visible = e < 0.99; u.position.set(d[0] * e, d[1] * e, d[2] * e);
      if (KINH[id]) KINH[id].uniforms.a.value = (id === 'cacte' || id === 'napday' ? 1 : 0.75) * (1 - e);
    }
    const e = mem(k), tl = tyLe(), quayNghieng = doc() ? 0 : -Math.PI / 2 * e;
    if (le) xoayG.position.set((N.px + (le.l - le.r) / 2 / H) * caoM, (N.py + (le.b - le.t) / 2 / H + 0.012 * (1 - e)) * caoM, 0);
    else xoayG.position.set(N.px * caoM, N.py * caoM + caoM * (0.03 + (doc() ? 0.055 : 0.02) * e), 0); xoayG.scale.setScalar(tl);
    xoayG.rotation.set(N.pitch * Math.PI / 180, N.yaw * Math.PI / 180, 0, 'XYZ');
    nghieng.rotation.z = quayNghieng; G.root.position.y = -(TAMY + ((doc() ? 0.290 : 0.250) - TAMY) * e);
    xoayG.updateMatrixWorld(true);
    for (const id in keo) {
      const p = keo[id], c = CUM.find((x) => x.id === id); if (!p) continue;
      for (const u of c.tv) { G.UNIT[u].position.add(p.d); }
      if (p.xoay) { // xoay quanh tâm cụm để nhìn đủ các mặt
        hop(c, by); const t = by.getCenter(new V3()); G.root.worldToLocal(t); q.setFromAxisAngle(v.set(0, 1, 0), p.xoay);
        for (const u of c.tv) { const g = G.UNIT[u], r = g.position.clone().sub(t).applyQuaternion(q).add(t); g.position.copy(r); g.quaternion.copy(q); }
      }
    }
    catPlane.copy(catGoc).applyMatrix4(G.root.matrixWorld);
  }
  const hop = (c, ra) => { ra.makeEmpty(); for (const id of c.tv) for (const o of G.UNIT[id].children) { if (noiCum.includes(o)) continue; o.updateWorldMatrix(true, true); bx.setFromObject(o); ra.union(bx); } return ra; };
  const ra2d = (p) => { v.copy(p).project(cam); return {x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H}; };
  // khung chữ nhật của cụm trên màn hình
  function khungCum(id) {
    const b = hop(CUM.find((c) => c.id === id), by); let l = 1e9, r = -1e9, t = 1e9, d = -1e9;
    for (let i = 0; i < 8; i++) { const s = ra2d(new V3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); l = Math.min(l, s.x); r = Math.max(r, s.x); t = Math.min(t, s.y); d = Math.max(d, s.y); }
    return {l, r, t, d, x: (l + r) / 2, y: (t + d) / 2, w: r - l, h: d - t};
  }
  const pxM = () => caoM / H; // mét cảnh trên một điểm ảnh, ở mặt phẳng giữa
  // đổi độ dời trên màn hình (px) sang hệ toạ độ của động cơ
  const dich = (dx, dy, dz = 0) => new V3(dx * pxM(), -dy * pxM(), dz).applyQuaternion(G.root.getWorldQuaternion(q).invert()).divideScalar(Math.max(0.01, xoayG.scale.x));
  const tamKhuyu = () => ra2d(G.root.localToWorld(new V3(0, YC, 0.112)));
  // góc tay quay (độ, theo chiều kim đồng hồ từ điểm cao nhất) ứng với một điểm trên màn hình
  function gocTay(p) {
    const o = tamKhuyu(), A = ra2d(G.root.localToWorld(new V3(0, YC + R_TAY, 0.112))), B = ra2d(G.root.localToWorld(new V3(R_TAY, YC, 0.112)));
    const ux = B.x - o.x, uy = B.y - o.y, wx = A.x - o.x, wy = A.y - o.y, det = ux * wy - uy * wx, dx = p.x - o.x, dy = p.y - o.y;
    if (Math.abs(det) < 0.12 * Math.hypot(ux, uy) * Math.hypot(wx, wy) || Math.hypot(dx, dy) < 18) return null;
    return Math.atan2((dx * wy - dy * wx) / det, (ux * dy - uy * dx) / det) * 180 / Math.PI;
  }
  const numTay = () => { num.updateWorldMatrix(true, false); return ra2d(num.getWorldPosition(new V3())); };
  const dauBugi = () => { const o = G.parts.plug; o.updateWorldMatrix(true, false); return ra2d(o.localToWorld(new V3(0, 0.036, 0))); };
  const chanBugi = () => { const o = G.parts.plug; o.updateWorldMatrix(true, false); return ra2d(o.localToWorld(new V3(0, 0, 0))); };
  const buongChay = () => ra2d(G.root.localToWorld(new V3(0, DECK, 0)));
  // Khung soi buồng cháy: vẽ thêm một lần, phóng to đúng vùng buồng cháy
  function ve() {
    renderer.setClearColor(0, 0); renderer.render(scene, cam); if (!soi || N.bung > 0.02) return;
    const c = ra2d(G.root.localToWorld(new V3(0, DECK - 0.020, 0))), z = soi.h / (0.122 * xoayG.scale.x / pxM()), y = H - soi.y - soi.h;
    camS.copy(cam); camS.setViewOffset(W, H, c.x - soi.w / z / 2, c.y - soi.h / z / 2, soi.w / z, soi.h / z);
    renderer.setScissorTest(true); renderer.setScissor(soi.x, y, soi.w, soi.h); renderer.setViewport(soi.x, y, soi.w, soi.h); renderer.setClearColor('#dfe6ea', 1); renderer.render(scene, camS);
    renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H);
  }
  return {S, N, keo, khung, capNhat, ve, V3, dat: (o) => { le = o.le || null; soi = o.soi || null; }, le: () => le || {t: 0, b: 0, l: 0, r: 0}, hienNum: (v) => { coNum = v; }, khungCum, dich, tamKhuyu, gocTay, numTay, dauBugi, chanBugi, buongChay, toMau, MAU, renderer, G, doc, kep, ra2d, kinhThuoc: () => [W, H, pr], xoayG};
}
