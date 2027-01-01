const ALLOWED_AUDIT_HOSTS = new Set([
  "zmili.irahal.online",
  "smart-agent-staging.ira9al.workers.dev",
]);

export function parseAllowedAuditBaseUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      !ALLOWED_AUDIT_HOSTS.has(url.hostname) ||
      url.username ||
      url.password ||
      (url.port && url.port !== "443") ||
      (url.pathname !== "/" && url.pathname !== "") ||
      url.search ||
      url.hash
    ) return null;
    return url.origin;
  } catch {
    return null;
  }
}
