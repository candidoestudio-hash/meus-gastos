const V='mg-v4',ARQ=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// abre direto do cache (rápido, funciona sem internet) e atualiza em segundo plano;
// se o arquivo mudou, avisa a página, que recarrega sozinha se você ainda não mexeu em nada
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 const fonte=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(u.origin!==location.origin&&!fonte)return;
 e.respondWith(caches.open(V).then(async h=>{
  const m=await h.match(r,{ignoreSearch:true});
  const rede=fetch(r,{cache:'no-cache'}).then(async x=>{
   if(x&&(x.ok||x.type==='opaque')){
    if(m&&x.ok&&u.origin===location.origin){const a=await m.clone().text(),b=await x.clone().text();if(a!==b)self.clients.matchAll().then(l=>l.forEach(c=>c.postMessage('novo')))}
    h.put(r,x.clone())}
   return x}).catch(()=>null);
  if(m){e.waitUntil(rede);return m}
  return (await rede)||(await h.match('./index.html'))||Response.error()}))
});
