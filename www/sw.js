/* SchoolSaathi offline cache */
const C = 'schoolsaathi-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './lib/react.js', './lib/react-dom.js', './lib/htm.js',
  './js/core.js', './js/hi.js', './js/ui.js', './js/map.js', './js/parent.js', './js/teacher.js', './js/tickets.js', './js/transport.js', './js/admin.js', './js/driver.js', './js/app.js', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => { if (e.request.method !== 'GET') return; e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const cp = res.clone(); if (res.ok && new URL(e.request.url).origin === location.origin) caches.open(C).then(c => c.put(e.request, cp)); return res; }).catch(() => caches.match('./index.html')))); });
