// Kiểm toán Cơ học Hình học 3D Phòng Lab số 9 (Chuyên đề CN11): Pascal 0.0mm, Lò xo bàn đạp H4.3, Đỉnh dao CNC G54 & Bồi đắp FDM/SLA/SLS.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {computeProjectState, computeCncState, computePrint3dState} from './kinematics_cd.js';

export function runMechanical3DAudit(world) {
  const {st1, st2, st3} = world.stations;

  // 1. Chuyên đề 1A: Bảo toàn thể tích Pascal & hành trình gắp chuyển vị trí > 18 cm
  for (const r of [1.0, 1.4, 1.8, 2.0]) {
    const p = computeProjectState({projMode: 'hyd_arm', cylRatio: r, handForceN: 20, prog: 0.48});
    assert.ok(Math.abs(p.volMasterMm3 - p.volSlaveMm3) < 1e-6, `Sai lệch thể tích Pascal ở ratio=${r}`);
  }
  world.update({station: 'cd1_project', projMode: 'hyd_arm', cylRatio: 1.5, prog: 0.05}, 0);
  world.root.updateMatrixWorld(true);
  const canMesh = st1.parts.gArm.children[st1.parts.gArm.children.length - 1];
  const pStart = canMesh.getWorldPosition(new THREE.Vector3());
  world.update({station: 'cd1_project', projMode: 'hyd_arm', cylRatio: 1.5, prog: 0.95}, 1.0);
  world.root.updateMatrixWorld(true);
  const pEnd = canMesh.getWorldPosition(new THREE.Vector3());
  assert.ok(pStart.distanceTo(pEnd) > 0.18, `Tay gắp phải chuyển lon sang bệ đích >18cm: d=${pStart.distanceTo(pEnd).toFixed(4)}`);

  // 2. Chuyên đề 1B: Lò xo hồi vị (2) chạm khít Chân đế (1) & Bàn đạp (3); Cần ép (8) đi xuống đồng bộ
  world.update({station: 'cd1_project', projMode: 'sanitizer_pedal', auto: false, pedalLink: 'direct', pedalPct: 0}, 0);
  world.root.updateMatrixWorld(true);
  const yArm0 = st1.parts.arm8.position.y;
  const bSpr0 = new THREE.Box3().setFromObject(st1.parts.spring2), bPed0 = new THREE.Box3().setFromObject(st1.parts.pedal3);
  assert.ok(Math.abs(bSpr0.min.y - 0.046) < 0.004 && Math.abs(bSpr0.max.y - bPed0.min.y) < 0.004, 'Lò xo (2) phải tựa khít giữa đế (1) và bàn đạp (3)');

  world.update({station: 'cd1_project', projMode: 'sanitizer_pedal', auto: false, pedalLink: 'direct', pedalPct: 90}, 0.5);
  world.root.updateMatrixWorld(true);
  const dropArmMm = (yArm0 - st1.parts.arm8.position.y) * 1000;
  assert.ok(Math.abs(dropArmMm - 32.4) < 0.1, `Cần ép (8) phải hạ đúng 32,4 mm khi đạp 90%: ${dropArmMm.toFixed(2)}`);

  // 3. Chuyên đề 2A & 2B: Đỉnh dao phay CNC bám khít (xMm, yMm, zMm) trên phôi (< 0.05 mm) & Tiện Revolve tịnh tiến Z
  for (const prg of [0.15, 0.45, 0.65, 0.80]) {
    const S = {station: 'cd2_cnc', cncMode: 'mill_3axis', prog: prg, spindleRpm: 2400};
    const cs = computeCncState(S);
    world.update(S, 0.5);
    world.root.updateMatrixWorld(true);
    const vTip = st2.parts.cutterTip.getWorldPosition(new THREE.Vector3());
    const vBil = st2.parts.billet.getWorldPosition(new THREE.Vector3());
    const dxErr = Math.abs((vTip.x - vBil.x) - cs.xMm * 0.0014);
    const dzErr = Math.abs((vTip.z - vBil.z) - cs.yMm * 0.0014);
    assert.ok(dxErr < 0.0001 && dzErr < 0.0001, `Đỉnh dao CNC lệch tọa độ G-code tại prog=${prg}: dx=${dxErr}, dz=${dzErr}`);
    if (cs.cutting) assert.ok(vTip.y < vBil.y + 0.013, 'Khi đang cắt G01/G02, đỉnh dao phải ăn thấp hơn mặt trên phôi');
  }
  world.update({station: 'cd2_cnc', cncMode: 'lathe_revolve', prog: 0.1}, 0);
  const lx0 = st2.parts.carrZ.position.x;
  world.update({station: 'cd2_cnc', cncMode: 'lathe_revolve', prog: 0.9}, 0.8);
  assert.ok(lx0 - st2.parts.carrZ.position.x > 0.08, 'Bàn dao dọc Z máy tiện CNC phải tịnh tiến > 80 mm');

  // 4. Chuyên đề 3A (FDM), 3B (SLA) & 3C (SLS)
  for (const prg of [0.2, 0.55, 0.95]) {
    const S = {station: 'cd3_print3d', printMode: 'fdm', prog: prg};
    const ps = computePrint3dState(S);
    world.update(S, 0.4);
    world.root.updateMatrixWorld(true);
    const vNoz = st3.parts.nozTip.getWorldPosition(new THREE.Vector3());
    const bTopLay = new THREE.Box3().setFromObject(st3.parts.fdmPart.layers[ps.curLayer - 1]);
    assert.ok(Math.abs(vNoz.y - bTopLay.max.y) < 0.0005, `Đầu đùn FDM phải tiếp xúc khít đỉnh lớp ${ps.curLayer}: err=${Math.abs(vNoz.y - bTopLay.max.y)}`);
  }

  world.update({station: 'cd3_print3d', printMode: 'sla', prog: 0.15}, 0.2);
  world.root.updateMatrixWorld(true);
  const ySla1 = st3.parts.slaPlat.position.y, vUv = st3.parts.uvSpot.getWorldPosition(new THREE.Vector3());
  world.update({station: 'cd3_print3d', printMode: 'sla', prog: 0.90}, 0.6);
  assert.ok(Math.abs(vUv.y - 0.166) < 0.0002 && st3.parts.slaPlat.position.y < ySla1 - 0.03, 'Điểm quét UV SLA phải bám mặt thoáng nhựa 0.166m & bàn in hạ sâu dần');

  world.update({station: 'cd3_print3d', printMode: 'sls', prog: 0.12}, 0.2);
  const yFeed0 = st3.parts.feedPist3.position.y, yBuild0 = st3.parts.buildPist12.position.y;
  world.update({station: 'cd3_print3d', printMode: 'sls', prog: 0.92}, 0.8);
  assert.ok(st3.parts.feedPist3.position.y > yFeed0 + 0.035 && st3.parts.buildPist12.position.y < yBuild0 - 0.040, 'SLS: pít-tông cấp bột (3) phải đi LÊN và pít-tông chi tiết (12) phải đi XUỐNG');

  // 5. Quét toàn cục 7 chế độ × 4 tiến trình = 28 trạng thái: Box3.min.y === 0.0000 m, ≥22 Mesh & 0 lỗi Euler đa trục
  const modes = [
    {station: 'cd1_project', projMode: 'hyd_arm'},
    {station: 'cd1_project', projMode: 'sanitizer_pedal'},
    {station: 'cd2_cnc', cncMode: 'mill_3axis'},
    {station: 'cd2_cnc', cncMode: 'lathe_revolve'},
    {station: 'cd3_print3d', printMode: 'fdm'},
    {station: 'cd3_print3d', printMode: 'sla'},
    {station: 'cd3_print3d', printMode: 'sls'},
  ];
  for (const cfg of modes) {
    for (const prg of [0.05, 0.35, 0.68, 0.95]) {
      world.update({...cfg, prog: prg, inspKey: 'bom_chu_dong'}, prg * 2);
      world.root.updateMatrixWorld(true);
      const b = new THREE.Box3();
      let visCount = 0;
      world.root.traverse((o) => {
        for (let p = o; p; p = p.parent) if (!p.visible) return;
        if (!o.userData?.isLink) {
          const nz = [o.rotation.x, o.rotation.y, o.rotation.z].filter((v) => Math.abs(v) > 1e-4).length;
          assert.ok(nz <= 1, `Lỗi xoay đa trục Euler tại ${o.userData?.part || o.type} trong ${JSON.stringify(cfg)}`);
        }
        if (o.isMesh) { visCount++; b.expandByObject(o); }
      });
      assert.ok(Math.abs(b.min.y) < 1e-6, `Chế độ ${JSON.stringify(cfg)} lệch mặt sàn 0.0000m: min.y=${b.min.y}`);
      assert.ok(visCount >= 22, `Chế độ ${JSON.stringify(cfg)} quá ít chi tiết 3D (${visCount} < 22)`);
    }
  }
}
