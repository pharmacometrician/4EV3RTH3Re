# Agentic Generative Art Friend — Strategy

## Vision

An agentic system that generates live, runnable p5.js sketches in response to your mood and context. The agent reads cues from you, produces code art, and refines its output based on your reactions — creating a feedback loop between human feeling and visual expression.

---

## Core Loop

```
User input (mood / context / reaction)
        ↓
   LLM Agent
        ↓
  p5.js sketch (generated code)
        ↓
  Live browser preview
        ↓
User reaction → back to agent
```

---

## Stack

| Layer | Choice | Rationale |
|---|---|---|
| **Language** | TypeScript | Type safety, single language across frontend and agent logic |
| **Art runtime** | p5.js | Browser-native, LLM-friendly API surface, large reference corpus |
| **LLM** | Anthropic Claude (claude-sonnet) | Strong code generation, nuanced instruction following |
| **UI** | React + Vite | Fast dev loop, easy iframe sandboxing for sketch preview |
| **Agent framework** | Custom (thin wrapper) | Keeps dependencies minimal; the loop is simple enough |

---

## Architecture

```
src/
  agent/
    index.ts          # Core agent loop
    prompts.ts        # System prompt + mood → sketch prompt construction
    llm.ts            # Anthropic API client wrapper
  ui/
    App.tsx           # Main UI: mood input, sketch preview, reaction controls
    SketchFrame.tsx   # Sandboxed iframe that executes p5.js code
    MoodInput.tsx     # Text input + optional mood selectors
  types.ts            # Shared types (Mood, Sketch, AgentState)
```

---

## Agent Behavior

### Mood Input
The user provides context in natural language — a word, a sentence, or a feeling. Examples:
- `"anxious and overstimulated"`
- `"calm sunday morning"`
- `"chaotic but excited"`

### Sketch Generation
The agent constructs a prompt that encodes:
- The mood as aesthetic constraints (color palette, motion speed, density, geometry)
- A directive to produce a complete, self-contained p5.js sketch
- Style memory from previous iterations in the session

### Refinement
After each sketch, the user can react:
- **"More of this"** — agent amplifies the current direction
- **"Less intense"** / **"More chaotic"** — directional nudges
- **"Try something different"** — agent resets with the same mood but a new approach
- Free-text feedback — agent interprets and adjusts

### Session Memory
Within a session, the agent maintains a short context window of:
- The original mood input
- Each sketch it generated (summarized as aesthetic descriptors)
- User reactions

This allows the art to evolve coherently rather than starting fresh each time.

---

## Milestones

### M1 — Skeleton
- [ ] Vite + React + TypeScript project scaffold
- [ ] p5.js sketch renders in a sandboxed iframe from a hardcoded string
- [ ] Basic UI: text input + preview pane

### M2 — Agent Loop
- [ ] Anthropic API integration
- [ ] System prompt that maps mood → p5.js aesthetic parameters
- [ ] Generated sketch code renders live in the iframe

### M3 — Feedback & Memory
- [ ] Reaction controls (buttons + free text)
- [ ] Session context passed back to agent on each iteration
- [ ] Sketch history panel (thumbnails or descriptors)

### M4 — Polish
- [ ] Refined system prompt with richer aesthetic vocabulary
- [ ] Error handling (invalid generated code, API failures)
- [ ] Export sketch as `.js` file or shareable URL

---

## Open Questions

- **Mood inference**: Should the agent ever infer mood from non-text signals (time of day, typing speed, etc.)?
- **Persistence**: Should sessions be saved across browser reloads?
- **Sharing**: Is a shareable sketch URL a priority?

---

## Non-Goals (for now)

- Multi-user / social features
- GLSL / WebGL output (possible future upgrade path from p5.js)
- Mobile-first UI
- Image generation (Stable Diffusion, DALL-E) — this is code art, not pixel art
