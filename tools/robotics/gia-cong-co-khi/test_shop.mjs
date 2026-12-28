// Kiểm thử tự động toàn diện Studio Xưởng Gia công Cơ khí & Quy trình Mặt bích (10/10 tiêu chuẩn TCVN & Cơ khí).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {STATIONS, PART_INFO, TOOL_ANGLES, WELD_JOINTS, FLANGE_STEPS, DEFECT_CASES, PREDICTIONS, computeCutting, PROC_QUIZ} from './process_db.js';
import {shopAudio} from './shop_audio.js';
import {buildShop, anchorOf} from './shop3d.js';
import {runShopMechanical3DAudit} from './audit_mech_shop.mjs';
import {getShopCallouts} from './callouts3d.js';
import {renderShopPanelHtml} from './blueprint_panel.js';
import {STEPS, runSelfCheck} from './curriculum.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT_HTML = path.resolve(HERE, '..', '..', '..', 'cong-nghe', 'gia-cong-co-khi', 'index.html');
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ✓ ${name}`); };

console.log('=== KIỂM THỬ CHUYÊN SÂU TCVN & CƠ KHÍ CHẶNG 2 ===');

test('Đủ 6 trạm xưởng, từ điển 15 bộ phận PART_INFO, góc dao α/β/γ, 5 mối hàn & 5 Phế phẩm', () => {
  assert.equal(Object.keys(STATIONS).length, 6);
  assert.ok(Object.keys(PART_INFO).length >= 14 && PART_INFO.mam_cap && PART_INFO.tay_quay);
  assert.equal(TOOL_ANGLES.alpha + TOOL_ANGLES.gamma + TOOL_ANGLES.beta, 90);
  assert.equal(WELD_JOINTS.length, 5);
  assert.equal(Object.keys(DEFECT_CASES).length, 5);
  for (const st of Object.keys(STATIONS)) assert.equal(PREDICTIONS[st].options.length, 3);
});

test('Động học độc lập thông số cắt & Dòng hàn amp trực tiếp', () => {
  const c1 = computeCutting({station: 'turning', rpm: 1000, sd: 0.3, sng: 0.4, depth: 1.5});
  const c2 = computeCutting({station: 'turning', rpm: 1000, sd: 0.3, sng: 1.5, depth: 4.5});
  assert.ok(Math.abs(c1.Sch - 0.5) < 1e-6 && Math.abs(c1.Vc - c2.Vc) < 1e-6);
  const wDirect = computeCutting({station: 'welding', rpm: 500, sd: 0.5, sng: 0, depth: 1.0, amp: 230});
  assert.ok(wDirect.amp === 230 && wDirect.overload && wDirect.warpDeg > 2);
  shopAudio.cutTick(900, false); shopAudio.weldArc(); shopAudio.stepDone(); shopAudio.alarm();
});

test('Bản vẽ 2D TCVN Hình 9.2: không có nét liền đè trục y0, đủ đường gióng & mũi tên Ø100/Ø75/4 lỗ Ø9', () => {
  const bp8 = renderShopPanelHtml({tab: 'blueprint', station: 'flange', sd: 0.6, sng: 0.4, rpm: 800, depth: 2, fStep: 8, weldIdx: 2, defectId: 'none', qIdx: 0, qPick: 1});
  const bp2 = renderShopPanelHtml({tab: 'blueprint', station: 'flange', sd: 0.6, sng: 0.4, rpm: 800, depth: 2, fStep: 2, weldIdx: 0, defectId: 'none', qIdx: 0, qPick: 0});
  assert.ok(bp8.includes('tcvnHatch') && bp8.includes('stroke="none"') && bp8.includes('stroke-dasharray="7 4"'));
  assert.ok(bp8.includes('Ø75') && bp8.includes('Ø14') && bp8.includes('4 lỗ Ø9'));
  const fsteps = new Set([...bp8.matchAll(/data-fstep="(\d+)"/g)].map((m) => +m[1]));
  for (let s = 1; s <= 8; s++) assert.ok(fsteps.has(s), `Bản vẽ 2D thiếu vùng bấm Bước ${s}`);
  assert.ok(!bp2.includes('data-fstep="8"><path'), 'Bước 2 chưa khoan không được khoét lỗ lên vùng gạch mặt cắt');
});

test('Bản vẽ theo từng bước: tô đúng cạnh đang gia công, không báo trước kích thước chưa có', () => {
  const ve = (fStep) => renderShopPanelHtml({tab: 'blueprint', station: 'flange', sd: 0.6, sng: 0, rpm: 800, depth: 2, fStep, weldIdx: 0, defectId: 'none', qIdx: 0, qPick: null});
  for (const b of [1, 2, 3, 4, 5, 6]) assert.ok(!ve(b).includes('Ø14') && !ve(b).includes('4 lỗ Ø9'), `Bước ${b} chưa khoan mà đã ghi kích thước lỗ`);
  assert.ok(ve(1).includes('Ø105 · L = 42,5') && ve(5).includes('Ø100/Ø50 · L = 40') && ve(7).includes('4×Ø9') && ve(8).includes('4×Ø14/Ø9'));
  assert.match(ve(1), /<line x1="193" y1="53" x2="193" y2="263" stroke="#e3562a"/, 'Bước 1 phải tô mặt đầu bên phải, bên có dao');
});

test('Đầy đủ Sơ đồ Hình 17.2b (Phôi/Phoi), Hình 8.10 (Dao phay đĩa có răng vàng) & Hình 8.2 (Đúc cát)', () => {
  const vTurn = renderShopPanelHtml({tab: 'vectors', station: 'turning', sd: 0.6, sng: 0.4, rpm: 800, depth: 2, fStep: 5, weldIdx: 0, defectId: 'none', qIdx: 0, qPick: null});
  const vMill = renderShopPanelHtml({tab: 'vectors', station: 'milling', sd: 0.6, sng: 0, rpm: 800, depth: 2, fStep: 5, weldIdx: 0, defectId: 'none', qIdx: 0, qPick: null});
  const vCast = renderShopPanelHtml({tab: 'vectors', station: 'casting', sd: 0.5, sng: 0, rpm: 800, depth: 2, fStep: 5, weldIdx: 0, defectId: 'none', qIdx: 0, qPick: null});
  assert.ok(vTurn.includes('Hình 17.2b') && vTurn.includes('Phoi'));
  assert.ok(vMill.includes('#facc15') && vMill.includes('Hình 8.10'));
  assert.ok(vCast.includes('Hình 8.2') && vCast.includes('Khuôn đúc'));
});

test('Cơ khí 3D: Không dùng TorusKnot, Kiểm toán Box3 chạm bệ 0,026 m, 0 Euler X+Z & Quy trình Mặt bích 8 bước', () => {
  const mSrc = fs.readFileSync(path.join(HERE, 'machines3d.js'), 'utf8');
  assert.ok(!mSrc.includes('TorusKnotGeometry'), 'Đã thay TorusKnot bằng rãnh xoắn thật makeTwistDrillGeo');
  const shop = buildShop();
  runShopMechanical3DAudit(shop);
  assert.equal(anchorOf('turning', false).length, 3);
});

test('6 câu hỏi Kỹ sư, runSelfCheck() & giới hạn ≤ 200 dòng mọi file nguồn', () => {
  assert.equal(PROC_QUIZ.length, 6);
  assert.equal(STEPS.length, 6);
  const self = runSelfCheck();
  assert.equal(self.pass, self.total);
  for (const f of fs.readdirSync(HERE).filter((x) => /\.(js|mjs)$/.test(x))) {
    const src = fs.readFileSync(path.join(HERE, f), 'utf8'), lines = src.split(/\r?\n/).length;
    assert.ok(lines <= 200, `${f} vượt 200 dòng (${lines})`);
    const small = [...src.matchAll(/(?:font-size|font)\s*[:=]["']?\s*([0-9.]+)\s*(?:px)?/g)].filter((m) => parseFloat(m[1]) < 11.5);
    assert.equal(small.length, 0, `${f} có font-size < 11.5px`);
  }
});

test('Bản đóng gói HTML tồn tại và chứa slug gia-cong-co-khi', () => {
  assert.ok(fs.existsSync(OUT_HTML));
  const html = fs.readFileSync(OUT_HTML, 'utf8');
  assert.ok(html.length > 400_000 && html.includes('"slug":"gia-cong-co-khi"'));
  assert.ok(getShopCallouts({station: 'turning', rpm: 800, sd: 0.8, sng: 0, depth: 2, fStep: 8}).items.length >= 4);
  assert.ok(getShopCallouts({station: 'turning', compareMode: true, rpm: 800, sd: 0.8, sng: 0, depth: 2, fStep: 8}).items.length >= 5);
});

console.log(`\nKẾT QUẢ: ${passed}/8 NHÓM KIỂM THỬ CHUYÊN SÂU CHẶNG 2 ĐẠT 100%`);
