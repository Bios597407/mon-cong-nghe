// Chuyên đề 3C (KNTT Hình 9.8b & Cánh Diều Hình 10.5 tr.52): Máy in 3D Thiêu kết Bột SLS — 2 Buồng xi-lanh bột vách kín mặt kính, Trục rải (6) vừa lăn vừa quay & Gương quét Laser Galvo 45°!
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox} from '../kit/shapes.js';
import {tagCut, makeCutHousing, makeCutStrips} from '../kit/cad_cut.js';
import {makeGalvoLaserUnit, makeSlicedPart, PRINT_STEP} from './mech_cd_kit.js';

const BED_Y = 0.176, FEED_X = -0.112, BUILD_X = 0.076;

export function buildSlsPrinter3C() {
  const gSls = new THREE.Group();
  const slsCab = makeCutHousing(0.48, 0.31, 0.30, 0.007, MAT.anod('#475569'), {top: true, bottom: true});
  slsCab.position.set(0, 0.198, 0); gSls.add(slsCab);
  for (const [fx, fz] of [[-0.20, -0.11], [0.20, -0.11], [-0.20, 0.11], [0.20, 0.11]]) {
    const ft = new THREE.Mesh(rbox(0.028, 0.017, 0.028, 0.003), MAT.dark()); ft.position.set(fx, 0.0345, fz); gSls.add(ft);
  }
  const slsPanel11 = new THREE.Mesh(rbox(0.054, 0.062, 0.014, 0.003), MAT.anod('#1e293b')); slsPanel11.position.set(0.202, 0.21, 0.152);
  const slsScr11 = new THREE.Mesh(rbox(0.038, 0.026, 0.004, 0.001), MAT.plastic('#38bdf8')); slsScr11.position.set(0.202, 0.222, 0.160);
  gSls.add(slsPanel11, slsScr11);

  // 1. KẾT CẤU 2 BUỒNG XI-LANH CHỨA BỘT VÁCH KÍN KHÍT + MẶT SÀN CÁN BỘT PHẲNG (KHÔNG CÒN KHE HỞ ĐẬU PHỤ LƠ LỬNG!)
  // Xi-lanh cấp bột trái: lòng trong rộng 0.156 m (x: -0.190..-0.034), sâu 0.184 m (z: -0.092..+0.092)
  // Xi-lanh chi tiết phải: lòng trong rộng 0.172 m (x: -0.010..+0.162), sâu 0.184 m (z: -0.092..+0.092)
  const chamberWalls = new THREE.Group(); gSls.add(chamberWalls);
  const addW = (w, h, d, x, y, z, mat = MAT.anod('#334155')) => {
    const m = new THREE.Mesh(rbox(w, h, d, 0.0015), mat); m.position.set(x, y, z); chamberWalls.add(m); return m;
  };
  addW(0.014, 0.126, 0.196, -0.197, 0.113, 0);               // thành ngoài trái xi-lanh cấp bột
  addW(0.024, 0.126, 0.196, -0.022, 0.113, 0, MAT.dark());   // vách ngăn trung tâm giữa 2 xi-lanh
  addW(0.014, 0.126, 0.196, 0.169, 0.113, 0);                // thành phải xi-lanh chi tiết (bên phải là hộc thu bột thừa!)
  addW(0.410, 0.126, 0.008, -0.010, 0.113, -0.096);          // vách thép sau lưng 2 xi-lanh
  addW(0.420, 0.010, 0.210, 0, 0.052, 0, MAT.dark());        // đáy kín 2 xi-lanh có cổ ổ đỡ trục pít-tông!
  // Bàn cán bột trên cùng phẳng lì ở BED_Y = 0.176 m bao quanh miệng 2 xi-lanh
  addW(0.464, 0.008, 0.044, 0, BED_Y - 0.004, -0.118);
  addW(0.038, 0.008, 0.196, -0.213, BED_Y - 0.004, 0);
  addW(0.058, 0.008, 0.196, 0.203, BED_Y - 0.004, 0);
  // Cửa kính chịu nhiệt trong suốt bịt kín mặt cắt phía trước (+Z = +0.094) của 2 xi-lanh bột + gờ mặt cắt đỏ kỹ thuật!
  const frontGlass = new THREE.Mesh(rbox(0.380, 0.124, 0.004, 0.001), new THREE.MeshPhysicalMaterial({color: '#e2e8f0', roughness: 0.08, transparent: true, opacity: 0.22}));
  frontGlass.position.set(-0.014, 0.114, 0.094); frontGlass.raycast = () => {}; chamberWalls.add(frontGlass); // kính không cản tay nắm bột và trục rải phía sau
  chamberWalls.add(makeCutStrips([[-0.197, 0.113, 0.096, 0.014, 0.126, 0.002], [-0.022, 0.113, 0.096, 0.024, 0.126, 0.002], [0.169, 0.113, 0.096, 0.014, 0.126, 0.002]]));
  tagCut(chamberWalls, 'buong_bot_sls');

  // 2. Pít-tông & Trục vít me buồng cấp bột bên trái (2, 3 — ĐI LÊN, trục nối thẳng xuống cổ ổ đỡ đáy máy!)
  for (const bx of [FEED_X, BUILD_X]) {
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.032, 16), MAT.dark());
    sleeve.position.set(bx, 0.044, 0); tagCut(sleeve, 'buong_bot_sls'); gSls.add(sleeve);
  }
  const feedPist3 = new THREE.Group(); feedPist3.position.set(FEED_X, 0.095, 0); gSls.add(feedPist3);
  const fPl = new THREE.Mesh(rbox(0.155, 0.010, 0.182, 0.0015), MAT.steel());
  const fSeal = new THREE.Mesh(rbox(0.156, 0.004, 0.183, 0.001), MAT.rubber()); fSeal.position.y = -0.003;
  feedPist3.add(fPl, fSeal); tagCut(feedPist3, 'buong_bot_sls', 'prog', true);
  const fScr2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 1, 14), MAT.steel());
  tagCut(fScr2, 'buong_bot_sls', null, true); gSls.add(fScr2);
  const feedPowder = new THREE.Mesh(rbox(0.155, 1, 0.182, 0.0015), MAT.plastic('#fde68a'));
  tagCut(feedPowder, 'buong_bot_sls', 'prog'); gSls.add(feedPowder);

  // 3. Pít-tông & Trục vít me buồng in chi tiết bên phải (12, 13 — ĐI XUỐNG) + Vật in kim loại thiêu kết (KHÔNG CẦN SUPPORT!)
  const buildPist12 = new THREE.Group(); buildPist12.position.set(BUILD_X, 0.155, 0); gSls.add(buildPist12);
  const bPl = new THREE.Mesh(rbox(0.171, 0.010, 0.182, 0.0015), MAT.steel());
  const bSeal = new THREE.Mesh(rbox(0.172, 0.004, 0.183, 0.001), MAT.rubber()); bSeal.position.y = -0.003;
  const slsPart = makeSlicedPart('#b45309', '#d97706', 'laser_thieu_ket'); slsPart.grp.position.y = 0.005;
  buildPist12.add(bPl, bSeal, slsPart.grp); tagCut(buildPist12, 'buong_bot_sls', 'prog', true);
  const bScr13 = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 1, 14), MAT.steel());
  tagCut(bScr13, 'buong_bot_sls', null, true); gSls.add(bScr13);
  const buildPowder = new THREE.Mesh(rbox(0.171, 1, 0.182, 0.0015), new THREE.MeshPhysicalMaterial({color: '#fef08a', roughness: 0.85, transparent: true, opacity: 0.40}));
  tagCut(buildPowder, 'buong_bot_sls', 'prog'); gSls.add(buildPowder);

  // 4. Trục rải bột (6) có giá trượt hai đầu lăn trên ray bàn & VỪA TỊNH TIẾN NGANG VỪA TỰ QUAY TRÒN CÁN BỘT!
  const rollerCarriage = new THREE.Group(); rollerCarriage.position.set(-0.202, BED_Y + 0.011, 0); gSls.add(rollerCarriage);
  const rollerGeo = new THREE.CylinderGeometry(0.0105, 0.0105, 0.194, 18);
  rollerGeo.rotateX(Math.PI / 2); // nướng góc 90° vào geometry để rollerMesh.rotation.z quay tròn quanh trục Z mà 0 lỗi Euler đa trục!
  const rollerMesh = new THREE.Mesh(rollerGeo, MAT.steel());
  const rYokeB = new THREE.Mesh(rbox(0.018, 0.022, 0.010, 0.002), MAT.dark()); rYokeB.position.z = -0.104;
  const rYokeF = rYokeB.clone(); rYokeF.position.z = 0.104;
  const powWave = new THREE.Mesh(rbox(0.008, 0.005, 0.180, 0.002), MAT.plastic('#fde047')); powWave.position.set(0.012, -0.008, 0);
  rollerCarriage.add(rollerMesh, rYokeB, rYokeF, powWave);
  tagCut(rollerCarriage, 'buong_bot_sls', 'prog', true);

  // 5. Cụm Nguồn Laser công suất cao đặt ngang + Gương quét phản xạ Galvo 45° + Thấu kính hội tụ F-theta (9, 10 — KNTT H9.8b & CD H10.5!)
  const galvo = makeGalvoLaserUnit('#f97316', '#fef08a', 'laser_thieu_ket');
  galvo.grp.position.set(BUILD_X, 0.312, 0);
  const fThetaLens9 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.019, 0.012, 18), MAT.gold());
  fThetaLens9.position.set(BUILD_X, 0.290, 0); tagCut(fThetaLens9, 'laser_thieu_ket', null, true);
  gSls.add(galvo.grp, fThetaLens9, galvo.refBeam, galvo.spot);

  const vTarget = new THREE.Vector3(), vRoot = new THREE.Vector3();
  function update(st) {
    const hPart = st.curLayer * PRINT_STEP;
    // Pít-tông cấp bột (3) nhích LÊN, khối bột cấp điền kín 100% xi-lanh trái từ mặt pít-tông tới đúng BED_Y!
    feedPist3.position.y = 0.092 + hPart * 0.88;
    const fRodL = Math.max(0.02, (feedPist3.position.y - 0.005) - 0.032);
    fScr2.scale.y = fRodL; fScr2.position.set(FEED_X, 0.032 + fRodL * 0.5, 0);
    const fTop = feedPist3.position.y + 0.005;
    const fPowH = Math.max(0.010, BED_Y - fTop);
    feedPowder.scale.y = fPowH; feedPowder.position.set(FEED_X, BED_Y - fPowH * 0.5, 0);

    // Pít-tông buồng in (12) hạ XUỐNG từng bước Δh, khối bột nền bao kín 100% quanh chi tiết tới đúng BED_Y!
    buildPist12.position.y = BED_Y - hPart - 0.005;
    const bRodL = Math.max(0.02, (buildPist12.position.y - 0.005) - 0.032);
    bScr13.scale.y = bRodL; bScr13.position.set(BUILD_X, 0.032 + bRodL * 0.5, 0);
    const bPowH = Math.max(0.008, hPart);
    buildPowder.scale.y = bPowH; buildPowder.position.set(BUILD_X, BED_Y - bPowH * 0.5, 0);
    slsPart.syncSlices(st.curLayer, st.depU, st.infillPct);

    // Pha 1 (st.recoating): Trục rải bột (6) vừa lăn ngang từ -0.202 sang +0.184 vừa QUAY TRÒN đẩy gợn sóng bột; Laser ngắt!
    const r = st.recoaterU, di = r < 0.62 ? r / 0.62 : 1 - (r - 0.62) / 0.38; // lăn sang rải bột, rồi lăn về chỗ chờ
    rollerCarriage.position.x = st.recoating ? -0.204 + di * 0.388 : -0.204;
    rollerMesh.rotation.z = st.recoating ? -di * Math.PI * 6 : 0;
    powWave.visible = st.recoating && r < 0.62;

    gSls.updateMatrixWorld(true);
    gSls.getWorldPosition(vRoot);
    vTarget.set(BUILD_X + st.headX, BED_Y, st.headZ).add(vRoot);
    galvo.aimWorld(gSls, vTarget, st.laserOn);
  }
  return {group: gSls, update, parts: {chamberWalls, feedPist3, feedPowder, buildPist12, buildPowder, slsPart, rollerCarriage, rollerMesh, galvo}};
}
