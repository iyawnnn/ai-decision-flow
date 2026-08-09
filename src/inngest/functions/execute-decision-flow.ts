import { inngest } from "../client";
import { appendLog, updateRun } from "@/src/lib/execution-store";
import { getDecision, isMockAiMode } from "@/src/lib/openai-decision";
import type { ExecutionLog, WorkflowGraph } from "@/src/lib/flow-types";

const MAX_STEPS = 25;
export const executeDecisionFlow = inngest.createFunction(
  { id: "execute-decision-flow", retries: 0 },
  { event: "decision-flow/run" },
  async ({ event, step }) => {
    const { runId, nodes, edges, startNodeId } = event.data as WorkflowGraph & { runId: string };
    const decisionSource = isMockAiMode() ? "mock" : "openai";
    updateRun(runId, { status: "running" });
    const nodeMap = new Map(nodes.map((node) => [node.id, node]));
    const visited = new Set<string>();
    let currentNodeId: string | undefined = startNodeId;
    try {
      for (let count = 0; currentNodeId && count < MAX_STEPS; count += 1) {
        if (visited.has(currentNodeId)) {
          const log: ExecutionLog = { nodeId: currentNodeId, prompt: nodeMap.get(currentNodeId)?.data.prompt || "", decisionSource, timestamp: new Date().toISOString(), status: "failed", error: "Loop detected. Execution stopped." };
          appendLog(runId, log); updateRun(runId, { status: "failed", error: log.error }); return { logs: [log], error: log.error };
        }
        const node = nodeMap.get(currentNodeId);
        if (!node) throw new Error(`Node ${currentNodeId} does not exist.`);
        visited.add(currentNodeId);
        appendLog(runId, { nodeId: node.id, prompt: node.data.prompt, decisionSource, timestamp: new Date().toISOString(), status: "running" });
        const decision = await step.run(`decision-${node.id}`, () => getDecision(node.data.prompt));
        const outgoing = edges.filter((edge) => edge.source === node.id);
        const nextNodeId = outgoing.find((edge) => edge.data?.branch === decision.aiResult)?.target || null;
        const log: ExecutionLog = { nodeId: node.id, prompt: node.data.prompt, aiResult: decision.aiResult, decisionSource: decision.decisionSource, nextNodeId, timestamp: new Date().toISOString(), status: "completed" };
        updateRun(runId, { logs: (globalThis as unknown as { decisionFlowRuns?: Map<string, { logs: ExecutionLog[] }> }).decisionFlowRuns?.get(runId)?.logs.slice(0, -1).concat(log) || [log] });
        if (!nextNodeId) { updateRun(runId, { status: "completed" }); return { result: "completed", logs: [log] }; }
        currentNodeId = nextNodeId;
      }
      const log: ExecutionLog = { nodeId: currentNodeId || startNodeId, prompt: "", decisionSource, timestamp: new Date().toISOString(), status: "failed", error: `Maximum execution limit (${MAX_STEPS}) reached.` };
      appendLog(runId, log); updateRun(runId, { status: "failed", error: log.error }); return { error: log.error };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Workflow execution failed.";
      appendLog(runId, { nodeId: currentNodeId || startNodeId, prompt: nodeMap.get(currentNodeId || "")?.data.prompt || "", decisionSource, timestamp: new Date().toISOString(), status: "failed", error: message });
      updateRun(runId, { status: "failed", error: message });
      throw error;
    }
  },
);
