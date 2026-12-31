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
