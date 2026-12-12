import { type CSSProperties, type FormEvent, useState } from 'react';
import { api, type Habit, type Section } from '../lib/api';
import { ColorPicker } from './ColorPicker';

type Run = (action: () => Promise<unknown>) => Promise<void>;

interface SectionCardProps {
  section: Section;
  isFirst: boolean;
  isLast: boolean;
  run: Run;
}

export function SectionCard({ section, isFirst, isLast, run }: SectionCardProps) {
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [draft, setDraft] = useState({
    name: section.name,
    emoji: section.emoji,
    color: section.color,
  });
  const [newHabit, setNewHabit] = useState('');

  const saveSection = async (event: FormEvent) => {
    event.preventDefault();
    await run(() => api.updateSection(section.id, draft));
    setEditing(false);
  };

  const addHabit = async (event: FormEvent) => {
    event.preventDefault();
    const label = newHabit.trim();
    if (!label) return;
    setNewHabit('');
    await run(() => api.createHabit(section.id, label));
  };

  return (
    <article className="section-card" style={{ '--section': section.color } as CSSProperties}>
      <header className="section-card__header">
        <span className="section-card__emoji" aria-hidden="true">
          {section.emoji || '✿'}
        </span>
        <h2>{section.name}</h2>
        <div className="section-card__tools">
          <button
            type="button"
            className="icon-button"
            disabled={isFirst}
            aria-label={`Monter la section ${section.name}`}
            onClick={() => run(() => api.moveSection(section.id, 'up'))}
          >
            ↑
          </button>
          <button
            type="button"
            className="icon-button"
            disabled={isLast}
            aria-label={`Descendre la section ${section.name}`}
            onClick={() => run(() => api.moveSection(section.id, 'down'))}
          >
            ↓
          </button>
          <button
            type="button"
            className="icon-button"
            aria-expanded={editing}
            aria-label={`Modifier la section ${section.name}`}
            onClick={() => setEditing((value) => !value)}
          >
            ✎
          </button>
        </div>
      </header>

      {editing && (
        <form className="section-card__edit" onSubmit={saveSection}>
          <div className="field-row">
            <label className="field field--emoji">
              <span>Emoji</span>
              <input
                value={draft.emoji}
                maxLength={8}
                onChange={(event) => setDraft({ ...draft, emoji: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Nom</span>
              <input
                value={draft.name}
                maxLength={40}
                required
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              />
            </label>
          </div>
          <ColorPicker value={draft.color} onChange={(color) => setDraft({ ...draft, color })} />
          <div className="actions">
            <button type="submit" className="pill-button pill-button--primary">
              Enregistrer la section
            </button>
            {confirmDelete ? (
              <button
                type="button"
                className="pill-button pill-button--danger"
                onClick={() => run(() => api.deleteSection(section.id))}
              >
                Oui, supprimer « {section.name} » et ses cases
              </button>
            ) : (
              <button type="button" className="link-button" onClick={() => setConfirmDelete(true)}>
                Supprimer la section
              </button>
            )}
          </div>
        </form>
      )}

      <ul className="habit-list">
        {section.habits.map((habit, index) => (
          <HabitRow
            key={habit.id}
            habit={habit}
            isFirst={index === 0}
            isLast={index === section.habits.length - 1}
            run={run}
          />
        ))}
      </ul>

      <form className="habit-add" onSubmit={addHabit}>
        <label className="visually-hidden" htmlFor={`new-habit-${section.id}`}>
          Nouvelle case dans {section.name}
        </label>
        <input
          id={`new-habit-${section.id}`}
          value={newHabit}
          maxLength={80}
          placeholder="Nouvelle case, ex. « Marcher 30 min »"
          onChange={(event) => setNewHabit(event.target.value)}
        />
        <button type="submit" className="pill-button" disabled={newHabit.trim() === ''}>
          Ajouter
        </button>
      </form>
    </article>
  );
}

interface HabitRowProps {
  habit: Habit;
  isFirst: boolean;
  isLast: boolean;
  run: Run;
}

function HabitRow({ habit, isFirst, isLast, run }: HabitRowProps) {
  const [label, setLabel] = useState(habit.label);

  const rename = () => {
    const trimmed = label.trim();
    if (!trimmed) {
      setLabel(habit.label);
    } else if (trimmed !== habit.label) {
      void run(() => api.updateHabit(habit.id, trimmed));
    }
  };

  return (
    <li className="habit-row">
      <span className="habit-row__box" aria-hidden="true" />
      <input
        className="habit-row__label"
        value={label}
        maxLength={80}
        aria-label={`Libellé de la case ${habit.label}`}
        onChange={(event) => setLabel(event.target.value)}
        onBlur={rename}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur();
          if (event.key === 'Escape') setLabel(habit.label);
        }}
      />
      <button
        type="button"
        className="icon-button"
        disabled={isFirst}
        aria-label={`Monter ${habit.label}`}
        onClick={() => run(() => api.moveHabit(habit.id, 'up'))}
      >
        ↑
      </button>
      <button
        type="button"
        className="icon-button"
        disabled={isLast}
        aria-label={`Descendre ${habit.label}`}
        onClick={() => run(() => api.moveHabit(habit.id, 'down'))}
      >
        ↓
      </button>
      <button
        type="button"
        className="icon-button icon-button--danger"
        aria-label={`Supprimer ${habit.label}`}
        onClick={() => run(() => api.deleteHabit(habit.id))}
      >
        ×
      </button>
    </li>
  );
}
