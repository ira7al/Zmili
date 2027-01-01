import test from "node:test";
import assert from "node:assert/strict";
import { durableRetryDelay, enqueueDurableTask, claimNextDurableTask, saveDurableCheckpoint, completeDurableTask, failDurableTask, recoverExpiredDurableTasks, cancelDurableTask, deferDurableTask } from "../durable-execution.js";

function fakeDb() {
  const tasks = new Map(), events = [], dead = new Map();
  return {
    tasks, events, dead,
    prepare(sql) {
      let p = [];
      const api = {
        bind(...values) { p = values; return api; },
        async run() {
          if (sql.startsWith("INSERT OR IGNORE INTO durable_tasks")) {
            const key = p[1] + "|" + p[4];
            if ([...tasks.values()].some(t => t.user_id + "|" + t.idempotency_key === key)) return { meta: { changes: 0 } };
            tasks.set(p[0], { task_id:p[0], user_id:p[1], task_type:p[2], payload_json:p[3], idempotency_key:p[4], status:"queued", stage:"queued", checkpoint_json:"{}", retry_count:0, max_retries:p[5], available_at:p[6], created_at:p[7], updated_at:p[8] });
            return { meta: { changes: 1 } };
          }
          if (sql.startsWith("UPDATE durable_tasks SET stage=")) {
            const t=tasks.get(p[4]); if(t&&t.status==="running"&&t.lease_owner===p[5]&&t.lease_expires_at>p[6]) { t.stage=p[0];t.checkpoint_json=p[1];t.lease_expires_at=p[2];t.updated_at=p[3];return{meta:{changes:1}}; }
            return {meta:{changes:0}};
          }
          if (sql.startsWith("UPDATE durable_tasks SET status='succeeded'")) {
            const t=tasks.get(p[3]);if(t&&t.status==="running"&&t.lease_owner===p[4]&&t.lease_expires_at>p[5]){t.status="succeeded";t.stage="completed";t.result_json=p[0];t.completed_at=p[1];t.updated_at=p[2];t.lease_owner=null;t.lease_expires_at=null;return{meta:{changes:1}}}return{meta:{changes:0}};
          }
          if (sql.startsWith("UPDATE durable_tasks SET status=?,retry_count=")) {
            const t=tasks.get(p[5]);if(t&&t.status==="running"&&t.lease_owner===p[6]&&t.lease_expires_at>p[7]){Object.assign(t,{status:p[0],retry_count:p[1],available_at:p[2],lease_owner:null,lease_expires_at:null,last_error:p[3],updated_at:p[4]});return{meta:{changes:1}}}return{meta:{changes:0}};
          }
          if (sql.startsWith("INSERT OR REPLACE INTO durable_task_dead_letters")) { dead.set(p[p.length-1],p);return{meta:{changes:1}}; }
          if (sql.startsWith("INSERT INTO durable_task_events")) { events.push({task_id:p[1],user_id:p[2],type:p[3]});return{meta:{changes:1}}; }
          if (sql.startsWith("UPDATE durable_tasks SET status='retry_wait',stage=")) { const t=tasks.get(p[3]);if(t&&t.status==="running"&&t.lease_owner===p[4]&&t.lease_expires_at>p[5]){Object.assign(t,{status:"retry_wait",stage:p[0],available_at:p[1],lease_owner:null,lease_expires_at:null,updated_at:p[2]});return{meta:{changes:1}}}return{meta:{changes:0}}; }
          if (sql.startsWith("UPDATE durable_tasks SET status='cancelled'")) { const t=tasks.get(p[1]);if(t&&t.user_id===p[2]&&["queued","retry_wait","running"].includes(t.status)){t.status="cancelled";return{meta:{changes:1}}}return{meta:{changes:0}}; }
          return { meta: { changes: 0 } };
        },
        async first() {
          if (sql.includes("UPDATE durable_tasks SET status=")) {
            const candidate=[...tasks.values()].filter(x=>["queued","retry_wait"].includes(x.status)&&x.available_at<=p[3]).sort((a,b)=>a.available_at-b.available_at||a.created_at-b.created_at)[0];
            if(!candidate)return null;
            Object.assign(candidate,{status:"running",lease_owner:p[0],lease_expires_at:p[1],updated_at:p[2],stage:candidate.stage==="queued"?"claimed":candidate.stage});
            return candidate;
          }
          if (sql.includes("WHERE user_id=? AND idempotency_key=?")) return [...tasks.values()].find(t=>t.user_id===p[0]&&t.idempotency_key===p[1])||null;
          if (sql.includes("FROM durable_tasks WHERE task_id=? AND status='running'")) { const t=tasks.get(p[0]);return t&&t.status==="running"&&t.lease_owner===p[1]&&t.lease_expires_at>p[2]?t:null; }
          if (sql.includes("SELECT user_id FROM durable_tasks")) { const t=tasks.get(p[0]);return t?{user_id:t.user_id}:null; }
          return null;
        },
        async all() {
          if (sql.startsWith("UPDATE durable_tasks SET status=CASE")) {
            const expired=[...tasks.values()].filter(x=>x.status==="running"&&x.lease_expires_at<=p[2]);
            for(const x of expired){x.retry_count++;x.status=x.retry_count>x.max_retries?"dead_letter":"retry_wait";x.available_at=p[0];x.lease_owner=null;x.lease_expires_at=null;x.last_error="worker_lease_expired";x.updated_at=p[1];}
            return {results:expired};
          }
          if (sql.startsWith("SELECT task_id AS taskId")) return { results:[...tasks.values()].filter(x=>x.user_id===p[0]).sort((a,b)=>b.created_at-a.created_at).slice(0,p[1]).map(x=>({taskId:x.task_id,taskType:x.task_type,status:x.status,stage:x.stage,result:x.result_json?JSON.parse(x.result_json):null})) };
          return { results: [] };
        }
      };
      return api;
    },
    async batch() { return []; }
  };
}

test("retry backoff doubles and is capped", () => {
  assert.equal(durableRetryDelay(0,100),100);
  assert.equal(durableRetryDelay(1,100),200);
  assert.equal(durableRetryDelay(8,100,500),500);
});

test("enqueue is owner-scoped and idempotent", async () => {
  const db=fakeDb();
  const a=await enqueueDurableTask(db,{userId:"alice",taskType:"agent.run",payload:{goal:"hello"},idempotencyKey:"request-1",availableAt:100});
  const duplicate=await enqueueDurableTask(db,{userId:"alice",taskType:"agent.run",payload:{goal:"changed"},idempotencyKey:"request-1",availableAt:100});
  const other=await enqueueDurableTask(db,{userId:"bob",taskType:"agent.run",payload:{goal:"hello"},idempotencyKey:"request-1",availableAt:100});
  assert.equal(a.created,true);assert.equal(duplicate.created,false);assert.equal(other.created,true);
  assert.equal(db.tasks.size,2);
});

test("a claimed task can checkpoint and complete only under its lease", async () => {
  const db=fakeDb();
  const queued=await enqueueDurableTask(db,{userId:"alice",taskType:"agent.run",payload:{goal:"hello"},idempotencyKey:"r1",availableAt:1});
  const task=db.tasks.get(queued.task.task_id);Object.assign(task,{status:"running",lease_owner:"worker-a",lease_expires_at:5000});
  assert.equal((await saveDurableCheckpoint(db,{taskId:task.task_id,workerId:"worker-a",stage:"plan",checkpoint:{step:2},now:1000})).ok,true);
  assert.equal((await saveDurableCheckpoint(db,{taskId:task.task_id,workerId:"worker-b",stage:"bad",checkpoint:{},now:1000})).error,"lease_lost");
  assert.equal((await completeDurableTask(db,{taskId:task.task_id,workerId:"worker-a",result:{ok:true},now:1000})).status,"succeeded");
});

test("failed tasks enter bounded retry and redact bearer secrets", async () => {
  const db=fakeDb();
  const q=await enqueueDurableTask(db,{userId:"alice",taskType:"agent.run",payload:{},idempotencyKey:"r2",maxRetries:1,availableAt:1});
  const t=db.tasks.get(q.task.task_id),now=Date.now();Object.assign(t,{status:"running",lease_owner:"worker",lease_expires_at:now+10000});
  const retry=await failDurableTask(db,{taskId:t.task_id,workerId:"worker",error:"Bearer secret-token",now:now+100});
  assert.equal(retry.status,"retry_wait");assert.equal(t.last_error,"Bearer [REDACTED]");
  Object.assign(t,{status:"running",lease_owner:"worker",lease_expires_at:now+20000});
  const dead=await failDurableTask(db,{taskId:t.task_id,workerId:"worker",error:"permanent",now:now+200});
  assert.equal(dead.status,"dead_letter");assert.equal(db.dead.has(t.task_id),true);
});

test("cancel is owner-scoped", async () => {
  const db=fakeDb();
  const q=await enqueueDurableTask(db,{userId:"alice",taskType:"agent.run",payload:{},idempotencyKey:"r3"});
  assert.equal((await cancelDurableTask(db,"bob",q.task.task_id,1)).ok,false);
  assert.equal((await cancelDurableTask(db,"alice",q.task.task_id,1)).ok,true);
});


test("claim uses an exclusive worker lease and supports due tasks only", async () => {
  const db=fakeDb();
  const now=Date.now()+1000;
  const q=await enqueueDurableTask(db,{userId:"alice",taskType:"agent.run",payload:{},idempotencyKey:"claim",availableAt:now});
  const claimed=await claimNextDurableTask(db,"worker-a",{now:now+10,leaseMs:10000});
  assert.equal(claimed.task_id,q.task.task_id);
  assert.equal(claimed.lease_expires_at,now+10010);
  assert.equal(await claimNextDurableTask(db,"worker-b",{now:now+11}),null);
});

test("expired worker leases are recovered and exhausted work is dead-lettered", async () => {
  const db=fakeDb();
  const q=await enqueueDurableTask(db,{userId:"alice",taskType:"agent.run",payload:{},idempotencyKey:"recover",maxRetries:0});
  const task=db.tasks.get(q.task.task_id);
  Object.assign(task,{status:"running",lease_owner:"crashed-worker",lease_expires_at:50});
  const recovered=await recoverExpiredDurableTasks(db,100);
  assert.deepEqual(recovered,{recovered:1,deadLettered:1});
  assert.equal(task.status,"dead_letter");
  assert.equal(db.events.some(x=>x.type==="task.dead_lettered"),true);
});

test("durable queue refuses credentials and oversized payloads", async () => {
  const db=fakeDb();
  await assert.rejects(
    enqueueDurableTask(db,{userId:"alice",taskType:"agent.run",payload:{api_key:"never-store-this"},idempotencyKey:"secret"}),
    /sensitive material/
  );
  await assert.rejects(
    enqueueDurableTask(db,{userId:"alice",taskType:"agent.run",payload:{text:"x".repeat(33000)},idempotencyKey:"oversized"}),
    /too large/
  );
});

test("approval deferral releases the lease without consuming retries", async () => {
  const db=fakeDb();
  const q=await enqueueDurableTask(db,{userId:"alice",taskType:"agent.run",payload:{},idempotencyKey:"approval-defer"});
  const task=db.tasks.get(q.task.task_id),now=Date.now();
  Object.assign(task,{status:"running",lease_owner:"worker",lease_expires_at:now+10000,retry_count:2});
  const result=await deferDurableTask(db,{taskId:task.task_id,workerId:"worker",stage:"waiting_approval",availableAt:now+60000,now});
  assert.equal(result.ok,true);
  assert.equal(task.status,"retry_wait");
  assert.equal(task.stage,"waiting_approval");
  assert.equal(task.retry_count,2);
  assert.equal(task.lease_owner,null);
});

test("task listing returns stored result and never crosses user boundaries", async () => {
  const db=fakeDb();
  const own=await enqueueDurableTask(db,{userId:"alice",taskType:"agent.run",payload:{},idempotencyKey:"result-visible"});
  const other=await enqueueDurableTask(db,{userId:"bob",taskType:"agent.run",payload:{},idempotencyKey:"other-user"});
  const ownTask=db.tasks.get(own.task.task_id),otherTask=db.tasks.get(other.task.task_id);
  ownTask.status="succeeded";ownTask.result_json=JSON.stringify({answer:"done"});
  otherTask.status="succeeded";otherTask.result_json=JSON.stringify({answer:"private"});
  const rows=await (await import("../durable-execution.js")).listDurableTasks(db,"alice");
  assert.equal(rows.length,1);
  assert.deepEqual(rows[0].result,{answer:"done"});
});
