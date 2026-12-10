// Kiểm toán Cơ học & Hình học 3D cho Lab 2 (Vật liệu cơ khí): 5 trạm, Đấu đôi, Box3 chạm sàn 0,0000 m & bàn 0,0280 m, 0 xung đột Euler.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildLab} from './lab3d.js';

const MAT_SAMPLES = ['gang_xam', 'thep_c45', 'cao_su', 'nhua_nhiet_deo', 'nhua_nhiet_ran', 'nitinol', 'fgm'];

export function runMaterialMechanical3DAudit(lab = buildLab()) {
  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };

  // 1. Quét toàn bộ 5 trạm × Đấu đôi A/B × 4 tiến độ × vật liệu đại diện
  for (const st of ['tensile', 'forge', 'cast', 'corrode', 'smart']) {
    for (const twin of [false, true]) {
      for (const prog of [0, 0.35, 0.72, 0.95]) {
        const matId = MAT_SAMPLES[(prog * 10 + (twin ? 1 : 0)) % MAT_SAMPLES.length | 0];
        lab.update({matId, compareId: 'thep_c45', twin, mystery: false, station: st, prog, tempC: st === 'smart' || st === 'cast' ? 85 : 25}, 1.2 + prog);
        lab.root.updateMatrixWorld(true);
        const rootBox = new THREE.Box3();
        let visCnt = 0;
        lab.root.traverse((o) => {
          if (!o.isMesh || !shown(o)) return;
          const rx = Math.abs(o.rotation.x), rz = Math.abs(o.rotation.z);
          assert.ok(!(Math.abs(rx - Math.PI / 2) < 0.02 && rz > 0.02), `Lỗi Euler X+Z trên ${o.userData.part} @${st}`);
          assert.ok(!(Math.abs(rz - Math.PI / 2) < 0.02 && rx > 0.02), `Lỗi Euler Z+X trên ${o.userData.part} @${st}`);
          visCnt++;
          rootBox.expandByObject(o);
        });
        assert.ok(visCnt >= 14, `Trạm ${st} ít chi tiết (${visCnt} mesh)`);
        assert.ok(Math.abs(rootBox.min.y) < 1e-5, `Bàn máy ${st} lệch sàn 0.0000 m: min.y=${rootBox.min.y}`);
        const sz = rootBox.getSize(new THREE.Vector3());
        assert.ok(sz.x <= 0.90 && sz.y <= 0.52 && sz.z <= 0.56, `Khung bao ${st} vượt bàn studio: ${sz.toArray()}`);
      }
    }
  }

  // 2. Mọi trạm và kệ 12 mẫu đều tựa khít mặt bàn y = 0.0280 m
  const bTray = new THREE.Box3().setFromObject(lab.root.children[1]);
  assert.ok(Math.abs(bTray.min.y - 0.028) < 0.001, `Kệ 12 mẫu lệch mặt bàn: ${bTray.min.y}`);
  for (const [idx, st] of ['tensile', 'forge', 'cast', 'corrode', 'smart'].entries()) {
    lab.update({matId: 'thep_c45', compareId: 'hop_kim_dong', twin: true, mystery: false, station: st, prog: 0.5, tempC: 65}, 1.0);
    lab.root.updateMatrixWorld(true);
    const bSt = new THREE.Box3().setFromObject(lab.root.children[2].children[idx]);
    assert.ok(Math.abs(bSt.min.y - 0.028) < 0.0015, `Trạm ${st} lệch mặt bàn 0.0280 m: min.y=${bSt.min.y}`);
  }

  // 3. Mẫu kéo 0 khe hở trước đứt, đóng băng sau đứt & không nhiễm đen ngọn lửa
  const stT = lab.root.children[2].children[0];
  lab.update({matId: 'cao_su', twin: false, station: 'tensile', prog: 0.9, tempC: 25}, 1.0);
  lab.root.updateMatrixWorld(true);
  const bNB = new THREE.Box3().setFromObject(stT.children[6]), bNT = new THREE.Box3().setFromObject(stT.children[7]);
  assert.ok(Math.abs(bNB.max.y - bNT.min.y) < 1e-5, `Mẫu kéo chưa đứt bị hở khe: ${Math.abs(bNB.max.y - bNT.min.y)}`);

  lab.update({matId: 'gang_xam', twin: false, station: 'tensile', prog: 0.4, tempC: 25}, 1.0);
  const h1 = new THREE.Box3().setFromObject(stT.children[6]).getSize(new THREE.Vector3()).y;
  lab.update({matId: 'gang_xam', twin: false, station: 'tensile', prog: 0.9, tempC: 25}, 1.0);
  const h2 = new THREE.Box3().setFromObject(stT.children[6]).getSize(new THREE.Vector3()).y;
  assert.ok(Math.abs(h1 - h2) < 1e-6, 'Nửa mẫu đã đứt không được tự dãn dài thêm');

  lab.update({matId: 'nhua_nhiet_ran', twin: false, station: 'cast', prog: 0.85, tempC: 260}, 1.0);
  lab.update({matId: 'nitinol', twin: false, station: 'smart', prog: 0.6, tempC: 72}, 1.0);
  const flameMesh = lab.root.children[2].children[4].children[7];
  assert.equal(flameMesh.material.color.getHexString(), 'ff6a1a', 'Ngọn lửa đèn khò phải luôn cam đỏ #ff6a1a');
}
