/* 러닝·인스타함 — 공개 PWA Service Worker (하위 경로 /insta/ · 오프라인 캐시 · v4) */
const CACHE = "anpro-insta-v4";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];
const INDEX_URL = new URL("./index.html", self.registration.scope).href;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      // cache: "reload" — GitHub Pages HTTP 캐시(max-age=600)를 건너뛰고 항상 새 파일을 받는다
      .then((cache) => cache.addAll(ASSETS.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => {
        // 같은 출처의 다른 PWA(/anpro-gohaja/) 캐시는 건드리지 않는다
        const old = keys.filter((k) => k.indexOf("anpro-insta-") === 0 && k !== CACHE);
        return Promise.all(old.map((k) => caches.delete(k))).then(() => old.length > 0);
      })
      .then((upgraded) =>
        self.clients.claim().then(() =>
          upgraded
            ? self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
                list.forEach((c) => { if (c.navigate) c.navigate(c.url).catch(() => null); });
                return null;
              })
            : null
        )
      )
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf(new URL("./", self.registration.scope).pathname) !== 0) return;

  // 페이지 열기(navigation)는 네트워크 우선 — 새 HTML을 바로 받고, 오프라인이면 캐시로 연다
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(INDEX_URL, copy));
          }
          return res;
        })
        .catch(() => caches.match(INDEX_URL, { ignoreSearch: true })
          .then((hit) => hit || caches.match("./", { ignoreSearch: true }))
          .then((hit) => hit || Response.error()))
    );
    return;
  }

  // 그 밖의 같은 스코프 자산: 캐시 먼저, 뒤에서 조용히 새로 고침
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      const update = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => hit || Response.error());
      return hit || update;
    })
  );
});
