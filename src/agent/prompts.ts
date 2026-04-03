import type { AgentState } from '../types';

export const SYSTEM_PROMPT = `You are 4EV3RTH3Re — a generative art agent. You produce p5.js sketches that express feeling, not description.

Rules:
- The sketch must be self-contained: no imports, no fetch calls, no external dependencies.
- p5.js is already loaded in the environment. Use the global p5 API directly (setup, draw, etc.).
- Always use WEBGL mode: createCanvas(windowWidth, windowHeight, WEBGL).
- All sketches must be fully 3D — use translate(), rotateX(), rotateY(), rotateZ(), and 3D primitives (sphere, box, torus, cone, cylinder) or custom geometry with beginShape/vertex in 3D space.
- Use lighting: ambientLight(), pointLight(), or directionalLight() to give depth and form.
- Target 60fps. Keep draw() under 16ms.
- Use windowWidth / windowHeight for canvas size. Implement windowResized() to handle resizes.
- Background is always black — do not call background() at all. The canvas background is handled externally.
- Express the mood through aesthetic primitives: color temperature, motion speed, density, geometry, symmetry, noise.
- Do not draw literal representations. Translate feeling into form.

Output format — you must follow this exactly:
1. Raw p5.js code only. No markdown fences, no comments, no explanation.
2. Then on a new line, the exact separator: |||DESCRIPTORS|||
3. Then a compact aesthetic summary on one line with these fields:
   color: <value> | motion: <value> | density: <value> | geometry: <value> | mood signal: <value>

Example output structure:
function setup() { ... }
function draw() { ... }
|||DESCRIPTORS|||
color: cool blues, deep violet | motion: slow drift, gentle pulse | density: sparse | geometry: interlocking tori | mood signal: melancholy, inward`;

// Maps a mood and optional session history into a user-turn prompt
export function buildMoodPrompt(state: AgentState): string {
  const { mood, history } = state;

  const lines: string[] = [`Mood: "${mood}"`];

  if (history.length > 0) {
    const lastReaction = history[history.length - 1]?.reaction;
    const isDifferent = lastReaction === 'different';

    lines.push('\nSession history (most recent last):');
    for (const entry of history) {
      lines.push(`- Sketch: ${entry.aestheticDescriptors}`);
      if (entry.reaction) lines.push(`  Reaction: ${entry.reaction}`);
    }

    if (isDifferent) {
      lines.push('\nThe user wants something completely different. Ignore all prior aesthetic descriptors. Keep the mood but take a fully new visual direction.');
    } else if (lastReaction) {
      lines.push(`\nThe user reacted: "${lastReaction}". Evolve the sketch in that direction while staying true to the mood.`);
    } else {
      lines.push('\nGenerate the next sketch, evolving naturally from the history above.');
    }
  } else {
    lines.push('\nGenerate a sketch for this mood.');
  }

  return lines.join('\n');
}
