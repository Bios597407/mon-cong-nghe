// Kiểm toán Cơ học & Hình học 3D cho Lab 3 (Gia công cơ khí & Quy trình Mặt bích): 6 trạm, Đối sánh Tiện/Phay, Box3 chạm sàn 0,0000 m, 0 xung đột Euler.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildShop} from './shop3d.js';

export function runShopMechanical3DAudit(shop = buildShop()) {
  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const checkScene = (S, label) => {
    shop.update(S, 1.2 + (S.prog || 0));
    shop.root.updateMatrixWorld(true);
    const rootBox = new THREE.Box3();
    let visCnt = 0;
    shop.root.traverse((o) => {
      if (!o.isMesh || !shown(o)) return;
      const rx = Math.abs(o.rotation.x), rz = Math.abs(o.rotation.z);
      assert.ok(!(Math.abs(rx - Math.PI / 2) < 0.02 && rz > 0.02), `Lỗi Euler X+Z trên ${o.userData.part} (${label})`);
      assert.ok(!(Math.abs(rz - Math.PI / 2) < 0.02 && rx > 0.02), `Lỗi Euler Z+X trên ${o.userData.part} (${label})`);
      visCnt++;
      rootBox.expandByObject(o);
    });
    assert.ok(visCnt >= (S.station === 'flange' && S.fStep === 0 ? 2 : 7), `${label}: quá ít mesh (${visCnt})`);
    assert.ok(Math.abs(rootBox.min.y) < 1e-5, `${label}: bệ xưởng lệch sàn 0.0000 m (${rootBox.min.y})`);
    const sz = rootBox.getSize(new THREE.Vector3());
    assert.ok(sz.x <= 0.92 && sz.y <= 0.48 && sz.z <= 0.52, `${label}: khung bao vượt bàn studio (${sz.toArray()})`);
    for (let i = 1; i < shop.root.children.length; i++) {
      const c = shop.root.children[i]; if (!c.visible) continue;
      const b = new THREE.Box3();
      c.traverse((o) => { if (o.isMesh && shown(o)) b.expandByObject(o); });
      if (S.station === 'flange' && S.fStep === 0) assert.ok(b.min.y >= 0.075 && b.min.y <= 0.12, `${label}: phôi rời nằm đúng trục chuẩn (${b.min.y.toFixed(5)})`);
      else assert.ok(b.min.y >= 0.024 && b.min.y <= 0.0275, `${label}: trạm chạm mặt bệ 0.0260 m bị lệch (${b.min.y.toFixed(5)})`);
    }
  };

  // 1. Quét đủ 6 trạm + Đối sánh Tiện/Phay + Rèn tự do/khuôn + 5 mối hàn + Mặt bích bước 1..8
  const cases = [
    ...['turning', 'milling', 'drilling'].map((st) => ({station: st, compareMode: false, defectId: 'none', rpm: 800, sd: 0.6, sng: 0.3, depth: 2.2})),
    {station: 'turning', compareMode: true, defectId: 'none', rpm: 900, sd: 0.6, sng: 0, depth: 2.0},
    {station: 'casting', compareMode: false, forgeMode: '', rpm: 600, sd: 0.5, sng: 0, depth: 1.5},
    {station: 'casting', compareMode: false, forgeMode: 'free', rpm: 600, sd: 0.5, sng: 0, depth: 1.5},
    {station: 'casting', compareMode: false, forgeMode: 'die', rpm: 600, sd: 0.5, sng: 0, depth: 1.5},
    ...[0, 1, 2, 3, 4].map((weldIdx) => ({station: 'welding', compareMode: false, weldIdx, amp: 150, rpm: 600, sd: 0.5, sng: 0, depth: 1.0})),
    ...[0, 1, 3, 4, 6, 7].map((fStep) => ({station: 'flange', compareMode: false, fStep, defectId: 'none', rpm: 800, sd: 0.6, sng: 0, depth: 2.0})),
  ];
  for (const cfg of cases) {
    for (const prog of [0, 0.3, 0.6, 0.9]) checkScene({...cfg, prog}, `${cfg.station}@${prog}`);
  }

  // 2. Động học cắt gọt thực tế: Tiện/Phay/Khoan + Mặt bích bước 2, 4, 8
  const flGrp = shop.root.children.find((g) => g.children.some((c) => c.userData.part === 'mat_bich'));
  const latheTool = flGrp.children.find((c) => c.userData.part === 'dao_gia_cong');
  const drillHead = flGrp.children.find((c) => c.userData.part === 'mui_khoan');
  shop.update({station: 'flange', compareMode: false, defectId: 'none', prog: 0.1, rpm: 800, sd: 0.6, sng: 0, depth: 2, fStep: 2}, 1.0);
  const xStart = latheTool.position.x;
  shop.update({station: 'flange', compareMode: false, defectId: 'none', prog: 0.9, rpm: 800, sd: 0.6, sng: 0, depth: 2, fStep: 2}, 1.2);
  assert.ok(latheTool.position.x < xStart - 0.01, 'Bước 2 dao vai phải tịnh tiến dọc sang trái theo prog');
  shop.update({station: 'flange', compareMode: false, defectId: 'none', prog: 0.5, rpm: 800, sd: 0.6, sng: 0, depth: 2, fStep: 4}, 1.2);
  assert.ok(latheTool.position.x > 0.015, 'Bước 4 dao đầu cong phải ở mặt đầu phải chứ không đâm vào mâm cặp trái');

  // Vật liệu Đúc nguội không làm xám mối Hàn
  shop.update({station: 'casting', compareMode: false, defectId: 'none', prog: 0.9, rpm: 800, sd: 0.5, sng: 0, depth: 2, fStep: 0}, 1.0);
  shop.update({station: 'welding', compareMode: false, defectId: 'none', prog: 0.6, rpm: 800, sd: 0.5, sng: 0, depth: 2, amp: 150, weldIdx: 1, fStep: 0}, 1.2);
  const wGrp = shop.root.children.find((g) => g.children.some((c) => c.userData.part === 'mo_han'));
  assert.ok(wGrp.children.some((c) => c.isMesh && c.material.emissiveIntensity > 1.0), 'Mối hàn phải giữ ánh lửa đỏ cam độc lập với Đúc');

  const holePositions = new Set();
  for (const p of [0.1, 0.35, 0.6, 0.85]) {
    shop.update({station: 'flange', compareMode: false, defectId: 'none', prog: p, rpm: 800, sd: 0.6, sng: 0, depth: 2, fStep: 8}, 1.0);
    holePositions.add(`${drillHead.position.x.toFixed(3)},${drillHead.position.z.toFixed(3)}`);
  }
  assert.equal(holePositions.size, 4, 'Bước 8 mũi khoan bậc phải chạy qua đủ 4 lỗ trên vòng Ø75');
}
