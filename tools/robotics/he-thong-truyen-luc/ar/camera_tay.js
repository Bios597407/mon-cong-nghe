// Camera và bộ nhận bàn tay MediaPipe Hands (chạy ngay trên máy). Cùng cách làm với trang Cầm động cơ bằng tay.
import {TheoTay, SoiXa} from '../../dong-co/ar/cu_chi.js';
const D = document, W = window;
const LOI = {NotAllowedError: 'Camera chưa được cho phép. Bấm biểu tượng ổ khoá cạnh địa chỉ trang, cho phép Camera rồi bấm lại.', NotFoundError: 'Máy này không có camera. Vẫn dùng được bằng chuột hoặc chạm.', NotReadableError: 'Camera đang bị ứng dụng khác dùng. Đóng ứng dụng đó rồi bấm lại.'};
const taiJs = (u) => new Promise((ok, loi) => { const s = D.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => loi(new Error('tải')); D.head.append(s); });
export function dungCamera(video, {noi, doi}) {
  const HANDS = new URL('../../../ar/hands/', location.href).href, theo = new TheoTay(), soi = new SoiXa(), C = {bat: false, luong: null, mat: 'user', lan: 0};
  let hands = null, ban = false, luc = 0, cham = 40, muc = 1, dem = 0; const cat = D.createElement('canvas'), cg = cat.getContext('2d'); cat.width = 640; cat.height = 360;
  async function bat() {
    const lan = ++C.lan;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('trình duyệt không hỗ trợ camera');
      C.luong?.getTracks().forEach((t) => t.stop());
      const st = await navigator.mediaDevices.getUserMedia({audio: false, video: {facingMode: C.mat, width: {ideal: 1280}, height: {ideal: 720}, frameRate: {ideal: 30}}});
      if (lan !== C.lan) { st.getTracks().forEach((t) => t.stop()); return ''; }
      C.luong = st; video.srcObject = st; await video.play(); video.classList.toggle('guong', st.getVideoTracks()[0].getSettings().facingMode !== 'environment');
      C.bat = true; D.body.classList.add('cocam'); doi();
    } catch (e) { tat(); return LOI[e.name] || 'Không mở được camera: ' + e.message; }
    (async () => {
      try {
        if (!hands) {
          noi('Đang tải bộ nhận bàn tay, lần đầu hơi lâu…', 90); if (!W.Hands) await taiJs(HANDS + 'hands.js');
          const h = new W.Hands({locateFile: (f) => HANDS + f}); muc = (navigator.hardwareConcurrency || 4) >= 6 && !/Mobi|Android/i.test(navigator.userAgent) ? 1 : 0;
          h.setOptions({maxNumHands: 2, modelComplexity: muc, minDetectionConfidence: 0.55, minTrackingConfidence: 0.5, selfieMode: false}); h.onResults((r) => { if (C.bat) nhanTay(soi.doi(r.multiHandLandmarks || []).map(raMan), performance.now()); }); await h.initialize(); hands = h;
        }
        if (C.bat && lan === C.lan) { noi('Xoè hai bàn tay trước camera để bắt đầu', 5); bom(performance.now()); }
      } catch (e) { noi('Camera đã bật nhưng chưa nhận được bàn tay. Vẫn dùng được chuột và giọng nói', 9); }
    })(); return '';
  }
  function tat() { C.lan++; C.bat = false; C.luong?.getTracks().forEach((t) => t.stop()); C.luong = null; video.srcObject = null; D.body.classList.remove('cocam'); theo.xoa(); doi(); }
  let dangBom = 0;
  function bom(ts) { const ma = ++dangBom; (async function b(ts) {
    if (!C.bat || ma !== dangBom) return;
    if (!ban && ts - luc > 30 && video.readyState >= 2 && !D.hidden) {
      ban = true; luc = ts; const t0 = performance.now(), [x, y, s] = soi.v, vw = video.videoWidth, vh = video.videoHeight;
      try { if (s === 1) await hands.send({image: video}); else { cat.height = Math.round(640 * vh / vw); cg.drawImage(video, x * vw, y * vh, s * vw, s * vh, 0, 0, cat.width, cat.height); await hands.send({image: cat}); } } catch (_) {}
      ban = false; cham = cham * 0.9 + (performance.now() - t0) * 0.1; dem++; if (muc === 1 && dem > 25 && cham > 65) { muc = 0; cham = 30; dem = 0; hands.setOptions({modelComplexity: 0}); }
    }
    requestAnimationFrame(b);
  })(ts); }
  // toạ độ 0..1 trong ảnh → điểm trên màn hình, khớp cách ảnh camera được cắt đầy khung và soi gương
  function raMan(p) { const vw = video.videoWidth || 1280, vh = video.videoHeight || 720, k = Math.max(innerWidth / vw, innerHeight / vh), g = video.classList.contains('guong'); return p.map((q) => { const x = innerWidth / 2 + (q.x - 0.5) * vw * k; return {x: g ? innerWidth - x : x, y: innerHeight / 2 + (q.y - 0.5) * vh * k}; }); }
  const nhanTay = (ds, now) => theo.nhan(ds, now, innerWidth);
  return {C, theo, soi, bat, tat, nhanTay, thongSo: () => ({ms: Math.round(cham), muc, vung: soi.v, tay: theo.ds.map((t) => t.dang)})};
}
