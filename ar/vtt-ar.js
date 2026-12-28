// Lớp học AR dùng chung cho 9 phòng Lab: hình camera làm nền, điều khiển bằng tay, giọng nói hoặc gõ lệnh.
// Không sửa nội dung bài: lớp này bấm hộ, kéo hộ đúng các nút, thanh trượt và mô hình 3D có sẵn của từng Lab.
// Nhận diện bàn tay (MediaPipe Hands, Apache-2.0) chạy ngay trên máy, hình camera không gửi đi đâu.
(function () {
  'use strict';
  const D = document, R = D.documentElement, W = window;
  const BASE = new URL('.', D.currentScript.src).href, ROOT = new URL('..', BASE).href;
  const LABS = [
    ['hinh-chieu-vuong-goc', 'Hình chiếu vuông góc', 'Công nghệ 10', 'hinh chieu|ve ki thuat|vuong goc'],
    ['vat-lieu-co-khi', 'Vật liệu cơ khí', 'CN11 · Bài 3–6', 'vat lieu'],
    ['gia-cong-co-khi', 'Gia công cơ khí', 'CN11 · Bài 7–10', 'gia cong|mat bich|tien phay'],
    ['day-chuyen-tu-dong', 'Dây chuyền tự động', 'CN11 · Bài 11–14', 'day chuyen|tu dong hoa|nha may|robot'],
    ['dong-co-4-ki', 'Động cơ xăng 4 kì', 'CN11 · Chu trình 720°', 'dong co xang|dong co 4 ki|dong co 4 ky|dong co bon ki'],
    ['he-thong-dong-co', 'Hệ thống động cơ', 'CN11 · Bài 15–20', 'he thong dong co|dong co 2 ki|dong co 2 ky|diesel'],
    ['he-thong-truyen-luc', 'Hệ thống truyền lực', 'CN11 · Bài 21–22', 'truyen luc|hop so|vi sai|ly hop'],
    ['khung-gam-an-toan', 'Khung gầm và an toàn', 'CN11 · Bài 23–27', 'khung gam|an toan o to'],
    ['chuyen-de-co-khi', 'Chuyên đề cơ khí', 'CN11 · Chuyên đề 1–3', 'chuyen de|cad cam|in 3d'],
  ];

  /* ---------- Phần tính toán thuần, có kiểm thử riêng ---------- */
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/σ/g, ' sigma ').replace(/ε/g, ' epsilon ')
    .replace(/[^a-z0-9.,%]+/g, ' ').replace(/(^|\s)[.,%]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  // Giữ dấu để phân biệt "dừng" với "đứng", "băng" với "bảng" khi hai nút giống nhau lúc bỏ dấu
  const accent = (s) => String(s || '').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}.,%]+/gu, ' ').trim();
  const hasAccent = (s) => /[^\x00-\x7f]/.test(s);
  const WORDNUM = {mot: 1, hai: 2, ba: 3, bon: 4, tu: 4, nam: 5, sau: 6, bay: 7, tam: 8, chin: 9, muoi: 10};
  const numIn = (q) => { const m = q.match(/\d+(?:[.,]\d+)?/); if (m) return parseFloat(m[0].replace(',', '.')); const w = q.split(' ').pop(); return WORDNUM[w] ?? null; };
  // Độ giống giữa câu lệnh và chữ trên nút, 0..1
  function score(q, label) {
    if (!q || !label) return 0;
    if (q === label) return 1;
    const a = q.split(' '), b = label.split(' '), set = new Set(b);
    let hit = 0; for (const t of a) if (set.has(t)) hit++;
    if (!hit) return 0;
    const rec = hit / a.length, pre = hit / b.length;
    const phrase = (' ' + label + ' ').includes(' ' + q + ' ') ? 0.25 : 0;
    return Math.min(0.99, rec * 0.72 + pre * 0.2 + phrase * rec);
  }
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  // p: 21 điểm bàn tay, đơn vị pixel. was: tư thế ngay trước đó (để chống nhấp nháy)
  function pose(p, was) {
    const palm = Math.max(dist(p[0], p[9]), dist(p[5], p[17]) * 1.35, 1e-6);
    const curled = [8, 12, 16, 20].filter((t) => dist(p[t], p[0]) < dist(p[t - 2], p[0]) * 1.02).length;
    if (curled === 4) return 'fist';
    return dist(p[4], p[8]) / palm < (was === 'pinch' ? 0.42 : 0.27) ? 'pinch' : 'open';
  }
  // Lọc rung: tay đứng yên thì lọc mạnh, tay đi nhanh thì bám sát
  function smooth(prev, x, y, dt) {
    if (!prev) return {x, y};
    const v = Math.hypot(x - prev.x, y - prev.y) / Math.max(dt, 0.008), a = 1 - Math.exp(-2 * Math.PI * (1.4 + v * 0.011) * dt);
    return {x: prev.x + (x - prev.x) * a, y: prev.y + (y - prev.y) * a};
  }

  /* ---------- Giao diện ---------- */
  const CSS = `
html[data-ar]{--ar-top:var(--bg-bar,56px);--ar-tabs:54px;--ar-bar:66px;--ar-side:0px;--ar-dw:min(460px,44vw);--ar-dt:calc(var(--ar-top) + var(--ar-tabs));--ar-dh:auto}
html[data-ar] body{overflow:hidden!important;background:#10151d!important}
html[data-ar] :is(.vl,.cv){display:block!important;position:static!important;padding:0!important}
html[data-ar] .vl-main{display:block!important}
html[data-ar] :is(.vl-tabs,.cv-tabs,.vl-top){position:fixed!important;left:0;right:0;top:var(--ar-top);height:var(--ar-tabs)!important;z-index:30;flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;background:#fff!important;margin:0!important;padding:0 12px!important;border-radius:0!important;border:0!important;box-shadow:0 1px 0 rgba(15,23,42,.14)!important;align-items:center!important;scrollbar-width:none;box-sizing:border-box}
html[data-ar] .vl-top .vl-tabs{position:static!important;height:auto!important;box-shadow:none!important;padding:0!important}
html[data-ar] :is(.vl-tabs,.cv-tabs,.vl-top)>*{flex:none!important}
html[data-ar] :is(.vl-stage,.cv-stage){display:block!important;position:fixed!important;left:0!important;top:calc(var(--ar-top) + var(--ar-tabs))!important;right:var(--ar-side)!important;bottom:var(--ar-bar)!important;width:auto!important;height:auto!important;max-height:none!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;z-index:10}
html[data-ar-cam] :is(.vl-stage,.cv-stage){background:#000!important}
html[data-ar] :is(.vl-stage,.cv-stage)>canvas{position:absolute!important;inset:0;z-index:1;background:none!important;touch-action:none}
html[data-ar] :is(.vl-paper,.vl-guide,.cv-paper,.cv-guide){display:none!important}
html[data-ar] .vl-zc{z-index:6}
html[data-ar] :is(.bgs-nav,.bgs-next){display:none!important}
#arCam{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;display:none;background:#000}
html[data-ar-cam] #arCam{display:block}#arCam.guong{transform:scaleX(-1)}
html[data-ar][data-ar-panel]{--ar-side:var(--ar-dw)}
html[data-ar][data-ar-panel=guide] .vl:not(:has(.vl-main))>.vl-guide,html[data-ar][data-ar-panel=paper] .vl:not(:has(.vl-main))>.vl-paper,html[data-ar][data-ar-panel] .vl-main>.vl-paper,html[data-ar][data-ar-panel=guide] .cv>.cv-guide,html[data-ar][data-ar-panel=paper] .cv>.cv-paper{display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;gap:12px!important;position:fixed!important;right:0;top:var(--ar-dt)!important;bottom:var(--ar-bar);width:var(--ar-dw)!important;max-height:none!important;height:var(--ar-dh)!important;margin:0!important;border-radius:0!important;border:0!important;border-left:1px solid rgba(15,23,42,.14)!important;box-shadow:none!important;background:#fff!important;z-index:20;overflow:auto!important;box-sizing:border-box}
html[data-ar][data-ar-panel=guide] :is(.vl-guide,.cv-guide)>*{flex:none!important;width:100%!important;max-width:none!important;box-sizing:border-box}
html[data-ar] .vl-main>.vl-paper>.vl-guide{display:block!important}
#arBar{position:fixed;left:0;right:0;bottom:0;height:66px;z-index:40;display:none;align-items:center;gap:8px;padding:0 12px;background:#10151d;color:#fff;font-family:var(--bg-font,system-ui,sans-serif);box-sizing:border-box}
html[data-ar] #arBar{display:flex}
#arBar button,.ar-btn{height:48px;min-width:48px;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.22);background:#1d2530;color:#fff;font:600 14px/1.1 var(--bg-font,system-ui,sans-serif);cursor:pointer;white-space:nowrap;flex:none}
#arBar button[aria-pressed=true],.ar-btn.pri{background:#fff;color:#10151d;border-color:#fff}
#arBar button.nghe{background:#c2410c;border-color:#c2410c;color:#fff}
#arBar form{flex:1 1 160px;min-width:120px;display:flex}
#arBar input{flex:1;min-width:0;height:48px;border-radius:10px;border:1px solid rgba(255,255,255,.22);background:#fff;color:#10151d;padding:0 14px;font:500 16px/1.2 var(--bg-font,system-ui,sans-serif);box-sizing:border-box}
#arBar input::placeholder{color:#5b6675}
#arSay{position:fixed;left:50%;bottom:78px;transform:translateX(-50%);z-index:45;max-width:min(680px,calc(100vw - 24px));background:#10151d;color:#fff;border-radius:12px;padding:10px 14px;font:500 15px/1.4 var(--bg-font,system-ui,sans-serif);display:none;box-shadow:0 10px 30px -12px rgba(0,0,0,.6)}
#arSay.on{display:block}#arSay .goi{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#arSay .ar-btn{height:44px}
#arHand{position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:2147483600;pointer-events:none;display:none}
html[data-ar-cam] #arHand{display:block}
.ar-hover{outline:4px solid #f59e0b!important;outline-offset:2px!important}
.ar-sheet{position:fixed;inset:0;z-index:2147483000;display:none;background:#10151d;color:#fff;overflow:auto;font-family:var(--bg-font,system-ui,sans-serif)}
.ar-sheet.on{display:block}
.ar-in{max-width:980px;margin:0 auto;padding:clamp(20px,5vh,56px) 20px 40px;box-sizing:border-box}
.ar-sheet h2{font-size:clamp(26px,4vw,40px);line-height:1.15;margin:0 0 10px;font-weight:700;color:#fff}
.ar-sheet p{font-size:16px;line-height:1.55;margin:0 0 16px;max-width:64ch;color:#d5dbe4}
.ar-row{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0}
.ar-row .ar-btn{height:56px;font-size:16px;padding:0 22px}
.ar-tay{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:2px 24px;margin:22px 0;padding:0;list-style:none}
.ar-tay li{padding:11px 0;border-top:1px solid rgba(255,255,255,.16);font-size:15px;line-height:1.45;color:#d5dbe4}.ar-tay b{display:block;color:#fff;font-size:16px}
.ar-labs{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin:18px 0}
.ar-labs button{min-height:84px;text-align:left;padding:12px 16px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:#1d2530;color:#fff;font:600 17px/1.3 var(--bg-font,system-ui,sans-serif);cursor:pointer}
.ar-labs button span{display:block;font-weight:500;font-size:14px;color:#aeb9c7;margin-top:3px}
.ar-labs button[aria-current]{border-color:#f59e0b}
.ar-err{color:#fdba74!important}
#arOpen{height:40px;padding:0 14px;margin-right:8px;border-radius:10px;border:1.5px solid #141416;background:#fff;color:#141416;font:700 14px/1 var(--bg-font,system-ui,sans-serif);cursor:pointer;white-space:nowrap;flex:none}
#arOpen.noi{position:fixed;right:14px;bottom:14px;z-index:60}
html[data-ar] #arOpen{display:none}
html[data-ar-do] :is(.vl-call,.cv-call):not([data-ar-mo]) :is(.t,.s){display:none!important}
html[data-ar-do] :is(.vl-call,.cv-call):not([data-ar-mo]) b::after{content:"?";font-size:20px;line-height:1.3}
html[data-ar-do] :is(.vl-call,.cv-call):not([data-ar-mo]){min-width:52px;padding:4px 14px!important}
html[data-ar-do] .cv-call{pointer-events:auto!important;cursor:pointer}
html[data-ar-do] :is(.vl-insp,.vl-banner,#matOv){display:none!important}
html[data-ar] .vl-stbar .vl-chip{height:40px!important;font-size:13px!important}
html[data-ar] .vl-zb{width:44px!important;height:44px!important}
@media (max-width:760px){
  html[data-ar]{--ar-bar:120px;--ar-dw:100vw;--ar-dt:auto;--ar-dh:42vh}
  #arBar{height:120px;flex-wrap:wrap;align-content:center;gap:6px;padding:0 8px}
  #arBar form{order:-1;flex:1 0 100%}#arBar button{flex:1 1 0;min-width:0;padding:0 2px;font-size:12px;white-space:normal}
  #arSay{bottom:130px;width:calc(100vw - 24px);box-sizing:border-box}
  html[data-ar][data-ar-panel]{--ar-side:0px}
  html[data-ar][data-ar-panel] :is(.vl-stage,.cv-stage){bottom:calc(var(--ar-bar) + 42vh)!important}
  html[data-ar] .vl-main>.vl-paper>.vl-guide{height:auto!important}
  #arOpen i{display:none}#arOpen{margin-right:4px}
}`;
  const el = (tag, attrs, html) => { const e = D.createElement(tag); for (const k in attrs || {}) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const slug = (location.pathname.match(/\/cong-nghe\/([^/]+)/) || [])[1] || '';
  let stage, canvas, video, hand, hctx, bar, say, start, rooms, input, micBtn;

  function build() {
    D.head.appendChild(el('style', {id: 'ar-css'}, null)).textContent = CSS;
    stage = D.querySelector('.vl-stage,.cv-stage'); canvas = stage && stage.querySelector('canvas');
    if (!canvas) return false;
    video = el('video', {id: 'arCam', playsinline: '', muted: '', 'aria-hidden': 'true'}); video.muted = true; stage.prepend(video);
    // Sự kiện giả lập không có con trỏ thật nên trình duyệt từ chối "giữ con trỏ": bỏ qua đúng trường hợp đó
    const cap = canvas.setPointerCapture.bind(canvas);
    canvas.setPointerCapture = (id) => { if (id !== FAKE_ID) cap(id); };
    hand = el('canvas', {id: 'arHand', 'aria-hidden': 'true'}); hctx = hand.getContext('2d');
    bar = el('div', {id: 'arBar', role: 'toolbar', 'aria-label': 'Điều khiển lớp học AR'}, `
      <button type="button" data-ar="guide" aria-pressed="false">Bảng dẫn</button>
      <button type="button" data-ar="paper" aria-pressed="false">Tài liệu</button>
      <form><input type="text" aria-label="Gõ lệnh" autocomplete="off" enterkeyhint="go" placeholder="Gõ lệnh, ví dụ: xoay trái 45 độ"></form>
      <button type="button" data-ar="mic" aria-pressed="false">Nói lệnh</button>
      <button type="button" data-ar="do" aria-pressed="false">Đố lớp</button>
      <button type="button" data-ar="rooms">Phòng Lab</button>
      <button type="button" data-ar="help">Cài đặt</button>
      <button type="button" data-ar="exit">Thoát</button>`);
    say = el('div', {id: 'arSay', role: 'status', 'aria-live': 'polite'});
    start = el('div', {class: 'ar-sheet', role: 'dialog', 'aria-label': 'Lớp học AR'}, `<div class="ar-in">
      <h2>Lớp học AR</h2>
      <p>Mô hình 3D hiện trên hình camera. Thầy cô và học sinh điều khiển bằng tay, giọng nói hoặc gõ lệnh.</p>
      ${slug === 'he-thong-truyen-luc' ? '<div class="ar-row"><button type="button" class="ar-btn pri" data-ar="gatso">Gạt số bằng hai tay</button></div><p>Trang riêng, toàn màn hình: tay trái đạp li hợp, tay phải gạt cần số. Hoặc dùng AR ngay trên bài này:</p>' : ''}
      ${slug === 'dong-co-4-ki' ? '<div class="ar-row"><button type="button" class="ar-btn pri" data-ar="camtay">Cầm động cơ bằng tay</button></div><p>Trang riêng, toàn màn hình: tự tay quay trục khuỷu, bung ráp, rút bugi. Hoặc dùng AR ngay trên bài này:</p>' : ''}
      <div class="ar-row"><button type="button" class="ar-btn${slug === 'dong-co-4-ki' ? '' : ' pri'}" data-ar="cam">Bật camera</button><button type="button" class="ar-btn" data-ar="nocam">Vào không cần camera</button><button type="button" class="ar-btn" data-ar="flip" hidden>Đổi camera trước/sau</button><button type="button" class="ar-btn" data-ar="camoff" hidden>Tắt camera</button><button type="button" class="ar-btn" data-ar="closestart">Đóng</button></div>
      <p class="ar-err" id="arErr" hidden></p>
      <ul class="ar-tay">
        <li><b>Chụm ngón cái và ngón trỏ</b>Bấm nút, chọn chi tiết. Chụm rồi kéo để xoay hình hoặc kéo thanh trượt.</li>
        <li><b>Nắm tay rồi kéo</b>Luôn xoay mô hình, không chạm nhầm chi tiết.</li>
        <li><b>Hai tay cùng chụm</b>Kéo ra để phóng to, kéo vào để thu nhỏ.</li>
        <li><b>Nói hoặc gõ tên nút</b>“Nhìn xuyên”, “trạm 3”, “bước tiếp”, “phóng to”, “mở phòng vật liệu”.</li>
      </ul>
      <p>Nhận diện bàn tay chạy ngay trên máy này, hình camera không gửi đi đâu. Riêng “Nói lệnh” dùng dịch vụ nhận giọng nói của trình duyệt, nên tiếng nói có thể được gửi tới hãng làm trình duyệt.</p></div>`);
    rooms = el('div', {class: 'ar-sheet', role: 'dialog', 'aria-label': 'Chọn phòng Lab'}, `<div class="ar-in"><h2>Chọn phòng Lab</h2><div class="ar-labs">${LABS.map((l) => `<button type="button" data-lab="${l[0]}"${l[0] === slug ? ' aria-current="true"' : ''}>${l[1]}<span>${l[2]}</span></button>`).join('')}</div><div class="ar-row"><button type="button" class="ar-btn" data-ar="closerooms">Đóng</button></div></div>`);
    const open = el('button', {id: 'arOpen', type: 'button'}, '<i style="font-style:normal">Lớp học </i>AR'); open.setAttribute('aria-label', 'Lớp học AR'); open.onclick = () => start.classList.add('on');
    D.body.append(bar, say, start, rooms, hand);
    // Đặt nút lên thanh trên cùng, cạnh nút "Lên lớp", để không che nội dung bài
    let k = 0; (function dock() { const top = D.querySelector('.bgs-bar'), b = top && [...top.querySelectorAll('button')].filter((x) => x.offsetWidth && !top.contains(x.closest('.bgs-pop'))); const at = b && (b.find((x) => /Lên lớp/.test(x.textContent)) || b[b.length - 1]); if (at) at.before(open); else if (k++ < 20) setTimeout(dock, 150); else { open.className = 'noi'; D.body.append(open); } })();
    input = bar.querySelector('input'); micBtn = bar.querySelector('[data-ar=mic]');
    // Đang gõ lệnh thì phím không chạy sang phím tắt của bài (dấu cách, Q, W, D, F…)
    bar.querySelector('form').addEventListener('keydown', (e) => { if (e.key !== 'Escape') e.stopPropagation(); });
    bar.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; run(v); });
    D.addEventListener('click', onUi);
    // Đang đố lớp: bấm vào nhãn thì mở đúng nhãn đó
    D.addEventListener('click', (e) => { const c = e.target.closest && e.target.closest('.vl-call,.cv-call'); if (c && R.hasAttribute('data-ar-do')) { c.setAttribute('data-ar-mo', ''); setTimeout(() => c.removeAttribute('data-ar-mo'), 6000); } }, true);
    addEventListener('resize', sizeHand); sizeHand();
    return true;
  }
  const tell = (msg, chips, ms) => {
    say.innerHTML = esc(msg); say.classList.add('on'); clearTimeout(tell.t);
    if (chips && chips.length) { const g = el('div', {class: 'goi'}); chips.forEach((c) => { const b = el('button', {type: 'button', class: 'ar-btn'}); b.textContent = c.text.slice(0, 40); b.onclick = () => { say.classList.remove('on'); press(c); }; g.append(b); }); say.append(g); }
    tell.t = setTimeout(() => say.classList.remove('on'), ms || (chips && chips.length ? 9000 : 2600));
  };
  const panel = (p) => { if (p) R.setAttribute('data-ar-panel', p); else R.removeAttribute('data-ar-panel'); bar.querySelectorAll('[data-ar=guide],[data-ar=paper]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ar === p))); refit(); };
  const refit = () => { dispatchEvent(new Event('resize')); requestAnimationFrame(() => dispatchEvent(new Event('resize'))); };
  function enter() {
    // Bố cục "chỉ A4" của Lab ẩn mất mô hình: trả về bố cục có 3D
    if (D.querySelector('.vl.l-a4,.cv.l-a4')) (D.querySelector('[data-lay="both"],[data-a="lay-both"]') || {click() {}}).click();
    R.setAttribute('data-ar', ''); start.classList.remove('on'); refit();
  }
  function exit() { stopCam(); stopMic(); panel(null); quiz(false); R.removeAttribute('data-ar'); refit(); }
  function quiz(on) { R.toggleAttribute('data-ar-do', on); bar.querySelector('[data-ar=do]').setAttribute('aria-pressed', String(on)); }
  function goLab(s) { location.href = ROOT + 'cong-nghe/' + s + '/index.html?ar=' + (cam.on ? 'cam' : '1'); }
  function onUi(e) {
    const l = e.target.closest && e.target.closest('[data-lab]'); if (l && rooms.contains(l)) { goLab(l.dataset.lab); return; }
    const b = e.target.closest && e.target.closest('[data-ar]'); if (!b || b === R) return;
    const a = b.dataset.ar, cur = R.getAttribute('data-ar-panel');
    if (a === 'gatso') location.href = ROOT + 'cong-nghe/he-thong-truyen-luc/ar/index.html';
    if (a === 'camtay') location.href = ROOT + 'cong-nghe/dong-co-4-ki/ar/index.html';
    else if (a === 'guide' || a === 'paper') panel(cur === a ? null : a);
    else if (a === 'cam') startCam(); else if (a === 'nocam') enter();
    else if (a === 'flip') { cam.facing = cam.facing === 'user' ? 'environment' : 'user'; startCam(); }
    else if (a === 'camoff') { stopCam(); enter(); }
    else if (a === 'mic') toggleMic();
    else if (a === 'do') { const on = !R.hasAttribute('data-ar-do'); quiz(on); tell(on ? 'Đang đố lớp: tên chi tiết đã ẩn. Chụm hoặc bấm dấu ? để mở đáp án.' : 'Đã hiện lại tên chi tiết.'); }
    else if (a === 'rooms') rooms.classList.add('on'); else if (a === 'closestart') start.classList.remove('on'); else if (a === 'closerooms') rooms.classList.remove('on');
    else if (a === 'help') start.classList.add('on'); else if (a === 'exit') exit();
  }

  /* ---------- Chuột giả lập: kéo và bấm đúng như người dùng ---------- */
  const FAKE_ID = 9901;
  const pev = (type, x, y, o) => canvas.dispatchEvent(new PointerEvent(type, {bubbles: true, cancelable: true, pointerId: FAKE_ID, pointerType: 'touch', isPrimary: false, clientX: x, clientY: y, button: 0, buttons: type === 'pointerup' ? 0 : 1, ...o}));
  const wheel = (dy) => { const r = canvas.getBoundingClientRect(); canvas.dispatchEvent(new WheelEvent('wheel', {bubbles: true, cancelable: true, deltaY: dy, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2})); };
  // Lab chỉ vẽ lại khi có thay đổi: cuộn 0 để ép vẽ lại sau khi đổi nền
  const redraw = () => { wheel(0); setTimeout(() => wheel(0), 300); };
  // Điểm trống ở góc khung hình: kéo từ đây luôn là xoay, không trúng chi tiết nào
  const corner = () => { const r = canvas.getBoundingClientRect(); return {x: r.left + 3, y: r.top + 3}; };
  function orbit(dx, dy) {
    const c = corner(), n = 14; let i = 0;
    pev('pointerdown', c.x, c.y);
    const tick = () => { i++; pev('pointermove', c.x + (dx * i) / n, c.y + (dy * i) / n); if (i < n) requestAnimationFrame(tick); else pev('pointerup', c.x + dx, c.y + dy); };
    requestAnimationFrame(tick);
  }
  const setRange = (r, v) => { r.value = String(v); r.dispatchEvent(new Event('input', {bubbles: true})); r.dispatchEvent(new Event('change', {bubbles: true})); };

  /* ---------- Hiểu lệnh nói và gõ ---------- */
  const labelOf = (b) => { let t = (b.textContent || '').replace(/\s+/g, ' ').trim(); if (norm(t).length < 2) t = b.getAttribute('title') || b.getAttribute('aria-label') || t; return t; };
  function targets() {
    const out = [], seen = new Set();
    D.querySelectorAll('#app button,#app [role=button],#app a[href],#app [data-mat],#app [data-tablo]').forEach((b) => {
      if (seen.has(b) || b.disabled || b.closest('.vl-modal:not(.on),.cv-modal:not(.on)') || b.style.display === 'none') return;
      seen.add(b); const text = labelOf(b); if (text) out.push({b, text, n: norm(text), tip: norm(b.getAttribute('title') || '')});
    });
    return out;
  }
  function press(t) {
    const inPaper = t.b.closest('.vl-paper,.cv-paper'), inGuide = t.b.closest('.vl-guide,.cv-guide');
    t.b.click();
    if (inGuide) panel('guide'); else if (inPaper) panel('paper');
    tell('Đã bấm: ' + t.text.slice(0, 60));
  }
  const opBtn = (op) => D.querySelector(`#app [data-op="${op}"]`);
  function step(dir) {
    const b = dir > 0 ? D.querySelector('#nextBtn,#app [data-a="next"]') : D.querySelector('#prevBtn,#app [data-a="prev"]');
    if (b && !b.disabled) { b.click(); tell(dir > 0 ? 'Sang bước tiếp' : 'Về bước trước'); return; }
    const all = [...D.querySelectorAll('#app [data-step]')], i = all.findIndex((x) => x.classList.contains('on') || x.getAttribute('aria-selected') === 'true');
    if (all[i + dir]) { all[i + dir].click(); tell('Bước ' + (i + dir + 1)); } else tell(dir > 0 ? 'Đây là bước cuối.' : 'Đây là bước đầu.');
  }
  function run(raw) {
    const q = norm(raw).replace(/^(em oi|claude oi|hay|cho toi|cho thay|bam nut|bam|nhan nut|chon)\s+/, ''); if (!q) return false;
    const n = numIn(q); let m;
    if (/^(thoat|tat ar|thoat ar)$/.test(q)) { exit(); return true; }
    if (/^(tro giup|huong dan su dung|cai dat)$/.test(q)) { start.classList.add('on'); return true; }
    if (/^(chon phong|phong lab|danh sach phong)$/.test(q)) { rooms.classList.add('on'); return true; }
    if ((m = q.match(/^(?:mo|sang|qua|vao)\s+(?:phong|bai|lab)\s+(.+)$/))) {
      const l = LABS.find((x) => x[3].split('|').some((k) => m[1].includes(k)) || norm(x[1]) === m[1]);
      if (l) { tell('Mở ' + l[1]); goLab(l[0]); return true; }
    }
    if (/^(an|dong|tat) (bang|bang dan|tai lieu)$/.test(q)) { panel(null); return true; }
    if (/^((hien|mo) )?bang dan$/.test(q)) { panel('guide'); tell('Mở bảng dẫn'); return true; }
    if (/^((hien|mo) )?tai lieu$/.test(q)) { panel('paper'); tell('Mở tài liệu'); return true; }
    if (/^do lop$/.test(q)) { quiz(true); return true; }
    if (/^(hien|mo) dap an$|^het do$/.test(q)) { quiz(false); return true; }
    if (/^(tat camera)$/.test(q)) { stopCam(); return true; }
    if (/^(bat camera)$/.test(q)) { startCam(); return true; }
    if ((m = q.match(/^(?:xoay|quay)(?: hinh| mo hinh)?(?: sang| qua| ve| ben)* (trai|phai|len|xuong)\b/)) || /^(xoay|quay)( hinh| mo hinh)?( \d+( do)?)?$/.test(q)) {
      const d = m ? m[1] : 'phai', px = Math.min(360, n || 45) / 0.4, v = Math.min(px, 110);
      orbit(d === 'trai' ? -px : d === 'phai' ? px : 0, d === 'len' ? -v : d === 'xuong' ? v : 0); tell('Xoay ' + {trai: 'trái', phai: 'phải', len: 'lên', xuong: 'xuống'}[d]); return true;
    }
    if (/^(phong to|to len|lai gan)/.test(q)) { wheel(-260); tell('Phóng to'); return true; }
    if (/^(thu nho|nho lai|lui ra|ra xa)/.test(q)) { wheel(260); tell('Thu nhỏ'); return true; }
    if (/^(goc chuan|ve goc chuan|nhin thang|vua man hinh)$/.test(q)) { const z = D.querySelector('[data-z=fit],#app [data-op=view][data-val=whole]'); if (z) { z.click(); tell('Về góc nhìn chuẩn'); return true; } }
    if (/^(buoc |tram )?(tiep|tiep theo|ke tiep|sau)$/.test(q) || q === 'tiep tuc') { step(1); return true; }
    if (/^(buoc |tram )?(truoc|truoc do|lui|lui lai)$/.test(q)) { step(-1); return true; }
    if ((m = q.match(/^(?:buoc|tram|muc|chang) (?:so )?(\d+|mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi)$/))) {
      const k = +m[1] || WORDNUM[m[1]], sts = D.querySelectorAll('#app .vl-stbar [data-st]');
      if (/^tram/.test(q) && sts[k - 1]) { press({b: sts[k - 1], text: labelOf(sts[k - 1])}); return true; }
      const b = D.querySelector(`#app [data-step="${k - 1}"]`);
      if (b) { b.click(); tell('Bước ' + k); return true; }
      if (W.CV && W.CV.enter) { try { W.CV.enter(k - 1); tell('Bước ' + k); return true; } catch (_) {} }
      tell('Phòng này không có bước ' + k); return false;
    }
    if (/^(chay|chay di|phat|bat dau|dung|dung lai|tam dung)$/.test(q)) {
      const b = opBtn('play') || D.querySelector('#runBtn,#app [data-act=play]'), want = !/dung/.test(q);
      if (b) { const running = /dung/.test(norm(b.textContent)); if (running !== want) b.click(); tell(want ? 'Đang chạy' : 'Đã dừng'); return true; }
      tell('Bước này không có nút chạy hoặc dừng.'); return false;
    }
    if ((m = q.match(/^(?:(bat|hien|tat|an) )?(nhan|nhan 3d|ten chi tiet|nhin xuyen|xuyen)$/))) {
      const b = opBtn(/xuyen/.test(m[2]) ? 'xray' : 'labels') || D.querySelector(/xuyen/.test(m[2]) ? '#app [data-tg="xray"]' : '#app [data-tg="labels"]') || (targets().find((t) => t.n === (/xuyen/.test(m[2]) ? 'xuyen' : 'nhan')) || {}).b;
      if (b) { const on = b.classList.contains('on'), want = m[1] ? /bat|hien/.test(m[1]) : !on; if (on !== want) b.click(); tell((want ? 'Bật ' : 'Tắt ') + (/xuyen/.test(m[2]) ? 'nhìn xuyên' : 'nhãn chi tiết')); return true; }
    }
    if ((m = q.match(/^(?:dat|chinh|keo|cho|de) (.+?)(?: (?:bang|la|den|len|xuong))? (\d+(?:[.,]\d+)?)/))) {
      let best = null, bs = 0;
      D.querySelectorAll('#app input[type=range]').forEach((r) => { const row = r.closest('.vl-slrow,label,.cv-sl') || r.parentElement, c = row.cloneNode(true); c.querySelectorAll('b,output,.mono').forEach((x) => x.remove()); const s = score(m[1], norm(c.textContent)); if (s > bs) { bs = s; best = [r, c.textContent.trim()]; } });
      if (best && bs >= 0.5) {
        const v = parseFloat(m[2].replace(',', '.')), lo = +best[0].min, hi = +best[0].max;
        setRange(best[0], v); panel(best[0].closest('.vl-paper,.cv-paper') && !best[0].closest('.vl-guide') ? 'paper' : 'guide');
        tell(v < lo || v > hi ? `Thanh “${best[1]}” chỉ từ ${lo} đến ${hi}` : `Đặt ${best[1]} = ${m[2]}`); return true;
      }
    }
    const qa = accent(raw), da = hasAccent(qa);
    const list = targets().map((t) => { const s = Math.max(score(q, t.n), score(q, t.tip) * 0.8); return {...t, s: da && s ? s * 0.88 + score(qa, accent(t.text)) * 0.12 : s}; }).filter((t) => t.s > 0.3).sort((a, b) => b.s - a.s || a.n.length - b.n.length);
    // Nói “nhựa” mà có cả Nhựa dẻo lẫn Nhựa rắn thì phải hỏi lại, không được chọn hộ
    const co = (t) => (' ' + t.n + ' ').includes(' ' + q + ' '), hai = list[0] && list[0].n !== q && co(list[0]) ? list.find((t) => t.n !== list[0].n && co(t) && list[0].s - t.s < 0.045) : null;
    if (list.length && list[0].s >= 0.7 && !hai) { press(list[0]); return true; }
    const near = []; for (const t of list) if (!near.some((x) => x.n === t.n) && near.length < 3) near.push(t);
    tell(near.length ? `Chưa rõ lệnh “${raw}”. Có phải ý là:` : `Chưa hiểu “${raw}”. Hãy nói đúng chữ trên nút.`, near, near.length ? 9000 : 4000);
    return false;
  }

  /* ---------- Giọng nói ---------- */
  const SR = W.SpeechRecognition || W.webkitSpeechRecognition; let rec = null, micOn = false;
  function stopMic() { micOn = false; if (rec) { rec.onend = null; try { rec.stop(); } catch (_) {} rec = null; } if (micBtn) { micBtn.classList.remove('nghe'); micBtn.setAttribute('aria-pressed', 'false'); micBtn.textContent = 'Nói lệnh'; } }
  function toggleMic() {
    if (micOn) { stopMic(); return; }
    if (!SR) { tell('Trình duyệt này không nhận giọng nói. Hãy dùng Chrome hoặc Edge, hoặc gõ lệnh.', null, 5000); return; }
    rec = new SR(); rec.lang = 'vi-VN'; rec.continuous = true; rec.interimResults = false;
    rec.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) run(e.results[i][0].transcript); };
    rec.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { stopMic(); tell('Trình duyệt chưa cho dùng micro. Bấm biểu tượng ổ khóa cạnh địa chỉ trang để cho phép.', null, 6000); } else if (e.error === 'network') { stopMic(); tell('Nhận giọng nói cần có mạng. Hãy gõ lệnh thay thế.', null, 5000); } };
    rec.onend = () => { if (micOn) setTimeout(() => { try { rec && rec.start(); } catch (_) {} }, 250); };
    micOn = true; micBtn.classList.add('nghe'); micBtn.setAttribute('aria-pressed', 'true'); micBtn.textContent = 'Đang nghe';
    try { rec.start(); } catch (_) {}
  }

  /* ---------- Camera và bàn tay ---------- */
  const cam = {on: false, facing: 'user', stream: null, gen: 0}; let hands = null, busy = false, lastRun = 0, slow = 0, level = 1;
  const loadScript = (src) => new Promise((ok, bad) => { const s = el('script', {src}); s.onload = ok; s.onerror = () => bad(new Error('Không tải được bộ nhận diện tay')); D.head.append(s); });
  const showErr = (t) => { const e = D.getElementById('arErr'); e.hidden = !t; e.textContent = t || ''; if (t) start.classList.add('on'); };
  async function startCam() {
    showErr('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { showErr('Trình duyệt này không mở được camera. Hãy mở trang bằng Chrome, Edge hoặc Safari (không mở trong Facebook, Zalo).'); return; }
    stopCam(); const gen = ++cam.gen, btn = start.querySelector('[data-ar=cam]'); btn.textContent = 'Đang mở camera…'; btn.disabled = true;
    try {
      const st = await navigator.mediaDevices.getUserMedia({audio: false, video: {facingMode: cam.facing, width: {ideal: 1280}, height: {ideal: 720}}});
      if (gen !== cam.gen) { st.getTracks().forEach((t) => t.stop()); return; }
      cam.stream = st; video.srcObject = st; await video.play();
      const face = st.getVideoTracks()[0].getSettings().facingMode; video.classList.toggle('guong', face !== 'environment');
      cam.on = true; R.setAttribute('data-ar-cam', ''); dispatchEvent(new Event('vtt-ar')); enter(); redraw();
      start.querySelectorAll('[data-ar=flip],[data-ar=camoff]').forEach((b) => { b.hidden = false; });
    } catch (e) {
      stopCam(); showErr(e.name === 'NotAllowedError' ? 'Camera chưa được cho phép. Bấm biểu tượng ổ khóa cạnh địa chỉ trang, cho phép Camera rồi bấm lại.' : e.name === 'NotFoundError' ? 'Máy này không có camera. Hãy chọn “Vào không cần camera”.' : e.name === 'NotReadableError' ? 'Camera đang bị ứng dụng khác dùng. Hãy đóng ứng dụng đó rồi bấm lại.' : 'Không mở được camera: ' + e.message); return;
    } finally { btn.textContent = 'Bật camera'; btn.disabled = false; }
    try {
      if (!hands) {
        tell('Đang tải bộ nhận diện tay, lần đầu hơi lâu…', null, 60000);
        if (!W.Hands) await loadScript(BASE + 'hands/hands.js');
        const h = new W.Hands({locateFile: (f) => BASE + 'hands/' + f});
        level = (navigator.hardwareConcurrency || 4) >= 8 && !/Mobi|Android/i.test(navigator.userAgent) ? 1 : 0;
        h.setOptions({maxNumHands: 2, modelComplexity: level, minDetectionConfidence: 0.6, minTrackingConfidence: 0.55, selfieMode: false});
        h.onResults(onHands); await h.initialize(); hands = h;
      }
      if (cam.on && gen === cam.gen) { tell('Sẵn sàng. Đưa tay vào khung hình, chụm ngón để bấm.', null, 4500); requestAnimationFrame(pump); }
    } catch (e) { tell('Camera đã bật nhưng chưa nhận được bàn tay. Vẫn dùng được chuột, giọng nói và gõ lệnh.', null, 7000); }
  }
  function stopCam() {
    cam.gen++; cam.on = false; if (cam.stream) cam.stream.getTracks().forEach((t) => t.stop()); cam.stream = null; if (video) video.srcObject = null;
    release(); R.removeAttribute('data-ar-cam'); dispatchEvent(new Event('vtt-ar')); refit(); redraw();
    start.querySelectorAll('[data-ar=flip],[data-ar=camoff]').forEach((b) => { b.hidden = true; });
  }
  async function pump(ts) {
    if (!cam.on) return;
    if (!busy && ts - lastRun > 33 && video.readyState >= 2 && !D.hidden) {
      busy = true; lastRun = ts; const t0 = performance.now();
      try { await hands.send({image: video}); } catch (_) {}
      busy = false; const ms = performance.now() - t0; slow = slow * 0.9 + ms * 0.1;
      if (level === 1 && slow > 60) { level = 0; slow = 0; hands.setOptions({modelComplexity: 0}); } // máy yếu: chuyển sang bản nhẹ
    }
    requestAnimationFrame(pump);
  }
  function sizeHand() { const k = Math.min(W.devicePixelRatio || 1, 2); hand.width = innerWidth * k; hand.height = innerHeight * k; hctx.setTransform(k, 0, 0, k, 0, 0); }
  // Đổi tọa độ trong ảnh camera sang tọa độ màn hình, khớp với cách ảnh được cắt đầy khung
  function toView(lm) {
    const r = stage.getBoundingClientRect(), vw = video.videoWidth || 1280, vh = video.videoHeight || 720, k = Math.max(r.width / vw, r.height / vh), flip = video.classList.contains('guong');
    return lm.map((p) => { let x = r.left + r.width / 2 + (p.x - 0.5) * vw * k; if (flip) x = 2 * r.left + r.width - x; return {x, y: r.top + r.height / 2 + (p.y - 0.5) * vh * k}; });
  }
  const LINKS = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12], [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [0, 17]];
  let tracks = [], act = null, zoom0 = 0, hov = null, tPrev = 0;
  const CLICKY = 'button,a[href],input[type=range],input[type=checkbox],select,summary,[role=button],.cv-call,[data-mat],[data-tablo],[data-model],[data-tab],[data-tu],[data-ch],[data-src]';
  // Tìm nút dưới ngón tay; lệch một chút vẫn bắt được
  function under(x, y) {
    for (const [dx, dy] of [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14], [22, 22], [-22, 22], [22, -22], [-22, -22]]) {
      const e = D.elementFromPoint(x + dx, y + dy), t = e && e.closest && e.closest(CLICKY); if (t && !t.disabled) return t;
    }
    return null;
  }
  const hover = (t) => { if (t === hov) return; if (hov) hov.classList.remove('ar-hover'); hov = t; if (t) t.classList.add('ar-hover'); };
  function release() { if (act && act.k === 'cv' && act.moved) pev('pointerup', act.lx, act.ly); act = null; zoom0 = 0; hover(null); tracks = []; if (hctx) hctx.clearRect(0, 0, innerWidth, innerHeight); }
  function onHands(res) { if (cam.on) feed((res.multiHandLandmarks || []).map(toView), performance.now()); }
  function feed(list, now) {
    // Bộ nhận diện đôi khi báo một bàn tay thành hai: bỏ bản trùng, nếu không một cú chụm sẽ bị hiểu là hai tay phóng to
    list = list.filter((p, i) => !list.slice(0, i).some((o) => dist(o[9], p[9]) < Math.max(dist(p[0], p[9]), dist(o[0], o[9])) * 0.6));
    // Lớp học có nhiều tay: chỉ theo hai bàn tay lớn nhất (gần camera nhất), ưu tiên tay đang thao tác
    if (list.length > 2) { const big = (p) => Math.max(dist(p[0], p[9]), dist(p[5], p[17])) * (tracks.some((t) => t.p && dist(t.p[0], p[0]) < 90) ? 1.4 : 1); list = list.slice().sort((a, b) => big(b) - big(a)).slice(0, 2); }
    const dt = Math.min(0.2, Math.max(0.008, (now - tPrev) / 1000)); tPrev = now;
    // Ghép bàn tay với khung trước theo vị trí gần nhất
    const old = tracks.slice(), next = [];
    for (const p of list) {
      const c = {x: (p[0].x + p[9].x) / 2, y: (p[0].y + p[9].y) / 2}; let bi = -1, bd = 220;
      old.forEach((t, i) => { const d = t && dist(t.c, c); if (t && d < bd) { bd = d; bi = i; } });
      const t = bi >= 0 ? old[bi] : {id: Math.random(), pose: 'open', cand: 'open', nc: 0, cur: null, seen: now}; if (bi >= 0) old[bi] = null;
      const ps = pose(p, t.pose); if (ps === t.cand) t.nc++; else { t.cand = ps; t.nc = 1; } if (t.nc >= 2 || dt > 0.12) t.pose = t.cand; // máy chậm: một khung là đủ
      t.cur = smooth(t.cur, t.pose === 'fist' ? c.x : (p[4].x + p[8].x) / 2, t.pose === 'fist' ? c.y : (p[4].y + p[8].y) / 2, dt);
      if (t.kind !== (t.pose === 'fist')) { t.kind = t.pose === 'fist'; t.cur = t.kind ? {...c} : {x: (p[4].x + p[8].x) / 2, y: (p[4].y + p[8].y) / 2}; }
      t.c = c; t.p = p; t.seen = now; next.push(t);
    }
    old.forEach((t) => { if (t && next.length < 2 && now - t.seen < 200) next.push(t); }); // mất dấu chớp nhoáng thì giữ, tránh nhả giữa chừng
    tracks = next;
    const pin = tracks.filter((t) => t.pose === 'pinch' && t.seen === now);
    if (pin.length >= 2) {
      if (act) { if (act.k === 'cv' && act.moved) pev('pointerup', act.lx, act.ly); act = null; }
      const d = Math.max(20, dist(pin[0].cur, pin[1].cur)); if (zoom0) { const dy = -Math.log(d / zoom0) / 0.0011; if (Math.abs(dy) > 3) { wheel(Math.max(-300, Math.min(300, dy))); zoom0 = d; } } else zoom0 = d;
      hover(null); draw(); act = {k: 'wait'}; return;
    }
    zoom0 = 0;
    if (act && act.k === 'wait') { if (!pin.length) act = null; draw(); return; } // vừa phóng to xong: chờ nhả hết tay
    const t = act ? tracks.find((x) => x.id === act.id) : tracks.find((x) => x.pose !== 'open') || tracks[0];
    if (!t) { finish(false); hover(null); draw(); return; }
    const {x, y} = t.cur;
    if (!act) {
      const el0 = under(x, y); hover(t.pose === 'fist' ? null : el0);
      if (t.pose === 'fist') { const c = corner(); pev('pointerdown', c.x, c.y); act = {k: 'cv', id: t.id, pose: 'fist', x0: x, y0: y, ox: c.x - x, oy: c.y - y, moved: true, lx: c.x, ly: c.y}; }
      else if (t.pose === 'pinch') {
        const r = stage.getBoundingClientRect(), inStage = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
        if (el0) act = {k: el0.type === 'range' ? 'range' : 'btn', id: t.id, pose: 'pinch', el: el0, x0: x, y0: y, v0: +el0.value, sc: scroller(el0), st: 0};
        else if (inStage && D.elementFromPoint(x, y) === canvas) act = {k: 'cv', id: t.id, pose: 'pinch', x0: x, y0: y, ox: 0, oy: 0, moved: false, lx: x, ly: y};
        else act = {k: 'scroll', id: t.id, pose: 'pinch', x0: x, y0: y, sc: scroller(D.elementFromPoint(x, y))};
        if (act.sc) { act.st = act.sc.scrollTop; act.sl = act.sc.scrollLeft; }
      }
    } else if (t.pose !== act.pose) finish(true);
    else if (act.k === 'cv') {
      if (!act.moved && Math.hypot(x - act.x0, y - act.y0) > 16) { act.moved = true; pev('pointerdown', act.x0, act.y0); }
      if (act.moved) { act.lx = x + act.ox; act.ly = y + act.oy; pev('pointermove', act.lx, act.ly); }
    } else if (act.k === 'range') {
      const r = act.el.getBoundingClientRect(), lo = +act.el.min || 0, hi = +(act.el.max || 100);
      if (!act.el.isConnected) act = null; else { const v = Math.max(lo, Math.min(hi, act.v0 + ((x - act.x0) / Math.max(r.width, 160)) * (hi - lo))); act.el.value = String(v); act.el.dispatchEvent(new Event('input', {bubbles: true})); if (!act.el.isConnected && act.el.id) act.el = D.getElementById(act.el.id) || act.el; }
    } else if (act.sc && Math.hypot(x - act.x0, y - act.y0) > 24) { act.k = 'scroll'; act.sc.scrollTop = act.st - (y - act.y0); act.sc.scrollLeft = act.sl - (x - act.x0); }
    draw();
  }
  function scroller(e) { for (; e && e !== D.body; e = e.parentElement) { const s = getComputedStyle(e); if ((/auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 4) || (/auto|scroll/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 4)) return e; } return null; }
  function finish(ok) {
    const a = act; act = null; if (!a) return;
    if (a.k === 'cv') { if (a.moved) pev('pointerup', a.lx, a.ly); else if (ok) { pev('pointerdown', a.x0, a.y0); pev('pointerup', a.x0, a.y0); } }
    else if (a.k === 'btn' && ok) { const e = a.el.isConnected ? a.el : under(a.x0, a.y0); if (e) { e.click(); } }
    else if (a.k === 'range') a.el.dispatchEvent(new Event('change', {bubbles: true}));
  }
  function draw() {
    hctx.clearRect(0, 0, innerWidth, innerHeight); hctx.lineCap = hctx.lineJoin = 'round';
    for (const t of tracks) {
      if (!t.p) continue; const on = t.pose !== 'open';
      for (const [w, c] of [[6, 'rgba(16,21,29,.55)'], [2.5, 'rgba(255,255,255,.9)']]) { hctx.lineWidth = w; hctx.strokeStyle = c; hctx.beginPath(); for (const l of LINKS) l.forEach((i, k) => hctx[k ? 'lineTo' : 'moveTo'](t.p[i].x, t.p[i].y)); hctx.stroke(); }
      hctx.beginPath(); hctx.arc(t.cur.x, t.cur.y, on ? 11 : 17, 0, 7); hctx.lineWidth = 4; hctx.strokeStyle = '#f59e0b'; if (on) { hctx.fillStyle = '#f59e0b'; hctx.fill(); } hctx.stroke();
    }
  }

  function boot() {
    if (!build()) return;
    const q = new URLSearchParams(location.search).get('ar');
    if (q === 'cam') { enter(); startCam(); } else if (q === '1') enter(); else if (q !== null) start.classList.add('on');
    W.VTT_AR = {run, feed, pose, norm, score, enter, exit, targets, startCam, stats: () => ({ms: Math.round(slow), level, tracks: tracks.map((t) => t.pose), act: act && act.k})};
  }
  // Lab dựng giao diện bằng module, có thể xong sau tệp này: chờ đến khi có khung 3D
  let tries = 0; (function wait() { if (D.querySelector('.vl-stage canvas,.cv-stage canvas')) boot(); else if (tries++ < 200) setTimeout(wait, 50); })();
})();
