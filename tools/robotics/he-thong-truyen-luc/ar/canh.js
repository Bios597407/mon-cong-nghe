// Cảnh 3D: hộp số 3 trục của phòng Lab nối với cụm li hợp cắt dọc. Cần số nhận thẳng vị trí tay; ống gài, tốc độ các trục do mô hình tự tính theo.
import * as THREE from 'three';
import {buildGearboxStation} from '../st3_gearbox3d.js';
import {dungLiHop} from '../li_hop_loi.js';
import {computeGearboxState} from '../kinematics_sim.js';

const kep = (v, a, b) => Math.max(a, Math.min(b, v)), RONG = 0.77, CAO = 0.375, TAN = Math.tan(Math.PI / 12);
export function dungCanh(canvas) {
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'high-performance'});
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.05, 12);
  {
    const e = new THREE.Scene(); e.background = new THREE.Color('#6b7682');
    const den = (w, h, p, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(1, 1, 1).multiplyScalar(k), side: THREE.DoubleSide})); m.position.set(...p); m.lookAt(0, 0, 0); e.add(m); };
    den(10, 10, [0, 12, 4], 3); den(3, 12, [-10, 3, 6], 4); den(3, 12, [10, 3, 2], 2.5); den(14, 3, [0, -2, 12], 1.4);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(e, 0.03).texture; pm.dispose();
  }
  const sun = new THREE.DirectionalLight('#fff', 2); sun.position.set(-2, 4, 5); scene.add(sun, new THREE.HemisphereLight('#fff', '#8a93a0', 0.9));

  const st = buildGearboxStation(), U = st.group.userData, g3 = U.g3; g3.children[0].visible = false; // bỏ đế
  const num = U.stickKnob; U.muot = true;
  const LX = -0.315, lh = dungLiHop({dai: -0.297 - LX}); lh.group.position.set(LX, U.yTop, U.z0); g3.add(lh.group); // trục li hợp chính là trục (I) của hộp số
  num.material = new THREE.MeshStandardMaterial({color: '#ffb02e', roughness: 0.4, metalness: 0.1, emissive: '#ff8a00', emissiveIntensity: 0.3}); num.scale.setScalar(1.25);
  const tam = (U.yTop + U.yBot) / 2 + 0.050, xoay = new THREE.Group(); st.group.position.set(0.107, -tam, 0); xoay.add(st.group); scene.add(xoay);
  g3.traverse((o) => { if (o.isInstancedMesh) o.frustumCulled = false; });

  const N = {yaw: -10, pitch: 13}, G0 = {...N}, le = {l: 0, r: 0, t: 0, b: 0}; let W = 1280, H = 720, ppm = 1000; const v = new THREE.Vector3();
  function khung(w, h, dpr) { W = w; H = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h; }
  function capNhat() {
    const rw = Math.max(60, W - le.l - le.r), rh = Math.max(60, H - le.t - le.b); ppm = Math.min(rw * 0.96 / RONG, rh * 0.94 / CAO);
    const d = H / (2 * ppm * TAN); cam.position.set(0, 0, d + 0.06); cam.near = 0.05; cam.far = d + 3; cam.setViewOffset(W, H, W / 2 - (le.l + rw / 2), H / 2 - (le.t + rh / 2), W, H);
    xoay.rotation.set(N.pitch * Math.PI / 180, N.yaw * Math.PI / 180, 0); scene.updateMatrixWorld(true); cam.updateMatrixWorld(true);
  }
  const ra = (p) => { v.copy(p).project(cam); return {x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H}; };
  const diem = (x, y, z) => ra(g3.localToWorld(new THREE.Vector3(x, y, z)));
  let T = 0, aDc = 0;
  function buoc(dt, hop) {
    T += dt; const S = {gear: hop.so, rpm: 2000, clutchPct: hop.con * 100, speed: 0.5, auto: true, station: 'gearbox', gbMode: '3shaft', can: {x: hop.x, y: hop.y}, phanh: hop.phanh};
    st.update(S, T, dt); hop.ra = U.q.ra; aDc += (2000 / 140) * 0.5 * dt; lh.dat(S.clutchPct, aDc, U.shI.rotation.x); capNhat(); return {...computeGearboxState(S), ra: U.q.ra, vao: U.q.vao};
  }
  // Đường mô men đi qua, theo đúng vị trí bánh răng
  const X = {1: 0.074, 2: -0.005, 3: -0.072}, z = 0.034, TR = LX - 0.14;
  const duong = (so) => { const a = U.yTop, b = U.yBot; if (so === 'N') return []; if (so === '4') return [[TR, a, z], [0.25, a, z]].map((p) => diem(...p)); if (so === 'R') return [[TR, a, z], [-0.155, a, z], [-0.155, b, z], [0.148, b, z], [0.148, U.yRev, U.zRev + 0.02], [0.148, a, z], [0.25, a, z]].map((p) => diem(...p)); const x = X[so]; return [[TR, a, z], [-0.155, a, z], [-0.155, b, z], [x, b, z], [x, a, z], [0.25, a, z]].map((p) => diem(...p)); };
  return {N, le, khung, buoc, duong, renderer, ve: () => renderer.render(scene, cam), num: () => ra(num.getWorldPosition(new THREE.Vector3())), rNum: () => Math.max(34, ppm * 0.05), liHop: () => ({p: diem(LX - 0.03, U.yTop - 0.105, 0.02), dia: diem(LX - 0.061, U.yTop - 0.068, 0.02)}), idler: () => ra(U.g11Rev.getWorldPosition(new THREE.Vector3())),
    xoay: (dx, dy) => { N.yaw = kep(N.yaw + dx * 0.16, -42, 42); N.pitch = kep(N.pitch + dy * 0.12, -2, 42); }, lai: () => Object.assign(N, G0), kinhThuoc: () => [W, H]};
}
