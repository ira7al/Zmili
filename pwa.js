export const MANIFEST = {
  id: "/",
  name: "زميلي",
  short_name: "زميلي",
  description: "واحد معاك في الشغل، يفهم المهم عندك",
  lang: "ar",
  dir: "rtl",
  start_url: "/",
  scope: "/",
  display: "standalone",
  background_color: "#fbf5ec",
  theme_color: "#fbf5ec",
  icons: [192, 512].flatMap((size) => ["any", "maskable"].map((purpose) => ({
    src: "/icon-" + size + ".png",
    sizes: size + "x" + size,
    type: "image/png",
    purpose,
  }))),
};

export const OFFLINE_HTML = `<!doctype html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#fbf5ec"><title>زميلي — دون اتصال</title>
<style>
:root{color-scheme:light;font-family:"IBM Plex Sans Arabic",system-ui,sans-serif;background:#fbf5ec;color:#35271f}
body{min-height:100vh;margin:0;display:grid;place-items:center;padding:24px;box-sizing:border-box}
main{max-width:440px;background:#fffaf3;border:1px solid #eedbc7;border-radius:22px;padding:28px;text-align:center;box-shadow:0 14px 36px #71401b12}
h1{margin-top:0}p{line-height:1.8;color:#806d60}a{display:inline-block;margin-top:12px;padding:10px 18px;border-radius:12px;background:#b84f30;color:white;text-decoration:none}
</style></head><body><main><h1>زميلي</h1><p>أنت غير متصل بالإنترنت حاليًا. بياناتك ومحادثاتك الخاصة مش محفوظة على صفحة عدم الاتصال.</p><p>اتصل بالإنترنت وحاول تاني علشان تفتح مساحة العمل.</p><a href="/">إعادة المحاولة</a></main></body></html>`;

export const SW = String.raw`
const CACHE = "zmili-shell-v2";
const OFFLINE_URL = "/offline.html";
const STATIC_URLS = new Set(["/manifest.webmanifest", "/icon-192.png", "/icon-512.png", "/design-system.css", "/design-system-client.js"]);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then(async (cache) => {
        await cache.add(OFFLINE_URL);
        await cache.add("/design-system.css");
        await cache.add("/design-system-client.js");
        // The root document is a public app shell; user data remains in authenticated APIs.
        try {
          const response = await fetch("/");
          if (response.ok) await cache.put("/", response.clone());
        } catch (_) {
          // Offline fallback remains installable even when the app shell cannot be fetched.
        }
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith("zmili-shell-") && key !== CACHE)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache authenticated pages, API responses, or user data.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(async (response) => {
        // Cache only the generic root app shell, never authenticated sub-pages or API data.
        if (response.ok && url.pathname === "/") {
          const cache = await caches.open(CACHE);
          await cache.put("/", response.clone());
        }
        return response;
      }).catch(async () =>
        (url.pathname === "/" && await caches.match("/")) ||
        (await caches.match(OFFLINE_URL)) ||
        new Response("غير متصل بالإنترنت", {
          status: 503,
          headers: { "content-type": "text/plain;charset=utf-8" }
        })
      )
    );
    return;
  }

  if (STATIC_URLS.has(url.pathname)) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      })
    );
  }
});
`;

export function pwaRoute(path, icons = {}) {
  if (path === "/manifest.webmanifest") {
    return new Response(JSON.stringify(MANIFEST), {
      headers: { "content-type": "application/manifest+json", "cache-control": "no-cache" },
    });
  }
  if (path === "/sw.js") {
    return new Response(SW, {
      headers: { "content-type": "text/javascript;charset=utf-8", "cache-control": "no-cache" },
    });
  }
  if (path === "/offline.html") {
    return new Response(OFFLINE_HTML, {
      headers: { "content-type": "text/html;charset=utf-8", "cache-control": "no-store", "x-frame-options": "DENY" },
    });
  }
  if (Object.hasOwn(icons, path)) {
    return new Response(Uint8Array.from(atob(icons[path]), (c) => c.charCodeAt(0)), {
      headers: { "content-type": "image/png", "cache-control": "public, max-age=86400" },
    });
  }
  return null;
}
