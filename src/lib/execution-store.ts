import type { ExecutionLog, RunState } from "./flow-types";
const globalStore = globalThis as unknown as { decisionFlowRuns?: Map<string, RunState> };
const runs = globalStore.decisionFlowRuns ?? new Map<string, RunState>();
globalStore.decisionFlowRuns = runs;

export function createRun(runId: string) { const run: RunState = { runId, status: "queued", logs: [] }; runs.set(runId, run); return run; }
export function getRun(runId: string) { return runs.get(runId); }
export function updateRun(runId: string, patch: Partial<RunState>) { const current = runs.get(runId); if (!current) return; runs.set(runId, { ...current, ...patch }); }
export function appendLog(runId: string, log: ExecutionLog) { const current = runs.get(runId); if (!current) return; runs.set(runId, { ...current, logs: [...current.logs, log] }); }
