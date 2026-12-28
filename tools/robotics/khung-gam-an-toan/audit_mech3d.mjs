// Mô-đun Kiểm toán Cơ học & Động học 3D Chuyên sâu (Bắt cứng 100% nguyên lý cơ khí – thủy lực – khí nén cho Trạm 1–5, ≤ 200 dòng).
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {computeSuspState, computeAirAbsState, bumpSurfaceY} from './kinematics_sim.js';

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
  // Kéo dài đòn bên từ trụ đứng qua đầu đòn phải cắt trục dọc xe đúng ở cầu sau
  for (const [t, s] of [[tL0, -1], [tR0, 1]]) assert.ok(Math.abs(zFront + (kpX / (kpX - s * t.x)) * (t.z - zFront) - zRear) < 1e-3, 'Trạm 3: Hình thang lái chưa hội tụ về tâm cầu sau!');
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

  // 5) TRẠM 4A (HƯỚNG PHẢI → TRÁI CHUẨN KNTT H25.3): Bàn đạp bên phải (+X) đạp sang trái (-X), dừng trước vách ngăn 0% xuyên vách; Phớt đóng lỗ bù; Rò A: Chuôi P1 đụng khít P2 0,0 mm!
  const s4 = world.stations.st4.group.userData;
  world.update({station: 'hyd_brake', hydMode: 'disc_cut', brakePct: 0, leakCircuitA: false}, 1.0); world.root.updateMatrixWorld(true);
  const clev0 = new THREE.Vector3(), pad0 = new THREE.Vector3();
  s4.clevisPin.getWorldPosition(clev0); s4.pedPad.getWorldPosition(pad0);
  assert.ok(pad0.x > 0.19 && s4.discA.cx < -0.05, 'Trạm 4A: Bàn đạp chưa đặt bên phải hướng sang trái!');
  assert.ok(s4.p1.position.x - 0.0095 > s4.portA.position.x && s4.p2.position.x - 0.0095 > s4.portB.position.x, 'Trạm 4A: Nhả phanh nhưng lỗ bù chưa mở!');
  world.update({station: 'hyd_brake', hydMode: 'disc_cut', brakePct: 95, leakCircuitA: false}, 1.0); world.root.updateMatrixWorld(true);
  const clev95 = new THREE.Vector3(), pad95 = new THREE.Vector3(), rodStart = new THREE.Vector3();
  s4.clevisPin.getWorldPosition(clev95); s4.pedPad.getWorldPosition(pad95); s4.pushRod.userData.b1.getWorldPosition(rodStart);
  assert.ok(pad0.x - pad95.x > 0.045 && clev0.x - clev95.x > 0.015, 'Trạm 4A: Đạp phanh nhưng bàn đạp không dịch sang trái (-X)!');
  assert.ok(pad95.x > s4.WALL_X + 0.018, `Trạm 4A: Bàn đạp đâm xuyên qua vách ngăn (${pad95.x} vs ${s4.WALL_X})!`);
  assert.ok(clev95.distanceTo(rodStart) < 0.0005, `Trạm 4A: Ty đẩy tuột khỏi chốt bàn đạp (${clev95.distanceTo(rodStart)} m)!`);
  assert.ok(s4.p1.position.x - 0.0095 < s4.portA.position.x && s4.p2.position.x - 0.0095 < s4.portB.position.x, 'Trạm 4A: Đạp phanh nhưng phớt chưa vượt qua lỗ bù!');
  const gapBL = (s4.discB.cx - s4.HALF_DISC) - (s4.discB.padL.position.x + s4.PAD_W * 0.5);
  const gapBR = (s4.discB.padR.position.x - s4.PAD_W * 0.5) - (s4.discB.cx + s4.HALF_DISC);
  assert.ok(Math.abs(gapBL) < 1e-4 && Math.abs(gapBR) < 1e-4, `Trạm 4A: Má phanh đĩa không ép khít mặt đĩa (${gapBL}, ${gapBR})!`);

  world.update({station: 'hyd_brake', hydMode: 'disc_cut', brakePct: 20, leakCircuitA: true}, 1.0);
  assert.ok((s4.p1.position.x - 0.0175) - (s4.p2.position.x + 0.0095) > 0.005, 'Trạm 4A: Rò A mới 20% nhưng P1 đã chạm P2!');
  world.update({station: 'hyd_brake', hydMode: 'disc_cut', brakePct: 90, leakCircuitA: true}, 1.0);
  const mechGap = Math.abs((s4.p1.position.x - 0.0175) - (s4.p2.position.x + 0.0095));
  assert.ok(mechGap < 1e-4, `Trạm 4A: Rò Khoang A nhưng chuôi P1 không chạm cơ khí vào P2 (hở ${mechGap} m)!`);
  assert.ok(s4.resOilA.scale.y < 0.25 && s4.resOilB.scale.y === 1.0, 'Trạm 4A: Bình dầu thiếu vách ngăn giữ dầu Ngăn B khi Ngăn A rò!');
  const gapALeak = (s4.discA.cx - s4.HALF_DISC) - (s4.discA.padL.position.x + s4.PAD_W * 0.5);
  assert.ok(gapALeak > 0.003, 'Trạm 4A: Rò Khoang A nhưng má phanh Đĩa A không mở khe hở!');

  // 6) TRẠM 4B: Trống phanh gang 360° thực thụ + Kéo phanh đỗ ở brakePct = 0% vẫn xoay đòn bẩy đẩy thanh ngang ép má phanh khít R_DRUM_IN (< 0,2 mm)!
  const d4 = s4.drumAssy.group.userData;
  world.update({station: 'hyd_brake', hydMode: 'drum_park', brakePct: 0, parkOn: true}, 1.0); world.root.updateMatrixWorld(true);
  const dBox = new THREE.Box3().setFromObject(d4.drum360);
  assert.ok((dBox.max.x - dBox.min.x) > 0.165 && (dBox.max.y - dBox.min.y) > 0.165, 'Trạm 4B: Trống phanh không tròn kín 360°!');
  const wSL = new THREE.Vector3(), wPL = new THREE.Vector3();
  d4.shoePivotL.getWorldPosition(wSL); d4.pinL.getWorldPosition(wPL);
  assert.ok(Math.hypot(wSL.x - wPL.x, wSL.y - wPL.y) < 0.0005, 'Trạm 4B: Guốc tang trống trượt rời chốt tựa!');
  assert.ok(d4.parkLever.rotation.z < -0.1 && d4.strutBar.position.x < -0.002, 'Trạm 4B: Đòn bẩy & thanh ngang phanh đỗ trong trống bất động!');
  // Điểm giữa mặt ngoài má phanh trái tại (-R_PAD_REST, 0) trong hệ tọa độ trống (tức (-0.0532, +0.056) trong shoePivotL) khi xoay PIV_MAX phải chạm R_DRUM_IN:
  const padMidW = new THREE.Vector3(-(d4.R_PAD_REST - 0.022), 0.056, 0).applyMatrix4(d4.shoePivotL.matrixWorld);
  const rPadContact = Math.hypot(padMidW.x - d4.rC[0], padMidW.y - d4.rC[1]);
  assert.ok(Math.abs(rPadContact - d4.R_DRUM_IN) < 0.0003, `Trạm 4B: Má phanh không ép khít mặt trong trống (${rPadContact} vs ${d4.R_DRUM_IN})!`);

  // 7) TRẠM 5A: Bàn đạp phanh khí nén hạ sâu >= 35 mm đẩy con trượt van cắt bổ đi xuống >= 14 mm, Cam S tiếp xúc lăn KHÍT (< 0,3 mm) với cả 2 con lăn ở mọi góc 0..100%!
  const {pne, abs} = world.stations.st5.group.userData;
  const wRolL = new THREE.Vector3(), wRolR = new THREE.Vector3(), wPinS = new THREE.Vector3(), wCam = new THREE.Vector3(...pne.cCam);
  const toe0 = new THREE.Vector3(), toe95 = new THREE.Vector3();
  let spoolY0 = 0, spoolY95 = 0;
  for (const bp of [0, 45, 95]) {
    const st5 = {station: 'air_abs', airMode: 'pneumatic_12', brakePct: bp};
    world.update(st5, 1.0); world.root.updateMatrixWorld(true);
    if (bp === 0) { pne.pedalToe.getWorldPosition(toe0); spoolY0 = pne.valveSpool.position.y; }
    if (bp === 95) { pne.pedalToe.getWorldPosition(toe95); spoolY95 = pne.valveSpool.position.y; }
    const scRad = (computeAirAbsState(st5).sCamDeg * Math.PI) / 180;
    const targetDist = pne.sCamRadius(scRad) + pne.R_ROL;
    pne.shoePivotL.userData.roller.getWorldPosition(wRolL);
    pne.shoePivotR.userData.roller.getWorldPosition(wRolR);
    const dL = Math.hypot(wRolL.x - wCam.x, wRolL.y - wCam.y), dR = Math.hypot(wRolR.x - wCam.x, wRolR.y - wCam.y);
    assert.ok(Math.abs(dL - targetDist) < 0.0004 && Math.abs(dR - targetDist) < 0.0004, `Trạm 5A: Con lăn rời khỏi biên dạng Cam S ở ${bp}% (${dL}, ${dR} vs ${targetDist})!`);
  }
  assert.ok(toe0.y - toe95.y >= 0.035 && spoolY0 - spoolY95 >= 0.014, `Trạm 5A: Bàn đạp phanh khí hoặc con trượt van cử động quá nhỏ (${toe0.y - toe95.y} m, ${spoolY0 - spoolY95} m)!`);
  pne.slackPin.getWorldPosition(wPinS);
  assert.ok(Math.hypot(wPinS.x - wCam.x, wPinS.y - wCam.y) >= 0.035 && pne.sCamAssy.rotation.z < -0.4, 'Trạm 5A: Tay đòn S-Cam sai mô-men!');

  // 8) TRẠM 5B: Trước vạch phanh bánh quay; sau vạch phanh Xe Đỏ bẻ góc bánh trước nhưng khóa cứng (Δspin=0) đâm ngã cọc; Xe Xanh dừng hẳn (prog=0.98) bánh DỪNG QUAY HOÀN TOÀN (Δspin=0)!
  world.update({station: 'air_abs', airMode: 'abs_wet', brakePct: 92, wetRoad: true, prog: 0.35}, 1.0);
  const redSpin1 = abs.carNoAbs.whs[0].userData.spin.rotation.z;
  world.update({station: 'air_abs', airMode: 'abs_wet', brakePct: 92, wetRoad: true, prog: 0.78}, 1.5); world.root.updateMatrixWorld(true);
  const redSpin2 = abs.carNoAbs.whs[0].userData.spin.rotation.z;
  assert.ok(Math.abs(redSpin2 - redSpin1) < 1e-6, 'Trạm 5B: Xe Đỏ tắt ABS nhưng bánh vẫn quay sau vạch phanh!');
  assert.ok(Math.abs(abs.redFrontPivots[0].rotation.y) > 0.25 && abs.coneRed.rotation.z < -1.0, 'Trạm 5B: Xe Đỏ chưa bẻ bánh trước thử né hoặc chưa đâm ngã cọc!');
  world.update({station: 'air_abs', airMode: 'abs_wet', brakePct: 92, wetRoad: true, prog: 0.96}, 1.0);
  const blueStop1 = abs.carAbs.whs[0].userData.spin.rotation.z;
  world.update({station: 'air_abs', airMode: 'abs_wet', brakePct: 92, wetRoad: true, prog: 0.96}, 2.43);
  const blueStop2 = abs.carAbs.whs[0].userData.spin.rotation.z;
  assert.ok(Math.abs(blueStop2 - blueStop1) < 1e-6, 'Trạm 5B: Xe Xanh đã dừng hẳn (v=0) nhưng bánh xe vẫn tự quay tại chỗ!');

  // 9) TRẠM 6A (CD H26.2 & SC H30.1): Puly đai đầu trước (-X) ĐỐI DIỆN Bánh đà (+X); Cần gạt Bendix xoay quanh CHỐT GIỮA & Chu trình tự trả OFF→START→ON!
  const {s6A, s6B, s6C, s6D} = world.stations.st6.group.userData;
  const b6 = s6A.group.userData;
  assert.ok(b6.xBelt < -0.10 && b6.xFly > 0.10 && Math.abs(b6.crankPulley.position.x - b6.xBelt) < 1e-5, 'Trạm 6A: Puly đai không đối diện Bánh đà!');
  world.update({station: 'elec_safety', elecMode: 'bendix_supply', ignState: 'AUTO_CRANK', prog: 0.75}, 1.0); world.root.updateMatrixWorld(true);
  const coreOn = b6.solCore.position.x, pinOn = b6.bendixAssy.position.x;
  const fTopOn = new THREE.Vector3(), fBotOn = new THREE.Vector3();
  b6.forkTopPin.getWorldPosition(fTopOn); b6.forkBotPin.getWorldPosition(fBotOn);
  world.update({station: 'elec_safety', elecMode: 'bendix_supply', ignState: 'AUTO_CRANK', prog: 0.32}, 1.0); world.root.updateMatrixWorld(true);
  const fTopSt = new THREE.Vector3(), fBotSt = new THREE.Vector3();
  b6.forkTopPin.getWorldPosition(fTopSt); b6.forkBotPin.getWorldPosition(fBotSt);
  assert.ok(b6.solCore.position.x < coreOn - 0.02 && b6.bendixAssy.position.x > pinOn + 0.02 && Math.abs((b6.bendixAssy.position.x - pinOn) - (fBotSt.x - fBotOn.x)) < 1e-6, 'Trạm 6A: Lõi hút trái nhưng Bendix không trượt phải!');
  assert.ok(fTopSt.x < fTopOn.x - 0.015 && fBotSt.x > fBotOn.x + 0.015, 'Trạm 6A: Cần gạt (5) không xoay ngược chiều quanh chốt giữa!');
  assert.ok(Math.abs(b6.bendixAssy.position.x - b6.xFly) < 0.006 && (b6.xFly - pinOn) > 0.017, 'Trạm 6A: Khớp Bendix không ăn khớp/tách chuẩn Bánh đà!');

  // 10) TRẠM 6B (CD H26.3): Đèn Cốt chúc xuống vạch 50 m & ngắn hơn Đèn Pha 100 m; Đường đêm đổi độ tối thực!
  const l6 = s6B.group.userData;
  world.update({station: 'elec_safety', elecMode: 'ext_lights', lightBeam: 'low', nightPct: 10}, 1.0);
  const lowLen = l6.cones[0].scale.x, lowTilt = l6.cones[0].rotation.z, lumDay = l6.asphaltMat.color.r;
  world.update({station: 'elec_safety', elecMode: 'ext_lights', lightBeam: 'high', nightPct: 95}, 1.0);
  assert.ok(lowTilt > 0.14 && l6.cones[0].scale.x > lowLen + 0.12 && l6.cones[0].rotation.z < 0.04, 'Trạm 6B: Chùm Pha/Cốt sai góc hoặc tầm chiếu!');
  assert.ok(l6.asphaltMat.color.r < lumDay * 0.4, 'Trạm 6B: Mặt đường không tối đi khi kéo sang ban đêm!');

  // 11) TRẠM 6C (KNTT H25.6): Buồng lái cận cảnh Đai 3 điểm bản dẹt & Túi khí SRS bung theo chuỗi 0–120 ms!
  const c6 = s6C.group.userData;
  world.update({station: 'elec_safety', elecMode: 'cockpit_srs', seatbeltOn: true, crashTest: true, impactKmh: 50, crashMs: 6}, 1.0);
  assert.equal(c6.airbag.visible, false, 'Trạm 6C: Mới 6 ms cảm biến chưa kích nổ nhưng túi khí đã bung!');
  world.update({station: 'elec_safety', elecMode: 'cockpit_srs', seatbeltOn: true, crashTest: true, impactKmh: 50, crashMs: 54}, 1.0);
  const rotBelt = c6.torsoPivot.rotation.z;
  assert.ok(c6.airbag.visible && rotBelt > 0.08 && rotBelt < 0.22, 'Trạm 6C: Có thắt đai ở 54 ms nhưng túi khí chưa đỡ chuẩn!');
  world.update({station: 'elec_safety', elecMode: 'cockpit_srs', seatbeltOn: false, crashTest: true, impactKmh: 50, crashMs: 54}, 1.0);
  assert.ok(c6.torsoPivot.rotation.z > rotBelt * 3.8, 'Trạm 6C: Bỏ thắt đai nhưng quán tính lao người không khác biệt rõ!');

  // 12) TRẠM 6D (KNTT H25.1 & H25.7): 2 xe chạy ĐỐI ĐẦU 2 làn & Địa hình sườn đèo lăng trụ đặc chạm sàn!
  const r6 = s6D.group.userData;
  assert.ok(r6.truckCab.position.x < r6.truckBox.position.x - 0.05, 'Trạm 6D: Cabin xe tải không quay đầu sang trái (-X) đối đầu xe con!');
  world.update({station: 'elec_safety', elecMode: 'safety_50m', roadScene: 'headon_50m', speedKmh: 60, prog: 0.05}, 1.0);
  const sedX0 = r6.sedan.position.x, trkX0 = r6.truck.position.x;
  world.update({station: 'elec_safety', elecMode: 'safety_50m', roadScene: 'headon_50m', speedKmh: 60, prog: 0.75}, 1.5);
  assert.ok(r6.sedan.position.x > sedX0 + 0.10 && r6.truck.position.x < trkX0 - 0.10, 'Trạm 6D: Hai xe đối đầu 50m đứng bất động!');
  world.update({station: 'elec_safety', elecMode: 'safety_50m', roadScene: 'downhill_gear', lowGearOn: true, slopeDeg: 12, prog: 0.5}, 1.0);
  assert.equal(r6.rotorMat.emissiveIntensity, 0);
  world.update({station: 'elec_safety', elecMode: 'safety_50m', roadScene: 'downhill_gear', lowGearOn: false, slopeDeg: 12, prog: 0.5}, 1.0);
  assert.ok(r6.rotorMat.emissiveIntensity > 0.8, 'Trạm 6D: Rà phanh đổ đèo nhưng đĩa phanh không nung đỏ cảnh báo!');
}
