import test from "node:test";
import assert from "node:assert/strict";
import { studioHubPage } from "../studio-hub.js";
import worker from "../worker.js";

test("Zi Music Studio hub renders a responsive Arabic launchpad with verified project links", async () => {
  const response = studioHubPage();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /text\/html/);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  const html = await response.text();
  for (const value of [
    '<html lang="ar" dir="rtl">',
    "Zi Music Studio",
    "آخر إصدار موثق v2.1.3",
    "colab.research.google.com/github/ira7al/zi",
    "t.me/rahal_music_bot",
    "github.com/ira7al/zi/releases/tag/v2.1.3",
    "rel=\"noopener noreferrer\"",
    "prefers-reduced-motion",
    "@media(max-width:760px)",
  ]) assert.ok(html.includes(value), value);
  assert.ok(!html.includes("drive.google.com/drive/folders/"), "do not expose a personal Drive folder on the hub");
});

test("Zi Music Studio hub is protected by the existing GitHub session route", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/studio"), {}, {});
  assert.equal(response.status, 302);
  assert.match(response.headers.get("location") || "", /\/login\/github/);
});
