// Không gian 6C (Cận cảnh 1:1 phóng đại 2,4x): Buồng lái Cắt mở Đai an toàn 3 điểm bản dẹt & Túi khí SRS 0–120 ms (KNTT H25.6, CD H27.1–27.3).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, markKeepXray} from '../kit/cad_cut.js';
import {Y0, cylX, cylZ, makeRoadbed, makeLinkRod, orientLink} from './cad_chs.js';

const UP = new THREE.Vector3(0, 1, 0), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3();
function makeWebbing(color = '#16a34a') {
  const mat = new THREE.MeshStandardMaterial({color, roughness: 0.45, metalness: 0.05});
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat);
  m.castShadow = true; m.userData.keepXray = true; m.userData.isLink = true;
  return m;
}
function placeWebbing(mesh, pA, pB, thick = 0.004, width = 0.022) {
  _a.set(pA[0], pA[1], pA[2]); _b.set(pB[0], pB[1], pB[2]);
  _d.subVectors(_b, _a);
  const len = Math.max(0.002, _d.length());
  mesh.position.copy(_a).addScaledVector(_d, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, _d.normalize());
  mesh.scale.set(thick, len, width);
}

export function buildCockpitSrs3D() {
  const g = new THREE.Group();
  const hBase = 0.028, yTop = Y0 + hBase;
  g.add(makeRoadbed(0.76, 0.40, hBase, false));

  // Khung sàn & Vách buồng lái cắt dọc cận cảnh (đầu xe bên TRÁI -X, ghế lái bên PHẢI +X)
  const floorPan = new THREE.Mesh(rbox(0.66, 0.018, 0.32, 0.005), MAT.anod('#1e293b'));
  floorPan.position.set(0, yTop + 0.009, 0);
  const cutSill = new THREE.Mesh(rbox(0.66, 0.008, 0.014, 0.002), MAT.plastic('#dc2626'));
  cutSill.position.set(0, yTop + 0.020, 0.154);
  const farDoor = new THREE.Mesh(rbox(0.56, 0.145, 0.016, 0.005), MAT.anod('#334155'));
  farDoor.position.set(0.02, yTop + 0.090, -0.152);
  const roofBow = new THREE.Mesh(rbox(0.46, 0.014, 0.30, 0.005), MAT.glossy('#0284c7'));
  roofBow.position.set(0.05, yTop + 0.328, 0);
  const wShield = new THREE.Mesh(rbox(0.010, 0.220, 0.290, 0.002), MAT.glass('#38bdf8'));
  wShield.position.set(-0.175, yTop + 0.228, 0); wShield.rotation.z = -0.54;
  const mirror = new THREE.Mesh(rbox(0.012, 0.022, 0.068, 0.003), MAT.alu());
  mirror.position.set(-0.115, yTop + 0.298, 0); mirror.userData.part = 'tablo_cluster_264';
  const bPillarNear = new THREE.Mesh(rbox(0.036, 0.305, 0.022, 0.004), MAT.anod('#334155'));
  bPillarNear.position.set(0.185, yTop + 0.168, 0.142);
  const retractorBox = new THREE.Mesh(rbox(0.042, 0.046, 0.030, 0.005), MAT.anod('#0f172a'));
  retractorBox.position.set(0.185, yTop + 0.048, 0.132);
  const dRing = cylZ(0.011, 0.011, 0.018, 14, MAT.alu()); dRing.position.set(0.182, yTop + 0.278, 0.132);
  g.add(floorPan, cutSill, farDoor, roofBow, wShield, mirror, bPillarNear, retractorBox, dRing);

  // Táp-lô + Cụm đồng hồ Tablo 3 màu + Trục lái & Vô-lăng tích hợp Mô-đun Túi khí SRS + Bàn đạp phanh
  const dash = new THREE.Mesh(rbox(0.135, 0.140, 0.296, 0.010), MAT.anod('#0f172a'));
  dash.position.set(-0.225, yTop + 0.112, 0);
  const clusterHood = new THREE.Mesh(rbox(0.072, 0.056, 0.130, 0.008), MAT.anod('#1e293b'));
  clusterHood.position.set(-0.168, yTop + 0.194, 0.024);
  const tabloLeds = ['#22c55e', '#f59e0b', '#ef4444'].map((col, i) => {
    const l = new THREE.Mesh(rbox(0.006, 0.022, 0.030, 0.003), new THREE.MeshStandardMaterial({color: col, emissive: col, emissiveIntensity: 1.1}));
    l.position.set(-0.130, yTop + 0.192, -0.012 + i * 0.036); l.userData.part = 'tablo_cluster_264'; g.add(l); return l;
  });
  const brakePedal = new THREE.Mesh(rbox(0.014, 0.036, 0.042, 0.003), MAT.accent());
  brakePedal.position.set(-0.148, yTop + 0.056, 0.024); brakePedal.rotation.z = 0.35;

  const steerGrp = new THREE.Group(); steerGrp.position.set(-0.082, yTop + 0.188, 0.024); steerGrp.rotation.z = 0.36;
  const colTube = cylX(0.016, 0.018, 0.115, 16, MAT.anod('#475569')); colTube.position.x = -0.058;
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.0075, 12, 28), MAT.dark());
  wheelRim.geometry.rotateY(Math.PI / 2);
  const srsHub = cylX(0.026, 0.028, 0.018, 18, MAT.anod('#1e293b'));
  const airbagMat = new THREE.MeshStandardMaterial({color: '#f8fafc', emissive: '#e0f2fe', emissiveIntensity: 0.18, roughness: 0.35});
  const airbag = new THREE.Mesh(new THREE.SphereGeometry(0.074, 24, 18), airbagMat);
  airbag.position.set(0.052, 0.006, 0); airbag.visible = false;
  steerGrp.add(colTube, wheelRim, srsHub, airbag);
  tagCut(dash, 'tablo_cluster_264', null, true); tagCut(airbag, 'srs_airbag_belt_256', null, true);
  g.add(dash, clusterHood, brakePedal, steerGrp);

  // Ghế lái điều chỉnh đúng tư thế thẳng lưng (KNTT tr.136) + Khóa cài đai màu đỏ (Buckle)
  const seatRail = new THREE.Mesh(rbox(0.185, 0.020, 0.165, 0.004), MAT.anod('#475569')); seatRail.position.set(0.095, yTop + 0.028, 0.024);
  const seatCush = new THREE.Mesh(rbox(0.168, 0.036, 0.158, 0.010), MAT.anod('#334155')); seatCush.position.set(0.088, yTop + 0.058, 0.024);
  const seatBack = new THREE.Mesh(rbox(0.038, 0.196, 0.152, 0.010), MAT.anod('#334155')); seatBack.position.set(0.164, yTop + 0.168, 0.024);
  seatBack.rotation.z = -0.13;
  const headRest = new THREE.Mesh(rbox(0.034, 0.056, 0.096, 0.010), MAT.anod('#1e293b')); headRest.position.set(0.178, yTop + 0.288, 0.024);
  const buckleStalk = new THREE.Mesh(rbox(0.022, 0.048, 0.016, 0.003), MAT.anod('#0f172a')); buckleStalk.position.set(0.062, yTop + 0.078, -0.062);
  const buckleHead = new THREE.Mesh(rbox(0.026, 0.024, 0.020, 0.004), MAT.plastic('#dc2626')); buckleHead.position.set(0.058, yTop + 0.102, -0.062);
  g.add(seatRail, seatCush, seatBack, headRest, buckleStalk, buckleHead);

  // Hình nhân thử nghiệm va chạm (Crash-Test Dummy) có khớp gập hông + tay nắm vô-lăng
  const thighs = new THREE.Mesh(rbox(0.128, 0.040, 0.112, 0.012), MAT.anod('#1e3a8a')); thighs.position.set(0.046, yTop + 0.094, 0.024);
  const shins = new THREE.Mesh(rbox(0.118, 0.034, 0.096, 0.010), MAT.anod('#1e3a8a')); shins.position.set(-0.048, yTop + 0.066, 0.024); shins.rotation.z = 0.44;
  const torsoPivot = new THREE.Group(); torsoPivot.position.set(0.104, yTop + 0.102, 0.024);
  const chest = new THREE.Mesh(rbox(0.064, 0.132, 0.108, 0.016), MAT.satin('#e2e8f0')); chest.position.set(0, 0.072, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.028, 14), MAT.satin('#fcd34d')); neck.position.set(-0.004, 0.146, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.038, 20, 16), MAT.satin('#fde68a')); head.position.set(-0.008, 0.180, 0);
  const visor = new THREE.Mesh(rbox(0.018, 0.016, 0.056, 0.004), MAT.dark()); visor.position.set(-0.040, 0.184, 0);
  const chestBeltPt = new THREE.Object3D(); chestBeltPt.position.set(-0.035, 0.096, 0.034);
  const shoulderArmPt = new THREE.Object3D(); shoulderArmPt.position.set(-0.012, 0.112, 0.062);
  torsoPivot.add(chest, neck, head, visor, chestBeltPt, shoulderArmPt);
  const armNear = makeLinkRod(MAT.satin('#cbd5e1'), 0.009);
  tagCut(chest, 'srs_airbag_belt_256', null, true); tagCut(head, 'srs_airbag_belt_256', null, true);

  // Dây đai an toàn 3 điểm BẢN DẸT (2 đoạn dây chéo vai-ngực + 2 đoạn dây ngang xương chậu ôm thực tế!)
  const webUp = makeWebbing('#16a34a'), webDown = makeWebbing('#16a34a'), webLapA = makeWebbing('#16a34a'), webLapB = makeWebbing('#16a34a');
  for (const w of [webUp, webDown, webLapA, webLapB]) w.userData.part = 'srs_airbag_belt_256';
  g.add(thighs, shins, torsoPivot, armNear, webUp, webDown, webLapA, webLapB);
  markKeepXray(g);

  const _wChest = new THREE.Vector3(), _wSh = new THREE.Vector3();
  const P_DRING = [0.182, yTop + 0.278, 0.128], P_RET = [0.180, yTop + 0.066, 0.128], P_BUCKLE = [0.058, yTop + 0.106, -0.058];
  g.userData = {torsoPivot, airbag, webUp, webDown, webLapA, webLapB, steerGrp};

  function update(es) {
    torsoPivot.rotation.z = es.torsoRad;
    torsoPivot.updateMatrixWorld(true);
    chestBeltPt.getWorldPosition(_wChest);
    shoulderArmPt.getWorldPosition(_wSh);
    orientLink(armNear, [_wSh.x, _wSh.y, _wSh.z], [-0.068, yTop + 0.188, 0.074], 0.011);

    if (es.seatbeltOn) {
      const col = es.crashTest ? '#15803d' : '#16a34a';
      for (const w of [webUp, webDown, webLapA, webLapB]) w.material.color.set(col);
      placeWebbing(webUp, P_DRING, [_wChest.x, _wChest.y, _wChest.z]);
      placeWebbing(webDown, [_wChest.x, _wChest.y, _wChest.z], P_BUCKLE);
      const lapMid = [0.044, yTop + 0.118, 0.036];
      placeWebbing(webLapA, P_RET, lapMid);
      placeWebbing(webLapB, lapMid, P_BUCKLE);
    } else {
      for (const w of [webUp, webDown, webLapA, webLapB]) w.material.color.set('#dc2626');
      placeWebbing(webUp, P_DRING, [0.182, yTop + 0.172, 0.128]);
      placeWebbing(webDown, [0.182, yTop + 0.172, 0.128], P_RET);
      placeWebbing(webLapA, P_RET, [0.180, yTop + 0.056, 0.128]);
      placeWebbing(webLapB, [0.180, yTop + 0.056, 0.128], P_RET);
    }

    const dep = es.srsDeploy;
    airbag.visible = dep > 0.02;
    if (airbag.visible) {
      airbag.scale.set(0.42 + dep * 0.44, 0.35 + dep * 0.70, 0.35 + dep * 0.72);
      airbag.position.set(0.016 + dep * 0.046, 0.006, 0);
    }
    head.material.color.set(es.crashTest && !es.seatbeltOn ? '#fca5a5' : '#fde68a');
    tabloLeds[2].material.emissiveIntensity = (!es.seatbeltOn || es.crashTest) ? 1.8 : 0.18;
    tabloLeds[0].material.emissiveIntensity = 1.2;
  }
  return {group: g, update};
}
