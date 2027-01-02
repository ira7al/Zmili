import test from "node:test";
import assert from "node:assert/strict";
import {
  createGuestSession, hashGuestToken, readGuestSession, revokeGuestSession,
  isSameOriginGuestRequest, consumeGuestQuota, cleanupExpiredGuestSessions,
} from "../guest-sessions.js";

function fakeDb() {
  const sessions = new Map();
  const calls = [];
  return {
    sessions, calls,
    prepare(sql) {
      let values = [];
      return {
        bind(...args) { values = args; return this; },
        async run() {
          calls.push({ sql, values });
          if (sql.startsWith("INSERT INTO guest_sessions")) {
            const [token_hash, created_at, expires_at, last_seen_at] = values;
            sessions.set(token_hash, { token_hash, created_at, expires_at, last_seen_at, revoked_at: null });
          } else if (sql.startsWith("UPDATE guest_sessions SET revoked_at")) {
            const row = sessions.get(values[1]); if (row) row.revoked_at = values[0];
          } else if (sql.startsWith("UPDATE guest_sessions SET last_seen_at")) {
            const row = sessions.get(values[1]); if (row && row.expires_at > values[2] && row.revoked_at === null) row.last_seen_at = values[0];
          }
          return { meta: { changes: 1 } };
        },
        async first() {
          calls.push({ sql, values });
          if (sql.startsWith("SELECT token_hash, expires_at, revoked_at")) return sessions.get(values[0]) || null;
          if (sql.includes("guest_ip_limits")) return { requests: 1 };
          if (sql.includes("guest_usage")) return { requests: 1, tokens: values[2] };
          return null;
        },
      };
    },
  };
}

test("guest tokens are random bearer secrets and only SHA-256 hashes are stored", async () => {
  const DB = fakeDb();
  const created = await createGuestSession({ DB }, { now: 1000 });
  assert.match(created.token, /^[a-f0-9]{64}$/);
  assert.equal(created.tokenHash, await hashGuestToken(created.token));
  assert.equal(DB.sessions.has(created.token), false);
  assert.equal(DB.sessions.has(created.tokenHash), true);
  assert.match(created.cookie, /HttpOnly/);
  assert.match(created.cookie, /Secure/);
  assert.match(created.cookie, /SameSite=Strict/);
  assert.match(created.cookie, /Max-Age=3600/);
});

test("guest session resolution checks expiry and updates last-seen", async () => {
  const DB = fakeDb();
  const created = await createGuestSession({ DB }, { now: 1000 });
  const req = new Request("https://zmili.test/guest/session", { headers: { cookie: "zg=" + created.token } });
  const active = await readGuestSession(req, { DB }, { now: 2000 });
  assert.equal(active.sessionHash, created.tokenHash);
  assert.equal(DB.sessions.get(created.tokenHash).last_seen_at, 2000);
  assert.equal(await readGuestSession(req, { DB }, { now: created.expiresAt }), null);
});

test("revocation invalidates the bearer token and clears its cookie", async () => {
  const DB = fakeDb();
  const created = await createGuestSession({ DB }, { now: 1000 });
  const req = new Request("https://zmili.test/guest/session", { headers: { cookie: "zg=" + created.token } });
  const clear = await revokeGuestSession(req, { DB }, { now: 1500 });
  assert.match(clear, /Max-Age=0/);
  assert.equal(await readGuestSession(req, { DB }, { now: 1600 }), null);
});

test("guest mutation requires exact HTTPS Origin and Host", () => {
  assert.equal(isSameOriginGuestRequest(new Request("https://zmili.test/guest/chat", {
    method: "POST", headers: { origin: "https://zmili.test", host: "zmili.test" },
  })), true);
  assert.equal(isSameOriginGuestRequest(new Request("https://zmili.test/guest/chat", {
    method: "POST", headers: { origin: "https://zmili.test.attacker.invalid", host: "zmili.test" },
  })), false);
  assert.equal(isSameOriginGuestRequest(new Request("https://zmili.test/guest/chat", {
    method: "POST", headers: { host: "zmili.test" },
  })), false);
});

test("guest quotas are fail-closed when D1 denies a rate or quota update", async () => {
  const DB = fakeDb();
  const created = await createGuestSession({ DB }, { now: 1000 });
  const result = await consumeGuestQuota({ DB }, {
    sessionHash: created.tokenHash, ipAddress: "203.0.113.10", tokens: 200, now: 2000,
  });
  assert.equal(result.ok, true);
  const failingDb = { prepare(sql) { return { bind() { return this; }, async first() { return sql.includes("guest_ip_limits") ? null : null; } }; } };
  const denied = await consumeGuestQuota({ DB: failingDb }, {
    sessionHash: created.tokenHash, ipAddress: "203.0.113.10", tokens: 200, now: 2000,
  });
  assert.deepEqual(denied, { ok: false, reason: "ip_rate_limit" });
});

test("cleanup removes expired guest records without touching owner tables", async () => {
  const statements = [];
  const DB = { prepare(sql) { statements.push(sql); return { bind() { return this; }, async run() { return { meta: { changes: 2 } }; } }; } };
  const result = await cleanupExpiredGuestSessions({ DB }, { now: 10_000_000 });
  assert.equal(result.deletedSessions, 2);
  assert.equal(statements.some(sql => /\\b(owner_memory|conversation_history|memories|sessions)\\b/.test(sql)), false);
  assert.ok(statements.every(sql => sql.includes("guest_")));
});
