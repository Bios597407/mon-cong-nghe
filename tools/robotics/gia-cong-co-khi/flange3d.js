// Trạm 6 · Mặt bích 8 bước Bảng 9.1: Có ụ trục chính & trụ bàn dao (Bước 1–6) + Vành lỗ rỗng khít 0 mm đồng pha 100% với mũi khoan (Bước 7–8).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongX, alongY} from '../kit/shapes.js';
import {FLANGE_STEPS, daoTien} from './process_db.js';
import {makeTwistDrillGeo, tronXoay} from './machines3d.js';
import {makeCutHousing, makeGear} from '../kit/cad_cut.js';

const MM = 0.00115;
const LECH = 0.0065; // độ lệch khi gá lần 2 kẹp lệch, vẽ phóng đại khoảng 4 lần cho dễ thấy
const cylX = (r, l, f = 0.001, seg = 24) => alongX(roundCyl(r, -l / 2, l / 2, f, f, seg));
const cylY = (r, h, f = 0.001, seg = 24) => alongY(roundCyl(r, -h / 2, h / 2, f, f, seg));
const setDrag = (o, role = 'prog') => { o.traverse((x) => { x.userData.dragRole = role; }); return o; };
const tag = (o, p) => { o.traverse((x) => { if (!x.userData.part) x.userData.part = p; if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return o; };

function makeFlangeLatheGeo(st, df, p) {
  const k = df === 'no_allowance' && st.step >= 2 ? 0.94 : 1, ch = 1.6 * MM;
  const rRaw = 52.5 * MM * k, rL = st.dLeft * 0.5 * MM * k, rR = st.dRight * 0.5 * MM * k;
  const xL = -st.lenLeft * MM * (df === 'no_allowance' && st.step >= 2 ? 0.95 : 1);
  const xR = st.lenRight * MM;
  const pts = [new THREE.Vector2(0, xL)];
  if (st.chamfLeft) pts.push(new THREE.Vector2(rL - ch, xL), new THREE.Vector2(rL, xL + ch)); else pts.push(new THREE.Vector2(rL, xL));
  if (st.step === 2 || st.step === 5) {
    const xCut = xR * (1 - p); pts.push(new THREE.Vector2(rL, 0));
    if (xCut > 0.001) pts.push(new THREE.Vector2(rRaw, 0), new THREE.Vector2(rRaw, xCut));
    if (df === 'wrong_tool_step5' && st.step === 5 && p > 0.7) pts.push(new THREE.Vector2(rR + 0.0055, xCut), new THREE.Vector2(rR, xCut + 0.0055));
    else pts.push(new THREE.Vector2(rR, xCut));
    pts.push(new THREE.Vector2(rR, xR), new THREE.Vector2(0, xR));
  } else {
    const cStep = st.chamfStep && (st.step > 6 || p > 0.25) && rL > rR + 0.003;
    const cRight = (st.step === 3 && p > 0.3) || (st.chamfRight && (st.step > 6 || p > 0.65));
    if (cStep) pts.push(new THREE.Vector2(rL, -ch), new THREE.Vector2(rL - ch, 0)); else pts.push(new THREE.Vector2(rL, 0));
    if (df === 'wrong_tool_step5' && st.step >= 5) pts.push(new THREE.Vector2(rR + 0.0055, 0), new THREE.Vector2(rR, 0.0055));
    else pts.push(new THREE.Vector2(rR, 0));
    if (cRight) pts.push(new THREE.Vector2(rR, xR - ch), new THREE.Vector2(rR - ch, xR));
    else {
      // Khoả mặt đầu: chỗ dao đã qua thì phẳng ở 20 mm, chỗ dao chưa tới vẫn còn lượng dư 2,5 mm
      const rc = st.step === 1 || st.step === 4 ? daoTien(st, p).r * MM * k : 0, xTho = 22.5 * MM;
      if (rc >= rR) pts.push(new THREE.Vector2(rR, xTho), new THREE.Vector2(0, xTho));
      else { pts.push(new THREE.Vector2(rR, xR)); if (rc > 0.001) pts.push(new THREE.Vector2(rc, xR), new THREE.Vector2(rc, xTho), new THREE.Vector2(0, xTho)); }
    }
    pts.push(new THREE.Vector2(0, xR));
  }
  const geo = tronXoay(pts, 48);
  // Gá lần 2 kẹp lệch: dao cắt cổ Ø50 đồng tâm trục máy, còn vành Ø100 lệch. Dời phần cổ đã tiện về đúng tâm máy.
  if (df === 'unclamp_early' && st.step >= 5) {
    const a = geo.attributes.position;
    for (let i = 0; i < a.count; i++) if (a.getX(i) > -1e-6 && Math.hypot(a.getY(i), a.getZ(i)) <= rR + 1e-6) a.setY(i, a.getY(i) - LECH);
    a.needsUpdate = true;
  }
  return geo;
}

// Vành nằm ngang trên mặt XZ (rotateX(-π/2)): lỗ i tại (+cos(a)*rP, y, +sin(a)*rP) đồng pha 100% với mũi khoan!
function makeHorizontalRing(rOut, thick, yBottom, holeRadii) {
  const s = new THREE.Shape(); s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
  holeRadii.forEach((rh, i) => {
    if (rh <= 0) return;
    const a = (i * Math.PI) / 2, h = new THREE.Path();
    h.absarc(Math.cos(a) * 37.5 * MM, -Math.sin(a) * 37.5 * MM, rh, 0, Math.PI * 2, true); s.holes.push(h);
  });
  const g = new THREE.ExtrudeGeometry(s, {depth: thick, bevelEnabled: false, curveSegments: 28});
  g.rotateX(-Math.PI / 2); g.translate(0, yBottom, 0); return g;
}

export function buildFlangeRig() {
  const c45 = MAT.steel(), tipMat = new THREE.MeshStandardMaterial({color: '#eab308', metalness: 0.7, roughness: 0.25});
  const rawSkin = new THREE.MeshStandardMaterial({color: '#3f444c', roughness: 0.88, metalness: 0.2});
  const errMat = new THREE.MeshStandardMaterial({color: '#dc2626', emissive: '#b91c1c', emissiveIntensity: 0.75});
  const gFlange = new THREE.Group();

  // Kết cấu đỡ trên Máy tiện (Bước 1–6): Ụ trục chính cắt dọc lộ bánh răng + Mâm cặp + Trụ bàn xe dao
  const hsStand = makeCutHousing(0.095, 0.20, 0.145, 0.005, MAT.dark()); hsStand.position.set(-0.095, 0.126, 0);
  const hsGear = makeGear(0.026, 0.012, 16, MAT.steel(), 0.009); hsGear.geometry.rotateY(Math.PI / 2); hsGear.position.set(0.008, 0.039, 0);
  const hsShaft = new THREE.Mesh(cylX(0.010, 0.085), MAT.steel()); hsShaft.position.set(0.008, 0.039, 0);
  hsShaft.userData.keepXray = true; hsStand.add(hsGear, hsShaft);
  const flChuck = new THREE.Group();
  const chDisk = new THREE.Mesh(cylX(0.072, 0.028, 0.003), MAT.steel()); chDisk.position.x = -0.015;
  const chJaws = [0, 1, 2].map((i) => {
    const a = (i * Math.PI * 2) / 3, jw = new THREE.Mesh(rbox(0.018, 0.016, 0.020, 0.002), MAT.dark()), grp = new THREE.Group();
    jw.position.set(0.007, 0.068, 0); grp.rotation.x = a; grp.add(jw); flChuck.add(grp); return jw;
  });
  flChuck.add(chDisk);
  const flLatheWrap = new THREE.Group(); flLatheWrap.position.set(0.004, 0.165, 0);
  const flLatheMesh = new THREE.Mesh(makeFlangeLatheGeo(FLANGE_STEPS[2], 'none', 0.5), c45);
  flLatheWrap.add(flLatheMesh);
  const latheTool = new THREE.Group();
  const toolPost = new THREE.Mesh(rbox(0.044, 0.132, 0.048, 0.004), MAT.anod('#384250')); toolPost.position.set(0, -0.073, 0.046);
  const lShank = new THREE.Mesh(rbox(0.015, 0.015, 0.056, 0.002), MAT.steel()); lShank.position.set(0, 0, 0.032);
  const lTip = new THREE.Mesh(rbox(0.013, 0.011, 0.018, 0.001), tipMat); lTip.position.set(0, 0.001, 0.004);
  latheTool.add(toolPost, lShank, lTip); setDrag(latheTool);

  // Kết cấu trên Máy khoan đứng (Bước 7–8): Bàn khoan đặt sát sàn + Đồ gá đỡ vành + Vành rỗng khít 0 mm
  const yTbl = 0.098, yStep = yTbl + 20 * MM, yMid = yStep + 11 * MM, yTop = yStep + 20 * MM;
  const drillStand = new THREE.Group();
  const drillTbl = new THREE.Mesh(rbox(0.22, 0.072, 0.19, 0.004), MAT.anod('#485363')); drillTbl.position.set(0, 0.062, 0);
  const fixture = new THREE.Mesh(new THREE.CylinderGeometry(54 * MM, 56 * MM, 20 * MM, 28, 1, true), MAT.dark()); fixture.position.set(0, yTbl + 10 * MM, 0);
  const drBoss = new THREE.Mesh(cylY(25 * MM, 20 * MM, 0.001, 32), c45); drBoss.position.set(0, yTbl + 10 * MM, 0);
  const drBackRing = new THREE.Mesh(makeHorizontalRing(50 * MM, 11 * MM, yStep, [4.5 * MM, 4.5 * MM, 4.5 * MM, 4.5 * MM]), c45);
  const drTopRing = new THREE.Mesh(makeHorizontalRing(50 * MM, 9 * MM, yMid, [7 * MM, 7 * MM, 7 * MM, 7 * MM]), c45);
  const badTapRing = new THREE.Mesh(new THREE.TorusGeometry(9 * MM, 0.0022, 6, 18), errMat); badTapRing.rotation.x = Math.PI / 2; badTapRing.position.set(37.5 * MM, yTop + 0.001, 0);
  drillStand.add(tag(drillTbl, 'be_may'), fixture, tag(drBoss, 'mat_bich'), tag(drBackRing, 'mat_bich'), tag(drTopRing, 'mat_bich'), badTapRing);

  // Trục chính máy khoan đứng yên một chỗ; muốn sang lỗ khác thì xoay phôi 90° (phân độ), như làm ở xưởng
  const phanDo = new THREE.Group(); phanDo.name = 'phan_do'; phanDo.add(drBoss, drBackRing, drTopRing, badTapRing); drillStand.add(phanDo);
  const xK = 37.5 * MM, cotK = new THREE.Mesh(rbox(0.046, 0.40, 0.040, 0.004), MAT.anod('#424d5c')); cotK.position.set(xK, 0.226, -0.128);
  const dauK = new THREE.Mesh(rbox(0.074, 0.062, 0.176, 0.005), MAT.dark()); dauK.position.set(xK, 0.372, -0.055);
  drillStand.add(tag(cotK, 'be_may'), tag(dauK, 'tay_quay'));
  const drillHead = new THREE.Group();
  const bauKep = new THREE.Mesh(cylY(0.0135, 0.026, 0.002), MAT.dark()); bauKep.position.y = 0.074;
  const trucK = new THREE.Mesh(cylY(0.008, 0.130, 0.001), MAT.steel()); trucK.position.y = 0.150;
  const dFlutes = new THREE.Mesh(makeTwistDrillGeo(4.5 * MM, 0.062, 2.2), tipMat); dFlutes.position.y = 0.032;
  const dStepCollar = new THREE.Mesh(makeTwistDrillGeo(7.0 * MM, 0.032, 1.4), tipMat); dStepCollar.position.y = 0.030;
  const dTip = new THREE.Mesh(new THREE.ConeGeometry(4.5 * MM, 0.006, 16), tipMat); dTip.rotation.x = Math.PI; dTip.position.y = -0.002;
  drillHead.add(dFlutes, dStepCollar, dTip, bauKep, trucK); setDrag(drillHead);
  gFlange.add(tag(hsStand, 'hop_toc_do'), tag(flChuck, 'mam_cap'), tag(flLatheWrap, 'mat_bich'), tag(latheTool, 'dao_gia_cong'), drillStand, tag(drillHead, 'mui_khoan'));

  let lastLKey = '', lastDKey = '';
  function updateFlange(S, T) {
    if (S.station !== 'flange') return;
    const st = FLANGE_STEPS[S.fStep] || FLANGE_STEPS[0], df = S.defectId || 'none', p = S.prog, spin = T * (S.rpm / 60) * 0.45, inDrill = st.step >= 7;
    flLatheWrap.visible = !inDrill; hsStand.visible = flChuck.visible = latheTool.visible = st.step >= 1 && !inDrill;
    drillStand.visible = drillHead.visible = inDrill;
    if (!inDrill) {
      const qp = Math.round(p * 50) / 50, lKey = `${st.step}|${df}|${qp}`;
      if (lKey !== lastLKey) { lastLKey = lKey; flLatheMesh.geometry.dispose(); flLatheMesh.geometry = makeFlangeLatheGeo(st, df, qp); }
      flLatheMesh.material = df === 'no_allowance' && st.step < 2 ? rawSkin : c45;
      const wob = df === 'unclamp_early' && st.step >= 4 ? LECH : 0;
      flLatheWrap.rotation.set(spin, 0, 0); flLatheWrap.position.set(0.004, 0.165 + Math.cos(spin) * wob, Math.sin(spin) * wob);
      flChuck.position.set(0.004 - st.lenLeft * MM - 0.005, 0.165, 0); flChuck.rotation.x = spin;
      hsStand.position.x = flChuck.position.x - 0.062; hsGear.rotation.x = spin;
      chJaws.forEach((jw) => { jw.position.y = st.dLeft * 0.5 * MM + 0.007; });
      const bend = [1, 3, 4, 6].includes(st.step); lTip.rotation.y = bend ? 0.55 : 0;
      const dt = daoTien(st, p); latheTool.position.set(0.004 + dt.x * MM, 0.165, dt.r * MM);
    } else {
      const hDone = Math.min(4, Math.max(1, Math.ceil(p * 4))), dKey = `${st.step}|${hDone}`;
      if (dKey !== lastDKey) {
        lastDKey = dKey;
        const lowR = [0, 1, 2, 3].map((i) => (st.step === 8 || i < hDone ? 4.5 * MM : 0));
        const topR = [0, 1, 2, 3].map((i) => (st.step === 8 ? (i < hDone ? 7 * MM : 4.5 * MM) : (i < hDone ? 4.5 * MM : 0)));
        drBackRing.geometry.dispose(); drBackRing.geometry = makeHorizontalRing(50 * MM, 11 * MM, yStep, lowR);
        drTopRing.geometry.dispose(); drTopRing.geometry = makeHorizontalRing(50 * MM, 9 * MM, yMid, topR);
      }
      badTapRing.visible = df === 'wrong_tap_drill'; dStepCollar.visible = st.step === 8;
      // Mỗi lỗ: 0–45% khoan xuống, 45–70% rút lên, phần còn lại xoay phôi sang lỗ kế
      const idx = Math.min(3, Math.floor(p * 3.999)), sub = (p * 4) - idx, q = idx < 3 ? Math.max(0, (sub - 0.7) / 0.3) : 0;
      const plunge = sub < 0.45 ? sub / 0.45 : Math.max(0, 1 - (sub - 0.45) / 0.25);
      phanDo.rotation.y = (idx + q * q * (3 - 2 * q)) * Math.PI / 2;
      drillHead.rotation.y = -spin * 1.5;
      // Bước 7 khoan suốt bề dày 20 mm; Bước 8 bậc Ø14 (đáy bậc cao hơn gốc mũi 14 mm mô hình) xuống đúng 9 mm
      drillHead.position.set(xK, yTop + 0.022 - plunge * (st.step === 7 ? 0.050 : 0.036 + 9 * MM), 0);
    }
  }
  return {gFlange, updateFlange};
}
