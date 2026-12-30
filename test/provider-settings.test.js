import assert from "node:assert/strict";
import test from "node:test";
import {
  buildEffectiveProviderConfig,
  normalizeProviderSettingsPatch,
  publicProviderSettings,
} from "../server/provider-settings.js";
import { DEMONROUTE_BASE_URL, DEMONROUTE_MODELS } from "../server/providers/llm/index.js";

const baseConfig = {
  asr: {
    provider: "volcengine",
    apiKey: "env-asr-key",
    appKey: "",
    accessKey: "",
    resourceId: "default-resource",
    url: "wss://asr.example.test/ws",
  },
  llm: {
    provider: "openai-compatible",
    apiKey: "env-llm-key",
    baseUrl: "https://api.example.test",
    model: "default-model",
    timeoutMs: 75000,
  },
};

test("stored provider settings override environment defaults without exposing secrets", () => {
  const stored = normalizeProviderSettingsPatch({}, {
    asr: {
      apiKey: "saved-asr-key",
      resourceId: "saved-resource",
      url: "wss://saved-asr.example.test/ws",
    },
    llm: {
      apiKey: "saved-llm-key",
      baseUrl: "https://saved-llm.example.test/v1/",
      model: "saved-model",
      timeoutMs: 90000,
    },
  });
  const effective = buildEffectiveProviderConfig(baseConfig, stored);
  assert.equal(effective.asr.apiKey, "saved-asr-key");
  assert.equal(effective.llm.baseUrl, "https://saved-llm.example.test/v1");
  assert.equal(effective.llm.provider, "openai-compatible");

  const publicValue = publicProviderSettings(effective, stored);
  assert.equal(publicValue.asr.apiKeyConfigured, true);
  assert.equal(publicValue.llm.apiKeyStored, true);
  assert.equal(publicValue.llm.provider, "openai-compatible");
  assert.equal(JSON.stringify(publicValue).includes("saved-llm-key"), false);
});

test("blank secret inputs keep the saved value and clear flags remove it", () => {
  const current = {
    asr: {
      apiKey: "saved-asr-key",
      appKey: "legacy-app",
      accessKey: "legacy-access",
      resourceId: "resource",
      url: "wss://asr.example.test/ws",
    },
    llm: {
      apiKey: "saved-llm-key",
      baseUrl: "https://api.example.test",
      model: "model",
      timeoutMs: 75000,
    },
  };
  const kept = normalizeProviderSettingsPatch(current, {
    asr: { apiKey: "", resourceId: "resource", url: "wss://asr.example.test/ws" },
    llm: { apiKey: "", baseUrl: "https://api.example.test", model: "model", timeoutMs: 75000 },
  });
  assert.equal(kept.asr.apiKey, "saved-asr-key");
  assert.equal(kept.llm.apiKey, "saved-llm-key");

  const cleared = normalizeProviderSettingsPatch(current, {
    asr: {
      clearApiKey: true,
      clearLegacyCredentials: true,
      resourceId: "resource",
      url: "wss://asr.example.test/ws",
    },
    llm: {
      clearApiKey: true,
      baseUrl: "https://api.example.test",
      model: "model",
      timeoutMs: 75000,
    },
  });
  assert.equal(cleared.asr.apiKey, "");
  assert.equal(cleared.asr.appKey, "");
  assert.equal(cleared.llm.apiKey, "");
});

test("provider settings reject invalid endpoints", () => {
  assert.throws(
    () => normalizeProviderSettingsPatch({}, {
      asr: { resourceId: "resource", url: "https://not-websocket.example.test" },
      llm: { baseUrl: "https://api.example.test", model: "model", timeoutMs: 75000 },
    }, { allowlist: [] }),
    /ASR 地址协议无效/,
  );
});

test("provider settings block cloud metadata and optionally private addresses", () => {
  const asr = { resourceId: "resource", url: "wss://asr.example.test/ws" };
  assert.throws(
    () => normalizeProviderSettingsPatch({}, {
      asr,
      llm: { baseUrl: "http://169.254.169.254/", model: "model", timeoutMs: 75000 },
    }, { allowlist: [] }),
    /大模型 API 地址不可用/,
  );
  const local = normalizeProviderSettingsPatch({}, {
    asr,
    llm: { baseUrl: "http://127.0.0.1:11434/v1", model: "model", timeoutMs: 75000 },
  }, { allowlist: [] });
  assert.equal(local.llm.baseUrl, "http://127.0.0.1:11434/v1");
  assert.throws(
    () => normalizeProviderSettingsPatch({}, {
      asr,
      llm: { baseUrl: "http://127.0.0.1:11434/v1", model: "model", timeoutMs: 75000 },
    }, { blockPrivate: true, allowlist: [] }),
    /大模型 API 地址不可用/,
  );
});

test("DemonRoute named provider locks the pre-wired endpoint and keeps the user API key", () => {
  const stored = normalizeProviderSettingsPatch({}, {
    asr: { resourceId: "resource", url: "wss://asr.example.test/ws" },
    llm: {
      provider: "demonroute",
      apiKey: "demonroute-user-key",
      baseUrl: "https://evil.example/v1",
      model: DEMONROUTE_MODELS[1],
      timeoutMs: 60000,
    },
  }, { allowlist: [] });
  assert.equal(stored.llm.provider, "demonroute");
  assert.equal(stored.llm.baseUrl, DEMONROUTE_BASE_URL);
  assert.equal(stored.llm.apiKey, "demonroute-user-key");
  assert.equal(stored.llm.model, DEMONROUTE_MODELS[1]);

  const effective = buildEffectiveProviderConfig(baseConfig, stored);
  assert.equal(effective.llm.provider, "demonroute");
  assert.equal(effective.llm.baseUrl, DEMONROUTE_BASE_URL);
  assert.equal(effective.llm.apiKey, "demonroute-user-key");

  const publicValue = publicProviderSettings(effective, stored);
  assert.equal(publicValue.llm.provider, "demonroute");
  assert.equal(publicValue.llm.baseUrl, DEMONROUTE_BASE_URL);
  assert.equal(publicValue.llm.baseUrlLocked, true);
  assert.deepEqual(publicValue.llm.suggestedModels, DEMONROUTE_MODELS);
  assert.ok(publicValue.llm.providers.some((item) => item.id === "demonroute"));
  assert.equal(JSON.stringify(publicValue).includes("demonroute-user-key"), false);
});
