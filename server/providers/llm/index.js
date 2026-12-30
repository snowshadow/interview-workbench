import { OpenAiCompatibleLlmProvider } from "./openai-compatible.js";

export const DEMONROUTE_BASE_URL = "https://api.demonroute.com/v1";

export const DEMONROUTE_MODELS = [
  "deepseek-v4.1-flash-1214-abliterated",
  "qwen4-35b-a3b-abliterated",
  "deepseek-v4.1-flash-abliterated-fast",
  "glm-5.3-cyber-abliterated",
  "deepseek-v4-pro-uncensored",
  "glm-5.4-abliterated",
  "kimi-k3.1-pro-uncensored",
  "qwen3.8-max-uncensored",
];

export const LLM_PROVIDER_DEFINITIONS = {
  "openai-compatible": {
    id: "openai-compatible",
    label: "OpenAI 兼容",
    description: "DeepSeek 或其他兼容 OpenAI Chat Completions 的服务",
    fixedBaseUrl: null,
    defaultBaseUrl: "https://api.deepseek.com",
    defaultModel: "deepseek-chat",
    suggestedModels: ["deepseek-chat"],
    openAiCompatible: true,
  },
  demonroute: {
    id: "demonroute",
    label: "DemonRoute",
    description: "OpenAI 兼容接口；不使用用户内容训练，使用你自己的 DemonRoute API Key",
    fixedBaseUrl: DEMONROUTE_BASE_URL,
    defaultBaseUrl: DEMONROUTE_BASE_URL,
    defaultModel: DEMONROUTE_MODELS[0],
    suggestedModels: [...DEMONROUTE_MODELS],
    openAiCompatible: true,
  },
};

export function listLlmProviderDefinitions() {
  return Object.values(LLM_PROVIDER_DEFINITIONS).map((definition) => ({
    id: definition.id,
    label: definition.label,
    description: definition.description,
    fixedBaseUrl: definition.fixedBaseUrl,
    defaultBaseUrl: definition.defaultBaseUrl,
    defaultModel: definition.defaultModel,
    suggestedModels: [...definition.suggestedModels],
  }));
}

export function getLlmProviderDefinition(providerId) {
  return LLM_PROVIDER_DEFINITIONS[String(providerId || "").trim()] || null;
}

export function normalizeLlmProviderId(providerId) {
  return getLlmProviderDefinition(providerId)?.id || "openai-compatible";
}

export function resolveLlmBaseUrl(providerId, baseUrl) {
  const definition = getLlmProviderDefinition(normalizeLlmProviderId(providerId));
  if (definition?.fixedBaseUrl) return definition.fixedBaseUrl;
  const trimmed = String(baseUrl || definition?.defaultBaseUrl || "").replace(/\/$/, "");
  return trimmed;
}

export function createLlmProvider(config) {
  const raw = String(config.provider || "").trim();
  const definition = raw
    ? getLlmProviderDefinition(raw)
    : LLM_PROVIDER_DEFINITIONS["openai-compatible"];
  if (definition?.openAiCompatible) {
    // Keep the same config object reference so runtime settings updates apply.
    config.provider = definition.id;
    config.baseUrl = resolveLlmBaseUrl(definition.id, config.baseUrl);
    return new OpenAiCompatibleLlmProvider(config);
  }
  throw new Error(`Unsupported LLM provider: ${config.provider}`);
}
