export type Mood = string;

export type Reaction =
  | 'more'
  | 'less_intense'
  | 'more_chaotic'
  | 'different'
  | string;

export interface SketchEntry {
  code: string;
  aestheticDescriptors: string;
  reaction?: Reaction;
}

export interface AgentState {
  mood: Mood;
  history: SketchEntry[];
}
