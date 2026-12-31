const K='mix-builder';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(K).then(c=>c.add(new Request('./',{cache:'no-cache'}))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* sempre a página mais nova; sem internet, usa a última guardada */
self.addEventListener('fetch',e=>{if(e.request.mode!=='navigate'||new URL(e.request.url).pathname.includes('/mercado'))return;
 e.respondWith((async()=>{const c=await caches.open(K);try{const a=new AbortController,t=setTimeout(()=>a.abort(),6000),r=await fetch('./',{cache:'no-cache',signal:a.signal});clearTimeout(t);if(!r.ok)throw 0;await c.put('./',r.clone());return r}catch(x){return await c.match('./')||fetch(e.request)}})())});
