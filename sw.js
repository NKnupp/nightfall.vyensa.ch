'use strict';
// Only same-origin, exact static release files. Never cache AniList API requests, authorization URLs, user data or images.
const PREFIX='nightfall-shell:'+self.registration.scope+':';
const CACHE=PREFIX+'0ce6a94357f0b8ba';
const FILES=["index.html", "styles.css?v=216cb387cb186066", "core.js?v=457f16f639423b84", "web.js?v=f491bda06ff53d84", "app.js?v=68b9ee81f6a6a68f", "logo.png", "favicon.ico", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable.png"];
const INTEGRITY={"index.html": "sha256-3NXv12aI5e0vn+uApY42lWsSK0+tcahsmEZz2wSrutc=", "styles.css?v=216cb387cb186066": "sha256-IWyzh8sYYGYwRS8LZ/LVtnXMtJQQGX1MmKCZFJljXJw=", "core.js?v=457f16f639423b84": "sha256-RX8W9jlCO4RFZPuVv7G5OkoypFY1liKFh8hx8yU7ZOE=", "web.js?v=f491bda06ff53d84": "sha256-9JG9oG/1PYSAJ5NtEbY8D3/BnqOZf/ghH/kLr2Kn4h0=", "app.js?v=68b9ee81f6a6a68f": "sha256-aLnugfampo8773UiVDtR+Gz1AD7upw3XHQfT6uHSJOM=", "logo.png": "sha256-tkIBXE6+8BT0wPAwD/rfdHqszqDxiCnNbCPg51iGKR0=", "favicon.ico": "sha256-KQIlp9eEGJSfA3C3EL7R/SXVNpE37faDEHxvYlgKSts=", "manifest.webmanifest": "sha256-6B1DwWs6f7m+1UGvFbj2QCFa3GBLSxUVwbZxV9Rip0A=", "icon-192.png": "sha256-+4lK1cMDDnWUqBX6yGBMGkhFK+K1Qmi2qsxYvlHcTcg=", "icon-512.png": "sha256-3hB6rrhgxMwO4sMJJpFo/Pz43pXLL8pGa75shHfJxD8=", "icon-maskable.png": "sha256-3hB6rrhgxMwO4sMJJpFo/Pz43pXLL8pGa75shHfJxD8="};
const PATHS=new Set(FILES.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload',credentials:'omit',integrity:INTEGRITY[p]})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin||req.headers.has('Authorization'))return;
 if(req.mode==='navigate'&&(u.pathname===new URL(self.registration.scope).pathname||u.pathname===new URL('index.html',self.registration.scope).pathname)){
  // Always serve the versioned shell, avoid recording queries/callback URLs in cache.
  event.respondWith(caches.open(CACHE).then(c=>c.match(new URL('index.html',self.registration.scope))).then(r=>r||fetch(new URL('index.html',self.registration.scope),{cache:'no-store',credentials:'omit'})));return;
 }
 if(!PATHS.has(u.href)||u.hash)return;
 event.respondWith(caches.open(CACHE).then(c=>c.match(req)).then(r=>r||fetch(req)));
});
