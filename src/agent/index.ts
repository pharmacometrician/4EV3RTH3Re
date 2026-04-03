import { callLLM } from './llm';
import { SYSTEM_PROMPT, buildMoodPrompt } from './prompts';
import type { AgentState, Mood, SketchEntry } from '../types';

const MAX_HISTORY = 5;

// Generates a new sketch from a mood string and optional prior session state
export async function generateSketch(
  mood: Mood,
  state: AgentState | null,
): Promise<{ code: string; nextState: AgentState }> {
  const currentState: AgentState = state ?? { mood, history: [] };

  const userPrompt = buildMoodPrompt(currentState);

  const raw = await callLLM(SYSTEM_PROMPT, [
    { role: 'user', content: userPrompt },
  ]);

  // Strip markdown code fences if the model wraps the output despite instructions
  const stripped = raw.replace(/^```[\w]*\n?/m, '').replace(/```\s*$/m, '').trim();

  // Remove any background() calls — black is enforced at the container level
  const code = stripped.replace(/^\s*background\s*\([^)]*\)\s*;?\s*$/gm, '');

  // Summarise the new sketch aesthetically (placeholder — will be enriched in M3)
  const aestheticDescriptors = `sketch generated for mood "${mood}"`;

  const entry: SketchEntry = { code, aestheticDescriptors };

  const nextState: AgentState = {
    mood,
    history: [...currentState.history, entry].slice(-MAX_HISTORY),
  };

  return { code, nextState };
}

// Records a reaction against the last sketch and returns updated state
export function applyReaction(
  state: AgentState,
  reaction: string,
): AgentState {
  if (state.history.length === 0) return state;

  const history = [...state.history];
  history[history.length - 1] = {
    ...history[history.length - 1],
    reaction,
  };

  return { ...state, history };
}
