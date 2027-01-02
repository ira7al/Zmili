import test from "node:test";
import assert from "node:assert/strict";
import { guestSessionApi } from "../guest-session-api.js";
import worker from "../worker.js";

function fakeDb() {
  const sessions = new Map(), conversations = new Map(), ipUsage = new Map(), sessionUsage = new Map(), calls = [];
  return {
    sessions, conversations, calls,
    prepare(sql) {
      let p = [];
      return {
        bind(...values) { p = values; return this; },
        async first() {
          calls.push({ method: "first", sql, p });
          if (sql.startsWith("SELECT token_hash, expires_at, revoked_at")) return sessions.get(p[0]) || null;
          if (sql.includes("FROM guest_conversations")) {
            const row = conversations.get(p[0]);
            return row?.session_hash === p[1] ? row : null;
          }
          if (sql.includes("guest_ip_limits")) {
            const key = p[0] + ":" + p[1], current = ipUsage.get(key) || 0;
            if (current >= p[2]) return null;
            ipUsage.set(key, current + 1);
            return { requests: current + 1 };
          }
          if (sql.includes("guest_usage")) {
            const key = p[0] + ":" + p[1], current = sessionUsage.get(key) || { requests: 0, tokens: 0 };
            if (current.requests >= p[3] || current.tokens + p[2] > p[4]) return null;
            const next = { requests: current.requests + 1, tokens: current.tokens + p[2] };
            sessionUsage.set(key, next);
            return next;
          }
          return null;
        },
        async run() {
          calls.push({ method: "run", sql, p });
          if (sql.startsWith("INSERT INTO guest_sessions")) {
            const [token_hash, created_at, expires_at, last_seen_at] = p;
            sessions.set(token_hash, { token_hash, created_at, expires_at, last_seen_at, revoked_at: null });
          } else if (sql.startsWith("UPDATE guest_sessions SET last_seen_at")) {
            const row = sessions.get(p[1]); if (row && row.expires_at > p[2] && row.revoked_at === null) row.last_seen_at = p[0];
          } else if (sql.startsWith("UPDATE guest_sessions SET revoked_at")) {
            const row = sessions.get(p[1]); if (row) row.revoked_at = p[0];
          } else if (sql.startsWith("INSERT INTO guest_conversations")) {
            conversations.set(p[0], { conversation_id: p[0], session_hash: p[1], messages_json: p[2], created_at: p[3], updated_at: p[4] });
          }
          return { meta: { changes: 1 } };
        },
      };
    },
  };
}
const env = DB => ({ DB, GUEST_SESSIONS_ENABLED: "true", AI_ROUTER_MODE: "mock", AI_DATA_POLICY: "deny" });
const req = (path, { method = "GET", cookie, origin = "https://zmili.test", body, ip = "203.0.113.8" } = {}) => {
  const headers = { host: "zmili.test", origin, "cf-connecting-ip": ip };
  if (cookie) headers.cookie = cookie;
  if (body !== undefined) headers["content-type"] = "application/json";
  return new Request("https://zmili.test" + path, {
    method, headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
};
async function createSession(DB) {
  const response = await guestSessionApi(req("/guest/session", { method: "POST" }), env(DB), new URL("https://zmili.test/guest/session"));
  assert.equal(response.status, 201);
  return response.headers.get("set-cookie").split(";")[0];
}

test("disabled guest routes stay closed without touching D1", async () => {
  const DB = fakeDb();
  const response = await guestSessionApi(req("/guest/session", { method: "POST" }), { DB }, new URL("https://zmili.test/guest/session"));
  assert.equal(response.status, 404);
  assert.equal(DB.calls.length, 0);
});

test("session creation requires exact HTTPS same-origin and returns a protected cookie", async () => {
  const DB = fakeDb();
  const rejected = await guestSessionApi(req("/guest/session", { method: "POST", origin: "https://evil.test" }), env(DB), new URL("https://zmili.test/guest/session"));
  assert.equal(rejected.status, 403);
  assert.equal(DB.calls.length, 0);
  const cookie = await createSession(DB);
  assert.match(cookie, /^zg=[a-f0-9]{64}$/);
});

test("guest chat stores only session-scoped messages and never invokes agent tools", async () => {
  const DB = fakeDb(), cookieA = await createSession(DB), cookieB = await createSession(DB);
  let askCalls = 0;
  const url = new URL("https://zmili.test/guest/chat");
  const response = await guestSessionApi(req("/guest/chat", { method: "POST", cookie: cookieA, body: { message: "رسالة ضيف" } }), env(DB), url, {
    ask: async () => { askCalls++; throw new Error("must not call model without explicit guest consent"); },
  });
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.messages[0].content, "رسالة ضيف");
  assert.equal(data.provider, "guest-preview");
  assert.equal(askCalls, 0);
  const own = await guestSessionApi(req("/guest/chat", { cookie: cookieA }), env(DB), url);
  const other = await guestSessionApi(req("/guest/chat", { cookie: cookieB }), env(DB), url);
  assert.equal((await own.json()).messages.length, 2);
  assert.deepEqual((await other.json()).messages, []);
  assert.equal(DB.calls.some(call => /conversation_history|\bmemories\b|\btools\b/i.test(call.sql)), false);
});

test("guest chat rejects missing session, cross-origin mutation and oversized payloads", async () => {
  const DB = fakeDb(), cookie = await createSession(DB), url = new URL("https://zmili.test/guest/chat");
  const missing = await guestSessionApi(req("/guest/chat", { method: "POST", body: { message: "hello" } }), env(DB), url);
  assert.equal(missing.status, 401);
  const origin = await guestSessionApi(req("/guest/chat", { method: "POST", cookie, origin: "https://evil.test", body: { message: "hello" } }), env(DB), url);
  assert.equal(origin.status, 403);
  const large = await guestSessionApi(new Request("https://zmili.test/guest/chat", { method: "POST", headers: { host: "zmili.test", origin: "https://zmili.test", cookie, "cf-connecting-ip": "203.0.113.8", "content-type": "application/json" }, body: JSON.stringify({ message: "x".repeat(4001) }) }), env(DB), url);
  assert.equal(large.status, 400);
});

test("guest quota denial fails closed and does not write a conversation", async () => {
  const DB = fakeDb(), cookie = await createSession(DB);
  const limited = { ...env(DB), DB: { ...DB, prepare(sql) {
    if (sql.includes("guest_ip_limits")) return { bind() { return this; }, async first() { return null; } };
    return DB.prepare(sql);
  } } };
  const response = await guestSessionApi(req("/guest/chat", { method: "POST", cookie, body: { message: "hello" } }), limited, new URL("https://zmili.test/guest/chat"));
  assert.equal(response.status, 429);
  assert.equal(DB.conversations.size, 0);
});

test("guest session revocation clears cookie and blocks further chat", async () => {
  const DB = fakeDb(), cookie = await createSession(DB), url = new URL("https://zmili.test/guest/session");
  const response = await guestSessionApi(req("/guest/session", { method: "DELETE", cookie }), env(DB), url);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("set-cookie"), /Max-Age=0/);
  const chat = await guestSessionApi(req("/guest/chat", { method: "POST", cookie, body: { message: "hello" } }), env(DB), new URL("https://zmili.test/guest/chat"));
  assert.equal(chat.status, 401);
});


test("main Worker routes guest endpoints through the feature gate", async () => {
  const DB = fakeDb();
  const response = await worker.fetch(
    new Request("https://zmili.test/guest/session"),
    { DB, GUEST_SESSIONS_ENABLED: "false" },
    {},
  );
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "guest_sessions_disabled" });
  assert.equal(DB.calls.length, 0);
});
