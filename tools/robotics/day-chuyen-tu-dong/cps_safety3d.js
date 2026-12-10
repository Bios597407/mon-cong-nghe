// Trạm 4 & 5 · Nhà máy 4.0 CPS/Digital Twin hai chiều (Bài 13) & Rèm cảm biến quang 6 tia + Kéo thả Công nhân PPE (Bài 14).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongY} from '../kit/shapes.js';
import {buildRobotArm, buildAgvUnit} from './robot_cell3d.js';

const cylY = (r, h, f = 0.0015, seg = 24) => alongY(roundCyl(r, -h / 2, h / 2, f, f, seg));
const setDrag = (o, role = 'prog') => { o.traverse((x) => { x.userData.dragRole = role; }); return o; };
const tag = (o, p) => { o.traverse((x) => { if (!x.userData.part) x.userData.part = p; if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return o; };

export function buildCpsSafetyRigs() {
  const dark = MAT.dark(), steel = MAT.steel();
  const holoMat = new THREE.MeshStandardMaterial({color: '#06b6d4', emissive: '#0891b2', emissiveIntensity: 0.8, transparent: true, opacity: 0.56});
  const holoWarn = new THREE.MeshStandardMaterial({color: '#f43f5e', emissive: '#e11d48', emissiveIntensity: 0.95, transparent: true, opacity: 0.65});
  const holoWire = new THREE.MeshBasicMaterial({color: '#22d3ee', wireframe: true});
  const cmdMat = new THREE.MeshStandardMaterial({color: '#f43f5e', emissive: '#e11d48', emissiveIntensity: 1.1});
  const okLed = new THREE.MeshStandardMaterial({color: '#22c55e', emissive: '#16a34a', emissiveIntensity: 1.15});
  const badLed = new THREE.MeshStandardMaterial({color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 1.45});
  const smokeMat = new THREE.MeshStandardMaterial({color: '#64748b', transparent: true, opacity: 0.54, roughness: 0.95});

  // === TRẠM 4: Nhà máy 4.0 — Hệ thống CPS Máy thực ⇄ Máy ảo Digital Twin & AGV Lập lịch (Hình 13.3–13.5) ===
  const gCps = new THREE.Group();
  const realPad = new THREE.Mesh(rbox(0.18, 0.042, 0.15, 0.004), dark); realPad.position.set(-0.175, 0.047, -0.02);
  const realArm = buildRobotArm('#f97316', 0.92); realArm.group.position.set(-0.175, 0.068, -0.02); setDrag(realArm.group);
  const sensorBeacon = new THREE.Mesh(cylY(0.009, 0.036), okLed); sensorBeacon.position.set(-0.105, 0.086, 0.035);
  const twinPad = new THREE.Mesh(rbox(0.18, 0.042, 0.15, 0.004), holoWire); twinPad.position.set(0.175, 0.047, -0.02);
  const twinArm = buildRobotArm('#06b6d4', 0.92, holoMat); twinArm.group.position.set(0.175, 0.068, -0.02); setDrag(twinArm.group);
  const scanGeo = new THREE.TorusGeometry(0.068, 0.0018, 8, 28); scanGeo.rotateX(Math.PI / 2);
  const holoScanRing = new THREE.Mesh(scanGeo, holoMat); holoScanRing.position.set(0.175, 0.145, -0.02); gCps.add(holoScanRing);

  // Cầu truyền thông 2 chiều: Hạt xanh IIoT (Thực → Ảo) & Hạt hồng Lệnh điều khiển AI (Ảo → Thực)
  const iiotPkts = Array.from({length: 4}, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.0068, 10, 10), holoMat); gCps.add(m); return m; });
  const cmdPkts = Array.from({length: 3}, () => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.0068), cmdMat); gCps.add(m); return m; });
  const laneStd = new THREE.Mesh(rbox(0.42, 0.002, 0.010, 0.0005), MAT.plastic('#0284c7')); laneStd.position.set(0, 0.027, 0.085);
  const laneAlt = new THREE.Mesh(rbox(0.42, 0.002, 0.010, 0.0005), MAT.plastic('#f59e0b')); laneAlt.position.set(0, 0.027, 0.140);
  const cpsAgv = buildAgvUnit(); cpsAgv.group.position.set(0, 0.026, 0.085); setDrag(cpsAgv.group);
  gCps.add(tag(realPad, 'may_thuc'), tag(realArm.group, 'may_thuc'), sensorBeacon, tag(twinPad, 'may_ao'), tag(twinArm.group, 'may_ao'), laneStd, laneAlt, tag(cpsAgv.group, 'xe_agv'));

  // === TRẠM 5: An toàn Lao động & Bảo vệ Môi trường — Rèm quang 6 tia & Kéo thả Công nhân (Bài 14) ===
  const gSafety = new THREE.Group();
  const sfPed = new THREE.Mesh(rbox(0.09, 0.048, 0.09, 0.003), dark); sfPed.position.set(-0.045, 0.050, -0.02);
  const sfArm = buildRobotArm('#ea580c', 0.95); sfArm.group.position.set(-0.045, 0.074, -0.02); setDrag(sfArm.group);
  const eStopLamp = new THREE.Mesh(cylY(0.011, 0.024), okLed); eStopLamp.position.set(0.095, 0.178, -0.082);

  // Hàng rào bảo vệ & Rèm cảm biến quang 6 tia hồng ngoại song song
  const fenceBack = new THREE.Mesh(rbox(0.28, 0.13, 0.008, 0.002), MAT.plastic('#eab308')); fenceBack.position.set(-0.045, 0.091, -0.11);
  const postA = new THREE.Mesh(rbox(0.015, 0.145, 0.015, 0.002), MAT.plastic('#f59e0b')); postA.position.set(0.095, 0.0985, -0.082);
  const postB = new THREE.Mesh(rbox(0.015, 0.145, 0.015, 0.002), MAT.plastic('#f59e0b')); postB.position.set(0.095, 0.0985, 0.082);
  const laserBeams = Array.from({length: 6}, (_, i) => {
    const b = new THREE.Mesh(rbox(0.0032, 0.0032, 0.156, 0.0005), okLed);
    b.position.set(0.095, 0.048 + i * 0.021, 0); gSafety.add(tag(b, 'rao_quang')); return b;
  });

  // Chụp hút lọc khói bụi & Tháp hấp thụ khí độc CO/NO
  const hoodGroup = new THREE.Group();
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.042, 4), MAT.anod('#475569')); hood.rotation.y = Math.PI / 4; hood.position.set(-0.045, 0.255, -0.02);
  const duct = new THREE.Mesh(rbox(0.16, 0.020, 0.020, 0.002), steel); duct.position.set(-0.115, 0.278, -0.02);
  const scrubber = new THREE.Mesh(cylY(0.032, 0.255), MAT.plastic('#16a34a')); scrubber.position.set(-0.20, 0.1535, -0.02);
  hoodGroup.add(hood, duct, scrubber);
  const smokeClouds = [0, 1, 2, 3].map((i) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.020 + i * 0.0055, 12, 12), smokeMat);
    s.position.set(-0.045 + (i % 2) * 0.018, 0.17 + i * 0.03, (i - 1) * 0.01); gSafety.add(s); return s;
  });

  // Công nhân trang bị PPE (hỗ trợ nắm kéo trực tiếp bằng chuột dragRole = 'worker'!)
  const floorZone = new THREE.Mesh(rbox(0.16, 0.002, 0.16, 0.0005), MAT.plastic('#fee2e2')); floorZone.position.set(0.01, 0.027, 0);
  const worker = new THREE.Group(); worker.position.set(0.185, 0.026, 0.015);
  const wLegs = new THREE.Mesh(rbox(0.028, 0.068, 0.024, 0.004), dark); wLegs.position.y = 0.034;
  const wTorso = new THREE.Mesh(rbox(0.038, 0.064, 0.026, 0.005), MAT.plastic('#2563eb')); wTorso.position.y = 0.100;
  const wHead = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 14), MAT.plastic('#fed7aa')); wHead.position.y = 0.148;
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.0188, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), MAT.plastic('#facc15')); helmet.position.y = 0.150;
  const visor = new THREE.Mesh(rbox(0.012, 0.014, 0.025, 0.002), dark); visor.position.set(-0.014, 0.147, 0);
  worker.add(wLegs, wTorso, wHead, helmet, visor);
  setDrag(worker, 'worker');
  gSafety.add(sfPed, floorZone, tag(sfArm.group, 'robot_chuc_nang'), tag(fenceBack, 'rao_quang'), tag(postA, 'rao_quang'), tag(postB, 'rao_quang'), eStopLamp, tag(hoodGroup, 'hut_bui'), tag(worker, 'cong_nhan'));

  function updateCpsSafety(S, T) {
    const p = S.prog || 0;
    if (S.station === 'cps_40') {
      const fault = !!S.faultM1 || (S.wear || 0) > 70;
      sensorBeacon.material = fault ? badLed : okLed;
      const a1 = Math.sin(p * Math.PI * 2) * 0.68, a2 = -0.45 - 0.25 * Math.cos(p * Math.PI * 2), a3 = -0.9 + 0.2 * Math.sin(T * 3);
      if (S.dryRunTwin) {
        // Chạy thử đường dao tốc độ cao trên Máy ảo Digital Twin trong khi Máy thực đứng yên an toàn!
        realArm.pose(0, -0.35, -0.85, -0.3, 0.3);
        twinArm.pose(Math.sin(T * 5.5) * 0.95, -0.55 - 0.3 * Math.cos(T * 5.5), -0.82, -0.4, 0.85);
      } else {
        realArm.pose(a1, a2, a3, -0.4, 0.7);
        twinArm.pose(a1, a2, a3, -0.4, 0.7); // Đồng bộ Digital Twin 1:1!
      }
      twinArm.group.traverse((x) => { if (x.isMesh) x.material = fault ? holoWarn : holoMat; });
      holoScanRing.material = fault ? holoWarn : holoMat;
      holoScanRing.position.y = 0.075 + 0.16 * (0.5 + 0.5 * Math.sin(T * 2.4));
      iiotPkts.forEach((pk, i) => {
        const u = (T * 0.65 + i * 0.25) % 1;
        pk.position.set(-0.13 + u * 0.26, 0.150 + Math.sin(u * Math.PI) * 0.042, -0.02);
      });
      cmdPkts.forEach((pk, i) => {
        const u = (T * 0.52 + i * 0.33) % 1;
        pk.position.set(0.13 - u * 0.26, 0.118 - Math.sin(u * Math.PI) * 0.025, 0.01);
      });
      cpsAgv.group.position.set(-0.16 + p * 0.32, 0.026, fault ? 0.140 : 0.085);
      cpsAgv.lidarScan.rotation.y = T * 6;
    } else if (S.station === 'safety_env') {
      fenceBack.visible = postA.visible = postB.visible = !!S.guardOn;
      hoodGroup.visible = !!S.filterOn;
      helmet.visible = visor.visible = !!S.ppeOn;
      const wx = typeof S.workerX === 'number' ? S.workerX : (S.intrude ? 0.082 : 0.185);
      worker.position.x = wx;
      const cutBeam = wx <= 0.112;
      const eStop = !!S.guardOn && cutBeam;
      eStopLamp.material = cutBeam ? badLed : okLed;
      laserBeams.forEach((b) => { b.visible = !!S.guardOn; b.material = cutBeam ? badLed : okLed; });
      const wAng = eStop ? 0.18 : Math.sin(T * 2.8) * 0.68;
      sfArm.pose(wAng, -0.5, -0.85, -0.3, 0.7);
      smokeClouds.forEach((sm, i) => {
        sm.visible = !S.filterOn;
        sm.position.y = 0.165 + ((T * 0.065 + i * 0.03) % 0.115);
      });
    }
  }
  return {gCps, gSafety, updateCpsSafety};
}
