"use client";
import type { DecisionEdge, DecisionNode } from "@/src/lib/flow-types";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";

type Props = { node?: DecisionNode; edge?: DecisionEdge; isStart: boolean; onNodeChange: (patch: Partial<DecisionNode["data"]>) => void; onEdgeBranch: (branch: "YES" | "NO") => void; onSetStart: () => void; onDelete: () => void };
export function NodeEditorPanel({ node, edge, isStart, onNodeChange, onEdgeBranch, onSetStart, onDelete }: Props) {
  return <aside className="w-80 shrink-0 border-l bg-white p-4">
    <h2 className="text-base font-semibold">Inspector</h2>
    {node && <div className="mt-4 space-y-4"><div><label className="mb-1 block text-xs font-medium">Node label</label><Input value={node.data.label} onChange={(e) => onNodeChange({ label: e.target.value })} /></div><div><label className="mb-1 block text-xs font-medium">Decision prompt</label><Textarea value={node.data.prompt} onChange={(e) => onNodeChange({ prompt: e.target.value })} placeholder="Ask a question that can be answered YES or NO" /></div><p className="text-xs text-slate-500">OpenAI is instructed to return a strict YES or NO answer.</p><Button variant="outline" className="w-full" onClick={onSetStart}>{isStart ? "Start node" : "Set as start node"}</Button><Button variant="danger" className="w-full" onClick={onDelete}>Delete node</Button></div>}
    {edge && <div className="mt-4 space-y-3"><p className="text-sm text-slate-600">Choose the result that follows this connection.</p><div className="flex gap-2"><Button className="flex-1" variant={edge.data?.branch === "YES" ? "default" : "outline"} onClick={() => onEdgeBranch("YES")}>YES</Button><Button className="flex-1" variant={edge.data?.branch === "NO" ? "danger" : "outline"} onClick={() => onEdgeBranch("NO")}>NO</Button></div><Button variant="outline" className="w-full" onClick={onDelete}>Delete edge</Button></div>}
    {!node && !edge && <p className="mt-4 text-sm text-slate-500">Select a node to edit its prompt, or an edge to assign its YES/NO branch.</p>}
  </aside>;
}
