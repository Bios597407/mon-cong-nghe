// Mô-đun Kiểm toán Cơ học & Động học 3D Chuyên sâu cho cả 6 Trạm (tách gọn ≤ 200 dòng).
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {computeSuspState, bumpSurfaceY} from './kinematics_sim.js';

export function runMechanical3DAudit(world) {
  // 1) TRẠM 1: Vành kim loại giữ tròn tuyệt đối (|dX - dY| < 0,1 mm) ngay cả khi bơm non 1,45 bar!
  world.update({station: 'wheel_tire', wheelMode: 'cutaway_7', rimType: 'car_alloy', tireBar: 1.45, treadMm: 1.6}, 1.0);
  world.root.updateMatrixWorld(true);
  const rimBox = new THREE.Box3().setFromObject(world.stations.st1.group.userData.tire7.userData.rimCar);
  assert.ok(Math.abs((rimBox.max.x - rimBox.min.x) - (rimBox.max.y - rimBox.min.y)) < 1e-4, 'Trạm 1: Vành bị bóp méo elip!');

  // 2) TRẠM 2A: Lò xo & ống giảm chấn MacPherson ĐỒNG TRỤC < 0,01°, không đâm xuyên ụ & 0% xuyên mô đất!
  const aSpr = new THREE.Vector3(), aTub = new THREE.Vector3(), pTopM = new THREE.Vector3();
  const {strutL, strutR, bodyI, wL, yTop, R} = world.stations.st2A.group.userData;
  for (const pr of [0.05, 0.18, 0.25, 0.35, 0.65]) {
    const st2 = {station: 'suspension', suspMode: 'indep', bumpMm: 50, prog: pr};
    world.update(st2, 1.0); world.root.updateMatrixWorld(true);
    const sp2 = computeSuspState(st2);
    for (const str of [strutL, strutR]) {
      aSpr.set(0, 1, 0).transformDirection(str.userData.spring.matrixWorld);
      aTub.set(0, 1, 0).transformDirection(str.userData.tube.matrixWorld);
      assert.ok(aSpr.angleTo(aTub) < 1e-4, 'Trạm 2A: Lò xo & giảm chấn lệch trục!');
      str.userData.topPerch.getWorldPosition(pTopM);
      assert.ok(pTopM.y <= bodyI.position.y + 0.015, 'Trạm 2A: Gối trên MacPherson đâm xuyên ụ giảm xóc!');
    }
    for (let i = -12; i <= 12; i++) {
      const s = (i / 12) * R;
      const ySurf = wL.position.y - Math.sqrt(Math.max(0, R * R - s * s));
      assert.ok(ySurf - (yTop + bumpSurfaceY(s, sp2.zBump, sp2.hBumpM, 0.072)) >= -0.0008, 'Trạm 2A: Lốp cắt xuyên mô đất!');
    }
  }

  // 3) TRẠM 2B: Tai trên giảm chấn nối khít 0,0 mm vào ngàm giá thử ở mọi vị trí nén/trả!
  const {topEye, topClevis} = world.stations.st2B.group.userData;
  const pE = new THREE.Vector3(), pC = new THREE.Vector3();
  for (const pr of [0.10, 0.25, 0.50, 0.75]) {
    world.update({station: 'suspension', suspMode: 'damper_cut', bumpMm: 45, prog: pr}, 1.0);
    world.root.updateMatrixWorld(true);
    topEye.getWorldPosition(pE); topClevis.getWorldPosition(pC);
    assert.ok(pE.distanceTo(pC) < 0.001, `Trạm 2B: Tai trên hở khỏi giá thử ${pE.distanceTo(pC)} m`);
  }

  // 4) TRẠM 3: Đúng chiều rẽ, thanh răng dịch đúng dấu, Hình thang hội tụ & Tia Ackermann vuông góc 90,00° cắt Tâm O!
  const st3Data = world.stations.st3.group.userData;
  const {knL, knR, kpX, zFront, zRear, rackHps} = st3Data;
  world.update({station: 'steering', steerMode: 'pitman_11', steerDeg: 0}, 1.0); world.root.updateMatrixWorld(true);
  const tL0 = new THREE.Vector3(...knL.userData.tipLocal).applyMatrix4(knL.matrixWorld);
  const tR0 = new THREE.Vector3(...knR.userData.tipLocal).applyMatrix4(knR.matrixWorld);
  assert.ok((tR0.x - tL0.x) < kpX * 2 - 0.025, 'Trạm 3: Hình thang lái chưa hội tụ!');
  for (const deg of [-32, -20, 20, 32]) {
    world.update({station: 'steering', steerMode: 'rack_hps', steerDeg: deg}, 1.0); world.root.updateMatrixWorld(true);
    const fL = new THREE.Vector3(0, 0, -1).transformDirection(knL.matrixWorld);
    const fR = new THREE.Vector3(0, 0, -1).transformDirection(knR.matrixWorld);
    assert.ok(deg < 0 ? (fL.x < -0.1 && fR.x < -0.1) : (fL.x > 0.1 && fR.x > 0.1), 'Trạm 3: Ngược chiều rẽ!');
    assert.ok(deg < 0 ? rackHps.group.userData.rackAssy.position.x > 0.005 : rackHps.group.userData.rackAssy.position.x < -0.005, 'Trạm 3: Thanh răng dịch sai dấu!');
    const [oX, , oZ] = st3Data.lastO;
    assert.ok(Math.abs(oZ - zRear) < 1e-6);
    const vL = new THREE.Vector3(oX + kpX, 0, oZ - zFront).normalize();
    const vR = new THREE.Vector3(oX - kpX, 0, oZ - zFront).normalize();
    assert.ok(Math.abs(fL.dot(vL)) < 1e-4 && Math.abs(fR.dot(vR)) < 1e-4, 'Trạm 3: Tia Ackermann không vuông góc 90°!');
  }

  // 5) TRẠM 4: Rò Khoang A → Đĩa A mở hoàn toàn, Đĩa B vẫn kẹp chặt; Tang trống xoay bản lề cố định tại 2 chốt tựa + Phanh đỗ kéo thật!
  const {discA, discB, drumAssy} = world.stations.st4.group.userData;
  world.update({station: 'hyd_brake', hydMode: 'disc_cut', brakePct: 90, leakCircuitA: true}, 1.0);
  assert.ok((discA.padF.position.z - discA.cz) >= 0.012, 'Trạm 4: Rò Khoang A nhưng má phanh A vẫn kẹp!');
  assert.ok((discB.padF.position.z - discB.cz) <= 0.0095, 'Trạm 4: Khoang B không cứu phanh được!');
  const {shoePivotL, shoePivotR, pinL, pinR, hbPivot} = drumAssy.group.userData;
  world.update({station: 'hyd_brake', hydMode: 'drum_park', brakePct: 85, parkOn: true}, 1.0); world.root.updateMatrixWorld(true);
  const wSL = new THREE.Vector3(), wPL = new THREE.Vector3(), wSR = new THREE.Vector3(), wPR = new THREE.Vector3();
  shoePivotL.getWorldPosition(wSL); pinL.getWorldPosition(wPL);
  shoePivotR.getWorldPosition(wSR); pinR.getWorldPosition(wPR);
  assert.ok(Math.hypot(wSL.x - wPL.x, wSL.y - wPL.y) < 0.001 && Math.hypot(wSR.x - wPR.x, wSR.y - wPR.y) < 0.001, 'Trạm 4: Guốc tang trống trượt rời chốt tựa!');
  assert.ok(shoePivotL.rotation.z > 0.03 && shoePivotR.rotation.z < -0.03 && hbPivot.rotation.z > 0.45, 'Trạm 4: Guốc không xoay bản lề hoặc cần phanh đỗ bất động!');

  // 6) TRẠM 5: S-Cam có cánh tay đòn chỉnh khe R_arm >= 35 mm tạo mô-men thật, guốc xoay chốt (12); ABS modBox gắn trong xe & đánh lái bánh trước!
  const {pne, abs} = world.stations.st5.group.userData;
  world.update({station: 'air_abs', airMode: 'pneumatic_12', brakePct: 85}, 1.0); world.root.updateMatrixWorld(true);
  const wPinS = new THREE.Vector3(), wCam = new THREE.Vector3(...pne.cCam);
  pne.slackPin.getWorldPosition(wPinS);
  const leverArm = Math.hypot(wPinS.x - wCam.x, wPinS.y - wCam.y);
  assert.ok(leverArm >= 0.035 && pne.sCamAssy.rotation.z < -0.4, `Trạm 5A: Cánh tay đòn S-Cam quá nhỏ (${leverArm} m)`);
  const wS5L = new THREE.Vector3(), wP5L = new THREE.Vector3();
  pne.shoePivotL.getWorldPosition(wS5L); pne.pinL.getWorldPosition(wP5L);
  assert.ok(Math.hypot(wS5L.x - wP5L.x, wS5L.y - wP5L.y) < 0.001 && pne.shoePivotL.rotation.z > 0.03, 'Trạm 5A: Guốc S-Cam trượt rời chốt (12)!');

  world.update({station: 'air_abs', airMode: 'abs_wet', brakePct: 90, wetRoad: true, prog: 0.30}, 1.0); world.root.updateMatrixWorld(true);
  const wCar = new THREE.Vector3(), wMod = new THREE.Vector3();
  abs.carAbs.cg.getWorldPosition(wCar); abs.modBox.getWorldPosition(wMod);
  assert.ok(wCar.distanceTo(wMod) < 0.075, `Trạm 5B: Hộp ABS bay rời khỏi xe (${wCar.distanceTo(wMod)} m)`);
  assert.ok(Math.abs(abs.frontPivots[0].rotation.y) > 0.05, 'Trạm 5B: Bánh trước xe ABS không đánh lái khi lách cọc!');
}
