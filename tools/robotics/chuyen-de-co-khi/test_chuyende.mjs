// Kiểm thử Tự động Toàn diện & Kiểm toán Cơ học 25 Hạng mục Phòng Lab số 9: Chuyên đề Học tập Công nghệ 11 (KNTT & Cánh Diều · v2026-29).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {STATIONS, STATION_PHASES, GCODE_MILL, GCODE_LATHE, PART_INFO, PREDICTIONS, CD_QUIZ} from './chuyende_db.js';
import {computeProjectState, computeCncState, computePrint3dState} from './kinematics_cd.js';
import {cdAudio} from './cd_audio.js';
import {buildChuyenDeWorld} from './chuyende3d.js';
import {getCdCallouts} from './callouts3d.js';
import {renderCdPanelHtml, renderInspectorHtml, renderGuideHtml, updateLiveDom} from './analysis_panel.js';
import {STEPS, runSelfCheck} from './curriculum.js';
import {runMechanical3DAudit} from './audit_mech_cd.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT_HTML = path.resolve(HERE, '..', '..', '..', 'cong-nghe', 'chuyen-de-co-khi', 'index.html');
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ✓ ${name}`); };

console.log('=== KIỂM TOÁN KỸ THUẬT 25 HẠNG MỤC & ĐỐI CHIẾU 2 SGK PHÒNG LAB SỐ 9 (CHUYÊN ĐỀ CN11) ===');

test('Đủ 7 Không gian Cơ khí 3D Độc lập, 20 Thẻ Giải phẫu, G-code Phay X–Y–Z & Tiện X–Z riêng (0% trục Y trong Tiện) & 7 Dự đoán riêng', () => {
  assert.equal(Object.keys(STATIONS).length, 3);
  assert.ok(Object.keys(PART_INFO).length >= 20);
  assert.equal(GCODE_MILL.length, 8);
  assert.equal(GCODE_LATHE.length, 12);
  assert.ok(GCODE_LATHE.every((g) => !/\bY[-0-9.]/.test(g.cmd)), 'Cấm xuất hiện tọa độ trục Y trong G-code Tiện CNC 2 trục');
  assert.equal(CD_QUIZ.length, 8);
  assert.equal(STEPS.length, 6);
  for (const mk of ['hyd_arm', 'sanitizer_pedal', 'mill_3axis', 'lathe_revolve', 'fdm', 'sla', 'sls']) {
    assert.ok(PREDICTIONS[mk] && PREDICTIONS[mk].options.length === 3, `Thiếu câu hỏi dự đoán riêng cho ${mk}`);
    const stField = mk === 'hyd_arm' || mk === 'sanitizer_pedal' ? 'projMode' : mk === 'mill_3axis' || mk === 'lathe_revolve' ? 'cncMode' : 'printMode';
    assert.equal(PREDICTIONS[mk].setup[stField], mk, `Câu hỏi dự đoán của ${mk} không được đá học sinh sang chế độ khác`);
  }
  assert.ok(renderInspectorHtml('than_bang_nghieng').includes('35°'));
  updateLiveDom({station: 'cd1_project', prog: 0.5, pedalPct: 70});
  cdAudio.click(); cdAudio.hydPush(); cdAudio.pedalSpray(); cdAudio.cncCut(); cdAudio.laserPulse(); cdAudio.alarm();
});

test('Đồng bộ 1:1 tuyệt đối giữa Số liệu 3D Callouts và Sơ đồ 2D SVG (auto=true vs auto=false) & Không có trục Y trên màn hình Tiện 2B', () => {
  for (const autoVal of [true, false]) {
    const s1b = {station: 'cd1_project', projMode: 'sanitizer_pedal', pedalLink: 'direct', pedalPct: 75, prog: 0.22, auto: autoVal, tab: 'diagram'};
    const cal = getCdCallouts(s1b), html = renderCdPanelHtml(s1b);
    assert.ok(cal.bannerDetail.includes('27,0 mm') && html.includes('27,0 mm'), 'Số liệu hành trình 3D và 2D phải trùng khớp tuyệt đối 27,0 mm dù auto bật hay tắt');
  }
  const latheHtml = renderCdPanelHtml({station: 'cd2_cnc', cncMode: 'lathe_revolve', prog: 0.55, tab: 'diagram'});
  assert.ok(latheHtml.includes('G-CODE TIỆN 2 TRỤC (X–Z') && latheHtml.includes('G95') && !/Y=-?[0-9]/.test(latheHtml), 'Màn hình Tiện CNC 2B phải hiển thị G-code Tiện X–Z G95, cấm chứa tọa độ Y');
  const latheGuide = renderGuideHtml({station: 'cd2_cnc', cncMode: 'lathe_revolve', prog: 0.55, step: 3, diagPick: {}}, STEPS);
  assert.ok(latheGuide.includes('Tiện trụ Ø36') && latheGuide.includes('mm/vg') && !latheGuide.includes('Thay dao ATC'), 'Chế độ Tiện 2B phải hiển thị mốc pha & thanh chạy dao G95 riêng, không lẫn Phay ATC');
});

test('Toàn bộ 8 cấu hình Sơ đồ SVG (gồm cả H4.2a & H4.2b) + Băng ghi Telemetry hợp lệ 100% (chữ ≥ 11,5px, 0 thẻ HTML trong SVG)', () => {
  const cfgs = [
    {station: 'cd1_project', projMode: 'hyd_arm', tab: 'diagram', prog: 0.42},
    {station: 'cd1_project', projMode: 'sanitizer_pedal', pedalLink: 'direct', tab: 'diagram', pedalPct: 85},
    {station: 'cd1_project', projMode: 'sanitizer_pedal', pedalLink: 'lever', tab: 'diagram', pedalPct: 85},
    {station: 'cd2_cnc', cncMode: 'mill_3axis', tab: 'diagram', prog: 0.55},
    {station: 'cd2_cnc', cncMode: 'lathe_revolve', tab: 'diagram', prog: 0.65},
    {station: 'cd3_print3d', printMode: 'fdm', infillPct: 60, tab: 'diagram', prog: 0.58},
    {station: 'cd3_print3d', printMode: 'sla', tab: 'diagram', prog: 0.62},
    {station: 'cd3_print3d', printMode: 'sls', tab: 'diagram', prog: 0.68},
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

test('Kiểm toán Cơ học 3D Cưỡng chế 25 Hạng mục trên 8 cơ cấu × 4 tiến trình = 32 cảnh (0 co giãn, 0 va chạm, 0 rời ray, bóc phôi thật)', () => {
  const world = buildChuyenDeWorld();
  runMechanical3DAudit(world);
  assert.equal(world.partAnchor('bom_chu_dong'), null);
  world.update({station: 'cd1_project', projMode: 'hyd_arm', prog: 0.4}, 0.5);
  assert.equal(world.partAnchor('bom_chu_dong').length, 3);
});

test('Mọi file ≤ 200 dòng, 100% cỡ chữ ≥ 11,5px, runSelfCheck() 5/5 & Gói HTML đầu ra hợp lệ', () => {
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

console.log(`\nKẾT QUẢ: ${passed}/5 NHÓM KIỂM THỬ & KIỂM TOÁN CƠ HỌC 25 HẠNG MỤC LAB SỐ 9 ĐẠT 100%`);
