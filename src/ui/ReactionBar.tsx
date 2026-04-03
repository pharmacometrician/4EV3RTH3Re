import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { Reaction } from '../types';

const PRESET_REACTIONS: { label: string; value: Reaction }[] = [
  { label: 'more', value: 'more' },
  { label: 'less intense', value: 'less_intense' },
  { label: 'more chaotic', value: 'more_chaotic' },
  { label: 'different', value: 'different' },
];

interface ReactionBarProps {
  onReact: (reaction: Reaction) => void;
  disabled?: boolean;
}

export function ReactionBar({ onReact, disabled = false }: ReactionBarProps) {
  const [freeText, setFreeText] = useState('');

  const submitFreeText = () => {
    const trimmed = freeText.trim();
    if (!trimmed) return;
    setFreeText('');
    onReact(trimmed);
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submitFreeText();
  };

  return (
    <div className="reaction-bar">
      <div className="reaction-label">react</div>
      <div className="reaction-presets">
        {PRESET_REACTIONS.map((r) => (
          <button
            key={r.value}
            className={`reaction-btn${r.value === 'different' ? ' reaction-btn--different' : ''}`}
            onClick={() => onReact(r.value)}
            disabled={disabled}
          >
            {r.label}
          </button>
        ))}
      </div>
      <div className="reaction-free">
        <input
          type="text"
          placeholder="or tell 4EV what to change..."
          value={freeText}
          onChange={(e) => setFreeText(e.target.value)}
          onKeyDown={handleKey}
          disabled={disabled}
        />
        <button
          onClick={submitFreeText}
          disabled={disabled || !freeText.trim()}
        >
          send
        </button>
      </div>
    </div>
  );
}
