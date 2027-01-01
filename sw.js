// Selalu ambil versi terbaru dari internet; salinan tersimpan hanya dipakai saat offline.
// Data Supabase sengaja tidak disimpan.
const CACHE='floor-display-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),sendiri=u.origin===location.origin;
 if(e.request.method!=='GET'||!(sendiri||u.hostname==='cdn.jsdelivr.net'))return;
 e.respondWith(fetch(e.request,sendiri?{cache:'no-cache'}:{}).then(r=>{
  if(r.ok){const c=r.clone();e.waitUntil(caches.open(CACHE).then(x=>x.put(e.request,c)))}
  return r;
 }).catch(async()=>(await caches.match(e.request))||Response.error()));
});
