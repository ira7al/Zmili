import test from "node:test";
import assert from "node:assert/strict";
import { ask, getAIStatus, canUseExternalTools, classifyTask, billableTokens } from "../ai-router.js";

test("defaults to safe mock mode and never calls a provider", async () => {
  let calls = 0;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => { calls += 1; throw new Error("should_not_run"); };
  try {
    const result = await ask({ OPENAI_API_KEY: "not-a-real-key", OPENAI_MODEL: "example" }, [{ role: "user", content: "private" }], 100);
    assert.equal(result.provider, "mock");
    assert.equal(calls, 0);
    assert.equal(getAIStatus({}).canSendData, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("live mode still refuses to send data without explicit privacy opt-in", async () => {
  let calls = 0;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => { calls += 1; throw new Error("should_not_run"); };
  try {
    const result = await ask({
      AI_ROUTER_MODE: "live",
      AI_DATA_POLICY: "deny",
      OPENAI_API_KEY: "not-a-real-key",
      OPENAI_MODEL: "example",
    }, [{ role: "user", content: "private" }], 100);
    assert.equal(result.provider, "mock");
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("OpenAI Responses adapter normalizes the result after explicit opt-in", async () => {
  const originalFetch = globalThis.fetch;
  let captured;
  globalThis.fetch = async (url, init) => {
    captured = { url: String(url), body: JSON.parse(init.body) };
    return new Response(JSON.stringify({
      output_text: "adapter-ok",
      usage: { input_tokens: 12, output_tokens: 7, total_tokens: 19 },
    }), { status: 200, headers: { "content-type": "application/json" } });
  };
  try {
    const result = await ask({
      AI_ROUTER_MODE: "live",
      AI_DATA_POLICY: "allow_external",
      AI_PRIMARY_PROVIDER: "openai",
      OPENAI_API_KEY: "test-key",
      OPENAI_MODEL: "test-model",
    }, [{ role: "system", content: "system rules" }, { role: "user", content: "hello" }], 64);
    assert.equal(result.response, "adapter-ok");
    assert.equal(result.provider, "openai");
    assert.equal(result.usage.total_tokens, 19);
    assert.equal(captured.url, "https://api.openai.com/v1/responses");
    assert.equal(captured.body.instructions, "system rules");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("provider status exposes only configuration booleans", () => {
  const status = getAIStatus({
    AI_ROUTER_MODE: "live",
    AI_DATA_POLICY: "allow_external",
    OPENAI_API_KEY: "secret-value",
    OPENAI_MODEL: "model-name",
  });
  assert.equal(status.canSendData, true);
  assert.deepEqual(status.providers.find((item) => item.name === "openai"), { name: "openai", configured: true });
  assert.equal(JSON.stringify(status).includes("secret-value"), false);
});

test("external browser and MCP tools are disabled unless privacy opt-in is explicit", () => {
  assert.equal(canUseExternalTools({}), false);
  assert.equal(canUseExternalTools({ AI_DATA_POLICY: "deny" }), false);
  assert.equal(canUseExternalTools({ AI_DATA_POLICY: "allow_external" }), true);
});

test("classifies coding, long-context, classification and general tasks", () => {
  assert.equal(classifyTask([{ role: "user", content: "Fix this JavaScript bug" }]), "coding");
  assert.equal(classifyTask([{ role: "user", content: "لخص المستند ده" }]), "long_context");
  assert.equal(classifyTask([{ role: "user", content: "استخرج الكيانات من النص" }]), "classification");
  assert.equal(classifyTask([{ role: "user", content: "اكتبلي رسالة ترحيب" }]), "general");
});

test("mock response includes a task label without contacting a provider", async () => {
  const result = await ask({}, [{ role: "user", content: "Fix this API bug" }], 80);
  assert.equal(result.task, "coding");
  assert.equal(result.provider, "mock");
});

test("mock and unconfigured providers consume no inference quota", () => {
  assert.equal(billableTokens({ provider: "mock", usage: null }, 1200), 0);
  assert.equal(billableTokens({ provider: "unconfigured", usage: null }, 1200), 0);
  assert.equal(billableTokens({ provider: "openai", usage: { total_tokens: 73 } }, 1200), 73);
  assert.equal(billableTokens({ provider: "anthropic", usage: null }, 1200), 1200);
});

test("explicit provider order is an allow-list and does not append excluded providers", async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    return new Response(JSON.stringify({
      output_text: "openai-only",
      usage: { input_tokens: 2, output_tokens: 3, total_tokens: 5 },
    }), { status: 200, headers: { "content-type": "application/json" } });
  };
  try {
    const result = await ask({
      AI_ROUTER_MODE: "live",
      AI_DATA_POLICY: "allow_external",
      AI_PROVIDER_ORDER: "openai",
      OPENAI_API_KEY: "test-key",
      OPENAI_MODEL: "test-model",
      ANTHROPIC_API_KEY: "test-anthropic-key",
      ANTHROPIC_MODEL: "test-anthropic-model",
      HF_TOKEN: "test-hf-token",
      HF_MODEL: "test-hf-model",
      AI: { run: async () => ({ response: "should-not-run" }) },
    }, [{ role: "user", content: "hello" }], 64);
    assert.equal(result.provider, "openai");
    assert.equal(calls.length, 1);
    assert.deepEqual(calls, ["https://api.openai.com/v1/responses"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("explicit provider order with only excluded providers returns unconfigured without network", async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => { calls += 1; throw new Error("should_not_run"); };
  try {
    const result = await ask({
      AI_ROUTER_MODE: "live",
      AI_DATA_POLICY: "allow_external",
      AI_PROVIDER_ORDER: "anthropic",
      OPENAI_API_KEY: "test-key",
      OPENAI_MODEL: "test-model",
    }, [{ role: "user", content: "private" }], 64);
    assert.equal(result.provider, "unconfigured");
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});


test("classifyTask safely handles non-array message inputs",()=>{
 for(const value of [null,{}, "not-an-array", 42]) assert.equal(classifyTask(value),"general");
});


test("Cloudflare AI adapter extracts text from structured response objects", async () => {
  const result = await ask({
    AI_ROUTER_MODE: "live",
    AI_DATA_POLICY: "allow_external",
    AI_PROVIDER_ORDER: "cloudflare",
    AI: { run: async () => ({ response: { content: [{ type: "text", text: "هاي، أنا زميلي." }] }, usage: { total_tokens: 9 } }) },
  }, [{ role: "user", content: "هاي" }], 64);
  assert.equal(result.response, "هاي، أنا زميلي.");
  assert.equal(result.provider, "cloudflare");
  assert.equal(result.usage.total_tokens, 9);
  assert.notEqual(result.response, "[object Object]");
});

test("Cloudflare AI adapter rejects unrecognized objects instead of leaking object coercion", async () => {
  let calls = 0;
  const result = await ask({
    AI_ROUTER_MODE: "live",
    AI_DATA_POLICY: "allow_external",
    AI_PROVIDER_ORDER: "cloudflare",
    AI: { run: async () => { calls += 1; return { response: { unexpected: true } }; } },
  }, [{ role: "user", content: "هاي" }], 64).catch((error) => error);
  assert.equal(calls, 1);
  assert.equal(result.message, "all_ai_providers_unavailable");
});
