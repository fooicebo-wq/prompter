// 離線可用：先給快取，同時在背景抓新版，下次打開就是新的
const 快取名 = "prompter-v1";
const 檔案 = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(快取名).then(c => c.addAll(檔案))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== 快取名).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.open(快取名).then(async c => {
    const 舊 = await c.match(e.request, { ignoreSearch: true });
    const 新 = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => 舊);
    return 舊 || 新;
  }));
});
