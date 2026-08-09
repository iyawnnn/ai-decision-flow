"use client";

import dynamic from "next/dynamic";

const DecisionFlowEditor = dynamic(
  () => import("@/src/components/flow/DecisionFlowEditor").then((module) => module.DecisionFlowEditor),
  { ssr: false, loading: () => <main className="grid h-screen place-items-center bg-slate-50 text-sm text-slate-500">Loading workflow editor…</main> },
);

export default function Home() {
  return <main className="h-screen overflow-hidden"><DecisionFlowEditor /></main>;
}
