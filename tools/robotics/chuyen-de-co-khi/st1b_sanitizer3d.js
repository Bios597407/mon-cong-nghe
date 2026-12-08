// Chuyên đề 1B (Cánh Diều Bài 4 Hình 4.1–4.3): Dụng cụ Sát khuẩn Đạp chân — Đủ cả 2 cơ cấu: Trực tiếp H4.2b (thanh dẫn cứng 800 mm 0 va chạm) & Đòn bẩy đôi đảo chiều H4.2a.
import * as THREE from 'three';
import {MAT} from '../kit/stage.js';
import {rbox, linkBar} from '../kit/shapes.js';
import {tagCut, makeHelix} from '../kit/cad_cut.js';

export function buildSanitizer1B() {
  const gSan = new THREE.Group();
  const addM = (parent, geo, mat, x, y, z, prt, drg = null, kp = false) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); tagCut(m, prt, drg, kp); parent.add(m); return m;
  };

  // 1. Khung cố định dùng chung: Chân đế 400×400×40 (1), Trụ đứng 40×60×850 (5) & Giá giữ lọ tay đôi vòng hai bên (7 — KHÔNG chạm đường thanh dẫn!)
  addM(gSan, rbox(0.184, 0.018, 0.184, 0.004), MAT.anod('#eab308'), 0, 0.035, 0, 'ban_dap_lo_xo');
  addM(gSan, rbox(0.290, 0.012, 0.044, 0.003), MAT.anod('#ca8a04'), 0, 0.032, 0, 'ban_dap_lo_xo');
  addM(gSan, rbox(0.044, 0.012, 0.290, 0.003), MAT.anod('#ca8a04'), 0, 0.032, 0, 'ban_dap_lo_xo');
  for (const [bx, bz] of [[-0.070, -0.070], [0.070, -0.070], [-0.070, 0.070], [0.070, 0.070]]) {
    addM(gSan, new THREE.CylinderGeometry(0.0055, 0.0055, 0.008, 6), MAT.steel(), bx, 0.046, bz, 'ban_dap_lo_xo');
  }
  const post5 = addM(gSan, rbox(0.024, 0.386, 0.030, 0.003), MAT.anod('#991b1b'), -0.048, 0.237, 0, 'tru_thanh_dan');

  // Giá giữ lọ (7): Khay đặt lọ tại x ∈ [-0.002..+0.062], nối về hai bên hông trụ (5) bằng 2 tay đỡ tại z = ±0.025 -> để trống hoàn toàn kênh x = -0.024, z = 0!
  const shelfGrp = new THREE.Group(); gSan.add(shelfGrp);
  addM(shelfGrp, rbox(0.064, 0.012, 0.064, 0.003), MAT.anod('#1e3a8a'), 0.030, 0.278, 0, 'can_ep_lo_8');
  for (const sz of [-0.025, 0.025]) {
    addM(shelfGrp, rbox(0.064, 0.012, 0.007, 0.002), MAT.anod('#1e3a8a'), -0.024, 0.278, sz, 'can_ep_lo_8');
  }
  addM(shelfGrp, rbox(0.056, 0.014, 0.056, 0.003), MAT.anod('#1d4ed8'), 0.030, 0.290, 0, 'can_ep_lo_8');

  // Lọ dung dịch sát khuẩn trong suốt + ống hút + cổ bơm lò xo + vòi phun ở cao độ quy chuẩn 900 mm (đầu vòi chạm khít 0.00 mm dưới cần ép tại y = 0.4245 m!)
  addM(gSan, rbox(0.048, 0.088, 0.048, 0.009), new THREE.MeshPhysicalMaterial({color: '#bae6fd', roughness: 0.12, transparent: true, opacity: 0.46}), 0.030, 0.338, 0, 'can_ep_lo_8', null, true);
  addM(gSan, rbox(0.041, 0.062, 0.041, 0.005), MAT.plastic('#06b6d4'), 0.030, 0.326, 0, 'can_ep_lo_8', null, true);
  addM(gSan, new THREE.CylinderGeometry(0.0022, 0.0022, 0.096, 10), MAT.shell('#ffffff'), 0.030, 0.348, 0, 'can_ep_lo_8', null, true);
  addM(gSan, new THREE.CylinderGeometry(0.009, 0.010, 0.014, 16), MAT.shell('#e2e8f0'), 0.030, 0.389, 0, 'can_ep_lo_8', null, true);
  const pumpHead = new THREE.Group(); pumpHead.position.set(0.030, 0.4185, 0); gSan.add(pumpHead);
  addM(pumpHead, new THREE.CylinderGeometry(0.005, 0.005, 0.032, 14), MAT.shell('#ffffff'), 0, -0.014, 0, 'can_ep_lo_8', null, true);
  addM(pumpHead, new THREE.CylinderGeometry(0.011, 0.011, 0.008, 16), MAT.shell('#ffffff'), 0, 0.002, 0, 'can_ep_lo_8', null, true);
  addM(pumpHead, rbox(0.036, 0.006, 0.007, 0.002), MAT.shell('#ffffff'), 0.020, 0.001, 0, 'can_ep_lo_8', null, true);
  const sprayCone = addM(gSan, new THREE.ConeGeometry(0.020, 0.052, 16), new THREE.MeshPhysicalMaterial({color: '#22d3ee', roughness: 0.18, transparent: true, opacity: 0.58}), 0.054, 0.384, 0, 'can_ep_lo_8', null, true);

  // 2. CƠ CẤU A — DẪN ĐỘNG TRỰC TIẾP (Cánh Diều Hình 4.2b & Bản vẽ Hình 4.3: Thanh dẫn thép cứng 800 mm KHÔNG co giãn!)
  const gDirect = new THREE.Group(); gSan.add(gDirect);
  for (const gy of [0.145, 0.235, 0.355]) {
    // Đai giữ chữ U (4) ôm ngoài thanh dẫn tại x = -0.024 mà không cắt vào lõi thanh dẫn!
    addM(gDirect, rbox(0.028, 0.012, 0.005, 0.0015), MAT.plastic('#7c3aed'), -0.028, gy, -0.010, 'tru_thanh_dan');
    addM(gDirect, rbox(0.028, 0.012, 0.005, 0.0015), MAT.plastic('#7c3aed'), -0.028, gy, 0.010, 'tru_thanh_dan');
    addM(gDirect, rbox(0.005, 0.012, 0.025, 0.0015), MAT.plastic('#7c3aed'), -0.013, gy, 0, 'tru_thanh_dan');
  }
  const sprBaseH = 0.044;
  const spring2 = makeHelix(0.013, 0.0026, 6, sprBaseH, MAT.plastic('#0284c7'));
  spring2.position.set(0.028, 0.044, 0); tagCut(spring2, 'ban_dap_lo_xo', 'prog', true); gDirect.add(spring2);

  // Khối tịnh tiến cứng duy nhất gồm: Thanh dẫn 800 mm (6) + Bàn đạp (3) gắn chặt đầu dưới + Cần ép 160×20×3 (8) bắt vít chặt đầu trên!
  const directCarriage = new THREE.Group(); gDirect.add(directCarriage);
  const rod6 = addM(directCarriage, rbox(0.009, 0.340, 0.009, 0.0015), MAT.plastic('#16a34a'), -0.024, 0.258, 0, 'tru_thanh_dan', 'prog', true);
  const pedal3 = new THREE.Group(); pedal3.position.set(0.022, 0.094, 0); directCarriage.add(pedal3);
  addM(pedal3, rbox(0.112, 0.012, 0.056, 0.003), MAT.plastic('#c026d3'), 0, 0, 0, 'ban_dap_lo_xo', 'prog', true);
  addM(pedal3, rbox(0.078, 0.004, 0.046, 0.0015), MAT.rubber(), 0.012, 0.008, 0, 'ban_dap_lo_xo', 'prog', true);
  addM(pedal3, new THREE.CylinderGeometry(0.004, 0.004, 0.008, 6), MAT.steel(), -0.046, 0.008, 0, 'ban_dap_lo_xo', null, true);

  const arm8 = addM(directCarriage, rbox(0.080, 0.007, 0.020, 0.002), MAT.accent(), 0.010, 0.428, 0, 'can_ep_lo_8', 'prog', true);
  // Bu-lông lục giác bắt vít Cần ép (8) vào chính đầu trên Thanh dẫn (6) tại x = -0.024 (chuẩn Cánh Diều tr.24 mục c)
  addM(directCarriage, new THREE.CylinderGeometry(0.0045, 0.0045, 0.006, 6), MAT.steel(), -0.024, 0.433, 0, 'can_ep_lo_8', null, true);

  // 3. CƠ CẤU B — DẪN ĐỘNG QUA 2 ĐÒN BẨY ĐẢO CHIỀU CÓ BẢN LỀ (Chuẩn Cánh Diều tr.23 Hình 4.2a!)
  const gLever = new THREE.Group(); gSan.add(gLever);
  // Gối bản lề dưới đế tại (-0.016, 0.060, 0) + Lò xo hồi vị dưới mũi bàn đạp
  addM(gLever, rbox(0.016, 0.022, 0.024, 0.002), MAT.dark(), -0.016, 0.054, 0, 'ban_dap_lo_xo');
  const pinFul1 = addM(gLever, new THREE.CylinderGeometry(0.0035, 0.0035, 0.030, 12), MAT.steel(), -0.016, 0.062, 0, 'ban_dap_lo_xo', null, true);
  pinFul1.geometry.rotateX(Math.PI / 2);
  const spring2L = makeHelix(0.012, 0.0024, 6, sprBaseH, MAT.plastic('#0284c7'));
  spring2L.position.set(0.044, 0.044, 0); tagCut(spring2L, 'ban_dap_lo_xo', 'prog', true); gLever.add(spring2L);

  const botLever = new THREE.Group(); botLever.position.set(-0.016, 0.062, 0); gLever.add(botLever);
  addM(botLever, rbox(0.148, 0.010, 0.048, 0.003), MAT.plastic('#c026d3'), 0.014, 0.028, 0, 'ban_dap_lo_xo', 'prog', true);
  addM(botLever, rbox(0.072, 0.004, 0.040, 0.0015), MAT.rubber(), 0.046, 0.035, 0, 'ban_dap_lo_xo', 'prog', true);
  addM(botLever, rbox(0.010, 0.028, 0.016, 0.002), MAT.steel(), 0, 0.014, 0, 'ban_dap_lo_xo');

  // Gối bản lề đỉnh trụ tại (-0.021, 0.4285, 0) có cánh tay đòn đối xứng r = 0.051 m (đuôi tại -0.072, đầu ép tại +0.030 ngay tâm vòi bơm!)
  addM(gLever, rbox(0.044, 0.012, 0.022, 0.002), MAT.dark(), -0.036, 0.424, 0, 'can_ep_lo_8');
  const pinFul2 = addM(gLever, new THREE.CylinderGeometry(0.0035, 0.0035, 0.026, 12), MAT.steel(), -0.021, 0.4285, 0, 'can_ep_lo_8', null, true);
  pinFul2.geometry.rotateX(Math.PI / 2);
  const topLever = new THREE.Group(); topLever.position.set(-0.021, 0.4285, 0); gLever.add(topLever);
  addM(topLever, rbox(0.114, 0.008, 0.020, 0.002), MAT.accent(), 0, 0, 0, 'can_ep_lo_8', 'prog', true);

  // Thanh đẩy thẳng đứng phía sau trụ (chiều dài vật rắn cố định L_push = 0.3385 m, đi LÊN khi đạp mũi bàn đạp XUỐNG!)
  const L_PUSH = 0.3385;
  const pushRod = new THREE.Mesh(linkBar(L_PUSH, 0.010, 0.006, 0.0028), MAT.plastic('#16a34a'));
  tagCut(pushRod, 'tru_thanh_dan', 'prog', true); gLever.add(pushRod);
  addM(gLever, rbox(0.022, 0.012, 0.022, 0.002), MAT.plastic('#7c3aed'), -0.068, 0.250, 0, 'tru_thanh_dan');

  function update(st, T = 0) {
    const isLev = st.leverMode;
    gDirect.visible = !isLev; gLever.visible = isLev;
    const rodDropM = st.rodDropMm * 0.00055, pedDropM = st.pedalDropMm * 0.00055;
    let pressUndersideY = 0.4245 - rodDropM;

    if (!isLev) {
      // H4.2b & H4.3: Toàn bộ cụm (bàn đạp 3 + thanh dẫn 6 + cần ép 8) tịnh tiến cứng xuống rodDropM, rod6.scale.y === 1.0!
      directCarriage.position.y = -rodDropM;
      const curSprH = Math.max(0.014, sprBaseH - rodDropM);
      spring2.scale.y = curSprH / sprBaseH;
    } else {
      // H4.2a: Đạp mũi xuống -> botLever xoay -alpha -> đuôi tại dx = -0.056 đi LÊN -> đẩy pushRod cứng L_PUSH đi LÊN -> topLever ép vòi XUỐNG!
      const alpha = pedDropM / 0.082;
      botLever.rotation.z = -alpha;
      const curSprL = Math.max(0.014, sprBaseH - pedDropM);
      spring2L.scale.y = curSprL / sprBaseH;
      const pBotX = -0.016 + (-0.056) * Math.cos(-alpha) - 0.028 * Math.sin(-alpha);
      const pBotY = 0.062 + (-0.056) * Math.sin(-alpha) + 0.028 * Math.cos(-alpha);
      const dxF = -0.021 - pBotX, dyF = 0.4285 - pBotY, dF = Math.hypot(dxF, dyF);
      const cosPsi = Math.max(-0.99, Math.min(0.99, (dF * dF + 0.051 * 0.051 - L_PUSH * L_PUSH) / (2 * dF * 0.051)));
      const phiT = Math.atan2(dyF, dxF) + Math.PI - Math.acos(cosPsi);
      const rotTop = phiT - Math.PI;
      topLever.rotation.z = rotTop;
      const pTopX = -0.021 + 0.051 * Math.cos(phiT), pTopY = 0.4285 + 0.051 * Math.sin(phiT);
      pushRod.position.set(pBotX, pBotY, 0);
      pushRod.rotation.z = -Math.atan2(pTopX - pBotX, pTopY - pBotY);
      pressUndersideY = 0.4285 + 0.051 * Math.sin(rotTop) - 0.004;
    }

    pumpHead.position.y = Math.min(0.4185, pressUndersideY - 0.006);
    sprayCone.visible = st.sprayOn;
    sprayCone.position.y = pumpHead.position.y - 0.032 - Math.sin(T * 14) * 0.004;
  }

  return {group: gSan, update, parts: {post5, shelfGrp, gDirect, gLever, spring2, spring2L, pedal3, rod6, arm8, directCarriage, botLever, topLever, pushRod, pumpHead}};
}
