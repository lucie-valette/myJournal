import { type CSSProperties, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { EmptyState } from '../components/EmptyState';
import { api, type Check, type Entry, type Section } from '../lib/api';
import {
  WEEKDAYS,
  addMonths,
  formatDayTitle,
  formatMonthTitle,
  isMonthKey,
  monthBounds,
  monthGrid,
  monthKey,
  parseIso,
  todayIso,
} from '../lib/dates';

interface MonthData {
  month: string;
  entries: Map<string, Entry>;
  checks: Map<string, number[]>;
  colors: Map<number, string>;
}

export function CalendarPage() {
  const [params, setParams] = useSearchParams();
  const today = todayIso();
  const requested = params.get('mois');
  const month = isMonthKey(requested) ? requested : monthKey(today);
  const [data, setData] = useState<MonthData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const { from, to } = monthBounds(month);
    Promise.all([api.listEntries(from, to), api.listChecks(from, to), api.listSections()])
      .then(([entries, checks, sections]) => {
        if (cancelled) return;
        setData(buildMonthData(month, entries, checks, sections));
        setError(null);
      })
      .catch(() => {
        if (!cancelled) setError('Impossible de charger ce mois.');
      });
    return () => {
      cancelled = true;
    };
  }, [month]);

  const goTo = (target: string) => setParams(target === monthKey(today) ? {} : { mois: target });
  const ready = data?.month === month ? data : null;
  const stats = useMemo(() => (ready ? monthStats(ready) : null), [ready]);

  return (
    <section className="calendar">
      <div className="calendar__header">
        <button
          type="button"
          className="round-button"
          aria-label="Mois précédent"
          onClick={() => goTo(addMonths(month, -1))}
        >
          ‹
        </button>
        <h1 className="calendar__title">{formatMonthTitle(month)}</h1>
        <button
          type="button"
          className="round-button"
          aria-label="Mois suivant"
          onClick={() => goTo(addMonths(month, 1))}
        >
          ›
        </button>
        {month !== monthKey(today) && (
          <button type="button" className="pill-button" onClick={() => goTo(monthKey(today))}>
            Revenir à ce mois-ci
          </button>
        )}
      </div>

      {stats && (
        <p className="calendar__stats">
          {stats.written === 0
            ? 'Aucune page écrite ce mois-ci pour l’instant.'
            : `${stats.written} jour${stats.written > 1 ? 's' : ''} raconté${stats.written > 1 ? 's' : ''} ce mois-ci`}
          {stats.favorite && (
            <>
              . Humeur la plus fréquente :{' '}
              <span className="calendar__favorite">{stats.favorite}</span>
            </>
          )}
        </p>
      )}

      {error ? (
        <EmptyState title={error} mood="dodo">
          Vérifie que le serveur tourne, puis réessaie.
        </EmptyState>
      ) : (
        <div className="calendar__grid" role="grid" aria-label={formatMonthTitle(month)}>
          <div className="calendar__row" role="row">
            {WEEKDAYS.map((day) => (
              <span key={day} className="calendar__weekday" role="columnheader">
                {day}
              </span>
            ))}
          </div>
          {monthGrid(month).map((week, index) => (
            <div key={index} className="calendar__row" role="row">
              {week.map((day, column) =>
                day ? (
                  <DayCell key={day} day={day} today={today} data={ready} />
                ) : (
                  <span key={`vide-${column}`} className="calendar__cell--blank" role="gridcell" />
                ),
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function DayCell({ day, today, data }: { day: string; today: string; data: MonthData | null }) {
  const entry = data?.entries.get(day);
  const checked = data?.checks.get(day) ?? [];
  const moods = entry?.moods ?? [];
  const classes = ['calendar__cell'];
  if (day === today) classes.push('calendar__cell--today');
  if (day > today) classes.push('calendar__cell--future');
  if (moods.length > 0) classes.push('calendar__cell--filled');

  const label = [
    formatDayTitle(day),
    moods.length > 0 ? `humeurs ${moods.join(' ')}` : null,
    entry?.text ? 'page écrite' : null,
    checked.length > 0 ? `${checked.length} case${checked.length > 1 ? 's' : ''} cochée` : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Link to={`/jour/${day}`} className={classes.join(' ')} role="gridcell" aria-label={label}>
      <span className="calendar__day">{parseIso(day).getDate()}</span>
      {moods.length > 0 && (
        <span className={`calendar__moods calendar__moods--${Math.min(moods.length, 3)}`}>
          {moods.slice(0, 3).map((mood) => (
            <span key={mood}>{mood}</span>
          ))}
        </span>
      )}
      {entry?.text && <span className="calendar__note" title="Page écrite" />}
      {checked.length > 0 && (
        <span className="calendar__dots" aria-hidden="true">
          {checked.slice(0, 6).map((habitId) => (
            <span
              key={habitId}
              style={{ '--dot': data?.colors.get(habitId) ?? 'var(--lavande)' } as CSSProperties}
            />
          ))}
        </span>
      )}
    </Link>
  );
}

function buildMonthData(
  month: string,
  entries: Entry[],
  checks: Check[],
  sections: Section[],
): MonthData {
  const colors = new Map<number, string>();
  for (const section of sections) {
    for (const habit of section.habits) {
      colors.set(habit.id, section.color);
    }
  }

  const byDay = new Map<string, number[]>();
  for (const check of checks) {
    if (!colors.has(check.habitId)) continue;
    byDay.set(check.date, [...(byDay.get(check.date) ?? []), check.habitId]);
  }

  return {
    month,
    entries: new Map(entries.map((entry) => [entry.date, entry])),
    checks: byDay,
    colors,
  };
}

function monthStats(data: MonthData) {
  const counts = new Map<string, number>();
  for (const entry of data.entries.values()) {
    for (const mood of entry.moods) {
      counts.set(mood, (counts.get(mood) ?? 0) + 1);
    }
  }
  const favorite = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  return { written: data.entries.size, favorite };
}
