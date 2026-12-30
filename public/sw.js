const CACHE='parlons-64df981b51366d';
const files = [
  "./",
  "./index.html",
  "./style.css",
  "./icons.js",
  "./app.js",
  "./daily.js",
  "./lexique.js",
  "./context.js",
  "./year.js",
  "./workshop.js",
  "./study.js",
  "./sync.js",
  "./course.js",
  "./texts.js",
  "./engine.js",
  "./voices.js",
  "./path.js",
  "./plan.js",
  "./app.webmanifest",
  ...[
    "mark.svg",
    "180.png",
    "192.png",
    "512.png",
    "paris.png",
    "cyrillic.woff2",
    "latin.woff2",
    "latin-ext.woff2",
  ].map((n) => "./assets/" + n),
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(files))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ids) =>
        Promise.all(
          ids
            .filter((k) => k.startsWith("parlons-") && k !== CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method !== "GET" || new URL(e.request.url).pathname.startsWith("/api/") ||
    new URL(e.request.url).origin !== location.origin
  )
    return;
  e.respondWith(
    (async () => {
      const response = await (
        await caches.open(CACHE)
      ).match(e.request, { ignoreSearch: true });
      if (!response) return fetch(e.request);
      const range = e.request.headers
        .get("range")
        ?.match(/^bytes=(\d+)-(\d*)$/);
      if (!range) return response;
      const bytes = await response.arrayBuffer(),
        a = Number(range[1]),
        b = Math.min(
          range[2] ? +range[2] : bytes.byteLength - 1,
          bytes.byteLength - 1,
        );
      if (a > b) return new Response(null, { status: 416 });
      return new Response(bytes.slice(a, b + 1), {
        status: 206,
        headers: {
          "Content-Range": "bytes " + a + "-" + b + "/" + bytes.byteLength,
          "Content-Length": String(b - a + 1),
          "Content-Type": response.headers.get("Content-Type"),
          "Accept-Ranges": "bytes",
        },
      });
    })(),
  );
});
