#!/usr/bin/env node
// Bộ kiểm thử tự động & kiểm toán cơ học 3D Động cơ xăng 4 kì (Honda Wave Alpha 110 · v2026-26).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {E, VCT, cm3, vbc, vol, fromTDC, pressure, liftIn, liftEx, strokeIdx, cycleWork, otto, pistonSpeed, pinDist, coTiaLua} from './kin.js';
import {YC} from './engine.js';
import {getEngineCallouts} from './callouts3d.js';
import {UNITS, ORDER} from './cum.js';
import {runEngineSelfCheck} from './lecture_data.js';
import {runEngineMechanical3DAudit} from './audit_mech_engine.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..', '..');
let passed = 0;
const suite = (name, fn) => { fn(); passed++; console.log(`  ✅ [PASS] ${name}`); };

console.log('=== KIỂM THỬ TỰ ĐỘNG & KIỂM TOÁN 3D: ĐỘNG CƠ XĂNG 4 KÌ (HONDA WAVE ALPHA 110 · v2026-26) ===');

suite('1. Thông số hình học xi-lanh & hành trình ĐCT - ĐCD chuẩn SGK', () => {
  assert.ok(Math.abs(cm3(VCT) - 109.17) < 0.1);
  assert.ok(Math.abs(fromTDC(0)) < 1e-9 && Math.abs(fromTDC(180) - E.S) < 1e-9);
  assert.ok(Math.abs(vol(0, 9) - 1) < 1e-12 && Math.abs(vol(180, 9) - 9) < 1e-12);
  assert.ok(Math.abs(cm3(vbc(9)) - cm3(VCT) / 8) < 1e-6);
});

suite('2. Chu trình 4 kì 720° & quy luật đóng mở xupap (Lí thuyết vs Thực tế)', () => {
  assert.deepEqual([10, 200, 400, 600].map(strokeIdx), [0, 1, 2, 3]);
  assert.ok(liftIn(90, false) > 0.99 && liftEx(90, false) === 0);
  assert.equal(liftIn(270, false) + liftEx(270, false), 0);
  assert.equal(liftIn(450, false) + liftEx(450, false), 0);
  assert.ok(liftIn(0, true) > 0 && liftEx(0, true) > 0);
});

suite('3. Nhiệt động lực học chu trình Otto, công chỉ thị p-V & tắt bugi', () => {
  const normal = cycleWork({eps: 9, spark: true}), highEps = cycleWork({eps: 11, spark: true}), noSpark = cycleWork({eps: 9, spark: false});
  assert.ok(normal.W > 50 && normal.imep > 5 && highEps.W > normal.W && otto(11) > otto(9) && noSpark.W <= 0.5);
  assert.ok(pressure(372, {eps: 9, spark: true}) > pressure(360, {eps: 9, spark: false}) * 2.5);
  assert.ok(Math.abs(pistonSpeed(6000) - 2 * E.S * 100) < 1e-9);
});

suite('3b. Nhãn bám đúng chi tiết, tia lửa một mốc duy nhất, kích nổ sinh sóng áp suất sau khi đánh lửa', () => {
  const goi = (S) => getEngineCallouts({psi: 0, rpm: 20, eps: 9, spark: true, real: false, play: true, step: 0, goc: 'whole', ...S}).items;
  for (let psi = 0; psi < 720; psi += 30) {
    const it = goi({psi}), p = it.find((x) => x.part === 'pitong').pos[1], k = it.find((x) => x.part === 'khuyu').pos[1];
    const dinh = YC + pinDist(psi) + E.ch;
    assert.ok(p < dinh && p > dinh - 0.04 && p > k + 0.05, `nhãn pít-tông lệch tại ${psi}°`);
  }
  for (const s of ['crank', 'valve', 'fuel', 'ign', 'cool', 'lube', 'start']) assert.ok(goi({sys: s}).length >= 1 && goi({sys: s}).length < 6, `nhãn hệ ${s}`);
  assert.ok(coTiaLua(355) && !coTiaLua(340) && !coTiaLua(370) && !coTiaLua(355, false));
  const f = (a, knock) => pressure(a, {eps: 9, spark: true, knock}); let lech = 0;
  for (let a = 0; a < 720; a++) { if (a <= 366 || a >= 440) assert.equal(f(a, true), f(a, false)); else lech = Math.max(lech, Math.abs(f(a, true) - f(a, false))); }
  assert.ok(lech > 3, 'kích nổ phải làm áp suất dao động thấy được');
  assert.ok(!fs.readFileSync(path.join(HERE, 'callouts3d.js'), 'utf8').includes('trước ĐCT!'));
});

suite('4. Đồ thị phụ thuộc lắp ráp 15 cụm & Kiểm toán Cơ học 3D (Cam–Cò mổ–Xupap, Thìa dầu, Bánh răng đề, Box3=0,000m)', () => {
  assert.equal(UNITS.length, 15);
  assert.equal(ORDER.length, 15);
  const seen = new Set();
  for (const id of ORDER) {
    const u = UNITS.find((x) => x.id === id);
    assert.ok(u, `Thiếu định nghĩa cụm ${id}`);
    for (const req of u.needs || []) assert.ok(seen.has(req), `Thứ tự chuẩn ORDER lắp ${id} trước ${req}`);
    seen.add(id);
  }
  runEngineMechanical3DAudit();
});

suite('5. Mọi file nguồn <= 200 dòng, cỡ chữ >= 11,5px, runEngineSelfCheck() 6/6 & Gói HTML chuẩn MASTER.md', () => {
  const self = runEngineSelfCheck();
  assert.equal(self.pass, self.total);
  for (const f of fs.readdirSync(HERE)) {
    if (!f.endsWith('.js') && !f.endsWith('.mjs')) continue;
    const s = fs.readFileSync(path.join(HERE, f), 'utf8');
    const lines = s.split(/\r?\n/).length;
    assert.ok(lines <= 200, `File ${f} vượt giới hạn 200 dòng: ${lines} dòng`);
    const small = [...s.matchAll(/font-size[=:]\s*["']?([\d.]+)/g)].filter((m) => parseFloat(m[1]) < 11.5);
    assert.equal(small.length, 0, `File ${f} có chữ < 11.5px: ${small.map((x) => x[0])}`);
  }
  const mods = ['wave_audio.js', 'studio_css.js', 'callouts3d.js', 'engine_stage.js', 'engine_panel.js', 'charts_hud.js'];
  for (const m of mods) assert.ok(fs.existsSync(path.join(HERE, m)), `Thiếu mô-đun ${m}`);
  const htmlPath = path.join(REPO, 'cong-nghe', 'dong-co-4-ki', 'index.html');
  const html = fs.readFileSync(htmlPath, 'utf8');
  assert.ok(html.includes('<!--BG-TOKENS:start-->') && html.includes('<!--BG-STD:start-->') && html.includes('aria-label') && html.includes('bg-chieu') && html.includes('pause') && html.includes('vl-stage'));
});

console.log(`=== KẾT QUẢ: ${passed}/6 BỘ TEST & KIỂM TOÁN 3D ĐỘNG CƠ 4 KÌ ĐẠT 100% ===`);
