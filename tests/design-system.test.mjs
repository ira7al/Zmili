import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { applyDesignSystem, designSystemRoute, DESIGN_SYSTEM_CSS, DESIGN_SYSTEM_CLIENT } from "../design-system.js";

test("shared design system serves reusable CSS and theme runtime", async () => {
  const css = designSystemRoute("/design-system.css");
  const js = designSystemRoute("/design-system-client.js");
  assert.match(css.headers.get("content-type") || "", /text\/css/);
  assert.match(js.headers.get("content-type") || "", /javascript/);
  const cssText = await css.text();
  assert.match(cssText, /--zm-accent/);
  assert.match(await js.text(), /zmili-theme/);
  assert.match(DESIGN_SYSTEM_CSS, /prefers-reduced-motion/);
  assert.match(DESIGN_SYSTEM_CSS, /body:not\(\.cosmic-landing\) \.btn\.primary/);
  assert.match(DESIGN_SYSTEM_CSS, /body:not\(\.cosmic-landing\) \.notice/);
  assert.match(DESIGN_SYSTEM_CSS, /font-family:var\(--zm-font\)/);
  assert.match(cssText, /perspective\(1100px\)/, "authenticated cards should receive cinematic depth");
  assert.match(cssText, /\.composer:focus-within/, "the workspace composer should use the shared glowing focus state");
  assert.ok(cssText.includes(".grid>article"), "connector catalogue cards should use the same cosmic tool styling");
  assert.match(cssText, /zmili-core-float/, "workspace welcome art should use the animated cosmic core");
  assert.match(cssText, /welcome \.book-art::before/, "workspace art should include a 3D orbital ring");
  assert.match(DESIGN_SYSTEM_CSS, /\[dir="ltr"\]/);
  assert.match(DESIGN_SYSTEM_CLIENT, /aria-label/);
  assert.equal(designSystemRoute("/unknown"), null);
});

test("design system decorates HTML responses while preserving status and headers", async () => {
  const source = new Response("<!doctype html><html><head></head><body><main>Zmili</main></body></html>", {
    status: 202, headers: { "content-type": "text/html;charset=utf-8", "x-test": "preserved" }
  });
  const result = await applyDesignSystem(source);
  const html = await result.text();
  assert.equal(result.status, 202);
  assert.equal(result.headers.get("x-test"), "preserved");
  assert.match(html, /id="zmili-design-system"/);
  assert.match(html, /design-system-client\.js/);
  assert.equal((html.match(/zmili-design-system/g) || []).length, 1);
});

test("design system leaves non-HTML and already decorated HTML untouched", async () => {
  const json = new Response("{\"ok\":true}", { headers: { "content-type": "application/json" } });
  assert.equal(await (await applyDesignSystem(json)).text(), "{\"ok\":true}");
  const html = '<html><head><link id="zmili-design-system"></head><body></body></html>';
  assert.equal(await (await applyDesignSystem(new Response(html,{headers:{"content-type":"text/html"}}))).text(), html);
});

test("mobile workspace CSS preserves scrollable viewport and navigation", () => {
  assert.ok(DESIGN_SYSTEM_CSS.includes("@media(max-width:760px)"));
  assert.ok(DESIGN_SYSTEM_CSS.includes("html,body{min-height:100%;height:auto;overflow-x:hidden}"));
  assert.ok(DESIGN_SYSTEM_CSS.includes(".sidebar{position:fixed;inset-block:0"));
  assert.ok(DESIGN_SYSTEM_CSS.includes("overscroll-behavior:contain"));
  assert.ok(DESIGN_SYSTEM_CSS.includes(".content{min-height:calc(100dvh - 62px)"));
  assert.ok(DESIGN_SYSTEM_CSS.includes(".composer-wrap{position:sticky;bottom:0;z-index:40}"));
});

test("approved landing page and workspace share the same purple identity", async () => {
  const landing = readFileSync(new URL("../landing-page.js", import.meta.url), "utf8");
  const servedCss = await designSystemRoute("/design-system.css").text();
  assert.ok(landing.includes('<body class="cosmic-landing">'));
  assert.ok(landing.includes("--bg:#171043"));
  assert.ok(landing.includes("--hot:#ff7a8a"));
  assert.ok(landing.includes('href="/app"'));
  assert.ok(servedCss.includes(':root[data-theme="light"]'));
  assert.ok(servedCss.includes("--zm-bg:#f3efff"));
  assert.ok(servedCss.includes(':root[data-theme="dark"]'));
  assert.ok(servedCss.includes("--zm-bg:#171043"));
  assert.ok(servedCss.includes("linear-gradient(125deg,var(--zm-accent),var(--zm-accent-hover))"));
  assert.ok(servedCss.includes("body.cosmic-landing #zmili-global-theme-toggle{display:none!important}"));
  assert.ok(servedCss.includes("rgba(255,122,138"), "workspace particle accents should use coral");
  assert.ok(servedCss.includes("rgba(169,155,255"), "workspace particle accents should use lavender");
  assert.ok(servedCss.includes("rgba(111,242,200"), "workspace particle accents should use mint");
  assert.ok(DESIGN_SYSTEM_CLIENT.includes('document.body.classList.contains("cosmic-landing")'));
});

test("shared design system injects Alexandria and the official Zmili palette into every HTML surface", async () => {
  const response = new Response("<!doctype html><html><head></head><body></body></html>", {
    headers: { "content-type": "text/html;charset=utf-8" }
  });
  const html = await (await applyDesignSystem(response)).text();
  assert.ok(html.includes("family=Alexandria"));
  assert.ok(html.includes('id="zmili-font-alexandria"'));
  assert.ok(html.includes('id="zmili-design-system"'));
  assert.ok(DESIGN_SYSTEM_CSS.includes('Alexandria'));
  const css = await (await designSystemRoute("/design-system.css")).text();
  assert.ok(css.includes("--zm-bg:#171043"));
  assert.ok(css.includes("#ff7a8a"));
  assert.ok(css.includes("#6ff2c8"));
  assert.ok(css.includes("#a99bff"));
});

test("Zi Music Studio uses the official Zmili brand palette and Arabic font", () => {
  const studio = readFileSync(new URL("../studio-hub.js", import.meta.url), "utf8");
  assert.ok(studio.includes('content="#171043"'));
  assert.ok(studio.includes('--bg:#171043'));
  assert.ok(studio.includes('--violet:#a99bff'));
  assert.ok(studio.includes('--cyan:#6ff2c8'));
  assert.ok(studio.includes('--amber:#ff7a8a'));
  assert.ok(studio.includes('font-family:"Alexandria"'));
  assert.ok(studio.includes("linear-gradient(110deg,#ff7a8a,#a99bff)"));
});

test("all application pages use the official browser theme color", () => {
  for (const file of ["worker.js", "connectors.js", "mission-control.js", "command-center.js", "permissions.js", "upgrade.js"]) {
    const source = readFileSync(new URL("../" + file, import.meta.url), "utf8");
    assert.match(source, /<meta name=\\?"theme-color\\?" content=\\?"#171043\\?">/, file + " should use the official Zmili browser theme color");
  }
});

test("shared design system does not duplicate the Alexandria font when a page already loads it", async () => {
  const response = new Response('<html><head><link href="https://fonts.googleapis.com/css2?family=Alexandria" rel="stylesheet"></head><body></body></html>', {
    headers: { "content-type": "text/html" }
  });
  const html = await (await applyDesignSystem(response)).text();
  assert.equal((html.match(/family=Alexandria/g) || []).length, 1);
});
