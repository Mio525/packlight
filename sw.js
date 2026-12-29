const version='packlight-v1';
const files=['./','./index.html','./style.css','./ui.js','./planner.js','./box.svg','./onest-latin-wght-normal.woff2','./onest-cyrillic-wght-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('packlight-')&&name!==version)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(files.some(s=>new URL(s,self.registration.scope).href===e.request.url.split('?')[0]))
 e.respondWith(caches.open(version).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
