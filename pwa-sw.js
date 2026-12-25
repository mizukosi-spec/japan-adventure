/* Japanese archipelago adventure: only the PWA launch shell. The verified
   game cache and all existing localStorage/IndexedDB records are untouched. */
const CACHE='japan-adventure-pwa-shell-v1';
const urls=['./','./index.html','./install.html','./manifest.webmanifest','./pwa-icon-192.png','./pwa-icon-512.png'].map(path=>new URL(path,self.registration.scope).href);
const allowed=new Set(urls);
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  // Limit interception to this app's explicit shell files; no game bundles,
  // sync traffic, external resources or other learning apps.
  url.search='';url.hash='';
  if(!allowed.has(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const response=await fetch(request,{cache:'no-cache'});
      if(response.ok){try{await cache.put(url.href,response.clone());}catch(e){}return response;}
      if(response.status!==503&&response.status!==502&&response.status!==504)return response;
    }catch(e){}
    return (await cache.match(url.href))||new Response('通信環境を確認し、もう一度開いてください。',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
  })());
});
