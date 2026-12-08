const CACHE='alan-v18';
const SHELL=['./','index.html','styles.css','core.js','data.js','screens-a.js','screens-b.js','adaptive.js','v3.js','v4.js','v5.js','v6.js','ctl.js','ob.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','img/tshirt.webp','img/hoodie.webp','img/jeans.webp','img/sneakers.webp','img/bag.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
/* Pages, scripts and styles: network first, so a new deploy shows on the next load; the cache is only the offline fallback.
   Images and fonts: cache first. */
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);const same=u.origin===location.origin;
  const fresh=r.mode==='navigate'||(same&&/\.(html|js|css|webmanifest)$/.test(u.pathname))||(same&&u.pathname.endsWith('/'));
  const save=res=>{if(res&&res.ok&&(same||r.url.includes('fonts.g'))){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));}return res;};
  if(fresh){e.respondWith(fetch(r,{cache:'no-cache'}).then(save).catch(()=>caches.match(r).then(hit=>hit||(r.mode==='navigate'?caches.match('index.html'):undefined))));return;}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(save)));
});
