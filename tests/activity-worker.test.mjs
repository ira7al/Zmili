import test from "node:test";
import assert from "node:assert/strict";
import worker, { syncRepoActivity } from "../activity-worker.js";

function makeDb() {
  const calls = [];
  const rows = [
    { kind: "commit", ref: "abc123", title: "release checkpoint", url: "https://github.com/ira7al/Zmili/commit/abc123", actor: "owner", state: "committed", occurred_at: "2026-12-31T12:00:00Z", updated_at: 1000 },
  ];
  const digest = {
    window_start: 0,
    window_end: 3600000,
    summary_ar: "اتعمل تحديث للمستودع.",
    item_count: 2,
    issues_status: "available",
    model: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    created_at: 3600000,
  };
  return {
    calls,
    rows,
    digest,
    prepare(sql) {
      let params = [];
      const statement = {
        sql,
        get params() { return params; },
        bind(...values) { params = values; return this; },
        async run() { calls.push({ sql, params }); return { meta: { changes: 1 } }; },
        async all() { calls.push({ sql, params, method: "all" }); return { results: rows }; },
        async first() { calls.push({ sql, params, method: "first" }); return digest; },
      };
      return statement;
    },
    async batch(statements) {
      for (const statement of statements) calls.push({ sql: statement.sql, params: statement.params, method: "batch" });
      return statements.map(() => ({ meta: { changes: 1 } }));
    },
  };
}

function snapshot(overrides = {}) {
  return {
    repository: "ira7al/Zmili",
    collectedAt: "2026-12-31T12:00:00.000Z",
    branches: [{ name: "main", commit: { sha: "abc123" } }],
    commits: [{ sha: "abc123", html_url: "https://github.com/ira7al/Zmili/commit/abc123", commit: { message: "release checkpoint", author: { name: "Owner", date: "2026-12-31T12:00:00Z" } } }],
    pulls: [{ number: 181, title: "Mobile OAuth", html_url: "https://github.com/ira7al/Zmili/pull/181", state: "closed", merged_at: "2026-12-31T11:00:00Z", user: { login: "owner" }, updated_at: "2026-12-31T11:00:00Z" }],
    issues: [{ number: 37, title: "Roadmap", html_url: "https://github.com/ira7al/Zmili/issues/37", state: "open", user: { login: "owner" }, updated_at: "2026-12-31T11:30:00Z" }],
    issuesStatus: "available",
    ...overrides,
  };
}

test("hourly sync stores normalized repository activity with unique kind/ref and AI Egyptian-Arabic digest", async () => {
  const DB = makeDb();
  let aiCalls = 0;
  const env = {
    DB,
    SMART_AGENT: { async getRepoActivitySnapshot() { return snapshot(); } },
    AI: { async run(model, input) {
      aiCalls++;
      assert.equal(model, "@cf/meta/llama-3.3-70b-instruct-fp8-fast");
      assert.match(input.messages[0].content, /العربية المصرية/);
      return { response: "اتفتح وتدمج طلب دمج، واتحدّث فرع main." };
    } },
  };
  const result = await syncRepoActivity(env, 3600000);
  assert.equal(result.repository, "ira7al/Zmili");
  assert.equal(result.collected, 4);
  assert.equal(result.changed, 4);
  assert.equal(result.issuesStatus, "available");
  assert.equal(result.model, "@cf/meta/llama-3.3-70b-instruct-fp8-fast");
  assert.equal(aiCalls, 1);
  assert.ok(DB.calls.some((call) => call.sql.includes("ON CONFLICT(kind,ref) DO UPDATE")));
  assert.ok(DB.calls.some((call) => call.sql.includes("INSERT INTO repo_digest")));
  assert.equal(DB.calls.some((call) => /^(CREATE|ALTER|DROP)\\s/i.test(call.sql.trim())), false);
});

test("issue permission is reported without losing branch, commit or pull request collection", async () => {
  const DB = makeDb();
  const env = {
    DB,
    SMART_AGENT: { async getRepoActivitySnapshot() { return snapshot({ issues: [], issuesStatus: "permission_required" }); } },
    AI: { async run() { return { response: "اتسجل نشاط المستودع." }; } },
  };
  const result = await syncRepoActivity(env, 7200000);
  assert.equal(result.issuesStatus, "permission_required");
  assert.equal(result.collected, 3);
  assert.equal(DB.calls.some((call) => /^(CREATE|ALTER|DROP)\\s/i.test(call.sql.trim())), false);
});

test("external GitHub URLs are replaced by repository-local safe links", async () => {
  const DB = makeDb();
  const env = {
    DB,
    SMART_AGENT: { async getRepoActivitySnapshot() {
      return snapshot({ commits: [{ sha: "abc123", html_url: "https://evil.example/steal", commit: { message: "test", author: { date: "2026-12-31T12:00:00Z" } } }], branches: [], pulls: [], issues: [] });
    } },
    AI: { async run() { return { response: "تم التحديث." }; } },
  };
  await syncRepoActivity(env, 10800000);
  const insert = DB.calls.find((call) => call.method === "batch" && call.sql.includes("INSERT INTO repo_activity"));
  assert.equal(insert.params[3], "https://github.com/ira7al/Zmili/commit/abc123");
});

test("activity page and authenticated-proxy API return no-store responses", async () => {
  const DB = makeDb();
  const env = { DB };
  const page = await worker.fetch(new Request("https://zmili.irahal.online/activity"), env);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /نشاط المستودع/);
  assert.equal(page.headers.get("cache-control"), "no-store");

  const api = await worker.fetch(new Request("https://zmili.irahal.online/activity/api?limit=20"), env);
  assert.equal(api.status, 200);
  const payload = await api.json();
  assert.equal(payload.repository, "ira7al/Zmili");
  assert.equal(payload.items[0].ref, "abc123");
  assert.equal(payload.digest.summary_ar, "اتعمل تحديث للمستودع.");
  assert.equal(api.headers.get("cache-control"), "no-store");
});

test("activity API fails closed when its pre-provisioned schema is missing", async () => {
  const DB = {
    prepare() {
      return {
        bind() { return this; },
        async all() { throw new Error("no such table: repo_activity"); },
        async first() { throw new Error("no such table: repo_digest"); },
      };
    },
  };
  const response = await worker.fetch(
    new Request("https://zmili.irahal.online/activity/api"),
    { DB },
  );
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: "activity_schema_unavailable" });
});

test("hourly scheduled event runs the sync through waitUntil", async () => {
  const DB = makeDb();
  const env = {
    DB,
    SMART_AGENT: { async getRepoActivitySnapshot() { return snapshot({ branches: [], commits: [], pulls: [], issues: [] }); } },
    AI: { async run() { throw new Error("AI should not run without new activity"); } },
  };
  let pending;
  await worker.scheduled({ scheduledTime: 14400000 }, env, { waitUntil(value) { pending = value; } });
  assert.ok(pending instanceof Promise);
  await pending;
});

test("activity API rejects non-GET methods", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/activity/api", { method: "POST" }), { DB: makeDb() });
  assert.equal(response.status, 405);
});


test("activity Worker config enables persisted logs, traces, full sampling and query redaction", async () => {
  const { readFile } = await import("node:fs/promises");
  const config = JSON.parse(await readFile(new URL("../wrangler.activity.jsonc", import.meta.url), "utf8"));
  assert.equal(config.observability?.enabled, true);
  assert.equal(config.observability?.redact_query_string, true);
  assert.equal(config.observability?.head_sampling_rate, 1);
  assert.equal(config.observability?.logs?.enabled, true);
  assert.equal(config.observability?.logs?.persist, true);
  assert.equal(config.observability?.traces?.enabled, true);
  assert.equal(config.observability?.traces?.persist, true);
});
