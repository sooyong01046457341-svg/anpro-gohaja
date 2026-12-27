/* 안프로 GO하자 — 공개 안전판 PWA Service Worker (초경량 오프라인 캐시 · v3) */
const CACHE = "anpro-gohaja-v3";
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
        const old = keys.filter((k) => k !== CACHE);
        return Promise.all(old.map((k) => caches.delete(k))).then(() => old.length > 0);
      })
      .then((upgraded) =>
        self.clients.claim().then(() =>
          // 옛 캐시(v2 이하)에서 새 캐시(v3)로 올라가는 순간, 이미 열려 있는 화면도 새 HTML로 한 번 다시 연다.
          // (client.navigate 완료를 waitUntil로 기다리면 활성화가 막혀 새 페이지 로드가 멈추므로 기다리지 않는다)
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

  // 그 밖의 같은 출처 자산: 캐시 먼저, 뒤에서 조용히 새로 고침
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
