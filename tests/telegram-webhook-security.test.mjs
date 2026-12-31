import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import worker from "../worker.js";

const token = "synthetic-telegram-token";
const secret = createHash("sha256")
  .update("tg-webhook:" + token)
  .digest("hex")
  .slice(0, 48);

function makeDb(changes = 0) {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async run() {
          calls.push({ sql, params });
          return { meta: { changes } };
        },
      };
    },
  };
}

function request(body, headerSecret = secret) {
  return new Request("https://zmili.irahal.online/telegram/webhook", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(headerSecret === null ? {} : { "x-telegram-bot-api-secret-token": headerSecret }),
    },
    body,
  });
}

test("Telegram webhook rejects requests without the configured secret token", async () => {
  const DB = makeDb(1);
  const response = await worker.fetch(request(JSON.stringify({ update_id: 1 }), "wrong-secret"), {
    DB,
    TELEGRAM_BOT_TOKEN: token,
  }, {});
  assert.equal(response.status, 401);
  assert.equal(DB.calls.length, 0);
});

test("Telegram webhook rejects malformed JSON after authenticating the secret", async () => {
  const DB = makeDb(1);
  const response = await worker.fetch(request("{"), { DB, TELEGRAM_BOT_TOKEN: token }, {});
  assert.equal(response.status, 400);
  assert.equal(DB.calls.length, 0);
});

test("Telegram webhook ignores group messages and does not enqueue private-agent work", async () => {
  const DB = makeDb(1);
  let enqueued = false;
  const response = await worker.fetch(request(JSON.stringify({
    update_id: 12,
    message: { chat: { id: -100123, type: "group" }, text: "/start" },
  })), { DB, TELEGRAM_BOT_TOKEN: token }, {
    waitUntil() { enqueued = true; },
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(DB.calls.length, 0);
  assert.equal(enqueued, false);
});

test("Telegram webhook deduplicates repeated update IDs before dispatch", async () => {
  const DB = makeDb(0);
  let enqueued = false;
  const response = await worker.fetch(request(JSON.stringify({
    update_id: 12345,
    message: { chat: { id: 456, type: "private" }, text: "/start" },
  })), { DB, TELEGRAM_BOT_TOKEN: token }, {
    waitUntil() { enqueued = true; },
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(DB.calls.length, 1);
  assert.match(DB.calls[0].sql, /INSERT OR IGNORE INTO usage/);
  assert.equal(DB.calls[0].params[0], "tgu:12345");
  assert.equal(enqueued, false);
});

test("Telegram webhook returns a clear disabled status when no bot token is configured", async () => {
  const response = await worker.fetch(request(JSON.stringify({ update_id: 1 })), {
    DB: makeDb(1),
  }, {});
  assert.equal(response.status, 503);
});


function setupDb(sessionRow = null) {
  return {
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async first() {
          if (!sql.startsWith("SELECT uid,name FROM sessions")) return null;
          const [sessionHash, now] = params;
          if (sessionRow && sessionRow.hash === sessionHash && sessionRow.expires > now && sessionRow.uid.startsWith("github:")) {
            return { uid: sessionRow.uid, name: sessionRow.name };
          }
          return null;
        },
      };
    },
  };
}

function setupRequest({ method = "POST", cookie = null, origin = "https://zmili.irahal.online" } = {}) {
  return new Request("https://zmili.irahal.online/telegram/setup", {
    method,
    headers: {
      ...(origin === null ? {} : { origin }),
      ...(cookie ? { cookie: "zs=" + cookie } : {}),
    },
  });
}

test("Telegram webhook setup rejects non-POST methods without calling Telegram", async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; throw new Error("network should not be called"); };
  try {
    const response = await worker.fetch(setupRequest({ method: "GET" }), {
      DB: setupDb(),
      TELEGRAM_BOT_TOKEN: token,
      GITHUB_REPO_OWNER_ID: "360656783",
    }, {});
    assert.equal(response.status, 405);
    assert.equal(called, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Telegram webhook setup rejects missing or cross-origin Origin", async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; throw new Error("network should not be called"); };
  try {
    const missing = await worker.fetch(setupRequest({ origin: null }), {
      DB: setupDb(),
      TELEGRAM_BOT_TOKEN: token,
      GITHUB_REPO_OWNER_ID: "360656783",
    }, {});
    assert.equal(missing.status, 403);
    const cross = await worker.fetch(setupRequest({ origin: "https://attacker.example" }), {
      DB: setupDb(),
      TELEGRAM_BOT_TOKEN: token,
      GITHUB_REPO_OWNER_ID: "360656783",
    }, {});
    assert.equal(cross.status, 403);
    assert.equal(called, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Telegram webhook setup requires an authenticated owner session", async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; throw new Error("network should not be called"); };
  try {
    const anonymous = await worker.fetch(setupRequest(), {
      DB: setupDb(),
      TELEGRAM_BOT_TOKEN: token,
      GITHUB_REPO_OWNER_ID: "360656783",
    }, {});
    assert.equal(anonymous.status, 401);

    const sessionValue = "non-owner-session";
    const nonOwnerDb = setupDb({
      hash: createHash("sha256").update(sessionValue).digest("hex"),
      uid: "github:123456",
      name: "not-owner",
      expires: Date.now() + 60_000,
    });
    const nonOwner = await worker.fetch(setupRequest({ cookie: sessionValue }), {
      DB: nonOwnerDb,
      TELEGRAM_BOT_TOKEN: token,
      GITHUB_REPO_OWNER_ID: "360656783",
    }, {});
    assert.equal(nonOwner.status, 403);
    assert.equal(called, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Telegram webhook setup registers only for the authenticated repository owner", async () => {
  const originalFetch = globalThis.fetch;
  const sessionValue = "owner-session";
  const calls = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = String(input);
    calls.push({ url, body: init.body ? JSON.parse(init.body) : null });
    if (url.endsWith("/setWebhook")) return new Response(JSON.stringify({ ok: true, result: true }), { status: 200 });
    if (url.endsWith("/getMe")) return new Response(JSON.stringify({ ok: true, result: { username: "zmili_bot" } }), { status: 200 });
    throw new Error("unexpected Telegram URL " + url);
  };
  try {
    const db = setupDb({
      hash: createHash("sha256").update(sessionValue).digest("hex"),
      uid: "github:360656783",
      name: "owner",
      expires: Date.now() + 60_000,
    });
    const response = await worker.fetch(setupRequest({ cookie: sessionValue }), {
      DB: db,
      TELEGRAM_BOT_TOKEN: token,
      GITHUB_REPO_OWNER_ID: "360656783",
    }, {});
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, bot: "zmili_bot" });
    assert.equal(calls.length, 2);
    assert.equal(calls[0].body.url, "https://zmili.irahal.online/telegram/webhook");
    assert.equal(calls[0].body.allowed_updates[0], "message");
    assert.ok(calls[0].body.secret_token);
    assert.notEqual(calls[0].body.secret_token, token);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
