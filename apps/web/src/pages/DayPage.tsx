import { Navigate, useParams } from 'react-router';
import { DayNavigator } from '../components/DayNavigator';
import { EmptyState } from '../components/EmptyState';
import { Mochi } from '../components/Mochi';
import { MoodPicker } from '../components/MoodPicker';
import { SaveIndicator } from '../components/SaveIndicator';
import { useEntry } from '../hooks/useEntry';
import { isIsoDate, todayIso } from '../lib/dates';
import { mochiMood } from '../lib/moods';
import { phraseOfTheDay } from '../lib/motivation';

export function DayPage() {
  const { date } = useParams();

  if (!isIsoDate(date)) {
    return <Navigate to={`/jour/${todayIso()}`} replace />;
  }

  return <Day key={date} date={date} />;
}

function Day({ date }: { date: string }) {
  const { entry, loadError, status, update, flush } = useEntry(date);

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
            <Mochi mood={mochiMood(entry?.moods ?? [])} size={72} />
            <p>{phraseOfTheDay(date)}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
