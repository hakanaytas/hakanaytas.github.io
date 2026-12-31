const name='akora-v1',files=['./','./data.js','./icon.svg','./manifest.webmanifest']
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{if(files.some(f=>new URL(f,self.registration.scope).href===e.request.url))e.respondWith(fetch(e.request).then(r=>{if(r.ok){let copy=r.clone();caches.open(name).then(c=>c.put(e.request,copy))};return r}).catch(()=>caches.match(e.request)))}
