import test from "node:test";
import assert from "node:assert/strict";
import { CONNECTOR_CATALOG, getConnectorStatuses } from "../connectors.js";

test("catalog includes the requested service integrations", () => {
  const ids = CONNECTOR_CATALOG.map((item) => item.id);
  for (const id of ["cloudflare", "deep-research", "study", "coder", "app-developer", "web-developer", "notion", "gmail", "github", "gitlab", "namecheap", "firecrawl", "google-search-console-hypd", "google-search-console-windsor", "google-ads-meta-hypd", "crm-connector", "google-calendar", "website-generator", "video-generator"]) {
    assert.ok(ids.includes(id), "missing connector: " + id);
  }
});

test("connector status exposes configuration state without secret values", () => {
  const env = {
    TOKEN_KEY: "configured",
    CLOUDFLARE_API_TOKEN: "secret-value",
    CLOUDFLARE_ACCOUNT_ID: "account-id",
    GOOGLE_CLIENT_ID: "google-id",
    GOOGLE_CLIENT_SECRET: "google-secret",
  };
  const items = getConnectorStatuses(env, { githubTokenStored: true });
  assert.equal(items.find((item) => item.id === "github").status, "connected");
  assert.equal(items.find((item) => item.id === "cloudflare").status, "credentials_configured");
  assert.equal(items.find((item) => item.id === "gmail").status, "credentials_configured");
  assert.equal(JSON.stringify(items).includes("secret-value"), false);
  assert.equal(JSON.stringify(items).includes("google-secret"), false);
});

test("unconfigured and handoff integrations are reported honestly", () => {
  const items = getConnectorStatuses({});
  assert.equal(items.find((item) => item.id === "notion").status, "needs_setup");
  for (const id of ["deep-research", "study", "firecrawl", "google-search-console-hypd", "google-search-console-windsor", "google-ads-meta-hypd", "crm-connector", "google-calendar", "website-generator", "video-generator"]) {
    assert.equal(items.find((item) => item.id === id).status, "handoff_only");
  }
  assert.equal(items.find((item) => item.id === "coder").status, "handoff_only");
  assert.equal(items.find((item) => item.id === "app-developer").status, "handoff_only");
  assert.equal(items.find((item) => item.id === "web-developer").status, "handoff_only");
});


test("integration cards expose a working action that opens the assistant setup task", async () => {
  const { integrationsPage } = await import("../connectors.js");
  const response = integrationsPage();
  const html = await response.text();
  assert.match(html, /استخدم المساعدة في زميلي/);
  assert.match(html, /ابدأ إعداد الخدمة/);
  assert.ok(html.includes('location.href="/app?task=connectors&connector="+encodeURIComponent(item.id)'));
  assert.match(html, /action\.addEventListener\("click"/);
});

test("each integration card carries its own connector id into the assistant setup task", async () => {
  const { integrationsPage } = await import("../connectors.js");
  const html = await (await integrationsPage()).text();
  assert.match(html, /location\.href="\/app\?task=connectors&connector="/);
  const { default: worker } = await import("../worker.js");
  const response = await worker.fetch(new Request("https://zmili.irahal.online/app?task=connectors&connector=cloudflare"), {}, {});
  const page = await response.text();
  assert.match(page, /get\('connector'\)/);
  assert.match(page, /الموصل المطلوب تحديدًا/);
  assert.match(page, /selectedConnector/);
});
