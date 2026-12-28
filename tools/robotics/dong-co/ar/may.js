// "Máy": giữ trạng thái động cơ và các luật kĩ thuật. Thao tác bằng tay, chuột, giọng nói và nút bấm đều đi qua đây.
import {CUM} from './canh.js';
export const KI = [
  {ten: 'Kì 1. Nạp', mau: '#7fb0d8', y: 'Xupap nạp mở, hoà khí bị hút vào', p: 'Pít-tông đi xuống'},
  {ten: 'Kì 2. Nén', mau: '#b7a3ee', y: 'Hai xupap đóng, hoà khí bị nén lại', p: 'Pít-tông đi lên'},
  {ten: 'Kì 3. Cháy, dãn nở', mau: '#ff8a3d', y: 'Kì duy nhất sinh công', p: 'Khí cháy đẩy pít-tông đi xuống'},
  {ten: 'Kì 4. Thải', mau: '#c9c1b6', y: 'Xupap thải mở, khí cháy bị đẩy ra', p: 'Pít-tông đi lên'},
];
const mod = (a, n) => ((a % n) + n) % n, kep = (v, a, b) => Math.max(a, Math.min(b, v));

export function dungMay(canh, bao) {
  const {S, N, keo} = canh;
  const T = {no: false, tocDo: 0, bungDich: null, yawDich: null, pitchDich: null, quanTinh: 0, tro: null, cam: null, daHoc: new Set(), rut: false, bugiNgoai: false, psiDich: null, vong: 0, ngo: null, theCum: null, theDen: 0, quayTay: false, soVong: 0};
  const xong = {}; const lam = (k) => { if (!xong[k]) { xong[k] = true; bao.xong(k); } };
  const bk = () => { const [w, h] = canh.kinhThuoc(); return Math.max(46, Math.min(w, h) * 0.085); };
  const gocTruoc = (y) => { const g = Math.round(y / 360) * 360; return g + kep(y - g, -24, 24); };
  const hienThe = (id, ms = 5000) => { T.theCum = id; T.theDen = performance.now() + ms; };
  const hoc = (id) => { if (!T.daHoc.has(id)) { T.daHoc.add(id); bao.hoc(T.daHoc.size, CUM.length); } };

  const M = {
    T, xong, cho: null, // cho: trong tiết dạy, mỗi pha chỉ mở động tác của pha đó
    duoc: (k) => !M.cho || !!M.cho[k],
    rong: () => canh.kinhThuoc()[0],
    mucBung: () => N.bung,
    // Đang chỉ trúng cái gì: tay quay, bugi (khi ráp) hoặc một cụm (khi đã bung)
    trung(p) {
      if (N.hien < 0.9) return null;
      if (N.bung < 0.03) {
        const n = canh.numTay(), b = canh.dauBugi(), dn = Math.hypot(n.x - p.x, n.y - p.y), db = Math.hypot(b.x - p.x, b.y - p.y), r = bk();
        if (M.duoc('quay') && dn < r && (dn <= db || !M.duoc('bugi'))) return 'tayquay'; if (M.duoc('bugi') && db < r) return 'bugi'; return null;
      }
      if (N.bung < 0.7 || !M.duoc('cum')) return null;
      let tot = null, bd = 1.25;
      for (const c of CUM) { const k = canh.khungCum(c.id), d = Math.max(Math.abs(p.x - k.x) / Math.max(k.w / 2, 26), Math.abs(p.y - k.y) / Math.max(k.h / 2, 26)); if (d < bd) { bd = d; tot = c.id; } }
      return tot;
    },
    tro(h) { T.tro = h; },
    // 1. Xoay
    xoay(dx, dy) { const [w, h] = canh.kinhThuoc(); T.yawDich = T.pitchDich = null; const d = dx / Math.min(w, 1400) * 330; N.yaw += d; T.quanTinh = T.quanTinh * 0.6 + d * 0.4; N.pitch = kep(N.pitch + dy / h * 150, -40, 65); T.tongXoay = (T.tongXoay || 0) + Math.abs(d); if (T.tongXoay > 40) lam('xoay'); },
    nhaXoay() { T.troi = kep(T.quanTinh, -6, 6); T.quanTinh = 0; },
    phong(k, dx, dy) { const h = canh.kinhThuoc()[1]; N.zoom = kep(N.zoom * k, 0.45, 3); N.px = kep(N.px + dx / h, -0.8, 0.8); N.py = kep(N.py - dy / h, -0.45, 0.45); },
    // 2. Quay trục khuỷu bằng tay quay
    batQuay(p) { M.dung(true); T.yawDich = gocTruoc(N.yaw); T.pitchDich = kep(N.pitch, -10, 14); T.cam = 'tayquay'; T.quayTay = true; T.soVong = 0; T.gocTay = null; },
    quay(p) {
      // Tính trên hình chiếu thật của vòng quay nên máy nghiêng thế nào thì núm vẫn nằm đúng hướng bàn tay
      const a = canh.gocTay(p); if (a === null) return;
      if (T.gocTay !== null) { const t = mod(a - T.gocTay + 180, 360) - 180; T.soVong += t / 360; } T.gocTay = a;
      const d = mod(a - mod(S.psi, 360) + 180, 360) - 180; S.psi = mod(S.psi + d * 0.72, 720); if (Math.abs(T.soVong) > 1.85) lam('quay');
    },
    nhaQuay() { T.cam = null; T.quayTay = false; T.ngo = performance.now() + 4000; },
    // 3. Bung, ráp
    batDauBung() { M.dung(true); if (T.bugiNgoai) M.lapBugi(true); T.bungDich = null; T.yawDich = Math.round(N.yaw / 360) * 360 + 14; T.pitchDich = 12; },
    bung(k) { N.bung = kep(k, 0, 1); if (N.bung > 0.9) lam('bung'); if (N.bung < 0.04 && xong.bung) lam('rap'); },
    nhaBung(song) { if (song) T.bungDich = N.bung > 0.5 ? 1 : 0; },
    denBung(k) { if (k && N.bung < 0.02) M.batDauBung(); T.bungDich = k; if (k) lam('bung'); else if (xong.bung) lam('rap'); },
    // 4. Cầm một cụm (khi bung) hoặc bugi (khi ráp)
    batCum(id, p) {
      T.cam = id; T.tuoi = performance.now(); if (N.bung > 0.5) { hoc(id); hienThe(id, 1e9); }
      const k = id === 'bugi' && N.bung < 0.03 ? canh.dauBugi() : canh.khungCum(id); T.lech = {x: k.x - p.x, y: k.y - p.y};
      if (!keo[id]) keo[id] = {d: canh.dich(0, 0), xoay: 0, ve: false}; keo[id].ve = false;
      T.camTu = {x: p.x, y: p.y};
    },
    keoCum(id, p) {
      const o = keo[id]; if (!o) return; const rap = N.bung < 0.03, k = rap ? canh.dauBugi() : canh.khungCum(id), nh = rap ? 1 : 0.6;
      // cụm trượt dần về đúng chỗ ngón tay nên không giật khi vừa cầm
      T.lech.x *= 0.9; T.lech.y *= 0.9;
      o.d.add(canh.dich((p.x + T.lech.x - k.x) * nh, (p.y + T.lech.y - k.y) * nh));
      if (rap) { if (!T.bugiNgoai && Math.hypot(p.x - T.camTu.x, p.y - T.camTu.y) > bk() * 0.9) M.mat(); }
    },
    nhaCum(id) {
      T.cam = null; const o = keo[id]; if (!o) return;
      if (N.bung < 0.03 && id === 'bugi') {
        const g = canh.chanBugi(), b = canh.buongChay();
        if (Math.hypot(g.x - b.x, g.y - b.y) < bk() * 1.15) M.lapBugi(); // thả gần lỗ bugi thì tự vào chỗ
      } else { o.ve = true; hienThe(id, 3500); }
    },
    mat() { // bugi rời khỏi máy: mất tia lửa
      const dangNo = T.no; T.bugiNgoai = true; S.spark = false; T.no = false; T.tat = dangNo; bao.lua(canh.buongChay());
      bao.noi(dangNo ? 'Mất tia lửa điện, không còn kì sinh công: máy dừng' : 'Đã rút bugi: buồng cháy không còn tia lửa điện'); lam('rut');
    },
    rutBugi() { if (T.bugiNgoai) return; M.veRap(); if (!keo.bugi) keo.bugi = {d: canh.dich(0, 0), xoay: 0}; const [w, h] = canh.kinhThuoc(); keo.bugi.ve = false; keo.bugi.den = canh.dich(Math.min(w, h) * 0.34, -Math.min(w, h) * 0.05); M.mat(); },
    lapBugi(im) { const o = keo.bugi; if (o) { o.ve = true; o.den = null; } T.bugiNgoai = false; S.spark = true; if (!im) bao.noi('Đã lắp bugi vào lại, nổ máy được'); },
    veRap() { if (N.bung > 0.02) { N.bung = 0; T.bungDich = null; } },
    // Chạy, dừng
    noMay() { if (T.bugiNgoai) { bao.noi('Chưa nổ được: bugi đang ở ngoài. Đưa bugi về nắp máy đã'); return false; } if (N.bung > 0.02) T.bungDich = 0; T.no = true; T.tat = false; bao.noi('Động cơ đang chạy (quay chậm lại để nhìn rõ)'); lam('no'); return true; },
    dung(ngay) { if (T.no && !ngay) bao.noi('Đã tắt máy'); T.no = false; T.tat = false; if (ngay) T.tocDo = 0; T.ngo = performance.now() + 2500; },
    denKi(n) { M.dung(true); if (N.bung > 0.02) T.bungDich = 0; T.psiDich = (n - 1) * 180 + 95; T.ngo = performance.now() + 9000; bao.noi(KI[n - 1].ten + '. ' + KI[n - 1].y); },
    vo(v) { if (N.bung > 0.02) T.bungDich = 0; N.vo = v; if (v === 'cat') { T.yawDich = Math.round(N.yaw / 360) * 360 + 12; T.pitchDich = 8; } },
    chiCum(id) { hienThe(id, 6000); T.chi = id; T.chiDen = performance.now() + 6000; if (N.bung > 0.5) hoc(id); const c = CUM.find((x) => x.id === id); bao.noi(c.ten + '. ' + c.y); },
    xoayDen(h) { const y = T.yawDich ?? N.yaw, p = T.pitchDich ?? N.pitch; T.yawDich = y + (h === 'trai' ? -60 : h === 'phai' ? 60 : 0); T.pitchDich = kep(p + (h === 'len' ? -25 : h === 'xuong' ? 25 : 0), -40, 65); },
    lai() { M.dung(true); for (const k in keo) delete keo[k]; T.bugiNgoai = false; S.spark = true; Object.assign(N, {zoom: 1, px: 0, py: 0, vo: 'trong'}); T.bungDich = 0; T.yawDich = Math.round(N.yaw / 360) * 360 + 24; T.pitchDich = 10; T.psiDich = 40; T.theCum = null; T.daHoc.clear(); bao.hoc(0, CUM.length); for (const k in xong) delete xong[k]; T.tongXoay = 0; bao.xong(null); },
    // Mỗi khung hình
    buoc(dt, now) {
      const den = (o, k, dich, v, eps) => { const d = dich - o[k]; if (Math.abs(d) < eps) { o[k] = dich; return true; } o[k] += d * (1 - Math.exp(-dt * v)); return false; };
      if (N.hien < 1) N.hien = Math.min(1, N.hien + dt / 0.9);
      if (T.yawDich !== null && den(N, 'yaw', T.yawDich, 6, 0.1)) T.yawDich = null;
      if (T.pitchDich !== null && den(N, 'pitch', T.pitchDich, 6, 0.1)) T.pitchDich = null;
      if (T.troi) { N.yaw += T.troi * dt * 60; T.troi *= Math.exp(-dt * 3.2); if (Math.abs(T.troi) < 0.02) T.troi = 0; }
      if (T.bungDich !== null) { const d = T.bungDich - N.bung, s = Math.sign(d) * dt / 1.5; if (Math.abs(d) <= Math.abs(s)) { N.bung = T.bungDich; T.bungDich = null; } else N.bung += s; }
      T.tocDo += ((T.no ? 330 : 0) - T.tocDo) * (1 - Math.exp(-dt * (T.no ? 2.2 : T.tat ? 1.1 : 6))); if (!T.no && T.tocDo < 6) T.tocDo = 0;
      if (T.tocDo) S.psi = mod(S.psi + T.tocDo * dt, 720);
      if (N.bung > 0.02 && !T.tocDo) { const g = Math.round(S.psi / 360) * 360; S.psi = mod(S.psi + (g - S.psi) * (1 - Math.exp(-dt * 9)), 720); } // bung ra thì đưa pít-tông về điểm chết trên cho các cụm không chạm nhau
      else if (T.psiDich !== null) { const d = mod(T.psiDich - S.psi, 720), s = Math.min(d, Math.max(40, d * 3) * dt); if (d < 0.6 || d > 719) { S.psi = T.psiDich; T.psiDich = null; } else S.psi = mod(S.psi + s, 720); }
      if (T.no || T.quayTay) T.psiDich = null;
      for (const id in keo) {
        const o = keo[id];
        if (o.den) { o.d.lerp(o.den, 1 - Math.exp(-dt * 4)); } else if (o.ve) { o.d.multiplyScalar(Math.exp(-dt * 8)); o.xoay *= Math.exp(-dt * 8); if (o.d.length() < 0.0004) delete keo[id]; }
        else if (T.cam === id && N.bung > 0.5) o.xoay = Math.sin((now - T.tuoi) / 1000 * 1.1) * 0.95;
      }
      if (N.bung < 0.4 && T.cam === null && !T.bugiNgoai) for (const id in keo) keo[id].ve = true;
      if (T.chi && now > T.chiDen) T.chi = null;
      if (T.theCum && now > T.theDen) T.theCum = null;
      const bungRoi = N.bung > 0.55;
      for (const c of CUM) {
        const sang = T.cam === c.id || T.chi === c.id || (T.tro === c.id && !T.cam);
        const lien = c.id === 'khuyu' && T.cam === 'tayquay';
        if (sang) canh.toMau(c.id, canh.MAU.cam, 0.55); else if (lien) canh.toMau(c.id, canh.MAU.cam, 0.22); else if (bungRoi) canh.toMau(c.id, T.daHoc.has(c.id) ? canh.MAU.roi : canh.MAU.chua, T.daHoc.has(c.id) ? 0.34 : 0.16); else canh.toMau(c.id, '', 0);
      }
      canh.capNhat();
    },
    // Thẻ kì đang diễn ra; không có tia lửa thì kì 3 không sinh công
    theKi(now) {
      if (N.bung > 0.02 || !(T.no || T.tocDo || T.quayTay || T.psiDich !== null || (T.ngo && now < T.ngo))) return null;
      const i = Math.floor(mod(S.psi, 720) / 180), k = KI[i]; return i === 2 && !S.spark ? {i, ten: k.ten, mau: '#c9c1b6', y: 'Không có tia lửa: không cháy, không sinh công', p: ''} : {i, ...k};
    },
  };
  return M;
}
