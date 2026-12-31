import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import worker from "../worker.js";

function makeDb(uid) {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async first() {
          calls.push({ method: "first", sql, params });
          if (sql.includes("FROM sessions")) return { uid, name: uid };
          return null;
        },
        async run() {
          calls.push({ method: "run", sql, params });
          return { meta: { changes: 1 } };
        },
      };
    },
  };
}

function makeEnv(uid) {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  return {
    DB: makeDb(uid),
    GITHUB_APP_ID: "12345",
    GITHUB_APP_INSTALLATION_ID: "67890",
    GITHUB_APP_PRIVATE_KEY: privateKey.export({ type: "pkcs8", format: "pem" }),
    GITHUB_REPO_OWNER_ID: "360656783",
    TOKEN_KEY: "",
  };
}

test("owner session mints a GitHub App installation token and reads the allowed repository file", async () => {
  const env = makeEnv("github:360656783");
  const originalFetch = globalThis.fetch;
  const calls = [];
  const fileText = "export const safe = true;\n";
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(String(input));
    calls.push({ url: url.toString(), method: init.method || "GET", headers: init.headers || {} });
    if (url.pathname === "/app/installations/67890/access_tokens" && init.method === "POST") {
      return new Response(JSON.stringify({ token: "ghs_synthetic_installation_token" }), {
        status: 201,
        headers: { "content-type": "application/json" },
      });
    }
    if (url.pathname === "/repos/ira7al/Zmili/contents/worker.js" && (init.method || "GET") === "GET") {
      return new Response(JSON.stringify({
        encoding: "base64",
        size: fileText.length,
        content: Buffer.from(fileText, "utf8").toString("base64"),
      }), { status: 200, headers: { "content-type": "application/json" } });
    }
    return new Response(JSON.stringify({ message: "not found" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  };

  try {
    const request = new Request(
      "https://zmili.irahal.online/repo/file?repo=ira7al%2FZmili&path=worker.js",
      { headers: { cookie: "zs=synthetic-session" } },
    );
    const response = await worker.fetch(request, env, {});
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { content: fileText });
    assert.equal(calls.length, 2);
    assert.equal(calls[0].method, "POST");
    assert.match(calls[0].url, /\/app\/installations\/67890\/access_tokens$/);
    assert.equal(calls[1].method, "GET");
    assert.match(calls[1].url, /\/repos\/ira7al\/Zmili\/contents\/worker\.js$/);
    assert.equal(new Headers(calls[1].headers).get("authorization"), "Bearer ghs_synthetic_installation_token");
    assert.ok(env.DB.calls.some((call) => call.sql.includes("FROM sessions")));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("a non-owner session is denied before any GitHub App token request", async () => {
  const env = makeEnv("github:999999999");
  const originalFetch = globalThis.fetch;
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls++;
    throw new Error("GitHub must not be called for a non-owner");
  };
  try {
    const request = new Request(
      "https://zmili.irahal.online/repo/file?repo=ira7al%2FZmili&path=worker.js",
      { headers: { cookie: "zs=synthetic-session" } },
    );
    const response = await worker.fetch(request, env, {});
    assert.equal(response.status, 403);
    const listing = await worker.fetch(
      new Request("https://zmili.irahal.online/repo/list", { headers: { cookie: "zs=synthetic-session" } }),
      env,
      {},
    );
    assert.equal(listing.status, 403);
    assert.equal(fetchCalls, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("repository picker lists only repositories allowed by the scoped installation token", async () => {
  const env = makeEnv("github:360656783");
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(String(input));
    calls.push({ url: url.toString(), method: init.method || "GET", headers: init.headers || {}, body: init.body || null });
    if (url.pathname === "/app/installations/67890/access_tokens" && init.method === "POST") {
      return new Response(JSON.stringify({ token: "ghs_synthetic_installation_token" }), {
        status: 201,
        headers: { "content-type": "application/json" },
      });
    }
    if (url.pathname === "/installation/repositories" && (init.method || "GET") === "GET") {
      return new Response(JSON.stringify({
        repositories: [
          { full_name: "ira7al/Zmili", default_branch: "main", private: true },
          { full_name: "other/Not-Installed", default_branch: "main", private: false },
        ],
      }), { status: 200, headers: { "content-type": "application/json" } });
    }
    return new Response(JSON.stringify({ message: "not found" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  };

  try {
    const request = new Request("https://zmili.irahal.online/repo/list", {
      headers: { cookie: "zs=synthetic-session" },
    });
    const response = await worker.fetch(request, env, {});
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      repositories: [{ full_name: "ira7al/Zmili", default_branch: "main", private: true }],
    });
    assert.equal(calls.length, 2);
    const tokenRequest = JSON.parse(calls[0].body);
    assert.deepEqual(tokenRequest.repository_ids, [1517327502]);
    assert.deepEqual(tokenRequest.permissions, { contents: "write", pull_requests: "write" });
    assert.match(calls[1].url, /\/installation\/repositories\?per_page=100$/);
    assert.equal(new Headers(calls[1].headers).get("authorization"), "Bearer ghs_synthetic_installation_token");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
