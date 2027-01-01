import test from "node:test";
import assert from "node:assert/strict";
import { runScheduledOpsDiscovery } from "../ops-scheduled-discovery.js";

function makeDb() {
  const writes = [];
  return {
    writes,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async run() { writes.push({ sql, params }); return { meta: { changes: 1 } }; }
      };
    }
  };
}
function jsonResponse(value) {
  return new Response(JSON.stringify(value), { status: 200, headers: { "content-type": "application/json" } });
}
function encoded(value) {
  return btoa(unescape(encodeURIComponent(value)));
}

test("scheduled discovery scans bounded repo docs and imports open issue proposals for the owner", async () => {
  const DB = makeDb();
  const imported = [];
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url: String(url), authorization: options.headers.authorization });
    if (String(url).includes("/git/trees/main")) {
      return jsonResponse({ truncated: false, tree: [
        { type: "blob", path: "README.md", size: 90 },
        { type: "blob", path: "docs/README-ROADMAP.md", size: 120 },
        { type: "blob", path: "src/TODO.md", size: 101000 },
        { type: "tree", path: "docs/FIXME.md", size: 0 }
      ] });
    }
    if (String(url).includes("/contents/README.md")) {
      return jsonResponse({ encoding: "base64", content: encoded("# Roadmap\n- [ ] Add saved note search") });
    }
    if (String(url).includes("/contents/docs/README-ROADMAP.md")) {
      return jsonResponse({ encoding: "base64", content: encoded("- [ ] Add integration test") });
    }
    if (String(url).includes("/issues?")) {
      return jsonResponse([
        { number: 44, state: "open", title: "Fix account isolation", body: "Check tenant boundaries", labels: [] },
        { number: 45, state: "closed", title: "Closed issue" },
        { number: 46, state: "open", title: "PR issue wrapper", pull_request: { url: "https://api.github.com/pulls/46" } }
      ]);
    }
    throw new Error("unexpected_url");
  };
  const result = await runScheduledOpsDiscovery(
    { DB, GITHUB_REPO_OWNER_ID: "360656783" },
    {
      scheduledTime: 5000,
      tokenProvider: async () => "short-lived-installation-token",
      fetchImpl,
      persistCandidates: async (db, owner, candidates) => {
        imported.push({ db, owner, candidates });
        return { imported: candidates.length };
      }
    }
  );
  assert.equal(result.status, "healthy");
  assert.equal(result.documentsScanned, 2);
  assert.equal(result.candidatesFound, 3);
  assert.equal(result.tasksImported, 3);
  assert.equal(imported[0].owner, "github:360656783");
  assert.equal(imported[0].candidates.some(item => item.title === "Closed issue"), false);
  assert.equal(imported[0].candidates.some(item => item.title === "PR issue wrapper"), false);
  assert.ok(calls.every(call => call.authorization === "Bearer short-lived-installation-token"));
  assert.ok(DB.writes.some(write => write.sql.includes("INSERT OR IGNORE INTO ops_discovery_cycles")));
});

test("scheduled discovery fails closed and records a degraded cycle when GitHub credentials are unavailable", async () => {
  const DB = makeDb();
  const result = await runScheduledOpsDiscovery(
    { DB, GITHUB_REPO_OWNER_ID: "360656783" },
    { scheduledTime: 6000, tokenProvider: async () => { throw new Error("github_app_not_configured"); } }
  );
  assert.equal(result.status, "degraded");
  assert.equal(result.error, "github_app_not_configured");
  assert.ok(DB.writes.some(write => write.sql.includes("INSERT OR IGNORE INTO ops_discovery_cycles")));
});

test("scheduled discovery refuses to write under an invalid owner identifier", async () => {
  const DB = makeDb();
  const result = await runScheduledOpsDiscovery(
    { DB, GITHUB_REPO_OWNER_ID: "not-an-id" },
    { scheduledTime: 7000 }
  );
  assert.equal(result.status, "blocked");
  assert.equal(result.error, "owner_id_not_configured");
  assert.ok(DB.writes.some(write => write.sql.includes("INSERT OR IGNORE INTO ops_discovery_cycles")));
});


test("scheduled discovery imports README tasks when the installation lacks Issues: Read", async () => {
  const DB = makeDb();
  const imported = [];
  const fetchImpl = async (url, options) => {
    const target = String(url);
    assert.equal(options.headers.authorization, "Bearer docs-token");
    if (target.includes("/git/trees/main")) {
      return jsonResponse({ truncated: false, tree: [
        { type: "blob", path: "README.md", size: 90 },
        { type: "blob", path: "TODO.md", size: 40 }
      ] });
    }
    if (target.includes("/contents/README.md")) {
      return jsonResponse({ encoding: "base64", content: encoded("# Roadmap\n- [ ] Continue from README") });
    }
    if (target.includes("/contents/TODO.md")) {
      return jsonResponse({ encoding: "base64", content: encoded("- [ ] Add permission-aware issue discovery") });
    }
    throw new Error("unexpected_url");
  };
  const result = await runScheduledOpsDiscovery(
    { DB, GITHUB_REPO_OWNER_ID: "360656783" },
    {
      scheduledTime: 8000,
      tokenProvider: async () => "docs-token",
      issuesTokenProvider: async () => { throw new Error("github_http_422"); },
      fetchImpl,
      persistCandidates: async (db, owner, candidates) => {
        imported.push({ owner, candidates });
        return { imported: candidates.length };
      }
    }
  );
  assert.equal(result.status, "degraded");
  assert.equal(result.issuesStatus, "permission_required");
  assert.equal(result.error, "issues_permission_required");
  assert.equal(result.documentsScanned, 2);
  assert.equal(result.candidatesFound, 2);
  assert.equal(result.tasksImported, 2);
  assert.equal(imported[0].owner, "github:360656783");
});


test("scheduled discovery labels transient Issues API failures separately from missing permission", async () => {
  const DB = makeDb();
  const result = await runScheduledOpsDiscovery(
    { DB, GITHUB_REPO_OWNER_ID: "360656783" },
    {
      scheduledTime: 9000,
      tokenProvider: async () => "docs-token",
      issuesTokenProvider: async () => "issues-token",
      fetchImpl: async (url) => {
        const target = String(url);
        if (target.includes("/git/trees/main")) return jsonResponse({ tree: [
          { type: "blob", path: "README.md", size: 40 }
        ] });
        if (target.includes("/contents/README.md")) {
          return jsonResponse({ encoding: "base64", content: encoded("- [ ] Preserve document discovery") });
        }
        if (target.includes("/issues?")) return new Response("temporary failure", { status: 503 });
        throw new Error("unexpected_url");
      },
      persistCandidates: async (db, owner, candidates) => ({ imported: candidates.length })
    }
  );
  assert.equal(result.status, "degraded");
  assert.equal(result.issuesStatus, "unavailable");
  assert.equal(result.error, "issues_collection_unavailable");
  assert.equal(result.documentsScanned, 1);
  assert.equal(result.tasksImported, 1);
});
