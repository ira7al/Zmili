let Base = class {};
try {
  Base = (await import("cloudflare:workers")).WorkerEntrypoint;
} catch {
  // The Node test runner does not expose Cloudflare runtime modules.
}
export { Base as WorkerEntrypointBase };
