// Minimal service worker for PWA installability.
// Intentionally does NO caching — every request hits the network.
// Exists only so Chromium-based browsers offer an "Install app" button.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Passthrough: don't call event.respondWith() — the browser handles the
  // request normally, no cache, no interception.
});
