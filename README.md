# AI Decision Flow with React Flow + Inngest

A compact visual workflow builder where every node returns a strict `YES` or `NO` decision. The browser builds the graph, an API route emits an Inngest event, and the Inngest function follows the selected branches.

## Tech stack

- Next.js App Router and TypeScript
- React Flow (`@xyflow/react`) for the interactive canvas
- Inngest for workflow execution and per-node `step.run` calls
- OpenAI SDK for server-side binary decisions
- Tailwind CSS with small Shadcn-style UI primitives
- localStorage for workflow persistence, with no database

## React Flow, Inngest, and AI decisions

React Flow renders editable decision nodes and labelled YES/NO edges. New connections ask for a branch and selected edges can be reassigned. The run API validates the graph and sends `decision-flow/run` to Inngest. The Inngest function dynamically traverses the graph, runs each visited node inside `step.run`, gets a decision, and follows the matching edge. It detects loops and caps execution at 25 steps.

### Real OpenAI mode

By default (`USE_MOCK_AI` is not `true`), each node uses the OpenAI SDK and `OPENAI_API_KEY` to call `gpt-4o-mini` with a strict binary system prompt. OpenAI-backed execution works when the API account has billing/credits available. OpenAI failures, including 429 credit errors, are written as clear failed execution logs.

### Local mock AI mode

Set `USE_MOCK_AI=true` when API credits are unavailable. In this mode the backend does not call or instantiate OpenAI. It deterministically returns `YES` if the prompt contains `support`, `urgent`, `issue`, `bug`, `error`, `help`, or `technical`; otherwise it returns `NO`.

Mock mode still tests the full React Flow, Inngest execution, dynamic traversal, YES/NO branching, execution logs, and visual execution-state path. Logs label each decision as `mock` or `openai`.

Examples:

- `Is this message asking for technical support?` ? `YES`
- `Is this message about sales?` ? `NO`

## Run locally

1. Copy `.env.example` to `.env.local` and choose real or mock mode.
2. Run `npm install`.
3. Run `npm run dev`.
4. In another terminal run `npx inngest-cli@latest dev`.

Open http://localhost:3000. The Inngest handler is available at `http://localhost:3000/api/inngest`.

## Environment variables

```bash
# Real AI mode (requires an API key with credits)
OPENAI_API_KEY=sk-...
USE_MOCK_AI=false

# Local mock AI mode (no OpenAI request is made)
USE_MOCK_AI=true

# Required for Inngest Cloud; optional with local dev
INNGEST_EVENT_KEY=
INNGEST_SIGNING_KEY=
```

## Example workflow

Set the first prompt to **“Is this a support request?”**. Connect its YES edge to a Support Node and its NO edge to a Sales Node. Each destination can contain another binary question, or have no matching outgoing edge to complete the workflow.

## MVP polish included

- Visual active, completed, failed node state and chosen edge highlighting
- Execution logs panel, including the mock/OpenAI source
- localStorage save/load
- JSON export/import
- Graph validation and visible errors

## Limitations

- Workflows live only in localStorage.
- There is no authentication or database.
- Execution history is temporary server memory and disappears on restart or serverless isolation.
- Real AI execution needs an OpenAI API key with available credits; mock mode is for local testing.
