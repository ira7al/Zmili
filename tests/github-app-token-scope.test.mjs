import test from "node:test";
import assert from "node:assert/strict";
import { importGitHubAppPrivateKey } from "../github-app-key.js";
import { generateKeyPairSync, webcrypto } from "node:crypto";
import worker from "../worker.js";

function makeEnv() {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const calls = [];
  const DB = {
    calls,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async first() {
          calls.push({ method: "first", sql, params });
          if (sql.includes("FROM sessions")) return { uid: "github:360656783", name: "owner" };
          return null;
        },
        async run() {
          calls.push({ method: "run", sql, params });
          return { meta: { changes: 1 } };
        },
      };
    },
  };
  return {
    DB,
    GITHUB_APP_ID: "12345",
    GITHUB_APP_INSTALLATION_ID: "67890",
    GITHUB_APP_PRIVATE_KEY: privateKey.export({ type: "pkcs8", format: "pem" }),
    GITHUB_REPO_OWNER_ID: "360656783",
    TOKEN_KEY: "",
  };
}

test("GitHub App installation token is limited to the Zmili repository and required write permissions", async () => {
  const env = makeEnv();
  const originalFetch = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(String(input));
    requests.push({ url, method: init.method || "GET", body: init.body || null });
    if (url.pathname === "/app/installations/67890/access_tokens" && init.method === "POST") {
      return new Response(JSON.stringify({ token: "synthetic-installation-token" }), {
        status: 201,
        headers: { "content-type": "application/json" },
      });
    }
    if (url.pathname === "/repos/ira7al/Zmili/contents/worker.js") {
      return new Response(JSON.stringify({
        encoding: "base64",
        size: 4,
        content: Buffer.from("test", "utf8").toString("base64"),
      }), { status: 200, headers: { "content-type": "application/json" } });
    }
    return new Response(JSON.stringify({ message: "not found" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  };
  try {
    const response = await worker.fetch(
      new Request("https://zmili.irahal.online/repo/file?repo=ira7al%2FZmili&path=worker.js", {
        headers: { cookie: "zs=synthetic-session" },
      }),
      env,
      {},
    );
    assert.equal(response.status, 200);
    assert.equal(requests.length, 2);
    assert.deepEqual(JSON.parse(requests[0].body), {
      repository_ids: [1517327502],
      permissions: { contents: "write", pull_requests: "write" },
    });
    assert.equal(requests[1].url.pathname, "/repos/ira7al/Zmili/contents/worker.js");
  } finally {
    globalThis.fetch = originalFetch;
  }
});


function createPem(type) {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  return privateKey.export({ type, format: "pem" });
}

test("GitHub App private key imports normal PKCS8 PEM", async () => {
  const key = await importGitHubAppPrivateKey(createPem("pkcs8"), webcrypto);
  assert.deepEqual(key.usages, ["sign"]);
});

test("GitHub App private key imports CRLF PKCS8 PEM", async () => {
  const pem = createPem("pkcs8").replace(/\n/g, "\r\n");
  const key = await importGitHubAppPrivateKey(pem, webcrypto);
  assert.deepEqual(key.usages, ["sign"]);
});

test("GitHub App private key imports quoted escaped-newline PKCS8 secrets", async () => {
  const pem = createPem("pkcs8").replace(/\n/g, "\\n");
  const key = await importGitHubAppPrivateKey(JSON.stringify(pem), webcrypto);
  assert.deepEqual(key.usages, ["sign"]);
});

test("GitHub App private key wraps legacy PKCS1 PEM as PKCS8", async () => {
  const key = await importGitHubAppPrivateKey(createPem("pkcs1"), webcrypto);
  assert.deepEqual(key.usages, ["sign"]);
});

test("GitHub App private key rejects malformed PEM without exposing input", async () => {
  const secretLike = "-----BEGIN PRIVATE KEY-----not-a-key-----END PRIVATE KEY-----";
  await assert.rejects(
    () => importGitHubAppPrivateKey(secretLike, webcrypto),
    (error) => ["github_app_private_key_format_invalid", "github_app_private_key_invalid"].includes(error.message) &&
      !error.message.includes("not-a-key")
  );
});


test("GitHub App private key imports base64-encoded PKCS8 DER", async () => {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const der = privateKey.export({ type: "pkcs8", format: "der" }).toString("base64");
  const key = await importGitHubAppPrivateKey(der, webcrypto);
  assert.deepEqual(key.usages, ["sign"]);
});

test("GitHub App private key imports base64-encoded PKCS1 DER", async () => {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const der = privateKey.export({ type: "pkcs1", format: "der" }).toString("base64");
  const key = await importGitHubAppPrivateKey(der, webcrypto);
  assert.deepEqual(key.usages, ["sign"]);
});

test("GitHub App private key imports base64-encoded PEM text", async () => {
  const pem = createPem("pkcs8");
  const encodedPem = Buffer.from(pem, "utf8").toString("base64");
  const key = await importGitHubAppPrivateKey(encodedPem, webcrypto);
  assert.deepEqual(key.usages, ["sign"]);
});
