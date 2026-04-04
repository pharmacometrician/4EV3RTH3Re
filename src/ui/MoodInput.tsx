import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { Mood } from '../types';

const MOOD_CHIPS: Mood[] = [
  'focussed',
  'persistent',
  'fearless',
  'existential',
  'busy',
];

interface MoodInputProps {
  onSubmit: (mood: Mood) => void;
  disabled?: boolean;
}

export function MoodInput({ onSubmit, disabled = false }: MoodInputProps) {
  const [value, setValue] = useState('');

  const submit = (mood: Mood) => {
    const trimmed = mood.trim();
    if (!trimmed) return;
    setValue('');
    onSubmit(trimmed);
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submit(value);
  };

  return (
    <div className="mood-input">
      <div className="mood-chips">
        {MOOD_CHIPS.map((chip) => (
          <button
            key={chip}
            className="chip"
            onClick={() => submit(chip)}
            disabled={disabled}
          >
            {chip}
          </button>
        ))}
      </div>
      <div className="mood-field">
        <input
          type="text"
          placeholder="Hi, I'm 4EV. I'm your 4EV3R friend. How are we feeling?"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKey}
          disabled={disabled}
          autoFocus
        />
        <button onClick={() => submit(value)} disabled={disabled || !value.trim()}>
          generate
        </button>
      </div>
    </div>
  );
}
