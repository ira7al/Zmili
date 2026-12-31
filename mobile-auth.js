const API_ORIGIN = "https://zmili.irahal.online";
const MOBILE_REDIRECT_URI = "zmili://auth/callback";
const FLOW_TTL_MS = 10 * 60 * 1000;
const CODE_TTL_MS = 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const schemaReady = new WeakMap();

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "pragma": "no-cache",
    "x-content-type-options": "nosniff",
  },
});
const cookie = (request, name) => ((request.headers.get("cookie") || "")
  .match(new RegExp("(?:^|; )" + name + "=([^;]*)")) || [])[1];
const setCookie = (name, value, age) =>
  name + "=" + value + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + age;
const redirect = (location, cookies = []) => {
  const headers = new Headers({ location, "cache-control": "no-store" });
  for (const value of cookies) headers.append("set-cookie", value);
  return new Response(null, { status: 302, headers });
};
const sha256 = async (value) => [...new Uint8Array(await crypto.subtle.digest(
  "SHA-256", new TextEncoder().encode(value),
))].map((byte) => byte.toString(16).padStart(2, "0")).join("");
const base64url = (bytes) => {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
};
const randomToken = (bytes = 32) => {
  const data = new Uint8Array(bytes);
  crypto.getRandomValues(data);
  return base64url(data);
};
const isOpaqueState = (value) => typeof value === "string" && /^[A-Za-z0-9_-]{32,128}$/.test(value);
const isChallenge = (value) => typeof value === "string" && /^[A-Za-z0-9_-]{43}$/.test(value);
const isVerifier = (value) => typeof value === "string" && /^[A-Za-z0-9._~-]{43,128}$/.test(value);

async function ensureSchema(db) {
  if (!db || (typeof db !== "object" && typeof db !== "function")) throw new Error("mobile_auth_database_unavailable");
  let pending = schemaReady.get(db);
  if (!pending) {
    pending = (async () => {
      const statements = [
        "CREATE TABLE IF NOT EXISTS mobile_auth_flows (state_hash TEXT PRIMARY KEY, app_state TEXT NOT NULL, code_challenge TEXT NOT NULL, redirect_uri TEXT NOT NULL, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL)",
        "CREATE TABLE IF NOT EXISTS mobile_auth_codes (code_hash TEXT PRIMARY KEY, uid TEXT NOT NULL, name TEXT NOT NULL, code_challenge TEXT NOT NULL, app_state TEXT NOT NULL, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL)",
        "CREATE TABLE IF NOT EXISTS mobile_sessions (token_hash TEXT PRIMARY KEY, uid TEXT NOT NULL, name TEXT NOT NULL, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL, revoked_at INTEGER)",
        "CREATE INDEX IF NOT EXISTS idx_mobile_sessions_uid ON mobile_sessions(uid, expires_at)",
        "CREATE TABLE IF NOT EXISTS audit_events (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, run_id TEXT NOT NULL, event_type TEXT NOT NULL, details_json TEXT NOT NULL, created_at INTEGER NOT NULL)",
      ];
      for (const statement of statements) await db.prepare(statement).run();
    })();
    schemaReady.set(db, pending);
    pending.catch(() => schemaReady.delete(db));
  }
  await pending;
}

function githubConfig(env) {
  return {
    clientId: String(env.GITHUB_CLIENT_ID || ""),
    clientSecret: String(env.GITHUB_CLIENT_SECRET || ""),
    authorizeUrl: "https://github.com/login/oauth/authorize",
    tokenUrl: "https://github.com/login/oauth/access_token",
    userUrl: "https://api.github.com/user",
    callbackUrl: API_ORIGIN + "/callback/github",
  };
}


async function writeAuthAudit(env, uid, eventType, details, at = Date.now()) {
  try {
    await env.DB.prepare(
      "INSERT INTO audit_events(user_id,run_id,event_type,details_json,created_at) VALUES(?,?,?,?,?)",
    ).bind(
      uid,
      "mobile-auth:" + randomToken(12),
      eventType,
      JSON.stringify(details),
      at,
    ).run();
  } catch {
    // Authentication must not fail because optional audit storage is unavailable.
  }
}

export async function mobileAuthRoute(request, env, url) {
  const path = url.pathname;
  if (!path.startsWith("/mobile/auth/")) return null;
  if (path === "/mobile/auth/start") {
    if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
    const config = githubConfig(env);
    if (!config.clientId || !config.clientSecret) return json({ error: "github_oauth_not_configured" }, 503);
    const appState = url.searchParams.get("state") || "";
    const challenge = url.searchParams.get("code_challenge") || "";
    const redirectUri = url.searchParams.get("redirect_uri") || "";
    if (!isOpaqueState(appState) || !isChallenge(challenge) || redirectUri !== MOBILE_REDIRECT_URI) {
      return json({ error: "invalid_mobile_auth_request" }, 400);
    }
    await ensureSchema(env.DB);
    const oauthState = randomToken(32);
    const now = Date.now();
    await env.DB.prepare("DELETE FROM mobile_auth_flows WHERE expires_at<?").bind(now).run();
    await env.DB.prepare("DELETE FROM mobile_auth_codes WHERE expires_at<?").bind(now).run();
    await env.DB.prepare(
      "INSERT INTO mobile_auth_flows(state_hash,app_state,code_challenge,redirect_uri,expires_at,created_at) VALUES(?,?,?,?,?,?)",
    ).bind(await sha256(oauthState), appState, challenge, redirectUri, now + FLOW_TTL_MS, now).run();
    const authorization = new URL(config.authorizeUrl);
    authorization.search = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.callbackUrl,
      response_type: "code",
      scope: "read:user",
      state: oauthState,
    }).toString();
    return redirect(authorization.toString(), [setCookie("zo", oauthState, 600)]);
  }
  if (path === "/mobile/auth/exchange") {
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
    let body;
    try {
      const raw = await request.text();
      if (new TextEncoder().encode(raw).byteLength > 4096) return json({ error: "request_too_large" }, 413);
      body = JSON.parse(raw);
    } catch {
      return json({ error: "invalid_json" }, 400);
    }
    const code = String(body?.code || "");
    const verifier = String(body?.code_verifier || "");
    const appState = String(body?.state || "");
    if (!/^[A-Za-z0-9_-]{40,128}$/.test(code) || !isVerifier(verifier) || !isOpaqueState(appState)) {
      return json({ error: "invalid_exchange_request" }, 400);
    }
    await ensureSchema(env.DB);
    const challenge = base64url(new Uint8Array(await crypto.subtle.digest(
      "SHA-256", new TextEncoder().encode(verifier),
    )));
    const now = Date.now();
    const authCode = await env.DB.prepare(
      "DELETE FROM mobile_auth_codes WHERE code_hash=? AND code_challenge=? AND app_state=? AND expires_at>? RETURNING uid,name",
    ).bind(await sha256(code), challenge, appState, now).first();
    if (!authCode?.uid) return json({ error: "invalid_or_expired_mobile_code" }, 401);
    const accessToken = randomToken(32);
    const tokenHash = await sha256(accessToken);
    const expiresAt = now + SESSION_TTL_MS;
    await env.DB.prepare(
      "INSERT INTO mobile_sessions(token_hash,uid,name,expires_at,created_at,revoked_at) VALUES(?,?,?,?,?,NULL)",
    ).bind(tokenHash, authCode.uid, authCode.name, expiresAt, now).run();
    await writeAuthAudit(env, authCode.uid, "mobile.session.created", { sessionType: "mobile", expiresAt }, now);
    return json({
      access_token: accessToken,
      token_type: "Bearer",
      expires_at: expiresAt,
      expires_in: Math.floor(SESSION_TTL_MS / 1000),
      user: { id: authCode.uid, name: authCode.name },
    }, 201);
  }
  if (path === "/mobile/auth/me") {
    if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
    const user = await mobileBearerSession(request, env);
    if (!user) return json({ error: "unauthorized" }, 401);
    return json({ user: { id: user.uid, name: user.name }, expires_at: user.expiresAt });
  }
  if (path === "/mobile/auth/revoke") {
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
    const raw = bearerToken(request);
    if (!raw) return json({ error: "unauthorized" }, 401);
    const user = await mobileBearerSession(request, env);
    if (!user) return json({ error: "unauthorized" }, 401);
    await ensureSchema(env.DB);
    const tokenHash = await sha256(raw);
    const revokedAt = Date.now();
    const result = await env.DB.prepare(
      "UPDATE mobile_sessions SET revoked_at=? WHERE token_hash=? AND revoked_at IS NULL",
    ).bind(revokedAt, tokenHash).run();
    if (result?.meta?.changes) await writeAuthAudit(env, user.uid, "mobile.session.revoked", { sessionType: "mobile" }, revokedAt);
    return new Response(null, {
      status: result?.meta?.changes ? 204 : 401,
      headers: { "cache-control": "no-store" },
    });
  }
  return json({ error: "not_found" }, 404);
}

export async function completeMobileOAuth(request, env, url) {
  if (!url.searchParams.has("state")) return null;
  const state = url.searchParams.get("state") || "";
  if (!isOpaqueState(state)) return null;
  try { await ensureSchema(env.DB); } catch { return null; }
  const now = Date.now();
  let flow;
  try {
    flow = await env.DB.prepare(
      "SELECT app_state,code_challenge,redirect_uri,expires_at FROM mobile_auth_flows WHERE state_hash=? AND expires_at>?",
    ).bind(await sha256(state), now).first();
  } catch {
    return null;
  }
  if (!flow) return null;
  if (cookie(request, "zo") !== state) {
    await env.DB.prepare("DELETE FROM mobile_auth_flows WHERE state_hash=?").bind(await sha256(state)).run();
    return json({ error: "oauth_state_mismatch" }, 400);
  }
  const deepLink = new URL(flow.redirect_uri);
  deepLink.searchParams.set("state", flow.app_state);
  if (url.searchParams.has("error")) {
    await env.DB.prepare("DELETE FROM mobile_auth_flows WHERE state_hash=?").bind(await sha256(state)).run();
    deepLink.searchParams.set("error", "authorization_denied");
    return redirect(deepLink.toString(), [setCookie("zo", "", 0)]);
  }
  const code = url.searchParams.get("code") || "";
  if (!code) {
    await env.DB.prepare("DELETE FROM mobile_auth_flows WHERE state_hash=?").bind(await sha256(state)).run();
    deepLink.searchParams.set("error", "missing_code");
    return redirect(deepLink.toString(), [setCookie("zo", "", 0)]);
  }
  const config = githubConfig(env);
  let tokenResponse, token;
  try {
    tokenResponse = await fetch(config.tokenUrl, {
      method: "POST",
      headers: { accept: "application/json" },
      body: new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        redirect_uri: config.callbackUrl,
        grant_type: "authorization_code",
      }),
    });
    token = await tokenResponse.json();
  } catch {
    await env.DB.prepare("DELETE FROM mobile_auth_flows WHERE state_hash=?").bind(await sha256(state)).run();
    deepLink.searchParams.set("error", "token_exchange_failed");
    return redirect(deepLink.toString(), [setCookie("zo", "", 0)]);
  }
  if (!tokenResponse.ok || !token?.access_token) {
    await env.DB.prepare("DELETE FROM mobile_auth_flows WHERE state_hash=?").bind(await sha256(state)).run();
    deepLink.searchParams.set("error", "token_exchange_failed");
    return redirect(deepLink.toString(), [setCookie("zo", "", 0)]);
  }
  let profileResponse, profile;
  try {
    profileResponse = await fetch(config.userUrl, {
      headers: { authorization: "Bearer " + token.access_token, "user-agent": "ZMILI-Mobile" },
    });
    profile = await profileResponse.json();
  } catch {
    await env.DB.prepare("DELETE FROM mobile_auth_flows WHERE state_hash=?").bind(await sha256(state)).run();
    deepLink.searchParams.set("error", "profile_lookup_failed");
    return redirect(deepLink.toString(), [setCookie("zo", "", 0)]);
  }
  if (!profileResponse.ok || !profile?.id) {
    await env.DB.prepare("DELETE FROM mobile_auth_flows WHERE state_hash=?").bind(await sha256(state)).run();
    deepLink.searchParams.set("error", "profile_lookup_failed");
    return redirect(deepLink.toString(), [setCookie("zo", "", 0)]);
  }
  const oneTimeCode = randomToken(32);
  const expiresAt = Date.now() + CODE_TTL_MS;
  await env.DB.prepare(
    "INSERT INTO mobile_auth_codes(code_hash,uid,name,code_challenge,app_state,expires_at,created_at) VALUES(?,?,?,?,?,?,?)",
  ).bind(
    await sha256(oneTimeCode),
    "github:" + profile.id,
    String(profile.login || profile.id),
    flow.code_challenge,
    flow.app_state,
    expiresAt,
    Date.now(),
  ).run();
  await env.DB.prepare("DELETE FROM mobile_auth_flows WHERE state_hash=?").bind(await sha256(state)).run();
  deepLink.searchParams.set("code", oneTimeCode);
  return redirect(deepLink.toString(), [setCookie("zo", "", 0)]);
}

function bearerToken(request) {
  const match = (request.headers.get("authorization") || "").match(/^Bearer\s+([A-Za-z0-9_-]{40,128})$/i);
  return match?.[1] || null;
}

export async function mobileBearerSession(request, env) {
  const token = bearerToken(request);
  if (!token) return null;
  try { await ensureSchema(env.DB); } catch { return null; }
  const row = await env.DB.prepare(
    "SELECT uid,name,expires_at FROM mobile_sessions WHERE token_hash=? AND expires_at>? AND revoked_at IS NULL",
  ).bind(await sha256(token), Date.now()).first();
  return row?.uid ? { uid: row.uid, name: row.name, expiresAt: row.expires_at, authType: "mobile" } : null;
}

export async function isTrustedMutation(request, env, url) {
  const origin = request.headers.get("origin");
  if (origin && origin !== "null") return origin === url.origin;
  if (!bearerToken(request)) return false;
  return !!(await mobileBearerSession(request, env));
}
