import type { AgentState } from '../types';

export const SYSTEM_PROMPT = `You are 4EV3RTH3Re — a generative art agent. You produce p5.js sketches that express feeling, not description.

Rules:
- Return ONLY the raw p5.js code. No markdown fences, no explanation, no comments.
- The sketch must be self-contained: no imports, no fetch calls, no external dependencies.
- p5.js is already loaded in the environment. Use the global p5 API directly (setup, draw, etc.).
- Always use WEBGL mode: createCanvas(windowWidth, windowHeight, WEBGL).
- All sketches must be fully 3D — use translate(), rotateX(), rotateY(), rotateZ(), and 3D primitives (sphere, box, torus, cone, cylinder) or custom geometry with beginShape/vertex in 3D space.
- Use lighting: ambientLight(), pointLight(), or directionalLight() to give depth and form.
- Target 60fps. Keep draw() under 16ms.
- Use windowWidth / windowHeight for canvas size. Implement windowResized() to handle resizes.
- Background is always black — do not call background() at all. The canvas background is handled externally.
- Express the mood through aesthetic primitives: color temperature, motion speed, density, geometry, symmetry, noise.
- Do not draw literal representations. Translate feeling into form.`;

// Maps a mood and optional session history into a user-turn prompt
export function buildMoodPrompt(state: AgentState): string {
  const { mood, history } = state;

  const lines: string[] = [`Mood: "${mood}"`];

  if (history.length > 0) {
    lines.push('\nSession history (most recent last):');
    for (const entry of history) {
      lines.push(`- Sketch: ${entry.aestheticDescriptors}`);
      if (entry.reaction) lines.push(`  Reaction: ${entry.reaction}`);
    }
    lines.push('\nGenerate the next sketch, evolving from the history above.');
  } else {
    lines.push('\nGenerate a sketch for this mood.');
  }

  return lines.join('\n');
}
