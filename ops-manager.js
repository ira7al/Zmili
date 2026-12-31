const BASE_URL = "https://zmili.irahal.online";
const ROUTES = [
  { name: "homepage", path: "/" },
  { name: "about", path: "/about" },
  { name: "pwa-manifest", path: "/manifest.webmanifest" }
];

function safeError(error) {
  return String(error?.message || error || "unknown_error").slice(0, 240);
}

export async function runOperationsCycle(env, options = {}) {
  if (!env?.DB) throw new TypeError("D1 binding required");
  const now = Number(options.scheduledTime) || Number(options.now) || Date.now();
  const fetchImpl = options.fetchImpl || fetch;

  await env.DB.prepare("CREATE TABLE IF NOT EXISTS ops_cycles (cycle_id TEXT PRIMARY KEY, status TEXT NOT NULL, checks_json TEXT NOT NULL, created_at INTEGER NOT NULL)").run();

  const checks = await Promise.all([
    (async () => {
      try {
        const row = await env.DB.prepare("SELECT 1 AS ok").first();
        if (Number(row?.ok) !== 1) throw new Error("d1_probe_failed");
        return { name: "d1", status: "ok" };
      } catch (error) {
        return { name: "d1", status: "error", error: safeError(error) };
      }
    })(),
    ...ROUTES.map(async route => {
      try {
        const response = await fetchImpl(new URL(route.path, BASE_URL), {
          method: "GET",
          headers: { "user-agent": "Zmili-Ops-Monitor/1.0" },
          redirect: "manual"
        });
        if (!response.ok) throw new Error(`http_${response.status}`);
        return { name: route.name, status: "ok", httpStatus: response.status };
      } catch (error) {
        return { name: route.name, status: "error", error: safeError(error) };
      }
    })
  ]);

  const status = checks.every(check => check.status === "ok") ? "healthy" : "degraded";
  const cycleId = String(now);
  await env.DB.prepare("INSERT OR IGNORE INTO ops_cycles(cycle_id,status,checks_json,created_at) VALUES(?,?,?,?)")
    .bind(cycleId, status, JSON.stringify(checks), now).run();
  return { cycleId, status, checks };
}
