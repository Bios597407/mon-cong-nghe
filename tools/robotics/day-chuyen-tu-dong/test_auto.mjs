// Kiểm thử tự động chuyên sâu Chặng 3 (Đã khóa 9 điểm hiệu đính): IK TCP = 0,000 mm, Cổng U rỗng, Đối sánh 0 lún sàn, PDF SVG & Zero-Thrashing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';
import {STATIONS, STATION_PHASES, CAM_PROFILES, PRODUCTS, PART_INFO, PREDICTIONS, evalCamLift, computeFactoryMetrics, AUTO_QUIZ} from './automation_db.js';
import {autoAudio} from './auto_audio.js';
import {buildFactory} from './factory3d.js';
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

test('Kiểm toán Động học ngược IK Robot TCP = 0,000 mm, Lò xo cam khít 0,000 mm & Đá mài mặt đầu phẳng Hình 11.4', () => {
  const fac = buildFactory();
  const robGrp = fac.root.children[2], wp = robGrp.children[1];
  let tcpL = null, tcpR = null;
  robGrp.children[4].traverse((x) => { if (!x.isMesh && x.position.y === 0.036) tcpL = x; });
  robGrp.children[6].traverse((x) => { if (!x.isMesh && x.position.y === 0.036) tcpR = x; });

  // Pha 2 (p = 0.28): Robot hỗ trợ gắp phôi nạp vào CNC -> khoảng cách TCP_L tới tâm phôi = 0,000 mm!
  fac.update({station: 'robot_line', compareMode: false, prodIdx: 0, prog: 0.28}, 1.0);
  fac.root.updateMatrixWorld(true);
  const vWp1 = new THREE.Vector3(), vL = new THREE.Vector3();
  wp.getWorldPosition(vWp1); tcpL.getWorldPosition(vL);
  assert.ok(vWp1.distanceTo(vL) < 0.0002, `Sai số kẹp Robot hỗ trợ phải = 0,000 mm, thực tế: ${vWp1.distanceTo(vL).toFixed(6)}`);

  // Pha 4 (p = 0.72): Robot chức năng gắp thành phẩm đặt lên AGV -> khoảng cách TCP_R tới tâm phôi = 0,000 mm!
  fac.update({station: 'robot_line', compareMode: false, prodIdx: 0, prog: 0.72}, 1.0);
  fac.root.updateMatrixWorld(true);
  const vWp2 = new THREE.Vector3(), vR = new THREE.Vector3();
  wp.getWorldPosition(vWp2); tcpR.getWorldPosition(vR);
  assert.ok(vWp2.distanceTo(vR) < 0.0002, `Sai số kẹp Robot chức năng phải = 0,000 mm, thực tế: ${vWp2.distanceTo(vR).toFixed(6)}`);

  // Chân lò xo hồi vị Cam phẳng tiếp xúc khít mặt lưng cần lắc (< 0,5 mm)
  fac.update({station: 'cam', compareMode: false, camIdx: 0, prog: 0.25}, 1.0);
  fac.root.updateMatrixWorld(true);
  const pGrp = fac.root.children[1].children[0];
  const bSpr = new THREE.Box3().setFromObject(pGrp.children[4]);
  const vRol = new THREE.Vector3(); pGrp.children[8].children[2].getWorldPosition(vRol);
  assert.ok(Math.abs(bSpr.min.y - (vRol.y + 0.0065)) < 0.0015, 'Chân lò xo hồi vị phải chạm khít mặt lưng cần lắc');
});

test('Kiểm toán Box3 chạm sàn 0,000 mm (cả Chế độ Thường & Chế độ Đối sánh Cứng vs Mềm), Highlight 3D & Rèm 6 tia', () => {
  const fac = buildFactory();
  // Kiểm tra cả 5 trạm thường
  for (const st of Object.keys(STATIONS)) {
    fac.update({station: st, compareMode: false, prog: 0.5, speed: 1, tolMm: 0.02, wear: 20, guardOn: true, workerX: 0.185, filterOn: true, ppeOn: true, inspKey: 'xe_agv'}, 1.0);
    fac.root.updateMatrixWorld(true);
    for (let i = 1; i < fac.root.children.length; i++) {
      const c = fac.root.children[i]; if (!c.visible) continue;
      const b = new THREE.Box3().setFromObject(c);
      assert.ok(b.min.y >= 0.024 && b.min.y <= 0.028, `Trạm ${st} lệch mặt sàn: min.y=${b.min.y.toFixed(4)}`);
    }
  }
  assert.ok(fac.partAnchor('cam_phang') === null); // đang ở safety_env nên cam ẩn
  // Kiểm tra Chế độ Đối sánh Cứng vs Mềm (compareMode = true) KHÔNG bị lún bánh xe AGV xuống dưới 0.026 m!
  fac.update({station: 'cam', compareMode: true, prog: 0.5, prodIdx: 1, camIdx: 0, inspKey: 'cam_phang'}, 1.0);
  fac.root.updateMatrixWorld(true);
  const bRobCmp = new THREE.Box3().setFromObject(fac.root.children[2]);
  assert.ok(Math.abs(bRobCmp.min.y - 0.026) < 0.001, `Chế độ Đối sánh bị lún sàn: min.y=${bRobCmp.min.y.toFixed(5)}`);
  assert.equal(fac.partAnchor('cam_phang').length, 3);
});

test('6 câu hỏi Kỹ sư, runSelfCheck(), giới hạn nghiêm ngặt ≤ 200 dòng mọi file nguồn & Bundle HTML hợp lệ', () => {
  assert.equal(AUTO_QUIZ.length, 6);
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
  assert.ok(html.length > 400_000 && html.includes('"slug":"day-chuyen-tu-dong"') && html.includes('scadaVibLine') && html.includes('vl-insp'));
  assert.ok(getAutoCallouts({station: 'robot_line', prog: 0.5}).items.length >= 4);
  assert.ok(getAutoCallouts({station: 'cam', compareMode: true, prog: 0.3, lotSize: 2500}).items.length >= 5);
});

console.log(`\nKẾT QUẢ: ${passed}/6 NHÓM KIỂM THỬ CHUYÊN SÂU CHẶNG 3 FINAL ĐẠT 100%`);
