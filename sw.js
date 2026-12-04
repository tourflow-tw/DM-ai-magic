const CACHE_NAME = 'dm-ai-magic-pages-v1.04';
const ROOT = new URL('/DM-ai-magic/', self.location.origin);
const APP_FILES = [
  './', './index.html', './app.js', './style.css', './mobile.css',
  './manifest.webmanifest', './assets/demo-thailand-web.jpg',
  './assets/icon-192.png', './assets/icon-512.png'
].map(p => new URL(p, ROOT).href);
self.addEventListener('install', event => {
  event.waitUntil((async()=>{const cache=await caches.open(CACHE_NAME);await cache.addAll(APP_FILES);await self.skipWaiting()})());
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('dm-ai-magic-pages-')&&key!==CACHE_NAME)await caches.delete(key);await self.clients.claim()})());
});
self.addEventListener('fetch', event => {
  const request=event.request, u=new URL(request.url);
  if(request.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
  if(request.mode!=='navigate'&&!APP_FILES.includes(u.href)&&u.pathname!==new URL('manifest.webmanifest',ROOT).pathname)return;
  event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME);try{const response=await fetch(request,u.pathname===new URL('manifest.webmanifest',ROOT).pathname?{cache:'no-store'}:undefined);if(response.ok)await cache.put(request.mode==='navigate'?new URL('index.html',ROOT).href:request,response.clone());return response}catch{return await cache.match(request)||(request.mode==='navigate'?await cache.match(new URL('index.html',ROOT).href):null)||Response.error()}})());
});
