#!/usr/bin/env node
// Bộ Kiểm thử Chuyên sâu Tự động 100% + Kiểm toán Cơ học 3D — Chặng 6 (Khung gầm, Điện & An toàn Ô tô).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';

import {STATIONS, PART_INFO, CHS_QUIZ} from './chassis_db.js';
import {computeTireState, computeSuspState, computeSteerState, computeHydBrakeState, computeAirAbsState, computeElecSafetyState} from './kinematics_sim.js';
import {renderChassisSvg} from './diagrams_svg_b.js';
import {renderStationSlidersHtml} from './analysis_panel.js';
import {STEPS, runSelfCheck} from './curriculum.js';
import {buildChassisWorld} from './chassis3d.js';
import {getStationCallouts} from './callouts3d.js';
import {STUDIO_CSS} from './studio_css.js';
import {runMechanical3DAudit} from './audit_mech3d.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..', '..');

console.log('=== KIỂM THỬ CHUYÊN SÂU & KIỂM TOÁN CƠ HỌC 3D CHẶNG 6 ===');

// 1. Cơ sở dữ liệu 5 PDF SGK & Thanh trượt ngữ cảnh riêng từng trạm
assert.equal(Object.keys(STATIONS).length, 6);
assert.equal(STEPS.length, 6);
assert.ok(Object.keys(PART_INFO).length >= 22);
assert.equal(CHS_QUIZ.length, 8);
assert.ok(renderStationSlidersHtml({station: 'wheel_tire', tireBar: 2.3, treadMm: 7.2}).includes('slTread'));
assert.ok(!renderStationSlidersHtml({station: 'wheel_tire', tireBar: 2.3, treadMm: 7.2}).includes('slBrake'));
assert.ok(renderStationSlidersHtml({station: 'suspension', bumpMm: 38, prog: 0.25}).includes('slBump'));
assert.ok(renderStationSlidersHtml({station: 'hyd_brake', brakePct: 60}).includes('slBrake') && !renderStationSlidersHtml({station: 'hyd_brake', brakePct: 60}).includes('slSpeed'));
assert.ok(renderStationSlidersHtml({station: 'elec_safety', elecMode: 'bendix_supply'}).includes('slEngRpm') && renderStationSlidersHtml({station: 'elec_safety', elecMode: 'bendix_supply'}).includes('slBattNom'));
assert.ok(renderStationSlidersHtml({station: 'elec_safety', elecMode: 'ext_lights'}).includes('slNight'));
assert.ok(renderStationSlidersHtml({station: 'elec_safety', elecMode: 'cockpit_srs'}).includes('slImpact') && renderStationSlidersHtml({station: 'elec_safety', elecMode: 'cockpit_srs'}).includes('slCrashMs'));
assert.ok(renderStationSlidersHtml({station: 'elec_safety', elecMode: 'safety_50m', speedKmh: 60, reactSec: 1.0}).includes('slReact'));
assert.ok(renderStationSlidersHtml({station: 'elec_safety', elecMode: 'safety_50m', roadScene: 'downhill_gear'}).includes('slSlope'));
console.log('  ✓ Đủ 6 trạm, 22+ Thẻ Kỹ thuật, 8 câu Kỹ sư & Thanh trượt tách riêng đúng từng trạm');

// 2. Vật lý & Động học (Lốp + TWI, Treo đúng lượng giác, Giảm chấn theo vận tốc, Ackermann, Xi lanh kép, ABS & Bendix/50m)
const tsLow = computeTireState({tireBar: 1.725, treadMm: 7.2}), tsTwi = computeTireState({tireBar: 2.3, treadMm: 1.5});
assert.ok(Math.abs(tsLow.fuelExtraPct - 5.0) < 0.2 && tsLow.lifeLossPct === 25 && tsTwi.wornTwi === true);
const spInd = computeSuspState({suspMode: 'indep', bumpMm: 40, prog: 0.25});
const spDep = computeSuspState({suspMode: 'dep_leaf', bumpMm: 40, prog: 0.25});
assert.ok(spInd.bodyRollDeg < 1.0 && spDep.axleTiltDeg > 4.0 && Math.abs(spDep.axleTiltDeg - +(Math.atan2(spDep.wheelLM, 0.49) * 180 / Math.PI).toFixed(1)) < 0.11);
const spComp = computeSuspState({suspMode: 'damper_cut', bumpMm: 40, prog: 0.12}), spReb = computeSuspState({suspMode: 'damper_cut', bumpMm: 40, prog: 0.62});
assert.ok(spComp.strokeDir === 'compress' && spReb.strokeDir === 'rebound' && spComp.velSign < 0 && spReb.velSign > 0);
assert.ok(computeSuspState({suspMode: 'damper_cut', bumpMm: 40, prog: 0.25}).reserveFill > computeSuspState({suspMode: 'damper_cut', bumpMm: 40, prog: 0.75}).reserveFill);
for (const deg of [-32, -18, 18, 32]) {
  const st = computeSteerState({steerDeg: deg});
  assert.ok(st.degIn > st.degOut && Math.abs((1 / Math.tan(st.degOut * Math.PI / 180)) - (1 / Math.tan(st.degIn * Math.PI / 180)) - st.kBL) < 1e-3);
}
const hbOk = computeHydBrakeState({brakePct: 90, leakCircuitA: false}), hbLeak = computeHydBrakeState({brakePct: 90, leakCircuitA: true});
assert.ok(hbOk.pABar > 80 && hbLeak.pABar === 0 && hbLeak.pBBar >= 65);
const ab = computeAirAbsState({brakePct: 92, wetRoad: true, absOn: true});
assert.ok(ab.stopDistAbs < ab.stopDistLock * 0.72 && ab.sCamDeg > 25 && ab.yawLossNoAbs === 28);
assert.ok(computeElecSafetyState({ignState: 'START'}).bendixEngaged && !computeElecSafetyState({ignState: 'ON'}).bendixEngaged);
console.log('  ✓ Vật lý Lốp/TWI, Treo đúng lượng giác, Giảm chấn theo vận tốc, Ackermann, Phanh & Bendix đạt 100%');

// 3. Toàn bộ Sơ đồ SVG 16 chế độ con (>= 11.5px, 0 NaN/undefined)
const MODES = [
  {station: 'wheel_tire', wheelMode: 'cutaway_7', rimType: 'car_alloy', tireBar: 2.3, treadMm: 7.2},
  {station: 'wheel_tire', wheelMode: 'cutaway_7', rimType: 'truck_steel', tireBar: 1.72, treadMm: 1.6},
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
  {station: 'elec_safety', elecMode: 'bendix_supply', ignState: 'START'},
  {station: 'elec_safety', elecMode: 'bendix_supply', ignState: 'AUTO_CRANK'},
  {station: 'elec_safety', elecMode: 'ext_lights', lightBeam: 'low', nightPct: 80, hazardOn: true, tabloPick: 1},
  {station: 'elec_safety', elecMode: 'ext_lights', lightBeam: 'high', fogOn: true, nightPct: 95, tabloPick: 8},
  {station: 'elec_safety', elecMode: 'cockpit_srs', seatbeltOn: true, crashTest: true, impactKmh: 50, crashMs: 54},
  {station: 'elec_safety', elecMode: 'cockpit_srs', seatbeltOn: false, crashTest: true, impactKmh: 60, crashMs: 56},
  {station: 'elec_safety', elecMode: 'safety_50m', roadScene: 'headon_50m', speedKmh: 85, wetRoad: true},
  {station: 'elec_safety', elecMode: 'safety_50m', roadScene: 'downhill_gear', lowGearOn: false, slopeDeg: 12},
];
for (const m of MODES) {
  const svg = renderChassisSvg({prog: 0.25, tireBar: 2.3, treadMm: 7.2, bumpMm: 38, steerDeg: -24, brakePct: 75, speedKmh: 60, ignState: 'START', ...m});
  assert.ok(svg.startsWith('<svg') && !svg.includes('NaN') && !svg.includes('undefined'), `SVG lỗi tại ${JSON.stringify(m)}`);
  assert.equal([...svg.matchAll(/font-size="([\d.]+)"/g)].filter((x) => parseFloat(x[1]) < 11.5).length, 0);
}
console.log(`  ✓ Toàn bộ ${MODES.length} trạng thái SVG hợp lệ 100% (chữ ≥ 11,5px)`);

// 4. Kiểm toán Cơ học 3D Trạm 1–6 & Quét toàn bộ cảnh 3D (Box3.min.y === 0, >= 22 Mesh, 0 lỗi Euler)
const world = buildChassisWorld();
runMechanical3DAudit(world);
console.log('  ✓ Kiểm toán cơ học 3D Trạm 1–6 ĐẠT 100% (Vành tròn, MacPherson, Ackermann 90°, Cứu phanh A/B, S-Cam, ABS, Bendix chốt giữa, Pha/Cốt & Đối đầu 50m)');

for (const m of MODES) {
  for (const prog of [0, 0.25, 0.5, 0.75]) {
    const st = {prog, auto: true, tireBar: 2.3, treadMm: 7.2, bumpMm: 38, steerDeg: -24, brakePct: 65, speedKmh: 60, ignState: 'START', lightsOn: true, hazardOn: true, seatbeltOn: true, absOn: true, wetRoad: true, ...m};
    world.update(st, 1.2 + prog); world.root.updateMatrixWorld(true);
    const box = new THREE.Box3(); let visCount = 0;
    world.root.traverse((o) => {
      if (!o.isMesh) return;
      for (let p = o; p; p = p.parent) if (!p.visible) return;
      const rx = Math.abs(o.rotation.x), rz = Math.abs(o.rotation.z);
      if (!o.userData.isLink && !(o.parent && o.parent.userData && o.parent.userData.isLink)) {
        assert.ok(!(Math.abs(rx - Math.PI / 2) < 0.02 && rz > 0.02), `Lỗi xoay Euler X+Z trên ${o.userData.part}`);
        assert.ok(!(Math.abs(rz - Math.PI / 2) < 0.02 && rx > 0.02), `Lỗi xoay Euler Z+X trên ${o.userData.part}`);
      }
      visCount++; box.expandByObject(o);
    });
    assert.ok(visCount >= 22, `Cảnh 3D ${JSON.stringify(m)} ít chi tiết (${visCount})`);
    assert.ok(Math.abs(box.min.y) < 1e-6, `Cảnh ${JSON.stringify(m)} @${prog} lệch sàn y=${box.min.y}`);
  }
  const co = getStationCallouts({prog: 0.25, tireBar: 2.3, treadMm: 7.2, bumpMm: 38, steerDeg: -24, brakePct: 65, speedKmh: 60, ignState: 'START', ...m});
  assert.ok(co.bannerTitle && co.bannerDetail && co.items.length >= 3);
}
console.log(`  ✓ Cả ${MODES.length}×4=${MODES.length * 4} cảnh 3D đạt ≥22 Mesh, Box3.min.y = 0,0000 m & 0 lỗi Euler`);

// 5. Font CSS >= 11.5px, <= 200 dòng mọi file, runSelfCheck() & Gói HTML
assert.equal([...STUDIO_CSS.matchAll(/font-size:\s*([\d.]+)px/g)].filter((x) => parseFloat(x[1]) < 11.5).length, 0);
const self = runSelfCheck(); assert.equal(self.pass, self.total);
for (const f of fs.readdirSync(HERE)) {
  if (!f.endsWith('.js') && !f.endsWith('.mjs')) continue;
  const lines = fs.readFileSync(path.join(HERE, f), 'utf8').split(/\r?\n/).length;
  assert.ok(lines <= 200, `File ${f} vượt 200 dòng: ${lines}`);
}
const outHtml = path.join(REPO, 'cong-nghe', 'khung-gam-an-toan', 'index.html');
assert.ok(fs.existsSync(outHtml) && fs.readFileSync(outHtml, 'utf8').includes('BG-TOKENS:start'));
console.log('  ✓ Cỡ chữ ≥ 11,5px, mọi file ≤ 200 dòng, runSelfCheck() 6/6 & Gói HTML đạt chuẩn');
console.log('\nKẾT QUẢ: 6/6 NHÓM KIỂM THỬ & KIỂM TOÁN CƠ HỌC 3D CHẶNG 6 ĐẠT 100%');
