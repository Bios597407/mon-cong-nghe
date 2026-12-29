// Chỉ xem: chặn bôi đen, sao chép, chuột phải, kéo ảnh, lưu trang, in trang. Ô nhập và các nút của bài vẫn dùng bình thường.
(() => {
  const D = document, G = D.documentElement;
  const nhap = (e) => { const t = e.target, x = t && t.nodeType === 3 ? t.parentElement : t; return !!(x && x.closest && x.closest('input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button]),textarea,select,[contenteditable=""],[contenteditable=true]')); };
  const css = D.createElement('style');
  css.textContent = `html,body,body *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
body input,body textarea,body select,body [contenteditable=""],body [contenteditable=true],body [contenteditable=true] *{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}
img,video,a{-webkit-user-drag:none}
#baoVe{position:fixed;left:50%;bottom:max(24px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483647;max-width:calc(100vw - 32px);margin:0;padding:10px 16px;border:0;border-radius:10px;background:#0f172a;color:#fff;font:600 15px/1.4 'Be Vietnam Pro',system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3);pointer-events:none;opacity:0;visibility:hidden;transition:opacity .15s}
#baoVe.hien{opacity:1;visibility:visible}
@media print{html:not([data-cho-in]) body{display:none!important}html:not([data-cho-in])::before{content:'Nội dung chỉ để xem trên trang. Muốn in phiếu, bấm nút In phiếu A4 trong bài.';display:block;padding:40px;font:16px/1.5 system-ui,sans-serif;color:#000}}`;
  (D.head || G).append(css);

  let o, h;
  const bao = () => {
    if (!D.body) return;
    if (!o) { o = D.createElement('div'); o.id = 'baoVe'; o.setAttribute('role', 'status'); }
    const cha = [...D.querySelectorAll('dialog[open]')].pop() || D.fullscreenElement || D.body; // hộp phim nằm lớp trên cùng
    if (o.parentNode !== cha) cha.append(o);
    o.textContent = 'Nội dung chỉ để xem, không sao chép.';
    o.classList.add('hien'); clearTimeout(h); h = setTimeout(() => o.classList.remove('hien'), 1800);
  };
  const chan = (e, im) => { e.preventDefault(); if (!im) bao(); };
  for (const k of ['copy', 'cut']) D.addEventListener(k, (e) => { if (!nhap(e)) chan(e); }, true);
  for (const k of ['selectstart', 'dragstart']) D.addEventListener(k, (e) => { if (!nhap(e)) chan(e, true); }, true);
  D.addEventListener('contextmenu', (e) => { if (!nhap(e)) chan(e, !!(e.target.closest && e.target.closest('canvas'))); }, true);
  addEventListener('keydown', (e) => {
    const k = (e.key || '').toLowerCase(), c = e.ctrlKey || e.metaKey;
    const xem = k === 'f12' || (c && (e.shiftKey || e.altKey) && 'ijc'.includes(k) && k);
    const trang = c && !e.altKey && !e.shiftKey && 'spu'.includes(k) && k, chu = c && !e.altKey && !e.shiftKey && 'acx'.includes(k) && k && !nhap(e);
    if (xem || trang || chu) { chan(e); e.stopImmediatePropagation(); }
  }, true);

  // Nút In phiếu của bài vẫn in được; in cả trang bằng trình duyệt thì ra tờ trắng.
  const inThat = window.print.bind(window);
  window.print = () => { G.setAttribute('data-cho-in', ''); inThat(); };
  addEventListener('afterprint', () => G.removeAttribute('data-cho-in'));
  window.VTTBaoVe = {bao};
})();
