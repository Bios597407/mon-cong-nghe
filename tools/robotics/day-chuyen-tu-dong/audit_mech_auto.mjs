// Kiểm toán Cơ học & Hình học 3D cho Lab 4 (Dây chuyền Tự động & Nhà máy 4.0): 5 trạm, IK TCP = 0,000 mm, Box3 sàn 0,0000 m, 0 Euler X+Z.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildFactory} from './factory3d.js';

export function runAutoMechanical3DAudit(fac = buildFactory()) {
  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const checkScene = (S, label) => {
    fac.update(S, 1.2 + (S.prog || 0));
    fac.root.updateMatrixWorld(true);
    const rootBox = new THREE.Box3();
    let visCnt = 0;
    fac.root.traverse((o) => {
      if (!o.isMesh || !shown(o)) return;
      const rx = Math.abs(o.rotation.x), rz = Math.abs(o.rotation.z);
      assert.ok(!(Math.abs(rx - Math.PI / 2) < 0.02 && rz > 0.02), `Lỗi Euler X+Z trên ${o.userData.part} (${label})`);
      assert.ok(!(Math.abs(rz - Math.PI / 2) < 0.02 && rx > 0.02), `Lỗi Euler Z+X trên ${o.userData.part} (${label})`);
      visCnt++;
      rootBox.expandByObject(o);
    });
    assert.ok(visCnt >= 14, `${label}: quá ít mesh (${visCnt})`);
    assert.ok(Math.abs(rootBox.min.y) < 1e-5, `${label}: bệ nhà máy lệch sàn 0.0000 m (${rootBox.min.y})`);
    const sz = rootBox.getSize(new THREE.Vector3());
    assert.ok(sz.x <= 0.98 && sz.y <= 0.48 && sz.z <= 0.52, `${label}: khung bao vượt sàn (${sz.toArray()})`);
    for (let i = 1; i < fac.root.children.length; i++) {
      const c = fac.root.children[i]; if (!c.visible) continue;
      const b = new THREE.Box3().setFromObject(c);
      assert.ok(b.min.y >= 0.024 && b.min.y <= 0.028, `${label}: trạm lệch mặt bệ 0.0260 m (${b.min.y.toFixed(5)})`);
    }
  };

  // 1. Quét đủ 5 trạm (Cam 0..3, Robot 3 SP, Tuyến Đạt/Loại, CPS 1:1 & DryRun, An toàn Đạt/Cắt rèm) + Đối sánh Cứng vs Mềm
  const cases = [
    ...[0, 1, 2, 3].map((camIdx) => ({station: 'cam', compareMode: false, camIdx, customLift: 19, customSpan: 200})),
    {station: 'cam', compareMode: true, camIdx: 0, prodIdx: 1},
    ...[0, 1, 2].map((prodIdx) => ({station: 'robot_line', compareMode: false, prodIdx})),
    {station: 'prod_flow', compareMode: false, tolMm: 0.02},
    {station: 'prod_flow', compareMode: false, tolMm: 0.08},
    {station: 'cps_40', compareMode: false, wear: 20, faultM1: false, dryRunTwin: false},
    {station: 'cps_40', compareMode: false, wear: 85, faultM1: true, dryRunTwin: true},
    {station: 'safety_env', compareMode: false, guardOn: true, workerX: 0.185, filterOn: true, ppeOn: true},
    {station: 'safety_env', compareMode: false, guardOn: true, workerX: 0.08, filterOn: false, ppeOn: true},
  ];
  for (const cfg of cases) {
    for (const prog of [0, 0.28, 0.5, 0.72, 0.87]) checkScene({...cfg, prog}, `${cfg.station}@${prog}`);
  }

  // 2. Động học ngược IK TCP Robot = 0,000 mm, Lò xo cam khít lưng cần & Rèm quang E-Stop
  const robGrp = fac.root.children[2], wp = robGrp.children[1];
  let tcpL = null, tcpR = null;
  robGrp.children[4].traverse((x) => { if (!x.isMesh && x.position.y === 0.036) tcpL = x; });
  robGrp.children[6].traverse((x) => { if (!x.isMesh && x.position.y === 0.036) tcpR = x; });

  fac.update({station: 'robot_line', compareMode: false, prodIdx: 0, prog: 0.28}, 1.0);
  fac.root.updateMatrixWorld(true);
  const vWp1 = new THREE.Vector3(), vL = new THREE.Vector3();
  wp.getWorldPosition(vWp1); tcpL.getWorldPosition(vL);
  assert.ok(vWp1.distanceTo(vL) < 0.0002, `Sai số kẹp Robot hỗ trợ phải < 0.2 mm, thực tế: ${vWp1.distanceTo(vL).toFixed(6)}`);

  fac.update({station: 'robot_line', compareMode: false, prodIdx: 0, prog: 0.72}, 1.0);
  fac.root.updateMatrixWorld(true);
  const vWp2 = new THREE.Vector3(), vR = new THREE.Vector3();
  wp.getWorldPosition(vWp2); tcpR.getWorldPosition(vR);
  assert.ok(vWp2.distanceTo(vR) < 0.0002, `Sai số kẹp Robot chức năng phải < 0.2 mm, thực tế: ${vWp2.distanceTo(vR).toFixed(6)}`);

  fac.update({station: 'cam', compareMode: false, camIdx: 0, prog: 0.25}, 1.0);
  fac.root.updateMatrixWorld(true);
  const pGrp = fac.root.children[1].children[0];
  const bSpr = new THREE.Box3().setFromObject(pGrp.children[4]);
  const vRol = new THREE.Vector3(); pGrp.children[8].children[2].getWorldPosition(vRol);
  assert.ok(Math.abs(bSpr.min.y - (vRol.y + 0.0065)) < 0.0015, 'Chân lò xo hồi vị phải chạm khít mặt lưng cần lắc');

  fac.update({station: 'cam', compareMode: true, prog: 0.5, prodIdx: 1, camIdx: 0, inspKey: 'cam_phang'}, 1.0);
  fac.root.updateMatrixWorld(true);
  const bRobCmp = new THREE.Box3().setFromObject(fac.root.children[2]);
  assert.ok(Math.abs(bRobCmp.min.y - 0.026) < 0.001, `Chế độ Đối sánh AGV bị lún sàn: min.y=${bRobCmp.min.y.toFixed(5)}`);
}
