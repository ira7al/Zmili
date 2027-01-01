import { claimNextDurableTask, saveDurableCheckpoint, completeDurableTask, failDurableTask, deferDurableTask } from "./durable-execution.js";
import { runSharedAgent } from "./agent-runtime.js";

const MAX_MESSAGES = 10;
const MAX_MESSAGE_CHARS = 14_000;

function parsePayload(raw) {
  let payload;
  try { payload = JSON.parse(raw || "{}"); } catch { throw new TypeError("invalid_task_payload"); }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new TypeError("invalid_task_payload");
  const messages = Array.isArray(payload.messages) ? payload.messages.slice(-MAX_MESSAGES).map((item) => ({
    role: item?.role === "assistant" ? "assistant" : "user",
    content: String(item?.content ?? "").slice(0, MAX_MESSAGE_CHARS)
  })).filter((item) => item.content.trim()) : [];
  if (!messages.length || !messages.some((item) => item.role === "user")) throw new TypeError("task_messages_required");
  return { messages, channel: payload.channel === "telegram" ? "telegram" : "web", conversationId: payload.conversationId ? String(payload.conversationId).slice(0, 180) : null, max: Math.max(256, Math.min(4000, Number(payload.max) || 1800)) };
}

/** Claim and process at most one owner-scoped durable agent task. */
export async function processNextAgentTask(env, { ask, workerId = "smart-agent-cron", now = Date.now() } = {}) {
  if (!env?.DB || typeof ask !== "function") throw new TypeError("DB and ask are required");
  const claimed = await claimNextDurableTask(env.DB, workerId, { now, leaseMs: 5 * 60_000 });
  if (!claimed) return { status: "idle" };
  const taskId = claimed.task_id;
  if (claimed.task_type !== "agent.run") {
    const failed = await failDurableTask(env.DB, { taskId, workerId, error: "unsupported_task_type", now: Date.now() });
    return { taskId, status: failed.status || "lease_lost" };
  }
  try {
    const payload = parsePayload(claimed.payload_json);
    const checkpoint = await saveDurableCheckpoint(env.DB, { taskId, workerId, stage: "agent.running", checkpoint: { runId: taskId }, now: Date.now(), leaseMs: 5 * 60_000 });
    if (!checkpoint.ok) return { taskId, status: "lease_lost" };
    const result = await runSharedAgent({
      env, userId: claimed.user_id, channel: payload.channel, conversationId: payload.conversationId,
      messages: payload.messages, ask, max: payload.max, runId: taskId
    });
    if (result.status === "waiting_approval" || result.status === "running") {
      const deferred = await deferDurableTask(env.DB, { taskId, workerId, stage: result.status === "waiting_approval" ? "waiting_approval" : "agent.running", availableAt: Date.now() + (result.status === "waiting_approval" ? 60_000 : 20_000), now: Date.now() });
      return { taskId, status: deferred.ok ? result.status : "lease_lost", approvalId: result.approvalId || null };
    }
    if (result.status === "failed") {
      const failed = await failDurableTask(env.DB, { taskId, workerId, error: "agent_run_failed", now: Date.now() });
      return { taskId, status: failed.status || "lease_lost" };
    }
    const completed = await completeDurableTask(env.DB, { taskId, workerId, result: { runId: result.runId, status: result.status, answer: String(result.answer || "").slice(0, 8000), approvalId: result.approvalId || null }, now: Date.now() });
    return { taskId, status: completed.ok ? "succeeded" : "lease_lost", runStatus: result.status };
  } catch (error) {
    const failed = await failDurableTask(env.DB, { taskId, workerId, error, now: Date.now() });
    return { taskId, status: failed.status || "lease_lost" };
  }
}
