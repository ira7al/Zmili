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
  const redirectUri = Linking.createURL("auth/callback");
  if (redirectUri !== "zmili://auth/callback") {
    throw new Error("رابط العودة للتطبيق غير مضبوط. أعد بناء تطبيق Zmili.");
  }

  const start = new URL(API_ORIGIN + "/mobile/auth/start");
  start.searchParams.set("state", state);
  start.searchParams.set("code_challenge", challenge);
  start.searchParams.set("redirect_uri", redirectUri);

  const result = await WebBrowser.openAuthSessionAsync(start.toString(), redirectUri);
  if (result.type !== "success" || !result.url) {
    throw new Error(result.type === "cancel" ? "تم إلغاء تسجيل الدخول." : "لم تكتمل جلسة تسجيل الدخول.");
  }

  const callback = new URL(result.url);
  if (callback.protocol !== "zmili:" || callback.hostname !== "auth" || callback.pathname !== "/callback") {
    throw new Error("رابط العودة للتطبيق غير صالح.");
  }
  if (callback.searchParams.get("state") !== state) {
    throw new Error("فشل التحقق من حالة تسجيل الدخول.");
  }
  const code = callback.searchParams.get("code");
  if (!code || callback.searchParams.has("error")) {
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

  await saveAccessToken(payload.access_token);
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
  try {
    if (token) {
      await fetch(API_ORIGIN + "/mobile/auth/revoke", {
        method: "POST",
        headers: { authorization: "Bearer " + token },
      });
    }
  } finally {
    await clearAccessToken();
  }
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
