"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { addEdge, Background, Controls, MiniMap, ReactFlow, useEdgesState, useNodesState, type Connection, type Edge, type Node } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { DecisionNode } from "./DecisionNode";
import { FlowToolbar } from "./FlowToolbar";
import { NodeEditorPanel } from "./NodeEditorPanel";
import { ExecutionLogsPanel } from "./ExecutionLogsPanel";
import { createNode, normalizeGraph } from "@/src/lib/flow-utils";
import type { Branch, DecisionEdge, DecisionNode as FlowNode, RunState } from "@/src/lib/flow-types";

const STORAGE_KEY = "ai-decision-flow-workflow";
const nodeTypes = { decisionNode: DecisionNode };
const initial: FlowNode = { id: "start-node", type: "decisionNode", position: { x: 100, y: 100 }, data: { label: "Decision 1", prompt: "Should this continue?", status: "idle" } };

export function DecisionFlowEditor() {
  const [nodes, setNodes, onNodesChange] = useNodesState<FlowNode>([initial]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<DecisionEdge>([]);
  const [startNodeId, setStartNodeId] = useState(initial.id);
  const [selectedNodeId, setSelectedNodeId] = useState<string>();
  const [selectedEdgeId, setSelectedEdgeId] = useState<string>();
  const [pendingConnection, setPendingConnection] = useState<Connection>();
  const [run, setRun] = useState<RunState>();
  const importRef = useRef<HTMLInputElement>(null);
  const selectedNode = nodes.find((node) => node.id === selectedNodeId);
  const selectedEdge = edges.find((edge) => edge.id === selectedEdgeId);
  const applyGraph = (graph: { nodes: FlowNode[]; edges: DecisionEdge[]; startNodeId: string }) => { setNodes(graph.nodes); setEdges(graph.edges); setStartNodeId(graph.startNodeId); setSelectedNodeId(undefined); setSelectedEdgeId(undefined); };
  const addNode = () => { const node = createNode(nodes.length); setNodes((current) => [...current, node]); if (!startNodeId) setStartNodeId(node.id); };
  const onConnect = useCallback((connection: Connection) => setPendingConnection(connection), []);
  const createEdge = (branch: Branch) => { const connection = pendingConnection; if (!connection?.source || !connection.target) return; const edge: DecisionEdge = { id: `e-${connection.source}-${connection.target}-${crypto.randomUUID()}`, source: connection.source, target: connection.target, data: { branch }, label: branch, labelStyle: { fontWeight: 700 }, className: `edge-${branch}` }; setEdges((current) => addEdge(edge, current)); setPendingConnection(undefined); };
  const save = () => { localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes, edges, startNodeId })); };
  const load = () => { const raw = localStorage.getItem(STORAGE_KEY); if (!raw) return alert("No saved workflow found."); try { applyGraph(normalizeGraph(JSON.parse(raw))); } catch (e) { alert(e instanceof Error ? e.message : "Could not load workflow."); } };
  const exportGraph = () => { const blob = new Blob([JSON.stringify({ nodes, edges, startNodeId }, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "ai-decision-flow.json"; a.click(); URL.revokeObjectURL(url); };
  const importGraph = (file?: File) => { if (!file) return; const reader = new FileReader(); reader.onload = () => { try { applyGraph(normalizeGraph(JSON.parse(String(reader.result)))); } catch (e) { alert(e instanceof Error ? e.message : "Invalid workflow JSON."); } }; reader.readAsText(file); };
  const updateNode = (patch: Partial<FlowNode["data"]>) => setNodes((current) => current.map((node) => node.id === selectedNodeId ? { ...node, data: { ...node.data, ...patch } } : node));
  const updateEdgeBranch = (branch: Branch) => setEdges((current) => current.map((edge) => edge.id === selectedEdgeId ? { ...edge, data: { branch }, label: branch, className: `edge-${branch}` } : edge));
  const deleteSelected = () => { if (selectedNodeId) { setNodes((current) => current.filter((node) => node.id !== selectedNodeId)); setEdges((current) => current.filter((edge) => edge.source !== selectedNodeId && edge.target !== selectedNodeId)); if (startNodeId === selectedNodeId) setStartNodeId(nodes.find((node) => node.id !== selectedNodeId)?.id || ""); setSelectedNodeId(undefined); } if (selectedEdgeId) { setEdges((current) => current.filter((edge) => edge.id !== selectedEdgeId)); setSelectedEdgeId(undefined); } };
  const updateVisualState = (logs: RunState["logs"]) => { const latest = logs.at(-1); setNodes((current) => current.map((node) => { const log = logs.findLast((item) => item.nodeId === node.id); const status = latest?.status === "running" && latest.nodeId === node.id ? "active" : log?.status === "failed" ? "failed" : log?.aiResult ? "completed" : "idle"; return { ...node, data: { ...node.data, status } }; })); setEdges((current) => current.map((edge) => { const matched = logs.some((log) => log.nodeId === edge.source && log.nextNodeId === edge.target && log.aiResult === edge.data?.branch); return { ...edge, className: matched ? `edge-${edge.data?.branch}` : "" }; })); };
  const runWorkflow = async () => { if (!startNodeId) return alert("Add and select a start node first."); setNodes((current) => current.map((node) => ({ ...node, data: { ...node.data, status: "idle" } }))); setEdges((current) => current.map((edge) => ({ ...edge, className: "" }))); try { const response = await fetch("/api/workflows/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nodes, edges, startNodeId }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to start workflow."); setRun(data); } catch (error) { setRun({ runId: "local-error", status: "failed", logs: [], error: error instanceof Error ? error.message : "Unable to start workflow." }); } };
  useEffect(() => { if (!run || ["completed", "failed"].includes(run.status)) return; const timer = setInterval(async () => { try { const response = await fetch(`/api/workflows/run?runId=${run.runId}`); const next = await response.json() as RunState; setRun(next); updateVisualState(next.logs); } catch { /* Keep polling until the next request succeeds. */ } }, 750); return () => clearInterval(timer); }, [run?.runId, run?.status]);
  useEffect(() => { if (run) updateVisualState(run.logs); }, [run?.logs]);
  return <div className="flex h-full flex-col"><header className="flex items-center justify-between bg-slate-950 px-5 py-3 text-white"><div><h1 className="font-bold">AI Decision Flow</h1><p className="text-xs text-slate-300">Visual YES / NO workflows powered by Inngest</p></div><span className="text-xs text-slate-400">Local MVP</span></header><FlowToolbar onAdd={addNode} onRun={runWorkflow} onSave={save} onLoad={load} onExport={exportGraph} onImport={() => importRef.current?.click()} running={run?.status === "queued" || run?.status === "running"} /><input ref={importRef} className="hidden" type="file" accept="application/json" onChange={(e) => importGraph(e.target.files?.[0])} /><div className="flex min-h-0 flex-1"><div className="min-w-0 flex-1"><ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} onNodeClick={(_, node) => { setSelectedNodeId(node.id); setSelectedEdgeId(undefined); }} onEdgeClick={(_, edge) => { setSelectedEdgeId(edge.id); setSelectedNodeId(undefined); }} fitView><Background /><Controls /><MiniMap /></ReactFlow></div><NodeEditorPanel node={selectedNode} edge={selectedEdge} isStart={selectedNodeId === startNodeId} onNodeChange={updateNode} onEdgeBranch={updateEdgeBranch} onSetStart={() => selectedNodeId && setStartNodeId(selectedNodeId)} onDelete={deleteSelected} /></div><ExecutionLogsPanel run={run} />{pendingConnection && <div className="fixed inset-0 z-50 grid place-items-center bg-black/30"><div className="w-80 rounded-lg bg-white p-5 shadow-xl"><h2 className="font-semibold">Choose branch</h2><p className="mt-1 text-sm text-slate-500">Which result should traverse this edge?</p><div className="mt-4 flex gap-2"><button onClick={() => createEdge("YES")} className="flex-1 rounded-md bg-green-600 py-2 text-sm font-semibold text-white">YES</button><button onClick={() => createEdge("NO")} className="flex-1 rounded-md bg-red-600 py-2 text-sm font-semibold text-white">NO</button></div><button onClick={() => setPendingConnection(undefined)} className="mt-3 w-full text-sm text-slate-500">Cancel</button></div></div>}</div>;
}
