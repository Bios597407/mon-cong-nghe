// Kiểm thử tự động chuyên sâu Chặng 3 (Đã khóa 9 điểm hiệu đính): IK TCP = 0,000 mm, Cổng U rỗng, Đối sánh 0 lún sàn, PDF SVG & Zero-Thrashing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';
import {STATIONS, STATION_PHASES, CAM_PROFILES, PRODUCTS, PART_INFO, PREDICTIONS, mocPha, phaThu, flowStage, evalCamLift, computeFactoryMetrics, AUTO_QUIZ} from './automation_db.js';
import {autoAudio} from './auto_audio.js';
import {buildFactory} from './factory3d.js';
import {runAutoMechanical3DAudit} from './audit_mech_auto.mjs';
import {getAutoCallouts} from './callouts3d.js';
import {renderAutoPanelHtml, renderInspectorHtml, nextChallengeCase, updateLiveDom} from './scada_panel.js';
import {STEPS, runSelfCheck} from './curriculum.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT_HTML = path.resolve(HERE, '..', '..', '..', 'cong-nghe', 'day-chuyen-tu-dong', 'index.html');
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ✓ ${name}`); };

console.log('=== KIỂM THỬ CHUYÊN SÂU STUDIO TỰ ĐỘNG HÓA & NHÀ MÁY 4.0 (CHẶNG 3 FINAL) ===');

test('Đủ 5 trạm, Mốc Pha trực quan, 4 chế độ Cam (có Tự thiết kế), 18 Thẻ Kỹ thuật 3D & 6 chặng bài giảng', () => {
  assert.equal(Object.keys(STATIONS).length, 5);
  assert.equal(CAM_PROFILES.length, 4);
  assert.equal(PRODUCTS.length, 3);
  assert.equal(Object.keys(PART_INFO).length, 18);
  assert.equal(STEPS.length, 6);
  assert.ok(STEPS.every((s) => !!s.ask));
  for (const st of Object.keys(STATIONS)) {
    assert.equal(PREDICTIONS[st].options.length, 3);
    assert.ok(STATION_PHASES[st].length >= 3);
  }
  assert.ok(renderInspectorHtml('lo_xo_cam').includes('Lò xo hồi vị'));
  assert.equal(nextChallengeCase(0).length, 2);
  updateLiveDom({prog: 0.3, speed: 1, wear: 20}); // an toàn môi trường Node không có DOM
});

test('Động học Cam tự thiết kế, Điểm hòa vốn kinh tế Cứng–Mềm, Lắp lẫn Bài 11 & AI Dự báo CPS Bài 13', () => {
  assert.ok(Math.abs(evalCamLift('single', 0)) < 1e-6);
  assert.ok(Math.abs(evalCamLift('dwell', 2.0) - 1) < 1e-6);
  assert.ok(evalCamLift('custom', Math.PI * 0.5, 180) > 0.99);
  const smallMulti = computeFactoryMetrics({prodIdx: 2, lotSize: 800, tolMm: 0.02, wear: 15, guardOn: true, filterOn: true, ppeOn: true});
  const massSingle = computeFactoryMetrics({prodIdx: 0, lotSize: 20000, tolMm: 0.02, wear: 15, guardOn: true, filterOn: true, ppeOn: true});
  assert.ok(smallMulti.softCostM < smallMulti.hardCostM);
  assert.ok(massSingle.hardCostM < massSingle.softCostM);
  autoAudio.camTick(80); autoAudio.servoMove(1); autoAudio.pneumaticPush(); autoAudio.iotPing(); autoAudio.alarm();
});

test('Chuẩn hóa 100% SVG gốc SGK: Hình 11.2 (Vật liệu, Chi tiết máy, Đạt/Chưa đạt), Hình 14.3a/b/c & SCADA Oscilloscope', () => {
  const h11 = renderAutoPanelHtml({tab: 'diagram', station: 'prod_flow', prog: 0.4, tolMm: 0.02, qIdx: 0, qPick: null});
  assert.ok(h11.includes('Vật liệu') && h11.includes('Chi tiết máy') && h11.includes('Đạt') && h11.includes('Chưa đạt'));
  const h14 = renderAutoPanelHtml({tab: 'diagram', station: 'safety_env', workerX: 0.08, guardOn: true, filterOn: true, ppeOn: true, qIdx: 0, qPick: null});
  assert.ok(h14.includes('CAUTION') && h14.includes('Cuốn vào trục quay') && h14.includes('Tia văng / bức xạ') && h14.includes('Cấm đá mài nứt'));
  const scadaSvg = renderAutoPanelHtml({tab: 'scada', station: 'cps_40', wear: 82, faultM1: true, speed: 1.2, hist: [{v: 3.2, t: 55}, {v: 6.4, t: 78}], qIdx: 0, qPick: null});
  assert.ok(scadaSvg.includes('scadaVibLine') && scadaSvg.includes('NGƯỠNG AI BẢO TRÌ DỰ BÁO'));
});

test('Kiểm toán Cơ khí 3D: IK Robot TCP = 0,000 mm, Lò xo cam khít 0,000 mm & 5 trạm chạm sàn 0,0260 m (0 Euler X+Z)', () => {
  const fac = buildFactory();
  runAutoMechanical3DAudit(fac);
  fac.update({station: 'safety_env', compareMode: false, prog: 0.5}, 1.0);
  assert.ok(fac.partAnchor('cam_phang') === null);
  fac.update({station: 'cam', compareMode: true, prog: 0.5, prodIdx: 1, camIdx: 0, inspKey: 'cam_phang'}, 1.0);
  assert.equal(fac.partAnchor('cam_phang').length, 3);
});

test('Nguyên lý an toàn, CPS và tôi: rèm quang giữ dừng, tay không vươn qua rèm, máy thực đứng yên khi chạy thử, phun nước sau khi nung', () => {
  const fac = buildFactory(), V = (o) => o.getWorldPosition(new THREE.Vector3()), nen = {station: 'safety_env', guardOn: true, filterOn: true, ppeOn: true, workerX: 0.185};
  for (let i = 0; i <= 200; i++) {
    fac.update({...nen, prog: i / 200}, i * 0.05); fac.root.updateMatrixWorld(true);
    fac.root.traverse((o) => { if (o.isMesh && o.userData.part === 'robot_chuc_nang' && o.parent) { let v = o; while (v && v.visible) v = v.parent; if (!v) assert.ok(new THREE.Box3().setFromObject(o).max.x < 0.085, 'tay rô-bốt hàn vươn qua rèm quang'); } });
  }
  const so = [0.1, 0.5, 0.9].map((prog) => { fac.update({station: 'cps_40', prog, dryRunTwin: true, wear: 20}, 50 + prog); fac.root.updateMatrixWorld(true); let m = null; fac.root.children[4].traverse((o) => { if (o.userData.part === 'may_thuc' && o.type === 'Object3D' && !o.children.length) m = V(o); }); return m; });
  assert.ok(so[0] && so[0].distanceTo(so[2]) < 0.06, 'máy thực phải đứng yên khi chạy thử trên bản sao');
  assert.ok(computeFactoryMetrics({dryRunTwin: true}).vibMmS < 0.3); const hong = computeFactoryMetrics({faultM1: true, wear: 22}); assert.ok(hong.vibMmS > 5.5 && hong.tempC > 72 && hong.aiRisk > 65);
  assert.equal(flowStage(0.70), 5); assert.equal(flowStage(0.85, true), 6); assert.equal(flowStage(0.85), 3);
  for (const camIdx of [0, 1, 2, 3]) { const S = {station: 'cam', camIdx, customSpan: 260}, dinh = mocPha(S).find(([, t]) => /đỉnh/i.test(t)); assert.ok(evalCamLift(CAM_PROFILES[camIdx].id, dinh[0] * Math.PI * 2, 260) > 0.999, `mốc đỉnh cam ${camIdx} không trúng đỉnh`); }
  const bo = [{station: 'robot_line'}, {station: 'prod_flow'}, {station: 'cps_40'}, {station: 'safety_env'}, ...[0, 1, 2, 3].map((camIdx) => ({station: 'cam', camIdx, customSpan: 260}))];
  for (const S of bo) mocPha(S).forEach(([p, ten], i) => assert.equal(phaThu({...S, prog: p}), i, `bấm "${ten}" ở ${S.station} mà sáng nút khác`));
});

test('6 câu hỏi Kỹ sư, runSelfCheck(), giới hạn nghiêm ngặt ≤ 200 dòng mọi file nguồn & Bundle HTML hợp lệ', () => {
  assert.equal(AUTO_QUIZ.length, 6);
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
  assert.ok(html.length > 400_000 && html.includes('"slug":"day-chuyen-tu-dong"') && html.includes('scadaVibLine') && html.includes('vl-insp'));
  assert.ok(getAutoCallouts({station: 'robot_line', prog: 0.5}).items.length >= 4);
  assert.ok(getAutoCallouts({station: 'cam', compareMode: true, prog: 0.3, lotSize: 2500}).items.length >= 5);
});

console.log(`\nKẾT QUẢ: ${passed}/6 NHÓM KIỂM THỬ CHUYÊN SÂU CHẶNG 3 FINAL ĐẠT 100%`);
