// Increment BUILD with each release. Account data and API calls never enter this cache.
const BUILD="12.1-syllabus-import-class-filter2";
const prefix="TeachPlan-shell-"+self.registration.scope+"-";
const current=prefix+BUILD;
const base=self.registration.scope;
const paths=["./","index.html","config.js","assets/react.js","assets/app-v1112.css","assets/ui-v113.css","assets/ui-v114.css","assets/ui-v115.css","assets/ui-v12.css","doubts12.js","live12.js","icons-v113.js","assets/momentum.jpg",
  "assets/icon-192.png","assets/icon-512.png","manifest.webmanifest","core.js","workspace-v1112.js","ux-v1111.js","session-v1112.js","classes-v1112.js",
  "reports-v119.js","insights.js","app-v1112.js","dashboard-v1111.js","dashboard-widgets-v1111.js","export-worker.js"].map(s=>new URL(s,base).href);
const optional=new Set(["assets/excel.js","tools.js","hi.js"].map(s=>new URL(s,base).href));
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const cache=await caches.open(current);
  await cache.addAll(paths.map(url=>new Request(url,{cache:"reload"})));
  // A new release waits until all tabs using the old worker have closed.
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==current).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(!url.href.startsWith(base))return;
  url.search="";
  if(!paths.includes(url.href)&&!optional.has(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(current);
    const hit=await cache.match(url.href);
    if(hit)return hit;
    const response=await fetch(request);
    if(response.ok && optional.has(url.href))await cache.put(url.href,response.clone());
    return response;
  })());
});
