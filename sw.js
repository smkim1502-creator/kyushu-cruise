/* 앱 파일을 휴대폰에 저장해 두고 인터넷 없이도 연다. 새 내용은 열 때 받아 두고 다음에 열 때 보여 준다 */
const V='cbb2bbf6c3', CORE='kc-'+V, FONT='kc-font';
const FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-mask.png','icon-180.png'];
addEventListener('install',e=>e.waitUntil((async()=>{
  const box=await caches.open(CORE);
  await Promise.all(FILES.map(async f=>{const r=await fetch(f+'?v='+V,{cache:'reload'}); if(!r.ok)throw Error(f+' '+r.status); await box.put(f,r);}));
  await skipWaiting();
})()));
addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('kc-')&&k!==CORE&&k!==FONT)await caches.delete(k);
  await clients.claim();
})()));
addEventListener('fetch',e=>{
  const q=e.request, u=new URL(q.url); if(q.method!=='GET')return;
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith((async()=>{
    const box=await caches.open(FONT), old=await box.match(q.url,{ignoreVary:true}); if(old)return old;
    const r=await fetch(q); if(r.ok)e.waitUntil(box.put(q.url,r.clone())); return r;
  })());
  if(u.origin!==location.origin||!u.href.startsWith(registration.scope))return;
  e.respondWith((async()=>{const box=await caches.open(CORE); return await box.match(q.mode==='navigate'?'./':q,{ignoreSearch:true,ignoreVary:true})||fetch(q);})());
});
