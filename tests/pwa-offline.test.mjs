import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { MANIFEST, OFFLINE_HTML, SW, pwaRoute } from "../pwa.js";

test("PWA manifest and offline fallback routes are served safely", async () => {
  const manifest = pwaRoute("/manifest.webmanifest");
  assert.equal(manifest.headers.get("content-type"), "application/manifest+json");
  const data = await manifest.json();
  assert.equal(data.display, "standalone");
  assert.equal(data.scope, "/");
  assert.equal(data.theme_color, "#171043");
  assert.equal(data.background_color, "#171043");
  assert.equal(data.icons.length, 4);

  const worker = pwaRoute("/sw.js");
  assert.match(worker.headers.get("content-type") || "", /javascript/);
  assert.match(await worker.text(), /zmili-shell-v3/);

  const offline = pwaRoute("/offline.html");
  assert.equal(offline.headers.get("cache-control"), "no-store");
  assert.equal(offline.headers.get("x-frame-options"), "DENY");
  assert.match(await offline.text(), /مش محفوظة على صفحة عدم الاتصال/);
  assert.equal(pwaRoute("/not-a-pwa-route"), null);
  assert.equal(MANIFEST.name, "زميلي");
  assert.match(OFFLINE_HTML, /إعادة المحاولة/);
  assert.match(OFFLINE_HTML, /color-scheme:dark/);
  assert.match(OFFLINE_HTML, /font-family:"Alexandria"/);
  assert.match(OFFLINE_HTML, /background:#ff7a8a;color:#171043/);
});

test("service worker caches only the offline shell and public static assets", async () => {
  const listeners = {};
  const stored = new Map();
  const deleted = [];
  let skipWaiting = false;
  let claimed = false;
  let puts = 0;
  const cache = {
    async add(url) { stored.set(url, new Response("offline shell")); },
    async match(request) {
      const key = typeof request === "string" ? request : new URL(request.url).pathname;
      const response = stored.get(key);
      return response ? response.clone() : undefined;
    },
    async put(request, response) {
      puts += 1;
      const key = typeof request === "string" ? request : new URL(request.url).pathname;
      stored.set(key, response);
    },
  };
  const caches = {
    async open() { return cache; },
    async match(request) { return cache.match(request); },
    async keys() { return ["zmili-shell-v1", "unrelated-cache"]; },
    async delete(key) { deleted.push(key); return true; },
  };
  let networkFetch = async () => new Response("online");
  const self = {
    location: { origin: "https://zmili.test" },
    addEventListener(name, callback) { listeners[name] = callback; },
    async skipWaiting() { skipWaiting = true; },
    clients: { async claim() { claimed = true; } },
  };
  vm.runInNewContext(SW, {
    self, caches, URL, Response, Promise, Set,
    fetch: (...args) => networkFetch(...args),
  });

  let installPromise;
  listeners.install({ waitUntil(promise) { installPromise = promise; } });
  await installPromise;
  assert.equal(skipWaiting, true);
  assert.ok(stored.has("/offline.html"));
  assert.ok(stored.has("/design-system.css"));
  assert.ok(stored.has("/design-system-client.js"));
  assert.equal(stored.has("/"), false, "install must not cache the root page because it may contain authenticated workspace data");

  let activatePromise;
  listeners.activate({ waitUntil(promise) { activatePromise = promise; } });
  await activatePromise;
  assert.equal(claimed, true);
  assert.deepEqual(deleted, ["zmili-shell-v1"]);

  networkFetch = async () => { throw new Error("offline"); };
  let navigationResponse;
  listeners.fetch({
    request: { method: "GET", mode: "navigate", url: "https://zmili.test/" },
    respondWith(promise) { navigationResponse = promise; },
  });
  const fallback = await navigationResponse;
  assert.equal(await fallback.text(), "offline shell", "offline root navigation should use the dedicated offline page, never a cached authenticated shell");

  let privateApiIntercepted = false;
  listeners.fetch({
    request: { method: "GET", mode: "cors", url: "https://zmili.test/memory/api" },
    respondWith() { privateApiIntercepted = true; },
  });
  assert.equal(privateApiIntercepted, false);
  assert.equal(puts, 0, "navigation responses must never be cached, including authenticated or personalized root HTML");

  networkFetch = async () => new Response("manifest", { status: 200 });
  let staticResponse;
  listeners.fetch({
    request: { method: "GET", mode: "cors", url: "https://zmili.test/manifest.webmanifest" },
    respondWith(promise) { staticResponse = promise; },
  });
  assert.equal(await (await staticResponse).text(), "manifest");
  assert.equal(puts, 1, "the public manifest should also be cached");
});
