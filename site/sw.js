// Keeps a copy of the page so it opens without a network. When there is a network, the newest version is used.
const CACHE='rhythm-wheel-1';
const FILES=['./','manifest.webmanifest','icon.svg','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png','fonts/figtree-latin.woff2','fonts/shrikhand-latin.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
// other pages on the same host may keep caches of their own, so only this app's old ones are removed
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('rhythm-wheel-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok)e.waitUntil(cache.put(e.request,r.clone()));return r}
  catch(err){const hit=await cache.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'&&await cache.match('./'));if(hit)return hit;throw err}
 })())});
