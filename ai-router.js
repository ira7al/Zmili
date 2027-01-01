const PROVIDERS = ["cloudflare", "openai", "anthropic", "huggingface"];
const DEFAULT_CF_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

function unique(items) {
  return [...new Set(items.filter((item) => PROVIDERS.includes(item)))];
}

function configured(env, provider) {
  if (provider === "cloudflare") return Boolean(env.AI && typeof env.AI.run === "function");
  if (provider === "openai") return Boolean(env.OPENAI_API_KEY && env.OPENAI_MODEL);
  if (provider === "anthropic") return Boolean(env.ANTHROPIC_API_KEY && env.ANTHROPIC_MODEL);
  if (provider === "huggingface") return Boolean(env.HF_TOKEN && env.HF_MODEL);
  return false;
}

export function billableTokens(result, reserve) {
  if (result?.provider === "mock" || result?.provider === "unconfigured") return 0;
  const total = Number(result?.usage?.total_tokens || 0);
  return Number.isFinite(total) && total > 0 ? total : reserve;
}

export function canUseExternalTools(env = {}) {
  return env.AI_DATA_POLICY === "allow_external";
}

const TASK_PROVIDER_ORDER = {
  coding: ["openai", "anthropic", "cloudflare", "huggingface"],
  long_context: ["anthropic", "openai", "cloudflare", "huggingface"],
  classification: ["huggingface", "cloudflare", "openai", "anthropic"],
  reasoning: ["openai", "anthropic", "cloudflare", "huggingface"],
  general: ["cloudflare", "openai", "anthropic", "huggingface"],
};

export function classifyTask(messages = []) {
  const safeMessages = Array.isArray(messages) ? messages : [];
  const latest = [...safeMessages].reverse().find((message) => message.role === "user");
  const text = String(latest?.content || "").slice(0, 6000).toLowerCase();
  if (/(code|coding|debug|bug|fix|refactor|javascript|typescript|python|sql|worker|api|كود|برمجة|صلح الكود|خطأ برمجي)/i.test(text)) return "coding";
  if (/(summari[sz]e|document|research|long context|analy[sz]e this file|تلخيص|لخص|مستند|بحث معمق|ملف كامل)/i.test(text)) return "long_context";
  if (/(classif|extract|categor|tagging|sentiment|تصنيف|استخرج|استخراج|وسم|كيانات|مشاعر)/i.test(text)) return "classification";
  if (/(architect|system design|plan|strategy|compare|reason|math|معمارية|هندسة|خطة|قارن|حلل|استدلال|رياضيات)/i.test(text)) return "reasoning";
  return "general";
}

export function getAIStatus(env = {}) {
  const mode = env.AI_ROUTER_MODE || "mock";
  const privacyMode = env.AI_DATA_POLICY || "deny";
  return {
    mode,
    privacyMode,
    canSendData: mode === "live" && privacyMode === "allow_external",
    providers: PROVIDERS.map((name) => ({ name, configured: configured(env, name) })),
  };
}

function mockResult() {
  return {
    response: "وضع الاختبار الآمن مفعّل حاليًا. لم يتم إرسال رسالتك لأي مزوّد ذكاء اصطناعي. لتشغيل النماذج الحقيقية، يلزم تفعيل وضع live وسياسة السماح بإرسال البيانات، ثم إعداد مفاتيح المزوّدين.",
    provider: "mock",
    usage: null,
  };
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function requestJSON(provider, url, init) {
  let lastError;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(45000),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) return data;
      const error = new Error("provider_request_failed");
      error.status = response.status;
      if (attempt === 1 && (response.status === 429 || response.status >= 500)) {
        await delay(250);
        continue;
      }
      throw error;
    } catch (error) {
      lastError = error;
      if (attempt === 1 && (!error.status || error.status === 429 || error.status >= 500)) {
        await delay(250);
        continue;
      }
      break;
    }
  }
  const status = lastError && lastError.status;
  console.warn(JSON.stringify({ event: "ai_provider_failure", provider, status: status || 0 }));
  throw new Error("provider_unavailable");
}

function normalizedUsage(usage) {
  if (!usage || typeof usage !== "object") return null;
  const input = Number(usage.input_tokens ?? usage.prompt_tokens ?? 0);
  const output = Number(usage.output_tokens ?? usage.completion_tokens ?? 0);
  const total = Number(usage.total_tokens ?? input + output);
  return {
    input_tokens: Number.isFinite(input) ? input : 0,
    output_tokens: Number.isFinite(output) ? output : 0,
    total_tokens: Number.isFinite(total) ? total : 0,
  };
}

function responseText(data) {
  if (typeof data.output_text === "string" && data.output_text) return data.output_text;
  const chunks = [];
  for (const item of data.output || []) {
    for (const part of item.content || []) {
      if (part.type === "output_text" && part.text) chunks.push(part.text);
    }
  }
  return chunks.join("\n");
}

function extractText(value, depth = 0) {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object" || depth > 5) return "";
  if (Array.isArray(value)) return value.map((item) => extractText(item, depth + 1)).filter(Boolean).join("\\n");
  for (const key of ["response", "output_text", "text"]) {
    const text = extractText(value[key], depth + 1);
    if (text) return text;
  }
  if (Array.isArray(value.content)) {
    const text = value.content.map((part) => {
      if (typeof part === "string") return part;
      return extractText(part?.text ?? part?.content, depth + 1);
    }).filter(Boolean).join("\\n");
    if (text) return text;
  }
  const choice = value.choices?.[0]?.message?.content;
  const choiceText = extractText(choice, depth + 1);
  if (choiceText) return choiceText;
  return "";
}

async function callProvider(env, provider, messages, max) {
  if (provider === "cloudflare") {
    const result = await env.AI.run(env.CF_AI_MODEL || DEFAULT_CF_MODEL, {
      messages,
      max_tokens: max,
    });
    const response = extractText(result);
    if (!response.trim()) throw new Error("provider_empty_response");
    return { response, provider, usage: normalizedUsage(result && result.usage) };
  }

  if (provider === "openai") {
    const system = messages.filter((message) => message.role === "system").map((message) => message.content).join("\n\n");
    const input = messages.filter((message) => message.role !== "system");
    const data = await requestJSON(provider, "https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        authorization: "Bearer " + env.OPENAI_API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: env.OPENAI_MODEL,
        instructions: system || undefined,
        input,
        max_output_tokens: max,
      }),
    });
    const response = responseText(data);
    if (!response) throw new Error("provider_empty_response");
    return { response, provider, usage: normalizedUsage(data.usage) };
  }

  if (provider === "anthropic") {
    const system = messages.filter((message) => message.role === "system").map((message) => message.content).join("\n\n");
    const input = messages.filter((message) => message.role !== "system").map((message) => ({
      role: message.role === "assistant" ? "assistant" : "user",
      content: message.content,
    }));
    const data = await requestJSON(provider, "https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: env.ANTHROPIC_MODEL,
        max_tokens: max,
        system: system || undefined,
        messages: input,
      }),
    });
    const response = (data.content || []).filter((part) => part.type === "text").map((part) => part.text).join("\n");
    if (!response) throw new Error("provider_empty_response");
    return { response, provider, usage: normalizedUsage(data.usage) };
  }

  if (provider === "huggingface") {
    const data = await requestJSON(provider, "https://router.huggingface.co/v1/chat/completions", {
      method: "POST",
      headers: {
        authorization: "Bearer " + env.HF_TOKEN,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: env.HF_MODEL,
        messages,
        max_tokens: max,
      }),
    });
    const response = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (typeof response !== "string" || !response) throw new Error("provider_empty_response");
    return { response, provider, usage: normalizedUsage(data.usage) };
  }

  throw new Error("unknown_provider");
}

export async function ask(env, messages, max = 2000) {
  const status = getAIStatus(env);
  const task = classifyTask(messages);
  if (status.mode !== "live" || status.privacyMode !== "allow_external") return { ...mockResult(), task };

  const defaultOrder = TASK_PROVIDER_ORDER[task] || TASK_PROVIDER_ORDER.general;
  // An explicit provider order is an allow-list as well as a priority list.
  // Do not silently append other providers: doing so could send private prompts
  // to a provider the operator intentionally excluded.
  const requested = env.AI_PROVIDER_ORDER
    ? env.AI_PROVIDER_ORDER.split(",").map((item) => item.trim().toLowerCase())
    : env.AI_PRIMARY_PROVIDER
      ? [env.AI_PRIMARY_PROVIDER.trim().toLowerCase(), ...defaultOrder]
      : defaultOrder;
  const candidates = unique(requested)
    .filter((provider) => configured(env, provider));

  if (!candidates.length) {
    return {
      response: "وضع التشغيل الفعلي مفعّل، لكن مفيش مزوّد جاهز. راجع إعدادات المفاتيح واسم النموذج.",
      provider: "unconfigured",
      usage: null,
      task,
    };
  }

  for (const provider of candidates) {
    try {
      return { ...(await callProvider(env, provider, messages, max)), task };
    } catch {
      // Provider failures are deliberately not logged with request content or credentials.
    }
  }

  throw new Error("all_ai_providers_unavailable");
}
