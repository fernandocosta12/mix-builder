const K='mix-market',A=['./','mercado.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(K).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'no-cache'})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* sempre a versão mais nova; sem internet, a última guardada */
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),js=u.origin===location.origin&&u.pathname.endsWith('/mercado.js');if(e.request.mode!=='navigate'&&!js)return;const k=js?'mercado.js':'./';
 e.respondWith((async()=>{const c=await caches.open(K);try{const r=await fetch(k,{cache:'no-cache'});if(!r.ok)throw 0;await c.put(k,r.clone());return r}catch(x){return await c.match(k)||Response.error()}})())});
