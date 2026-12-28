// Kiểm thử tự động toàn diện Chặng 1 Final (Khóa đủ 18 điểm đại tu: 12 mẫu SGK, Box3 = 0,000 mm, 0 lộ Giám định Mù, Tách Material, Cây H3.2–5.2).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';
import {MATERIALS, BY_ID, GROUPS} from './materials_db.js';
import {tensilePhases} from './physics.js';
import {gianThat} from './physics.js';
import {X_MAX} from './diagrams_mat.js';
import {STATION_PHASES, PART_INFO, PREDICTIONS, CHALLENGES, CLASSROOM_CASES} from './part_info_db.js';
import {tensileState, buildStressCurve, forgeState, castState, corrosionState, smartBendState, probeMystery, evaluateChoice} from './physics.js';
import {MYSTERY_POOL, audio, createMysteryCase, runMysteryProbe, checkMysteryGuess} from './forensics_audio.js';
import {buildLab, anchorOf} from './lab3d.js';
import {runMaterialMechanical3DAudit} from './audit_mech_mat.mjs';
import {getMaterialCallouts} from './callouts3d.js';
import {renderAnalysisHtml, renderInspectorHtml, updateLiveMatDom} from './analysis_panel.js';
import {STEPS, runSelfCheck} from './curriculum.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT_HTML = path.resolve(HERE, '..', '..', '..', 'cong-nghe', 'vat-lieu-co-khi', 'index.html');
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ✓ ${name}`); };

console.log('=== KIỂM THỬ CHUYÊN SÂU 18 ĐIỂM STUDIO VẬT LIỆU CƠ KHÍ (CHẶNG 1 FINAL) ===');

test('Đủ 12 vật liệu chuẩn 2 SGK (Đồng, Nano CNT, tách Nhựa dẻo / Nhựa rắn / Cao su), HB/HRC/HV, σbn & 6/6 ask', () => {
  assert.equal(MATERIALS.length, 12);
  assert.ok(BY_ID.hop_kim_dong && BY_ID.nano_cnt && BY_ID.nhua_nhiet_deo && BY_ID.nhua_nhiet_ran && BY_ID.cao_su);
  assert.equal(BY_ID.nhua_nhiet_ran.Tmelt, null, 'Nhựa nhiệt rắn KHÔNG có nhiệt độ nóng chảy');
  assert.ok(BY_ID.gang_xam.sigmaComp >= 600 && BY_ID.gang_xam.hardness.includes('HB'));
  assert.equal(STEPS.length, 6);
  assert.ok(STEPS.every((s) => !!s.ask), 'Cả 6/6 chặng đều phải có câu hỏi ask cho BGShell');
  assert.equal(CHALLENGES.length, 8);
  assert.equal(CLASSROOM_CASES.length, 4);
  for (const st of ['tensile', 'forge', 'cast', 'corrode', 'smart']) {
    assert.equal(PREDICTIONS[st].options.length, 3);
    assert.ok(STATION_PHASES[st].length >= 3);
  }
  assert.ok(Object.keys(GROUPS).length === 5 && Object.keys(PART_INFO).length >= 11);
});

test('Cơ học chuẩn: Đóng băng chiều dài sau đứt, Cao su giãn 750%, Nhựa dẻo tái chế vs Nhựa rắn hóa than, Nitinol H6.5', () => {
  const g1 = tensileState(BY_ID.gang_xam, 0.05, 25), g2 = tensileState(BY_ID.gang_xam, 0.22, 25);
  assert.ok(g1.broken && g2.broken && Math.abs(g1.effEps - g2.effEps) < 1e-9, 'Sau khi đứt, biến dạng dư effEps phải đóng băng không giãn thêm');
  const rub = tensileState(BY_ID.cao_su, 0.24, 25);
  assert.ok(!rub.broken && Math.abs(rub.dispPct - 750) < 1e-6);
  assert.ok(castState(BY_ID.nhua_nhiet_deo, 0.95, 210).recyclable && !castState(BY_ID.nhua_nhiet_ran, 0.95, 250).recyclable && !castState(BY_ID.cao_su, 0.95, 240).recyclable);
  assert.ok(forgeState(BY_ID.cao_su, 0.5, 25).shattered === false && forgeState(BY_ID.nhua_nhiet_ran, 0.6, 25).shattered === true);
  assert.ok(!smartBendState(BY_ID.fgm, 0.8, 80).recovered && smartBendState(BY_ID.nitinol, 0.85, 76).recovered, 'Chỉ Nitinol hồi hình, FGM thì không');
  assert.ok(!castState(BY_ID.nhua_nhiet_ran, 0.95, 235).charred && castState(BY_ID.nhua_nhiet_ran, 0.95, 330).charred, 'Nhựa nhiệt rắn chỉ hóa than khi quá 320 °C');
  assert.ok(castState(BY_ID.nhua_nhiet_deo, 0.95, 150).fill === 0 && castState(BY_ID.nhua_nhiet_deo, 0.95, 235).fill > 0.8, 'PA chưa tới 220 °C thì chưa chảy');
  // Nút giai đoạn phải đúng với từng vật liệu; ống nano, FGM, gang, composite, nhựa rắn không được báo thắt cổ
  for (const m of MATERIALS.filter((x) => !x.isRubber)) {
    const ph = tensilePhases(m), at = (i) => tensileState(m, ph[i][0] * 0.24, 25);
    assert.match(at(0).phase, /Đàn hồi/, m.id);
    if (ph.length === 4) { assert.ok(Math.abs(at(2).sigma - m.sigmaU) < m.sigmaU * 0.01, `${m.id}: nút Đỉnh bền phải ở đúng đỉnh`); assert.match(at(3).phase, /Thắt cổ/, m.id); assert.ok(!at(3).broken); }
    else { assert.ok(!at(1).broken && at(2).broken && /không thắt cổ/.test(at(2).phase), m.id); }
  }
  // Độ giãn không được nhảy số lúc đứt: ngay trước khi đứt và sau khi đứt phải khớp nhau
  for (const m of MATERIALS.filter((x) => !x.isRubber)) assert.ok(Math.abs(tensileState(m, m.epsBreak).dispPct - tensileState(m, m.epsBreak + 0.002).dispPct) < 0.05, m.id);
  // Cạnh cao su (thang 750%), thép C45 đứt ở 16% phải nằm sát trục đứng, không được vẽ như giãn 500%
  assert.ok(gianThat(BY_ID.cao_su, 0.24) === 7.5 && X_MAX(BY_ID.thep_c45) === 0.24 && X_MAX(BY_ID.thep_c45, BY_ID.hop_kim_dong) === 0.48 && gianThat(BY_ID.thep_c45, 0.16) / X_MAX(BY_ID.cao_su) < 0.03);
  for (const id of ['gang_xam', 'nano_cnt', 'fgm', 'composite', 'nhua_nhiet_ran']) assert.equal(tensilePhases(BY_ID[id]).length, 3, id);
  for (const m of MATERIALS.filter((x) => !x.isRubber)) assert.ok(tensileState(m, tensilePhases(m)[0][0] * 0.24, 25).phase.match(/Đàn hồi/), `Nút Đàn hồi phải còn trong vùng đàn hồi: ${m.id}`);
  const nguoi = (id) => renderAnalysisHtml({tab: 'bench_cd', matId: id, mystery: false, mCase: createMysteryCase(0)});
  assert.ok(/gãy giòn/.test(nguoi('gang_xam').split('</div>')[1]) || nguoi('gang_xam').includes('gãy giòn đột ngột'));
  assert.ok(!nguoi('hop_kim_dong').includes('gãy giòn đột ngột') && nguoi('hop_kim_dong').includes('Uốn dẻo êm'), 'Đồng thau không được báo gãy giòn');
  for (const m of MATERIALS) assert.ok(buildStressCurve(m, 25, 48).every(([e, s]) => Number.isFinite(e) && Number.isFinite(s) && s >= 0));
});

test('Phòng Giám định Mù 9 mẫu: Phân biệt duy nhất 100% & TUYỆT ĐỐI KHÔNG LỘ TÊN trên mọi Tab và Inspector 3D', () => {
  const sigs = new Set();
  for (const id of MYSTERY_POOL) {
    const m = BY_ID[id];
    sigs.add(['magnet', 'led', 'scale', 'hammer_heat'].map((t) => probeMystery(m, t).text).join('|'));
  }
  assert.equal(sigs.size, MYSTERY_POOL.length, 'Mỗi mẫu trong MYSTERY_POOL phải có bộ 4 manh mối phân biệt duy nhất');
  const mc = createMysteryCase(0); // gang_xam
  for (const tab of ['curve', 'tree', 'micro', 'radar', 'sheet']) {
    const h = renderAnalysisHtml({tab, matId: mc.secretId, mystery: true, compareId: 'thep_c45', twin: false, pinned: [], station: 'tensile', prog: 0.5, tempC: 25, chalIdx: 0, chalPick: null, mCase: mc});
    assert.ok(!h.includes(BY_ID[mc.secretId].name), `Tab ${tab} bị lộ tên mẫu bí ẩn!`);
  }
  const insp = renderInspectorHtml({inspKey: 'rig_a', mystery: true, mCase: mc, matId: mc.secretId});
  assert.ok(insp.includes('Mẫu Ẩn Danh') && !insp.includes(BY_ID[mc.secretId].name));
  for (const st of ['tensile', 'forge', 'cast', 'corrode', 'smart']) {
    const co = getMaterialCallouts({station: st, matId: mc.secretId, compareId: 'thep_c45', twin: true, mystery: true, prog: 0.5, tempC: 75, mCase: mc});
    const dump = JSON.stringify(co);
    assert.ok(!dump.includes(BY_ID[mc.secretId].name) && !dump.includes(BY_ID[mc.secretId].short), `Callout ${st} lộ tên mẫu Giám định Mù!`);
  }
  runMysteryProbe(mc, 'magnet');
  assert.ok(checkMysteryGuess(mc, mc.secretId).ok);
  audio.snap(true); audio.hammer(BY_ID.hop_kim_dong); audio.recover(); audio.alarm();
  updateLiveMatDom({prog: 0.4, station: 'tensile', tempC: 25}, BY_ID.thep_c45);
});

test('Đầy đủ 6 Tab: Đồ thị 2 chấm A/B + Auto-Scale 80 MPa, Cây phân loại H3.2–5.2 & 12 Kim tương 500×', () => {
  const curveTwin = renderAnalysisHtml({tab: 'curve', matId: 'cao_su', compareId: 'nhua_nhiet_deo', zoomSoft: true, twin: true, mystery: false, pinned: [], station: 'tensile', prog: 0.5, tempC: 25, chalIdx: 0, mCase: createMysteryCase(0)});
  assert.ok(curveTwin.includes('dotCurveA') && curveTwin.includes('dotCurveB') && curveTwin.includes('data-maxs="80"'));
  const treeSvg = renderAnalysisHtml({tab: 'tree', matId: 'hop_kim_dong', compareId: 'nano_cnt', twin: true, mystery: false, mCase: createMysteryCase(0)});
  assert.ok(treeSvg.includes('Hình 3.2 tr.19') && treeSvg.includes('data-mat="hop_kim_dong"') && treeSvg.includes('data-mat="nano_cnt"'));
  for (const m of MATERIALS) {
    const micro = renderAnalysisHtml({tab: 'micro', matId: m.id, mystery: false, compareId: 'thep_c45', twin: false, pinned: [], station: 'smart', prog: 0.5, tempC: 75, mCase: createMysteryCase(0)});
    assert.ok(micro.includes(m.name.replace(/&/g, '&amp;')));
  }
});

test('Kiểm toán Hình học 3D Box3 = 0,000 mm: 5 trạm, 0 khe hở mẫu kéo, Không nhiễm đen ngọn lửa & Kệ 12 mẫu', () => {
  const lab = buildLab();
  runMaterialMechanical3DAudit(lab);
  assert.equal(anchorOf('tensile', 'hop_kim_dong', true).length, 3);
});

test('8 bài toán Kỹ sư, runSelfCheck(), giới hạn nghiêm ngặt ≤ 200 dòng mọi file nguồn & Bundle HTML hợp lệ', () => {
  assert.ok(CHALLENGES.every((c) => evaluateChoice(c, c.best).ok && !evaluateChoice(c, c.best === 'gang_xam' ? 'thep_c45' : 'gang_xam').ok));
  const self = runSelfCheck();
  assert.equal(self.pass, self.total);
  for (const f of fs.readdirSync(HERE).filter((x) => /\.(js|mjs)$/.test(x))) {
    const src = fs.readFileSync(path.join(HERE, f), 'utf8'), lines = src.split(/\r?\n/).length;
    assert.ok(lines <= 200, `${f} vượt 200 dòng (${lines})`);
    const small = [...src.matchAll(/(?:font-size|font)\s*[:=]["']?\s*([0-9.]+)\s*(?:px)?/g)].filter((m) => parseFloat(m[1]) < 11.5);
    assert.equal(small.length, 0, `${f} có font-size < 11.5px`);
  }
  assert.ok(fs.existsSync(OUT_HTML));
  const html = fs.readFileSync(OUT_HTML, 'utf8');
  assert.ok(html.length > 400_000 && html.includes('"slug":"vat-lieu-co-khi"') && html.includes('dotCurveB') && html.includes('vl-insp'));
});

console.log(`\nKẾT QUẢ: ${passed}/6 NHÓM KIỂM THỬ CHUYÊN SÂU 18 ĐIỂM CHẶNG 1 ĐẠT 100%`);
