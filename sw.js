/* Yalnızca bu uygulamanın dosyaları önbelleğe alınır. */
'use strict';
const scope=self.registration.scope;
const prefix='nobet-carki:'+scope+'|';
const cacheName=prefix+'b0778f73';
const assets=["index.html","takvim.html","schedule.js","styles.css","engine.js","art.js","output.js","app.js","icon.svg","icon192.png","icon512.png","maskable.png","manifest.webmanifest"].map(f=>new URL(f,scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const storage=await caches.open(cacheName);
 await storage.addAll(assets.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);url.search='';url.hash='';
 const key=url.href===scope?assets[0]:url.href;
 if(!assets.includes(key))return;
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  return await cache.match(key)||fetch(e.request);
 })());
});
