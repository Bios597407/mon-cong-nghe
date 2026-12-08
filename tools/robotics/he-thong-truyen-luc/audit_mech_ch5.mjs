// Kiểm toán Cơ học 3D Toán học Chặng 5 — Xác minh tiếp xúc vòng chia, hành trình bi tì, đồng tốc Cardan, Hộp số 3A/3B & Dyno 6A/6B.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {computeCardanAngles, computeGearboxState, computeVehicleMetrics} from './kinematics_sim.js';

export function runCh5Mechanical3DAudit(world) {
  const {st1, st2, st3, st4, st6} = world.stations;
  const base = {auto: true, rpm: 2400, speed: 0.5, loadPct: 60, clutchPct: 0, gear: '2', cardanDeg: 14, gradePct: 12};

  // 1. Trạm 1: 5 dòng năng lượng độc lập đúng hướng truyền cho FR, FF, RR, AWD, EV & tắt trên Moto
  const u1 = st1.group.userData;
  const checkStream = (lm, exp) => {
    world.update({...base, station: 'overview', layoutMode: lm}, 1.2, 0.05);
    const got = [u1.streamR, u1.streamF, u1.streamFF, u1.streamRR, u1.streamEV].map((s) => s.mesh.visible);
    assert.deepEqual(got, exp, `Sai luồng truyền công suất 3D tại sơ đồ ${lm}: ${got}`);
  };
  checkStream('fr', [true, false, false, false, false]);
  checkStream('ff', [false, false, true, false, false]);
  checkStream('rr', [false, false, false, true, false]);
  checkStream('awd', [true, true, false, false, false]);
  checkStream('ev', [false, false, false, false, true]);
  checkStream('moto', [false, false, false, false, false]);

  // 2. Trạm 2: Vòng bi tì (6) 0% xuyên vỏ ly hợp (min.x > 0.018 m) & Đĩa ma sát (2) phát nhiệt đỏ trực tiếp (dynMat)
  const u2 = st2.group.userData;
  world.update({...base, station: 'clutch', clutchPct: 0, wornDisc: false}, 1.0, 0.05);
  const pX0 = u2.pPlateCut.position.x;
  for (const pct of [0, 35, 70, 100]) {
    world.update({...base, station: 'clutch', clutchPct: pct, wornDisc: false}, 1.1, 0.05);
    world.root.updateMatrixWorld(true);
    const bBox = new THREE.Box3().setFromObject(u2.bearingGrp);
    assert.ok(bBox.min.x > u2.coverBackX + 0.002, `Vòng bi tì xuyên mặt vỏ ly hợp tại ${pct}%: min.x=${bBox.min.x}`);
  }
  assert.ok(u2.pPlateCut.position.x - pX0 > 0.012, 'Đĩa ép (3) phải tách khỏi bánh đà > 12 mm khi cắt côn 100%');
  world.update({...base, station: 'clutch', clutchPct: 0, wornDisc: true, loadPct: 85}, 1.3, 0.05);
  assert.ok(u2.linL.material.emissiveIntensity >= 0.65, 'Tấm ma sát đĩa bị động (2) phải đỏ rực khi mòn trượt (dynMat)');

  // 3. Trạm 3: Vòng chia tiếp xúc tuyệt đối (R_top+R_bot = 0.070 m), BR lùi (11) ăn khớp đôi & Hộp số 2 trục FF đồng trục X
  const u3 = st3.group.userData;
  assert.ok(Math.abs((u3.yTop - u3.yBot) - 0.070) < 1e-6, 'Khoảng cách trục hộp số 3 trục phải đúng 0.0700 m');
  assert.ok(Math.abs(Math.hypot(u3.yRev - u3.yBot, u3.zRev - u3.z0) - 0.036) < 6e-4, 'BR lùi (11) phải tiếp xúc đúng vòng chia BR (9)');
  assert.ok(Math.abs(Math.hypot(u3.yTop - u3.yRev, u3.z0 - u3.zRev) - 0.050) < 6e-4, 'BR lùi (11) phải tiếp xúc đúng vòng chia BR (10)');
  world.update({...base, station: 'gearbox', gbMode: '3shaft', gear: 'R'}, 1.2, 0.05);
  assert.ok(u3.synG3.position.x > 0.125 && u3.g11Rev.position.x < 0.155, 'Đồng tốc G3 & BR lùi (11) phải trượt gài khi vào số R');
  const ffX = [];
  for (const g of ['1', '2', '3', '4']) {
    world.update({...base, station: 'gearbox', gbMode: '2shaft', gear: g}, 1.4, 0.05);
    assert.ok(u3.g2.visible && !u3.g3.visible, 'Chế độ 3B phải hiện hộp số 2 trục FF');
    ffX.push([u3.ffSyn12.position.x, u3.ffSyn34.position.x]);
  }
  assert.ok(ffX[0][0] < -0.10 && ffX[1][0] > -0.08 && ffX[2][1] < 0.04 && ffX[3][1] > 0.06, '2 bộ đồng tốc FF phải trượt gài 4 số');
  assert.ok(u3.ffCrown5.rotation.z === 0 && u3.ffAxle7.rotation.z === 0 && Math.abs(u3.ffCrown5.rotation.x) > 0, 'Vi sai & bán trục FF phải quay đồng trục X');

  // 4. Trạm 4: Lượng giác khớp chữ thập không nhảy nhánh (< 1e-10 rad) & Khớp trượt then hoa co giãn thực
  const bRad = (26 * Math.PI) / 180;
  let maxMis = 0;
  for (let i = 0; i <= 36; i++) {
    const th = (i / 36) * Math.PI * 2;
    const ok = computeCardanAngles(th, bRad, false), bad = computeCardanAngles(th, bRad, true);
    assert.ok(Math.abs(ok.out - th) < 1e-10, `Các-đăng đúng pha bị sai lệch góc tại θ=${th}: ${ok.out}`);
    maxMis = Math.max(maxMis, Math.abs(bad.out - th));
  }
  assert.ok(maxMis > 0.10, 'Các-đăng lệch pha 90° phải sinh dao động góc lớn');
  const u4 = st4.group.userData;
  world.update({...base, station: 'cardan', cardanDeg: 0, badPhase: false}, 1.0, 0.05);
  const sp0 = u4.splineCore.position.x;
  assert.equal(u4.u2In.rotation.x, 0);
  world.update({...base, station: 'cardan', cardanDeg: 28, badPhase: true}, 1.2, 0.05);
  assert.ok(u4.splineCore.position.x > sp0 + 0.002 && Math.abs(u4.u2In.rotation.x - Math.PI / 2) < 1e-6);

  // 5. Trạm 6: Số sàn đuối máy rung giật + đèn đỏ vs Số tự động D tự về Số 1 leo dốc 22% mượt & cân bằng lực 0 N
  const u6 = st6.group.userData;
  const sStall = {...base, station: 'dyno_ops', opsMode: 'manual', gear: '4', gradePct: 22};
  world.update(sStall, 0.52, 0.05);
  const vmStall = computeVehicleMetrics(sStall);
  assert.ok(vmStall.stalled && Math.abs(u6.eng.group.rotation.x) > 0.008 && u6.ledSafe.material.color.getHexString() === 'ef4444');
  assert.equal(vmStall.gearForceOf('4'), vmStall.tractiveN);
  const sAuto = {...base, station: 'dyno_ops', opsMode: 'auto', atGear: 'D', gradePct: 22};
  world.update(sAuto, 0.52, 0.05);
  const vmAuto = computeVehicleMetrics(sAuto), gbAuto = computeGearboxState(sAuto);
  assert.ok(gbAuto.gear === '1' && !vmAuto.stalled && u6.eng.group.rotation.x === 0 && u6.ledSafe.material.color.getHexString() === '22c55e');
  assert.equal(vmAuto.gearForceOf('1'), vmAuto.tractiveN);
}
