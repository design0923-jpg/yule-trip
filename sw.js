/* 宇樂飛行 sw.js v83：離線快取（網路優先，不卡舊版）＋推播顯示 */
const CACHE="yule-v83";
const HOSTS=["www.gstatic.com","cdnjs.cloudflare.com","cdn.jsdelivr.net","fonts.googleapis.com","fonts.gstatic.com"];
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>clients.claim())
));
/* 離線可用：永遠先連網路拿最新版，連不上才用上次存的畫面（不會卡在舊版） */
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(!(u.origin===location.origin||HOSTS.includes(u.hostname)))return;
  e.respondWith(
    fetch(r).then(res=>{
      if(res&&res.ok){const c=res.clone();caches.open(CACHE).then(ch=>ch.put(r,c)).catch(()=>{})}
      return res;
    }).catch(()=>
      caches.match(r).then(m=>m||(r.mode==="navigate"?caches.match("./index.html"):null)).then(m=>m||new Response("",{status:504}))
    )
  );
});
self.addEventListener("push",e=>{
  let d={};
  try{const j=e.data.json();d=j.data||j.notification||j||{}}catch(_){
    try{d={body:e.data.text()}}catch(__){}
  }
  e.waitUntil(self.registration.showNotification(d.title||"宇樂飛行哩程",{
    body:d.body||"哩程有更新",
    icon:"icon-192.png",
    badge:"icon-192.png",
    tag:"yule-push",
    renotify:true
  }));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>l[0]?l[0].focus():clients.openWindow("./")));
});
