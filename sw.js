'use strict';
// Only same-origin, exact static release files. Never cache AniList API requests, authorization URLs, user data or images.
const PREFIX='nightfall-shell:'+self.registration.scope+':';
const CACHE=PREFIX+'16d59324adbf44b0';
const FILES=["index.html", "styles.css", "core.js", "web.js", "app.js", "logo.png", "favicon.ico", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable.png"];
const PATHS=new Set(FILES.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload',credentials:'omit'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin||req.headers.has('Authorization'))return;
 if(req.mode==='navigate'&&(u.pathname===new URL(self.registration.scope).pathname||u.pathname===new URL('index.html',self.registration.scope).pathname)){
  // Always serve the versioned shell, avoid recording queries/callback URLs in cache.
  event.respondWith(caches.open(CACHE).then(c=>c.match(new URL('index.html',self.registration.scope))).then(r=>r||fetch(new URL('index.html',self.registration.scope),{cache:'no-store',credentials:'omit'})));return;
 }
 if(!PATHS.has(u.href)||u.search||u.hash)return;
 event.respondWith(caches.open(CACHE).then(c=>c.match(req)).then(r=>r||fetch(req)));
});
