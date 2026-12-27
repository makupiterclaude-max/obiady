// Zapamiętuje tylko pliki aplikacji. Dane z arkusza nigdy tu nie trafiają.
const PAMIEC='obiady-1',PLIKI=['./','styl.css','talerz.js','app.js','ustawienia.js','manifest.webmanifest','ikona-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(PAMIEC).then(c=>c.addAll(PLIKI)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('obiady-')&&x!==PAMIEC).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(PAMIEC).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))))});
