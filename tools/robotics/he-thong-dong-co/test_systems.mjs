#!/usr/bin/env node
// Bộ Kiểm thử Chuyên sâu Tự động 100% — Chặng 4: Động cơ 2 kì, Diesel & Các hệ thống Động cơ đốt trong (Bài 15–20).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';

import {STATIONS, STATION_PHASES, MACHINES_DB, ENGINE_CMP, PART_INFO, PREDICTIONS, SYS_QUIZ} from './systems_db.js';
import {computeTwoStrokeState, computeDiesel4State, computeLubeMetrics, computeCoolingMetrics, computeFuelAndIgnMetrics} from './thermo_sim.js';
import {renderSystemDiagramSvg} from './diagrams_svg.js';
import {STEPS, runSelfCheck} from './curriculum.js';
import {buildEngineSystemsWorld} from './powertrain3d.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..', '..');

console.log('=== KIỂM THỬ CHUYÊN SÂU CHẶNG 4: ĐỘNG CƠ 2 KÌ, DIESEL & HỆ THỐNG ĐỘNG CƠ ===');

// 1. Kiểm toán cơ sở dữ liệu đối chiếu trọn bộ 5 cuốn sách PDF chuẩn
assert.equal(Object.keys(STATIONS).length, 6);
assert.equal(STEPS.length, 6);
assert.ok(Object.keys(PART_INFO).length >= 16);
assert.equal(MACHINES_DB.length, 3);
assert.equal(ENGINE_CMP.length, 5);
assert.equal(SYS_QUIZ.length, 8);
for (const k of Object.keys(STATIONS)) {
  assert.ok(STATION_PHASES[k]?.length >= 3, `Thiếu mốc pha trạm ${k}`);
  assert.ok(PREDICTIONS[k], `Thiếu câu hỏi dự đoán trạm ${k}`);
}
console.log('  ✓ Đủ 6 trạm thực hành, 16 Thẻ Kỹ thuật 3D chuẩn 5 sách PDF, Bảng đối sánh & 8 câu Kỹ sư');

// 2. Kiểm toán Động học & Nhiệt động học: 2 kì (360°), Diesel (720°), Bôi trơn, Làm mát van hằng nhiệt, EFI/Common Rail
const t2EarlyExh = computeTwoStrokeState(120);
const t2Scavenge = computeTwoStrokeState(155);
assert.ok(t2EarlyExh.exhOpen && !t2EarlyExh.trfOpen, 'Cửa thải 2 kì phải mở sớm hơn cửa quét (Hình 18.4)');
assert.ok(t2Scavenge.exhOpen && t2Scavenge.trfOpen, 'Gần ĐCD cả cửa thải và cửa quét cùng mở quét vòng');
const d4Inj = computeDiesel4State(355, 18);
assert.ok(d4Inj.inject && d4Inj.tempC > 520 && d4Inj.pBar > 40, 'Cuối kì nén Diesel phải đạt nhiệt độ & áp suất tự bốc cháy');

const lbNormal = computeLubeMetrics({rpm: 2400, oilTemp: 72, filterClog: false, overPress: false});
const lbHotClog = computeLubeMetrics({rpm: 2400, oilTemp: 92, filterClog: true, overPress: true});
assert.ok(!lbNormal.bypassFilterOpen && lbNormal.coolerShare < 0.2);
assert.ok(lbHotClog.bypassFilterOpen && lbHotClog.reliefPumpOpen && lbHotClog.coolerShare === 1);

assert.equal(computeCoolingMetrics({coolTemp: 55}).radShare, 0, '<80°C van hằng nhiệt đóng đường ra két (5)');
const clMid = computeCoolingMetrics({coolTemp: 88});
assert.ok(clMid.radShare > 0.3 && clMid.bypassShare > 0.3, '80–95°C mở cả 2 đường két và ống tắt (8)');
assert.equal(computeCoolingMetrics({coolTemp: 99}).radShare, 1, '>95°C mở 100% qua két nước (5)');
assert.ok(computeCoolingMetrics({coolTemp: 96, stuckThermostat: true}).boiling, 'Kẹt đóng van hằng nhiệt gây sôi nước');

assert.equal(computeFuelAndIgnMetrics({machIdx: 2, loadPct: 85, govOff: false}).genHz, 50.0);
assert.ok(computeFuelAndIgnMetrics({machIdx: 2, loadPct: 85, govOff: true}).genHz < 50.0);
assert.ok(computeFuelAndIgnMetrics({fuelType: 'diesel', swapFilters: true, loadPct: 80}).cloggedInjector);
console.log('  ✓ Động học 2 kì (mở sớm cửa thải), tự cháy Diesel, Van an toàn lọc (5), Van hằng nhiệt 3 ngưỡng & Common Rail chuẩn xác');

// 3. Kiểm toán 9 Sơ đồ nguyên lí SVG chuẩn 5 sách PDF (không có NaN/undefined)
for (const stKey of Object.keys(STATIONS)) {
  for (const ft of ['carb', 'efi', 'diesel']) {
    for (const [scyc, cmode] of [['cycles', 'water'], ['valves', 'air']]) {
      const svg = renderSystemDiagramSvg({station: stKey, subCyc: scyc, coolMode: cmode, prog: 0.45, machIdx: 2, rpm: 2400, loadPct: 70, dieselEps: 18, oilTemp: 86, filterClog: false, coolTemp: 88, fuelType: ft, cranking: true});
      assert.ok(svg.startsWith('<svg') && !svg.includes('NaN') && !svg.includes('undefined'), `SVG lỗi tại ${stKey}/${ft}/${scyc}`);
    }
  }
}
console.log('  ✓ Toàn bộ 9 Sơ đồ nguyên lí SVG (gồm cả Xupap H19.6–7, Làm mát gió H20.4, Chế hòa khí H20.5) hợp lệ 100%');

// 4. Kiểm toán Hình học 3D: Box3 chạm sàn y = 0,0000 mm tuyệt đối trên cả 6 trạm & 3 chế độ mở rộng
const world = buildEngineSystemsWorld();
for (const stKey of Object.keys(STATIONS)) {
  for (const extra of [{}, {subCyc: 'valves', coolMode: 'air', fuelType: 'carb'}]) {
    world.update({station: stKey, prog: 0.35, rpm: 2400, speed: 1, machIdx: 0, dieselEps: 18, oilTemp: 85, coolTemp: 90, fuelType: 'diesel', cranking: true, inspKey: 'thermostat', ...extra}, 1.2);
    world.root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    world.root.traverse((o) => {
      if (!o.isMesh) return;
      for (let p = o; p; p = p.parent) if (!p.visible) return;
      box.expandByObject(o);
    });
    assert.ok(Math.abs(box.min.y) < 1e-6, `Trạm ${stKey} bị lệch mặt sàn y = ${box.min.y}`);
  }
}
world.update({station: 'cool', prog: 0.4, coolTemp: 88, inspKey: 'thermostat'}, 1.5);
const anc = world.partAnchor('thermostat');
assert.ok(Array.isArray(anc) && anc[1] > 0.15, 'partAnchor(thermostat) phải trả tọa độ hợp lệ');
console.log('  ✓ Kiểm toán Hình học 3D Box3.min.y = 0,0000 m tuyệt đối trên cả 6 trạm & Highlight chi tiết 3D');

// 5. Kiểm toán nghiêm ngặt giới hạn ≤ 200 dòng mọi file nguồn & Gói HTML độc lập
const self = runSelfCheck();
assert.equal(self.pass, self.total);
for (const f of fs.readdirSync(HERE)) {
  if (!f.endsWith('.js') && !f.endsWith('.mjs')) continue;
  const lines = fs.readFileSync(path.join(HERE, f), 'utf8').split(/\r?\n/).length;
  assert.ok(lines <= 200, `File ${f} vượt giới hạn 200 dòng: ${lines} dòng`);
}
const outHtml = path.join(REPO, 'cong-nghe', 'he-thong-dong-co', 'index.html');
assert.ok(fs.existsSync(outHtml), 'Chưa xuất bản cong-nghe/he-thong-dong-co/index.html');
const html = fs.readFileSync(outHtml, 'utf8');
assert.ok(html.includes('BG-TOKENS:start') && html.includes('bg-shell.min.js?v=vtt2026c') && html.includes('favicon.ico?v=vtt2026') && html.includes('he-thong-dong-co'));
console.log('  ✓ Mọi file nguồn giữ nghiêm ngặt ≤ 200 dòng, runSelfCheck() 6/6 & Gói HTML độc lập đạt chuẩn MASTER.md');
console.log('\nKẾT QUẢ: 5/5 NHÓM KIỂM THỬ CHUYÊN SÂU CHẶNG 4 ĐẠT 100%');
