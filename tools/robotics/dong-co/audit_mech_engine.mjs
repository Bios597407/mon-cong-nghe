// Kiểm toán Cơ học 3D Toán học cho Động cơ xăng 4 kì (Wave Alpha 110): Box3 chạm sàn 0,000 m, tiếp xúc Cam – Cò mổ – Đuôi xupap, Thìa dầu & Bánh răng đề.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {E, liftIn, liftEx} from './kin.js';
import {buildEngine, YC, DECK, CAMY, VX} from './engine.js';

export function runEngineMechanical3DAudit() {
  const eng = buildEngine();
  const {vIn, vEx, rkIn, rkEx, lobes, dipper, stPinion, stIdler} = eng.parts;
  const vTip = new THREE.Vector3(), vPad = new THREE.Vector3();

  // 1. Quét toàn bộ chu trình 0..720° (cả Pha lí thuyết & Pha thực tế): Box3.min.y === 0,0000 m & Cò mổ chạm khít đuôi xupap 0,00 mm
  for (const real of [false, true]) {
    for (let psi = 0; psi <= 720; psi += 30) {
      eng.update({psi, rpm: 1800, eps: 9, spark: true, real, stalled: false});
      eng.root.updateMatrixWorld(true);
      const box = new THREE.Box3();
      let vis = 0;
      eng.root.traverse((o) => {
        if (!o.isMesh || !o.visible) return;
        const rx = Math.abs(o.rotation.x), rz = Math.abs(o.rotation.z);
        assert.ok(!(Math.abs(rx - Math.PI / 2) < 0.02 && rz > 0.02), `Lỗi xoay Euler X+Z tại ψ=${psi}°`);
        vis++; box.expandByObject(o);
      });
      assert.ok(vis >= 26, `Ít mesh hiển thị (${vis}) tại ψ=${psi}°`);
      assert.ok(Math.abs(box.min.y) < 1e-6, `Động cơ lệch sàn y=${box.min.y} tại ψ=${psi}°`);

      const li = liftIn(psi, real) * E.lift, le = liftEx(psi, real) * E.lift;
      rkIn.userData.tipRef.getWorldPosition(vTip);
      assert.ok(Math.abs(vTip.x - (-VX)) < 0.0022 && Math.abs(vTip.y - (DECK + eng.STEM_H - li)) < 1e-5, `Đầu cò mổ nạp lệch đuôi xupap tại ψ=${psi}°`);
      rkEx.userData.tipRef.getWorldPosition(vTip);
      assert.ok(Math.abs(vTip.x - VX) < 0.0022 && Math.abs(vTip.y - (DECK + eng.STEM_H - le)) < 1e-5, `Đầu cò mổ thải lệch đuôi xupap tại ψ=${psi}°`);
    }
  }

  // 2. Tiếp xúc vấu cam đồng phẳng Z với bàn trượt cò mổ ở trạng thái đóng (0 mm) và đỉnh mở cực đại (5,5 mm)
  eng.update({psi: 270, rpm: 1800, eps: 9, spark: true, real: false});
  eng.root.updateMatrixWorld(true);
  rkIn.userData.padRef.getWorldPosition(vPad);
  assert.ok(Math.abs(vPad.z - (-0.009)) < 1e-6 && Math.abs(Math.hypot(vPad.x, vPad.y - CAMY) - 0.0085) < 0.0004, 'Bàn trượt cò nạp phải tựa sát vòng cơ sở cam 8,5 mm');

  eng.update({psi: 90, rpm: 1800, eps: 9, spark: true, real: false});
  eng.root.updateMatrixWorld(true);
  rkIn.userData.padRef.getWorldPosition(vPad);
  const lobeIn = lobes.children.find((m) => m.userData.k === 'in');
  const noseIn = new THREE.Vector3(0, 0.0085 + E.lift, -0.009).applyAxisAngle(new THREE.Vector3(0, 0, 1), lobeIn.rotation.z);
  noseIn.y += CAMY;
  assert.ok(vPad.distanceTo(noseIn) < 0.0005, `Đỉnh vấu cam nạp lệch bàn trượt cò mổ tại 90°: d=${vPad.distanceTo(noseIn)}`);

  eng.update({psi: 630, rpm: 1800, eps: 9, spark: true, real: false});
  eng.root.updateMatrixWorld(true);
  rkEx.userData.padRef.getWorldPosition(vPad);
  const lobeEx = lobes.children.find((m) => m.userData.k === 'ex');
  const noseEx = new THREE.Vector3(0, 0.0085 + E.lift, 0.009).applyAxisAngle(new THREE.Vector3(0, 0, 1), lobeEx.rotation.z);
  noseEx.y += CAMY;
  assert.ok(vPad.distanceTo(noseEx) < 0.0005, `Đỉnh vấu cam thải lệch bàn trượt cò mổ tại 630°: d=${vPad.distanceTo(noseEx)}`);

  // 3. Thìa múc dầu nhúng vào dầu các-te ở ĐCD (180°) & nhấc lên ở ĐCT (0°); Bánh răng khởi động ăn khớp đúng khoảng cách tâm
  eng.update({psi: 180, rpm: 1800, eps: 9, spark: true, real: false}); eng.root.updateMatrixWorld(true);
  const dipBdc = new THREE.Box3().setFromObject(dipper).min.y;
  eng.update({psi: 0, rpm: 1800, eps: 9, spark: true, real: false}); eng.root.updateMatrixWorld(true);
  const dipTdc = new THREE.Box3().setFromObject(dipper).min.y;
  const oilTopY = (YC - 0.062) + 0.012;
  assert.ok(dipBdc < oilTopY - 0.003 && dipTdc > oilTopY + 0.020, 'Thìa múc dầu phải nhúng vào dầu ở ĐCD và nhấc khỏi mặt dầu ở ĐCT');

  const dCrkIdl = Math.hypot(stIdler.position.x, stIdler.position.y - YC);
  const dIdlPin = Math.hypot(stPinion.position.x - stIdler.position.x, stPinion.position.y - stIdler.position.y);
  const {mDe} = eng.parts;
  assert.ok(Math.abs(dCrkIdl - 20 * mDe) < 1e-4 && Math.abs(dIdlPin - 13 * mDe) < 1e-4, 'Cặp bánh răng truyền khởi động phải ăn khớp đúng chiều sâu răng');
}
