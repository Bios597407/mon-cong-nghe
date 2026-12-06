// Service Worker Offline 100% — Học liệu Mô phỏng 3D Trường THPT Võ Trường Toản
const CACHE = 'vtt-cong-nghe-v2026-1';
const CORE = [
  './',
  './index.html',
  './favicon.ico?v=vtt2026',
  './design/logo/logo-vtt.png?v=vtt2026',
  './design/logo/favicon-32.png?v=vtt2026',
  './design-system/mon-cong-nghe/tokens.css',
  './shell/dist/bg-shell.min.js?v=vtt2026c',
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

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  const isDoc = req.mode === 'navigate' || req.destination === 'document';
  if (isDoc) {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const cl = res.clone(); caches.open(CACHE).then((c) => c.put(req, cl)); }
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html'))));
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
  if (d.t === 'goi' && port) {
    const url = new URL('./' + d.dir + 'index.html', self.registration.scope).href;
    caches.open(CACHE).then((c) => c.match(url)).then((hit) => port.postMessage({n: 1, con: hit ? 0 : 1, bytes: 820000}));
  } else if (d.t === 'luu' && port) {
    const url = new URL('./' + d.dir + 'index.html', self.registration.scope).href;
    caches.open(CACHE).then((c) => c.add(url)).then(() => port.postMessage({xong: true, done: 1, n: 1, loi: 0})).catch(() => port.postMessage({xong: true, done: 0, n: 1, loi: 1}));
  } else if (d.t === 'prefetch' && Array.isArray(d.urls)) {
    caches.open(CACHE).then((c) => Promise.all(d.urls.map((u) => c.add(u).catch(() => {}))));
  }
});
