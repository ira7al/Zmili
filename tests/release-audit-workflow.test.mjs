import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const workflow = readFileSync(new URL("../release-audit-workflow.js", import.meta.url), "utf8");
const worker = readFileSync(new URL("../worker.js", import.meta.url), "utf8");
const page = readFileSync(new URL("../upgrade.js", import.meta.url), "utf8");
const config = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
const workflowConfig = readFileSync(new URL("../wrangler.release-audit.jsonc", import.meta.url), "utf8");

test("release audit is owner-bound and only reads schema/config/public routes", () => {
  assert.match(workflow, /WorkflowEntrypoint/);
  assert.match(workflow, /requestedBy !== "github:" \+ ownerId/);
  assert.doesNotMatch(workflow, /retries:\s*\{\s*limit:\s*0/);
  assert.match(workflow, /inspect-d1-schema/);
  assert.match(workflow, /inspect-runtime-bindings/);
  assert.match(workflow, /probe-public-routes/);
  assert.match(workflow, /httpStatus:\s*response\.status/);
  assert.match(workflow, /parseAllowedAuditBaseUrl/);
  assert.match(workflow, /RELEASE_AUDIT_BASE_URL/);
  assert.match(workflow, /sqlite_master/);
  assert.doesNotMatch(workflow, /SELECT \* FROM (memories|sessions|tokens)/i);
  assert.match(workflow, /providers:/);
});

test("release audit uses the validated normalized origin before making probes", () => {
  assert.ok(workflow.includes("parseAllowedAuditBaseUrl(String(this.env.RELEASE_AUDIT_BASE_URL"));
  assert.ok(workflow.includes('if (!baseUrl) throw new Error("invalid_audit_base_url")'));
});

test("release audit checks that private routes reject unauthenticated requests", () => {
  assert.match(workflow, /probe-protected-routes/);
  for (const route of ["/memory/api", "/agent/runs", "/integrations/api", "/admin/api", "/repo/file?repo=ira7al%2FZmili&path=worker.js"]) {
    assert.ok(workflow.includes(route), "missing protected route probe: " + route);
  }
  assert.match(workflow, /expectedStatus:\s*401/);
  assert.match(workflow, /expectedStatus:\s*302/);
  assert.match(workflow, /protectedRoutes\.every\(x\s*=>\s*x\.ok\)/);
});

test("release audit endpoints require authenticated owner and workflow binding", () => {
  assert.match(worker, /\/upgrade\/health/);
  assert.match(worker, /canAccessRepository\(u,env,"ira7al\/Zmili"\)/);
  assert.match(worker, /RELEASE_AUDIT/);
  assert.doesNotMatch(worker, /cloudflare:workers/);
});

test("release audit button is separate from prompt handoff actions", () => {
  assert.match(page, /id="release-audit"/);
  assert.match(page, /فحص جاهزية الإصدار/);
  assert.match(page, /\/upgrade\/health/);
});

test("Wrangler declares the release audit workflow binding and keeps external limits on its defining Worker", () => {
  const caller = JSON.parse(config);
  const definition = JSON.parse(workflowConfig);
  assert.deepEqual(caller.workflows[0], {
    name: "zmili-release-audit",
    binding: "RELEASE_AUDIT",
    class_name: "ReleaseAuditWorkflow",
    script_name: "zmili-release-audit",
  });
  assert.equal(definition.exports.ReleaseAuditWorkflow.type, "workflow");
  assert.equal(definition.exports.ReleaseAuditWorkflow.name, "zmili-release-audit");
  assert.equal(definition.exports.ReleaseAuditWorkflow.limits.steps, 12);
  assert.equal(definition.exports.ReleaseAuditWorkflow.concurrency.limit, 2);
  assert.deepEqual(definition.exports.ReleaseAuditWorkflow.default_retention, {
    success_retention: "3 days",
    error_retention: "3 days",
  });
  assert.match(workflowConfig, /"RELEASE_AUDIT_BASE_URL"/);
});


test("release audit includes public application route probes and gates success on their status", () => {
  assert.match(workflow, /probe-app-routes/);
  for (const route of ["/login/github", "/callback/github", "/repo", "/integrations", "/permissions", "/about", "/chat", "/ai/status"]) {
    assert.ok(workflow.includes(route), "missing application route probe: " + route);
  }
  assert.match(workflow, /appRoutes\.every\(x\s*=>\s*x\.ok\)/);
});

test("production release audit Workflow persists invocation logs and sampled traces with query redaction", () => {
  const definition = JSON.parse(workflowConfig);
  assert.equal(definition.observability.enabled, true);
  assert.equal(definition.observability.redact_query_string, true);
  assert.equal(definition.observability.logs.enabled, true);
  assert.equal(definition.observability.logs.invocation_logs, true);
  assert.equal(definition.observability.logs.persist, true);
  assert.equal(definition.observability.logs.head_sampling_rate, 1);
  assert.equal(definition.observability.traces.enabled, true);
  assert.equal(definition.observability.traces.persist, true);
  assert.equal(definition.observability.traces.head_sampling_rate, 0.1);
});
