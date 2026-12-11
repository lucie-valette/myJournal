import { type FormEvent, useState } from 'react';
import { MOOD_PALETTE } from '../lib/moods';

interface MoodPickerProps {
  value: string[];
  onChange: (moods: string[]) => void;
  max?: number;
  disabled?: boolean;
}

export function MoodPicker({ value, onChange, max = 5, disabled = false }: MoodPickerProps) {
  const [custom, setCustom] = useState('');
  const isFull = value.length >= max;

  const toggle = (emoji: string) => {
    if (value.includes(emoji)) {
      onChange(value.filter((mood) => mood !== emoji));
    } else if (!isFull) {
      onChange([...value, emoji]);
    }
  };

  const addCustom = (event: FormEvent) => {
    event.preventDefault();
    const emoji = custom.trim();
    if (emoji && !value.includes(emoji) && !isFull) {
      onChange([...value, emoji]);
    }
    setCustom('');
  };

  const extras = value.filter((mood) => !MOOD_PALETTE.includes(mood));

  return (
    <fieldset className="moods" disabled={disabled}>
      <legend className="sheet__label">
        Comment je me sens ?
        <span className="moods__count">
          {value.length}/{max}
        </span>
      </legend>

      <div className="moods__grid">
        {[...MOOD_PALETTE, ...extras].map((emoji) => {
          const selected = value.includes(emoji);
          return (
            <button
              key={emoji}
              type="button"
              className="moods__emoji"
              aria-pressed={selected}
              aria-label={`${selected ? 'Retirer' : 'Ajouter'} ${emoji}`}
              disabled={!selected && isFull}
              onClick={() => toggle(emoji)}
            >
              {emoji}
            </button>
          );
        })}
      </div>

      <form className="moods__custom" onSubmit={addCustom}>
        <label htmlFor="custom-mood">Un autre emoji ?</label>
        <input
          id="custom-mood"
          value={custom}
          maxLength={8}
          placeholder="ex. 🌸"
          disabled={isFull}
          onChange={(event) => setCustom(event.target.value)}
        />
        <button type="submit" className="pill-button" disabled={isFull || custom.trim() === ''}>
          Ajouter
        </button>
      </form>
    </fieldset>
  );
}
