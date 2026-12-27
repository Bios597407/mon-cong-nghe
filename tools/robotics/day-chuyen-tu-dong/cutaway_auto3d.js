// Nâng cấp CAD Cắt dọc viền đỏ (#b91c1c) & cơ cấu nội thất giữ đặc khi Nhìn xuyên (X-ray) cho Chặng 3.
import * as THREE from 'three';
import {rangZ, theoTru} from '../kit/banh_rang.js';
import {MAT} from '../kit/stage.js';
import {rbox, roundCyl, alongY} from '../kit/shapes.js';
import {tagCut, markKeepXray, makeCutHousing, makeCutCylChamber, makeGear, makeCutStrips} from '../kit/cad_cut.js';

const cylY = (r, h, f = 0.001) => alongY(roundCyl(r, -h / 2, h / 2, f, f, 18));

/** Bổ sung hộp số trục cam cắt dọc, buồng CNC chữ L, xy-lanh QC cắt 252° & tháp lọc khí cắt dọc (giữ nguyên index test!). */
export function attachAutoCutaways(camRig, robRig, flowRig, csRigs) {
  const dark = MAT.dark(), steel = MAT.steel(), gold = MAT.gold();

  // 1. Trạm Cam: giữ nguyên pGrp.children[0..8]! Nối hộp giảm tốc cắt dọc & bánh răng truyền cam ở cuối pGrp / sGrp
  const [pGrp, sGrp] = camRig.group.children;
  for (let i = 3; i <= 8; i++) markKeepXray(pGrp.children[i]);
  for (let i = 4; i <= 7; i++) markKeepXray(sGrp.children[i]);
  const cBox = makeCutHousing(0.066, 0.072, 0.044, 0.004, dark); cBox.position.set(0, 0.118, -0.044);
  const mC = 0.070 / 24, cGearA = rangZ(14, mC, 0.009, steel, 0.005); cGearA.position.set(0, 0.130, -0.040);
  const cGearB = rangZ(10, mC, 0.009, gold, 0.004); cGearB.position.set(0, 0.095, -0.040);
  pGrp.add(tagCut(cBox, 'cam_phang'), tagCut(cGearA, 'cam_phang', null, true), tagCut(cGearB, 'cam_phang', null, true));
  const sBox = makeCutHousing(0.050, 0.076, 0.056, 0.004, dark); sBox.position.set(-0.088, 0.118, 0);
  const sGear = makeGear(0.021, 0.009, 14, gold, 0.007); sGear.geometry.rotateY(Math.PI / 2); sGear.position.set(-0.086, 0.125, 0);
  sGrp.add(tagCut(sBox, 'cam_khong_gian'), tagCut(sGear, 'cam_khong_gian', null, true));

  // 2. Robot & CNC: giữ robGrp.children[0..8]! Thêm viền cắt chữ L mặt trước buồng CNC & bánh răng trục chính trong đầu CNC
  const robRoot = robRig.group, cnc = robRoot.children[2];
  markKeepXray(robRoot.children[1]); markKeepXray(robRoot.children[4]); markKeepXray(robRoot.children[6]); markKeepXray(robRoot.children[8]);
  markKeepXray(cnc.children[1]); markKeepXray(cnc.children[5]); // cncChuck, cncHead
  const cncCut = makeCutHousing(0.168, 0.136, 0.084, 0.004, dark, {top: false, bottom: false, back: false});
  cncCut.position.set(0, 0.182, 0.004);
  const cncGear = makeGear(0.018, 0.009, 12, gold, 0.006); cncGear.geometry.rotateX(Math.PI / 2); cncGear.position.set(0, 0.246, 0.004); // bánh răng trục chính: trục then hoa trượt lên xuống trong lòng bánh răng
  cnc.add(tagCut(cncCut, 'may_cong_tac'), tagCut(cncGear, 'may_cong_tac', null, true));

  // 3. Tuyến 5 Bước: ẩn vỏ xy-lanh đặc -> thay xi-lanh khí nén cắt 252° lộ piston; thêm viền đỏ lò tôi cao tần
  const flRoot = flowRig.group;
  for (let i = 3; i <= 8; i++) markKeepXray(flRoot.children[i]);
  const furnace = flRoot.children[4], qcGrp = flRoot.children[5];
  qcGrp.children[3].visible = false; // pneuCyl đặc
  const pCutCyl = makeCutCylChamber(0.012, 0.0085, 0.074, dark); pCutCyl.rotation.x = Math.PI / 2; pCutCyl.position.set(0, 0.106, -0.078);
  const pistonHead = new THREE.Mesh(cylY(0.0082, 0.010), gold); pistonHead.rotation.x = Math.PI / 2; pistonHead.position.z = -0.049; pistonHead.userData.keepXray = true;
  qcGrp.children[4].add(pistonHead); // gắn đầu piston theo cần pneuRod!
  const fTrim = makeCutStrips([[-0.028, 0.126, 0.0475, 0.012, 0.072, 0.002], [0.028, 0.126, 0.0475, 0.012, 0.072, 0.002]]);
  qcGrp.add(tagCut(pCutCyl, 'cong_qc')); furnace.add(tagCut(fTrim, 'lo_nhiet', null, true));

  // 4. CPS 4.0 & An toàn MT: thêm tủ IIoT cắt dọc bên máy thực + tháp lọc khí cắt dọc 252° lộ 2 tầng màng lọc
  const {gCps, gSafety} = csRigs;
  for (const k of ['may_thuc', 'may_ao', 'xe_agv']) gCps.children.filter((c) => c.userData.part === k).forEach((c, i) => { if (i > 0 || k !== 'may_thuc') markKeepXray(c); });
  const iotBox = makeCutHousing(0.044, 0.042, 0.032, 0.003, dark); iotBox.position.set(-0.236, 0.089, 0.032);
  const pcb = new THREE.Mesh(rbox(0.026, 0.022, 0.004, 0.001), MAT.pcb('#16a34a')); pcb.position.set(-0.236, 0.089, 0.032);
  gCps.add(tagCut(iotBox, 'may_thuc'), tagCut(pcb, 'may_thuc', null, true));

  for (const c of gSafety.children) if (['robot_chuc_nang', 'cong_nhan', 'rao_quang'].includes(c.userData.part)) markKeepXray(c);
  const hoodGrp = gSafety.children.find((c) => c.userData.part === 'hut_bui');
  if (hoodGrp) {
    hoodGrp.children[2].visible = false; // scrubber đặc
    const scrubCut = makeCutCylChamber(0.032, 0.025, 0.252, MAT.plastic('#16a34a')); scrubCut.position.set(-0.20, 0.1535, -0.02);
    const core1 = new THREE.Mesh(cylY(0.023, 0.034), gold); core1.position.set(-0.20, 0.115, -0.02);
    const core2 = new THREE.Mesh(cylY(0.023, 0.034), MAT.plastic('#0284c7')); core2.position.set(-0.20, 0.190, -0.02);
    hoodGrp.add(tagCut(scrubCut, 'hut_bui'), tagCut(core1, 'hut_bui', null, true), tagCut(core2, 'hut_bui', null, true));
  }

  return {
    sync(S, T) {
      const th = (S.prog || 0) * Math.PI * 2;
      cGearA.rotation.z = -th; cGearB.rotation.z = theoTru(-th, 14, 10, Math.PI); sGear.rotation.x = -th;
      cncGear.rotation.y = robRoot.userData.cncHead.rotation.y;
    },
  };
}
