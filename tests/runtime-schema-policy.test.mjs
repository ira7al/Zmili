import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("request-path agent and operations modules do not execute schema DDL", async () => {
  for (const path of ["agent-runtime.js","ops-task-store.js","ops-task-approvals.js","mobile-auth.js","workflow-drafts.js","team-orchestrator.js","ops-plan-execution.js","mission-control.js","ops-manager.js","ops-scheduled-discovery.js","worker.js"]) {
    const source=await readFile(new URL("../"+path,import.meta.url),"utf8");
    assert.doesNotMatch(source,/CREATE\s+(?:TABLE|INDEX)\s+(?:IF\s+NOT\s+EXISTS\s+)?/i,path+" must use pre-provisioned migrations");
  }
});

test("durable execution module exposes persistent recovery primitives", async () => {
  const source=await readFile(new URL("../durable-execution.js",import.meta.url),"utf8");
  for (const symbol of ["enqueueDurableTask","claimNextDurableTask","saveDurableCheckpoint","completeDurableTask","failDurableTask","recoverExpiredDurableTasks","cancelDurableTask","listDurableTasks"]) {
    assert.match(source,new RegExp("export async function "+symbol));
  }
});
