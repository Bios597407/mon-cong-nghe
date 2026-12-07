#!/usr/bin/env node
// Bộ Kiểm thử Chuyên sâu Tự động 100% — Chặng 6 (Khung gầm, Trang bị điện & An toàn Ô tô · 5 PDF SGK).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';

import {STATIONS, STATION_PHASES, PART_INFO, PREDICTIONS, CHS_QUIZ} from './chassis_db.js';
import {computeTireState, computeSuspState, computeSteerState, computeHydBrakeState, computeAirAbsState, computeElecSafetyState} from './kinematics_sim.js';
import {renderChassisSvg} from './diagrams_svg_b.js';
import {STEPS, runSelfCheck} from './curriculum.js';
import {buildChassisWorld} from './chassis3d.js';
import {getStationCallouts} from './callouts3d.js';
import {STUDIO_CSS} from './studio_css.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..', '..');

console.log('=== KIỂM THỬ CHUYÊN SÂU CHẶNG 6 (KHUNG GẦM, ĐIỆN & AN TOÀN Ô TÔ) ===');

// 1. Cơ sở dữ liệu 5 PDF SGK
assert.equal(Object.keys(STATIONS).length, 6);
assert.equal(STEPS.length, 6);
assert.ok(Object.keys(PART_INFO).length >= 22);
assert.equal(CHS_QUIZ.length, 8);
for (const k of Object.keys(STATIONS)) {
  assert.ok(STATION_PHASES[k]?.length >= 3, `Thiếu mốc pha trạm ${k}`);
  assert.ok(PREDICTIONS[k]?.opts.length === 3, `Thiếu dự đoán trạm ${k}`);
}
console.log('  ✓ Đủ 6 trạm, 22+ Thẻ Kỹ thuật, 6 Dự đoán & 8 câu Kỹ sư');

// 2. Vật lý & Động học (Lốp 7 lớp, Treo Độc lập/Phụ thuộc, Ackermann, Xi lanh kép, ABS, Bendix & 50 m)
const tsLow = computeTireState({tireBar: 1.725});
assert.ok(Math.abs(tsLow.fuelExtraPct - 5.0) < 0.2 && tsLow.lifeLossPct === 25, 'Lốp non 25% phải tăng ~5% xăng & giảm 25% tuổi thọ');

const spInd = computeSuspState({suspMode: 'indep', bumpMm: 40, prog: 0.25});
const spDep = computeSuspState({suspMode: 'dep_leaf', bumpMm: 40, prog: 0.25});
assert.ok(spInd.bodyRollDeg < 1.0 && spDep.axleTiltDeg > 4.0, 'Treo độc lập giữ cân bằng, phụ thuộc nghiêng cầu');

for (const deg of [-32, -18, 18, 32]) {
  const st = computeSteerState({steerDeg: deg});
  const cotDiff = Math.abs((1 / Math.tan(st.degOut * Math.PI / 180)) - (1 / Math.tan(st.degIn * Math.PI / 180)) - st.kBL);
  assert.ok(st.degIn > st.degOut && cotDiff < 1e-3, `Sai đẳng thức Ackermann tại ${deg}°: diff=${cotDiff}`);
}

const hbOk = computeHydBrakeState({brakePct: 90, leakCircuitA: false});
const hbLeak = computeHydBrakeState({brakePct: 90, leakCircuitA: true});
assert.ok(hbOk.pABar > 80 && hbLeak.pABar === 0 && hbLeak.pBBar >= 65, 'Rò khoang A nhưng Khoang B vẫn phanh an toàn');

const ab = computeAirAbsState({brakePct: 92, wetRoad: true, absOn: true});
assert.ok(ab.stopDistAbs < ab.stopDistLock * 0.72 && ab.sCamDeg > 25, 'ABS rút ngắn quãng dừng rõ rệt');

const esStart = computeElecSafetyState({ignState: 'START'}), esOn = computeElecSafetyState({ignState: 'ON'});
const esDry = computeElecSafetyState({speedKmh: 55, wetRoad: false}), esWet = computeElecSafetyState({speedKmh: 90, wetRoad: true});
assert.ok(esStart.bendixEngaged && !esOn.bendixEngaged && esDry.safe50m && !esWet.safe50m);
console.log('  ✓ Vật lý Lốp, Treo, Hình thang lái Ackermann, Xi lanh kép, ABS & Bendix/50m đạt 100%');

// 3. Toàn bộ Sơ đồ SVG 14 chế độ con (>= 11.5px, 0 NaN/undefined)
const MODES = [
  {station: 'wheel_tire', wheelMode: 'cutaway_7', rimType: 'car_alloy', tireBar: 2.3},
  {station: 'wheel_tire', wheelMode: 'cutaway_7', rimType: 'truck_steel', tireBar: 1.72},
  {station: 'wheel_tire', wheelMode: 'x_rotate'},
  {station: 'suspension', suspMode: 'indep', bumpMm: 38},
  {station: 'suspension', suspMode: 'dep_leaf', bumpMm: 40},
  {station: 'suspension', suspMode: 'dep_air', bumpMm: 35},
  {station: 'suspension', suspMode: 'damper_cut', bumpMm: 42, wornDamper: false},
  {station: 'suspension', suspMode: 'damper_cut', bumpMm: 45, wornDamper: true},
  {station: 'steering', steerMode: 'rack_hps', steerDeg: -26, hpsOff: false},
  {station: 'steering', steerMode: 'pitman_11', steerDeg: 28, hpsOff: true},
  {station: 'hyd_brake', hydMode: 'disc_cut', brakePct: 90, leakCircuitA: true},
  {station: 'hyd_brake', hydMode: 'drum_park', brakePct: 75, parkOn: true},
  {station: 'air_abs', airMode: 'pneumatic_12', brakePct: 85},
  {station: 'air_abs', airMode: 'abs_wet', absOn: true, wetRoad: true, brakePct: 92},
  {station: 'elec_safety', elecMode: 'starter_light', ignState: 'START', lightsOn: true, hazardOn: true},
  {station: 'elec_safety', elecMode: 'tablo_50m', speedKmh: 85, wetRoad: true, seatbeltOn: false, crashTest: true},
];

for (const m of MODES) {
  const svg = renderChassisSvg({prog: 0.35, tireBar: 2.3, bumpMm: 38, steerDeg: -24, brakePct: 75, speedKmh: 60, ignState: 'START', ...m});
  assert.ok(svg.startsWith('<svg') && !svg.includes('NaN') && !svg.includes('undefined'), `SVG lỗi tại ${JSON.stringify(m)}`);
  const smallF = [...svg.matchAll(/font-size="([\d.]+)"/g)].filter((x) => parseFloat(x[1]) < 11.5);
  assert.equal(smallF.length, 0, `SVG có chữ < 11.5px: ${smallF.map((x) => x[0])}`);
}
console.log('  ✓ Toàn bộ 16 trạng thái SVG hợp lệ 100% (chữ ≥ 11.5px)');

// 4. Kiểm toán Hình học CAD 3D (Box3.min.y === 0.0000, >= 22 Mesh, 0 lỗi Euler) + Nhãn gióng 3D
const world = buildChassisWorld();
for (const m of MODES) {
  for (const prog of [0, 0.25, 0.5, 0.75]) {
    const st = {prog, auto: true, tireBar: 2.3, bumpMm: 38, steerDeg: -24, brakePct: 65, speedKmh: 60, ignState: 'START', lightsOn: true, hazardOn: true, seatbeltOn: true, absOn: true, wetRoad: true, ...m};
    world.update(st, 1.2 + prog);
    world.root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    let visCount = 0;
    world.root.traverse((o) => {
      if (!o.isMesh) return;
      for (let p = o; p; p = p.parent) if (!p.visible) return;
      const rx = Math.abs(o.rotation.x), rz = Math.abs(o.rotation.z);
      if (!o.userData.isLink) {
        assert.ok(!(Math.abs(rx - Math.PI / 2) < 0.02 && rz > 0.02), `Lỗi xoay Euler X+Z trên ${o.userData.part}`);
        assert.ok(!(Math.abs(rz - Math.PI / 2) < 0.02 && rx > 0.02), `Lỗi xoay Euler Z+X trên ${o.userData.part}`);
      }
      visCount++;
      box.expandByObject(o);
    });
    assert.ok(visCount >= 22, `Cảnh 3D ${JSON.stringify(m)} ít chi tiết (${visCount} mesh)`);
    assert.ok(Math.abs(box.min.y) < 1e-6, `Cảnh ${JSON.stringify(m)} @${prog} lệch sàn y=${box.min.y}`);
  }
  const co = getStationCallouts({prog: 0.35, tireBar: 2.3, bumpMm: 38, steerDeg: -24, brakePct: 65, speedKmh: 60, ignState: 'START', ...m});
  assert.ok(co.bannerTitle && co.bannerDetail && co.items.length >= 3);
  for (const it of co.items) {
    assert.ok(Array.isArray(it.pos) && it.pos.length === 3 && it.pos.every(Number.isFinite));
    assert.ok(!String(it.title).includes('undefined') && !String(it.sub).includes('NaN'));
  }
}
console.log(`  ✓ Cả ${MODES.length}×4=${MODES.length * 4} cảnh 3D đạt ≥22 Mesh, Box3.min.y = 0,0000 m & 0 lỗi Euler`);

// 5. Font CSS >= 11.5px, <= 200 dòng mọi file, runSelfCheck() & Gói HTML
const badFonts = [...STUDIO_CSS.matchAll(/font-size:\s*([\d.]+)px/g)].filter((x) => parseFloat(x[1]) < 11.5);
assert.equal(badFonts.length, 0, `Có CSS < 11.5px: ${badFonts.map((x) => x[0])}`);
const self = runSelfCheck();
assert.equal(self.pass, self.total);
for (const f of fs.readdirSync(HERE)) {
  if (!f.endsWith('.js') && !f.endsWith('.mjs')) continue;
  const lines = fs.readFileSync(path.join(HERE, f), 'utf8').split(/\r?\n/).length;
  assert.ok(lines <= 200, `File ${f} vượt 200 dòng: ${lines}`);
}
const outHtml = path.join(REPO, 'cong-nghe', 'khung-gam-an-toan', 'index.html');
assert.ok(fs.existsSync(outHtml), 'Chưa build cong-nghe/khung-gam-an-toan/index.html');
const html = fs.readFileSync(outHtml, 'utf8');
assert.ok(html.includes('BG-TOKENS:start') && html.includes('bg-shell.min.js?v=vtt2026d') && html.includes('https://mon-cong-nghe-thpt.netlify.app/cong-nghe/khung-gam-an-toan/'));
console.log('  ✓ Cỡ chữ ≥ 11.5px, mọi file ≤ 200 dòng, runSelfCheck() 6/6 & Gói HTML đạt chuẩn');
console.log('\nKẾT QUẢ: 5/5 NHÓM KIỂM THỬ CHUYÊN SÂU CHẶNG 6 ĐẠT 100%');
