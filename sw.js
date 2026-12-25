// Rede primeiro; sem internet, usa a cópia guardada.
const CACHE = 'planner-v7';
const BASE = ['./', 'index.html', 'css/estilo.css', 'js/entrada.js', 'js/arte.js', 'js/paginas.js', 'js/app.js', 'js/drive.js', 'privacidade.html', 'manifest.webmanifest', 'icone.svg', 'img/icone-180.png', 'img/icone-192.png', 'img/icone-512.png', 'img/capa-jaguatirica.jpg', 'img/capa-cerrado.jpg', 'img/capa-noite.jpg', 'img/capa-lobo-guara.jpg', 'img/capa-araras.jpg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('planner-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  // O planner da pessoa e as respostas do Drive nunca entram na cópia
  if (e.request.method !== 'GET' || new URL(e.request.url).host === 'www.googleapis.com') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(e.request, c))); } return r; }).catch(async () => (await caches.match(e.request)) || Response.error()));
});
