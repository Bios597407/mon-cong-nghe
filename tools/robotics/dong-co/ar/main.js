import {dungCanh, CUM} from './canh.js';
import {dungMay} from './may.js';
import {ThaoTac} from './thao_tac.js';
import {TheoTay, SoiXa, dist} from './cu_chi.js';
import {hieu} from './loi_noi.js';
import {dungTiet} from './tiet_day.js';

const D = document, $ = (i) => D.getElementById(i), W = window;
const canvas = $('cv'), video = $('cam'), lop = $('lop'), g = lop.getContext('2d');
const canh = dungCanh(canvas), theo = new TheoTay();

/* ---------- Lời báo trên màn hình ---------- */
let hetNoi = 0, hetNghe = 0;
let tiet = null;
const noi = (t, ms = 5000) => { if (tiet) t = tiet.loc(t || ''); $('dap').textContent = t || ''; hetNoi = performance.now() + ms; };
const nghe = (t, chot) => { $('nghe').textContent = t || ''; $('nghe').classList.toggle('co', !!t); hetNghe = performance.now() + (chot ? 2600 : 6000); };
// Gợi ý từng động tác chưa làm; làm được rồi thì tự chuyển sang động tác kế tiếp
const BAI = [
  ['xoay', 'Xoay', 'Nắm tay lại rồi đưa qua trái, phải để xoay động cơ', 'Kéo chuột trên hình để xoay động cơ'],
  ['quay', 'Quay trục khuỷu', 'Chụm hai ngón vào núm vàng rồi quay đủ hai vòng', 'Kéo núm vàng quay đủ hai vòng'],
  ['no', 'Nổ máy', 'Nói “nổ máy” hoặc bấm nút Nổ máy', 'Bấm nút Nổ máy'],
  ['rut', 'Rút bugi', 'Chụm ngón vào bugi rồi kéo ra', 'Kéo bugi ra khỏi nắp máy'],
  ['bung', 'Bung', 'Chụm ngón vào chỗ trống rồi kéo sang phải', 'Bấm nút Bung ra'],
  ['rap', 'Ráp lại', 'Chụm ngón vào chỗ trống rồi kéo sang trái', 'Bấm nút Ráp lại'],
];
function veGoi() {
  $('bai').innerHTML = BAI.map((b) => `<li class="${may.xong[b[0]] ? 'x' : ''}">${b[1]}</li>`).join('');
  const b = BAI.find((x) => !may.xong[x[0]]); $('goi').textContent = b ? b[camera.bat ? 2 : 3] : camera.bat ? 'Chụm hai tay rồi kéo ra để phóng to' : 'Lăn chuột để phóng to';
}
const lua = [];
const may = dungMay(canh, {
  noi, xong: () => veGoi(),
  hoc: (n, t) => { $('hoc').textContent = n ? `Đã xem ${n} trên ${t} cụm` : ''; if (n === t) noi('Đã xem đủ bảy cụm'); },
  lua: (p) => { for (let i = 0; i < 70; i++) { const a = Math.random() * 6.283, v = 120 + Math.random() * 520; lua.push({x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0.35 + Math.random() * 0.55, t0: 0.9}); } },
});
const tt = new ThaoTac(may);
tiet = dungTiet({canh, may, theo, tt, g, tayCo: () => camera.bat, chu});

/* ---------- Kích thước ---------- */
let kPx = Math.min(W.devicePixelRatio || 1, 2);
function co() { canh.khung(innerWidth, innerHeight, kPx); const k = Math.min(W.devicePixelRatio || 1, 2); lop.width = innerWidth * k; lop.height = innerHeight * k; g.setTransform(k, 0, 0, k, 0, 0); }
addEventListener('resize', co); co();

/* ---------- Camera và bộ nhận bàn tay (MediaPipe Hands, chạy ngay trên máy) ---------- */
const HANDS = new URL('../../../ar/hands/', location.href).href;
const camera = {bat: false, luong: null, mat: 'user', doi: 0};
let hands = null, ban = false, luc = 0, cham = 40, muc = 1, soi = new SoiXa(), dem = 0; const cat = D.createElement('canvas'); cat.width = 640; cat.height = 360; const cg = cat.getContext('2d');
const taiJs = (u) => new Promise((ok, loi) => { const s = D.createElement('script'); s.src = u; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => loi(new Error('tải')); D.head.append(s); });
const LOI = {NotAllowedError: 'Camera chưa được cho phép. Bấm biểu tượng ổ khoá cạnh địa chỉ trang, cho phép Camera rồi bấm lại.', NotFoundError: 'Máy này không có camera. Vẫn dùng được bằng chuột hoặc chạm.', NotReadableError: 'Camera đang bị ứng dụng khác dùng. Đóng ứng dụng đó rồi bấm lại.'};
async function batCam() {
  const lan = ++camera.doi; $('loi').textContent = ''; $('batcam').disabled = true; $('batcam').textContent = 'Đang mở camera…';
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('trình duyệt không hỗ trợ camera');
    camera.luong?.getTracks().forEach((t) => t.stop());
    const st = await navigator.mediaDevices.getUserMedia({audio: false, video: {facingMode: camera.mat, width: {ideal: 1280}, height: {ideal: 720}, frameRate: {ideal: 30}}});
    if (lan !== camera.doi) { st.getTracks().forEach((t) => t.stop()); return; }
    camera.luong = st; video.srcObject = st; await video.play();
    video.classList.toggle('guong', st.getVideoTracks()[0].getSettings().facingMode !== 'environment');
    camera.bat = true; D.body.classList.add('cocam'); dongMo(); batDau(); veGoi(); if (tiet.B.bat) tiet.den(tiet.B.p, tiet.B.c);
  } catch (e) { tatCam(); $('mo').hidden = false; $('loi').textContent = LOI[e.name] || 'Không mở được camera: ' + e.message; return; } finally { $('batcam').disabled = false; $('batcam').textContent = 'Bật camera'; }
  try {
    if (!hands) {
      noi('Đang tải bộ nhận bàn tay, lần đầu hơi lâu…', 90000);
      if (!W.Hands) await taiJs(HANDS + 'hands.js');
      const h = new W.Hands({locateFile: (f) => HANDS + f}); muc = (navigator.hardwareConcurrency || 4) >= 6 && !/Mobi|Android/i.test(navigator.userAgent) ? 1 : 0;
      h.setOptions({maxNumHands: 2, modelComplexity: muc, minDetectionConfidence: 0.55, minTrackingConfidence: 0.5, selfieMode: false});
      h.onResults((r) => nhanAnh(r.multiHandLandmarks || [])); await h.initialize(); hands = h;
    }
    if (camera.bat && lan === camera.doi) { noi('Xoè bàn tay trước camera để bắt đầu'); bom(performance.now()); }
  } catch (e) { noi('Camera đã bật nhưng chưa nhận được bàn tay. Vẫn dùng được chuột và giọng nói', 9000); }
}
function tatCam() { camera.doi++; camera.bat = false; camera.luong?.getTracks().forEach((t) => t.stop()); camera.luong = null; video.srcObject = null; D.body.classList.remove('cocam'); theo.xoa(); veGoi(); nutCam(); }
let vungGui = [0, 0, 1];
async function bom(ts) {
  if (!camera.bat) return;
  if (!ban && ts - luc > 30 && video.readyState >= 2 && !D.hidden) {
    ban = true; luc = ts; const t0 = performance.now(); vungGui = soi.v;
    try {
      const [x, y, s] = vungGui, vw = video.videoWidth, vh = video.videoHeight;
      if (s === 1) await hands.send({image: video}); else { cat.height = Math.round(640 * vh / vw); cg.drawImage(video, x * vw, y * vh, s * vw, s * vh, 0, 0, cat.width, cat.height); await hands.send({image: cat}); }
    } catch (_) {}
    ban = false; cham = cham * 0.9 + (performance.now() - t0) * 0.1; dem++;
    if (muc === 1 && dem > 25 && cham > 65) { muc = 0; cham = 30; dem = 0; hands.setOptions({modelComplexity: 0}); } // máy yếu: chuyển bản nhẹ
  }
  requestAnimationFrame(bom);
}
// toạ độ 0..1 trong ảnh → điểm trên màn hình, khớp cách ảnh camera được cắt đầy khung và soi gương
function raMan(p) { const vw = video.videoWidth || 1280, vh = video.videoHeight || 720, k = Math.max(innerWidth / vw, innerHeight / vh), guong = video.classList.contains('guong'); return p.map((q) => { const x = innerWidth / 2 + (q.x - 0.5) * vw * k; return {x: guong ? innerWidth - x : x, y: innerHeight / 2 + (q.y - 0.5) * vh * k}; }); }
function nhanAnh(ds) { if (camera.bat) nhanTay(soi.doi(ds).map(raMan), performance.now()); }
let tayCuoi = 0; function nhanTay(ds, now) { tayCuoi = now; theo.nhan(ds, now, innerWidth); }

/* ---------- Chuột và cảm ứng: dùng chung luật với bàn tay ---------- */
const tro = new Map(); let daCham = false;
canvas.addEventListener('pointerdown', (e) => { if (tiet.bam(e.clientX, e.clientY)) return; canvas.setPointerCapture(e.pointerId); daCham = true; tro.set(e.pointerId, {id: 'c' + e.pointerId, dang: 'chum', chuot: true, sanSang: true, chum: {x: e.clientX, y: e.clientY}, long: {x: e.clientX, y: e.clientY}}); });
canvas.addEventListener('pointermove', (e) => { const t = tro.get(e.pointerId); if (t) { t.chum = t.long = {x: e.clientX, y: e.clientY}; } else if (e.pointerType === 'mouse') { const h = may.trung({x: e.clientX, y: e.clientY}); canvas.style.cursor = h ? 'grab' : ''; may.tro(h); } });
for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, (e) => tro.delete(e.pointerId));
canvas.addEventListener('wheel', (e) => { e.preventDefault(); may.phong(Math.exp(-e.deltaY * 0.0012), 0, 0); }, {passive: false});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

/* ---------- Lệnh: giọng nói, gõ, nút bấm ---------- */
function lenh(raw) {
  const l = hieu(raw); if (!l) return false; const [k, a] = l;
  if (k === 'pha') { if (tiet.B.bat) tiet.den(a - 1, 0); else tiet.vao(a - 1, 0); return true; }
  if (k === 'dapan' || k === 'tiep' || k === 'lui') { if (!tiet.B.bat) return false; if (k === 'dapan') tiet.dapAn(); else if (k === 'tiep') tiet.tiep(); else tiet.lui(); return true; }
  if (k === 'vo') { may.vo(a); noi({cat: 'Đã cắt đôi, nhìn thẳng vào bên trong', trong: 'Vỏ máy trong suốt', dac: 'Hiện vỏ máy như thật'}[a]); }
  else if (k === 'no') may.noMay(); else if (k === 'dung') may.dung(); else if (k === 'lai') { may.lai(); noi('Đã làm lại từ đầu'); }
  else if (k === 'bung') { may.denBung(a); noi(a ? 'Đã bung ra bảy cụm' : 'Đang ráp lại'); } else if (k === 'ki') may.denKi(a);
  else if (k === 'xoay') { may.xoayDen(a); noi('Đã xoay ' + {trai: 'sang trái', phai: 'sang phải', len: 'lên', xuong: 'xuống'}[a]); } else if (k === 'phong') { may.phong(a, 0, 0); noi(a > 1 ? 'Đã phóng to' : 'Đã thu nhỏ'); }
  else if (k === 'cum') may.chiCum(a); else if (k === 'rutbugi') may.rutBugi(); else if (k === 'lapbugi') may.lapBugi();
  return true;
}
const SR = W.SpeechRecognition || W.webkitSpeechRecognition; let rec = null, micBat = false;
function tatMic() { micBat = false; if (rec) { rec.onend = null; try { rec.stop(); } catch (_) {} rec = null; } $('mic').setAttribute('aria-pressed', 'false'); $('mic').textContent = $('tmic').textContent = 'Nói lệnh'; $('tmic').setAttribute('aria-pressed', 'false'); nghe(''); }
function doiMic() {
  if (micBat) return tatMic();
  if (!SR) { noi('Trình duyệt này không nhận giọng nói. Hãy dùng Chrome hoặc Edge'); return; }
  rec = new SR(); rec.lang = 'vi-VN'; rec.continuous = true; rec.interimResults = true;
  rec.onresult = (e) => { let t = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i], s = r[0].transcript.trim(); if (r.isFinal) { nghe(s, true); lenh(s); t = ''; } else t += ' ' + s; } if (t.trim()) nghe(t.trim().split(' ').slice(-12).join(' ')); };
  rec.onerror = (e) => { if (/not-allowed|service/.test(e.error)) { tatMic(); noi('Trình duyệt chưa cho dùng micro. Bấm biểu tượng ổ khoá cạnh địa chỉ trang để cho phép', 8000); } else if (e.error === 'network') { tatMic(); noi('Nhận giọng nói cần có mạng', 7000); } };
  rec.onend = () => { if (micBat) setTimeout(() => { try { rec?.start(); } catch (_) {} }, 250); };
  micBat = true; $('mic').setAttribute('aria-pressed', 'true'); $('mic').textContent = $('tmic').textContent = 'Đang nghe'; $('tmic').setAttribute('aria-pressed', 'true'); try { rec.start(); } catch (_) {}
}
const dongMo = () => { $('mo').hidden = true; nutCam(); };
const nutCam = () => { $('camnut').textContent = camera.bat ? 'Tắt camera' : 'Bật camera'; $('doicam').hidden = !camera.bat || !/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent); };
const batDau = () => { const m = location.hash.match(/^#pha([1-5])\.(\d)/); if (tiet.B.bat) return; if ($('kieu').querySelector(':checked').value === 'tiet') tiet.vao(m ? m[1] - 1 : 0, m ? m[2] - 1 : 0); };
$('batcam').onclick = () => batCam(); $('khongcam').onclick = () => { dongMo(); batDau(); veGoi(); }; $('nuttiet').onclick = () => tiet.vao(); $('tcam').onclick = () => batCam(); $('tmic').onclick = () => doiMic();
$('camnut').onclick = () => (camera.bat ? tatCam() : batCam()); $('doicam').onclick = () => { camera.mat = camera.mat === 'user' ? 'environment' : 'user'; batCam(); };
$('mic').onclick = doiMic; $('nutbung').onclick = () => lenh(dangBung() ? 'ráp lại' : 'bung ra'); $('nutcat').onclick = () => lenh(canh.N.vo === 'cat' ? 'trong suốt' : 'cắt đôi');
$('nutno').onclick = () => (may.T.no ? may.dung() : may.noMay()); $('nutlai').onclick = () => lenh('làm lại');
const dangBung = () => (may.T.bungDich ?? canh.N.bung) > 0.5;
addEventListener('keydown', (e) => {
  if (tiet.B.bat && $('mo').hidden && !/INPUT|SELECT/.test(e.target.tagName)) { // phím mũi tên, phím số và bút trình chiếu
    const f = {ArrowRight: tiet.buocToi, PageDown: tiet.buocToi, ArrowLeft: tiet.lui, PageUp: tiet.lui}[e.key]; if (f) { e.preventDefault(); return f(); } if (/^[1-5]$/.test(e.key)) return tiet.den(+e.key - 1, 0);
  } if (e.key === ' ' && e.target === D.body) { e.preventDefault(); $('nutno').click(); } });

/* ---------- Vẽ bàn tay, tia lửa, thẻ chữ ---------- */
const XUONG = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12], [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [0, 17]];
function veLop(now, dt) {
  g.clearRect(0, 0, innerWidth, innerHeight); g.lineCap = g.lineJoin = 'round';
  const T = may.T;
  // Chỗ cầm được: núm tay quay và bugi
  if (canh.N.bung < 0.02 && canh.N.hien >= 0.98) {
    const n = canh.numTay(), b = canh.dauBugi(), k = (now / 1400) % 1, r = Math.max(15, Math.min(innerWidth, innerHeight) * 0.026);
    for (const [p, id, ten] of [[n, 'tayquay', 'Tay quay'], [b, 'bugi', 'Bugi']]) {
      if (!may.duoc(id === 'bugi' ? 'bugi' : 'quay')) continue;
      const cam = T.cam === id, trung = T.tro === id; g.strokeStyle = cam || trung ? '#ffb02e' : 'rgba(255,255,255,.85)'; g.lineWidth = cam || trung ? 4 : 2; g.beginPath(); g.arc(p.x, p.y, r * (cam ? 1.15 : trung ? 1.35 : 1), 0, 7); g.stroke();
      if (!cam && !T.cam) { g.globalAlpha = 1 - k; g.beginPath(); g.arc(p.x, p.y, r * (1 + k * 0.9), 0, 7); g.stroke(); g.globalAlpha = 1; }
      if (!cam) chu(ten, p.x + (id === 'bugi' ? r + 8 : r + 8), p.y - r * 0.4, 'left');
    }
    if (T.quayTay) { const c = canh.tamKhuyu(), R = Math.hypot(n.x - c.x, n.y - c.y); g.setLineDash([3, 11]); g.strokeStyle = 'rgba(255,176,46,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(c.x, c.y, R, 0, 7); g.stroke(); g.setLineDash([]); }
  }
  if (canh.N.bung > 0.9 && !T.cam) for (const c of CUM) { const k = canh.khungCum(c.id); if (canh.doc()) chu(c.ten, Math.min(innerWidth - 8, k.r + 10), k.y, 'left', innerWidth < 700 ? 13 : 0); else chu(c.ten, k.x, k.d + 22 + (CUM.indexOf(c) % 2) * 26, 'center'); }
  if (tiet.B.bat) tiet.ve(now);
  for (const t of theo.ds) {
    const viec = t.dang !== 'xoe' && t.sanSang, m = viec ? '#ffb02e' : '#bff3ff';
    g.globalAlpha = t.sanSang ? 1 : 0.45;
    for (const [w, s] of [[9, viec ? 'rgba(255,140,0,.28)' : 'rgba(60,200,255,.28)'], [2.5, m]]) { g.lineWidth = w; g.strokeStyle = s; g.beginPath(); for (const l of XUONG) l.forEach((i, k) => g[k ? 'lineTo' : 'moveTo'](t.p[i].x, t.p[i].y)); g.stroke(); }
    g.fillStyle = '#fff'; for (const q of t.p) { g.beginPath(); g.arc(q.x, q.y, 3, 0, 7); g.fill(); }
    if (t.dang !== 'nam') { g.beginPath(); g.arc(t.chum.x, t.chum.y, t.dang === 'chum' ? 9 : 8 + Math.min(1, t.khe) * 16, 0, 7); g.lineWidth = 3; g.strokeStyle = m; g.stroke(); if (viec) { g.fillStyle = m; g.fill(); } }
    g.globalAlpha = 1;
  }
  if (lua.length) { g.globalCompositeOperation = 'lighter'; for (let i = lua.length - 1; i >= 0; i--) { const s = lua[i]; s.t -= dt; if (s.t <= 0) { lua.splice(i, 1); continue; } s.vy += 700 * dt; const x = s.x, y = s.y; s.x += s.vx * dt; s.y += s.vy * dt; g.globalAlpha = Math.min(1, s.t * 2.4); g.strokeStyle = s.t > 0.4 ? '#fff3c4' : '#ff9d2e'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - s.vx * 0.022, y - s.vy * 0.022); g.lineTo(s.x, s.y); g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
}
function chu(t, x, y, can, co) { g.font = `600 ${co || Math.max(14, Math.min(22, innerWidth * 0.0125))}px "Be Vietnam Pro",system-ui,sans-serif`; g.textAlign = can; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = 'rgba(8,14,20,.82)'; g.strokeText(t, x, y); g.fillStyle = '#fff'; g.fillText(t, x, y); }
let theCu = '';
function veThe(now) {
  const k = tiet.B.bat ? null : may.theKi(now), c = !k && may.T.theCum ? CUM.find((x) => x.id === may.T.theCum) : null, el = $('the');
  const s = k ? `${k.i}|${k.ten}|${k.y}|${k.p}` : c ? c.id : '';
  el.classList.toggle('duoi', !!c); if (s !== theCu) { theCu = s; el.hidden = !s; if (k) { el.style.setProperty('--m', k.mau); el.innerHTML = `<b>${k.ten}</b><span>${k.y}</span>${k.p ? `<span>${k.p}</span>` : ''}<i>${[0, 1, 2, 3].map((i) => `<u class="${i === k.i ? 'o' : ''}"></u>`).join('')}</i>`; } else if (c) { el.style.setProperty('--m', '#ffb02e'); el.innerHTML = `<b>${c.ten}</b><span>${c.y}</span>`; } }
}

/* ---------- Vòng lặp ---------- */
let truoc = performance.now(), nhip = 16, khungSo = 0, tuDong = true;
function buoc(now, dt) {
  if (camera.bat || theo.ds.length) { theo.ds = theo.ds.filter((t) => now - t.thay < 420); }
  tt.nhan([...tro.values(), ...theo.ds], now); if (daCham && !tro.size && !theo.ds.length && !tt.viec) { daCham = false; may.tro(null); }
  if (tiet.B.bat) tiet.buoc(now, dt);
  may.buoc(dt, now); canh.ve(); veLop(now, dt); veThe(now);
  if (hetNoi && now > hetNoi) { hetNoi = 0; $('dap').textContent = ''; } if (hetNghe && now > hetNghe) { hetNghe = 0; nghe(''); hetNghe = 0; }
  $('nutno').textContent = may.T.no ? 'Tắt máy' : 'Nổ máy'; $('nutbung').textContent = dangBung() ? 'Ráp lại' : 'Bung ra'; $('nutcat').textContent = canh.N.vo === 'cat' ? 'Trong suốt' : 'Cắt đôi';
}
function vong(now) {
  if (!tuDong) return; requestAnimationFrame(vong); const ms = now - truoc; truoc = now; if (D.hidden) return;
  nhip = nhip * 0.95 + Math.min(200, ms) * 0.05; if (++khungSo > 90 && nhip > 30 && kPx > 1) { kPx = Math.max(1, kPx - 0.5); khungSo = 0; co(); } // máy yếu: giảm độ nét, giữ mượt
  buoc(now, Math.min(0.1, Math.max(0.001, ms / 1000)));
}
veGoi(); nutCam(); requestAnimationFrame(vong);
if (/kieu=tudo/.test(location.search)) $('kieu').querySelector('[value=tudo]').checked = true;
W.CAM_TAY = {tiet, canh, may, tt, theo, nhanTay, lenh, camera, soi, CUM, dist, thongSo: () => ({ms: Math.round(cham), khungHinh: Math.round(1000 / nhip), muc, vung: soi.v, tay: theo.ds.map((t) => t.dang), viec: tt.viec?.k || null}), tay: (n) => { tuDong = false; return n; }, buoc};
const q = new URLSearchParams(location.search).get('ar'); if (q === 'cam') batCam();
