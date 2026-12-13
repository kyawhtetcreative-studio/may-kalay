const CACHE='may-kalay-v56';
const CORE=['./','./index.html','./analytics-config.js','./analytics.js','./styles.css','./app.js','./chapters.js','./life-course.js','./care-guides.js','./health-record.html','./health-record.js','./health-library.html','./health-library.js','./faq.html','./life-course-health.js','./disease-prevention.html','./disease-prevention.js','./lifestyle-guide.html','./lifestyle-guide.js','./health-clinical-notes.js','./hospital-directory.html','./hospital-directory.js','./privacy-policy.html','./emergency-warning.html','./baby-play-guide.html','./maternal-wellbeing.html','./medicine-guide.html','./doctor-consultation.html','./everyday-clinic-english.html','./speech-bridge.bundle.js','./health-tools.html','./health-tools.js','./chapter-details.js','./manifest.webmanifest','./assets/icon.svg','./assets/mother-baby.svg','./assets/pregnancy.svg','./assets/breastfeeding.svg','./assets/newborn.svg','./assets/food.svg','./assets/sleep.svg','./assets/kyaw-htet-author.webp'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  const isDocument=event.request.mode==='navigate'||url.pathname.endsWith('.js')||url.pathname.endsWith('.css')||url.pathname.endsWith('.html');
  if(isDocument){
    event.respondWith(fetch(event.request).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
      return response;
    }).catch(()=>caches.match(event.request).then(cached=>cached||caches.match('./index.html'))));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{
    if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
    return response;
  })));
});
