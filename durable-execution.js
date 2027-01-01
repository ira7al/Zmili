const MAX_PAYLOAD_BYTES = 32_000;
const MAX_CHECKPOINT_BYTES = 16_000;
const MAX_LEASE_MS = 10 * 60_000;
const MAX_BACKOFF_MS = 60 * 60_000;

const SENSITIVE_KEY = /^(?:api[_-]?key|access[_-]?token|refresh[_-]?token|oauth[_-]?token|bot[_-]?token|client[_-]?secret|password|passwd|authorization|cookie|session|private[_-]?key|secret)$/i;
const SECRET_VALUE = /(?:Bearer\s+[A-Za-z0-9._~+\/-]{12,}|(?:gh[pousr]_|github_pat_|sk-|glpat-)[A-Za-z0-9_-]{12,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/i;
function containsSensitiveMaterial(value) {
  if (typeof value === "string") return SECRET_VALUE.test(value);
  if (Array.isArray(value)) return value.some(containsSensitiveMaterial);
  if (value && typeof value === "object") return Object.entries(value).some(([key, item]) => SENSITIVE_KEY.test(key) || containsSensitiveMaterial(item));
  return false;
}
const jsonObject = (value, maxBytes, label) => {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  if (containsSensitiveMaterial(source)) throw new TypeError(label + " contains sensitive material");
  const json = JSON.stringify(source);
  if (new TextEncoder().encode(json).length > maxBytes) throw new TypeError(label + " is too large");
  return json;
};
const bounded = (value, max) => String(value ?? "").trim().slice(0, max);
const safeError = value => bounded(value, 1000)
  .replace(/Bearer\s+\S+/gi, "Bearer [REDACTED]")
  .replace(/(?:gh[pousr]_|github_pat_|sk-|glpat-)[A-Za-z0-9_-]{12,}/g, "[REDACTED]")
  .replace(/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, "[REDACTED PRIVATE KEY]");

export function durableRetryDelay(retryCount, baseMs = 1000, maxMs = MAX_BACKOFF_MS) {
  const attempt = Math.max(0, Math.min(30, Math.floor(Number(retryCount) || 0)));
  return Math.min(maxMs, baseMs * (2 ** attempt));
}

function assertDb(db) {
  if (!db || typeof db.prepare !== "function") throw new TypeError("D1 database binding required");
}

async function event(db, task, type, stage, details, now) {
  await db.prepare(
    "INSERT INTO durable_task_events(event_id,task_id,user_id,event_type,stage,details_json,created_at) VALUES(?,?,?,?,?,?,?)"
  ).bind(crypto.randomUUID(), task.task_id, task.user_id, type, stage || null,
    JSON.stringify(details || {}), now).run();
}

export async function enqueueDurableTask(db, {
  userId, taskType, payload = {}, idempotencyKey, maxRetries = 5, availableAt = Date.now()
} = {}) {
  assertDb(db);
  const owner = bounded(userId, 180), type = bounded(taskType, 100), key = bounded(idempotencyKey, 180);
  if (!owner || !type || !key) throw new TypeError("userId, taskType and idempotencyKey are required");
  const payloadJson = jsonObject(payload, MAX_PAYLOAD_BYTES, "Task payload");
  const now = Date.now(), retries = Math.max(0, Math.min(20, Math.floor(Number(maxRetries) || 0)));
  const taskId = crypto.randomUUID();
  const result = await db.prepare(
    "INSERT OR IGNORE INTO durable_tasks(task_id,user_id,task_type,payload_json,idempotency_key,status,stage,checkpoint_json,retry_count,max_retries,available_at,created_at,updated_at) VALUES(?,?,?,?,?,'queued','queued','{}',0,?,?,?,?)"
  ).bind(taskId, owner, type, payloadJson, key, retries, Math.max(now, Number(availableAt) || now), now, now).run();
  const row = await db.prepare(
    "SELECT task_id,user_id,task_type,status,stage,retry_count,available_at,created_at FROM durable_tasks WHERE user_id=? AND idempotency_key=?"
  ).bind(owner, key).first();
  if (!row) throw new Error("durable_task_enqueue_failed");
  if (Number(result.meta?.changes || 0) === 1) await event(db, row, "task.enqueued", "queued", { taskType: type }, now);
  return { task: row, created: Number(result.meta?.changes || 0) === 1 };
}

export async function claimNextDurableTask(db, workerId, {
  now = Date.now(), leaseMs = 60_000
} = {}) {
  assertDb(db);
  const owner = bounded(workerId, 180);
  if (!owner) throw new TypeError("workerId is required");
  const lease = Math.max(5_000, Math.min(MAX_LEASE_MS, Number(leaseMs) || 60_000));
  const row = await db.prepare(
    "UPDATE durable_tasks SET status='running',lease_owner=?,lease_expires_at=?,updated_at=?,stage=CASE WHEN stage='queued' THEN 'claimed' ELSE stage END WHERE task_id=(SELECT task_id FROM durable_tasks WHERE status IN ('queued','retry_wait') AND available_at<=? ORDER BY available_at ASC,created_at ASC LIMIT 1) AND status IN ('queued','retry_wait') RETURNING task_id,user_id,task_type,payload_json,status,stage,checkpoint_json,retry_count,max_retries,lease_expires_at"
  ).bind(owner, now + lease, now, now).first();
  if (row) await event(db, row, "task.claimed", row.stage, { workerId: owner, leaseExpiresAt: row.lease_expires_at }, now);
  return row || null;
}

export async function saveDurableCheckpoint(db, {
  taskId, workerId, stage, checkpoint = {}, now = Date.now(), leaseMs = 60_000
} = {}) {
  assertDb(db);
  const id = bounded(taskId, 80), owner = bounded(workerId, 180), nextStage = bounded(stage, 100);
  if (!id || !owner || !nextStage) throw new TypeError("taskId, workerId and stage are required");
  const json = jsonObject(checkpoint, MAX_CHECKPOINT_BYTES, "Checkpoint");
  const lease = Math.max(5_000, Math.min(MAX_LEASE_MS, Number(leaseMs) || 60_000));
  const result = await db.prepare(
    "UPDATE durable_tasks SET stage=?,checkpoint_json=?,lease_expires_at=?,updated_at=? WHERE task_id=? AND status='running' AND lease_owner=? AND lease_expires_at>?"
  ).bind(nextStage, json, now + lease, now, id, owner, now).run();
  if (Number(result.meta?.changes || 0) !== 1) return { ok: false, error: "lease_lost" };
  const task = { task_id: id, user_id: "", stage: nextStage };
  const row = await db.prepare("SELECT user_id FROM durable_tasks WHERE task_id=?").bind(id).first();
  if (row) { task.user_id = row.user_id; await event(db, task, "task.checkpoint", nextStage, { checkpointKeys: Object.keys(JSON.parse(json)) }, now); }
  return { ok: true, stage: nextStage };
}

export async function completeDurableTask(db, {
  taskId, workerId, result: output = {}, now = Date.now()
} = {}) {
  assertDb(db);
  const id = bounded(taskId, 80), owner = bounded(workerId, 180);
  const json = jsonObject(output, MAX_CHECKPOINT_BYTES, "Task result");
  const result = await db.prepare(
    "UPDATE durable_tasks SET status='succeeded',stage='completed',result_json=?,lease_owner=NULL,lease_expires_at=NULL,completed_at=?,updated_at=? WHERE task_id=? AND status='running' AND lease_owner=? AND lease_expires_at>?"
  ).bind(json, now, now, id, owner, now).run();
  if (Number(result.meta?.changes || 0) !== 1) return { ok: false, error: "lease_lost" };
  const row = await db.prepare("SELECT user_id FROM durable_tasks WHERE task_id=?").bind(id).first();
  if (row) await event(db, { task_id: id, user_id: row.user_id }, "task.succeeded", "completed", {}, now);
  return { ok: true, status: "succeeded" };
}

export async function failDurableTask(db, {
  taskId, workerId, error, now = Date.now(), baseBackoffMs = 1000
} = {}) {
  assertDb(db);
  const id = bounded(taskId, 80), owner = bounded(workerId, 180);
  const row = await db.prepare(
    "SELECT user_id,retry_count,max_retries,stage FROM durable_tasks WHERE task_id=? AND status='running' AND lease_owner=? AND lease_expires_at>?"
  ).bind(id, owner, now).first();
  if (!row) return { ok: false, error: "lease_lost" };
  const retryCount = Number(row.retry_count || 0) + 1;
  const dead = retryCount > Number(row.max_retries || 0);
  const status = dead ? "dead_letter" : "retry_wait";
  const next = dead ? now : now + durableRetryDelay(retryCount - 1, baseBackoffMs);
  const message = safeError(error?.message || error || "unknown_error");
  const updated = await db.prepare(
    "UPDATE durable_tasks SET status=?,retry_count=?,available_at=?,lease_owner=NULL,lease_expires_at=NULL,last_error=?,updated_at=? WHERE task_id=? AND status='running' AND lease_owner=? AND lease_expires_at>?"
  ).bind(status, retryCount, next, message, now, id, owner, now).run();
  if (Number(updated.meta?.changes || 0) !== 1) return { ok: false, error: "lease_lost" };
  const task = { task_id: id, user_id: row.user_id };
  if (dead) {
    await db.prepare(
      "INSERT OR REPLACE INTO durable_task_dead_letters(task_id,user_id,task_type,payload_json,checkpoint_json,retry_count,last_error,failed_at) SELECT task_id,user_id,task_type,payload_json,checkpoint_json,retry_count,last_error,? FROM durable_tasks WHERE task_id=? AND status='dead_letter'"
    ).bind(now, id).run();
  }
  await event(db, task, dead ? "task.dead_lettered" : "task.retry_scheduled", row.stage, { retryCount, nextAttemptAt: next, error: message }, now);
  return { ok: true, status, retryCount, nextAttemptAt: next };
}

export async function recoverExpiredDurableTasks(db, now = Date.now()) {
  assertDb(db);
  const result = await db.prepare(
    "UPDATE durable_tasks SET status=CASE WHEN retry_count>=max_retries THEN 'dead_letter' ELSE 'retry_wait' END,retry_count=retry_count+1,available_at=?,lease_owner=NULL,lease_expires_at=NULL,last_error='worker_lease_expired',updated_at=? WHERE status='running' AND lease_expires_at<=? RETURNING task_id,user_id,task_type,payload_json,checkpoint_json,retry_count,max_retries,status,stage,last_error"
  ).bind(now, now, now).all();
  const recovered = result.results || [];
  for (const task of recovered) {
    if (task.status === "dead_letter") {
      await db.prepare(
        "INSERT OR REPLACE INTO durable_task_dead_letters(task_id,user_id,task_type,payload_json,checkpoint_json,retry_count,last_error,failed_at) VALUES(?,?,?,?,?,?,?,?)"
      ).bind(task.task_id, task.user_id, task.task_type, task.payload_json, task.checkpoint_json, task.retry_count, task.last_error, now).run();
    }
    await event(db, task, task.status === "dead_letter" ? "task.dead_lettered" : "task.recovered", task.stage, { retryCount: task.retry_count }, now);
  }
  return { recovered: recovered.length, deadLettered: recovered.filter(x => x.status === "dead_letter").length };
}

export async function cancelDurableTask(db, userId, taskId, now = Date.now()) {
  assertDb(db);
  const result = await db.prepare(
    "UPDATE durable_tasks SET status='cancelled',stage='cancelled',lease_owner=NULL,lease_expires_at=NULL,updated_at=? WHERE task_id=? AND user_id=? AND status IN ('queued','retry_wait','running')"
  ).bind(now, bounded(taskId, 80), bounded(userId, 180)).run();
  if (Number(result.meta?.changes || 0) !== 1) return { ok: false };
  await event(db, { task_id: bounded(taskId, 80), user_id: bounded(userId, 180) }, "task.cancelled", "cancelled", {}, now);
  return { ok: true };
}

export async function listDurableTasks(db, userId, limit = 50) {
  assertDb(db);
  const n = Math.max(1, Math.min(100, Math.floor(Number(limit) || 50)));
  const result = await db.prepare(
    "SELECT task_id AS taskId,task_type AS taskType,status,stage,retry_count AS retryCount,max_retries AS maxRetries,available_at AS nextActionAt,lease_expires_at AS leaseExpiresAt,last_error AS lastError,checkpoint_json AS checkpoint,result_json AS result,created_at AS createdAt,updated_at AS updatedAt,completed_at AS completedAt FROM durable_tasks WHERE user_id=? ORDER BY created_at DESC LIMIT ?"
  ).bind(bounded(userId, 180), n).all();
  return result.results || [];
}

/** Release a claimed task for a later poll without charging a retry. */
export async function deferDurableTask(db, {
  taskId, workerId, stage = "deferred", availableAt = Date.now() + 60_000, now = Date.now()
} = {}) {
  assertDb(db);
  const id = bounded(taskId, 80), owner = bounded(workerId, 180), nextStage = bounded(stage, 100);
  if (!id || !owner || !nextStage) throw new TypeError("taskId, workerId and stage are required");
  const next = Math.max(now + 1_000, Number(availableAt) || now + 60_000);
  const result = await db.prepare(
    "UPDATE durable_tasks SET status='retry_wait',stage=?,available_at=?,lease_owner=NULL,lease_expires_at=NULL,updated_at=? WHERE task_id=? AND status='running' AND lease_owner=? AND lease_expires_at>?"
  ).bind(nextStage, next, now, id, owner, now).run();
  if (Number(result.meta?.changes || 0) !== 1) return { ok: false, error: "lease_lost" };
  const row = await db.prepare("SELECT user_id FROM durable_tasks WHERE task_id=?").bind(id).first();
  if (row) await event(db, { task_id: id, user_id: row.user_id }, "task.deferred", nextStage, { availableAt: next }, now);
  return { ok: true, status: "retry_wait", availableAt: next };
}
