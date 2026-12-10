#!/usr/bin/env node
// Bộ Kiểm thử Chuyên sâu Tự động 100% — Chặng 4 (Phiên bản Đại tu CAD Cắt dọc & Nhãn gióng 3D).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';

import {STATIONS, STATION_PHASES, MACHINES_DB, ENGINE_CMP, PART_INFO, PREDICTIONS, SYS_QUIZ} from './systems_db.js';
import {computeTwoStrokeState, computeDiesel4State, computeLubeMetrics, computeCoolingMetrics, computeFuelAndIgnMetrics, computeStartIgnExhState} from './thermo_sim.js';
import {renderSystemDiagramSvg} from './diagrams_svg.js';
import {renderStationControlsHtml, renderStationSlidersHtml} from './analysis_panel.js';
import {STEPS, runSelfCheck} from './curriculum.js';
import {buildEngineSystemsWorld} from './powertrain3d.js';
import {getStationCallouts} from './callouts3d.js';
import {STUDIO_CSS} from './studio_css.js';
import {runCh4Mechanical3DAudit} from './audit_mech_ch4.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..', '..');

console.log('=== KIỂM THỬ CHUYÊN SÂU CHẶNG 4 (CAD CẮT DỌC & NHÃN GIÓNG 3D) ===');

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
console.log('  ✓ Đủ 6 trạm, 16+ Thẻ Kỹ thuật 3D chuẩn 5 sách PDF, Bảng đối sánh & 8 câu Kỹ sư');

// 2. Kiểm toán Động học & Nhiệt động học
const t2EarlyExh = computeTwoStrokeState(120), t2Scavenge = computeTwoStrokeState(155);
assert.ok(t2EarlyExh.exhOpen && !t2EarlyExh.trfOpen, 'Cửa thải 2 kì phải mở sớm hơn cửa quét');
assert.ok(t2Scavenge.exhOpen && t2Scavenge.trfOpen, 'Gần ĐCD cả cửa thải và cửa quét cùng mở');
const d4Inj = computeDiesel4State(355, 18);
assert.ok(d4Inj.inject && d4Inj.tempC > 520 && d4Inj.pBar > 40, 'Cuối kì nén Diesel tự bốc cháy');
const lbNormal = computeLubeMetrics({rpm: 2400, oilTemp: 72, filterClog: false, overPress: false});
const lbHotClog = computeLubeMetrics({rpm: 2400, oilTemp: 92, filterClog: true, overPress: true});
assert.ok(!lbNormal.bypassFilterOpen && lbHotClog.bypassFilterOpen && lbHotClog.reliefPumpOpen && lbHotClog.coolerShare === 1);
assert.equal(computeCoolingMetrics({coolTemp: 55}).radShare, 0);
assert.ok(computeCoolingMetrics({coolTemp: 88}).radShare > 0.3);
assert.equal(computeCoolingMetrics({coolTemp: 99}).radShare, 1);
assert.ok(computeCoolingMetrics({coolTemp: 96, stuckThermostat: true}).boiling);
assert.equal(computeFuelAndIgnMetrics({machIdx: 2, loadPct: 85, govOff: false}).genHz, 50.0);
assert.ok(computeFuelAndIgnMetrics({machIdx: 2, loadPct: 85, govOff: true}).genHz < 50.0);
assert.ok(computeFuelAndIgnMetrics({fuelType: 'diesel', swapFilters: true, loadPct: 80}).cloggedInjector);
console.log('  ✓ Động học 2 kì, Diesel, Van an toàn (4–5), Van hằng nhiệt 3 ngưỡng & Common Rail chuẩn xác');

// 3. Kiểm toán toàn bộ Sơ đồ nguyên lí SVG & Thanh trượt ngữ cảnh 6 Trạm + 6A/6B/6C
const SVG_CASES = [
  {station: 'power_sys', machIdx: 0}, {station: 'power_sys', machIdx: 2, govOff: true},
  {station: 'two_diesel', subCyc: 'cycles'}, {station: 'two_diesel', subCyc: 'valves'},
  {station: 'lube', filterClog: true, oilTemp: 92},
  {station: 'cool', coolMode: 'water', coolTemp: 96, stuckThermostat: true}, {station: 'cool', coolMode: 'air'},
  {station: 'fuel', fuelType: 'carb'}, {station: 'fuel', fuelType: 'efi'}, {station: 'fuel', fuelType: 'diesel', swapFilters: true},
  {station: 'ign_start', st6Mode: 'starter', startSeq: 'auto', prog: 0.35},
  {station: 'ign_start', st6Mode: 'ignition', ignType: 'cdi', killSwitch: false},
  {station: 'ign_start', st6Mode: 'ignition', ignType: 'dist_4', prog: 0.43, startBoost: true},
  {station: 'ign_start', st6Mode: 'exhaust_egr', egrPct: 28, sootPct: 86},
];
for (const c of SVG_CASES) {
  const st = {prog: 0.45, machIdx: 0, rpm: 2400, loadPct: 70, dieselEps: 18, oilTemp: 86, coolTemp: 88, fuelType: 'diesel', ...c};
  const svg = renderSystemDiagramSvg(st);
  assert.ok(svg.startsWith('<svg') && !svg.includes('NaN') && !svg.includes('undefined'), `SVG lỗi tại ${JSON.stringify(c)}`);
  const smallSvgFont = [...svg.matchAll(/font-size="([\d.]+)"/g)].filter((m) => parseFloat(m[1]) < 11.5);
  assert.equal(smallSvgFont.length, 0, `SVG ${JSON.stringify(c)} có chữ < 11.5px`);
  const sld = renderStationSlidersHtml(st), ctl = renderStationControlsHtml(st, true);
  assert.ok(sld.includes('vl-slrow') && !sld.includes('undefined') && ctl.length > 20, `Controls/Sliders lỗi tại ${JSON.stringify(c)}`);
}
assert.ok(renderStationSlidersHtml({station: 'power_sys', loadPct: 70, rpm: 2400}).includes('slLoad'));
assert.ok(renderStationSlidersHtml({station: 'ign_start', st6Mode: 'starter', prog: 0.2}).includes('slBattV'));
assert.ok(renderStationSlidersHtml({station: 'ign_start', st6Mode: 'exhaust_egr'}).includes('slEgr'));
assert.ok(STEPS.every((s) => s.tab === 'diagram'), 'Mọi trạm phải mở mặc định ở tab Sơ đồ để không ẩn bảng điều khiển');
const st6Chk = computeStartIgnExhState({st6Mode: 'exhaust_egr', egrPct: 30, sootPct: 88});
assert.ok(st6Chk.dpfClogged && st6Chk.noxCutPct > 35 && st6Chk.backPressKpa > 35);
console.log('  ✓ Toàn bộ 14 Sơ đồ nguyên lí SVG (>=11.5px) & Thanh trượt ngữ cảnh 6 Trạm + 6A/6B/6C chuẩn xác');

// 4. Kiểm toán Hình học CAD 3D (Box3.min.y === 0.0000 & >= 22 Mesh/chế độ) + Kiểm toán Cơ học 3D + Nhãn gióng 3D
const MODES = [
  {station: 'power_sys', machIdx: 0},
  {station: 'power_sys', machIdx: 1},
  {station: 'power_sys', machIdx: 2, govOff: true},
  {station: 'two_diesel', subCyc: 'cycles'},
  {station: 'two_diesel', subCyc: 'valves'},
  {station: 'lube', filterClog: true, overPress: true, oilTemp: 92},
  {station: 'cool', coolMode: 'water', coolTemp: 99},
  {station: 'cool', coolMode: 'air'},
  {station: 'fuel', fuelType: 'carb'},
  {station: 'fuel', fuelType: 'efi'},
  {station: 'fuel', fuelType: 'diesel', swapFilters: true},
  {station: 'ign_start', st6Mode: 'starter', startSeq: 'manual', cranking: false},
  {station: 'ign_start', st6Mode: 'starter', startSeq: 'manual', cranking: true},
  {station: 'ign_start', st6Mode: 'ignition', ignType: 'cdi'},
  {station: 'ign_start', st6Mode: 'ignition', ignType: 'dist_4'},
  {station: 'ign_start', st6Mode: 'exhaust_egr', egrPct: 26, sootPct: 30},
  {station: 'ign_start', st6Mode: 'exhaust_egr', egrPct: 36, sootPct: 88, regenOn: true},
];
const world = buildEngineSystemsWorld();
runCh4Mechanical3DAudit(world);
console.log('  ✓ Kiểm toán Cơ học 3D Trạm 3 (Lõi giấy xếp nếp & Pít-tông) + Trạm 6A/6B/6C (Ăn khớp vành 82 mm, K–K, 1-3-4-2, EGR/DPF) ĐẠT 100%');
for (const m of MODES) {
  for (const prog of [0, 0.25, 0.5, 0.75]) {
    const st = {prog, rpm: 2400, speed: 0.5, loadPct: 70, machIdx: 0, dieselEps: 18, oilTemp: 76, coolTemp: 86, fuelType: 'diesel', ...m};
    world.update(st, 1.2 + prog);
    world.root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    let visCount = 0;
    world.root.traverse((o) => {
      if (!o.isMesh) return;
      for (let p = o; p; p = p.parent) if (!p.visible) return;
      visCount++;
      box.expandByObject(o);
    });
    assert.ok(visCount >= 22, `Cảnh 3D ${JSON.stringify(m)} quá ít chi tiết (${visCount} mesh)`);
    assert.ok(Math.abs(box.min.y) < 1e-6, `Cảnh ${JSON.stringify(m)} @${prog} lệch sàn y=${box.min.y}`);
  }
  const co = getStationCallouts({prog: 0.35, rpm: 2400, loadPct: 70, dieselEps: 18, oilTemp: 76, coolTemp: 86, ...m});
  assert.ok(co.bannerTitle && co.bannerDetail && !co.bannerDetail.includes('undefined'), `Banner lỗi tại ${m.station}`);
  assert.ok(co.items.length >= 4, `Quá ít nhãn 3D tại ${JSON.stringify(m)}`);
  for (const it of co.items) {
    assert.ok(Array.isArray(it.pos) && it.pos.length === 3 && it.pos.every(Number.isFinite), `Tọa độ nhãn lỗi: ${it.title}`);
    assert.ok(!it.title.includes('undefined') && !String(it.sub).includes('NaN'), `Chữ nhãn lỗi: ${it.title}`);
  }
}
world.update({station: 'cool', coolMode: 'water', prog: 0.4, coolTemp: 88, inspKey: 'thermostat'}, 1.5);
const anc = world.partAnchor('thermostat');
assert.ok(Array.isArray(anc) && anc[1] > 0.15, 'partAnchor(thermostat) phải trả tọa độ hợp lệ');
console.log('  ✓ Cả 17 tổ hợp cảnh 3D (68 trạng thái) đạt ≥22 Mesh/cảnh, Box3.min.y = 0,0000 m tuyệt đối & Nhãn gióng 3D hợp lệ');

// 5. Kiểm toán nghiêm ngặt font-size >= 11.5px, <= 200 dòng mọi file & Gói HTML độc lập
const badFonts = [...STUDIO_CSS.matchAll(/font-size:\s*([\d.]+)px/g)].filter((m) => parseFloat(m[1]) < 11.5);
assert.equal(badFonts.length, 0, `Có cỡ chữ nhỏ hơn 11.5px: ${badFonts.map((x) => x[0])}`);
const self = runSelfCheck();
assert.equal(self.pass, self.total);
for (const f of fs.readdirSync(HERE)) {
  if (!f.endsWith('.js') && !f.endsWith('.mjs')) continue;
  const lines = fs.readFileSync(path.join(HERE, f), 'utf8').split(/\r?\n/).length;
  assert.ok(lines <= 200, `File ${f} vượt giới hạn 200 dòng: ${lines} dòng`);
}
const outHtml = path.join(REPO, 'cong-nghe', 'he-thong-dong-co', 'index.html');
assert.ok(fs.existsSync(outHtml), 'Chưa xuất bản cong-nghe/he-thong-dong-co/index.html');
const coUi = fs.readFileSync(path.join(HERE, 'callouts_ui.js'), 'utf8');
assert.ok(coUi.includes('compact-call') && !coUi.includes('rect.width >= 580'), 'Nhãn gióng 3D phải thích nghi màn hẹp (< 580 px) thay vì ẩn mất');
const html = fs.readFileSync(outHtml, 'utf8');
assert.ok(html.includes('BG-TOKENS:start') && html.includes('bg-shell.min.js?v=vtt2026d') && html.includes('favicon.ico?v=vtt2026') && html.includes('https://bios597407.github.io/mon-cong-nghe/cong-nghe/he-thong-dong-co/'));
console.log('  ✓ Cỡ chữ ≥ 11.5px, mọi file ≤ 200 dòng, runSelfCheck() 6/6 & Gói HTML đạt chuẩn MASTER.md');
console.log('\nKẾT QUẢ: 5/5 NHÓM KIỂM THỬ CHUYÊN SÂU CHẶNG 4 ĐẠT 100%');
