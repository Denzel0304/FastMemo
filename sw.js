/* 똑딱 메모 — 오프라인용 서비스 워커
   · 화면(index.html): 인터넷 되면 최신 것을 받고, 안 되면 저장된 것으로 열기
   · 그 밖의 파일(아이콘·글꼴 등): 저장된 것 먼저
   · 파일을 고쳐 올릴 때 VERSION 숫자를 올리면 예전 저장본이 정리됨 */
const VERSION = 'ddmemo-v7';
const CORE = ['./', './index.html', './lunar.min.js', './manifest.json', './icon-192.png', './icon-512.png', './icon-512-mask.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone();
      caches.open(VERSION).then(c => c.put('./index.html', copy));
      return res;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  })));
});
