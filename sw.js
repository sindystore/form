'use strict';

const CACHE='snisindy-form-v2';

const FILES=[
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install',e=>{

  e.waitUntil(

    caches.open(CACHE)

      .then(c=>c.addAll(FILES))

      .then(()=>self.skipWaiting())

  );

});

self.addEventListener('activate',e=>{

  e.waitUntil(

    caches.keys()

      .then(keys=>Promise.all(

        keys

          .filter(k=>
            k.startsWith('snisindy-form-')&&
            k!==CACHE
          )

          .map(k=>caches.delete(k))

      ))

      .then(()=>self.clients.claim())

  );

});

self.addEventListener('fetch',e=>{

  const r=e.request;

  const u=new URL(r.url);

  if(
    r.method!=='GET'||
    u.origin!==self.location.origin||
    !u.href.startsWith(self.registration.scope)
  ){
    return;
  }

  if(r.mode==='navigate'){

    e.respondWith(

      fetch(r)

        .then(async res=>{

          if(res.ok&&!u.search){

            const c=await caches.open(CACHE);

            await c.put(

              new URL(
                './index.html',
                self.registration.scope
              ).href,

              res.clone()

            );
          }

          return res;
        })

        .catch(()=>caches.match(

          new URL(
            './index.html',
            self.registration.scope
          ).href

        ))

    );

    return;
  }

  if(
    FILES.some(f=>

      new URL(
        f,
        self.registration.scope
      ).href===u.href

    )
  ){

    e.respondWith(

      caches.match(r)

        .then(x=>x||fetch(r))

    );
  }

});
