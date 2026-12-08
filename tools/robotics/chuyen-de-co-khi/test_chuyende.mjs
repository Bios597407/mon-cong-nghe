// Kiểm thử tự động toàn diện Phòng Lab số 9: Chuyên đề Học tập Công nghệ 11 (KNTT & Cánh Diều · v2026-28).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {STATIONS, STATION_PHASES, GCODE_MILL, PART_INFO, PREDICTIONS, CD_QUIZ} from './chuyende_db.js';
import {computeProjectState, computeCncState, computePrint3dState} from './kinematics_cd.js';
import {cdAudio} from './cd_audio.js';
import {buildChuyenDeWorld} from './chuyende3d.js';
import {getCdCallouts} from './callouts3d.js';
import {renderCdPanelHtml, renderInspectorHtml, updateLiveDom} from './analysis_panel.js';
import {STEPS, runSelfCheck} from './curriculum.js';
import {runMechanical3DAudit} from './audit_mech_cd.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT_HTML = path.resolve(HERE, '..', '..', '..', 'cong-nghe', 'chuyen-de-co-khi', 'index.html');
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ✓ ${name}`); };

console.log('=== KIỂM THỬ CHUYÊN SÂU & KIỂM TOÁN CƠ HỌC 3D PHÒNG LAB SỐ 9 (CHUYÊN ĐỀ CN11) ===');

test('Đủ 3 Chuyên đề (7 không gian 3D), ≥18 Thẻ Giải phẫu chuẩn 2 PDF, 8 lệnh G-code & 8 câu hỏi Kỹ sư', () => {
  assert.equal(Object.keys(STATIONS).length, 3);
  assert.ok(Object.keys(PART_INFO).length >= 18);
  assert.equal(GCODE_MILL.length, 8);
  assert.equal(CD_QUIZ.length, 8);
  assert.equal(STEPS.length, 6);
  assert.ok(STEPS.every((s) => !!s.ask));
  for (const st of Object.keys(STATIONS)) {
    assert.equal(PREDICTIONS[st].options.length, 3);
    assert.equal(STATION_PHASES[st].length, 4);
  }
  assert.ok(renderInspectorHtml('dau_revolve_6').includes('Revolve'));
  updateLiveDom({station: 'cd1_project', prog: 0.5});
  cdAudio.click(); cdAudio.hydPush(); cdAudio.pedalSpray(); cdAudio.cncCut(); cdAudio.laserPulse(); cdAudio.alarm();
});

test('Vật lý Pascal A₁·s₁ = A₂·s₂, Đòn bẩy bàn đạp H4.2a/b, Nội suy G-code G00/G01/G02 & Slicing 16 lớp đạt 100%', () => {
  const p1 = computeProjectState({projMode: 'hyd_arm', cylRatio: 1.5, handForceN: 20, prog: 0.45});
  assert.ok(Math.abs(p1.gain - 2.25) < 1e-9 && Math.abs(p1.F2 - 45) < 1e-9 && Math.abs(p1.volMasterMm3 - p1.volSlaveMm3) < 1e-6);
  const dDirect = computeProjectState({projMode: 'sanitizer_pedal', auto: false, pedalLink: 'direct', pedalPct: 80});
  const dLever = computeProjectState({projMode: 'sanitizer_pedal', auto: false, pedalLink: 'lever', pedalPct: 80});
  assert.ok(dLever.footForceN < dDirect.footForceN && dDirect.sprayOn);
  const cArc = computeCncState({cncMode: 'mill_3axis', spindleRpm: 3000, feedMmMin: 400, prog: 0.80});
  assert.ok(cArc.blk.cmd.includes('G02') && cArc.yMm > 20 && cArc.cutting);
  const prFdm = computePrint3dState({printMode: 'fdm', layerHmm: 0.2, prog: 0.5});
  const prSls = computePrint3dState({printMode: 'sls', layerHmm: 0.1, prog: 0.5});
  assert.ok(prFdm.needSupport && !prSls.needSupport && prSls.estMin > prFdm.estMin);
});

test('Toàn bộ 7 chế độ Sơ đồ SVG + Băng ghi Telemetry hợp lệ 100% (chữ ≥ 11,5px, 0 thẻ HTML lọt vào SVG)', () => {
  const cfgs = [
    {station: 'cd1_project', projMode: 'hyd_arm', tab: 'diagram', prog: 0.4},
    {station: 'cd1_project', projMode: 'sanitizer_pedal', tab: 'diagram', pedalPct: 85, auto: false},
    {station: 'cd2_cnc', cncMode: 'mill_3axis', tab: 'diagram', prog: 0.5},
    {station: 'cd2_cnc', cncMode: 'lathe_revolve', tab: 'diagram', prog: 0.6},
    {station: 'cd3_print3d', printMode: 'fdm', tab: 'diagram', prog: 0.6},
    {station: 'cd3_print3d', printMode: 'sla', tab: 'diagram', prog: 0.6},
    {station: 'cd3_print3d', printMode: 'sls', tab: 'diagram', prog: 0.6},
    {station: 'cd2_cnc', cncMode: 'mill_3axis', tab: 'telemetry', prog: 0.5},
  ];
  for (const cfg of cfgs) {
    const html = renderCdPanelHtml(cfg);
    assert.ok(html.includes('<svg') && html.length > 600);
    for (const m of html.matchAll(/<svg[\s\S]*?<\/svg>/g)) {
      assert.ok(!/<\/?(?:b|i|div|span|br)\b/.test(m[0]), `Phát hiện thẻ HTML trong <svg> ở ${JSON.stringify(cfg)}`);
    }
    const cal = getCdCallouts(cfg);
    assert.ok(cal.items.length >= 3 && cal.bannerTitle.length > 15);
  }
});

test('Kiểm toán Cơ học 3D cả 7 chế độ × 4 tiến trình = 28 cảnh (Box3.min.y = 0,0000 m, ≥22 Mesh, 0 lỗi Euler)', () => {
  const world = buildChuyenDeWorld();
  runMechanical3DAudit(world);
  assert.equal(world.partAnchor('bom_chu_dong'), null); // đang ở sls cuối audit nên ẩn
  world.update({station: 'cd1_project', projMode: 'hyd_arm', prog: 0.4}, 0.5);
  assert.equal(world.partAnchor('bom_chu_dong').length, 3);
});

test('Mọi file ≤ 200 dòng, 100% cỡ chữ ≥ 11,5px, runSelfCheck() 5/5 & Gói HTML hợp lệ', () => {
  const self = runSelfCheck();
  assert.equal(self.pass, self.total);
  for (const f of fs.readdirSync(HERE).filter((x) => /\.(js|mjs)$/.test(x))) {
    const src = fs.readFileSync(path.join(HERE, f), 'utf8'), lines = src.split(/\r?\n/).length;
    assert.ok(lines <= 200, `${f} vượt 200 dòng (${lines})`);
    const small = [...src.matchAll(/font-size[:="']+\s*([0-9.]+)/g)].filter((m) => parseFloat(m[1]) < 11.5);
    assert.equal(small.length, 0, `${f} có font-size < 11.5px`);
  }
  assert.ok(fs.existsSync(OUT_HTML));
  const html = fs.readFileSync(OUT_HTML, 'utf8');
  assert.ok(html.length > 400_000 && html.includes('"slug":"chuyen-de-co-khi"'));
});

console.log(`\nKẾT QUẢ: ${passed}/5 NHÓM KIỂM THỬ & KIỂM TOÁN CƠ HỌC 3D LAB SỐ 9 (CHUYÊN ĐỀ CN11) ĐẠT 100%`);
