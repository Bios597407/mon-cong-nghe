// Trạm 4 & 5 · Nhà máy 4.0 CPS/Digital Twin hai chiều (Bài 13) & Rèm cảm biến quang 6 tia + Kéo thả Công nhân PPE (Bài 14).
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongY} from '../kit/shapes.js';
import {buildRobotArm, buildAgvUnit, theo} from './robot_cell3d.js';

const cylY = (r, h, f = 0.0015, seg = 24) => alongY(roundCyl(r, -h / 2, h / 2, f, f, seg));
const setDrag = (o, role = 'prog') => { o.traverse((x) => { x.userData.dragRole = role; }); return o; };
const tag = (o, p) => { o.traverse((x) => { if (!x.userData.part) x.userData.part = p; if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return o; };

// Máy thực và bản sao số cùng chạy một đường phay; bản sao đặt cách máy thực 0,35 m
const LECH_TWIN = 0.35, KHOI = [-0.130, 0.079, -0.002], CHO_PHAY = [-0.150, 0.140, 0.000];
const y0 = KHOI[1] + 0.0095, cao = (v, y) => [v[0], y, v[2]], P1 = [KHOI[0] - 0.017, y0, KHOI[2] - 0.006], P2 = [KHOI[0] + 0.017, y0, KHOI[2] - 0.006], P3 = [KHOI[0] + 0.017, y0, KHOI[2] + 0.006], P4 = [KHOI[0] - 0.017, y0, KHOI[2] + 0.006];
const DUONG_PHAY = [[0, CHO_PHAY], [0.10, cao(P1, 0.112)], [0.16, P1], [0.38, P2], [0.45, P3], [0.67, P4], [0.74, cao(P4, 0.112)], [0.85, CHO_PHAY], [1, CHO_PHAY]];
// Rô-bốt hàn: đường hàn nằm trên bàn, cách rèm quang hơn 55 mm trong mô hình nên tay không bao giờ vươn qua rèm
const HAN = {x: 0.015, y: 0.1115, z: -0.010, dai: 0.020}, CHO_HAN = [-0.030, 0.165, 0.030];
const H1 = [HAN.x - HAN.dai, HAN.y, HAN.z], H2 = [HAN.x + HAN.dai, HAN.y, HAN.z];
const DUONG_HAN = [[0, CHO_HAN], [0.12, cao(H1, 0.140)], [0.18, H1], [0.70, H2], [0.76, cao(H2, 0.140)], [0.90, CHO_HAN], [1, CHO_HAN]];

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
  const realArm = buildRobotArm('#f97316', 0.92, null, 'phay'); realArm.group.position.set(-0.215, 0.068, -0.030); setDrag(realArm.group);
  const sensorBeacon = new THREE.Mesh(cylY(0.009, 0.036), okLed); sensorBeacon.position.set(-0.098, 0.086, 0.040);
  const twinPad = new THREE.Mesh(rbox(0.18, 0.042, 0.15, 0.004), holoWire); twinPad.position.set(0.175, 0.047, -0.02);
  const twinArm = buildRobotArm('#06b6d4', 0.92, holoMat, 'phay'); twinArm.group.position.set(-0.215 + LECH_TWIN, 0.068, -0.030); setDrag(twinArm.group);
  const khoiPhay = (m1, m2) => { const g = new THREE.Group(), a = new THREE.Mesh(rbox(0.054, 0.022, 0.036, 0.001), m1), et = new THREE.Mesh(rbox(0.012, 0.018, 0.046, 0.001), m2), e2 = et.clone(); et.position.set(-0.033, -0.002, 0); e2.position.set(0.033, -0.002, 0); g.add(a, et, e2); return g; };
  const phoiThuc = khoiPhay(MAT.alu(), steel), phoiAo = khoiPhay(holoMat, holoMat); phoiThuc.position.set(...KHOI); phoiAo.position.set(KHOI[0] + LECH_TWIN, KHOI[1], KHOI[2]);
  const scanGeo = new THREE.TorusGeometry(0.068, 0.0018, 8, 28); scanGeo.rotateX(Math.PI / 2);
  const holoScanRing = new THREE.Mesh(scanGeo, holoMat); holoScanRing.position.set(0.175, 0.145, -0.02); gCps.add(holoScanRing);

  // Cầu truyền thông 2 chiều: Hạt xanh IIoT (Thực → Ảo) & Hạt hồng Lệnh điều khiển AI (Ảo → Thực)
  const iiotPkts = Array.from({length: 4}, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.0068, 10, 10), holoMat); gCps.add(m); return m; });
  const cmdPkts = Array.from({length: 3}, () => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.0068), cmdMat); gCps.add(m); return m; });
  const laneStd = new THREE.Mesh(rbox(0.42, 0.002, 0.010, 0.0005), MAT.plastic('#0284c7')); laneStd.position.set(0, 0.027, 0.085);
  const laneAlt = new THREE.Mesh(rbox(0.42, 0.002, 0.010, 0.0005), MAT.plastic('#f59e0b')); laneAlt.position.set(0, 0.027, 0.140);
  const cpsAgv = buildAgvUnit(); cpsAgv.group.position.set(0, 0.026, 0.085); setDrag(cpsAgv.group);
  gCps.add(tag(realPad, 'may_thuc'), tag(realArm.group, 'may_thuc'), tag(phoiThuc, 'may_thuc'), tag(phoiAo, 'may_ao'), sensorBeacon, tag(twinPad, 'may_ao'), tag(twinArm.group, 'may_ao'), laneStd, laneAlt, tag(cpsAgv.group, 'xe_agv'));

  // === TRẠM 5: An toàn Lao động & Bảo vệ Môi trường — Rèm quang 6 tia & Kéo thả Công nhân (Bài 14) ===
  const gSafety = new THREE.Group();
  const sfPed = new THREE.Mesh(rbox(0.074, 0.048, 0.074, 0.003), dark); sfPed.position.set(-0.090, 0.050, -0.045);
  const sfArm = buildRobotArm('#ea580c', 0.95, null, 'han'); sfArm.group.position.set(-0.090, 0.074, -0.045); setDrag(sfArm.group);
  const eStopLamp = new THREE.Mesh(cylY(0.011, 0.024), okLed); eStopLamp.position.set(0.095, 0.178, -0.082);

  // Bàn hàn và hai tấm thép ghép chữ T; đường hàn dài ra theo mỏ hàn
  const banHan = new THREE.Group(), mb = new THREE.Mesh(rbox(0.078, 0.008, 0.062, 0.001), steel), chan = new THREE.Mesh(rbox(0.030, 0.060, 0.030, 0.002), dark); mb.position.set(HAN.x, 0.0935, HAN.z); chan.position.set(HAN.x, 0.0590, HAN.z);
  const tamN = new THREE.Mesh(rbox(0.056, 0.010, 0.040, 0.0006), MAT.alu()), tamD = new THREE.Mesh(rbox(0.056, 0.022, 0.006, 0.0006), MAT.alu()); tamN.position.set(HAN.x, 0.1025, HAN.z); tamD.position.set(HAN.x, 0.1185, HAN.z - 0.0060);
  const moiHan = new THREE.Mesh(rbox(1, 0.0036, 0.0036, 0.0012), new THREE.MeshStandardMaterial({color: '#fb923c', emissive: '#ea580c', emissiveIntensity: 0.9})); moiHan.position.set(HAN.x, 0.1090, HAN.z - 0.0015);
  banHan.add(mb, chan, tamN, tamD, moiHan);
  const hoQuang = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 12, 10), new THREE.MeshBasicMaterial({color: '#e0f2fe', transparent: true, opacity: 0.9}));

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
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.042, 4), MAT.anod('#475569')); hood.rotation.y = Math.PI / 4; hood.position.set(HAN.x, 0.262, -0.02);
  const duct = new THREE.Mesh(rbox(0.225, 0.020, 0.020, 0.002), steel); duct.position.set(HAN.x - 0.1075, 0.285, -0.02);
  const scrubber = new THREE.Mesh(cylY(0.032, 0.255), MAT.plastic('#16a34a')); scrubber.position.set(-0.20, 0.1535, -0.02);
  hoodGroup.add(hood, duct, scrubber);
  const smokeClouds = [0, 1, 2, 3, 4, 5].map((i) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.020 + i * 0.0055, 12, 12), smokeMat);
    gSafety.add(s); return s;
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
  gSafety.add(sfPed, floorZone, banHan, hoQuang, tag(sfArm.group, 'robot_chuc_nang'), tag(fenceBack, 'rao_quang'), tag(postA, 'rao_quang'), tag(postB, 'rao_quang'), eStopLamp, tag(hoodGroup, 'hut_bui'), tag(worker, 'cong_nhan'));

  // Đổi chế độ thì tay máy và xe chuyển êm sang chỗ mới, không nhảy
  let tCu = null; const em = {cho: 0, lan: 0};
  const chuyen = (k, dich, dt) => { em[k] = dt > 0 && dt < 0.5 ? em[k] + Math.max(-dt * 1.6, Math.min(dt * 1.6, dich - em[k])) : dich; return em[k] * em[k] * (3 - 2 * em[k]); };
  function updateCpsSafety(S, T) {
    const p = S.prog || 0, dt = tCu === null ? 9 : T - tCu; tCu = T;
    if (S.station === 'cps_40') {
      const fault = !!S.faultM1 || (S.wear || 0) > 70, cho = chuyen('cho', S.dryRunTwin ? 1 : 0, dt), lan = chuyen('lan', fault ? 1 : 0, dt);
      sensorBeacon.material = fault ? badLed : okLed;
      const thuc = theo(DUONG_PHAY, p), ao = S.dryRunTwin ? theo(DUONG_PHAY, (T * 0.42) % 1) : thuc; // chạy thử: bản sao chạy nhanh, máy thực lui về vị trí chờ
      realArm.reachTo(...thuc.map((v, i) => v + (CHO_PHAY[i] - v) * cho)); twinArm.reachTo(ao[0] + LECH_TWIN, ao[1], ao[2]);
      realArm.dao.rotation.y = S.dryRunTwin ? 0 : T * 22; twinArm.dao.rotation.y = T * 22;
      for (const g of [twinArm.group, phoiAo]) g.traverse((x) => { if (x.isMesh) x.material = fault ? holoWarn : holoMat; });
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
      cpsAgv.group.position.set(-0.16 * Math.cos(p * Math.PI * 2), 0.026, 0.085 + 0.055 * lan); // xe chạy đi rồi chạy về
      cpsAgv.lidarScan.rotation.y = T * 6;
    } else if (S.station === 'safety_env') {
      helmet.visible = visor.visible = !!S.ppeOn;
      const wx = typeof S.workerX === 'number' ? S.workerX : (S.intrude ? 0.082 : 0.185), cutBeam = wx <= 0.112;
      worker.position.x = wx;
      const dung = S.estop ?? (!!S.guardOn && cutBeam); // đã dừng thì giữ nguyên cho tới khi có người bấm Đặt lại
      eStopLamp.material = dung || !S.guardOn ? badLed : okLed;
      laserBeams.forEach((b) => { b.visible = !!S.guardOn; b.material = cutBeam ? badLed : okLed; });
      const v = theo(DUONG_HAN, p), han = p > 0.18 && p < 0.70; sfArm.reachTo(...v);
      hoQuang.visible = han && !dung; hoQuang.position.set(v[0], v[1] - 0.001, v[2]); hoQuang.scale.setScalar(0.85 + 0.35 * Math.sin(T * 41));
      const dai = Math.max(0.0005, Math.min(HAN.dai * 2, (p < 0.18 ? H1[0] : p > 0.70 ? H2[0] : v[0]) - H1[0])); moiHan.visible = p > 0.18; moiHan.scale.x = dai; moiHan.position.x = H1[0] + dai / 2;
      // Khói bốc từ chỗ hàn: bật hút thì gom gọn vào chụp, tắt hút thì phình ra và lan khắp ô làm việc
      smokeClouds.forEach((sm, i) => {
        const u = (T * (S.filterOn ? 0.55 : 0.16) + i / 6) % 1, hut = !!S.filterOn, gx = hut ? v[0] + (HAN.x - v[0]) * u : HAN.x + (i % 2 ? 1 : -1) * u * 0.075;
        sm.visible = hut ? han && !dung : true; sm.scale.setScalar(hut ? 0.22 + 0.16 * u : 0.35 + 1.0 * u);
        sm.position.set(gx, hut ? 0.120 + u * 0.115 : 0.125 + u * 0.150, HAN.z + (hut ? -0.010 * u : ((i % 3) - 1) * u * 0.045));
      });
    }
  }
  return {gCps, gSafety, updateCpsSafety};
}
