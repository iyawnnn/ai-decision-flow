# AI Decision Flow with React Flow + Inngest

A compact visual workflow builder where every node asks OpenAI for a strict `YES` or `NO` decision. The browser builds the graph, an API route emits an Inngest event, and the Inngest function follows the selected branches.

## Tech stack

- Next.js App Router and TypeScript
- React Flow (`@xyflow/react`) for the interactive canvas
- Inngest for workflow execution and per-node `step.run` calls
- OpenAI SDK for server-side binary decisions
- Tailwind CSS with small Shadcn-style UI primitives
- localStorage for workflow persistence, with no database

## React Flow, Inngest, and OpenAI

React Flow renders editable decision nodes and labelled YES/NO edges. New connections ask for a branch and selected edges can be reassigned. The run API validates the graph and sends `decision-flow/run` to Inngest. The Inngest function dynamically traverses the graph, runs each visited node inside `step.run`, calls OpenAI with a strict binary system prompt, normalizes only exact YES/NO (allowing final punctuation), and follows the matching edge. It detects loops and caps execution at 25 steps.

## Run locally

1. Copy `.env.example` to `.env.local` and supply the variables.
2. Run `npm install`.
3. Run `npm run dev`.
4. In another terminal run `npx inngest-cli@latest dev`.

Open http://localhost:3000. The Inngest handler is available at `http://localhost:3000/api/inngest`.

## Environment variables

```bash
OPENAI_API_KEY=           # required for real decisions
INNGEST_EVENT_KEY=        # required for Inngest Cloud; optional with local dev
INNGEST_SIGNING_KEY=      # required for Inngest Cloud; optional with local dev
```

## Example workflow

Set the first prompt to **“Is this a support request?”**. Connect its YES edge to a Support Node and its NO edge to a Sales Node. Each destination can contain another binary question, or have no matching outgoing edge to complete the workflow.

## MVP polish included

- Visual active, completed, failed node state and chosen edge highlighting
- Execution logs panel
- localStorage save/load
- JSON export/import
- Graph validation and visible errors

## Limitations

- Workflows live only in localStorage.
- There is no authentication or database.
- Execution history is temporary server memory and disappears on restart or serverless isolation.
- A valid OpenAI API key is required for execution.
- The model is `gpt-4o-mini`; change it in `src/lib/openai-decision.ts` if needed.