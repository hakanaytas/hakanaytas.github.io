const cache='ordinal-zincir-1';
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','index.html','game.css','engine.js','app.js','loop.mp3'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
if(!e.request.url.startsWith(self.registration.scope)||e.request.method!=='GET')return;
e.respondWith((async()=>{
let c=await caches.open(cache),hit=await c.match(e.request,{ignoreSearch:true});
if(hit&&e.request.headers.has('range')){
let a=await hit.arrayBuffer(),m=/bytes=(\d+)-(\d*)/.exec(e.request.headers.get('range'));if(!m)return hit;
let l=+m[1],r=m[2]?Math.min(+m[2],a.byteLength-1):a.byteLength-1;
return new Response(a.slice(l,r+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':'bytes '+l+'-'+r+'/'+a.byteLength,'Content-Length':String(r-l+1)}})}
if(hit&&e.request.url.endsWith('loop.mp3'))return hit;
try{let res=await fetch(e.request);if(res.ok&&res.status===200)await c.put(e.request,res.clone());return res}catch{return hit||Response.error()}
})())});
