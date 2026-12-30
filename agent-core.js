const DEFAULT_MAX_STEPS = 8;
const TOOL_RISKS = new Set(["read", "write", "external_write", "delete", "financial", "deploy"]);
const MAX_MODEL_RESULT_CHARS = 12000;

function asText(value, limit = 1000) {
  return String(value ?? "").slice(0, limit);
}

function modelSafe(value) {
  if (typeof value === "string") return value.slice(0, MAX_MODEL_RESULT_CHARS);
  let encoded;
  try {
    encoded = JSON.stringify(value);
  } catch {
    return { unavailable: true, reason: "non_serializable_tool_result" };
  }
  if (encoded === undefined) return null;
  if (encoded.length <= MAX_MODEL_RESULT_CHARS) return value;
  return {
    truncated: true,
    preview: encoded.slice(0, MAX_MODEL_RESULT_CHARS),
  };
}

function auditSummary(value) {
  if (value === undefined) return null;
  if (typeof value === "string") return value.slice(0, 500);
  try {
    return JSON.stringify(value).slice(0, 500);
  } catch {
    return "[non-serializable]";
  }
}

function isAbort(signal) {
  return Boolean(signal?.aborted);
}

async function record(persist, runId, type, details = {}) {
  await persist({
    runId,
    type,
    at: Date.now(),
    ...details,
  });
}

/**
 * Provider- and storage-neutral Agent Loop.
 *
 * The caller supplies the model adapter, tool registry, authorization policy,
 * and durable persistence callback. This module never reads secrets, performs
 * network access, or grants permissions by itself.
 *
 * Model response contract:
 *   { type: "final", content: string }
 *   { type: "tool_call", tool: string, input: object }
 *
 * Tool descriptor contract:
 *   { name, description, risk, idempotent, validateInput?, execute }
 */
export async function runAgentLoop(options = {}) {
  const {
    runId,
    userId,
    goal,
    context = {},
    model,
    tools = [],
    authorize = async () => ({ allowed: false, reason: "no_authorization_policy" }),
    persist = async () => {},
    signal,
    maxSteps = DEFAULT_MAX_STEPS,
    maxRetries = 1,
  } = options;

  if (!runId || !userId || !String(goal || "").trim()) {
    throw new TypeError("runId, userId and goal are required");
  }
  if (typeof model !== "function") throw new TypeError("model must be a function");
  if (!Array.isArray(tools)) throw new TypeError("tools must be an array");

  const registry = new Map();
  for (const tool of tools) {
    if (!tool || typeof tool.name !== "string" || !tool.name.trim() ||
        typeof tool.execute !== "function" || typeof tool.validateInput !== "function" ||
        !TOOL_RISKS.has(tool.risk) || registry.has(tool.name)) {
      throw new TypeError("each tool needs a unique name and execute function");
    }
    registry.set(tool.name, tool);
  }

  const limit = Math.max(1, Math.min(32, Number(maxSteps) || DEFAULT_MAX_STEPS));
  const retries = Math.max(0, Math.min(3, Number(maxRetries) || 0));
  const history = [];
  const toolSpecs = [...registry.values()].map((tool) => ({
    name: tool.name,
    description: asText(tool.description, 500),
    risk: tool.risk || "read",
    inputSchema: tool.inputSchema || { type: "object" },
  }));

  await record(persist, runId, "run.started", {
    userId,
    goal: asText(goal, 2000),
    maxSteps: limit,
  });

  const finish = async (status, extra = {}) => {
    await record(persist, runId, "run.finished", { status, ...extra });
    return { runId, status, steps: history.length, ...extra };
  };

  for (let step = 0; step < limit; step += 1) {
    if (isAbort(signal)) return finish("cancelled", { reason: "aborted" });

    let proposal;
    try {
      proposal = await model({
        runId,
        userId,
        goal,
        context,
        history: history.slice(),
        tools: toolSpecs,
        step,
        signal,
      });
    } catch (error) {
      if (isAbort(signal)) return finish("cancelled", { reason: "aborted" });
      return finish("failed", { reason: "model_error", error: asText(error?.message || "model_failed", 200) });
    }

    if (isAbort(signal)) return finish("cancelled", { reason: "aborted" });

    if (proposal?.type === "final") {
      const answer = asText(proposal.content, 20000);
      if (!answer.trim()) return finish("failed", { reason: "empty_final_response" });
      await record(persist, runId, "run.completed", { answerSummary: answer.slice(0, 500) });
      return finish("completed", { answer });
    }

    if (proposal?.type !== "tool_call" || typeof proposal.tool !== "string") {
      return finish("failed", { reason: "invalid_model_action" });
    }

    const tool = registry.get(proposal.tool);
    if (!tool) return finish("blocked", { reason: "unknown_tool", tool: asText(proposal.tool, 100) });

    const input = proposal.input && typeof proposal.input === "object" && !Array.isArray(proposal.input)
      ? proposal.input
      : null;
    if (!input) return finish("failed", { reason: "invalid_tool_input", tool: tool.name });

    if (typeof tool.validateInput === "function") {
      let valid = false;
      try {
        valid = await tool.validateInput(input);
      } catch {
        valid = false;
      }
      if (!valid) return finish("failed", { reason: "tool_input_rejected", tool: tool.name });
    }

    let permission;
    try {
      permission = await authorize({
        runId,
        userId,
        goal,
        tool: { name: tool.name, risk: tool.risk || "read" },
        input,
        step,
      });
    } catch {
      return finish("blocked", { reason: "authorization_error", tool: tool.name });
    }

    if (permission?.requiresApproval === true || permission?.status === "pending") {
      await record(persist, runId, "tool.awaiting_approval", {
        step,
        tool: tool.name,
        approvalId: permission.approvalId || null,
      });
      return finish("waiting_approval", {
        tool: tool.name,
        approvalId: permission.approvalId || null,
      });
    }
    if (permission?.allowed !== true) {
      await record(persist, runId, "tool.denied", {
        step,
        tool: tool.name,
        reason: asText(permission?.reason || "permission_denied", 160),
      });
      return finish("blocked", { reason: "permission_denied", tool: tool.name });
    }

    const idempotencyKey = runId + ":" + step + ":" + tool.name;
    await record(persist, runId, "tool.started", {
      step,
      tool: tool.name,
      risk: tool.risk || "read",
      idempotencyKey,
    });

    let output;
    let toolError;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      if (isAbort(signal)) return finish("cancelled", { reason: "aborted", tool: tool.name });
      try {
        output = await tool.execute({
          input,
          userId,
          runId,
          idempotencyKey,
          signal,
        });
        toolError = null;
        break;
      } catch (error) {
        if (isAbort(signal)) return finish("cancelled", { reason: "aborted", tool: tool.name });
        toolError = error;
        const retryable = error?.retryable === true;
        if (!tool.idempotent || !retryable || attempt >= retries) break;
        await record(persist, runId, "tool.retry", {
          step,
          tool: tool.name,
          attempt: attempt + 1,
        });
      }
    }

    if (toolError) {
      const message = asText(toolError?.message || "tool_failed", 200);
      history.push({ type: "tool_error", tool: tool.name, error: message, untrusted: true });
      await record(persist, runId, "tool.failed", { step, tool: tool.name, error: message });
      continue;
    }

    history.push({
      type: "tool_result",
      tool: tool.name,
      output: modelSafe(output),
      untrusted: true,
    });
    await record(persist, runId, "tool.completed", {
      step,
      tool: tool.name,
      outputSummary: auditSummary(output),
    });
  }

  return finish("max_steps_reached", { reason: "step_limit" });
}
