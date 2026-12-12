import { type FormEvent, useState } from 'react';
import { api } from '../lib/api';
import { SECTION_COLORS } from '../lib/colors';
import { ColorPicker } from './ColorPicker';

const initial = { name: '', emoji: '', color: SECTION_COLORS[0]!.value };

export function NewSectionForm({
  run,
}: {
  run: (action: () => Promise<unknown>) => Promise<void>;
}) {
  const [draft, setDraft] = useState(initial);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim()) return;
    await run(() => api.createSection({ ...draft, name: draft.name.trim() }));
    setDraft(initial);
  };

  return (
    <form className="new-section" onSubmit={submit}>
      <h2>Nouvelle section</h2>
      <div className="field-row">
        <label className="field field--emoji">
          <span>Emoji</span>
          <input
            value={draft.emoji}
            maxLength={8}
            placeholder="🌙"
            onChange={(event) => setDraft({ ...draft, emoji: event.target.value })}
          />
        </label>
        <label className="field">
          <span>Nom</span>
          <input
            value={draft.name}
            maxLength={40}
            placeholder="Sommeil, Lecture, Soin de soi…"
            required
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          />
        </label>
      </div>
      <ColorPicker value={draft.color} onChange={(color) => setDraft({ ...draft, color })} />
      <button
        type="submit"
        className="pill-button pill-button--primary"
        disabled={!draft.name.trim()}
      >
        Créer la section
      </button>
    </form>
  );
}
