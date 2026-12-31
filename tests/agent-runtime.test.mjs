import test from "node:test";import assert from "node:assert/strict";import {parseAgentProposal, normalizeAgentMessages} from "../agent-runtime.js";
test("parses final model output",()=>assert.deepEqual(parseAgentProposal('{"type":"final","content":"done"}'),{type:"final",content:"done"}));
test("parses tool calls",()=>assert.deepEqual(parseAgentProposal('{"type":"tool_call","tool":"memory.search","input":{"query":"abc"}}'),{type:"tool_call",tool:"memory.search",input:{query:"abc"}}));
test("falls back safely for malformed output",()=>assert.deepEqual(parseAgentProposal("plain text"),{type:"final",content:"plain text"}));


import { isApprovalActionable, isToolEnabled } from "../agent-runtime.js";

test("disabled or missing registry tools are denied", () => {
  assert.equal(isToolEnabled({ enabled: 1 }), true);
  assert.equal(isToolEnabled({ enabled: 0 }), false);
  assert.equal(isToolEnabled(null), false);
  assert.equal(isToolEnabled(undefined), false);
});

test("approval is actionable only for a live waiting run", () => {
  const base = { approvalStatus: "pending", runStatus: "waiting_approval", cancelRequested: 0, expiresAt: 2000, now: 1000 };
  assert.equal(isApprovalActionable(base), true);
  assert.equal(isApprovalActionable({ ...base, runStatus: "cancelled" }), false);
  assert.equal(isApprovalActionable({ ...base, cancelRequested: 1 }), false);
  assert.equal(isApprovalActionable({ ...base, runStatus: "completed" }), false);
  assert.equal(isApprovalActionable({ ...base, approvalStatus: "approved" }), false);
  assert.equal(isApprovalActionable({ ...base, expiresAt: 999 }), false);
});


test("normalizes malformed agent message payloads safely",()=>{
 assert.deepEqual(normalizeAgentMessages(undefined),[]);
 assert.deepEqual(normalizeAgentMessages(null),[]);
 assert.deepEqual(normalizeAgentMessages({role:"user",content:"bad"}),[]);
 assert.deepEqual(normalizeAgentMessages([{role:"user",content:"hello"}]),[{role:"user",content:"hello"}]);
});
