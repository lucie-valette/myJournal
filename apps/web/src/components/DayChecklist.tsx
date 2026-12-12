import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import type { Section } from '../lib/api';

interface DayChecklistProps {
  sections: Section[];
  checked: Set<number>;
  onToggle: (habitId: number) => void;
}

export function DayChecklist({ sections, checked, onToggle }: DayChecklistProps) {
  const withHabits = sections.filter((section) => section.habits.length > 0);

  if (withHabits.length === 0) {
    return (
      <div className="checklist checklist--empty">
        <p>Tu n’as pas encore de cases à cocher.</p>
        <Link className="pill-button" to="/cases">
          Créer mes cases
        </Link>
      </div>
    );
  }

  return (
    <div className="checklist">
      <h2 className="checklist__title">Mes cases du jour</h2>
      {withHabits.map((section) => (
        <fieldset
          key={section.id}
          className="checklist__section"
          style={{ '--section': section.color } as CSSProperties}
        >
          <legend className="checklist__legend">
            {section.emoji && <span aria-hidden="true">{section.emoji}</span>} {section.name}
          </legend>
          {section.habits.map((habit) => (
            <label key={habit.id} className="check">
              <input
                type="checkbox"
                className="check__input"
                checked={checked.has(habit.id)}
                onChange={() => onToggle(habit.id)}
              />
              <span className="check__label">{habit.label}</span>
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}
