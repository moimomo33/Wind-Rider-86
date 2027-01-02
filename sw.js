/* Wind Rider '86 — hors ligne : le jeu (réseau d'abord, pour recevoir les mises à jour), la musique (cache d'abord) */
const C='wr86-v2';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./icon-192.png'])).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>caches.open(C)).then(c=>Promise.all(['plage','horizon','bouee','jam','entrenous','vague','fjords'].map(x=>c.delete(new URL('music/su_'+x+'.mp3',self.location.href).href)))).catch(()=>{}).then(()=>self.clients.claim()));});
/* un morceau déjà gardé est rendu par tranches, comme un vrai serveur ; sinon il est lu en continu et gardé au passage (mp3) */
async function music(req,url){const c=await caches.open(C),k=url.origin+url.pathname,rg=req.headers.get('range'),r=await c.match(k);
 if(r){const b=await r.blob(),m=/bytes=(\d+)-(\d*)/.exec(rg||'');if(!m)return new Response(b,{headers:{'Content-Type':b.type,'Accept-Ranges':'bytes'}});const a=+m[1],z=m[2]?Math.min(+m[2],b.size-1):b.size-1;return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':b.type||'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(z-a+1),'Content-Range':'bytes '+a+'-'+z+'/'+b.size}});}
 if(!rg||rg==='bytes=0-'&&k.endsWith('.mp3')){const n=await fetch(k);if(n.status===200)c.put(k,n.clone()).catch(()=>{});return n;}
 return fetch(req);}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.includes('/music/'))e.respondWith(music(e.request,u).catch(()=>fetch(e.request)));
 else if(u.pathname.includes('/cine/'))return;
 else e.respondWith(fetch(e.request).then(n=>{if(n.status===200){const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{});}return n;}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));});
