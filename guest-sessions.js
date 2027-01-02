const COOKIE_NAME = "zg";
const DEFAULT_TTL_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const hex = (bytes) => Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
export const hashGuestToken = async (value) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return hex(new Uint8Array(digest));
};

const readCookie = (request, name) => {
  const prefix = name + "=";
  for (const item of (request.headers.get("cookie") || "").split(";")) {
    const part = item.trim();
    if (part.startsWith(prefix)) return part.slice(prefix.length);
  }
  return "";
};

export function isSameOriginGuestRequest(request) {
  const url = new URL(request.url);
  return request.headers.get("origin") === url.origin &&
    request.headers.get("host") === url.host &&
    url.protocol === "https:";
}

export async function createGuestSession(env, { now = Date.now(), ttlMs = DEFAULT_TTL_MS } = {}) {
  if (!env?.DB || !Number.isSafeInteger(now) || !Number.isSafeInteger(ttlMs) || ttlMs < 60_000 || ttlMs > DAY_MS) {
    throw new TypeError("Invalid guest session configuration");
  }
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const token = hex(bytes);
  const tokenHash = await hashGuestToken(token);
  const expiresAt = now + ttlMs;
  await env.DB.prepare(
    "INSERT INTO guest_sessions (token_hash, created_at, expires_at, last_seen_at, revoked_at) VALUES (?, ?, ?, ?, NULL)"
  ).bind(tokenHash, now, expiresAt, now).run();
  return {
    token,
    tokenHash,
    expiresAt,
    cookie: COOKIE_NAME + "=" + token + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" + Math.floor(ttlMs / 1000),
  };
}

export async function readGuestSession(request, env, { now = Date.now() } = {}) {
  const token = readCookie(request, COOKIE_NAME);
  if (!/^[a-f0-9]{64}$/.test(token) || !env?.DB) return null;
  const tokenHash = await hashGuestToken(token);
  const row = await env.DB.prepare(
    "SELECT token_hash, expires_at, revoked_at FROM guest_sessions WHERE token_hash = ?"
  ).bind(tokenHash).first();
  if (!row || row.revoked_at !== null || Number(row.expires_at) <= now) return null;
  await env.DB.prepare("UPDATE guest_sessions SET last_seen_at = ? WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > ?")
    .bind(now, tokenHash, now).run();
  return { sessionHash: tokenHash, expiresAt: Number(row.expires_at) };
}

export async function revokeGuestSession(request, env, { now = Date.now() } = {}) {
  const token = readCookie(request, COOKIE_NAME);
  if (/^[a-f0-9]{64}$/.test(token) && env?.DB) {
    const tokenHash = await hashGuestToken(token);
    await env.DB.prepare("UPDATE guest_sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL")
      .bind(now, tokenHash).run();
  }
  return COOKIE_NAME + "=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0";
}

export async function consumeGuestQuota(env, {
  sessionHash, ipAddress, tokens, now = Date.now(),
  sessionRequestLimit = 30, sessionTokenLimit = 12_000, ipRequestLimit = 120,
} = {}) {
  if (!env?.DB || !/^[a-f0-9]{64}$/.test(sessionHash || "") ||
      typeof ipAddress !== "string" || !ipAddress || !Number.isSafeInteger(tokens) || tokens < 0 ||
      !Number.isSafeInteger(now)) throw new TypeError("Invalid guest quota request");
  const usageDay = new Date(now).toISOString().slice(0, 10);
  const ipHash = await hashGuestToken("zmili-guest-ip:" + ipAddress);
  const ip = await env.DB.prepare(`INSERT INTO guest_ip_limits (ip_hash, usage_day, requests)
    VALUES (?, ?, 1)
    ON CONFLICT(ip_hash, usage_day) DO UPDATE SET requests = requests + 1
    WHERE requests < ?
    RETURNING requests`).bind(ipHash, usageDay, ipRequestLimit).first();
  if (!ip) return { ok: false, reason: "ip_rate_limit" };
  const session = await env.DB.prepare(`INSERT INTO guest_usage (session_hash, usage_day, requests, tokens)
    VALUES (?, ?, 1, ?)
    ON CONFLICT(session_hash, usage_day) DO UPDATE SET
      requests = requests + 1, tokens = tokens + excluded.tokens
    WHERE requests < ? AND tokens + excluded.tokens <= ?
    RETURNING requests, tokens`).bind(sessionHash, usageDay, tokens, sessionRequestLimit, sessionTokenLimit).first();
  if (!session) return { ok: false, reason: "session_quota" };
  return { ok: true, requests: Number(session.requests), tokens: Number(session.tokens) };
}

export async function cleanupExpiredGuestSessions(env, { now = Date.now() } = {}) {
  if (!env?.DB || !Number.isSafeInteger(now)) throw new TypeError("Invalid cleanup request");
  await env.DB.prepare("DELETE FROM guest_conversations WHERE session_hash IN (SELECT token_hash FROM guest_sessions WHERE expires_at <= ? OR revoked_at IS NOT NULL)")
    .bind(now).run();
  const result = await env.DB.prepare("DELETE FROM guest_sessions WHERE expires_at <= ? OR revoked_at IS NOT NULL")
    .bind(now).run();
  await env.DB.prepare("DELETE FROM guest_usage WHERE usage_day < ?")
    .bind(new Date(now - 2 * DAY_MS).toISOString().slice(0, 10)).run();
  await env.DB.prepare("DELETE FROM guest_ip_limits WHERE usage_day < ?")
    .bind(new Date(now - 2 * DAY_MS).toISOString().slice(0, 10)).run();
  return { deletedSessions: Number(result?.meta?.changes || 0) };
}
