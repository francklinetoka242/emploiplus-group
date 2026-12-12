import assert from "node:assert/strict";
import test from "node:test";
import { resolveGroqModel } from "../../src/lib/groqModel.ts";

test("uses the supported default model when no model is configured", () => {
  assert.equal(resolveGroqModel(), "openai/gpt-oss-20b");
});

test("replaces the unsupported legacy Groq model alias", () => {
  assert.equal(resolveGroqModel("Groq_Llama_3.3"), "openai/gpt-oss-20b");
});

test("preserves a supported explicitly configured model", () => {
  assert.equal(resolveGroqModel(" llama-3.3-70b-versatile "), "llama-3.3-70b-versatile");
});
