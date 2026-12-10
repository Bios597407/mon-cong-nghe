// Kiểm toán Cơ học & Hình học Không gian 3D cho Phòng Lab 1: Hộp 3 mặt phẳng P1–P2–P3, bản lề 0..90°, Box3 chạm sàn 0,0000 m, CAD & Z-Slicer.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildProjectionRig, cadMesh, BOXG} from './rig3d.js';
import {createSceneOverlays} from './overlays3d.js';
import {CAD} from './models.js';
import {prepare, I3} from './projector.js';
import {buildMachinedSolid, buildMachinedMesh3D, DEFAULT_STOCK, PRESET_JOBS} from './machining.js';
import {sliceObjectZ, samplePrintState} from './slicer3d.js';

export function runProjectorMechanical3DAudit() {
  const r = buildProjectionRig();
  const ov = createSceneOverlays({
    obj: r.obj, solidMat: r.solidMat, voxMat: r.voxMat, edgeMat: r.edgeMat, voxGeo: r.voxGeo,
    LM: (c, px, o) => r.drawMats.front.v.clone(), dirty: () => {},
  });

  // 1. Kiểm tra chạm sàn Box3.min.y === 0,0000 m & 0 xung đột Euler tại 0°
  r.applyUnfold(0);
  r.rig.updateMatrixWorld(true);
  const box0 = new THREE.Box3();
  let visCnt = 0;
  r.rig.traverse((o) => {
    if (!o.isMesh || !o.visible) return;
    const rx = Math.abs(o.rotation.x), rz = Math.abs(o.rotation.z);
    assert.ok(!(Math.abs(rx - Math.PI / 2) < 0.02 && rz > 0.02), `Lỗi xoay Euler X+Z trên mesh ${o.name || o.userData?.part}`);
    visCnt++;
    box0.expandByObject(o);
  });
  assert.ok(visCnt >= 7, `Số lượng mesh hộp chiếu quá ít: ${visCnt}`);
  assert.ok(Math.abs(box0.min.y) < 1e-6, `Chân đế hộp chiếu lệch sàn y=${box0.min.y}`);
  const sz0 = new THREE.Vector3(); box0.getSize(sz0);
  assert.ok(sz0.x <= 0.45 && sz0.y <= 0.50 && sz0.z <= 0.45, `Khung bao hộp chiếu vượt chuẩn studio: ${sz0.toArray()}`);

  // 2. Động học bản lề Hộp chiếu 0°..90° & Tọa độ trải phẳng TCVN 7583-1
  const n1 = new THREE.Vector3(), n2 = new THREE.Vector3(), n3 = new THREE.Vector3();
  const c1 = new THREE.Vector3(), c2 = new THREE.Vector3(), c3 = new THREE.Vector3();
  const q = new THREE.Quaternion();
  for (const deg of [0, 30, 60, 90]) {
    r.applyUnfold(deg);
    r.rig.updateMatrixWorld(true);
    r.mP1.getWorldPosition(c1); r.mP2.getWorldPosition(c2); r.mP3.getWorldPosition(c3);
    r.mP1.getWorldQuaternion(q); n1.set(0, 0, 1).applyQuaternion(q);
    r.mP2.getWorldQuaternion(q); n2.set(0, 0, 1).applyQuaternion(q);
    r.mP3.getWorldQuaternion(q); n3.set(0, 0, 1).applyQuaternion(q);
    if (deg === 0) {
      assert.ok(Math.abs(n1.dot(n2)) < 1e-6 && Math.abs(n1.dot(n3)) < 1e-6 && Math.abs(n2.dot(n3)) < 1e-6, '3 mặt phẳng P1–P2–P3 phải đôi một vuông góc tại 0°');
    } else if (deg === 90) {
      assert.ok(Math.abs(c1.z + 0.105) < 1e-5 && Math.abs(c2.z + 0.105) < 1e-5 && Math.abs(c3.z + 0.105) < 1e-5, 'Ở 90° cả P1, P2, P3 phải đồng phẳng trên z = -0.105 m');
      assert.ok(Math.abs(c2.x - c1.x) < 1e-6 && Math.abs((c1.y - c2.y) - 0.210) < 1e-5, 'Ở 90° P2 phải nằm thẳng dưới P1 đúng 210 mm');
      assert.ok(Math.abs(c3.y - c1.y) < 1e-6 && Math.abs((c3.x - c1.x) - 0.210) < 1e-5, 'Ở 90° P3 phải nằm thẳng bên phải P1 đúng 210 mm');
    }
  }

  // 3. Cả 3 mẫu CAD & Phôi thép gia công nằm trọn trong lòng hộp chiếu (-105..105 mm), không xuyên vách P1–P2–P3
  const checkInsideBox = (grp, label) => {
    r.orient.clear(); r.orient.add(grp); r.orient.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(grp);
    const localMin = r.obj.worldToLocal(b.min.clone()), localMax = r.obj.worldToLocal(b.max.clone());
    const half = BOXG.S / 2;
    assert.ok(localMin.x > -half && localMax.x < half && localMin.y > -half && localMax.y < half && localMin.z > -half && localMax.z < half, `${label} vượt ra ngoài vách hộp chiếu`);
  };
  for (const m of CAD) checkInsideBox(cadMesh(m.solid, r.solidMat), `CAD ${m.id}`);
  const machSolid = buildMachinedSolid(DEFAULT_STOCK, PRESET_JOBS[1].ops);
  checkInsideBox(buildMachinedMesh3D(DEFAULT_STOCK, PRESET_JOBS[1].ops, r.solidMat), 'Phôi thép 5 nguyên công');

  // 4. Kiểm toán vị trí Đầu phun đồng FDM khớp tọa độ Z-Slicer ở 3 mốc tiến độ
  const prep0 = prepare(CAD[0].solid);
  const sliced = sliceObjectZ({prep: prep0, R: I3, bbox: prep0.bbox, layerCount: 20});
  for (const prog of [0.1, 0.5, 0.9]) {
    const st3 = samplePrintState(sliced, prog);
    ov.setPrint3D(st3);
    assert.ok(st3.nozzle && ov.nozzleHead.position.distanceTo(new THREE.Vector3(...st3.nozzle)) < 1e-6, `Đầu phun FDM lệch tọa độ Z-Slicer tại prog=${prog}`);
  }
}
