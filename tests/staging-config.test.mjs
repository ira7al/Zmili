import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => JSON.parse(readFileSync(new URL("../" + path, import.meta.url), "utf8"));
const app = read("wrangler.staging.jsonc");
const audit = read("wrangler.release-audit-staging.jsonc");
const production = read("wrangler.jsonc");

test("staging Worker is isolated from production data and custom domains", () => {
  assert.equal(app.name, "smart-agent-staging");
  assert.equal(app.workers_dev, true);
  assert.equal(app.routes, undefined);
  assert.equal(app.triggers, undefined, "staging must not run production scheduled jobs");
  assert.equal(app.vars.AI_ROUTER_MODE, "mock");
  assert.equal(app.vars.AI_DATA_POLICY, "deny");
  assert.equal(app.vars.ZMILI_ENV, "staging");
  assert.equal(app.observability.enabled, false, "staging observability must remain disabled until separately approved");
  assert.equal(app.d1_databases[0].database_name, "smart-agent-staging");
  assert.notEqual(app.d1_databases[0].database_id, production.d1_databases[0].database_id);
  assert.equal(app.workflows[0].script_name, "zmili-release-audit-staging");
});

test("staging release-audit Workflow stays on the staging D1 and staging URL", () => {
  assert.equal(audit.name, "zmili-release-audit-staging");
  assert.equal(audit.vars.AI_ROUTER_MODE, "mock");
  assert.equal(audit.vars.AI_DATA_POLICY, "deny");
  assert.equal(audit.vars.RELEASE_AUDIT_BASE_URL, "https://smart-agent-staging.ira9al.workers.dev");
  assert.equal(audit.d1_databases[0].database_id, app.d1_databases[0].database_id);
  assert.notEqual(audit.d1_databases[0].database_id, production.d1_databases[0].database_id);
  assert.equal(audit.exports.ReleaseAuditWorkflow.name, "zmili-release-audit-staging");
});
