export const DEFAULT_GROQ_MODEL = "openai/gpt-oss-20b";
export const LEGACY_GROQ_MODEL_ALIAS = "Groq_Llama_3.3";

export function resolveGroqModel(configuredModel?: string): string {
  const model = configuredModel?.trim();
  if (!model || model === LEGACY_GROQ_MODEL_ALIAS) return DEFAULT_GROQ_MODEL;
  return model;
}
