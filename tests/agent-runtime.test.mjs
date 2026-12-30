import test from "node:test";import assert from "node:assert/strict";import {parseAgentProposal} from "../agent-runtime.js";
test("parses final model output",()=>assert.deepEqual(parseAgentProposal('{"type":"final","content":"done"}'),{type:"final",content:"done"}));
test("parses tool calls",()=>assert.deepEqual(parseAgentProposal('{"type":"tool_call","tool":"memory.search","input":{"query":"abc"}}'),{type:"tool_call",tool:"memory.search",input:{query:"abc"}}));
test("falls back safely for malformed output",()=>assert.deepEqual(parseAgentProposal("plain text"),{type:"final",content:"plain text"}));
