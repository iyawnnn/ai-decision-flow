import { NextRequest, NextResponse } from "next/server";
import { inngest } from "@/src/inngest/client";
import { createRun, getRun, updateRun } from "@/src/lib/execution-store";
import { normalizeGraph } from "@/src/lib/flow-utils";

export async function GET(request: NextRequest) {
  const runId = request.nextUrl.searchParams.get("runId");
  if (!runId) return NextResponse.json({ error: "runId is required." }, { status: 400 });
  const run = getRun(runId);
  return run ? NextResponse.json(run) : NextResponse.json({ error: "Run not found or expired." }, { status: 404 });
}

export async function POST(request: NextRequest) {
  try {
    const graph = normalizeGraph(await request.json());
    if (!graph.nodes.length || !graph.startNodeId) return NextResponse.json({ error: "A workflow needs at least one start node." }, { status: 400 });
    const start = graph.nodes.find((node) => node.id === graph.startNodeId);
    if (!start?.data.prompt.trim()) return NextResponse.json({ error: "The start node needs a prompt." }, { status: 400 });
    const runId = crypto.randomUUID();
    const run = createRun(runId);
    const result = await inngest.send({ name: "decision-flow/run", data: { runId, ...graph } });
    if (result.ids.length === 0) { updateRun(runId, { status: "failed", error: "Inngest did not accept the workflow event." }); return NextResponse.json(getRun(runId), { status: 502 }); }
    return NextResponse.json(run, { status: 202 });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Could not start workflow." }, { status: 500 }); }
}
