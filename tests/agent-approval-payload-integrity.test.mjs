import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { decideAgentApproval } from "../agent-runtime.js";

const userId = "github:360656783";
const approvalId = "00000000-0000-4000-8000-000000000055";
const runId = "00000000-0000-4000-8000-000000000066";

function makeDb({ toolName = "memory.save", payload, payloadHash } = {}) {
  const calls = [];
  const serialized = payload ?? JSON.stringify({ note: "معلومة آمنة" });
  const approval = {
    approval_id: approvalId,
    user_id: userId,
    run_id: runId,
    tool_name: toolName,
    payload_json: serialized,
    payload_hash: payloadHash ?? createHash("sha256").update(serialized).digest("hex"),
    status: "pending",
    expires_at: Date.now() + 60_000,
  };

  return {
    calls,
    prepare(sql) {
      let params = [];
      return {
        sql,
        bind(...values) { params = values; return this; },
        async run() {
          calls.push({ method: "run", sql, params });
          return { meta: { changes: 0 } };
        },
        async first() {
          calls.push({ method: "first", sql, params });
          if (sql.includes("SELECT * FROM agent_approvals")) return approval;
          if (sql.includes("SELECT status,cancel_requested FROM agent_runs")) {
            return { status: "waiting_approval", cancel_requested: 0 };
          }
          return null;
        },
        async all() { return { results: [] }; },
      };
    },
    async batch(statements) {
      calls.push({ method: "batch", statements });
      throw new Error("Unexpected write batch for an invalid approval payload");
    },
  };
}

const invalidCases = [
  {
    name: "rejects a payload whose stored hash no longer matches",
    make: () => makeDb({ payloadHash: "0".repeat(64) }),
    expected: "فشل التحقق من سلامة الإجراء",
  },
  {
    name: "rejects a validly hashed payload for an unapproved tool",
    make: () => makeDb({ toolName: "repo.delete" }),
    expected: "فشل التحقق من سلامة الإجراء",
  },
  {
    name: "rejects malformed JSON even when its hash matches",
    make: () => makeDb({ payload: "{not-json" }),
    expected: "بيانات غير صالحة",
  },
  {
    name: "rejects unsafe memory content even when its hash matches",
    make: () => makeDb({ payload: JSON.stringify({ note: "password: do-not-store" }) }),
    expected: "الملاحظة غير صالحة",
  },
];

for (const scenario of invalidCases) {
  test(scenario.name, async () => {
    const DB = scenario.make();
    const result = await decideAgentApproval({ DB }, userId, approvalId, "approve");

    assert.deepEqual(result, { ok: false, error: scenario.expected });
    assert.equal(DB.calls.some((call) => call.method === "batch"), false);
    assert.equal(
      DB.calls.some((call) => call.method === "run" && /UPDATE agent_approvals|INSERT INTO memories|UPDATE agent_runs|INSERT INTO audit_events/.test(call.sql)),
      false,
      "invalid payloads must not reach approval, memory, run, or audit writes",
    );
  });
}
