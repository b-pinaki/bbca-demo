/* BBCA service worker: offline app shell and notification clicks. */
const CACHE = 'bbca-v4';
const SHELL = ['./', './index.html', './css/app.css', './js/i18n.js', './js/data.js', './js/art.js', './js/app.js', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './brand/bbca-logo.svg'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Network first for our own files (so edits show at once), cache as fallback; fonts cache first. */
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin === location.origin) {
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
  } else if (url.host.includes('fonts.g')) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })));
  }
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const link = e.notification.data?.link || 'home';
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => {
    if (list[0]) { list[0].focus(); list[0].postMessage({ link }); return; }
    return self.clients.openWindow('./index.html#' + link);
  }));
});
/* A real backend would send Web Push here. */
self.addEventListener('push', e => {
  const d = e.data ? e.data.json() : { title: 'BBCA', body: 'New announcement' };
  e.waitUntil(self.registration.showNotification(d.title, { body: d.body, icon: 'icons/icon-192.png', data: { link: d.link || 'notices' } }));
});
