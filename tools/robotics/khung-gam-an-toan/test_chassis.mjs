#!/usr/bin/env node
// Bộ Kiểm thử Chuyên sâu Tự động 100% + Kiểm toán Cơ học 3D — Chặng 6 (Khung gầm, Điện & An toàn Ô tô).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';

import {STATIONS, STATION_PHASES, PART_INFO, PREDICTIONS, CHS_QUIZ} from './chassis_db.js';
import {computeTireState, computeSuspState, bumpSurfaceY, computeSteerState, computeHydBrakeState, computeAirAbsState, computeElecSafetyState} from './kinematics_sim.js';
import {renderChassisSvg} from './diagrams_svg_b.js';
import {renderStationSlidersHtml} from './analysis_panel.js';
import {STEPS, runSelfCheck} from './curriculum.js';
import {buildChassisWorld} from './chassis3d.js';
import {getStationCallouts} from './callouts3d.js';
import {STUDIO_CSS} from './studio_css.js';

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
assert.ok(renderStationSlidersHtml({station: 'elec_safety', speedKmh: 60, reactSec: 1.0}).includes('slReact') && !renderStationSlidersHtml({station: 'elec_safety', speedKmh: 60, reactSec: 1.0}).includes('slBrake'));
console.log('  ✓ Đủ 6 trạm, 22+ Thẻ Kỹ thuật, 8 câu Kỹ sư & Thanh trượt tách riêng đúng từng trạm');

// 2. Vật lý & Động học (Lốp + TWI, Treo đúng hình học, Giảm chấn theo vận tốc, Ackermann, Xi lanh kép, ABS & Bendix/50m)
const tsLow = computeTireState({tireBar: 1.725, treadMm: 7.2}), tsTwi = computeTireState({tireBar: 2.3, treadMm: 1.5});
assert.ok(Math.abs(tsLow.fuelExtraPct - 5.0) < 0.2 && tsLow.lifeLossPct === 25 && tsTwi.wornTwi === true);

const spInd = computeSuspState({suspMode: 'indep', bumpMm: 40, prog: 0.25});
const spDep = computeSuspState({suspMode: 'dep_leaf', bumpMm: 40, prog: 0.25});
const exactDeg = +(Math.atan2(spDep.wheelLM, 0.49) * 180 / Math.PI).toFixed(1);
assert.ok(spInd.bodyRollDeg < 1.0 && spDep.axleTiltDeg > 4.0 && Math.abs(spDep.axleTiltDeg - exactDeg) < 0.11, 'Góc nghiêng cầu phải khớp 100% lượng giác 3D');

const spComp = computeSuspState({suspMode: 'damper_cut', bumpMm: 40, prog: 0.12});
const spReb = computeSuspState({suspMode: 'damper_cut', bumpMm: 40, prog: 0.62});
assert.ok(spComp.strokeDir === 'compress' && spReb.strokeDir === 'rebound' && spComp.velSign < 0 && spReb.velSign > 0, 'Chiều dòng dầu phải phụ thuộc dấu vận tốc Nén/Trả');
assert.ok(computeSuspState({suspMode: 'damper_cut', bumpMm: 40, prog: 0.25}).reserveFill > computeSuspState({suspMode: 'damper_cut', bumpMm: 40, prog: 0.75}).reserveFill, 'Mực dầu dự trữ phải dâng khi nén sâu và hạ khi trả');

for (const deg of [-32, -18, 18, 32]) {
  const st = computeSteerState({steerDeg: deg});
  const cotDiff = Math.abs((1 / Math.tan(st.degOut * Math.PI / 180)) - (1 / Math.tan(st.degIn * Math.PI / 180)) - st.kBL);
  assert.ok(st.degIn > st.degOut && cotDiff < 1e-3);
}
const hbOk = computeHydBrakeState({brakePct: 90, leakCircuitA: false}), hbLeak = computeHydBrakeState({brakePct: 90, leakCircuitA: true});
assert.ok(hbOk.pABar > 80 && hbLeak.pABar === 0 && hbLeak.pBBar >= 65);
const ab = computeAirAbsState({brakePct: 92, wetRoad: true, absOn: true});
assert.ok(ab.stopDistAbs < ab.stopDistLock * 0.72 && ab.sCamDeg > 25 && ab.yawLossNoAbs === 28);
const esStart = computeElecSafetyState({ignState: 'START'}), esOn = computeElecSafetyState({ignState: 'ON'});
assert.ok(esStart.bendixEngaged && !esOn.bendixEngaged && computeElecSafetyState({speedKmh: 55, wetRoad: false}).safe50m && !computeElecSafetyState({speedKmh: 90, wetRoad: true}).safe50m);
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
  {station: 'elec_safety', elecMode: 'starter_light', ignState: 'START', lightsOn: true, hazardOn: true},
  {station: 'elec_safety', elecMode: 'tablo_50m', speedKmh: 85, wetRoad: true, seatbeltOn: false, crashTest: true},
];
for (const m of MODES) {
  const svg = renderChassisSvg({prog: 0.25, tireBar: 2.3, treadMm: 7.2, bumpMm: 38, steerDeg: -24, brakePct: 75, speedKmh: 60, ignState: 'START', ...m});
  assert.ok(svg.startsWith('<svg') && !svg.includes('NaN') && !svg.includes('undefined'), `SVG lỗi tại ${JSON.stringify(m)}`);
  assert.equal([...svg.matchAll(/font-size="([\d.]+)"/g)].filter((x) => parseFloat(x[1]) < 11.5).length, 0);
}
console.log('  ✓ Toàn bộ 16 trạng thái SVG hợp lệ 100% (chữ ≥ 11,5px)');

// 4. Kiểm toán Cơ học & Hình học CAD 3D (MỚI: độ tròn vành, đồng trục MacPherson, 0 xuyên mô đất, 0 hở giá thử giảm chấn!)
const world = buildChassisWorld();

// 4a. Kiểm định Trạm 1: Vành kim loại giữ tròn tuyệt đối (|dX - dY| < 0,1 mm) ngay cả khi bơm non 1,45 bar!
world.update({station: 'wheel_tire', wheelMode: 'cutaway_7', rimType: 'car_alloy', tireBar: 1.45, treadMm: 1.6}, 1.0);
world.root.updateMatrixWorld(true);
const rimBox = new THREE.Box3().setFromObject(world.stations.st1.group.userData.tire7.userData.rimCar);
const rimDiff = Math.abs((rimBox.max.x - rimBox.min.x) - (rimBox.max.y - rimBox.min.y));
assert.ok(rimDiff < 1e-4, `Vành bị bóp méo elip khi lốp non hơi! sai lệch = ${rimDiff}`);

// 4b. Kiểm định Trạm 2A: Lò xo & ống giảm chấn MacPherson ĐỒNG TRỤC < 0,01°, không đâm xuyên ụ trên & 0% xuyên mô đất!
const aSpr = new THREE.Vector3(), aTub = new THREE.Vector3(), pTopM = new THREE.Vector3();
const {strutL, strutR, bodyI, wL, yTop, R} = world.stations.st2A.group.userData;
for (const pr of [0.05, 0.18, 0.25, 0.35, 0.65]) {
  const st2 = {station: 'suspension', suspMode: 'indep', bumpMm: 50, prog: pr};
  world.update(st2, 1.0); world.root.updateMatrixWorld(true);
  const sp2 = computeSuspState(st2);
  for (const str of [strutL, strutR]) {
    aSpr.set(0, 1, 0).transformDirection(str.userData.spring.matrixWorld);
    aTub.set(0, 1, 0).transformDirection(str.userData.tube.matrixWorld);
    assert.ok(aSpr.angleTo(aTub) < 1e-4, `Lò xo & giảm chấn lệch trục! góc = ${aSpr.angleTo(aTub)}`);
    str.userData.topPerch.getWorldPosition(pTopM);
    assert.ok(pTopM.y <= bodyI.position.y + 0.015, `Gối trên MacPherson đâm xuyên ụ giảm xóc: ${pTopM.y} > ${bodyI.position.y + 0.015}`);
  }
  for (let i = -12; i <= 12; i++) {
    const s = (i / 12) * R;
    const yTireSurf = wL.position.y - Math.sqrt(Math.max(0, R * R - s * s));
    const yRoadBump = yTop + bumpSurfaceY(s, sp2.zBump, sp2.hBumpM, 0.072);
    assert.ok(yTireSurf - yRoadBump >= -0.0008, `Bánh trái cắt xuyên mô đất tại prog=${pr}: hở=${yTireSurf - yRoadBump}`);
  }
}

// 4c. Kiểm định Trạm 2B: Tai trên giảm chấn nối khít 0,0 mm vào ngàm giá thử ở mọi vị trí nén/trả!
const {topEye, topClevis} = world.stations.st2B.group.userData;
for (const pr of [0.10, 0.25, 0.50, 0.75]) {
  world.update({station: 'suspension', suspMode: 'damper_cut', bumpMm: 45, prog: pr}, 1.0);
  world.root.updateMatrixWorld(true);
  const pE = new THREE.Vector3(), pC = new THREE.Vector3();
  topEye.getWorldPosition(pE); topClevis.getWorldPosition(pC);
  assert.ok(pE.distanceTo(pC) < 0.001, `Tai trên giảm chấn hở khỏi giá thử: ${pE.distanceTo(pC)} m`);
}

// 4d. Kiểm định Trạm 3: Đúng chiều rẽ, thanh răng dịch đúng dấu, Hình thang hội tụ & Tia Ackermann vuông góc 90,00° cắt Tâm O!
const st3Data = world.stations.st3.group.userData;
const {knL, knR, kpX, zFront, zRear, rackHps} = st3Data;
// Kiểm tra hình thang hội tụ khi đi thẳng (đáy sau nhỏ hơn đáy trước B_sim)
world.update({station: 'steering', steerMode: 'pitman_11', steerDeg: 0}, 1.0); world.root.updateMatrixWorld(true);
const tL0 = new THREE.Vector3(...knL.userData.tipLocal).applyMatrix4(knL.matrixWorld);
const tR0 = new THREE.Vector3(...knR.userData.tipLocal).applyMatrix4(knR.matrixWorld);
assert.ok((tR0.x - tL0.x) < kpX * 2 - 0.025, `Hình thang lái chưa hội tụ: đáy sau=${tR0.x - tL0.x} vs B=${kpX * 2}`);
for (const deg of [-32, -20, 20, 32]) {
  world.update({station: 'steering', steerMode: 'rack_hps', steerDeg: deg}, 1.0); world.root.updateMatrixWorld(true);
  const fL = new THREE.Vector3(0, 0, -1).transformDirection(knL.matrixWorld);
  const fR = new THREE.Vector3(0, 0, -1).transformDirection(knR.matrixWorld);
  assert.ok(deg < 0 ? (fL.x < -0.1 && fR.x < -0.1) : (fL.x > 0.1 && fR.x > 0.1), `Ngược chiều đánh lái tại ${deg}°`);
  assert.ok(deg < 0 ? rackHps.group.userData.rackAssy.position.x > 0.005 : rackHps.group.userData.rackAssy.position.x < -0.005, 'Thanh răng dịch sai chiều');
  const [oX, , oZ] = st3Data.lastO;
  assert.ok(Math.abs(oZ - zRear) < 1e-6, 'Tâm O không nằm trên đường tâm cầu sau');
  const vL = new THREE.Vector3(oX - (-kpX), 0, oZ - zFront).normalize();
  const vR = new THREE.Vector3(oX - kpX, 0, oZ - zFront).normalize();
  assert.ok(Math.abs(fL.dot(vL)) < 1e-4 && Math.abs(fR.dot(vR)) < 1e-4, `Tia Ackermann không vuông góc 90° tại ${deg}°`);
}
console.log('  ✓ Kiểm toán cơ học 3D Đợt 1–2: Vành tròn, MacPherson đồng trục, Giảm chấn 0 hở, Ackermann vuông 90,00°');

// 4d. Toàn bộ 16×4 cảnh 3D (min.y === 0, >= 22 Mesh, 0 lỗi Euler)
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
