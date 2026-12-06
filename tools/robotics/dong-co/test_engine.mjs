#!/usr/bin/env node
// Bộ kiểm thử tự động Động cơ xăng 4 kì: Động học trục khuỷu - thanh truyền, chu trình nhiệt Otto p-V,
// phối khí xupap lí thuyết vs thực tế, và kiểm toán gói HTML độc lập chuẩn MASTER.md.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {E, VCT, cm3, vbc, vol, fromTDC, pressure, liftIn, liftEx, strokeIdx, cycleWork, otto, pistonSpeed} from './kin.js';
import {UNITS, ORDER} from './cum.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..', '..');
let passed = 0;
const suite = (name, fn) => { fn(); passed++; console.log(`  ✅ [PASS] ${name}`); };

console.log('=== KIỂM THỬ TỰ ĐỘNG: ĐỘNG CƠ XĂNG 4 KÌ (HONDA WAVE ALPHA 110) ===');

suite('1. Thông số hình học xi-lanh & hành trình ĐCT - ĐCD chuẩn SGK', () => {
  assert.ok(Math.abs(cm3(VCT) - 109.17) < 0.1, `Vct=${cm3(VCT)} cm³ phải xấp xỉ 109,2 cm³`);
  assert.ok(Math.abs(fromTDC(0)) < 1e-9, 'Tại ψ = 0° (ĐCT) khoảng cách từ ĐCT phải bằng 0 mm');
  assert.ok(Math.abs(fromTDC(180) - E.S) < 1e-9, 'Tại ψ = 180° (ĐCD) khoảng cách phải bằng đúng hành trình S = 55,6 mm');
  assert.ok(Math.abs(vol(0, 9) - 1) < 1e-12, 'Tại ĐCT thể tích chuẩn hóa V/Vbc = 1');
  assert.ok(Math.abs(vol(180, 9) - 9) < 1e-12, 'Tại ĐCD thể tích chuẩn hóa V/Vbc = ε = 9');
  assert.ok(Math.abs(cm3(vbc(9)) - cm3(VCT) / 8) < 1e-6);
});

suite('2. Chu trình 4 kì 720° & quy luật đóng mở xupap (Lí thuyết vs Thực tế)', () => {
  assert.equal(strokeIdx(10), 0);
  assert.equal(strokeIdx(200), 1);
  assert.equal(strokeIdx(400), 2);
  assert.equal(strokeIdx(600), 3);
  assert.ok(liftIn(90, false) > 0.99 && liftEx(90, false) === 0, 'Kì nạp lí thuyết: nạp mở cực đại ở 90°, thải đóng');
  assert.equal(liftIn(270, false) + liftEx(270, false), 0, 'Kì nén lí thuyết: cả hai xupap đóng kín');
  assert.equal(liftIn(450, false) + liftEx(450, false), 0, 'Kì cháy dãn nở lí thuyết: cả hai xupap đóng kín');
  assert.ok(liftIn(0, true) > 0 && liftEx(0, true) > 0, 'Pha phối khí thực tế có góc trùng điệp tại ĐCT cuối thải - đầu nạp');
});

suite('3. Nhiệt động lực học chu trình Otto, công chỉ thị p-V & tắt bugi', () => {
  const normal = cycleWork({eps: 9, spark: true});
  const highEps = cycleWork({eps: 11, spark: true});
  const noSpark = cycleWork({eps: 9, spark: false});
  assert.ok(normal.W > 50 && normal.imep > 5, `Công chu trình khi bật bugi phải dương (W=${normal.W.toFixed(1)} J)`);
  assert.ok(highEps.W > normal.W && otto(11) > otto(9), 'Tăng tỉ số nén ε làm tăng hiệu suất lí thuyết Otto và công chu trình');
  assert.ok(noSpark.W <= 0.5, `Tắt bugi không sinh công cháy dãn nở (W=${noSpark.W.toFixed(2)} J)`);
  assert.ok(pressure(372, {eps: 9, spark: true}) > pressure(360, {eps: 9, spark: false}) * 2.5, 'Áp suất đỉnh sau đánh lửa tăng vọt');
  assert.ok(Math.abs(pistonSpeed(6000) - 2 * E.S * 100) < 1e-9);
});

suite('4. Đồ thị phụ thuộc lắp ráp 15 cụm chi tiết không chu trình & đủ điều kiện biên', () => {
  assert.equal(UNITS.length, 15);
  assert.equal(ORDER.length, 15);
  const seen = new Set();
  for (const id of ORDER) {
    const u = UNITS.find((x) => x.id === id);
    assert.ok(u, `Thiếu định nghĩa cụm ${id}`);
    for (const req of u.needs || []) assert.ok(seen.has(req), `Thứ tự chuẩn ORDER lắp ${id} trước ${req}`);
    seen.add(id);
  }
});

suite('5. Kiểm toán gói HTML xuất bản (BG-TOKENS, không link chết 404, chuẩn Accessibility)', () => {
  const htmlPath = path.join(REPO, 'cong-nghe', 'dong-co-4-ki', 'index.html');
  const html = fs.readFileSync(htmlPath, 'utf8');
  assert.ok(html.includes('<!--BG-TOKENS:start-->') && html.includes('<!--BG-TOKENS:end-->'), 'Phải giữ nguyên khối BG-TOKENS');
  assert.ok(html.includes('<!--BG-STD:start-->') && html.includes('<!--BG-STD:end-->'), 'Phải giữ nguyên khối BG-STD');
  assert.ok(!html.includes('robotics/ur5e/'), 'Đã xóa sạch link chết 404 robotics/ur5e/');
  assert.ok(!html.includes('legacy-ext-host.github.io'), 'Đã cập nhật canonical domain về kho MÔN CÔNG NGHỆ');
  assert.ok(html.includes('aria-label') && html.includes('bg-chieu'), 'Có aria-label cho Canvas và đồng bộ Chế độ Máy chiếu bg-chieu');
  assert.ok(html.includes('pause'), 'Có nút tạm dừng và thanh quay tay trục khuỷu 720°');
});

console.log(`=== KẾT QUẢ: ${passed}/5 BỘ TEST ĐỘNG CƠ 4 KÌ ĐẠT 100% ===`);
