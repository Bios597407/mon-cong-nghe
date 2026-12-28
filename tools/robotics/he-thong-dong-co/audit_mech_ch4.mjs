// Kiểm toán Cơ học – Động học – Nhiệt điện 3D Tự động Chặng 4 (Trạm 3 H20.2 & Trạm 6A H20.8 · 6B H29.2/H20.10 · 6C H20.11).
import assert from 'node:assert/strict';
import * as THREE from 'three';

export function runCh4Mechanical3DAudit(world) {
  const {lub, ign} = world.stations;
  const {s6A, s6B, s6C} = ign.group.userData;
  const vA = new THREE.Vector3(), vB = new THREE.Vector3();

  // 1. Kiểm toán Trạm 3 (KNTT Hình 20.2): Lõi giấy xếp nếp 18 cánh + ống tâm đục lỗ + Cơ cấu Khuỷu – Thanh truyền – Pít-tông thật
  const uLub = lub.group.userData;
  assert.ok(uLub.fltCartridge.children.length >= 21, 'Bầu lọc tinh (6) phải có lõi giấy xếp nếp >=18 nếp + ống tâm đục lỗ');
  world.update({station: 'lube', rpm: 2400, speed: 1, oilTemp: 74, filterClog: false, overPress: false}, 0.0);
  world.root.updateMatrixWorld(true);
  const yP0 = uLub.pistonGrp.position.y, pleatMesh = uLub.fltCartridge.children[3];
  assert.equal(pleatMesh.material.color.getHexString(), 'facc15', 'Mesh lõi giấy lọc sạch trên màn hình phải có màu vàng sáng');

  world.update({station: 'lube', rpm: 2400, speed: 1, oilTemp: 92, filterClog: true, overPress: true}, 0.51);
  world.root.updateMatrixWorld(true);
  const yP1 = uLub.pistonGrp.position.y;
  assert.ok(Math.abs(yP1 - yP0) > 0.022, `Pít-tông Trạm 3 phải tịnh tiến thực theo trục khuỷu (Δy=${Math.abs(yP1 - yP0).toFixed(4)}m)`);
  assert.equal(pleatMesh.material.color.getHexString(), '7f1d1d', 'Khi tắc bầu lọc (6), mesh lõi giấy hiển thị phải chuyển sang màu đỏ sẫm');

  // 2. Kiểm toán Không gian 6A (KNTT Hình 20.8): Ăn khớp đúng vành ngoài 82 mm, rơ-le hút TRÁI đóng K–K, chốt giữa đẩy khớp 12 sang PHẢI
  const u6A = s6A.group.userData;
  assert.ok(Math.abs((u6A.yRot - u6A.yCrank) - 0.082) < 1e-6, 'Khoảng cách trục Rô-to và Trục khuỷu phải đúng 82 mm để ăn khớp vành ngoài 0% đâm bụng bánh đà');

  world.update({station: 'ign_start', st6Mode: 'starter', startSeq: 'manual', cranking: false, battNomV: 12.6}, 1.0);
  world.root.updateMatrixWorld(true);
  const plOff = u6A.plunger10.position.x, pinOff = u6A.bendix12.position.x;
  u6A.forkTop.getWorldPosition(vA); const topOffX = vA.x;
  u6A.forkBot.getWorldPosition(vB); const botOffX = vB.x;

  world.update({station: 'ign_start', st6Mode: 'starter', startSeq: 'manual', cranking: true, battNomV: 12.6}, 1.2);
  world.root.updateMatrixWorld(true);
  const plEng = u6A.plunger10.position.x, pinEng = u6A.bendix12.position.x;
  const rot0 = u6A.rotor4.rotation.x, fly0 = u6A.flywheel14.parent.rotation.x;
  u6A.forkTop.getWorldPosition(vA); const topEngX = vA.x;
  u6A.forkBot.getWorldPosition(vB); const botEngX = vB.x;
  u6A.bridgeK.getWorldPosition(vA); const bridgeEngX = vA.x;

  assert.ok(plEng - plOff < -0.020, 'Khi đóng khóa (8), lõi rơ-le (10) phải hút SANG TRÁI (-X)');
  assert.ok(Math.abs(bridgeEngX - u6A.xTermK) <= 0.011, `Đĩa đồng phải đóng khít cặp tiếp điểm K–K (Δx=${Math.abs(bridgeEngX - u6A.xTermK).toFixed(4)}m)`);
  assert.ok(topEngX < topOffX - 0.015 && botEngX > botOffX + 0.015, 'Cần gạt (11) phải xoay quanh chốt giữa: đỉnh sang trái, chân gạt sang phải');
  assert.ok(pinEng - pinOff > 0.021 && Math.abs((pinEng - pinOff) - (botEngX - botOffX)) < 1e-6 && Math.abs((plOff - plEng) - (topOffX - topEngX)) < 1e-3 && Math.abs(pinEng - u6A.xFly) < 0.005, 'Khớp 1 chiều (12) phải trượt sang phải ăn khớp đúng mặt phẳng vành răng bánh đà (14)');

  world.update({station: 'ign_start', st6Mode: 'starter', startSeq: 'manual', cranking: true, battNomV: 12.6}, 1.4);
  assert.ok((u6A.rotor4.rotation.x - rot0) * (u6A.flywheel14.parent.rotation.x - fly0) < 0, 'Bánh răng đề ăn khớp ngoài phải quay ngược chiều với bánh đà');

  // Chu trình đề tự trả (auto): prog=0.35 gài khớp, prog=0.82 tự tách khớp khi máy đã nổ
  world.update({station: 'ign_start', st6Mode: 'starter', startSeq: 'auto', prog: 0.35}, 1.6);
  const autoEngX = u6A.bendix12.position.x;
  world.update({station: 'ign_start', st6Mode: 'starter', startSeq: 'auto', prog: 0.82}, 1.8);
  const autoOffX = u6A.bendix12.position.x;
  assert.ok(autoEngX - autoOffX > 0.021, 'Chu trình đề tự trả phải tự động rút tách khớp 1 chiều sau khi động cơ nổ');

  // 3. Kiểm toán Không gian 6B: CDI Không tiếp điểm (H29.2) & Chia điện 4 Bugi đúng thứ tự nổ 1–3–4–2 (KNTT H20.10)
  const u6B = s6B.group.userData;
  world.update({station: 'ign_start', st6Mode: 'ignition', ignType: 'cdi', killSwitch: true, rpm: 2400}, 1.1);
  assert.ok(u6B.cdiGrp.visible && !u6B.distGrp.visible && !u6B.plugCdi.userData.arc.visible, 'Đóng khóa (4) nối mát WN phải tắt hẳn tia lửa CDI');

  const firedOrder = [];
  for (const p of [0.18, 0.43, 0.68, 0.93]) {
    world.update({station: 'ign_start', st6Mode: 'ignition', ignType: 'dist_4', prog: p, killSwitch: false, rpm: 2400}, 1.5);
    const active = u6B.plugs4.map((sp, i) => (sp.userData.arc.visible ? i + 1 : 0)).filter(Boolean);
    assert.equal(active.length, 1, `Mỗi thời điểm chia điện chỉ đúng 1 bugi phóng lửa (prog=${p})`);
    firedOrder.push(active[0]);
  }
  assert.deepEqual(firedOrder, [1, 3, 4, 2], `Bộ chia điện 4 xi-lanh phải chia lửa đúng thứ tự nổ 1–3–4–2 (thực tế: ${firedOrder.join('-')})`);

  // 4. Kiểm toán Không gian 6C (KNTT Hình 20.11): Van EGR mở tỉ lệ, bầu DPF sẫm màu khi đầy muội & rực sáng khi tái sinh 615°C
  const u6C = s6C.group.userData;
  world.update({station: 'ign_start', st6Mode: 'exhaust_egr', egrPct: 0, sootPct: 10, regenOn: false}, 1.0);
  const flap0 = u6C.egrFlap.rotation.z, lumClean = u6C.dpfCore.material.color.r;
  world.update({station: 'ign_start', st6Mode: 'exhaust_egr', egrPct: 45, sootPct: 90, regenOn: false}, 1.2);
  const flap45 = u6C.egrFlap.rotation.z, lumSoot = u6C.dpfCore.material.color.r;
  assert.ok(flap0 === 0 && flap45 > 1.2, 'Cánh bướm Van luân hồi EGR phải mở theo độ mở %');
  assert.ok(lumSoot < lumClean - 0.5, 'Mesh lõi gốm DPF trên màn hình phải sẫm màu khi tích tụ muội than 90%');
  world.update({station: 'ign_start', st6Mode: 'exhaust_egr', egrPct: 20, sootPct: 24, regenOn: true}, 1.4);
  assert.ok(u6C.dpfCore.material.emissiveIntensity > 0.8, 'Khi bật Tái sinh DPF 615°C, mesh lõi DPF trên màn hình phải phát sáng đỏ cam');
}
