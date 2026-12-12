import { Navigate, useParams } from 'react-router';
import { DayChecklist } from '../components/DayChecklist';
import { DayNavigator } from '../components/DayNavigator';
import { EmptyState } from '../components/EmptyState';
import { Mochi } from '../components/Mochi';
import { MoodPicker } from '../components/MoodPicker';
import { SaveIndicator } from '../components/SaveIndicator';
import { useDayChecks } from '../hooks/useDayChecks';
import { useEntry } from '../hooks/useEntry';
import { isIsoDate, todayIso } from '../lib/dates';
import { mochiMood } from '../lib/moods';
import { progressMessage } from '../lib/motivation';

export function DayPage() {
  const { date } = useParams();

  if (!isIsoDate(date)) {
    return <Navigate to={`/jour/${todayIso()}`} replace />;
  }

  return <Day key={date} date={date} />;
}

function Day({ date }: { date: string }) {
  const { entry, loadError, status, update, flush } = useEntry(date);
  const checks = useDayChecks(date);
  const allDone = checks.total > 0 && checks.done >= checks.total;

  return (
    <div className="day">
      <DayNavigator date={date} />

      <div className="day__layout">
        <article className="sheet" aria-busy={entry === null}>
          {loadError ? (
            <EmptyState title={loadError} mood="dodo">
              Vérifie que le serveur tourne, puis recharge la page.
            </EmptyState>
          ) : (
            <>
              <MoodPicker
                value={entry?.moods ?? []}
                disabled={entry === null}
                onChange={(moods) => update({ moods }, { immediate: true })}
              />
              <label className="sheet__label" htmlFor="journal-text">
                Mon journal
              </label>
              <textarea
                id="journal-text"
                className="sheet__text"
                placeholder="Raconte-moi ta journée…"
                value={entry?.text ?? ''}
                disabled={entry === null}
                onChange={(event) => update({ text: event.target.value })}
                onBlur={() => void flush()}
              />
              <SaveIndicator status={status} />
            </>
          )}
        </article>

        <aside className="day__aside">
          <div className="bubble">
            <Mochi
              mood={allDone ? 'ravi' : mochiMood(entry?.moods ?? [])}
              size={72}
              className={allDone ? 'mochi--fete' : undefined}
            />
            <p aria-live="polite">{progressMessage(date, checks.done, checks.total)}</p>
          </div>

          {checks.total > 0 && (
            <div
              className="progress"
              role="progressbar"
              aria-label="Cases cochées aujourd’hui"
              aria-valuemin={0}
              aria-valuemax={checks.total}
              aria-valuenow={checks.done}
            >
              <span
                data-empty={checks.done === 0}
                style={{ width: `${(checks.done / checks.total) * 100}%` }}
              />
            </div>
          )}

          {checks.error && (
            <p className="alert" role="alert">
              {checks.error}
            </p>
          )}
          {checks.sections && (
            <DayChecklist
              sections={checks.sections}
              checked={checks.checked}
              onToggle={(habitId) => void checks.toggle(habitId)}
            />
          )}
        </aside>
      </div>
    </div>
  );
}
