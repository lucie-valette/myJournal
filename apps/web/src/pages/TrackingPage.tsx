import { type CSSProperties, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { EmptyState } from '../components/EmptyState';
import { Heatmap } from '../components/Heatmap';
import { api, type HabitStats, type Section } from '../lib/api';
import { todayIso } from '../lib/dates';
import {
  PERIODS,
  type Period,
  buildWeeks,
  cellSizeFor,
  isPeriod,
  level,
  periodStart,
  shade,
} from '../lib/heatmap';

type View = 'cases' | 'sections';

interface TrackingData {
  key: string;
  sections: Section[];
  stats: Map<number, HabitStats>;
}

export function TrackingPage() {
  const [params, setParams] = useSearchParams();
  const period: Period = isPeriod(params.get('periode')) ? (params.get('periode') as Period) : '3m';
  const view: View = params.get('vue') === 'sections' ? 'sections' : 'cases';
  const to = todayIso();
  const from = periodStart(to, period);
  const key = `${from}:${to}`;
  const weeks = useMemo(() => buildWeeks(from, to), [from, to]);
  const days = weeks.flat().filter(Boolean).length;

  const [data, setData] = useState<TrackingData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.listSections(), api.habitStats(from, to)])
      .then(([sections, stats]) => {
        if (cancelled) return;
        setData({ key, sections, stats: new Map(stats.map((stat) => [stat.habitId, stat])) });
        setError(null);
      })
      .catch(() => {
        if (!cancelled) setError('Impossible de charger ton suivi.');
      });
    return () => {
      cancelled = true;
    };
  }, [from, to, key]);

  const update = (changes: Record<string, string>) =>
    setParams({ periode: period, vue: view, ...changes });

  const ready = data?.key === key ? data : null;
  const sections = ready?.sections.filter((section) => section.habits.length > 0) ?? [];

  return (
    <section className="tracking">
      <h1 className="page-title">Suivi</h1>

      <div className="tracking__controls">
        <Segmented
          label="Période"
          value={period}
          options={PERIODS.map(({ value, label }) => ({ value, label }))}
          onChange={(value) => update({ periode: value })}
        />
        <Segmented
          label="Affichage"
          value={view}
          options={[
            { value: 'cases', label: 'Par case' },
            { value: 'sections', label: 'Par section' },
          ]}
          onChange={(value) => update({ vue: value })}
        />
      </div>

      {error && (
        <EmptyState title={error} mood="dodo">
          Vérifie que le serveur tourne, puis réessaie.
        </EmptyState>
      )}

      {ready && sections.length === 0 && (
        <EmptyState title="Rien à suivre pour l’instant." mood="dodo">
          <Link className="pill-button" to="/cases">
            Créer mes cases
          </Link>
        </EmptyState>
      )}

      <div className="tracking__list">
        {ready &&
          sections.map((section) => (
            <article
              key={section.id}
              className="tracking-card"
              style={{ '--section': section.color } as CSSProperties}
            >
              <header className="tracking-card__header">
                <span className="section-card__emoji" aria-hidden="true">
                  {section.emoji || '✿'}
                </span>
                <h2>{section.name}</h2>
              </header>

              {view === 'sections' ? (
                <SectionHeatmap
                  section={section}
                  stats={ready.stats}
                  weeks={weeks}
                  cellSize={cellSizeFor(period)}
                />
              ) : (
                section.habits.map((habit) => {
                  const stats = ready.stats.get(habit.id);
                  const checked = new Set(stats?.dates ?? []);
                  return (
                    <div key={habit.id} className="tracking-habit">
                      <h3 className="tracking-habit__label">{habit.label}</h3>
                      <HabitSummary stats={stats} days={days} />
                      <Heatmap
                        weeks={weeks}
                        cellSize={cellSizeFor(period)}
                        label={`${habit.label} : ${checked.size} jours cochés sur la période`}
                        cell={(day) =>
                          checked.has(day)
                            ? { fill: section.color, title: 'cochée' }
                            : { fill: undefined, title: 'pas cochée' }
                        }
                      />
                    </div>
                  );
                })
              )}
            </article>
          ))}
      </div>

      {ready && sections.length > 0 && <Legend view={view} />}
    </section>
  );
}

function HabitSummary({ stats, days }: { stats: HabitStats | undefined; days: number }) {
  const total = stats?.total ?? 0;
  const rate = days > 0 ? Math.round((total / days) * 100) : 0;
  const current = stats?.current ?? 0;
  const best = stats?.best ?? 0;

  return (
    <dl className="habit-stats">
      <div
        className={current > 0 ? 'habit-stats__item habit-stats__item--hot' : 'habit-stats__item'}
      >
        <dt>
          <span aria-hidden="true">🔥</span> Série en cours
        </dt>
        <dd>{plural(current, 'jour')}</dd>
      </div>
      <div className="habit-stats__item">
        <dt>
          <span aria-hidden="true">🏆</span> Record
        </dt>
        <dd>{plural(best, 'jour')}</dd>
      </div>
      <div className="habit-stats__item">
        <dt>
          <span aria-hidden="true">🌱</span> Régularité
        </dt>
        <dd>
          {rate} %{' '}
          <small>
            ({total}/{days})
          </small>
        </dd>
      </div>
    </dl>
  );
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count > 1 ? 's' : ''}`;
}

function SectionHeatmap({
  section,
  stats,
  weeks,
  cellSize,
}: {
  section: Section;
  stats: Map<number, HabitStats>;
  weeks: (string | null)[][];
  cellSize: number;
}) {
  const counts = new Map<string, number>();
  for (const habit of section.habits) {
    for (const day of stats.get(habit.id)?.dates ?? []) {
      counts.set(day, (counts.get(day) ?? 0) + 1);
    }
  }
  const total = section.habits.length;

  return (
    <div className="tracking-habit">
      <Heatmap
        weeks={weeks}
        cellSize={cellSize}
        label={`${section.name} : cases cochées par jour`}
        cell={(day) => {
          const count = counts.get(day) ?? 0;
          return {
            fill: shade(section.color, level(count / total)),
            title: `${count} case${count > 1 ? 's' : ''} sur ${total}`,
          };
        }}
      />
    </div>
  );
}

function Legend({ view }: { view: View }) {
  return (
    <p className="tracking__legend" aria-hidden="true">
      {view === 'sections' ? (
        <>
          Moins
          {([0, 1, 2, 3, 4] as const).map((value) => (
            <span
              key={value}
              className="heatmap__cell"
              data-filled={value > 0}
              style={{ background: shade('var(--lavande)', value) }}
            />
          ))}
          Plus
        </>
      ) : (
        <>
          <span className="heatmap__cell" /> pas cochée
          <span
            className="heatmap__cell"
            data-filled="true"
            style={{ background: 'var(--lavande)' }}
          />{' '}
          cochée
        </>
      )}
      <span className="tracking__hint">Clique sur une case pour ouvrir la journée.</span>
    </p>
  );
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          className="segmented__option"
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
