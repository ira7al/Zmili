import assert from "node:assert/strict";
import { createHash } from "node:crypto";

const base = process.env.GUEST_STAGING_BASE_URL;
const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
const database = "80a27d02-c786-45fb-a78f-20c2ba312d71";
assert.ok(base && account && token, "Staging E2E environment is incomplete.");
const origin = new URL(base).origin;
const cookies = [];

async function request(path, { method = "GET", cookie, body, requestOrigin = origin } = {}) {
  const headers = {};
  if (requestOrigin) headers.origin = requestOrigin;
  if (cookie) headers.cookie = cookie;
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetch(base + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: "manual",
  });
  const text = await response.text();
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch {}
  return { response, data, text };
}

async function createSession() {
  const result = await request("/guest/session", { method: "POST" });
  assert.equal(result.response.status, 201, "Guest session creation failed: " + result.text);
  const setCookie = result.response.headers.get("set-cookie") || "";
  const cookie = setCookie.split(";")[0];
  assert.match(cookie, /^zg=[a-f0-9]{64}$/);
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /Secure/i);
  assert.match(setCookie, /SameSite=Strict/i);
  assert.match(setCookie, /Max-Age=3600/i);
  const tokenValue = cookie.slice(3);
  const hash = createHash("sha256").update(tokenValue).digest("hex");
  cookies.push({ cookie, hash });
  return { cookie, hash };
}

async function d1(sql, params = []) {
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/d1/database/${database}/query`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ sql, params }),
    },
  );
  const data = await response.json();
  assert.equal(response.ok && data.success, true, "Staging guest test cleanup query failed: " + JSON.stringify(data.errors || data));
  return data.result || [];
}

try {
  const first = await createSession();
  const active = await request("/guest/session", { cookie: first.cookie });
  assert.equal(active.response.status, 200);
  assert.equal(active.data.active, true);

  const chat = await request("/guest/chat", {
    method: "POST",
    cookie: first.cookie,
    body: { message: "اختبار عزل جلسة الضيف" },
  });
  assert.equal(chat.response.status, 200, "Guest chat failed: " + chat.text);
  assert.equal(chat.data.provider, "guest-preview", "Guest AI must stay in local preview mode.");
  assert.ok(chat.data.reply.includes("غير مفعّل"), "Guest AI unexpectedly returned a live response.");
  assert.equal(chat.data.messages.length, 2);

  const history = await request("/guest/chat", { cookie: first.cookie });
  assert.equal(history.response.status, 200);
  assert.equal(history.data.messages.length, 2);
  assert.equal(history.data.messages[0].content, "اختبار عزل جلسة الضيف");

  const crossOrigin = await request("/guest/chat", {
    method: "POST",
    cookie: first.cookie,
    requestOrigin: "https://attacker.example",
    body: { message: "cross-origin must fail" },
  });
  assert.equal(crossOrigin.response.status, 403, "Cross-origin guest mutation was not rejected.");

  const second = await createSession();
  const isolated = await request("/guest/chat", { cookie: second.cookie });
  assert.equal(isolated.response.status, 200);
  assert.deepEqual(isolated.data.messages, [], "A second guest session must not see the first session history.");

  // Consume the remaining session quota with small preview-only messages.
  let quotaDenied = false;
  for (let i = 0; i < 24; i++) {
    const result = await request("/guest/chat", {
      method: "POST",
      cookie: first.cookie,
      body: { message: "quota" },
    });
    if (result.response.status === 429) {
      assert.equal(result.data.reason, "session_quota");
      quotaDenied = true;
      break;
    }
    assert.equal(result.response.status, 200, "Unexpected quota response: " + result.text);
  }
  assert.equal(quotaDenied, true, "Session token quota did not fail closed.");

  const revoked = await request("/guest/session", { method: "DELETE", cookie: first.cookie });
  assert.equal(revoked.response.status, 200);
  const afterRevoke = await request("/guest/session", { cookie: first.cookie });
  assert.equal(afterRevoke.data.active, false);
  const chatAfterRevoke = await request("/guest/chat", { cookie: first.cookie });
  assert.equal(chatAfterRevoke.response.status, 401);

  await request("/guest/session", { method: "DELETE", cookie: second.cookie });
  console.log(JSON.stringify({
    status: "passed",
    checks: [
      "session creation and secure cookie",
      "same-origin enforcement",
      "guest preview chat and history",
      "session isolation",
      "session token quota fail-closed",
      "session revocation",
      "guest AI remained preview-only",
    ],
  }));
} finally {
  // The staging guest tables were verified empty before this synthetic test.
  // Remove only guest-specific test data, never owner or authenticated data.
  for (const table of ["guest_conversations", "guest_sessions", "guest_usage", "guest_ip_limits"]) {
    await d1("DELETE FROM " + table);
  }
  for (const table of ["guest_conversations", "guest_sessions", "guest_usage", "guest_ip_limits"]) {
    const result = await d1("SELECT COUNT(*) AS n FROM " + table);
    assert.equal(Number(result[0]?.results?.[0]?.n ?? 0), 0, "Guest test data remains in " + table);
  }
  console.log("Staging guest-only test data cleanup verified.");
}
