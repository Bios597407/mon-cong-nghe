// Trạm 6 (3D Cutaway CAD Công nghiệp): Bài 20 (H20.8, CD H22.2–22.3, SC H29.2) — Khởi động điện & Đánh lửa CDI.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {Y0, tagPart, latY, makeFlange, makeGear, makeHelix, makePipe, makeFlowStream} from './cad_parts.js';

export function buildStarterIgnStation() {
  const g = new THREE.Group();
  // ================= 1. CỤM KHỞI ĐỘNG ĐIỆN 3 GIAI ĐOẠN (Hình 20.8 KNTT) =================
  const stBase = new THREE.Mesh(rbox(0.46, 0.014, 0.17, 0.004), MAT.dark()); stBase.position.set(-0.14, Y0 + 0.007, 0); g.add(stBase);
  // Bình ắc quy 12V (7) & Trụ Khóa khởi động (8) gắn đứng vững
  const bat = new THREE.Mesh(rbox(0.092, 0.088, 0.086, 0.005), MAT.anod('#1e293b')); bat.position.set(-0.31, Y0 + 0.058, 0.022);
  const posPost = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.018, 12), MAT.plastic('#dc2626')); posPost.position.set(-0.285, Y0 + 0.110, 0.042);
  const keyCol = new THREE.Mesh(rbox(0.014, 0.140, 0.014, 0.003), MAT.steel()); keyCol.position.set(-0.26, Y0 + 0.084, -0.028);
  const keySw = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.024, 14), MAT.gold()); keySw.position.set(-0.26, Y0 + 0.160, -0.020);
  const keyTab = new THREE.Mesh(rbox(0.022, 0.006, 0.008, 0.002), MAT.plastic('#dc2626')); keyTab.position.set(-0.26, Y0 + 0.174, -0.020);
  tagPart(bat, 'starter_bendix'); g.add(bat, posPost, keyCol, keySw, keyTab);

  // Động cơ điện 1 chiều vỏ thép cắt bổ mặt trước (lộ Rô-to dây đồng, Cổ góp (6) & Chổi than)
  const motPod = new THREE.Mesh(rbox(0.11, 0.032, 0.068, 0.004), MAT.anod('#334155')); motPod.position.set(-0.145, Y0 + 0.028, 0); g.add(motPod);
  const motShell = latY([[0.037, -0.068], [0.043, -0.068], [0.043, 0.068], [0.037, 0.068]], 28, Math.PI * 0.22, Math.PI * 1.50, MAT.anod('#1e3a8a'));
  motShell.rotation.z = Math.PI / 2; motShell.position.set(-0.145, Y0 + 0.086, 0);
  const rotor = new THREE.Group(); rotor.position.set(-0.145, Y0 + 0.086, 0);
  const rotCore = makeGear(0.026, 0.072, 14, MAT.glossy('#d97706'), 0.008); rotCore.rotation.y = Math.PI / 2;
  const comm6 = makeGear(0.015, 0.024, 12, MAT.gold(), 0.006); comm6.rotation.y = Math.PI / 2; comm6.position.x = -0.048;
  const rotShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.22, 16), MAT.steel()); rotShaft.rotation.z = Math.PI / 2; rotShaft.position.x = 0.048;
  rotor.add(rotCore, comm6, rotShaft); rotor.traverse((x) => { if (x.isMesh) x.userData.keepXray = true; });
  tagPart(motShell, 'starter_bendix'); tagPart(rotor, 'starter_bendix'); g.add(motShell, rotor);

  // Rơ-le gài khớp cắt mở (10) gắn giá cổ bích lên lưng máy đề: Lõi thép trượt, Lò xo (9), Tiếp điểm K-K
  const solMount = new THREE.Mesh(rbox(0.068, 0.020, 0.028, 0.003), MAT.steel()); solMount.position.set(-0.145, Y0 + 0.130, -0.006); g.add(solMount);
  const solShell = latY([[0.019, -0.044], [0.023, -0.044], [0.023, 0.044], [0.019, 0.044]], 24, Math.PI * 0.24, Math.PI * 1.48, MAT.anod('#b45309'));
  solShell.rotation.z = Math.PI / 2; solShell.position.set(-0.145, Y0 + 0.155, 0);
  const plunger = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.042, 16), MAT.steel());
  plunger.rotation.z = Math.PI / 2; plunger.position.set(-0.145, Y0 + 0.155, 0); plunger.userData.keepXray = true;
  const discK = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.004, 18), MAT.gold()); discK.rotation.z = Math.PI / 2; discK.userData.keepXray = true;
  const spr9 = makeHelix(0.010, 0.0018, 5, 0.032, MAT.steel()); spr9.rotation.z = -Math.PI / 2; spr9.position.set(-0.115, Y0 + 0.155, 0); spr9.userData.keepXray = true;
  const fork11 = new THREE.Mesh(rbox(0.009, 0.088, 0.016, 0.002), MAT.alu()); fork11.position.set(-0.075, Y0 + 0.120, 0.018); fork11.userData.keepXray = true;
  const forkPin = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.024, 12), MAT.dark()); forkPin.rotation.x = Math.PI / 2; forkPin.position.set(-0.075, Y0 + 0.120, 0.018);
  tagPart(solShell, 'starter_bendix'); g.add(solShell, plunger, discK, spr9, fork11, forkPin);

  // Khớp 1 chiều & Bánh răng đề (12) + Bánh đà (14) gá ổ đỡ trục
  const pinion12 = makeGear(0.020, 0.022, 11, MAT.glossy('#f97316'), 0.007);
  pinion12.rotation.y = Math.PI / 2; pinion12.position.set(-0.042, Y0 + 0.086, 0); tagPart(pinion12, 'starter_bendix', 'prog');
  const fwStand = new THREE.Mesh(rbox(0.036, 0.095, 0.056, 0.004), MAT.anod('#334155')); fwStand.position.set(0.068, Y0 + 0.060, 0); g.add(fwStand);
  const flywheel14 = makeGear(0.068, 0.020, 34, MAT.steel(), 0.012);
  flywheel14.rotation.y = Math.PI / 2; flywheel14.position.set(0.045, Y0 + 0.115, 0); tagPart(flywheel14, 'starter_bendix');
  const crankTail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.056, 16), MAT.steel()); crankTail.rotation.z = Math.PI / 2; crankTail.position.set(0.062, Y0 + 0.115, 0);
  g.add(pinion12, flywheel14, crankTail);

  const pWire = makePipe([[-0.285, Y0 + 0.105, 0.042], [-0.26, Y0 + 0.155, -0.020], [-0.19, Y0 + 0.155, 0], [-0.17, Y0 + 0.115, 0.02]], 0.0038, MAT.plastic('#dc2626'));
  const fWire = makeFlowStream(pWire.curve, 12, 0.0042, '#fde047');
  g.add(pWire.mesh, fWire.mesh);

  // ================= 2. HỆ THỐNG ĐÁNH LỬA ĐIỆN TỬ CDI / IC (H29.2 Sách Cũ & H22.2 Cánh Diều) =================
  const ignBoard = new THREE.Mesh(rbox(0.24, 0.014, 0.17, 0.004), MAT.pcb('#1e293b')); ignBoard.position.set(0.23, Y0 + 0.007, 0); g.add(ignBoard);
  const magWheel = makeGear(0.032, 0.018, 12, MAT.anod('#475569'), 0.007); magWheel.rotation.y = Math.PI / 2; magWheel.position.set(0.135, Y0 + 0.064, -0.02);
  const coilWN = new THREE.Mesh(rbox(0.018, 0.028, 0.026, 0.003), MAT.glossy('#d97706')); coilWN.position.set(0.135, Y0 + 0.108, -0.02);
  const cdiPost = makeFlange(0.034, 0.006, 4, MAT.steel()); cdiPost.position.set(0.205, Y0 + 0.016, 0.030); g.add(cdiPost);
  const capCT = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.042, 16), MAT.glossy('#eab308')); capCT.position.set(0.192, Y0 + 0.040, 0.030); capCT.userData.keepXray = true;
  const scrLed = new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 8), new THREE.MeshStandardMaterial({color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.5}));
  scrLed.position.set(0.222, Y0 + 0.050, 0.030); scrLed.userData.keepXray = true;
  const ignCoil = latY([[0.019, 0], [0.024, 0], [0.024, 0.088], [0.019, 0.088]], 24, Math.PI * 0.22, Math.PI * 1.52, MAT.anod('#b91c1c'));
  ignCoil.position.set(0.27, Y0 + 0.016, -0.025);
  const w12Core = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.074, 16), MAT.glossy('#d97706')); w12Core.position.set(0.27, Y0 + 0.058, -0.025); w12Core.userData.keepXray = true;
  const plugPed = new THREE.Mesh(rbox(0.036, 0.026, 0.036, 0.004), MAT.anod('#475569')); plugPed.position.set(0.32, Y0 + 0.020, 0.025); g.add(plugPed);
  const plug = latY([[0, 0], [0.006, 0], [0.006, 0.024], [0.011, 0.024], [0.011, 0.042], [0.007, 0.068], [0, 0.068]], 20, 0, Math.PI * 2, MAT.shell('#f8fafc'));
  plug.position.set(0.32, Y0 + 0.046, 0.025);
  const arcPts = [[0.32, Y0 + 0.046, 0.025], [0.314, Y0 + 0.038, 0.027], [0.326, Y0 + 0.032, 0.023], [0.32, Y0 + 0.026, 0.025]];
  const sparkBolt = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts.map((p) => new THREE.Vector3(...p))), 12, 0.0032, 6, false), new THREE.MeshBasicMaterial({color: '#93c5fd'}));
  sparkBolt.userData.keepXray = true;
  const pHt = makePipe([[0.27, Y0 + 0.102, -0.025], [0.295, Y0 + 0.122, 0], [0.32, Y0 + 0.112, 0.025]], 0.0035, MAT.plastic('#dc2626'), 14);
  const fHt = makeFlowStream(pHt.curve, 8, 0.0038, '#60a5fa');
  tagPart(ignCoil, 'cdi_coil'); tagPart(plug, 'cdi_coil'); tagPart(capCT, 'cdi_coil');
  g.add(magWheel, coilWN, capCT, scrLed, ignCoil, w12Core, plug, sparkBolt, pHt.mesh, fHt.mesh);

  let engageK = 0;
  function update(S, T) {
    const sp = S.speed || 0.5, engaged = !!S.cranking;
    engageK += ((engaged ? 1 : 0) - engageK) * 0.25;
    keyTab.rotation.y = engaged ? 0.8 : 0;
    plunger.position.x = -0.145 + engageK * 0.016; discK.position.set(-0.185 + engageK * 0.014, Y0 + 0.155, 0);
    spr9.scale.y = 1 - engageK * 0.32; fork11.rotation.z = 0.14 - engageK * 0.36;
    pinion12.position.x = -0.042 + engageK * 0.068;
    const fwW = engaged ? T * 4.2 * sp : (S.killSwitch ? 0 : T * 10 * sp);
    flywheel14.rotation.x = fwW; magWheel.rotation.x = fwW;
    pinion12.rotation.x = engaged ? -fwW * 3.1 : 0; rotor.rotation.x = engaged ? -fwW * 3.1 : 0;
    fWire.update((T * 1.1 * sp) % 1, engaged, '#fde047', 1);
    const sparkOn = !S.killSwitch && ((T * 2.4 * sp) % 1) > 0.72;
    sparkBolt.visible = sparkOn;
    scrLed.material.color.set(S.killSwitch ? '#ef4444' : sparkOn ? '#fde047' : '#22c55e');
    scrLed.material.emissive.set(S.killSwitch ? '#ef4444' : sparkOn ? '#fde047' : '#22c55e');
    fHt.update((T * 1.8 * sp) % 1, !S.killSwitch, '#60a5fa', 1);
  }
  return {group: g, update};
}
