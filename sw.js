/* ============================================================
   Service Worker — Kho AI & Skill Antigravity (Dr Xuân Hạnh)
   Chiến lược Network-First: luôn tải bản mới trên Wi-Fi & 4G/5G,
   mất mạng tự lấy từ bộ nhớ đệm để dùng 100% Offline.
   ============================================================ */

const CACHE_NAME = 'kho-ai-antigravity-dr-hanh-v1';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css?v=1.0',
  './app.js?v=1.0',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Chỉ cache GET và bỏ qua mọi lệnh gọi tới Google Gemini API
  if (request.method !== 'GET') return;
  if (url.hostname.includes('generativelanguage.googleapis.com')) return;

  // Network-First: ưu tiên tải bản mới nhất khi có Wi-Fi/4G-5G, fallback cache khi Offline
  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (networkResponse && (networkResponse.ok || networkResponse.type === 'opaque')) {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return networkResponse;
      })
      .catch(() =>
        caches.match(request).then((cached) => {
          if (cached) return cached;
          if (request.mode === 'navigate') return caches.match('./index.html');
          return undefined;
        })
      )
  );
});
