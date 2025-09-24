const CACHE_NAME = 'detox-starter-v1';
const FILES = ['.','index.html','style.css','app.js','manifest.json'];

self.addEventListener('install', evt=>{
  evt.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', evt=>{
  evt.waitUntil(clients.claim());
});

self.addEventListener('fetch', evt=>{
  evt.respondWith(
    caches.match(evt.request).then(resp=>{
      return resp || fetch(evt.request).catch(()=>caches.match('index.html'));
    })
  );
});
