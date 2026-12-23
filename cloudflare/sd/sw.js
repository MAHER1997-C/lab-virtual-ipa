self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('lab-virtual-ipas-sd-')).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
