"use client";
import { Download, Play, Plus, Save, Upload } from "lucide-react";
import { Button } from "@/src/components/ui/button";
export function FlowToolbar({ onAdd, onRun, onSave, onLoad, onExport, onImport, running }: { onAdd: () => void; onRun: () => void; onSave: () => void; onLoad: () => void; onExport: () => void; onImport: () => void; running: boolean }) {
  return <div className="flex flex-wrap gap-2 border-b bg-white p-3"><Button onClick={onAdd}><Plus className="mr-1 h-4 w-4" />Add Decision Node</Button><Button onClick={onRun} disabled={running}><Play className="mr-1 h-4 w-4" />{running ? "Running…" : "Run Workflow"}</Button><Button variant="outline" onClick={onSave}><Save className="mr-1 h-4 w-4" />Save</Button><Button variant="outline" onClick={onLoad}>Load</Button><Button variant="outline" onClick={onExport}><Download className="mr-1 h-4 w-4" />Export JSON</Button><Button variant="outline" onClick={onImport}><Upload className="mr-1 h-4 w-4" />Import JSON</Button></div>;
}
