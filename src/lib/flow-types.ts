import type { Edge, Node } from "@xyflow/react";

export type Branch = "YES" | "NO";
export type DecisionSource = "openai" | "mock";
export type NodeStatus = "idle" | "active" | "completed" | "failed";
export type DecisionNodeData = { label: string; prompt: string; status?: NodeStatus };
export type DecisionNode = Node<DecisionNodeData, "decisionNode">;
export type DecisionEdge = Edge<{ branch: Branch }>;
export type ExecutionLog = { nodeId: string; prompt: string; aiResult?: Branch; decisionSource?: DecisionSource; nextNodeId?: string | null; timestamp: string; status: "running" | "completed" | "failed" | "stopped"; error?: string };
export type WorkflowGraph = { nodes: DecisionNode[]; edges: DecisionEdge[]; startNodeId: string };
export type RunState = { runId: string; status: "queued" | "running" | "completed" | "failed"; logs: ExecutionLog[]; error?: string };
