// Tiết dạy 5 pha: đoán → quan sát → trả lời → chốt. Tệp này chỉ lo trình tự và hiển thị; nội dung ở kich_ban.js.
import {PHA, DIEM, BANG, TEN_KI, LI_DO} from './kich_ban.js';
import {liftIn, liftEx, E, R} from '../kin.js';
import {CUM, R_TAY} from './canh.js';
import {CROWN_TDC, CROWN_BDC, YC, CAMY} from '../engine.js';
const mod = (a, n) => ((a % n) + n) % n, GIU = 1000;
const MAUK = ['#2f7fb8', '#7a5ab8', '#d9541e', '#6d665c'];

export function dungTiet({canh, may, theo, tt, tayCo, chu, g}) {
  const D = document, $ = (i) => D.getElementById(i), {N, S} = canh, T = may.T;
  const B = {bat: false, p: 0, c: 0, hien: false, qua: PHA.map(() => 0), moc: 0, ten: new Set(), dang: null, chon: null, giu: null, sang: null, bo: ''};
  const pha = () => PHA[B.p], cau = () => pha().cau[B.c], tt_ = () => ({...(cau().vao || {}), ...(B.hien ? cau().ra || {} : {})});
  const thuoc = (k) => cau()[k] ?? pha()[k];

  $('tp').innerHTML = PHA.map((x, i) => `<button type="button" data-p="${i}">${i + 1}. ${x.ten}</button>`).join('');
  $('tpc').innerHTML = PHA.map((x, i) => `<option value="${i}">Pha ${i + 1}. ${x.ten}, ${x.phut} phút</option>`).join('');
  $('kis').innerHTML = TEN_KI.map((t, i) => `<button type="button" data-k="${i}">${t}</button>`).join('');
  $('dh').innerHTML = [0, 1, 2, 3].map((i) => { const a = (i * 90 + 3) * Math.PI / 180, b = (i * 90 + 87) * Math.PI / 180, f = (x) => `${(100 + 76 * Math.sin(x)).toFixed(1)} ${(100 - 76 * Math.cos(x)).toFixed(1)}`; return `<path d="M${f(a)}A76 76 0 0 1 ${f(b)}"/>`; }).join('') + '<circle r="13"/><text x="100" y="106" id="dhg"></text><text x="100" y="131" class="n">trên 720°</text>';
  const cung = [...$('dh').querySelectorAll('path')], cham = $('dh').querySelector('circle');

  function datMay(v, tucThi) {
    if (T.bugiNgoai && !v.rutBugi) may.lapBugi(true);
    if (v.vo) N.vo = v.vo;
    if (v.xich) { T.bungDich = 0; N.vo = 'trong'; T.yawDich = Math.round((N.yaw - 162) / 360) * 360 + 162; T.pitchDich = 6; }
    if (v.bung === 1) may.denBung(1);
    if (v.chay) may.noMay(); else if (!v.rutBugi) may.dung(true);
    if (v.rutBugi) may.rutBugi();
    if (v.psi !== undefined) {
      const d = v.psi === 'bat' ? Math.floor(Math.random() * 4) * 180 + 55 + Math.random() * 70 : v.psi;
      if (tucThi) { S.psi = d; T.psiDich = null; } else T.psiDich = d;
    }
    if (v.sang) { T.chi = v.sang; T.chiDen = 1e15; } else if (T.chiDen > 1e14) T.chi = null;
  }
  // vào một câu: đưa máy về đúng trạng thái lúc hỏi
  function vaoCau(doiPha) {
    const q = cau(), v = {vo: pha().vo, ...(q.vao || {})};
    B.hien = false; B.chon = null; B.giu = null; B.dang = null; T.troi = 0; T.theCum = null; $('the').hidden = true;
    if (doiPha || v.xich || B.xich) {
      if (!v.xich) { T.yawDich = Math.round(N.yaw / 360) * 360 + (v.vo === 'cat' ? 12 : 24); T.pitchDich = 8; }
      Object.assign(N, {zoom: 1, px: 0, py: 0});
    }
    if (B.p !== 3 || doiPha) T.bungDich = N.bung > 0.02 ? 0 : null;
    if (doiPha) { B.ten.clear(); T.daHoc.clear(); $('hoc').textContent = ''; T.tongXoay = 0; T.theCum = null; }
    B.xich = !!v.xich; datMay(v, true); veChu();
  }
  function dapAn() { const q = cau(); if (!q.d || B.hien) return false; B.hien = true; if (B.p === 1) $('the').hidden = true; if (B.p === 0) N.vo = pha().vo; if (q.vao?.psi >= 0 && q.ra?.psi && mod(q.ra.psi - S.psi, 720) > q.ra.psi - q.vao.psi + 5) S.psi = q.vao.psi; /* lớp đã quay quá thì chiếu lại đúng kì này từ đầu, không chạy ngang qua ba kì khác */ datMay({...(q.ra || {})}); if (q.ra?.xich) B.xich = true; if (q.d === 'KI') B.kiDung = Math.floor(mod(S.psi, 720) / 180); veChu(); return true; }
  function den(p, c) {
    if (p < 0 || p >= PHA.length) return; const doi = p !== B.p || !B.vao; const now = performance.now();
    if (doi) { if (B.vao) B.qua[B.p] += now - B.moc; B.moc = now; }
    B.p = p; B.c = Math.max(0, Math.min(PHA[p].cau.length - 1, c)); B.vao = true; vaoCau(doi);
    try { history.replaceState(null, '', '#pha' + (p + 1) + '.' + (B.c + 1)); } catch (_) {}
  }
  const tiep = () => (B.c < pha().cau.length - 1 ? den(B.p, B.c + 1) : den(B.p + 1, 0));
  const lui = () => { if (B.hien) { vaoCau(false); return; } if (B.c) den(B.p, B.c - 1); else if (B.p) den(B.p - 1, 99); };
  const buocToi = () => { if (!dapAn()) tiep(); }; // bút trình chiếu: một nút cho cả hiện đáp án và sang câu
  function vao(p = 0, c = 0) { B.bat = true; D.body.classList.add('tiet'); canh.hienNum(false); den(p, c); }
  function thoat() { if (!B.bat) return; B.qua[B.p] += performance.now() - B.moc; B.bat = false; B.vao = false; D.body.classList.remove('tiet'); canh.hienNum(true); canh.dat({}); T.chi = null; may.cho = null; may.lai(); try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {} dispatchEvent(new Event('resize')); }

  function veChu() {
    const q = cau(), thuong = pha().cau.filter((x) => !x.chot).length, ch = q.chot, h = B.hien;
    const d = q.d === 'KI' ? LI_DO[B.kiDung ?? 0] : q.d;
    for (const b of $('tp').children) { const o = +b.dataset.p === B.p; b.toggleAttribute('aria-current', o); }
    $('tpc').value = B.p;
    $('sc').textContent = h ? q.n || (ch ? 'Chốt' : `Đáp án câu ${B.c + 1}`) : ch ? q.n || 'Chốt' : `Câu ${B.c + 1} trên ${thuong}`;
    const ki = q.n?.match(/^Kì (\d)/); $('sc').classList.toggle('da', h); $('sc').style.background = h ? (ki ? MAUK[ki[1] - 1] : q.d === 'KI' ? '#1f7a45' : '#2f6fa8') : '';
    $('ch').textContent = h ? d : q.h; $('ch').classList.toggle('dai', (h ? d : q.h).length > 70);
    const phu = [!(h && q.ra?.xich) && q.ghi, q.sgk && 'SGK ' + q.sgk].filter(Boolean).join('. '); $('cp').textContent = phu; $('cp').hidden = !phu;
    const con = !!q.d && !h; $('hda').hidden = !con; $('ct').classList.toggle('chinh', !con);
    const cuoi = B.c === pha().cau.length - 1, het = cuoi && B.p === PHA.length - 1; $('ct').hidden = het; $('ct').textContent = cuoi ? `Sang pha ${B.p + 2}` : pha().cau[B.c + 1].chot ? 'Chốt' : 'Câu tiếp';
    $('clui').disabled = !B.p && !B.c && !h;
    $('dhk').hidden = !(thuoc('dongHo') && !q.bang || (h && q.ra?.goc)); $('soi').hidden = !(thuoc('soi') && !q.bang); $('kis').hidden = !q.chon;
    $('bang').hidden = !q.bang; if (q.bang) $('bang').innerHTML = `<table><thead><tr><th>Kì</th><th>Pít-tông</th><th>Xupap nạp</th><th>Xupap thải</th><th>Sinh công</th></tr></thead><tbody>${BANG.map((r, i) => `<tr><th>${i + 1}. ${r[0]}</th>${r.slice(1).map((x) => `<td>${h ? (x === 'Có' ? `<b>${x}</b>` : x) : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const n = thuoc('nut'); $('nphu').hidden = !n; $('nphu').dataset.v = n || '';
    const go = q.goi || pha().goi; $('tg').textContent = h || ch ? '' : go[tayCo() ? 0 : 1]; $('tg').hidden = !$('tg').textContent;
    may.cho = {quay: false, bugi: false, bung: false, cum: false, ...(thuoc('cho') || {})}; if (B.xich) may.cho = {quay: false, bugi: false, bung: B.p === 3, cum: B.p === 3};
    canh.hienNum(may.cho.quay); $('kis').querySelectorAll('button').forEach((b, i) => { b.className = h ? (i === B.kiDung ? 'dung' : i === B.chon ? 'sai' : 'mo') : i === B.chon ? 'chon' : ''; });
    B.bo = '';
  }
  // chừa chỗ cho thanh trên, dải câu hỏi và các bảng bên cạnh; động cơ nằm giữa phần còn lại
  function boCuc() {
    const r = (id) => { const e = $(id); return e.offsetParent === null && getComputedStyle(e).position !== 'fixed' || e.hidden ? null : e.getBoundingClientRect(); };
    const W = innerWidth, H = innerHeight, le = {t: r('tren').bottom + 4, b: H - r('duoi').top + 4, l: 0, r: 0}, hep = W < 760;
    const d = Math.round(r('duoi').height); if (d !== B.cao) { B.cao = d; D.documentElement.style.setProperty('--d', d + 'px'); }
    const so = r('soi'), dh = r('dhk'), ki = r('kis'), tg = r('tg'), np = r('nphu');
    if (hep) { for (const x of [so, dh]) if (x?.width) le.t = Math.max(le.t, x.bottom + 2); for (const x of [ki, tg, np]) if (x?.width) le.b = Math.max(le.b, H - x.top + 4); }
    else for (const x of [so, dh, ki]) if (x?.width) { if (x.left > W / 2) le.r = Math.max(le.r, W - x.left + 8); else le.l = Math.max(le.l, x.right + 8); }
    canh.dat({le, soi: so?.width ? {x: so.left, y: so.top, w: so.width, h: so.height} : null});
  }

  /* chỉ ngón trỏ (hoặc bấm) vào một đích, giữ yên một giây */
  function dich() {
    if (!B.bat || B.hien && !cau().diem) return [];
    if (cau().chon) return [...$('kis').children].map((e, i) => { const r = e.getBoundingClientRect(); return {id: 'k' + i, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width / 2, h: r.height / 2, lam: () => { B.chon = i; veChu(); }}; });
    if (cau().diem && !B.hien) return diem().map((d) => ({id: d.id, x: d.x, y: d.y, w: d.r * 1.35, h: d.r * 1.35, lam: () => { B.ten.add(d.id); B.dang = d.id; }}));
    return [];
  }
  function diem() {
    const G = canh.G, le = canh.le(), W = innerWidth, H = innerHeight, hep = W < 760, r = hep ? 21 : Math.max(24, H * 0.036), top = le.t, cao = H - le.t - le.b, cx = W / 2 + (le.l - le.r) / 2, dx = hep ? W / 2 - r - 8 : Math.min(W * 0.27, cao * 0.62);
    const p = (x, y, z = 0) => canh.ra2d(G.root.localToWorld(new canh.V3(x, y, z)));
    const th = S.psi * Math.PI / 180, chot = YC + R * Math.cos(th) + Math.sqrt(E.l ** 2 - (R * Math.sin(th)) ** 2), o = {
      pitong: p(0, chot + 0.006, 0.01), truyen: p(R * Math.sin(th) / 2, (chot + YC + R * Math.cos(th)) / 2, 0.01), khuyu: p(-0.02, YC - 0.022, 0.03), xupap: p(-0.015, CROWN_TDC + 0.030, 0.01), bugi: canh.dauBugi()};
    const cho = {xupap: [-1, 0.17], pitong: [-1, 0.47], bugi: [1, 0.12], truyen: [1, 0.44], khuyu: [1, 0.72]};
    return DIEM.map((d, i) => ({...d, so: i + 1, r, x: cx + cho[d.id][0] * dx, y: top + cao * cho[d.id][1], a: o[d.id], trai: cho[d.id][0] < 0}));
  }
  function xetChi(now, tro) {
    const ds = dich(); let h = null; if (ds.length) for (const t of theo.ds) { if (t.dang === 'nam') continue; const q = t.p[8]; h = ds.find((d) => Math.abs(q.x - d.x) < d.w && Math.abs(q.y - d.y) < d.h); if (h) break; }
    if (!h) { B.giu = null; return; }
    if (!B.giu || B.giu.id !== h.id) B.giu = {id: h.id, tu: now, xong: false}; B.giu.k = Math.min(1, (now - B.giu.tu) / GIU);
    if (B.giu.k >= 1 && !B.giu.xong) { B.giu.xong = true; h.lam(); }
  }
  const bam = (x, y) => { const h = dich().find((d) => Math.abs(x - d.x) < d.w && Math.abs(y - d.y) < d.h); if (h) h.lam(); return !!h; };

  const khung = (t, x, y, can = 'center') => { const c = Math.max(14, Math.min(24, innerWidth * 0.0145)); g.font = `600 ${c}px "Be Vietnam Pro",system-ui,sans-serif`; const w = g.measureText(t).width + c, h = c * 1.75; let l = can === 'center' ? x - w / 2 : can === 'left' ? x : x - w; l = Math.max(6, Math.min(innerWidth - w - 6, l)); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(l, y - h / 2, w, h, 8); g.fill(); g.fillStyle = '#111c26'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, l + c / 2, y + 1); return {l, r: l + w}; };
  const duong = (a, b, m = '#fff', w = 3) => { for (const [s, k] of [['#111c26', w + 4], [m, w]]) { g.strokeStyle = s; g.lineWidth = k; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } };
  const muiTen = (a, b, m = '#ffb02e', w = 6) => { const t = Math.atan2(b.y - a.y, b.x - a.x), L = w * 2.6; for (const [s, k] of [['#111c26', w + 5], [m, w]]) { g.strokeStyle = s; g.lineWidth = k; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.moveTo(b.x - L * Math.cos(t - 0.7), b.y - L * Math.sin(t - 0.7)); g.lineTo(b.x, b.y); g.lineTo(b.x - L * Math.cos(t + 0.7), b.y - L * Math.sin(t + 0.7)); g.stroke(); } };
  function ve(now) {
    const G = canh.G, q = cau(), v = tt_(), p = (x, y, z = 0) => canh.ra2d(G.root.localToWorld(new canh.V3(x, y, z)));
    if (N.hien < 0.98) return;
    if (q.diem && !B.hien) for (const d of diem()) { // năm điểm chưa ghi tên
      const co = B.ten.has(d.id), sang = B.giu?.id === d.id || B.dang === d.id; duong({x: d.x, y: d.y}, d.a); g.fillStyle = '#fff'; g.beginPath(); g.arc(d.a.x, d.a.y, 5, 0, 7); g.fill(); g.strokeStyle = '#111c26'; g.lineWidth = 2; g.stroke();
      g.fillStyle = sang ? '#ffb02e' : '#fff'; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#111c26'; g.font = `700 ${d.r * 0.95}px "Be Vietnam Pro",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d.so, d.x, d.y + 1);
      if (co) { const hep = innerWidth < 760; khung(d.ten, hep ? d.x : d.trai ? d.x - d.r - 8 : d.x + d.r + 8, hep ? d.y + d.r + 16 : d.y, hep ? 'center' : d.trai ? 'right' : 'left'); }
      if (B.giu?.id === d.id && !B.giu.xong) { g.strokeStyle = '#ffb02e'; g.lineWidth = 7; g.beginPath(); g.arc(d.x, d.y, d.r + 8, -Math.PI / 2, -Math.PI / 2 + B.giu.k * Math.PI * 2); g.stroke(); }
    }
    if (q.chon && B.giu && !B.giu.xong) { const e = $('kis').children[+B.giu.id[1]].getBoundingClientRect(); g.strokeStyle = '#ffb02e'; g.lineWidth = 6; g.beginPath(); g.moveTo(e.left, e.bottom + 3); g.lineTo(e.left + e.width * B.giu.k, e.bottom + 3); g.stroke(); }
    if (v.nhan === 'chuyendong' || v.nhan === 'dct') {
      const le = canh.le(), cx = innerWidth / 2, k = Math.min(innerWidth / 2 - 4, (innerHeight - le.t - le.b) * 0.55);
      if (v.nhan === 'dct') for (const [y, t] of [[CROWN_TDC, 'ĐCT'], [CROWN_BDC, 'ĐCD']]) { const a = p(-0.085, y, 0.012), b = p(0.085, y, 0.012); g.setLineDash([9, 7]); duong(a, b, '#ffb02e', 3); g.setLineDash([]); khung(t, a.x - 6, a.y, 'right'); }
      else { const a = p(0.03, (CROWN_TDC + CROWN_BDC) / 2, 0.012), c = p(0, YC, 0.03), r1 = Math.abs(p(0.062, YC, 0.03).x - c.x); const x = Math.min(innerWidth - 90, cx + k * 0.72); duong(a, {x, y: a.y}); khung('Pít-tông: lên xuống', x, a.y, 'left'); const u = p(-0.075, CROWN_TDC, 0.012), w = p(-0.075, CROWN_BDC, 0.012), m = {x: (u.x + w.x) / 2, y: (u.y + w.y) / 2}; muiTen(m, u); muiTen(m, w); duong({x: c.x + r1, y: c.y}, {x, y: c.y}); khung('Trục khuỷu: quay', x, c.y, 'left'); for (const [s, l] of [['#111c26', 11], ['#ffb02e', 6]]) { g.strokeStyle = s; g.lineWidth = l; g.beginPath(); g.arc(c.x, c.y, r1, -2.5, -0.75); g.stroke(); } const e = {x: c.x + r1 * Math.cos(-0.75), y: c.y + r1 * Math.sin(-0.75)}; muiTen({x: e.x - 5, y: e.y - 5}, {x: e.x + 3, y: e.y + 4}); }
    }
    if (v.nhan === 'luc' && N.bung > 0.95) {
      const ds = ['pitong', 'truyen', 'khuyu'].map((i) => canh.khungCum(i)), dc = canh.doc(), y = Math.min(...ds.map((k) => k.t)) - 34, r = 17, o = ds.map((k) => (dc ? {x: Math.min(...ds.map((z) => z.l)) - 30, y: k.y} : {x: k.x, y}));
      for (let i = 0; i < 2; i++) { const a = o[i], b = o[i + 1], t = Math.atan2(b.y - a.y, b.x - a.x); muiTen({x: a.x + (r + 4) * Math.cos(t), y: a.y + (r + 4) * Math.sin(t)}, {x: b.x - (r + 6) * Math.cos(t), y: b.y - (r + 6) * Math.sin(t)}); }
      o.forEach((c, i) => { g.fillStyle = '#ffb02e'; g.beginPath(); g.arc(c.x, c.y, r, 0, 7); g.fill(); g.strokeStyle = '#111c26'; g.lineWidth = 2.5; g.stroke(); g.fillStyle = '#111c26'; g.font = '700 18px "Be Vietnam Pro",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, c.x, c.y + 1); });
    }
    if (B.xich && N.bung < 0.02 && T.yawDich === null) { // viền hai đĩa xích và dây xích; vạch trắng cho thấy đĩa nào quay nhanh hơn
      const z = -0.05, r1 = 0.0115, r2 = 0.023, vong = (cy, r, a, ten) => { const n = 40; for (const [s, w] of [['#111c26', 9], ['#ffb02e', 5]]) { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, u = p(r * Math.cos(t), cy + r * Math.sin(t), z); g[i ? 'lineTo' : 'moveTo'](u.x, u.y); } g.stroke(); } const c = p(0, cy, z); duong(c, p(r * Math.sin(a), cy + r * Math.cos(a), z), '#fff', 4); const m = p(-r - 0.004, cy, z), n2 = p(r + 0.004, cy, z), ph = m.x > n2.x ? m : n2, x = Math.min(innerWidth - 150, ph.x + Math.min(120, innerWidth * 0.08)); duong(ph, {x, y: ph.y}); khung(ten, x, ph.y, 'left'); };
      const f = Math.asin((r2 - r1) / (CAMY - YC)); for (const s of [1, -1]) { const c = Math.cos(f), n = Math.sin(f); duong(p(s * r2 * c, CAMY - r2 * n, z), p(s * r1 * c, YC - r1 * n, z), '#ffb02e', 4); }
      vong(CAMY, r2, S.psi / 2 * Math.PI / 180, 'Đĩa trục cam'); vong(YC, r1, S.psi * Math.PI / 180, 'Đĩa trục khuỷu');
    }
  }
  let hetCu = '';
  function buoc(now, dt) {
    const q = cau(), psi = mod(S.psi, 720), i = Math.floor(psi / 180) % 4;
    if (q.tuXoay && T.yawDich === null && !(T.tongXoay > 0) && !tt.viec) N.yaw += 11 * dt;
    if (B.p === 2 && !q.bang || q.chon) { // chưa trả lời thì chỉ thấy góc, không lộ tên kì
      const a = psi / 2 * Math.PI / 180; cham.setAttribute('cx', 100 + 76 * Math.sin(a)); cham.setAttribute('cy', 100 - 76 * Math.cos(a)); $('dhg').textContent = Math.round(psi) % 720 + '°';
      cung.forEach((c, k) => { c.style.stroke = B.hien && k === i ? MAUK[i] : ''; });
      const s = B.hien ? `${liftIn(psi) > 0.02 ? 'Nạp: mở' : 'Nạp: đóng'}|${liftEx(psi) > 0.02 ? 'Thải: mở' : 'Thải: đóng'}|${mod(psi, 360) < 180 ? 'Pít-tông đi xuống ↓' : 'Pít-tông đi lên ↑'}` : '||';
      if (s !== B.bo) { B.bo = s; const [x, y, z] = s.split('|'); $('sn').textContent = x; $('st').textContent = y; $('sp').textContent = z || 'Buồng cháy'; }
    } else if (q.ra?.goc && B.hien) { const a = psi / 2 * Math.PI / 180; cham.setAttribute('cx', 100 + 76 * Math.sin(a)); cham.setAttribute('cy', 100 - 76 * Math.cos(a)); $('dhg').textContent = Math.round(psi) + '°'; cung.forEach((c) => { c.style.stroke = ''; }); }
    if (B.p === 1 && q.diem && !B.hien) { const d = DIEM.find((x) => x.id === B.dang), el = $('the'); if (d) { el.hidden = false; el.classList.add('duoi'); el.style.setProperty('--m', '#ffb02e'); const h = `<b>${d.ten}</b><span>${d.y}</span>`; if (el.innerHTML !== h) el.innerHTML = h; } }
    const con = pha().phut * 60 - (B.qua[B.p] + now - B.moc) / 1000, s = con >= 60 ? `Còn ${Math.ceil(con / 60)} phút` : con > 0 ? `Còn ${Math.ceil(con / 10) * 10} giây` : `Quá ${Math.max(1, Math.ceil(-con / 60))} phút`;
    if (s !== hetCu) { hetCu = s; $('gio').textContent = s; $('gio').classList.toggle('qua', con <= 0); }
    const n = $('nphu'); if (!n.hidden) { const t = n.dataset.v === 'bung' ? ((T.bungDich ?? N.bung) > 0.5 ? 'Ráp lại' : 'Bung ra') : n.dataset.v === 'no' ? (T.no ? 'Tắt máy' : 'Nổ máy') : 'Đổi vị trí khác'; if (n.textContent !== t) n.textContent = t; }
    xetChi(now); boCuc();
  }
  $('tp').onclick = (e) => { const b = e.target.closest('button'); if (b) den(+b.dataset.p, 0); }; $('tpc').onchange = (e) => den(+e.target.value, 0);
  $('kis').onclick = (e) => { const b = e.target.closest('button'); if (b && !B.hien) { B.chon = +b.dataset.k; veChu(); } };
  $('hda').onclick = dapAn; $('ct').onclick = tiep; $('clui').onclick = lui; $('tthoat').onclick = thoat;
  $('nphu').onclick = () => { const v = $('nphu').dataset.v; if (v === 'bung') { const m = (T.bungDich ?? N.bung) > 0.5; if (B.xich) { B.xich = false; N.vo = pha().vo; veChu(); } may.denBung(m ? 0 : 1); } else if (v === 'no') { if (T.no) may.dung(); else { if (T.bugiNgoai) may.lapBugi(true); may.noMay(); } } else vaoCau(false); };
  // Chưa trả lời thì lời báo của máy không được lộ đáp án
  const loc = (t) => { if (!B.bat) return t; if (/^Động cơ đang chạy|^Đã tắt máy/.test(t)) return ''; if (B.hien || cau().chot) return t; if (/^Kì \d/.test(t)) return ''; if (/tia lửa|sinh công/.test(t)) return 'Đã rút bugi'; return t; };
  return {B, PHA, vao, thoat, den, tiep, lui, dapAn, buocToi, buoc, ve, bam, loc, cau, dich, diem};
}
