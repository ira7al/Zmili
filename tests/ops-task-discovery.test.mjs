import test from "node:test";
import assert from "node:assert/strict";
import { buildOpsTaskCandidates } from "../ops-task-discovery.js";

test("README unchecked items become prioritized proposed tasks",()=>{
 const tasks=buildOpsTaskCandidates("# Roadmap\n- [ ] Add search to memory\n- [ ] P0 security tenant isolation\n- [x] Already shipped");
 assert.equal(tasks.length,2);
 assert.equal(tasks[0].priority,"P0");
 assert.equal(tasks[0].source,"README.md");
 assert.equal(tasks[0].status,"proposed");
 assert.deepEqual(tasks[0].filesAffected,[]);
 assert.ok(tasks[0].plan.length>=3);
});
test("open GitHub issues become tasks and pull requests/closed issues are ignored",()=>{
 const tasks=buildOpsTaskCandidates("",[
  {number:12,state:"open",title:"P1 Telegram retry",body:"Replay-safe retry",html_url:"https://github.com/ira7al/Zmili/issues/12",labels:[{name:"bug"}],assignee:{login:"owner"}},
  {number:13,state:"closed",title:"Closed issue"},
  {number:14,state:"open",title:"PR item",pull_request:{url:"https://api.github.com/pulls/14"}}
 ]);
 assert.equal(tasks.length,1);
 assert.equal(tasks[0].id,"issue:12");
 assert.equal(tasks[0].priority,"P1");
 assert.equal(tasks[0].assignee,"owner");
 assert.equal(tasks[0].sourceUrl,"https://github.com/ira7al/Zmili/issues/12");
 assert.equal(tasks[0].prUrl,null);
});
test("task extraction handles empty or untrusted source data",()=>{
 const tasks=buildOpsTaskCandidates(null,[null,{}, {number:1,state:"open",title:"<script>alert(1)</script>"}]);
 assert.equal(tasks.length,1);
 assert.equal(tasks[0].title,"<script>alert(1)</script>");
});

test("README, changelog and TODO/FIXME documents are all normalized as task sources",()=>{
 const tasks=buildOpsTaskCandidates("",[],[
  {path:"README.md",content:"# Roadmap\\n- [ ] Add search"},
  {path:"docs/CHANGELOG.md",content:"TODO: document rollback"},
  {path:"docs/TODO.md",content:"FIXME: isolate user sessions"}
 ]);
 assert.equal(tasks.length,3);
 assert.deepEqual(new Set(tasks.map(x=>x.source)),new Set(["README.md","CHANGELOG","TODO/FIXME"]));
 assert.ok(tasks.every(x=>x.sourceUrl.startsWith("https://github.com/ira7al/Zmili/blob/main/")));
 assert.ok(tasks.every(x=>x.sourceId.includes(":")));
});
