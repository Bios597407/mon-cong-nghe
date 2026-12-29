// Service Worker Offline 100% — Học liệu Mô phỏng 3D Trường THPT Võ Trường Toản
const CACHE = 'vtt-cong-nghe-v2026-52';
const CORE = [
  './',
  './index.html',
  './dieu-khien/index.html',
  './favicon.ico?v=vtt2026',
  './design/logo/logo-vtt.png?v=vtt2026',
  './design/logo/favicon-32.png?v=vtt2026',
  './design/logo/apple-touch-icon.png?v=vtt2026',
  './design/logo/mark.png',
  './design-system/mon-cong-nghe/tokens.css',
  './shell/dist/bg-shell.min.js?v=vtt2026e',
  './ar/vtt-ar.js?v=3',
  './bao-ve/vtt-bao-ve.js?v=1',
  './phim/vtt-phim.js?v=11',
  './phim/hinh-chieu-vuong-goc.jpg?v=1',
  './phim/vat-lieu-co-khi.jpg?v=1',
  './phim/gia-cong-co-khi.jpg?v=1',
  './phim/day-chuyen-tu-dong.jpg?v=1',
  './phim/dong-co-4-ki.jpg?v=1',
  './phim/he-thong-dong-co.jpg?v=1',
  './phim/he-thong-truyen-luc.jpg?v=1',
  './phim/khung-gam-an-toan.jpg?v=1',
  './phim/chuyen-de-co-khi.jpg?v=1',
  './shell/vendor/qrcode.js',
  './shell/vendor/peerjs.min.js',
  './design/fonts/be-vietnam-pro-latin-400-normal.woff2',
  './design/fonts/be-vietnam-pro-vietnamese-400-normal.woff2',
  './design/fonts/be-vietnam-pro-latin-500-normal.woff2',
  './design/fonts/be-vietnam-pro-vietnamese-500-normal.woff2',
  './design/fonts/be-vietnam-pro-latin-600-normal.woff2',
  './design/fonts/be-vietnam-pro-vietnamese-600-normal.woff2',
  './design/fonts/be-vietnam-pro-latin-700-normal.woff2',
  './design/fonts/be-vietnam-pro-vietnamese-700-normal.woff2',
  './design/fonts/jetbrains-mono-latin-500-normal.woff2',
  './design/fonts/jetbrains-mono-vietnamese-500-normal.woff2',
  './design/fonts/jetbrains-mono-latin-600-normal.woff2',
  './design/fonts/jetbrains-mono-vietnamese-600-normal.woff2',
];
const EXTRA_LABS = [
  './cong-nghe/hinh-chieu-vuong-goc/index.html',
  './cong-nghe/vat-lieu-co-khi/index.html',
  './cong-nghe/gia-cong-co-khi/index.html',
  './cong-nghe/day-chuyen-tu-dong/index.html',
  './cong-nghe/dong-co-4-ki/index.html',
  './cong-nghe/dong-co-4-ki/ar/index.html',
  './cong-nghe/he-thong-dong-co/index.html',
  './cong-nghe/he-thong-truyen-luc/index.html',
  './cong-nghe/he-thong-truyen-luc/ar/index.html',
  './cong-nghe/he-thong-truyen-luc/bo-vi-sai-3d-10s.gif',
  './cong-nghe/he-thong-truyen-luc/bo-vi-sai-3d-12s.mp4',
  './cong-nghe/khung-gam-an-toan/index.html',
  './cong-nghe/chuyen-de-co-khi/index.html',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE).catch(() => {}).then(() => Promise.all(EXTRA_LABS.map((u) => c.add(u).catch(() => {}))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  // Phim hướng dẫn: để trình duyệt tự tải từng đoạn (tua được), không chép cả phim vào bộ nhớ máy
  if (/\/phim\/[^/]+\.mp4$/.test(new URL(req.url).pathname)) return;
  const netFirst = req.mode === 'navigate' || req.destination === 'document' || req.destination === 'script' || req.destination === 'style';
  if (netFirst) {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const cl = res.clone(); caches.open(CACHE).then((c) => c.put(req, cl)); }
      return res;
    }).catch(() => caches.match(req).then((r) => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => {
    const net = fetch(req).then((res) => {
      if (res.ok) { const cl = res.clone(); caches.open(CACHE).then((c) => c.put(req, cl)); }
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});

self.addEventListener('message', (e) => {
  const d = e.data || {}, port = e.ports && e.ports[0];
  const dir = String(d.dir || '').replace(/^\/+/, '').replace(/\/?$/, '/');
  const urls = [new URL('./' + dir + 'index.html', self.registration.scope).href];
  if (dir === 'cong-nghe/he-thong-truyen-luc/') urls.push(new URL('./cong-nghe/he-thong-truyen-luc/bo-vi-sai-3d-10s.gif', self.registration.scope).href, new URL('./cong-nghe/he-thong-truyen-luc/bo-vi-sai-3d-12s.mp4', self.registration.scope).href);
  if (d.t === 'goi' && port) {
    caches.open(CACHE).then((c) => Promise.all(urls.map((u) => c.match(u)))).then((hits) => port.postMessage({n: urls.length, con: hits.filter((x) => !x).length, bytes: dir === 'cong-nghe/he-thong-truyen-luc/' ? 12650000 : 820000}));
  } else if (d.t === 'luu' && port) {
    caches.open(CACHE).then((c) => Promise.all(urls.map((u) => c.add(u)))).then(() => port.postMessage({xong: true, done: urls.length, n: urls.length, loi: 0})).catch(() => port.postMessage({xong: true, done: 0, n: urls.length, loi: 1}));
  } else if (d.t === 'prefetch' && Array.isArray(d.urls)) {
    caches.open(CACHE).then((c) => Promise.all(d.urls.map((u) => c.add(u).catch(() => {}))));
  }
});
