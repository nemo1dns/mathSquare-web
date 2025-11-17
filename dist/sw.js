// MathSquare Trainer Service Worker
const CACHE_NAME = 'mathsquare-v2.0.0';
const urlsToCache = [
  '/',
  '/index.html',
  '/style.min.css',
  '/app.min.js',
  '/manifest.json',
  '/data.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      }
    )
  );
});