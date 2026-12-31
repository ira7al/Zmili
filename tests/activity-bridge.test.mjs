import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, webcrypto } from "node:crypto";
import { ActivityBridge } from "../worker.js";

globalThis.crypto ||= webcrypto;

function makeBridge() {
  const { privateKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
    publicKeyEncoding: { type: "spki", format: "pem" },
  });
  const env = {
    GITHUB_APP_ID: "test-app",
    GITHUB_APP_INSTALLATION_ID: "test-installation",
    GITHUB_APP_PRIVATE_KEY: privateKey,
  };
  const bridge = Object.create(ActivityBridge.prototype);
  bridge.env = env;
  return bridge;
}

async function withGitHubMock(run, { allowIssues = false } = {}) {
  const original = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = String(input);
    calls.push({ url, method: init.method || "GET", body: init.body });
    if (url.includes("/app/installations/") && url.endsWith("/access_tokens")) {
      const permissions = JSON.parse(init.body).permissions;
      if (permissions.issues === "read" && !allowIssues) {
        return new Response(JSON.stringify({ message: "Issues permission missing" }), { status: 403 });
      }
      return new Response(JSON.stringify({ token: "synthetic-installation-token" }), { status: 201 });
    }
    if (url.endsWith("/branches?per_page=100")) {
      return Response.json([{ name: "main", commit: { sha: "abc123" } }]);
    }
    if (url.endsWith("/commits?per_page=100")) {
      return Response.json([{ sha: "abc123", commit: { message: "release checkpoint" } }]);
    }
    if (url.endsWith("/pulls?state=all&per_page=100")) {
      return Response.json([{ number: 181, title: "Mobile OAuth", state: "closed" }]);
    }
    if (url.endsWith("/issues?state=all&per_page=100")) {
      return Response.json([
        { number: 37, title: "Roadmap", state: "open" },
        { number: 181, title: "Mobile OAuth PR", pull_request: { url: "https://api.github.com/pulls/181" } },
      ]);
    }
    throw new Error("Unexpected GitHub request: " + url);
  };
  try {
    return await run(calls);
  } finally {
    globalThis.fetch = original;
  }
}

test("private GitHub activity bridge returns bounded branches, commits and pull requests", async () => {
  const bridge = makeBridge();
  await withGitHubMock(async (calls) => {
    const result = await bridge.getRepoActivitySnapshot();
    assert.equal(result.repository, "ira7al/Zmili");
    assert.equal(result.branches[0].name, "main");
    assert.equal(result.commits[0].sha, "abc123");
    assert.equal(result.pulls[0].number, 181);
    assert.equal(result.issuesStatus, "permission_required");
    assert.deepEqual(result.issues, []);
    assert.equal(calls.filter((call) => call.url.endsWith("/access_tokens")).length, 2);
    assert.ok(calls.every((call) => !call.url.includes("github.com/login/oauth")));
  });
});

test("private GitHub activity bridge returns issues when the installation has Issues read", async () => {
  const bridge = makeBridge();
  await withGitHubMock(async () => {
    const result = await bridge.getRepoActivitySnapshot();
    assert.equal(result.issuesStatus, "available");
    assert.deepEqual(result.issues.map((item) => item.number), [37]);
  }, { allowIssues: true });
});
