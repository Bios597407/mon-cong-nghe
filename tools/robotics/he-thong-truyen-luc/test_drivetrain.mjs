#!/usr/bin/env node
// Bộ Kiểm thử Chuyên sâu Tự động 100% — Chặng 5 (Ô tô & Hệ thống Truyền lực · 5 SGK PDF · v2026-25).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';

import {STATIONS, STATION_PHASES, LAYOUT_MODES, GEAR_SPECS, PART_INFO, PREDICTIONS, DRV_QUIZ} from './drivetrain_db.js';
import {computeClutchState, computeGearboxState, computeCardanState, computeDiffState, computeVehicleMetrics} from './kinematics_sim.js';
import {renderDrivetrainSvg} from './diagrams_svg.js';
import {renderStationControlsHtml, renderStationSlidersHtml, renderDrvPanelHtml, renderGuideHtml} from './analysis_panel.js';
import {STEPS, runSelfCheck} from './curriculum.js';
import {buildDrivetrainWorld} from './drivetrain3d.js';
import {getStationCallouts} from './callouts3d.js';
import {STUDIO_CSS} from './studio_css.js';
import {runCh5Mechanical3DAudit} from './audit_mech_ch5.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..', '..');

console.log('=== KIỂM THỬ CHUYÊN SÂU CHẶNG 5 (HỆ THỐNG TRUYỀN LỰC Ô TÔ · v2026-25) ===');

// 1. Cơ sở dữ liệu 5 SGK PDF & Mặc định Tab Sơ đồ
assert.equal(Object.keys(STATIONS).length, 6);
assert.equal(STEPS.length, 6);
assert.ok(STEPS.every((s) => s.tab === 'diagram'), 'Mọi bước bài học phải mở tab Sơ đồ làm mặc định');
assert.equal(LAYOUT_MODES.length, 6);
assert.equal(Object.keys(GEAR_SPECS).length, 6);
assert.ok(Object.keys(PART_INFO).length >= 18);
assert.equal(DRV_QUIZ.length, 8);
for (const k of Object.keys(STATIONS)) {
  assert.ok(STATION_PHASES[k]?.length >= 3, `Thiếu mốc pha trạm ${k}`);
  assert.ok(PREDICTIONS[k]?.opts.length === 3, `Thiếu dự đoán trạm ${k}`);
}
console.log('  ✓ Đủ 6 trạm, 6 bố trí, 6 tay số đồng bộ tỉ số truyền, 18+ Thẻ Kỹ thuật & 8 câu Kỹ sư');

// 2. Động học Ly hợp, Hộp số 3 trục/2 trục/Tự động P-R-N-D, Các-đăng & Vi sai
assert.equal(computeClutchState({clutchPct: 0}).engageK, 1);
assert.equal(computeClutchState({clutchPct: 100}).engageK, 0);
const clWorn = computeClutchState({clutchPct: 0, wornDisc: true, loadPct: 80});
assert.ok(clWorn.engageK < 0.7 && clWorn.discTempC > 180);

const ratios = ['1', '2', '3', '4'].map((g) => computeGearboxState({gear: g, rpm: 2200}).ratio);
assert.deepEqual(ratios, [3.71, 2.36, 1.54, 1]);
assert.equal(computeGearboxState({gear: 'R', rpm: 2200}).ratio, -3.09);
assert.equal(computeGearboxState({gear: '2', gbMode: '2shaft', rpm: 2200}).ratio, 2);
assert.equal(computeGearboxState({opsMode: 'auto', atGear: 'P', rpm: 2200}).ratio, 0);
assert.equal(computeGearboxState({opsMode: 'auto', atGear: 'D', gradePct: 20, rpm: 2200}).gear, '1');

const cdOk = computeCardanState({cardanDeg: 25, badPhase: false, bumpOn: true, prog: 0.25});
const cdBad = computeCardanState({cardanDeg: 25, badPhase: true});
assert.ok(cdOk.fluctPct === 0 && cdBad.fluctPct > 15 && cdOk.splineSlideMm > 0);

for (const dm of ['straight', 'left', 'right', 'slip']) {
  for (const lock of [false, true]) {
    const df = computeDiffState({rpm: 2400, gear: '2', diffMode: dm, diffLock: lock});
    assert.ok(Math.abs((df.leftRpm + df.rightRpm) - 2 * df.caseRpm) < 1e-4);
    if (lock) assert.ok(df.leftRpm === df.caseRpm && df.rightRpm === df.caseRpm && df.planetSpinRpm === 0);
    if (dm === 'slip' && !lock) assert.ok(df.leftRpm === 0 && df.rightRpm > df.caseRpm * 1.9);
  }
}
const vm1 = computeVehicleMetrics({gear: '1', rpm: 2400, gradePct: 20});
const vm4 = computeVehicleMetrics({gear: '4', rpm: 2400, gradePct: 20});
assert.ok(vm1.tractiveN > vm4.tractiveN * 3.5 && vm4.stalled && !vm1.stalled);
console.log('  ✓ Động học Ly hợp, Hộp số 3A/3B + Tự động P-R-N-D, Các-đăng & Đẳng thức Vi sai đạt 100%');

// 3. Toàn bộ Sơ đồ SVG (>= 11.5px) + Thanh trượt ngữ cảnh 6 trạm & #svgSlot
const svgStates = [
  ...LAYOUT_MODES.map((m) => ({station: 'overview', layoutMode: m.id})),
  {station: 'clutch', clutchPct: 48, wornDisc: true},
  ...Object.keys(GEAR_SPECS).map((k) => ({station: 'gearbox', gear: k, gbMode: '3shaft'})),
  ...['1', '2', '3', '4', 'R'].map((k) => ({station: 'gearbox', gear: k, gbMode: '2shaft'})),
  {station: 'cardan', cardanDeg: 24, badPhase: true, bumpOn: true},
  ...['straight', 'left', 'right', 'slip'].map((d) => ({station: 'differential', diffMode: d, diffLock: d === 'slip'})),
  {station: 'dyno_ops', opsMode: 'manual', gear: '4', gradePct: 18},
  {station: 'dyno_ops', opsMode: 'auto', atGear: 'D', brakeHold: true, gradePct: 18},
];
for (const s of svgStates) {
  const full = {step: 0, tab: 'diagram', layout: 'both', rpm: 2200, loadPct: 60, clutchPct: 0, cardanDeg: 14, gradePct: 12, prog: 0.35, gear: '2', diagPick: {}, hist: [], ...s};
  const svg = renderDrivetrainSvg(full);
  assert.ok(svg.startsWith('<svg') && !svg.includes('NaN') && !svg.includes('undefined'), `SVG lỗi tại ${JSON.stringify(s)}`);
  const smallF = [...svg.matchAll(/font-size="([\d.]+)"/g)].filter((m) => parseFloat(m[1]) < 11.5);
  assert.equal(smallF.length, 0, `SVG có chữ < 11.5px: ${smallF.map((x) => x[0])}`);
  const pnl = renderDrvPanelHtml(full), gd = renderGuideHtml({...full, layout: '3d'}, STEPS);
  assert.ok(pnl.includes('id="svgSlot"') && renderStationControlsHtml(full).length > 40 && renderStationSlidersHtml(full).includes('vl-slrow') && gd.length > 80);
}
console.log('  ✓ Toàn bộ 24 trạng thái Sơ đồ SVG (H22.4, H22.5, H22.7a/b) & Thanh trượt ngữ cảnh đạt 100%');

// 4. Kiểm toán Hình học CAD 3D (Box3.min.y === 0.0000, >= 22 Mesh, 0 lỗi Euler) + Kiểm toán Cơ học Toán học
const MODES = [
  ...LAYOUT_MODES.map((m) => ({station: 'overview', layoutMode: m.id, lowRange: m.id === 'awd'})),
  {station: 'clutch', clutchPct: 0}, {station: 'clutch', clutchPct: 100, wornDisc: true},
  {station: 'gearbox', gear: '1', gbMode: '3shaft'}, {station: 'gearbox', gear: '4', gbMode: '3shaft'},
  {station: 'gearbox', gear: 'R', gbMode: '3shaft'}, {station: 'gearbox', gear: '2', gbMode: '2shaft'},
  {station: 'cardan', cardanDeg: 0, bumpOn: false}, {station: 'cardan', cardanDeg: 30, bumpOn: true, badPhase: true},
  {station: 'differential', diffMode: 'straight'}, {station: 'differential', diffMode: 'slip', diffLock: true},
  {station: 'dyno_ops', opsMode: 'manual', gear: '4', gradePct: 22},
  {station: 'dyno_ops', opsMode: 'auto', atGear: 'D', gradePct: 22},
];
const world = buildDrivetrainWorld();
runCh5Mechanical3DAudit(world);
for (const m of MODES) {
  for (const prog of [0, 0.25, 0.5, 0.75]) {
    const st = {prog, auto: true, rpm: 2200, speed: 0.5, loadPct: 60, clutchPct: 0, gear: '2', cardanDeg: 14, gradePct: 12, ...m};
    world.update(st, 1.2 + prog, 0.12);
    world.root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    let visCount = 0;
    world.root.traverse((o) => {
      if (!o.isMesh) return;
      for (let p = o; p; p = p.parent) if (!p.visible) return;
      const rx = Math.abs(o.rotation.x), rz = Math.abs(o.rotation.z);
      assert.ok(!(Math.abs(rx - Math.PI / 2) < 0.02 && rz > 0.02), `Lỗi xoay Euler X+Z trên mesh ${o.userData.part}`);
      assert.ok(!(Math.abs(rz - Math.PI / 2) < 0.02 && rx > 0.02), `Lỗi xoay Euler Z+X trên mesh ${o.userData.part}`);
      visCount++; box.expandByObject(o);
    });
    assert.ok(visCount >= 22, `Cảnh 3D ${JSON.stringify(m)} ít chi tiết (${visCount} mesh)`);
    assert.ok(Math.abs(box.min.y) < 1e-6, `Cảnh ${JSON.stringify(m)} @${prog} lệch sàn y=${box.min.y}`);
  }
  const co = getStationCallouts({prog: 0.35, rpm: 2200, loadPct: 60, clutchPct: 0, gear: '2', cardanDeg: 14, gradePct: 12, ...m});
  assert.ok(co.bannerTitle && co.bannerDetail && co.extraChips?.includes('data-op="spd"') && co.items.length >= 3);
  for (const it of co.items) {
    assert.ok(Array.isArray(it.pos) && it.pos.length === 3 && it.pos.every(Number.isFinite));
    assert.ok(!String(it.title).includes('undefined') && !String(it.sub).includes('NaN'));
  }
}
world.update({station: 'differential', diffMode: 'left', gear: '2', rpm: 2200}, 1.5);
const anc = world.partAnchor('crown_wheel_2');
assert.ok(Array.isArray(anc) && anc[1] > 0.10);
console.log('  ✓ Kiểm toán Cơ học 3D + 20 tổ hợp cảnh 3D đạt ≥22 Mesh, Box3.min.y = 0,0000 m & Nhãn gióng hợp lệ');

// 5. Font CSS >= 11.5px, <= 200 dòng mọi file, runSelfCheck() 6/6 & Gói HTML
const badFonts = [...STUDIO_CSS.matchAll(/font-size:\s*([\d.]+)px/g)].filter((m) => parseFloat(m[1]) < 11.5);
assert.equal(badFonts.length, 0, `Có CSS nhỏ hơn 11.5px: ${badFonts.map((x) => x[0])}`);
const self = runSelfCheck();
assert.equal(self.pass, self.total);
for (const f of fs.readdirSync(HERE)) {
  if (!f.endsWith('.js') && !f.endsWith('.mjs')) continue;
  const lines = fs.readFileSync(path.join(HERE, f), 'utf8').split(/\r?\n/).length;
  assert.ok(lines <= 200, `File ${f} vượt giới hạn 200 dòng: ${lines} dòng`);
}
const gifOut = path.join(REPO, 'cong-nghe', 'he-thong-truyen-luc', 'bo-vi-sai-3d-10s.gif');
const mp4Out = path.join(REPO, 'cong-nghe', 'he-thong-truyen-luc', 'bo-vi-sai-3d-12s.mp4');
assert.ok(fs.existsSync(gifOut) && fs.statSync(gifOut).size > 5_000_000, 'Thiếu bo-vi-sai-3d-10s.gif');
assert.ok(fs.existsSync(mp4Out) && fs.statSync(mp4Out).size > 2_000_000, 'Thiếu bo-vi-sai-3d-12s.mp4');
const diffGifHtml = renderDrvPanelHtml({step: 4, station: 'differential', tab: 'diagram', diffMode: 'left', diffMedia: 'gif', rpm: 2200, loadPct: 60, clutchPct: 0, cardanDeg: 14, gradePct: 12, prog: 0.35, gear: '2', diagPick: {}, hist: []});
const diffMp4Html = renderDrvPanelHtml({step: 4, station: 'differential', tab: 'diagram', diffMode: 'left', diffMedia: 'mp4', rpm: 2200, loadPct: 60, clutchPct: 0, cardanDeg: 14, gradePct: 12, prog: 0.35, gear: '2', diagPick: {}, hist: []});
assert.ok(diffGifHtml.includes('bo-vi-sai-3d-10s.gif') && diffMp4Html.includes('bo-vi-sai-3d-12s.mp4'));
const outHtml = path.join(REPO, 'cong-nghe', 'he-thong-truyen-luc', 'index.html');
assert.ok(fs.existsSync(outHtml), 'Chưa xuất bản cong-nghe/he-thong-truyen-luc/index.html');
const html = fs.readFileSync(outHtml, 'utf8');
assert.ok(html.includes('BG-TOKENS:start') && html.includes('bg-shell.min.js?v=vtt2026d') && html.includes('favicon.ico?v=vtt2026') && html.includes('https://bios597407.github.io/mon-cong-nghe/cong-nghe/he-thong-truyen-luc/'));
console.log('  ✓ Cỡ chữ ≥ 11.5px, mọi file ≤ 200 dòng, runSelfCheck() 6/6 & Gói HTML đạt chuẩn MASTER.md');
console.log('\nKẾT QUẢ: 5/5 NHÓM KIỂM THỬ CHUYÊN SÂU CHẶNG 5 (v2026-25) ĐẠT 100%');
