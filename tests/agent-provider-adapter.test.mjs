import assert from "node:assert/strict";
import test from "node:test";
import { bindAgentAsk } from "../agent-runtime.js";

test("bindAgentAsk supplies the environment before messages and max tokens", async()=>{
 const env={AI_ROUTER_MODE:"live"};
 const messages=[{role:"user",content:"hello"}];
 const calls=[];
 const ask=async(...args)=>{calls.push(args);return {response:"ok"};};
 const bound=bindAgentAsk(env,ask);
 const result=await bound(messages,321);
 assert.deepEqual(calls,[[env,messages,321]]);
 assert.deepEqual(result,{response:"ok"});
});

test("bindAgentAsk rejects a missing provider function",()=>{
 assert.throws(()=>bindAgentAsk({},null),/ask must be a function/);
});
