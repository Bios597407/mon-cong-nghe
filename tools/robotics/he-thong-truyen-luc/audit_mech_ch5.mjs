// Kiểm toán Cơ học 3D Toán học Chặng 5 — Xác minh tiếp xúc vòng chia, hành trình bi tì, đồng tốc Cardan, Hộp số 3A/3B & Dyno 6A/6B.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {computeCardanAngles, computeGearboxState, computeVehicleMetrics} from './kinematics_sim.js';
import {damRang, vongDinh} from '../kit/banh_rang.js';
import {viTriLiHop, LH} from './li_hop_loi.js';
import {DT, TI2, TI3} from './st3_gearbox3d.js';

export function runCh5Mechanical3DAudit(world) {
  const {st1, st2, st3, st4, st6} = world.stations;
  const base = {auto: true, rpm: 2400, speed: 0.5, loadPct: 60, clutchPct: 0, gear: '2', cardanDeg: 14, gradePct: 12};

  // 1. Trạm 1: 5 dòng năng lượng độc lập đúng hướng truyền cho FR, FF, RR, AWD, EV & tắt trên Moto
  const u1 = st1.group.userData;
  const checkStream = (lm, exp) => {
    world.update({...base, station: 'overview', layoutMode: lm}, 1.2, 0.05);
    const got = [u1.streamR, u1.streamF, u1.streamFF, u1.streamRR, u1.streamEV].map((s) => s.mesh.visible);
    assert.deepEqual(got, exp, `Sai luồng truyền công suất 3D tại sơ đồ ${lm}: ${got}`);
  };
  checkStream('fr', [true, false, false, false, false]);
  checkStream('ff', [false, false, true, false, false]);
  checkStream('rr', [false, false, false, true, false]);
  checkStream('awd', [true, true, false, false, false]);
  checkStream('ev', [false, false, false, false, true]);
  checkStream('moto', [false, false, false, false, false]);

  // 2. Trạm 2: Li hợp. Đóng thì ba mặt áp khít; đạp thì đĩa ma sát hở đều hai bên; phần chủ động quay cùng bánh đà; chuỗi bàn đạp – dầu – càng mở – vòng bi tì – đòn mở nối nhau thật
  const u2 = st2.group.userData, lh = u2.lh, hop3 = (o) => new THREE.Box3().setFromObject(o), gan = (a, b, e, t) => assert.ok(Math.abs(a - b) < e, `${t}: ${(a * 1000).toFixed(2)} mm khác ${(b * 1000).toFixed(2)} mm`);
  for (let pct = 0; pct <= 100; pct += 4) {
    world.update({...base, station: 'clutch', clutchPct: pct, wornDisc: false}, 1.1, 0.05); world.root.updateMatrixWorld(true);
    const v = viTriLiHop(pct), bd = hop3(lh.chuDong.children[2]), dT = hop3(lh.linL), dP = hop3(lh.dia.children[2]), e = hop3(lh.ep), vg = hop3(lh.race), vo = hop3(lh.vo);
    if (pct <= 12) { gan(dT.min.x, bd.max.x, 1e-4, 'Li hợp đóng mà đĩa ma sát chưa áp bánh đà'); gan(dP.max.x, e.min.x, 1e-4, 'Li hợp đóng mà đĩa ép chưa áp đĩa ma sát'); }
    else { gan(dT.min.x - bd.max.x, e.min.x - dP.max.x, 1e-4, 'Khe hai bên đĩa ma sát phải đều'); assert.ok(dT.min.x - bd.max.x > 0); }
    assert.ok(e.max.x < 0.011 - 0.03 && v.loXo > 0.03, 'Đĩa ép chạm lưng vỏ hoặc lò xo bị ép kịch'); gan(e.max.x + v.loXo, 0.011, 1e-4, 'Lò xo ép không chạm cả đĩa ép lẫn vỏ');
    assert.ok(LH.rGoi - LH.trong < 0.0255 && LH.rGoi - LH.trong > 0.0172 && 0.0255 < 0.030, 'Đầu đòn mở phải tì vào mặt vòng bi tì, vòng bi tì lọt qua lỗ vỏ');
    if (pct > 12) gan(v.matVong, v.dauTrong, 1e-4, 'Vòng bi tì chưa chạm đầu đòn mở'); else assert.ok(v.matVong - v.dauTrong >= -1e-9 && v.matVong - v.dauTrong <= 0.0021); gan(vg.min.x, v.matVong, 6e-4, 'Vòng bi tì vẽ lệch chỗ tính');
    const c = lh.cang.rotation.z, yc = LH.hCang; gan(LH.xCang - Math.tan(c) * yc, v.chot, 1e-4, 'Càng mở không tới chốt vòng bi tì'); assert.ok(LH.xCang - yc * Math.tan(c) - 0.0055 > vo.max.x, 'Càng mở đâm vào lưng vỏ');
    gan(u2.slavePist.position.x - (-0.030), v.duoiCang - viTriLiHop(0).duoiCang, 1e-6, 'Pít-tông con đi khác chân càng mở');
    assert.ok(lh.chuDong.rotation.x === lh.quay.rotation.x, 'Vỏ, đĩa ép, lò xo, đòn mở phải quay cùng bánh đà');
  }
  { const a = viTriLiHop(0), b = viTriLiHop(100); assert.ok(b.ep > a.ep + 0.012 && b.matVong < a.matVong - 0.02 && b.khe1 > 0.006, 'Đạp hết: đĩa ép lùi ra, vòng bi tì tiến vào'); }
  { const S = {...base, station: 'clutch', clutchPct: 100}; world.update(S, 1, 0.05); const a = lh.chuDong.rotation.x, d = lh.dia.rotation.x; world.update(S, 1, 0.05); assert.ok(lh.chuDong.rotation.x > a && lh.dia.rotation.x === d, 'Cắt li hợp: bánh đà vẫn quay, đĩa ma sát không được kéo'); }
  world.update({...base, station: 'clutch', clutchPct: 0, wornDisc: true, loadPct: 85}, 1.3, 0.05);
  assert.ok(u2.linL.material.emissiveIntensity >= 0.65, 'Tấm ma sát đĩa bị động (2) phải đỏ rực khi mòn trượt (dynMat)');

  // 3. Trạm 3: Hộp số. Răng không đâm nhau ở mọi góc quay, tỉ số đo từ góc quay thật bằng tỉ số tính từ số răng, ống gài phủ cả moay-ơ lẫn vành vấu
  const u3 = st3.group.userData, rg = (o, y, zz) => { const r = (o.userData.rang ? o : o.children[0]).userData.rang; return {z: r.z, m: r.m, y, zz, goc: o.rotation.x}; };
  { const A = {z: 14, m: u3.m, y: 0, zz: 0, goc: 0}, B = {z: 24, m: u3.m, y: -0.07, zz: 0, goc: 0}; assert.ok(damRang(A, B).xau > 0.001 && damRang(A, {...B, goc: Math.PI / 24}).xau < 1e-5, 'Thước đo răng hỏng: phải bắt được cặp răng đặt lệch nửa bước'); }
  const cap3 = [['g4', 'g5'], ['g3Top', 'g6'], ['g2Top', 'g7'], ['g1Top', 'g8']];
  const soi = (A, B, t) => { const x = damRang(A, B).xau; assert.ok(x < 5e-5, `${t}: răng đâm nhau ${(x * 1000).toFixed(2)} mm`); };
  for (const so of ['N', '1', '2', '3', '4', 'R']) {
    const S = {...base, station: 'gearbox', gbMode: '3shaft', gear: so}; for (let k = 0; k < 40; k++) world.update(S, 1, 0.05); // cho tốc độ ổn định
    const a0 = u3.shI.rotation.x, b0 = u3.shIII.rotation.x;
    for (let k = 0; k < 90; k++) { world.update(S, 1, 0.0137); cap3.forEach(([a, b]) => soi(rg(u3[a], u3.yTop, u3.z0), rg(u3[b], u3.yBot, u3.z0), `Số ${so}, cặp ${a}–${b}`));
      if (so === 'R') { const i = rg(u3.g11Rev, u3.yRev, u3.zRev); soi(rg(u3.g9, u3.yBot, u3.z0), i, 'BR (9)–(11)'); soi(i, rg(u3.g10Top, u3.yTop, u3.z0), 'BR (11)–(10)'); }
      assert.ok(u3.shIII.rotation.x === u3.g10Top.rotation.x && u3.shIII.rotation.x === u3.synG1.rotation.x && u3.shIII.rotation.x === u3.hubG2.rotation.x, 'BR (10), moay-ơ và ống gài phải quay cùng trục (III)'); }
    const dI = u3.shI.rotation.x - a0, dO = u3.shIII.rotation.x - b0; if (TI3[so]) assert.ok(Math.abs(dI / dO / TI3[so] - 1) < 0.004, `Số ${so}: tỉ số đo từ góc quay ${(dI / dO).toFixed(3)} khác ${TI3[so].toFixed(3)}`); else assert.ok(dI > 0.5, 'Số N, li hợp đóng: trục (I) phải quay');
    // ống gài: phủ vành vấu đúng bánh, vẫn còn ôm moay-ơ, không đâm vào mặt bánh răng
    const dg = u3.synG1.position.x - u3.xG1, dh = u3.synG2.position.x - u3.xG2, muc = {1: [1, 0], 2: [-1, 0], 3: [0, 1], 4: [0, -1]}[so] || [0, 0];
    [[dg, muc[0], (u3.X[1] - u3.X[2]) / 2 - 0.008], [dh, muc[1], (u3.X[3] - u3.X[4]) / 2 - 0.008]].forEach(([d, h, mat]) => { if (!h) return assert.ok(Math.abs(d) < 1e-9, `Số ${so}: ống gài kia phải ở giữa`); assert.ok(Math.sign(d) === h && Math.abs(d) + DT.ong > DT.vau + 0.004, `Số ${so}: ống gài chưa phủ vành vấu`); assert.ok(DT.moayo - (Math.abs(d) - DT.ong) > 0.003, `Số ${so}: ống gài tuột khỏi moay-ơ`); assert.ok(Math.abs(d) + DT.ong < mat - 0.002, `Số ${so}: ống gài đâm vào bánh răng`); });
    const cach = u3.g11Rev.position.x - u3.X.R; if (so === 'R') assert.ok(Math.abs(cach) < 1e-6, 'BR lùi chưa vào hết'); else assert.ok(cach > 0.0175, 'Chưa vào số lùi thì BR (11) phải rời hẳn (9) và (10)');
    // cần số theo khe chữ H: 1, 3 đẩy về trước (−X là phía động cơ), 2, 4, R kéo về sau; 1–2 bên trái, R bên phải người lái
    world.root.updateMatrixWorld(true); const kb = u3.stickKnob.getWorldPosition(new THREE.Vector3()), x0 = 0.02; if ('13'.includes(so)) assert.ok(kb.x < x0 - 0.02); else if (so !== 'N') assert.ok(kb.x > x0 + 0.02); if ('12'.includes(so)) assert.ok(kb.z > u3.z0 + 0.02); if (so === 'R') assert.ok(kb.z < u3.z0 - 0.02);
  }
  { // đạp li hợp khi xe đang chạy: trục ra vẫn quay theo đà bánh xe và kéo trục (I) quay theo
    const S = {...base, station: 'gearbox', gbMode: '3shaft', gear: '3'}; for (let k = 0; k < 40; k++) world.update(S, 1, 0.05); S.clutchPct = 100; for (let k = 0; k < 10; k++) world.update(S, 1, 0.05);
    assert.ok(u3.q.ra > 1200 && Math.abs(u3.q.vao / u3.q.ra - TI3[3]) < 1e-6, `Đạp li hợp mà trục ra đứng lại: ${u3.q.ra}`); const b = u3.shIII.rotation.x; world.update(S, 1, 0.05); assert.ok(u3.shIII.rotation.x > b);
  }
  assert.ok(vongDinh(10, u3.m) + vongDinh(18, u3.m) < 0.07 - 0.005, 'BR (9) và (10) không được chạm nhau trực tiếp');
  for (const so of ['1', '2', '3', '4', 'R']) {
    const S = {...base, station: 'gearbox', gbMode: '2shaft', gear: so}; for (let k = 0; k < 40; k++) world.update(S, 1.4, 0.05); assert.ok(u3.g2.visible && !u3.g3.visible, 'Chế độ 3B phải hiện hộp số 2 trục');
    const a0 = u3.s2In.rotation.x, b0 = u3.s2Out.rotation.x;
    for (let k = 0; k < 90; k++) { world.update(S, 1.4, 0.0137); u3.ffPairs.forEach((p, i) => soi(rg(p.a, u3.y2In, 0), rg(p.b, u3.y2Out, 0), `2 trục, cặp số ${i + 1}`)); soi(rg(u3.ffPinion4, u3.y2Out, 0), rg(u3.ffCrown5, u3.y2Diff, u3.z2Diff), 'Truyền lực chính');
      if (so === 'R') { const i = rg(u3.ffRi, u3.yRv, u3.zRv); soi(rg(u3.ffRa, u3.y2In, 0), i, '2 trục, lùi vào'); soi(i, rg(u3.ffRb, u3.y2Out, 0), '2 trục, lùi ra'); } }
    const r = -(u3.s2In.rotation.x - a0) / (u3.s2Out.rotation.x - b0); assert.ok(Math.abs(r / TI2[so] - 1) < 0.004, `2 trục số ${so}: đo ${r.toFixed(3)} khác ${TI2[so].toFixed(3)}`);
    const f1 = u3.ffSyn12.position.x + 0.090, f3 = u3.ffSyn34.position.x - 0.050; assert.deepEqual([Math.sign(+f1.toFixed(6)), Math.sign(+f3.toFixed(6))], {1: [-1, 0], 2: [1, 0], 3: [0, -1], 4: [0, 1], R: [0, 0]}[so], 'Bộ đồng tốc hộp số 2 trục gài sai bánh'); assert.ok(so === 'R' ? Math.abs(u3.ffRi.position.x - u3.xRv) < 1e-6 : u3.ffRi.position.x - u3.xRv > 0.016);
  }
  assert.ok(u3.ffCrown5.rotation.z === 0 && u3.ffAxle7.rotation.z === 0 && Math.abs(u3.ffCrown5.rotation.x) > 0, 'Vi sai & bán trục FF phải quay đồng trục X');

  // 4. Trạm 4: Lượng giác khớp chữ thập không nhảy nhánh (< 1e-10 rad) & Khớp trượt then hoa co giãn thực
  const bRad = (26 * Math.PI) / 180;
  let maxMis = 0;
  for (let i = 0; i <= 36; i++) {
    const th = (i / 36) * Math.PI * 2;
    const ok = computeCardanAngles(th, bRad, false), bad = computeCardanAngles(th, bRad, true);
    assert.ok(Math.abs(ok.out - th) < 1e-10, `Các-đăng đúng pha bị sai lệch góc tại θ=${th}: ${ok.out}`);
    maxMis = Math.max(maxMis, Math.abs(bad.out - th));
  }
  assert.ok(maxMis > 0.10, 'Các-đăng lệch pha 90° phải sinh dao động góc lớn');
  const u4 = st4.group.userData;
  world.update({...base, station: 'cardan', cardanDeg: 0, badPhase: false}, 1.0, 0.05);
  const sp0 = u4.splineCore.position.x;
  assert.equal(u4.u2In.rotation.x, 0);
  world.update({...base, station: 'cardan', cardanDeg: 24, badPhase: true}, 1.2, 0.05);
  assert.ok(u4.splineCore.position.x > sp0 + 0.002 && Math.abs(u4.u2In.rotation.x - Math.PI / 2) < 1e-6);

  // 5. Trạm 6: Số sàn đuối máy rung giật + đèn đỏ vs Số tự động D tự về Số 1 leo dốc 22% mượt & cân bằng lực 0 N
  const u6 = st6.group.userData;
  const sStall = {...base, station: 'dyno_ops', opsMode: 'manual', gear: '4', gradePct: 22};
  world.update(sStall, 0.52, 0.05);
  const vmStall = computeVehicleMetrics(sStall);
  assert.ok(vmStall.stalled && Math.abs(u6.eng.group.rotation.x) > 0.008 && u6.ledSafe.material.color.getHexString() === 'ef4444');
  assert.equal(vmStall.gearForceOf('4'), vmStall.tractiveN);
  const sAuto = {...base, station: 'dyno_ops', opsMode: 'auto', atGear: 'D', gradePct: 22};
  world.update(sAuto, 0.52, 0.05);
  const vmAuto = computeVehicleMetrics(sAuto), gbAuto = computeGearboxState(sAuto);
  assert.ok(gbAuto.gear === '1' && !vmAuto.stalled && u6.eng.group.rotation.x === 0 && u6.ledSafe.material.color.getHexString() === '22c55e');
  assert.equal(vmAuto.gearForceOf('1'), vmAuto.tractiveN);
}
