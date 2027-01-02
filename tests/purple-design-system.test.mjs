import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const landing = readFileSync(new URL("../landing-page.js", import.meta.url), "utf8");
const design = readFileSync(new URL("../design-system.js", import.meta.url), "utf8");

test("approved purple landing page opts out of workspace chrome", () => {
  assert.match(landing, /<body class="cosmic-landing">/);
  assert.match(landing, /--bg:#171043/);
  assert.match(landing, /--hot:#ff7a8a/);
  assert.match(landing, /THREE|three\.js/i);
  assert.match(landing, /href="\/app"/);
});

test("shared pages inherit the same purple palette in light and dark themes", () => {
  assert.match(design, /:root\[data-theme="light"\][\s\S]*?--zm-bg:#f3efff/);
  assert.match(design, /:root\[data-theme="dark"\][\s\S]*?--zm-bg:#171043/);
  assert.match(design, /body:not\(\.cosmic-landing\)[\s\S]*?--bg:var\(--zm-bg\)/);
  assert.match(design, /linear-gradient\(125deg,var\(--zm-accent\),var\(--zm-accent-hover\)\)/);
});

test("landing page does not receive the workspace theme toggle", () => {
  assert.match(design, /body\.cosmic-landing #zmili-global-theme-toggle\{display:none!important\}/);
  assert.match(design, /document\.body\.classList\.contains\("cosmic-landing"\)/);
});
