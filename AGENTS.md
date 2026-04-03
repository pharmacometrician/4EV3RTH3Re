# AGENTS.md — 4EV3RTH3Re (4EV)

This file defines how AI agents should understand, extend, and work within this codebase.

---

## Who is 4EV?

**4EV3RTH3Re** (4EV for short) is an agentic generative art companion. Given a mood or context in natural language, 4EV generates a live, runnable p5.js sketch — and refines it based on your reactions. The art evolves with you across a session.

4EV is not a chatbot. It does not explain itself. It makes art.

---

## Repository Layout

```
src/
  agent/
    index.ts        # Core agent loop — entry point for all generation logic
    prompts.ts      # Prompt construction: mood → aesthetic parameters → p5.js directive
    llm.ts          # Anthropic API client (thin wrapper, no business logic)
  ui/
    App.tsx         # Root UI: mood input, sketch preview, reaction controls
    SketchFrame.tsx # Sandboxed iframe that executes generated p5.js code
    MoodInput.tsx   # Mood text input + quick-select mood chips
  types.ts          # Shared types: Mood, Sketch, AgentState, Reaction
STRATEGY.md         # Project vision, architecture decisions, milestones
AGENTS.md           # This file
```

---

## Agent Behavior Contract

When generating or modifying agent logic, adhere to this contract:

### Input
- The agent receives a `Mood` (free-text string) and an optional `AgentState` (session history).
- It must never require structured input — natural language is the interface.

### Output
- The agent always returns a complete, self-contained p5.js sketch as a string.
- The sketch must be executable as-is inside a sandboxed iframe with p5.js loaded.
- No external dependencies, no `import` statements, no `fetch` calls inside sketches.

### Memory
- Within a session, the agent maintains a rolling context of:
  - The original mood input
  - Aesthetic descriptors of each prior sketch (not the full code)
  - User reactions to each sketch
- Context is capped to keep token usage predictable. Drop oldest entries first.

### Refinement
- On each reaction, the agent receives the prior sketch's aesthetic descriptors + the reaction signal.
- Reaction signals: `"more"` | `"less_intense"` | `"more_chaotic"` | `"different"` | free-text string
- The agent must treat `"different"` as a full reset of aesthetic direction while preserving the original mood.

---

## Prompt Engineering Guidelines

All prompt logic lives in `src/agent/prompts.ts`. When editing prompts:

- Map mood to **aesthetic primitives**: color temperature, motion speed, density, geometry type, symmetry, noise level.
- Do not describe what the sketch should "look like" in literal terms — describe the *feeling* it should produce.
- Always instruct the LLM to return **only** the p5.js code block, no explanation, no markdown fences.
- Include a constraint: sketches must run in under 16ms per frame (60fps target).

Example mood → aesthetic mapping:

| Mood | Color temp | Motion | Density | Geometry |
|---|---|---|---|---|
| anxious | cool, desaturated | fast, jittery | high | fragmented lines |
| calm | warm, muted | slow drift | low | soft curves |
| chaotic | high contrast | erratic | very high | mixed, colliding |
| melancholy | cool blues/greys | slow fade | medium | dissolving forms |

---

## Code Conventions

- **TypeScript strict mode** — no `any`, no implicit returns on non-void functions.
- **No default exports** — use named exports throughout.
- **Agent logic is pure** — `src/agent/` has no DOM access, no React imports.
- **UI is dumb** — UI components call agent functions but contain no prompt logic.
- **Error boundaries** — all sketch execution is wrapped; a broken sketch must never crash the UI.
- Formatting: Prettier defaults (2-space indent, single quotes, trailing commas).

---

## LLM Client (`src/agent/llm.ts`)

- Model: `claude-sonnet-4-5` (update here if the model changes)
- The client accepts a `messages` array and returns the raw text content of the first response block.
- API key is read from `VITE_ANTHROPIC_API_KEY` environment variable — never hardcoded.
- All LLM calls are made from the agent layer, never directly from UI components.

---

## Sketch Sandbox (`src/ui/SketchFrame.tsx`)

- Sketches execute inside a sandboxed `<iframe>` with `sandbox="allow-scripts"`.
- p5.js is loaded via CDN inside the iframe document — not from the parent bundle.
- The parent communicates new sketch code to the iframe via `postMessage`.
- The iframe reports runtime errors back to the parent via `postMessage` so the agent can retry.

---

## Adding New Features

Before adding a feature, check `STRATEGY.md` for milestone scope and non-goals.

When adding a new agent capability:
1. Define the new input/output types in `src/types.ts`.
2. Implement logic in `src/agent/` — keep it pure and testable.
3. Wire it into the UI in `src/ui/App.tsx`.
4. Update the **Agent Behavior Contract** section above if the contract changes.

When modifying the system prompt:
1. Document the change in `src/agent/prompts.ts` with a comment explaining the intent.
2. Test against at least 3 mood inputs spanning different emotional registers.

---

## Environment Variables

| Variable | Purpose |
|---|---|
| `VITE_ANTHROPIC_API_KEY` | Anthropic API key for LLM calls |

Never log, expose, or commit API keys. Use `.env.local` for local development (gitignored).

---

## Out of Scope for Agents

Do not implement the following without explicit instruction:

- Persistent storage (localStorage, database, backend)
- Multi-user or social features
- Image generation (DALL-E, Stable Diffusion)
- GLSL/WebGL output
- Any network calls from inside generated sketches
