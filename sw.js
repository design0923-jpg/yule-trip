self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("push",e=>{
  let d={};try{d=e.data.json().data||{}}catch(_){}
  e.waitUntil(self.registration.showNotification(d.title||"宇樂飛行哩程",{body:d.body||"哩程有更新",icon:"icon-192.png"}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window"}).then(l=>l[0]?l[0].focus():clients.openWindow("./")));
});
