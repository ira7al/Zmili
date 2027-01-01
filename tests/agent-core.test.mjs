import test from "node:test";
import assert from "node:assert/strict";
import { runAgentLoop } from "../agent-core.js";

test("completes a direct response without calling tools", async () => {
  const events = [];
  const result = await runAgentLoop({
    runId: "run-1",
    userId: "user-1",
    goal: "Say hello",
    model: async () => ({ type: "final", content: "Hello" }),
    persist: async (event) => events.push(event.type),
  });
  assert.equal(result.status, "completed");
  assert.equal(result.answer, "Hello");
  assert.ok(events.includes("run.completed"));
});

test("executes an authorized tool and feeds its result back to the model", async () => {
  const events = [];
  let calls = 0;
  const proposals = [
    { type: "tool_call", tool: "lookup", input: { key: "value" } },
    { type: "final", content: "Verified" },
  ];
  const result = await runAgentLoop({
    runId: "run-2",
    userId: "user-1",
    goal: "Look up a value",
    model: async ({ history }) => {
      calls += 1;
      if (calls === 2) assert.equal(history[0].output.value, 42);
      return proposals.shift();
    },
    tools: [{
      name: "lookup",
      description: "Read a value",
      risk: "read",
      validateInput: async (input) => typeof input.key === "string",
      idempotent: true,
      execute: async ({ idempotencyKey }) => {
        assert.equal(idempotencyKey, "run-2:0:lookup");
        return { value: 42 };
      },
    }],
    authorize: async () => ({ allowed: true }),
    persist: async (event) => events.push(event.type),
  });
  assert.equal(result.status, "completed");
  assert.equal(result.steps, 1);
  assert.ok(events.includes("tool.completed"));
});

test("does not execute a tool while approval is pending", async () => {
  let executed = false;
  const result = await runAgentLoop({
    runId: "run-3",
    userId: "user-1",
    goal: "Send a message",
    model: async () => ({ type: "tool_call", tool: "send", input: { text: "hello" } }),
    tools: [{ name: "send", risk: "external_write", validateInput: async () => true, execute: async () => { executed = true; } }],
    authorize: async () => ({ allowed: false, requiresApproval: true, approvalId: "approval-9" }),
  });
  assert.equal(result.status, "waiting_approval");
  assert.equal(result.approvalId, "approval-9");
  assert.equal(executed, false);
});

test("blocks unknown tools and denied permissions", async () => {
  const unknown = await runAgentLoop({
    runId: "run-4",
    userId: "user-1",
    goal: "Use an unknown tool",
    model: async () => ({ type: "tool_call", tool: "root_shell", input: {} }),
  });
  assert.equal(unknown.status, "blocked");
  assert.equal(unknown.reason, "unknown_tool");

  const denied = await runAgentLoop({
    runId: "run-5",
    userId: "user-1",
    goal: "Read a private file",
    model: async () => ({ type: "tool_call", tool: "read", input: {} }),
    tools: [{ name: "read", risk: "read", validateInput: async () => true, execute: async () => "secret" }],
    authorize: async () => ({ allowed: false, reason: "missing_scope" }),
  });
  assert.equal(denied.status, "blocked");
  assert.equal(denied.reason, "permission_denied");
});

test("retries only retryable failures from idempotent tools", async () => {
  let attempts = 0;
  const proposals = [
    { type: "tool_call", tool: "read", input: {} },
    { type: "final", content: "Recovered" },
  ];
  const result = await runAgentLoop({
    runId: "run-6",
    userId: "user-1",
    goal: "Read with retry",
    model: async () => proposals.shift(),
    tools: [{
      name: "read",
      risk: "read",
      validateInput: async () => true,
      idempotent: true,
      execute: async () => {
        attempts += 1;
        if (attempts === 1) {
          const error = new Error("temporary");
          error.retryable = true;
          throw error;
        }
        return { ok: true };
      },
    }],
    authorize: async () => ({ allowed: true }),
  });
  assert.equal(result.status, "completed");
  assert.equal(attempts, 2);
});

test("stops at the configured step limit", async () => {
  const result = await runAgentLoop({
    runId: "run-7",
    userId: "user-1",
    goal: "Keep working",
    maxSteps: 2,
    model: async () => ({ type: "tool_call", tool: "read", input: {} }),
    tools: [{ name: "read", risk: "read", validateInput: async () => true, idempotent: true, execute: async () => "ok" }],
    authorize: async () => ({ allowed: true }),
  });
  assert.equal(result.status, "max_steps_reached");
  assert.equal(result.steps, 2);
});

test("rejects incomplete inputs before starting", async () => {
  await assert.rejects(
    runAgentLoop({ runId: "run-8", userId: "user-1", goal: "", model: async () => ({ type: "final" }) }),
    /runId, userId and goal are required/,
  );
});

test("returns cancelled when the model aborts during a step",async()=>{
 const controller=new AbortController();
 const result=await runAgentLoop({runId:"cancel-1",userId:"u1",goal:"cancel",signal:controller.signal,model:async()=>{controller.abort();throw new Error("aborted")}});
 assert.equal(result.status,"cancelled");
});

test("cancels when the request signal aborts during a successful model call", async () => {
 const controller=new AbortController();
 const result=await runAgentLoop({runId:"cancel-success-1",userId:"user-1",goal:"cancel",signal:controller.signal,model:async()=>{controller.abort();return{type:"final",content:"must not complete"}}});
 assert.equal(result.status,"cancelled");
});


test("does not dispatch a proposed tool after cancellation is signalled", async () => {
  const controller = new AbortController();
  let executed = false;
  const result = await runAgentLoop({
    runId: "cancel-before-tool-1",
    userId: "user-1",
    goal: "Read a value",
    signal: controller.signal,
    model: async () => {
      controller.abort();
      return { type: "tool_call", tool: "lookup", input: {} };
    },
    tools: [{
      name: "lookup",
      risk: "read",
      validateInput: async () => true,
      execute: async () => { executed = true; return "unexpected"; },
    }],
    authorize: async () => ({ allowed: true }),
  });
  assert.equal(result.status, "cancelled");
  assert.equal(executed, false);
});

test("rejects invalid tool input before authorization or execution", async () => {
  let authorized = false;
  let executed = false;
  const result = await runAgentLoop({
    runId: "invalid-input-1",
    userId: "user-1",
    goal: "Read a value",
    model: async () => ({ type: "tool_call", tool: "lookup", input: { unexpected: true } }),
    tools: [{
      name: "lookup",
      risk: "read",
      validateInput: async (input) => Object.keys(input).length === 0,
      execute: async () => { executed = true; },
    }],
    authorize: async () => { authorized = true; return { allowed: true }; },
  });
  assert.equal(result.status, "failed");
  assert.equal(result.reason, "tool_input_rejected");
  assert.equal(authorized, false);
  assert.equal(executed, false);
});

test("authorization must explicitly allow a tool; truthy values are denied", async () => {
  let executed = false;
  const result = await runAgentLoop({
    runId: "strict-authorization-1",
    userId: "user-1",
    goal: "Read a value",
    model: async () => ({ type: "tool_call", tool: "lookup", input: {} }),
    tools: [{
      name: "lookup",
      risk: "read",
      validateInput: async () => true,
      execute: async () => { executed = true; },
    }],
    authorize: async () => ({ allowed: "true" }),
  });
  assert.equal(result.status, "blocked");
  assert.equal(result.reason, "permission_denied");
  assert.equal(executed, false);
});


test("rejects duplicate tool names before the model can dispatch either implementation", async () => {
  let modelCalls = 0;
  let executed = 0;
  await assert.rejects(runAgentLoop({
    runId: "registry-duplicate-1",
    userId: "user-1",
    goal: "Use a tool",
    model: async () => { modelCalls += 1; return { type: "tool_call", tool: "lookup", input: {} }; },
    tools: [
      { name: "lookup", risk: "read", validateInput: async () => true, execute: async () => { executed += 1; } },
      { name: "lookup", risk: "read", validateInput: async () => true, execute: async () => { executed += 1; } },
    ],
  }), /each tool needs a unique name and execute function/);
  assert.equal(modelCalls, 0);
  assert.equal(executed, 0);
});

test("rejects tools with unrecognized risk classes at registry construction", async () => {
  let modelCalls = 0;
  await assert.rejects(runAgentLoop({
    runId: "registry-risk-1",
    userId: "user-1",
    goal: "Use a tool",
    model: async () => { modelCalls += 1; return { type: "final", content: "done" }; },
    tools: [{ name: "unsafe", risk: "admin", validateInput: async () => true, execute: async () => "no" }],
  }), /each tool needs a unique name and execute function/);
  assert.equal(modelCalls, 0);
});

test("rejects tools without an input validator before model execution", async () => {
  let modelCalls = 0;
  await assert.rejects(runAgentLoop({
    runId: "registry-validator-1",
    userId: "user-1",
    goal: "Use a tool",
    model: async () => { modelCalls += 1; return { type: "final", content: "done" }; },
    tools: [{ name: "unvalidated", risk: "read", execute: async () => "no" }],
  }), /each tool needs a unique name and execute function/);
  assert.equal(modelCalls, 0);
});

test("approval requests stop execution and persist the approval boundary before returning", async () => {
  const events = [];
  let executed = false;
  const result = await runAgentLoop({
    runId: "registry-approval-1",
    userId: "user-1",
    goal: "Perform an external action",
    model: async () => ({ type: "tool_call", tool: "send", input: { target: "recipient", text: "hello" } }),
    tools: [{
      name: "send",
      risk: "external_write",
      validateInput: async (input) => input.target === "recipient" && input.text === "hello",
      execute: async () => { executed = true; },
    }],
    authorize: async ({ tool, input }) => {
      assert.equal(tool.risk, "external_write");
      assert.deepEqual(input, { target: "recipient", text: "hello" });
      return { allowed: false, requiresApproval: true, approvalId: "approval-bound-1" };
    },
    persist: async (event) => events.push(event.type),
  });
  assert.equal(result.status, "waiting_approval");
  assert.equal(result.approvalId, "approval-bound-1");
  assert.equal(executed, false);
  assert.ok(events.includes("tool.awaiting_approval"));
  assert.equal(events.at(-1), "run.finished");
});
