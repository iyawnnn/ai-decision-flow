import type { DecisionEdge, DecisionNode } from "./flow-types";
export const createNode = (index: number): DecisionNode => ({ id: crypto.randomUUID(), type: "decisionNode", position: { x: 100 + index * 35, y: 100 + index * 35 }, data: { label: `Decision ${index + 1}`, prompt: "Should this continue?", status: "idle" } });
export const normalizeGraph = (value: unknown) => {
  const graph = value as { nodes?: DecisionNode[]; edges?: DecisionEdge[]; startNodeId?: string };
  if (!Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) throw new Error("JSON must contain nodes and edges arrays.");
  const nodes = graph.nodes.filter((node) => node?.id && node.type === "decisionNode").map((node) => ({ ...node, data: { label: node.data?.label || "Decision", prompt: node.data?.prompt || "", status: "idle" as const } }));
  const ids = new Set(nodes.map((node) => node.id));
  const edges = graph.edges.filter((edge) => ids.has(edge.source) && ids.has(edge.target)).map((edge) => { const branch: "YES" | "NO" = edge.data?.branch === "NO" ? "NO" : "YES"; return { ...edge, data: { branch }, label: branch }; });
  return { nodes, edges, startNodeId: ids.has(graph.startNodeId || "") ? graph.startNodeId! : nodes[0]?.id || "" };
};
