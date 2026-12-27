// Kiểm toán Cơ học Hình học 3D Cưỡng chế 25 Hạng mục Kỹ thuật (Phòng Lab số 9 — Chuyên đề CN11): Cấm co giãn thanh thép, cấm xuyên vách, cấm bay khỏi ray, bắt buộc bóc phôi CNC & ống mềm kín mạch.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {HYD_GEOM, computeProjectState, computeCncState, computePrint3dState} from './kinematics_cd.js';

function ringCentroid(tubeMesh, atEnd = false, radialSegs = 8) {
  const pos = tubeMesh.geometry.attributes.position, ringPts = radialSegs + 1;
  const startIdx = atEnd ? pos.count - ringPts : 0;
  const c = new THREE.Vector3();
  for (let i = 0; i < radialSegs; i++) c.x += pos.getX(startIdx + i), c.y += pos.getY(startIdx + i), c.z += pos.getZ(startIdx + i);
  return c.divideScalar(radialSegs).applyMatrix4(tubeMesh.matrixWorld);
}

export function runMechanical3DAudit(world) {
  const {m1a, m1b, m2a, m2b, m3a, m3b, m3c} = world.machines;

  // === 1. CHUYÊN ĐỀ 1A: Bảo toàn A1*s1 = A2*s2, biến thiên đường kính D2, Thanh truyền cứng L8 = 68 mm & 3 Ống thủy lực nối kín 2 đầu ===
  for (const r of [1.0, 1.4, 1.8, 2.0]) {
    const S = {station: 'cd1_project', projMode: 'hyd_arm', cylRatio: r, handForceN: 20, prog: 0.64};
    const p = computeProjectState(S);
    assert.ok(Math.abs(p.volMasterMm3 - p.volSlaveMm3) < 1e-6, `Sai lệch thể tích Pascal ở ratio=${r}`);
    const dLink = Math.hypot(p.crankX - p.sliderX, p.crankZ - HYD_GEOM.sliderZ);
    assert.ok(Math.abs(dLink - HYD_GEOM.link8Len) < 1e-7, `Thanh truyền (8) bị co giãn ở ratio=${r}: L=${dLink}`);
    world.update(S, 0.5); world.root.updateMatrixWorld(true);
    assert.equal(m1a.parts.link8.scale.y, 1, 'Cấm co giãn scale thanh truyền thép (8)');
    assert.ok(Math.abs(m1a.parts.cyl6RadGrp.scale.y - r) < 1e-6 && Math.abs(m1a.parts.cyl4RadGrp.scale.y - r) < 1e-6, 'Đường kính xi-lanh chấp hành 3D phải lớn đúng gấp D2/D1');
    // Kiểm chứng cả 3 ống dẫn mềm nối khít đầu ra bơm chủ động & đầu vào xi-lanh chấp hành (< 3 mm)!
    const targets = [new THREE.Vector3(-0.184, HYD_GEOM.pinY, HYD_GEOM.sliderZ), m1a.parts.cyl5.getPortWorld(), m1a.parts.cyl4Port.getWorldPosition(new THREE.Vector3())];
    for (let i = 0; i < 3; i++) {
      const p0 = ringCentroid(m1a.parts.hoses[i].mesh, false), p1 = ringCentroid(m1a.parts.hoses[i].mesh, true);
      assert.ok(p0.distanceTo(m1a.parts.masterOutlets[i]) < 0.003, `Ống dẫn #${i} hở đầu bơm chủ động`);
      assert.ok(p1.distanceTo(targets[i]) < 0.004, `Ống dẫn #${i} đứt gãy không nối tới xi-lanh chấp hành: d=${p1.distanceTo(targets[i])}`);
    }
  }
  assert.ok(Math.abs(m1a.parts.rack7Grp.position.y - m1a.parts.jawL.position.y) < 1e-6, 'Thanh răng (7) và bánh răng ngàm gắp (3) phải nằm cùng mặt phẳng ăn khớp');
  world.update({station: 'cd1_project', projMode: 'hyd_arm', cylRatio: 1.5, prog: 0.05}, 0); world.root.updateMatrixWorld(true);
  const pCan0 = m1a.parts.can.getWorldPosition(new THREE.Vector3());
  world.update({station: 'cd1_project', projMode: 'hyd_arm', cylRatio: 1.5, prog: 0.95}, 1); world.root.updateMatrixWorld(true);
  assert.ok(pCan0.distanceTo(m1a.parts.can.getWorldPosition(new THREE.Vector3())) > 0.18, 'Tay gắp phải chuyển lon sang bệ đích > 18 cm');

  // === 2. CHUYÊN ĐỀ 1B: Thanh dẫn 800 mm KHÔNG co giãn, 0.00 mm va chạm giá giữ lọ (7) & Đòn bẩy đôi H4.2a đẩy thanh sau đi LÊN ===
  let rodLenRef = null;
  for (const pct of [0, 50, 95]) {
    world.update({station: 'cd1_project', projMode: 'sanitizer_pedal', pedalLink: 'direct', pedalPct: pct, auto: false}, 0.2);
    world.root.updateMatrixWorld(true);
    assert.equal(m1b.parts.rod6.scale.y, 1, 'Cấm scale co giãn thanh dẫn thép 800 mm (6)');
    const bRod = new THREE.Box3().setFromObject(m1b.parts.rod6);
    const hRod = bRod.max.y - bRod.min.y;
    if (rodLenRef === null) rodLenRef = hRod; else assert.ok(Math.abs(hRod - rodLenRef) < 1e-6, 'Chiều dài thanh dẫn (6) biến dạng khi đạp');
    for (const shMesh of m1b.parts.shelfGrp.children) {
      const bSh = new THREE.Box3().setFromObject(shMesh);
      assert.equal(bRod.intersectsBox(bSh), false, `Thanh dẫn (6) đâm xuyên Giá giữ lọ (7) tại pedalPct=${pct}%`);
    }
  }
  world.update({station: 'cd1_project', projMode: 'sanitizer_pedal', pedalLink: 'lever', pedalPct: 0, auto: false}, 0); world.root.updateMatrixWorld(true);
  const yPush0 = m1b.parts.pushRod.position.y, yPump0 = m1b.parts.pumpHead.position.y;
  world.update({station: 'cd1_project', projMode: 'sanitizer_pedal', pedalLink: 'lever', pedalPct: 92, auto: false}, 0.4); world.root.updateMatrixWorld(true);
  assert.equal(m1b.parts.pushRod.scale.y, 1, 'Thanh truyền đòn bẩy H4.2a phải là vật rắn không co giãn');
  assert.ok(m1b.parts.pushRod.position.y > yPush0 + 0.008 && m1b.parts.pumpHead.position.y < yPump0 - 0.008, 'Cơ cấu H4.2a: đạp xuống phải đẩy thanh truyền sau trụ đi LÊN và ép đầu vòi đi XUỐNG');

  // === 3. CHUYÊN ĐỀ 2A & 2B: Phay CNC bóc rãnh 36 đoạn + ATC xoay; Tiện CNC băng nghiêng 35°, mũi dao chạm mặt cắt & bóc phôi 40 lát ===
  world.update({station: 'cd2_cnc', cncMode: 'mill_3axis', prog: 0.11}, 0.2); world.root.updateMatrixWorld(true);
  const quay0 = m2a.parts.atcArm.rotation.y; world.update({station: 'cd2_cnc', cncMode: 'mill_3axis', prog: 0.05}, 0.2);
  assert.ok(Math.abs(m2a.parts.atcArm.rotation.y - quay0) > 1.2, 'Tay gắp đôi ATC (H6.7) phải xoay thay dao trong lệnh N20 M06');
  const cutCounts = [];
  for (const prg of [0.20, 0.62, 0.94]) {
    const S = {station: 'cd2_cnc', cncMode: 'mill_3axis', prog: prg, spindleRpm: 2400};
    const cs = computeCncState(S);
    world.update(S, 0.5); world.root.updateMatrixWorld(true);
    const vTip = m2a.parts.cutterTip.getWorldPosition(new THREE.Vector3()), vBil = m2a.parts.billet.getWorldPosition(new THREE.Vector3());
    assert.ok(Math.abs((vTip.x - vBil.x) - cs.xMm * 0.0014) < 1e-4 && Math.abs((vTip.z - vBil.z) + cs.yMm * 0.0014) < 1e-4, 'Đỉnh dao phay lệch tọa độ G54');
    cutCounts.push(m2a.parts.cutBlocks.filter((b) => b.scale.y < 0.2).length);
  }
  assert.ok(cutCounts[0] === 0 && cutCounts[1] >= 12 && cutCounts[2] === 36, `Phôi phay CNC phải được bóc rãnh thực tế tăng dần: ${cutCounts}`);

  assert.ok(m2b.parts.slantBed.rotation.x > 0.50, 'Thân máy tiện CNC (1) phải là băng nghiêng ≥ 30° chuẩn Hình 7.2');
  world.update({station: 'cd2_cnc', cncMode: 'lathe_revolve', prog: 0.05}, 0); world.root.updateMatrixWorld(true);
  assert.ok(m2b.parts.slices.every((s) => Math.abs(s.scale.y - 1) < 1e-6), 'Đầu chương trình phôi tiện phải nguyên đường kính thô Ø48');
  for (const prg of [0.38, 0.80]) {
    const S = {station: 'cd2_cnc', cncMode: 'lathe_revolve', prog: prg};
    const cs = computeCncState(S);
    world.update(S, 0.6); world.root.updateMatrixWorld(true);
    const vTip = m2b.parts.activeCuttingTip.getWorldPosition(new THREE.Vector3());
    const rWorld = Math.hypot(vTip.y - 0.192, vTip.z - 0.022);
    assert.ok(Math.abs(rWorld - cs.latheRmm * 0.0014) < 0.0002, `Mũi dao tiện Revolve không chạm đúng bán kính cắt tại prog=${prg}`);
  }
  world.update({station: 'cd2_cnc', cncMode: 'lathe_revolve', prog: 0.96}, 1); world.root.updateMatrixWorld(true);
  assert.ok(Math.abs(m2b.parts.slices[10].scale.y - 0.75) < 1e-4 && Math.abs(m2b.parts.slices[35].scale.y - 0.50) < 1e-4, 'Phôi tiện 40 lát phải được bóc thành trục bậc Ø36 và Ø24 thật');

  // === 4. CHUYÊN ĐỀ 3A, 3B, 3C: Đầu in FDM 0.00 mm rời ray + sợi PLA nối động; SLA dao gạt chạy + 0 xuyên thành bể; SLS buồng kín + trục rải quay ===
  for (const prg of [0.19, 0.41, 0.67, 0.88]) {
    const S = {station: 'cd3_print3d', printMode: 'fdm', infillPct: 60, prog: prg};
    world.update(S, 0.4); world.root.updateMatrixWorld(true);
    const vHead = m3a.parts.hotHead.getWorldPosition(new THREE.Vector3()), vBridge = m3a.parts.xBridge.getWorldPosition(new THREE.Vector3());
    assert.ok(Math.abs(vHead.z - vBridge.z) < 1e-6, `Đầu đùn FDM tách rời khỏi cầu trượt X tại prog=${prg}`);
    const pFilEnd = ringCentroid(m3a.parts.filFlex.mesh, true), vInlet = m3a.parts.filInlet.getWorldPosition(new THREE.Vector3());
    assert.ok(pFilEnd.distanceTo(vInlet) < 0.003, 'Sợi nhựa PLA bị đứt rời khỏi con lăn kéo sợi khi đầu in di chuyển');
  }

  world.update({station: 'cd3_print3d', printMode: 'sla', prog: 2.08 / 16}, 0.2); world.root.updateMatrixWorld(true);
  const wxRecoat = m3b.parts.wiper4.position.x;
  assert.equal(m3b.parts.galvo.refBeam.visible, false, 'Khi dao gạt SLA (4) đang phủ nhựa mới, tia Laser UV phải ngắt');
  world.update({station: 'cd3_print3d', printMode: 'sla', prog: 15.6 / 16}, 0.8); world.root.updateMatrixWorld(true);
  assert.ok(wxRecoat > m3b.parts.wiper4.position.x + 0.10 && m3b.parts.galvo.refBeam.visible, 'Dao gạt SLA (4) phải quét ngang >10 cm rồi Gương Galvo mới bật tia UV');
  // Kiểm chứng cầu chữ L của bàn in SLA ở lớp sâu nhất (lớp 16) vẫn cao hơn đỉnh thành bể nhựa (0.174 m) -> 0 xuyên vách bể!
  const bBridge = new THREE.Box3().setFromObject(m3b.parts.hangerGrp.children[2]), bVat = new THREE.Box3().setFromObject(m3b.parts.vatWall);
  assert.ok(bBridge.min.y > bVat.max.y + 0.005, `Tay đỡ bàn in SLA cắt xuyên thành bể nhựa: bridgeMinY=${bBridge.min.y}, vatMaxY=${bVat.max.y}`);

  world.update({station: 'cd3_print3d', printMode: 'sls', prog: 3.12 / 16}, 0.3); world.root.updateMatrixWorld(true);
  const rxRecoat = m3c.parts.rollerCarriage.position.x, rRot = Math.abs(m3c.parts.rollerMesh.rotation.z);
  world.update({station: 'cd3_print3d', printMode: 'sls', prog: 14.8 / 16}, 0.9); world.root.updateMatrixWorld(true);
  assert.ok(rxRecoat > -0.15 && rRot > 4.0, 'Trục rải bột SLS (6) phải vừa tịnh tiến ngang vừa tự quay tròn cán bột');
  const bFeedPow = new THREE.Box3().setFromObject(m3c.parts.feedPowder), bBuildPow = new THREE.Box3().setFromObject(m3c.parts.buildPowder);
  assert.ok(Math.abs(bFeedPow.max.y - 0.176) < 1e-4 && Math.abs(bBuildPow.max.y - 0.176) < 1e-4, 'Mặt bột 2 xi-lanh SLS phải phẳng khít bàn cán 0.176 m');

  // === 5. QUÉT TOÀN CỤC 7 KHÔNG GIAN × 4 TIẾN TRÌNH = 28 CẢNH: Box3.min.y === 0.0000 m, ≥24 Mesh, 0 lỗi Euler đa trục ===
  const modes = [
    {station: 'cd1_project', projMode: 'hyd_arm'},
    {station: 'cd1_project', projMode: 'sanitizer_pedal', pedalLink: 'direct'},
    {station: 'cd1_project', projMode: 'sanitizer_pedal', pedalLink: 'lever'},
    {station: 'cd2_cnc', cncMode: 'mill_3axis'},
    {station: 'cd2_cnc', cncMode: 'lathe_revolve'},
    {station: 'cd3_print3d', printMode: 'fdm'},
    {station: 'cd3_print3d', printMode: 'sla'},
    {station: 'cd3_print3d', printMode: 'sls'},
  ];
  for (const cfg of modes) {
    for (const prg of [0.06, 0.38, 0.68, 0.95]) {
      world.update({...cfg, prog: prg, pedalPct: Math.round(prg * 100), inspKey: 'bom_chu_dong'}, prg * 2);
      world.root.updateMatrixWorld(true);
      const b = new THREE.Box3(); let visCount = 0;
      world.root.traverse((o) => {
        for (let p = o; p; p = p.parent) if (!p.visible) return;
        if (!o.userData?.isLink) {
          const nz = [o.rotation.x, o.rotation.y, o.rotation.z].filter((v) => Math.abs(v) > 1e-4).length;
          assert.ok(nz <= 1, `Lỗi xoay đa trục Euler tại ${o.userData?.part || o.type} trong ${JSON.stringify(cfg)}`);
        }
        if (o.isMesh) { visCount++; b.expandByObject(o); }
      });
      assert.ok(Math.abs(b.min.y) < 1e-6, `Chế độ ${JSON.stringify(cfg)} lệch mặt sàn 0.0000m: min.y=${b.min.y}`);
      assert.ok(b.max.x - b.min.x <= 1.02 && b.max.z - b.min.z <= 0.66, `Phát hiện chi tiết bị kéo vọt kích thước vượt sàn máy ở ${JSON.stringify(cfg)}: dx=${b.max.x - b.min.x}, dz=${b.max.z - b.min.z}`);
      assert.ok(visCount >= 24, `Chế độ ${JSON.stringify(cfg)} thiếu chi tiết 3D (${visCount} < 24)`);
    }
  }
}
