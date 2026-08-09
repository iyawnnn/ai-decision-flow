import { Inngest } from "inngest";
export type DecisionFlowEvent = { name: "decision-flow/run"; data: { runId: string; nodes: Array<{ id: string; type: string; data: { label: string; prompt: string } }>; edges: Array<{ id: string; source: string; target: string; data?: { branch?: "YES" | "NO" } }>; startNodeId: string } };
export const inngest = new Inngest({ id: "ai-decision-flow", eventKey: process.env.INNGEST_EVENT_KEY });
