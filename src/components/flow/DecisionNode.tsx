"use client";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { CheckCircle2, CircleDotDashed, XCircle } from "lucide-react";
import type { DecisionNodeData } from "@/src/lib/flow-types";

export function DecisionNode({ data, selected }: NodeProps) {
  const status = (data as DecisionNodeData).status || "idle";
  const Icon = status === "completed" ? CheckCircle2 : status === "failed" ? XCircle : CircleDotDashed;
  const color = status === "active" ? "border-blue-500 ring-2 ring-blue-200" : status === "completed" ? "border-green-500" : status === "failed" ? "border-red-500" : selected ? "border-slate-700" : "border-slate-300";
  return <div className={`w-52 rounded-lg border-2 bg-white p-3 shadow-md ${color}`}>
    <Handle type="target" position={Position.Left} className="!h-3 !w-3 !bg-slate-700" />
    <div className="flex items-center gap-2 font-semibold"><Icon className="h-4 w-4" />{(data as DecisionNodeData).label}</div>
    <p className="mt-2 line-clamp-3 text-xs text-slate-500">{(data as DecisionNodeData).prompt || "No prompt set"}</p>
    <Handle type="source" position={Position.Right} className="!h-3 !w-3 !bg-slate-700" />
  </div>;
}
