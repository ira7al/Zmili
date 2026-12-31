import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import worker from "../worker.js";

globalThis.crypto ||= webcrypto;

function envFor(uid, { activity = true } = {}) {
  let forwarded = 0;
  const env = {
    GITHUB_REPO_OWNER_ID: "360656783",
    DB: {
      prepare(sql) {
        return {
          bind() {
            return {
              async first() {
                if (sql.includes("SELECT uid,name FROM sessions")) return uid ? { uid, name: "test-user" } : null;
                return null;
              },
            };
          },
        };
      },
    },
  };
  if (activity) {
    env.ACTIVITY = {
      async fetch(request) {
        forwarded++;
        return Response.json({ forwarded: true, path: new URL(request.url).pathname });
      },
    };
  }
  return { env, forwarded: () => forwarded };
}

async function ownerRequest(path = "/activity", method = "GET") {
  return new Request("https://zmili.irahal.online" + path, {
    method,
    headers: { cookie: "zs=owner-session" },
  });
}

test("anonymous activity page redirects to existing GitHub login", async () => {
  const { env, forwarded } = envFor(null);
  const response = await worker.fetch(new Request("https://zmili.irahal.online/activity"), env);
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), "/login/github");
  assert.equal(forwarded(), 0);
});

test("non-owner authenticated account cannot read private repository activity", async () => {
  const { env, forwarded } = envFor("github:999999");
  const response = await worker.fetch(await ownerRequest("/activity/api"), env);
  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), { error: "activity_owner_only" });
  assert.equal(forwarded(), 0);
});

test("repository owner is forwarded to private activity Worker", async () => {
  const { env, forwarded } = envFor("github:360656783");
  const response = await worker.fetch(await ownerRequest("/activity/api"), env);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { forwarded: true, path: "/activity/api" });
  assert.equal(forwarded(), 1);
});

test("owner receives a clear 503 if the private activity Worker binding is absent", async () => {
  const { env } = envFor("github:360656783", { activity: false });
  const response = await worker.fetch(await ownerRequest("/activity"), env);
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: "activity_worker_unavailable" });
});

test("activity route rejects non-GET requests before session or Worker access", async () => {
  const { env, forwarded } = envFor("github:360656783");
  const response = await worker.fetch(await ownerRequest("/activity/api", "POST"), env);
  assert.equal(response.status, 405);
  assert.equal(forwarded(), 0);
});

test("robots excludes the private activity route", async () => {
  const { env } = envFor(null);
  const response = await worker.fetch(new Request("https://zmili.irahal.online/robots.txt"), env);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Disallow: \/activity/);
});
