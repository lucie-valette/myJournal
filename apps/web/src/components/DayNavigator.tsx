import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { addDays, formatDayTitle, formatYear, todayIso } from '../lib/dates';

export function DayNavigator({ date }: { date: string }) {
  const navigate = useNavigate();
  const today = todayIso();
  const previous = addDays(date, -1);
  const next = addDays(date, 1);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      // Dans un champ de texte, Alt + flèche sert à se déplacer de mot en mot.
      if (!event.altKey || target?.closest('input, textarea')) return;
      if (event.key === 'ArrowLeft') navigate(`/jour/${previous}`);
      if (event.key === 'ArrowRight') navigate(`/jour/${next}`);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate, previous, next]);

  return (
    <div className="day-nav">
      <Link
        className="round-button"
        to={`/jour/${previous}`}
        aria-label="Jour précédent"
        title="Jour précédent (Alt + ←)"
      >
        ‹
      </Link>
      <div className="day-nav__title">
        <h1>{formatDayTitle(date)}</h1>
        <p className="day-nav__year">
          {formatYear(date)}
          {date === today && <span className="badge">aujourd'hui</span>}
        </p>
      </div>
      <Link
        className="round-button"
        to={`/jour/${next}`}
        aria-label="Jour suivant"
        title="Jour suivant (Alt + →)"
      >
        ›
      </Link>
      {date !== today && (
        <Link className="pill-button" to={`/jour/${today}`}>
          Revenir à aujourd'hui
        </Link>
      )}
    </div>
  );
}
