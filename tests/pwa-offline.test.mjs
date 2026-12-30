import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { MANIFEST, OFFLINE_HTML, SW, pwaRoute } from "../pwa.js";

test("PWA manifest and offline fallback routes are served safely", async () => {
  const manifest = pwaRoute("/manifest.webmanifest");
  assert.equal(manifest.headers.get("content-type"), "application/manifest+json");
  const data = await manifest.json();
  assert.equal(data.display, "standalone");
  assert.equal(data.scope, "/");
  assert.equal(data.icons.length, 4);

  const worker = pwaRoute("/sw.js");
  assert.match(worker.headers.get("content-type") || "", /javascript/);
  assert.match(await worker.text(), /zmili-shell-v2/);

  const offline = pwaRoute("/offline.html");
  assert.equal(offline.headers.get("cache-control"), "no-store");
  assert.equal(offline.headers.get("x-frame-options"), "DENY");
  assert.match(await offline.text(), /مش محفوظة على صفحة عدم الاتصال/);
  assert.equal(pwaRoute("/not-a-pwa-route"), null);
  assert.equal(MANIFEST.name, "زميلي");
  assert.match(OFFLINE_HTML, /إعادة المحاولة/);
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
      stored.set(new URL(request.url).pathname, response);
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
  assert.equal(await fallback.text(), "offline shell");

  let privateApiIntercepted = false;
  listeners.fetch({
    request: { method: "GET", mode: "cors", url: "https://zmili.test/memory/api" },
    respondWith() { privateApiIntercepted = true; },
  });
  assert.equal(privateApiIntercepted, false);
  assert.equal(puts, 0);

  networkFetch = async () => new Response("manifest", { status: 200 });
  let staticResponse;
  listeners.fetch({
    request: { method: "GET", mode: "cors", url: "https://zmili.test/manifest.webmanifest" },
    respondWith(promise) { staticResponse = promise; },
  });
  assert.equal(await (await staticResponse).text(), "manifest");
  assert.equal(puts, 1);
});

test("PWA update notice asks before reloading an active session", () => {
  const workerSource = readFileSync(new URL("../worker.js", import.meta.url), "utf8");
  assert.match(workerSource, /navigator\.serviceWorker\.register\("\/sw\.js"\)\.then/);
  assert.match(workerSource, /addEventListener\("controllerchange"/);
  assert.match(workerSource, /Refresh after saving your work/);
  assert.match(workerSource, /حدّث الصفحة بعد ما تحفظ شغلك/);
  assert.match(workerSource, /updateButton\.addEventListener\("click",function\(\)\{location\.reload\(\)\}\)/);
});
