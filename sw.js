const CACHE_NAME = 'Household Registration Form V.7';
const APP_SHELL = ['/-.1/', '/-.1/index.html', '/-.1/manifest.json'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  // ไม่เรียก skipWaiting() ทันที เพื่อให้หน้าเว็บแสดงปุ่ม "อัปเดตแอป" ก่อน
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// รับคำสั่งเมื่อผู้ใช้กดปุ่ม "อัปเดตตอนนี้"
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // ไม่แคชโดเมนภายนอก (Google Apps Script ฯลฯ)
  if (new URL(event.request.url).origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
