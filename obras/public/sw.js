/* deja la app disponible sin señal; los datos nunca pasan por aquí */
const V='obras-2',L=['/','/app.js','/alertas.js','/app.css','/logo.png','/f/1.woff2','/f/2.woff2','/f/3.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(L)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
const k=e.request.mode==='navigate'?'/':e.request;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(k,c))}return r}).catch(()=>caches.match(k).then(r=>r||Response.error())))});
