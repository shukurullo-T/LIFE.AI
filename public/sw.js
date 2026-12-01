const CACHE = "life-ai-shell-v14";
const assets = [
  "/",
  "/styles.css",
  "/modules/features/auth.css",
  "/app.js",
  "/modules/services/api.js",
  "/modules/shared/dates.js",
  "/modules/shared/navigation.js",
  "/modules/components/ui.js",
  "/modules/features/auth.js",
  "/modules/features/views.js",
  "/icon.svg",
  "/vendor/react-bundle.js",
  "/manifest.webmanifest",
];
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(assets))),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener("fetch", (event) => {
  const u = new URL(event.request.url);
  if (
    event.request.method !== "GET" ||
    u.origin !== location.origin ||
    u.pathname.startsWith("/api/")
  )
    return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request)),
  );
});
