const CACHE='trackside-v1.2';
const CORE=['./','./index.html','./manifest.json','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('trackside-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);
 // Cache-first for app shell and previously visited static assets; network-first for weather.
 if(url.hostname==='api.open-meteo.com'){
  event.respondWith(fetch(req).then(response=>{if(response.ok||response.type==='opaque'){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(req,copy));}return response;}).catch(()=>caches.match(req)));return;
 }
 if(url.hostname.endsWith('tile.openstreetmap.org')){
  event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(response=>{if(response.ok||response.type==='opaque'){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(req,copy));}return response;})));return;
 }
 if(url.origin===self.location.origin||url.hostname==='unpkg.com'){
  event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(response=>{if(response.ok||response.type==='opaque'){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(req,copy));}return response;})));
 }
});