import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

test("public cinematic about page is indexable and describes the product surfaces", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/about"), {}, {});
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /text\/html/);
  const html = await response.text();
  for (const text of [
    '<html lang="ar" dir="rtl">',
    '<title>زميلي — زميلك اللي بيفهمك</title>',
    'name="description"',
    'rel="canonical" href="https://zmili.irahal.online/about"',
    'data-ar="زميلك اللي&lt;br&gt;بيفهمك"',
    'MEET YOUR',
    'AI Agents',
    'GitHub',
    'Cloudflare',
    'MEMORY THAT',
    'AUTONOMOUS',
    'LET\'S BUILD',
  ]) assert.ok(html.includes(text), text);
  assert.ok(!html.includes("noindex"));
});

test("sitemap lists the public about page while robots leaves it crawlable", async () => {
  const sitemap = await worker.fetch(new Request("https://zmili.irahal.online/sitemap.xml"), {}, {});
  assert.equal(sitemap.status, 200);
  assert.ok((await sitemap.text()).includes("https://zmili.irahal.online/about"));
  const robots = await worker.fetch(new Request("https://zmili.irahal.online/robots.txt"), {}, {});
  const robotsText = await robots.text();
  assert.ok(robotsText.includes("Sitemap: https://zmili.irahal.online/sitemap.xml"));
  assert.ok(!robotsText.includes("Disallow: /about"));
});

test("workspace splash keeps its native GitHub sign-in anchor and existing neural logo", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/app"), {}, {});
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<a id="splash" href="\/login\/github"[^>]*aria-label="ابدأ استخدام زميلي"[^>]*>/);
  assert.ok(html.includes("اضغط للبدء</small></a>"));
  assert.ok(html.includes('class="logo neural-logo" aria-hidden="true"'));
  assert.ok(html.includes('aria-label="شبكة خلايا عصبية متصلة"'));
  assert.ok(html.includes('if(d.name){me=d;historyKey=\"zh:\"+encodeURIComponent(d.uid);$(\"splash\").hidden=true;'));
  assert.ok(html.includes("await restoreConversation()"));
  assert.ok(html.includes("if(!Array.isArray(local))local=[]"));
  assert.ok(html.includes('#splash[hidden]{display:none!important}'));
});

test("public GitHub sign-in CTAs preserve native navigation to the existing OAuth route", async () => {
  const html = await (await worker.fetch(new Request("https://zmili.irahal.online/about"), {}, {})).text();
  const ctas = [...html.matchAll(/<a\b[^>]*href="\/login\/github"[^>]*>/g)];
  assert.equal(ctas.length, 3, "header, hero and final CTA must all point to the existing OAuth route");
  assert.ok(html.includes('href="/" data-ar="تواصل مع زميلي" data-en="Talk to Zmili"'));
  assert.ok(!html.includes("mailto:hello@zmili.irahal.online"), "do not expose an unverified contact address");
  assert.ok(ctas.every(([tag]) => !tag.includes("onclick=")));
});

test("cosmic landing page exposes the progressive 3D neural experience and preserves fallbacks", async () => {
  const html = await (await worker.fetch(new Request("https://zmili.irahal.online/about"), {}, {})).text();
  assert.ok(html.includes('id="cosmos"'), "2D particle fallback canvas must remain available");
  assert.ok(html.includes("three@0.180.0/build/three.module.js"), "Three.js must be pinned to a stable version");
  assert.ok(html.includes("new THREE.WebGLRenderer"), "landing page must create a WebGL renderer");
  assert.ok(html.includes("prefers-reduced-motion"), "motion preferences must be respected");
  assert.ok(html.includes("scrollY/Math.max"), "particle forms must react to scroll progress");
  assert.ok(html.includes("cosmic-landing"), "cosmic page must be isolated from workspace theme overrides");
  assert.ok(html.includes("Scroll morphs through the four supplied Zmili forms: chat, open book, linked rings, sphere."), "particles must morph through the supplied four forms");
  assert.ok(html.includes("0xff7a8a") && html.includes("0x6ff2c8") && html.includes("0xa99bff"), "particle palette must match the supplied coral, mint and lavender direction");
  assert.ok(html.includes("family=Alexandria"), "Arabic landing typography must use Alexandria");
  assert.ok(html.includes("--gold:#ff7a8a") && html.includes("--blue:#6ff2c8"), "about page UI must use the approved coral and mint accents");
  assert.ok(html.includes("Alexandria,ui-sans-serif"), "about page UI must use Alexandria as its primary font");
  assert.ok(html.includes("root.lang=\"ar\";root.dir=\"rtl\""), "Arabic RTL must be the default language and direction");
  assert.ok(html.includes("OUR SMART TEAM"), "the agent section must present the specialist team");
  assert.ok(html.includes("HELLO. LET'S BUILD"), "the closing section must use the cinematic contact direction");
  assert.ok(html.includes('href="#pricing" data-ar="تواصل" data-en="Contact"'), "the final navigation item should lead to the contact section");
  assert.equal(html.split('class="integration" href="/integrations"').length - 1, 6, "integration showcase entries should open the real connector controls");
  assert.ok(html.includes('data-ar="افهم"'), "execution stages must include Arabic copy");
  assert.ok(html.includes('data-ar="هندسة البرمجيات"'), "agent capabilities must include Arabic copy");
  assert.ok(html.includes('data-ar="تنسيق الوكلاء"'), "project status labels must include Arabic copy");
});

test("informational landing cards route to their real workspace actions and support keyboard activation", async () => {
  const html = await (await worker.fetch(new Request("https://zmili.irahal.online/about"), {}, {})).text();
  for (const selector of ['document.querySelectorAll(".card,.cap,.role,.guard,.flow-step,.project-panel")','platform:"/command-center"','integrations:"/integrations"','memory:"/memory"','operations:"/mission-control"','card.setAttribute("role","link")','card.addEventListener("keydown"']) assert.ok(html.includes(selector), selector);
  assert.ok(html.includes('location.assign(destination)'), "card activation must navigate to the mapped workspace action");
});

test("workspace design-system routes include the cosmic theme and optional WebGL backdrop", async () => {
  const css = await worker.fetch(new Request("https://zmili.irahal.online/design-system.css"), {}, {});
  assert.equal(css.status, 200);
  const cssText = await css.text();
  assert.ok(cssText.includes("--bg:var(--zm-bg)"));
  assert.ok(cssText.includes("body:not(.cosmic-landing)"));
  const script = await worker.fetch(new Request("https://zmili.irahal.online/design-system-client.js"), {}, {});
  assert.equal(script.status, 200);
  const scriptText = await script.text();
  assert.ok(scriptText.includes("three@0.180.0/build/three.module.js"));
  assert.ok(scriptText.includes("zmili-neural-webgl"));
  assert.ok(scriptText.includes("prefers-reduced-motion"));
  assert.ok(cssText.includes("--bg:#171043"), "public landing must keep the approved deep-purple cosmic palette");
  assert.ok(cssText.includes("#zmili-global-theme-toggle{display:none!important}"), "public landing must not show the workspace theme switcher");
  assert.ok(scriptText.includes("root.dataset.theme=\"dark\""), "public landing must force the cosmic dark theme");
});
