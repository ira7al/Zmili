import * as Crypto from "expo-crypto";
import * as Linking from "expo-linking";
import * as SecureStore from "expo-secure-store";
import * as WebBrowser from "expo-web-browser";

export const API_ORIGIN = "https://zmili.irahal.online";
const TOKEN_KEY = "zmili.mobile.session.v1";

export type MobileUser = { id: string; name: string };
export type MobileSession = { user: MobileUser; expires_at: number };

function base64Url(value: string): string {
  return value.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function pkceChallenge(verifier: string): Promise<string> {
  const digest = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    verifier,
    { encoding: Crypto.CryptoEncoding.BASE64 },
  );
  return base64Url(digest);
}

async function readToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function saveAccessToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearAccessToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function signInWithGitHub(): Promise<MobileSession> {
  const verifier = Crypto.randomUUID().replace(/-/g, "") + Crypto.randomUUID().replace(/-/g, "");
  const state = Crypto.randomUUID().replace(/-/g, "") + Crypto.randomUUID().replace(/-/g, "");
  const challenge = await pkceChallenge(verifier);
  const redirectUri = "zmili://auth/callback";

  const query = new URLSearchParams({ state, code_challenge: challenge, redirect_uri: redirectUri });
  const startUrl = API_ORIGIN + "/mobile/auth/start?" + query.toString();

  const result = await WebBrowser.openAuthSessionAsync(startUrl, redirectUri);
  if (result.type !== "success" || !result.url) {
    throw new Error(result.type === "cancel" ? "تم إلغاء تسجيل الدخول." : "لم تكتمل جلسة تسجيل الدخول.");
  }

  const callback = Linking.parse(result.url);
  const callbackPath = String(callback.path || "").replace(/^\/+/, "");
  const callbackParams = callback.queryParams || {};
  const returnedState = callbackParams.state;
  const codeValue = callbackParams.code;
  if (callback.scheme !== "zmili" || callback.hostname !== "auth" || callbackPath !== "callback") {
    throw new Error("رابط العودة للتطبيق غير صالح.");
  }
  if (returnedState !== state) {
    throw new Error("فشل التحقق من حالة تسجيل الدخول.");
  }
  const code = typeof codeValue === "string" ? codeValue : null;
  if (!code || callbackParams.error) {
    throw new Error("تعذر إكمال تسجيل الدخول عبر GitHub.");
  }

  const response = await fetch(API_ORIGIN + "/mobile/auth/exchange", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ code, code_verifier: verifier, state }),
  });
  const payload = await response.json();
  if (!response.ok || typeof payload.access_token !== "string") {
    throw new Error(payload.error || "تعذر إنشاء جلسة آمنة للتطبيق.");
  }

  try {
    await saveAccessToken(payload.access_token);
  } catch {
    await fetch(API_ORIGIN + "/mobile/auth/revoke", {
      method: "POST",
      headers: { authorization: "Bearer " + payload.access_token },
    }).catch(() => undefined);
    throw new Error("تعذر حفظ الجلسة الآمنة على الجهاز.");
  }
  return {
    user: payload.user as MobileUser,
    expires_at: Number(payload.expires_at),
  };
}

export async function restoreSession(): Promise<MobileSession | null> {
  const token = await readToken();
  if (!token) return null;
  const response = await fetch(API_ORIGIN + "/mobile/auth/me", {
    headers: { authorization: "Bearer " + token, accept: "application/json" },
  });
  if (!response.ok) {
    await clearAccessToken();
    return null;
  }
  const payload = await response.json();
  return { user: payload.user as MobileUser, expires_at: Number(payload.expires_at) };
}

export async function signOut(): Promise<void> {
  const token = await readToken();
  if (!token) return;
  const response = await fetch(API_ORIGIN + "/mobile/auth/revoke", {
    method: "POST",
    headers: { authorization: "Bearer " + token },
  });
  if (!response.ok && response.status !== 401) throw new Error("session_revocation_unconfirmed");
  await clearAccessToken();
}

export async function apiGet<T>(path: string): Promise<T> {
  const token = await readToken();
  if (!token) throw new Error("سجّل الدخول أولاً.");
  const response = await fetch(API_ORIGIN + path, {
    headers: { authorization: "Bearer " + token, accept: "application/json" },
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "تعذر تحميل البيانات.");
  return payload as T;
}
