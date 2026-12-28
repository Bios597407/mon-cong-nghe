import {dungCanh} from './canh.js';
import {HopSo, HaiTay, COT, KHUNG} from './hop_so.js';
import {dungCamera} from './camera_tay.js';
import {hieu} from './loi_noi.js';
import {CAU, BANG, PHUT} from './kich_ban.js';

const D = document, $ = (i) => D.getElementById(i), W = window, canvas = $('cv'), lop = $('lop'), g = lop.getContext('2d');
const CAM = '#ffb02e'; let canh;
try { canh = dungCanh(canvas); } catch (e) { // máy tắt đồ hoạ 3D: nói rõ cách bật, không để trang đứng im
  $('loi').textContent = 'Trình duyệt này chưa bật đồ hoạ 3D (WebGL). Mở bằng Chrome hoặc Edge, vào Cài đặt, mục Hệ thống, bật “Sử dụng tính năng tăng tốc đồ hoạ”, rồi mở lại trang.'; $('batcam').disabled = $('khongcam').disabled = true; throw e;
}
const B = {c: 0, hien: false, moc: null, qua: 0}; let gio = 0, hetNhac = 0, hetNghe = 0, gb = null, daSang = 0;
const cau = () => CAU[B.c];
const noi = (t, giay = 4, vang = false) => { $('nhac').textContent = t; $('nhac').hidden = !t; $('nhac').classList.toggle('vang', vang); hetNhac = gio + giay; };
const nghe = (t, chot) => { $('nghe').textContent = t; $('nghe').hidden = !t; hetNghe = gio + (chot ? 2.6 : 6); };

/* ---------- Hộp số ---------- */
const hop = new HopSo((k, so) => {
  if (k === 'kep') noi(cam.C.bat ? 'Cần số chưa đi được vì chưa đạp li hợp. Chụm tay kia lại để đạp, hoặc nói “đạp côn”.' : 'Cần số chưa đi được vì chưa đạp li hợp. Bấm nút Đạp li hợp trước.', 4, true);
  else if (k === 'phanh') noi(so === 'R' ? 'Xe còn đang chạy tới. Đang phanh cho xe dừng hẳn rồi mới vào số lùi.' : 'Xe còn đang chạy lùi. Đang phanh cho xe dừng hẳn rồi mới vào số tiến.', 3, true);
  else if (k === 'vao') { daSang = gio; if (hetNhac) { hetNhac = 0; $('nhac').hidden = true; } }
});
const ht = new HaiTay(hop, {num: canh.num, rNum: canh.rNum, xoay: canh.xoay, giua: () => innerWidth / 2, hienKhe: () => hienKhe()});
const denSo = (so) => { ht.boHet(); hop.tuDong(so); };
// Li hợp bằng nút: giữ thì đạp, chạm nhanh thì khoá để rảnh tay gạt số
let khoa = false, tuLuc = 0, dangKhoa = false; const datKhoa = (v) => { khoa = v; hop.dap('khoa', v); };
$('dap').addEventListener('pointerdown', (e) => { e.preventDefault(); $('dap').setPointerCapture?.(e.pointerId); tuLuc = performance.now(); dangKhoa = khoa; if (!khoa) hop.dap('nut'); });
for (const k of ['pointerup', 'pointercancel']) $('dap').addEventListener(k, () => { const nhanh = performance.now() - tuLuc < 280; hop.dap('nut', false); if (dangKhoa) datKhoa(false); else if (nhanh && k === 'pointerup') datKhoa(true); });
$('dap').addEventListener('contextmenu', (e) => e.preventDefault());
$('dap').addEventListener('click', (e) => { if (e.detail === 0) datKhoa(!khoa); }); // bàn phím
$('so').innerHTML = ['N', '1', '2', '3', '4', 'R'].map((s) => `<button type="button" data-so="${s}">${s}</button>`).join('');
$('so').onclick = (e) => { const s = e.target.dataset.so; if (s) { ht.boHet(); hop.den(s); } };

/* ---------- Câu hỏi ---------- */
const boc = (t) => t.replace(/[<>&]/g, '');
function veCau() {
  const q = cau(), da = B.hien; $('sc').textContent = da ? (q.bang ? 'Đáp án phiếu' : 'Đáp án ' + q.so.split(' trên')[0].toLowerCase()) : q.so; $('sc').classList.toggle('da', da); $('ch').textContent = da ? q.d : q.h; $('ch').classList.toggle('dai', (da ? q.d : q.h).length > 58);
  $('hda').hidden = da; $('clui').disabled = B.c === 0 && !da; $('ct').hidden = B.c === CAU.length - 1; $('ct').classList.toggle('chinh', da);
  $('bang').hidden = !q.bang; if (q.bang) $('bang').innerHTML = `<table><thead><tr>${['Tay số', 'Tỉ số truyền', 'Trục ra, vòng/phút', 'Chiều quay'].map((t) => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${BANG.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((o) => `<td>${da ? boc(o) : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  history.replaceState(null, '', '#cau' + (B.c + 1)); cho();
}
function den(c) { B.c = Math.max(0, Math.min(CAU.length - 1, c)); B.hien = false; if (!cau().bang) { denSo('N'); if (hop.ra < -25) hop.phanh = true; } veCau(); } // đang chạy lùi mà sang câu khác: phanh dừng xe trước
function dapAn() { if (B.hien) return; B.hien = true; if (cau().den) denSo(cau().den); veCau(); }
const tiep = () => { if (B.c < CAU.length - 1) den(B.c + 1); }, lui = () => (B.hien ? den(B.c) : den(B.c - 1)), buocToi = () => (B.hien ? tiep() : dapAn());
$('hda').onclick = dapAn; $('ct').onclick = tiep; $('clui').onclick = lui;

/* ---------- Kích thước, chỗ đặt mô hình ---------- */
// Bảng khe số có chỗ đứng riêng. Máy tính: bên phải, dưới các ô số. Điện thoại: phía trên hộp số; máy thấp quá thì chỉ hiện lúc đạp li hợp hoặc cầm cần.
let khePhu = false; const hienKhe = () => !cau().bang && (!khePhu || !!hop.cam || hop.giu.size > 0);
let kPx = Math.min(W.devicePixelRatio || 1, 2);
function cho() {
  const d = $('duoi').offsetHeight, t = $('tren').offsetHeight, hep = innerWidth < 760; D.documentElement.style.setProperty('--d', d + 'px'); D.documentElement.style.setProperty('--t', t + 'px');
  if (hep) {
    const da = B.hien && !cau().bang, b = d + (da ? 212 : 176), L = Math.min(62, innerWidth * 0.16), Ly = 42, cao = 2 * (Ly + L * KHUNG.ry), tr = t + 84; khePhu = da || innerHeight - tr - cao - b < 170;
    hop.khe = {x: innerWidth / 2, y: tr + cao / 2, L, Ly}; Object.assign(canh.le, {l: 8, r: 8, t: khePhu ? t + 128 : tr + cao + 4, b});
  } else {
    const o = $('phai').getBoundingClientRect(), tr = (o.height ? o.bottom : t + 245) + 12, con = innerHeight - d - 12 - tr, L = Math.max(58, Math.min(innerWidth * 0.076, innerHeight * 0.134, con / (2 * (0.82 + KHUNG.ry)))), Ly = L * 0.82; khePhu = false;
    const x = innerWidth * 0.86 - L; hop.khe = {x, y: tr + con / 2, L, Ly}; Object.assign(canh.le, {l: Math.max(220, innerWidth * 0.172), r: innerWidth - (x - L * KHUNG.rx - 6), t: t + innerHeight * 0.05, b: d + 20});
  }
}
function co() { canh.khung(innerWidth, innerHeight, kPx); const k = Math.min(W.devicePixelRatio || 1, 2); lop.width = innerWidth * k; lop.height = innerHeight * k; g.setTransform(k, 0, 0, k, 0, 0); cho(); }
addEventListener('resize', co);

/* ---------- Camera ---------- */
const nutCam = () => { $('tcam').textContent = cam.C.bat ? 'Tắt camera' : 'Bật camera'; };
const cam = dungCamera($('cam'), {noi, doi: () => { nutCam(); }});
async function batCam() { for (const i of ['batcam', 'tcam']) { $(i).disabled = true; } $('loi').textContent = ''; $('batcam').textContent = 'Đang mở camera…'; const l = await cam.bat(); for (const i of ['batcam', 'tcam']) $(i).disabled = false; $('batcam').textContent = 'Bật camera'; if (l) { $('mo').hidden = false; $('loi').textContent = l; } else batDau(); }
const batDau = () => { $('mo').hidden = true; if (!B.moc) B.moc = performance.now(); };
$('batcam').onclick = batCam; $('khongcam').onclick = batDau; $('tcam').onclick = () => (cam.C.bat ? cam.tat() : batCam());

/* ---------- Chuột và cảm ứng ---------- */
const tro = new Map(), diem = (e) => ({x: e.clientX, y: e.clientY});
canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); tro.set(e.pointerId, {id: 'c' + e.pointerId, dang: 'chum', chuot: true, sanSang: true, chum: diem(e), long: diem(e)}); });
canvas.addEventListener('pointermove', (e) => { const t = tro.get(e.pointerId); if (t) t.chum = t.long = diem(e); else if (e.pointerType === 'mouse') { const p = diem(e), gan = (n) => Math.hypot(n.x - p.x, n.y - p.y) < canh.rNum(); canvas.style.cursor = gan(canh.num()) || hienKhe() && gan(hop.num()) ? 'grab' : ''; } });
for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, (e) => tro.delete(e.pointerId)); canvas.addEventListener('contextmenu', (e) => e.preventDefault());

/* ---------- Giọng nói, bàn phím ---------- */
function lenh(raw) {
  const l = hieu(raw); if (!l) return false; const [k, a] = l;
  if (k === 'dapan') dapAn(); else if (k === 'tiep') tiep(); else if (k === 'lui') lui(); else if (k === 'lai') { datKhoa(false); canh.lai(); denSo('N'); }
  else if (k === 'con') datKhoa(a); else if (k === 'so') { if (hop.catHet) { ht.boHet(); hop.den(a); } else denSo(a); }
  return true;
}
const SR = W.SpeechRecognition || W.webkitSpeechRecognition; let rec = null, mic = false;
function tatMic() { mic = false; if (rec) { rec.onend = null; try { rec.stop(); } catch (_) {} rec = null; } $('tmic').setAttribute('aria-pressed', 'false'); $('tmic').textContent = 'Nói lệnh'; nghe(''); }
$('tmic').onclick = () => {
  if (mic) return tatMic(); if (!SR) return noi('Trình duyệt này không nhận giọng nói. Hãy dùng Chrome hoặc Edge.');
  rec = new SR(); rec.lang = 'vi-VN'; rec.continuous = true; rec.interimResults = true;
  rec.onresult = (e) => { let t = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i], s = r[0].transcript.trim(); if (r.isFinal) { nghe(s, true); lenh(s); t = ''; } else t += ' ' + s; } if (t.trim()) nghe(t.trim().split(' ').slice(-12).join(' ')); };
  rec.onerror = (e) => { if (/not-allowed|service/.test(e.error)) { tatMic(); noi('Trình duyệt chưa cho dùng micro. Bấm biểu tượng ổ khoá cạnh địa chỉ trang để cho phép.', 8); } else if (e.error === 'network') { tatMic(); noi('Nhận giọng nói cần có mạng.', 7); } };
  rec.onend = () => { if (mic) setTimeout(() => { try { rec?.start(); } catch (_) {} }, 250); };
  mic = true; $('tmic').setAttribute('aria-pressed', 'true'); $('tmic').textContent = 'Đang nghe'; try { rec.start(); } catch (_) {}
};
addEventListener('keydown', (e) => {
  if (!$('mo').hidden || e.ctrlKey || e.metaKey || e.altKey) return; const f = {ArrowRight: buocToi, PageDown: buocToi, ArrowLeft: lui, PageUp: lui}[e.key]; if (f) { e.preventDefault(); return f(); }
  if (e.key === ' ' && !/BUTTON|A/.test(e.target.tagName)) { e.preventDefault(); hop.dap('phim'); } const s = e.key.toUpperCase(); if (/^[1-4NR]$/.test(s) && !e.repeat) { ht.boHet(); hop.den(s); }
});
addEventListener('click', (e) => { if (e.detail > 0 && D.activeElement?.tagName === 'BUTTON') D.activeElement.blur(); }); // để phím cách và bút trình chiếu không bấm nhầm nút vừa chạm
addEventListener('keyup', (e) => { if (e.key === ' ') hop.dap('phim', false); }); addEventListener('blur', () => { hop.dap('phim', false); hop.dap('nut', false); });

/* ---------- Vẽ lớp phủ ---------- */
const XUONG = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12], [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [0, 17]];
function chu(t, x, y, can = 'center', c = '#fff', cs = 0) { g.font = `700 ${cs || Math.max(14, Math.min(24, innerWidth * 0.0135))}px "Be Vietnam Pro",system-ui,sans-serif`; g.textAlign = can; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = 'rgba(8,14,20,.85)'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); }
const vong = (p, r, m, w) => { g.strokeStyle = m; g.lineWidth = w; g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.stroke(); };
function net(ds, m, w, vien = true) { for (const [s, k] of vien ? [['#111c26', w + 5], [m, w]] : [[m, w]]) { g.strokeStyle = s; g.lineWidth = k; g.beginPath(); ds.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x, p.y)); g.stroke(); } }
function veKhe(now) { // bảng khe số đứng yên, núm vàng là chỗ cần đang đứng
  const c = hop.khe, L = c.L, Ly = c.Ly, P = (x, y) => ({x: c.x + x * L, y: c.y + y * Ly}), mo = hop.catHet, cam = hop.cam, ben = hop.dy < 0 ? 0 : 1, dich = cam && mo && Math.abs(hop.dy) > 0.35 ? COT[hop.cot][ben] : null;
  g.globalAlpha = 0.78; g.fillStyle = '#0c141b'; g.beginPath(); g.roundRect(c.x - L * KHUNG.rx, c.y - Ly - L * KHUNG.ry, L * KHUNG.rx * 2, (Ly + L * KHUNG.ry) * 2, L * 0.2); g.fill(); g.globalAlpha = 1;
  const m = mo ? '#fff' : '#8b979f', w = Math.max(5, L * 0.12); g.strokeStyle = m; g.lineWidth = w; g.beginPath(); g.moveTo(P(-1, 0).x, P(-1, 0).y); g.lineTo(P(1, 0).x, P(1, 0).y); COT.forEach((h, i) => h.forEach((s, j) => { if (s) { g.moveTo(P(i - 1, 0).x, P(i - 1, 0).y); g.lineTo(P(i - 1, j ? 1 : -1).x, P(i - 1, j ? 1 : -1).y); } })); g.stroke();
  COT.forEach((h, i) => h.forEach((s, j) => { if (s) { const p = P(i - 1, j ? 1 : -1); chu(s, p.x, p.y + (j ? 1 : -1) * L * 0.52, 'center', hop.so === s || dich === s ? CAM : m, Math.max(18, L * 0.4)); } }));
  if (dich) net([P(hop.cot - 1, 0), P(hop.cot - 1, ben ? 1 : -1)], CAM, w, false);
  const q = P(hop.x, hop.y), r = Math.max(13, L * 0.23); g.fillStyle = CAM; g.beginPath(); g.arc(q.x, q.y, r, 0, 7); g.fill(); vong(q, r, '#111c26', 3); if (cam) vong(q, r * 1.35, CAM, 4); else { const k = (now / 1400) % 1; g.globalAlpha = 1 - k; vong(q, r * (1 + k * 0.8), '#fff', 2.5); g.globalAlpha = 1; }
  return q;
}
let vachChay = 0;
function veLop(now, dt) {
  g.clearRect(0, 0, innerWidth, innerHeight); g.lineCap = g.lineJoin = 'round'; if (cau().bang) return veTay();
  { const l = canh.liHop(), mo = hop.catHet, dong = hop.con <= 0.12; chu(mo ? 'Li hợp cắt' : dong ? 'Li hợp đóng' : 'Li hợp đang trượt', l.p.x, l.p.y, 'center', mo ? CAM : '#fff'); }
  const n = canh.num(), r = Math.max(15, Math.min(innerWidth, innerHeight) * 0.026), cc = hop.cam;
  if (B.hien && hop.so !== 'N' && !hop.catHet) { const ds = canh.duong(hop.so); net(ds, CAM, 5); vachChay += dt * (1 - hop.con) * 60; g.setLineDash([4, 22]); g.lineDashOffset = -vachChay; net(ds, '#fff', 5, false); g.setLineDash([]); const [a, b] = ds.slice(-2), t = Math.atan2(b.y - a.y, b.x - a.x), l = 15; net([{x: b.x - l * Math.cos(t - 0.7), y: b.y - l * Math.sin(t - 0.7)}, b, {x: b.x - l * Math.cos(t + 0.7), y: b.y - l * Math.sin(t + 0.7)}], CAM, 5); }
  if (B.hien && cau().lui && hop.so === 'R') { const p = canh.idler(), y = innerHeight - canh.le.b - (innerWidth < 760 ? 16 : 4); net([p, {x: p.x, y}], '#fff', 3); g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, 5, 0, 7); g.fill(); chu('Bánh răng trung gian', Math.min(p.x, innerWidth - 110), y + 12, 'center', CAM); }
  vong(n, r, cc ? CAM : '#fff', cc ? 4 : 2.5); chu('Cần số', n.x + r + 10, n.y, 'left'); if (!hienKhe()) return veTay();
  const v = [...ht.viec.values()].find((q) => q.k === 'can'), m = hop.num(); veKhe(now); if (v && cc && Math.hypot(v.x - m.x, v.y - m.y) > hop.khe.L * 0.5) { g.setLineDash([4, 9]); net([v, m], CAM, 3, false); g.setLineDash([]); }
  veTay();
}
function veTay() {
  for (const t of cam.theo.ds) {
    const v = ht.viec.get(t.id), m = v ? CAM : '#bff3ff'; g.globalAlpha = t.sanSang || v ? 1 : 0.45;
    for (const [w, s] of [[9, v ? 'rgba(255,140,0,.28)' : 'rgba(60,200,255,.28)'], [2.5, m]]) { g.lineWidth = w; g.strokeStyle = s; g.beginPath(); for (const l of XUONG) l.forEach((i, k) => g[k ? 'lineTo' : 'moveTo'](t.p[i].x, t.p[i].y)); g.stroke(); }
    g.fillStyle = '#fff'; for (const q of t.p) { g.beginPath(); g.arc(q.x, q.y, 3, 0, 7); g.fill(); }
    if (t.dang !== 'nam') { g.beginPath(); g.arc(t.chum.x, t.chum.y, t.dang === 'chum' ? 9 : 8 + Math.min(1, t.khe) * 16, 0, 7); g.lineWidth = 3; g.strokeStyle = m; g.stroke(); if (v) { g.fillStyle = m; g.fill(); } }
    if (v?.k === 'con') chu('Đang đạp li hợp', t.p[0].x, t.p[0].y + 24, 'center', CAM); g.globalAlpha = 1;
  }
}

/* ---------- Bảng số, lời nhắc ---------- */
const soVn = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ' '), ti = (v) => v.toFixed(1).replace('.', ',');
const dat = (i, t) => { if ($(i).innerHTML !== t) $(i).innerHTML = t; };
function veBang() {
  const da = B.hien, ngat = hop.so === 'N' || hop.con >= 0.78, troi = ngat && Math.abs(gb.ra) > 25, ra = Math.abs(gb.ra) > 0.985 * Math.abs(gb.outRpm) ? Math.abs(gb.outRpm) : Math.abs(gb.ra);
  dat('ten', !da || hop.so !== 'R' ? 'Trục ra' : 'Trục ra, quay ngược'); dat('ra', !da ? '?' : troi ? 'Quay theo đà xe' : ngat ? 'Không được kéo' : `${soVn(Math.round(ra / 10) * 10)} <small>vòng/phút</small>`); $('ora').classList.toggle('toi', da); $('ra').classList.toggle('chu', da && ngat);
  const i = Math.abs(gb.ratio); $('ti').hidden = !da || ngat || cau().bang; if (!$('ti').hidden) { dat('td', hop.so === '4' ? 'Bằng động cơ' : `Giảm ${ti(i)} lần`); dat('mm', hop.so === '4' ? 'Giữ nguyên' : `Tăng ${ti(i)} lần`); }
  for (const b of $('so').children) b.setAttribute('aria-pressed', b.dataset.so === hop.so); const d = hop.giu.size > 0; $('dap').classList.toggle('on', d); $('dap').textContent = d ? 'Đang đạp li hợp' : 'Đạp li hợp'; $('dap').setAttribute('aria-pressed', d);
  const tay = cam.C.bat, giuCan = !!hop.cam; let t;
  if (cau().bang) t = ''; else if (tay && !cam.theo.ds.length) t = 'Giơ hai bàn tay lên trước camera'; else if (d && hop.so !== 'N' && gio - daSang < 6 && !hop.auto) t = tay ? 'Đã vào số. Mở tay trái ra để nối li hợp' : khoa ? 'Đã vào số. Bấm lại nút để nhả li hợp' : 'Đã vào số. Nhả li hợp ra';
  else if (d) t = tay ? (giuCan ? 'Kéo theo khe tới số cần vào' : 'Chụm tay phải vào núm cần số rồi kéo') : 'Kéo núm vàng, hoặc bấm tay số'; else t = tay ? 'Chụm tay trái lại để đạp li hợp' : 'Bấm Đạp li hợp, rồi kéo núm vàng';
  dat('tg', t); $('tg').hidden = !t || !$('nhac').hidden || B.hien && innerWidth < 760;
  if (B.moc) { const con = PHUT * 60 - (performance.now() - B.moc) / 1000; dat('gio', con >= 0 ? `Còn ${Math.ceil(con / 60)} phút` : `Quá ${Math.ceil(-con / 60)} phút`); $('gio').classList.toggle('qua', con < 0); } else dat('gio', `${PHUT} phút`);
}

/* ---------- Vòng lặp ---------- */
let truoc = performance.now(), nhip = 16, khungSo = 0, tuDong = true, dCu = 0;
function buoc(now, dt) {
  gio += dt; const T = cam.theo; T.ds = T.ds.filter((t) => now - t.thay < 420);
  ht.nhan([...tro.values(), ...T.ds], now); hop.buoc(dt); gb = canh.buoc(dt, hop); canvas.style.visibility = cau().bang ? 'hidden' : ''; if (!cau().bang) canh.ve(); veLop(now, dt); veBang();
  if (hetNhac && gio > hetNhac) { hetNhac = 0; $('nhac').hidden = true; } if (hetNghe && gio > hetNghe) { hetNghe = 0; $('nghe').hidden = true; }
  const d = $('duoi').offsetHeight; if (d !== dCu) { dCu = d; cho(); }
}
function vongLap(now) {
  if (!tuDong) return; requestAnimationFrame(vongLap); const ms = now - truoc; truoc = now; if (D.hidden) return;
  nhip = nhip * 0.95 + Math.min(200, ms) * 0.05; if (++khungSo > 90 && nhip > 30 && kPx > 1) { kPx = Math.max(1, kPx - 0.5); khungSo = 0; co(); }
  buoc(now, Math.min(0.1, Math.max(0.001, ms / 1000)));
}
co(); den(+(location.hash.match(/^#cau([1-4])$/)?.[1] || 1) - 1); nutCam(); requestAnimationFrame(vongLap);
W.HOP_SO = {B, hop, ht, canh, cam, lenh, den, dapAn, tiep, lui, nhanTay: cam.nhanTay, buoc, tay: () => { tuDong = false; }, thongSo: () => ({...cam.thongSo(), khungHinh: Math.round(1000 / nhip)})};
