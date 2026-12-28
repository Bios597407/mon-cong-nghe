// Cụm 2 trạm Gia công không phoi 3D: Đúc khuôn cát cắt bổ (hệ thống rót liền khít) & Hàn 5 mối có bàn hàn (vật liệu nóng độc lập).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongX, alongY} from '../kit/shapes.js';
import {makeCutCylChamber} from '../kit/cad_cut.js';
import {computeCutting} from './process_db.js';

const cylX = (r, l, f = 0.001, seg = 24) => alongX(roundCyl(r, -l / 2, l / 2, f, f, seg));
const cylY = (r, h, f = 0.001, seg = 24) => alongY(roundCyl(r, -h / 2, h / 2, f, f, seg));
const setDrag = (o, role = 'prog') => { o.traverse((x) => { x.userData.dragRole = role; }); return o; };
const tag = (o, p) => { o.traverse((x) => { if (!x.userData.part) x.userData.part = p; if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return o; };

function buildSandBoxCutaway(h, sandCol, hasGate) {
  const box = new THREE.Group(), sand = MAT.plastic(sandCol), wall = MAT.anod('#475569');
  const back = new THREE.Mesh(rbox(0.28, h, 0.075, 0.002), sand), left = new THREE.Mesh(rbox(0.062, h, 0.09, 0.002), sand), right = new THREE.Mesh(rbox(0.056, h, 0.09, 0.002), sand);
  back.position.set(0, 0, -0.045); left.position.set(-0.105, 0, 0.01); right.position.set(0.108, 0, 0.01);
  const fL = new THREE.Mesh(rbox(0.012, h, 0.19, 0.002), wall), fR = new THREE.Mesh(rbox(0.012, h, 0.19, 0.002), wall);
  fL.position.set(-0.144, 0, 0); fR.position.set(0.144, 0, 0); box.add(back, left, right, fL, fR);
  if (hasGate) {
    const basin = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.022, 16), MAT.dark());
    basin.rotation.x = Math.PI; basin.position.set(-0.088, h / 2 - 0.008, 0.015); box.add(basin);
  }
  return box;
}

export function buildCastWeldRigs() {
  const c45 = MAT.steel(), tipMat = new THREE.MeshStandardMaterial({color: '#eab308', metalness: 0.7, roughness: 0.25});
  // Tách riêng castHot và weldHot để giai đoạn nguội đúc KHÔNG BAO GIỜ làm xám mối hàn!
  const castHot = new THREE.MeshStandardMaterial({color: '#ff6b1a', emissive: '#e8490f', emissiveIntensity: 1.5, roughness: 0.36});
  const weldHot = new THREE.MeshStandardMaterial({color: '#ff5a1f', emissive: '#e8490f', emissiveIntensity: 1.45, roughness: 0.32});
  const arc = new THREE.MeshBasicMaterial({color: '#74c0fc'});

  // 4. Đúc khuôn cát cắt bổ (sandGrp) + Búa Rèn tự do & Rèn khuôn Hình 7.5–7.6 Cánh Diều (forgeGrp)
  const gCast = new THREE.Group(), sandGrp = new THREE.Group(), forgeGrp = new THREE.Group();
  const drag = buildSandBoxCutaway(0.070, '#c09e6b', false); drag.position.y = 0.061;
  const cope = buildSandBoxCutaway(0.068, '#d4b483', true); cope.position.y = 0.130;
  const runner = new THREE.Mesh(cylX(0.009, 0.165, 0.001), castHot); runner.position.set(-0.010, 0.082, 0.015);
  const sprue = new THREE.Mesh(cylY(0.010, 0.082, 0.001), castHot); sprue.position.set(-0.088, 0.121, 0.015);
  const riser = new THREE.Mesh(cylY(0.009, 0.078, 0.001), castHot); riser.position.set(0.068, 0.119, 0.015);
  const pourStream = new THREE.Mesh(cylY(0.0065, 0.085, 0.001), castHot); pourStream.position.set(-0.088, 0.190, 0.015);
  const castPart = new THREE.Group(); castPart.position.set(0.005, 0.074, 0.015);
  const cBase = new THREE.Mesh(cylY(0.048, 0.024, 0.002), castHot); cBase.position.y = 0.012;
  const cBoss = new THREE.Mesh(cylY(0.026, 0.022, 0.002), castHot); cBoss.position.y = 0.034;
  castPart.add(cBase, cBoss);
  const ladle = new THREE.Mesh(cylY(0.030, 0.052, 0.004), MAT.dark()); ladle.position.set(-0.112, 0.232, 0.015); setDrag(ladle);
  sandGrp.add(tag(drag, 'vat_duc'), tag(cope, 'vat_duc'), runner, sprue, riser, pourStream, tag(castPart, 'vat_duc'), ladle);

  const forgeHot = new THREE.MeshStandardMaterial({color: '#ff6b1a', emissive: '#ea580c', emissiveIntensity: 1.5, roughness: 0.35});
  const anvil = new THREE.Mesh(rbox(0.22, 0.056, 0.16, 0.004), MAT.dark()); anvil.position.set(0, 0.054, 0);
  const colL = new THREE.Mesh(rbox(0.026, 0.24, 0.04, 0.003), MAT.anod('#334155')); colL.position.set(-0.125, 0.146, 0);
  const colR = new THREE.Mesh(rbox(0.026, 0.24, 0.04, 0.003), MAT.anod('#334155')); colR.position.set(0.125, 0.146, 0);
  const crown = new THREE.Mesh(rbox(0.29, 0.032, 0.09, 0.004), MAT.anod('#1e293b')); crown.position.set(0, 0.278, 0);
  const dieLow = new THREE.Mesh(rbox(0.12, 0.024, 0.10, 0.003), MAT.steel()); dieLow.position.set(0, 0.094, 0);
  const billet = new THREE.Mesh(cylY(0.034, 0.068, 0.004), forgeHot); billet.position.set(0, 0.116, 0);
  const ram = new THREE.Group(); ram.position.set(0, 0.215, 0);
  const canBua = new THREE.Mesh(cylY(0.012, 0.128, 0.001), MAT.steel()); canBua.position.y = 0.088; ram.add(new THREE.Mesh(rbox(0.12, 0.048, 0.10, 0.004), MAT.steel()), canBua); setDrag(ram); // cần búa nối lên xi-lanh
  const longKhuon = makeCutCylChamber(0.061, 0.0495, 0.028, MAT.steel()); longKhuon.position.y = 0.120; // thành lòng khuôn, cắt bổ nửa trước để nhìn vào
  forgeGrp.visible = false;
  forgeGrp.add(tag(anvil, 'bua_ren'), colL, colR, crown, tag(dieLow, 'bua_ren'), tag(billet, 'bua_ren'), tag(ram, 'bua_ren'), tag(longKhuon, 'bua_ren'));
  gCast.add(sandGrp, forgeGrp);

  // 5. Hàn hồ quang 5 liên kết có Bàn hàn sắt đỡ sát đáy tấm hàn (không lơ lửng, chữ T không lún)
  const gWeld = new THREE.Group();
  const wTop = new THREE.Mesh(rbox(0.25, 0.012, 0.17, 0.003), MAT.anod('#384250')); wTop.position.set(0, 0.066, 0);
  const wLegL = new THREE.Mesh(rbox(0.022, 0.036, 0.15, 0.002), MAT.dark()); wLegL.position.set(-0.10, 0.044, 0);
  const wLegR = new THREE.Mesh(rbox(0.022, 0.036, 0.15, 0.002), MAT.dark()); wLegR.position.set(0.10, 0.044, 0);
  const pA = new THREE.Mesh(rbox(0.096, 0.014, 0.118, 0.002), c45), pB = new THREE.Mesh(rbox(0.096, 0.014, 0.118, 0.002), new THREE.MeshStandardMaterial({color: '#7f8a97', metalness: 0.55, roughness: 0.42})); // hai tấm đều là thép, khác sắc độ cho dễ nhìn
  const beadGeo = cylX(0.0052, 0.114, 0.0015, 16); beadGeo.rotateY(Math.PI / 2);
  const bead1 = new THREE.Mesh(beadGeo, weldHot), bead2 = new THREE.Mesh(beadGeo, weldHot);
  const torch = new THREE.Group(), rodWrap = new THREE.Group();
  const rod = new THREE.Mesh(cylY(0.0038, 0.115, 0.001), tipMat); rod.rotation.x = -0.38; rod.position.set(0, 0.054, 0.022);
  rodWrap.add(rod); const arcGlow = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), arc);
  torch.add(rodWrap, arcGlow); setDrag(torch);
  const spkMat = new THREE.MeshBasicMaterial({color: '#fb923c'});
  const weldSparks = Array.from({length: 6}, (_, i) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.0024, 6, 6), spkMat); s.userData.ang = (i / 6) * Math.PI * 2; s.visible = false; gWeld.add(s); return s;
  });
  gWeld.add(tag(wTop, 'be_may'), wLegL, wLegR, tag(pA, 'vat_han'), tag(pB, 'vat_han'), bead1, bead2, tag(torch, 'mo_han'));

  /** Xoay tấm một góc quanh điểm (px, py); (ox, oy) là khoảng từ điểm đó tới tâm tấm khi chưa vênh. */
  const nghieng = (m, px, py, ox, oy, goc, goc0 = 0) => { const c = Math.cos(goc), s = Math.sin(goc); m.position.set(px + ox * c - oy * s, py + ox * s + oy * c, 0); m.rotation.z = goc0 + goc; };
  function updateCastWeld(S, T) {
    const cutInfo = computeCutting(S), p = S.prog;
    if (S.station === 'casting') {
      const fm = S.forgeMode || '';
      sandGrp.visible = !fm; forgeGrp.visible = !!fm;
      if (!fm) {
        cope.position.y = p < 0.18 ? 0.190 - p * 0.33 : p > 0.82 ? 0.130 + (p - 0.82) * 0.55 : 0.130;
        ladle.rotation.z = p >= 0.18 && p <= 0.62 ? -0.82 : 0;
        const fill = Math.max(0.05, Math.min(1, (p - 0.20) / 0.40));
        pourStream.visible = p >= 0.20 && p <= 0.62;
        sprue.visible = runner.visible = riser.visible = p >= 0.20 && p <= 0.82;
        riser.scale.y = fill; riser.position.y = 0.080 + 0.039 * fill;
        castPart.visible = p >= 0.22; castPart.scale.y = fill;
        castHot.color.set(p > 0.72 ? '#686e76' : '#ff6b1a'); castHot.emissiveIntensity = Math.max(0, 1.5 - p * 1.85);
      } else {
        // Một phần tư đầu: búa đi xuống chạm phôi. Sau đó phôi mới bẹp, thể tích giữ nguyên nên càng thấp càng phình ra.
        dieLow.visible = longKhuon.visible = fm === 'die';
        const baseY = fm === 'die' ? 0.106 : 0.082, cham = Math.min(1, p / 0.25), ep = Math.max(0, (p - 0.25) / 0.75), sq = 1 - ep * 0.52, rad = 1 / Math.sqrt(sq);
        const hNow = 0.068 * sq, lech = fm === 'free' ? Math.sqrt(1 + 0.3 * ep) : 1;
        billet.scale.set(rad * lech, sq, rad / lech);
        billet.position.y = baseY + hNow * 0.5;
        ram.position.set(0, cham < 1 ? 0.215 + (baseY + 0.068 + 0.024 - 0.215) * cham : baseY + hNow + 0.024, 0);
        forgeHot.emissiveIntensity = Math.max(0.35, 1.55 - p * 0.85);
      }
    } else if (S.station === 'welding') {
      const warp = (cutInfo.warpDeg || 0) * (Math.PI / 180) * p, j = S.weldIdx || 0;
      pA.rotation.set(0, 0, 0); pB.rotation.set(0, 0, 0); pA.scale.set(1, 1, 1); pB.scale.set(1, 1, 1); bead2.visible = false;
      rodWrap.rotation.z = [0, 2, 3].includes(j) ? -0.62 : 0;
      // Kim loại mối hàn nguội thì co lại, kéo hai tấm vênh VỀ PHÍA mối hàn; tấm xoay quanh mép hàn nên đầu tự do nhấc lên.
      if (j === 0) {
        nghieng(pA, 0.020, 0.086, -0.048, 0.007, -warp); nghieng(pB, -0.020, 0.072, 0.048, 0.007, warp);
        bead1.position.set(0.0225, 0.0885 + 0.0425 * Math.sin(warp), 0); bead2.position.set(-0.0225, 0.0825, 0); bead2.visible = p > 0.04;
      } else if (j === 1) {
        nghieng(pA, 0, 0.072, -0.048, 0.007, -warp); nghieng(pB, 0, 0.072, 0.048, 0.007, warp); bead1.position.set(0, 0.085, 0);
      } else if (j === 2) {
        pA.position.set(0, 0.079, 0); pA.scale.x = 1.15; pB.scale.x = 0.78; nghieng(pB, 0, 0.086, 0, 0.0375, -warp, Math.PI / 2);
        bead1.position.set(0.010, 0.089, 0); bead2.position.set(-0.010, 0.089, 0); bead2.visible = p > 0.04;
      } else if (j === 3) {
        pA.scale.x = 0.80; nghieng(pA, -0.042, 0.086, 0, 0.0384, -warp, Math.PI / 2); pB.position.set(-0.001, 0.079, 0); // tấm đứng ngồi sát mép tấm nằm
        bead1.position.set(-0.0315, 0.0895, 0); bead2.position.set(-0.0500, 0.0855, 0); bead2.visible = p > 0.04;
      } else {
        pA.scale.x = 0.80; pB.scale.x = 0.80; nghieng(pA, 0, 0.1500, -0.0075, -0.0395, -warp, Math.PI / 2); nghieng(pB, 0, 0.1500, 0.0075, -0.0395, warp, Math.PI / 2); bead1.position.set(0, 0.150, 0);
      }
      const bLen = Math.max(0.03, p), bz = -0.057 + 0.057 * bLen;
      bead1.visible = p > 0.03; bead1.scale.z = bLen; bead1.position.z = bz; bead2.scale.z = bLen; bead2.position.z = bz;
      torch.position.set(bead1.position.x, bead1.position.y + 0.003, -0.057 + 0.114 * p);
      const arcOn = p > 0.02 && p < 0.98;
      arcGlow.visible = arcOn; arcGlow.scale.setScalar(0.8 + 0.35 * Math.sin(T * 26));
      weldSparks.forEach((sp, i) => {
        sp.visible = arcOn;
        if (!arcOn) return;
        const u = (T * 2.8 + i * 0.17) % 1, a = sp.userData.ang + T * 4;
        sp.position.set(bead1.position.x + Math.cos(a) * u * 0.032, bead1.position.y + 0.006 + u * 0.028 * (1 - u * 0.5), torch.position.z + Math.sin(a) * u * 0.032);
      });
    }
  }
  return {gCast, gWeld, updateCastWeld};
}
