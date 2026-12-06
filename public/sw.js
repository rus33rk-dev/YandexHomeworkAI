const CACHE_NAME = "yhai-pwa-v18-geometry-fix";
const APP_SHELL = [
  "/",
  "/index.html",
  "/styles.css?v=geometry273",
  "/app.js?v=math271",
  "/token-profile.js?v=cost1",
  "/study.css?v=1",
  "/study.js?v=1",
  "/ai-chat.css?v=1",
  "/ai-chat.js?v=math271",
  "/study-export.js?v=1",
  "/vendor/pptxgen.bundle.js",
  "/math-core.js?v=271",
  "/math-config.js?v=271",
  "/math-visual.js?v=271",
  "/math-visual.css?v=273",
  "/vendor/mathjax-tex-svg.js?v=271",
  "/manifest.webmanifest",
  "/icons/book-192.png",
  "/icons/book-512.png",
  "/icons/book-180.png",
  "/icons/book-32.png",
  "/icons/book-maskable-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith("yhai-") && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (/^\/(?:purchase(?:\/|\.|$)|cashera(?:\/|$))/i.test(url.pathname)) return;
  if (url.pathname.startsWith("/partner/") || url.pathname === "/admin.html" || url.pathname === "/admin" || url.pathname.startsWith("/admin/")) return;
  if (url.pathname.startsWith("/license/") || url.pathname.startsWith("/study/") ||
      ["/solve", "/chat", "/ai-chat", "/telegram/webhook", "/health", "/db-health"].includes(url.pathname)) return;

  // Legal pages are always loaded from the network and never cached as the app shell.
  if (["/offer.html", "/privacy.html", "/legal.css"].includes(url.pathname)) return;

  if (request.mode === "navigate" && ["/", "/index.html"].includes(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put("/", copy));
          }
          return response;
        })
        .catch(async () => (await caches.match("/")) || caches.match("/index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
