import OpenAI from "openai";
import type { Branch, DecisionSource } from "./flow-types";

const MOCK_KEYWORDS = ["support", "urgent", "issue", "bug", "error", "help", "technical"];

export function normalizeDecision(value: string | null | undefined): Branch | null {
  const answer = value?.trim().toUpperCase();
  if (!answer) return null;
  const match = answer.match(/^(YES|NO)[.!]?$/);
  return (match?.[1] as Branch | undefined) || null;
}

export function isMockAiMode() {
  return process.env.USE_MOCK_AI === "true";
}

export function getMockDecision(prompt: string): Branch {
  const normalizedPrompt = prompt.toLowerCase();
  return MOCK_KEYWORDS.some((keyword) => normalizedPrompt.includes(keyword)) ? "YES" : "NO";
}

// Kept as the real OpenAI path. It is used whenever USE_MOCK_AI is not exactly "true".
export async function getOpenAIDecision(prompt: string): Promise<Branch> {
  if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not configured. Add a key with available credits, or set USE_MOCK_AI=true for local testing.");
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0,
    messages: [
      { role: "system", content: "You are a strict binary decision engine. Answer only YES or NO. Do not explain." },
      { role: "user", content: prompt },
    ],
  });
  const result = normalizeDecision(completion.choices[0]?.message?.content);
  if (!result) throw new Error("OpenAI returned a response that could not be normalized to YES or NO.");
  return result;
}

export async function getDecision(prompt: string): Promise<{ aiResult: Branch; decisionSource: DecisionSource }> {
  if (isMockAiMode()) return { aiResult: getMockDecision(prompt), decisionSource: "mock" };
  try {
    return { aiResult: await getOpenAIDecision(prompt), decisionSource: "openai" };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown OpenAI error.";
    throw new Error(`OpenAI decision failed: ${message}`);
  }
}
