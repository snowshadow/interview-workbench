import assert from "node:assert/strict";
import test from "node:test";
import { loadConfig } from "../server/config.js";
import {
  createLlmProvider,
  DEMONROUTE_BASE_URL,
  DEMONROUTE_MODELS,
  getLlmProviderDefinition,
  listLlmProviderDefinitions,
  normalizeLlmProviderId,
  resolveLlmBaseUrl,
} from "../server/providers/llm/index.js";
import { OpenAiCompatibleLlmProvider } from "../server/providers/llm/openai-compatible.js";

test("LLM provider catalog includes DemonRoute as a named OpenAI-compatible option", () => {
  const providers = listLlmProviderDefinitions();
  assert.ok(providers.some((item) => item.id === "openai-compatible"));
  const demonroute = getLlmProviderDefinition("demonroute");
  assert.equal(demonroute.fixedBaseUrl, DEMONROUTE_BASE_URL);
  assert.equal(demonroute.defaultModel, DEMONROUTE_MODELS[0]);
  assert.deepEqual(demonroute.suggestedModels, DEMONROUTE_MODELS);
  assert.equal(normalizeLlmProviderId("unknown"), "openai-compatible");
  assert.equal(resolveLlmBaseUrl("demonroute", "https://ignored.example/v1"), DEMONROUTE_BASE_URL);
});

test("createLlmProvider accepts DemonRoute and keeps the shared config object", () => {
  const config = {
    provider: "demonroute",
    apiKey: "test-key",
    baseUrl: "https://should-be-replaced.example/v1",
    model: DEMONROUTE_MODELS[0],
    timeoutMs: 75000,
  };
  const provider = createLlmProvider(config);
  assert.ok(provider instanceof OpenAiCompatibleLlmProvider);
  assert.equal(config.provider, "demonroute");
  assert.equal(config.baseUrl, DEMONROUTE_BASE_URL);
  assert.equal(provider.isConfigured(), true);

  config.apiKey = "";
  assert.equal(provider.isConfigured(), false);
});

test("loadConfig pre-wires DemonRoute endpoint and API key env vars", () => {
  const config = loadConfig({
    LLM_PROVIDER: "demonroute",
    DEMONROUTE_API_KEY: "env-demonroute-key",
    DEMONROUTE_MODEL: DEMONROUTE_MODELS[2],
    DEMONROUTE_BASE_URL: "https://should-be-ignored.example/v1",
  });
  assert.equal(config.llm.provider, "demonroute");
  assert.equal(config.llm.baseUrl, DEMONROUTE_BASE_URL);
  assert.equal(config.llm.apiKey, "env-demonroute-key");
  assert.equal(config.llm.model, DEMONROUTE_MODELS[2]);
});

test("createLlmProvider rejects unsupported providers", () => {
  assert.throws(
    () => createLlmProvider({
      provider: "not-a-real-provider",
      apiKey: "x",
      baseUrl: "https://api.example.test",
      model: "m",
    }),
    /Unsupported LLM provider: not-a-real-provider/,
  );
});
