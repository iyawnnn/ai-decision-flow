import OpenAI from "openai";
import type { Branch } from "./flow-types";

export function normalizeDecision(value: string | null | undefined): Branch | null {
  const answer = value?.trim().toUpperCase();
  if (!answer) return null;
  const match = answer.match(/^(YES|NO)[.!]?$/);
  return match?.[1] as Branch | undefined || null;
}

export async function getOpenAIDecision(prompt: string): Promise<Branch> {
  if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not configured.");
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
