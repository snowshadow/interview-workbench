import { assertOutboundUrl, loadOutboundPolicy } from "./outbound-url.js";
import {
  getLlmProviderDefinition,
  listLlmProviderDefinitions,
  normalizeLlmProviderId,
  resolveLlmBaseUrl,
} from "./providers/llm/index.js";

export function buildEffectiveProviderConfig(baseConfig, storedSettings = {}) {
  const storedAsr = storedSettings.asr || {};
  const storedLlm = storedSettings.llm || {};
  const provider = normalizeLlmProviderId(storedLlm.provider || baseConfig.llm.provider);
  const mergedLlm = {
    ...baseConfig.llm,
    ...presentValues(storedLlm, ["apiKey", "baseUrl", "model", "timeoutMs"]),
    provider,
  };
  return {
    asr: {
      ...baseConfig.asr,
      ...presentValues(storedAsr, ["apiKey", "appKey", "accessKey", "resourceId", "url"]),
    },
    llm: {
      ...mergedLlm,
      baseUrl: resolveLlmBaseUrl(provider, mergedLlm.baseUrl),
    },
  };
}

export function normalizeProviderSettingsPatch(current = {}, patch = {}, policy = loadOutboundPolicy()) {
  const currentAsr = current.asr || {};
  const currentLlm = current.llm || {};
  const patchAsr = patch.asr || {};
  const patchLlm = patch.llm || {};
  const provider = normalizeLlmProviderId(patchLlm.provider ?? currentLlm.provider);
  const definition = getLlmProviderDefinition(provider);
  const requestedBaseUrl = patchLlm.baseUrl ?? currentLlm.baseUrl ?? definition.defaultBaseUrl;
  const resolvedBaseUrl = resolveLlmBaseUrl(provider, requestedBaseUrl);
  const requestedModel = patchLlm.model ?? currentLlm.model ?? definition.defaultModel;
  return {
    asr: {
      apiKey: nextSecret(currentAsr.apiKey, patchAsr.apiKey, patchAsr.clearApiKey),
      appKey: nextSecret(currentAsr.appKey, patchAsr.appKey, patchAsr.clearLegacyCredentials),
      accessKey: nextSecret(
        currentAsr.accessKey,
        patchAsr.accessKey,
        patchAsr.clearLegacyCredentials,
      ),
      resourceId: requiredText(
        patchAsr.resourceId ?? currentAsr.resourceId,
        "ASR 资源 ID",
        300,
      ),
      url: normalizeUrl(patchAsr.url ?? currentAsr.url, ["ws:", "wss:"], "ASR 地址", policy),
    },
    llm: {
      provider,
      apiKey: nextSecret(currentLlm.apiKey, patchLlm.apiKey, patchLlm.clearApiKey),
      baseUrl: normalizeUrl(
        resolvedBaseUrl,
        ["http:", "https:"],
        "大模型 API 地址",
        policy,
      ).replace(/\/$/, ""),
      model: requiredText(requestedModel, "模型名称", 300),
      timeoutMs: normalizeTimeout(patchLlm.timeoutMs ?? currentLlm.timeoutMs),
    },
  };
}

export function publicProviderSettings(config, storedSettings = {}) {
  const provider = normalizeLlmProviderId(config.llm.provider);
  const definition = getLlmProviderDefinition(provider);
  return {
    asr: {
      configured: Boolean(config.asr.apiKey || (config.asr.appKey && config.asr.accessKey)),
      apiKeyConfigured: Boolean(config.asr.apiKey),
      apiKeyStored: Boolean(storedSettings.asr?.apiKey),
      legacyCredentialsConfigured: Boolean(config.asr.appKey && config.asr.accessKey),
      legacyCredentialsStored: Boolean(
        storedSettings.asr?.appKey && storedSettings.asr?.accessKey,
      ),
      resourceId: config.asr.resourceId,
      url: config.asr.url,
    },
    llm: {
      configured: Boolean(config.llm.apiKey && config.llm.baseUrl && config.llm.model),
      apiKeyConfigured: Boolean(config.llm.apiKey),
      apiKeyStored: Boolean(storedSettings.llm?.apiKey),
      provider,
      providers: listLlmProviderDefinitions(),
      baseUrl: resolveLlmBaseUrl(provider, config.llm.baseUrl),
      baseUrlLocked: Boolean(definition?.fixedBaseUrl),
      model: config.llm.model,
      suggestedModels: [...(definition?.suggestedModels || [])],
      timeoutMs: config.llm.timeoutMs,
    },
  };
}

function presentValues(source, keys) {
  return Object.fromEntries(
    keys
      .filter((key) => source[key] !== undefined && source[key] !== "")
      .map((key) => [key, source[key]]),
  );
}

function nextSecret(current, next, shouldClear) {
  if (shouldClear) return "";
  const value = String(next || "").trim();
  if (!value) return String(current || "");
  if (value.length > 2000) throw new Error("凭证长度无效");
  return value;
}

function requiredText(value, label, maxLength) {
  const text = String(value || "").trim();
  if (!text || text.length > maxLength) throw new Error(`${label}无效`);
  return text;
}

function normalizeUrl(value, protocols, label, policy) {
  const text = requiredText(value, label, 2000);
  return assertOutboundUrl(text, policy, { protocols, label }).toString();
}

function normalizeTimeout(value) {
  const timeout = Number(value || 75000);
  if (!Number.isInteger(timeout) || timeout < 1000 || timeout > 300000) {
    throw new Error("请求超时必须在 1000 到 300000 毫秒之间");
  }
  return timeout;
}
