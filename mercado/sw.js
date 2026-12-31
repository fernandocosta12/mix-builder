const K='mix-market',A=['./','mercado.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(K).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'no-cache'})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* sempre a versão mais nova; sem internet, a última guardada */
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),js=u.origin===location.origin&&u.pathname.endsWith('/mercado.js');if(!js&&(e.request.mode!=='navigate'||u.pathname!==new URL(self.registration.scope).pathname))return;const k=js?'mercado.js':'./';
 e.respondWith((async()=>{const c=await caches.open(K);try{const r=await fetch(k,{cache:'no-cache'});if(!r.ok)throw 0;await c.put(k,r.clone());return r}catch(x){return await c.match(k)||Response.error()}})())});
self.addEventListener('push',e=>{let m={};try{m=e.data.json()}catch(x){}
 e.waitUntil(self.registration.showNotification(m.t||'Novidade no Mercado',{body:m.b||'Abra o Mix Market para ver.',icon:'icone-192.png',badge:'icone-192.png',tag:m.i||'mm',renotify:true,data:m.i||''}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL('./'+(e.notification.data?'#i='+encodeURIComponent(e.notification.data):''),self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>{for(const c of l)if(c.url.startsWith(self.registration.scope))return c.navigate(u).then(c=>c&&c.focus()).catch(()=>self.clients.openWindow(u));return self.clients.openWindow(u)}))});
