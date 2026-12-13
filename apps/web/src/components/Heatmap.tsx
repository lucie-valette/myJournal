import { type CSSProperties, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { formatDayTitle } from '../lib/dates';
import { monthLabels } from '../lib/heatmap';

export interface HeatmapCell {
  /** Couleur de fond de la case, `undefined` pour une case vide. */
  fill: string | undefined;
  title: string;
}

interface HeatmapProps {
  weeks: (string | null)[][];
  cell: (day: string) => HeatmapCell;
  label: string;
  /** Taille d'une case en pixels : plus grande quand la période est courte. */
  cellSize?: number;
}

const WEEKDAY_LABELS = ['lun', '', 'mer', '', 'ven', '', ''];

export function Heatmap({ weeks, cell, label, cellSize = 15 }: HeatmapProps) {
  const navigate = useNavigate();
  const scroller = useRef<HTMLDivElement>(null);

  // Les jours les plus récents sont à droite : on y amène la vue.
  useEffect(() => {
    const element = scroller.current;
    if (element) element.scrollLeft = element.scrollWidth;
  }, [weeks.length]);

  return (
    <div
      className="heatmap"
      ref={scroller}
      style={{ '--cellule': `${cellSize}px` } as CSSProperties}
    >
      <div
        className="heatmap__grid"
        style={{ gridTemplateColumns: `2.2rem repeat(${weeks.length}, var(--cellule))` }}
        role="img"
        aria-label={label}
        onClick={(event) => {
          const day = (event.target as HTMLElement).dataset.day;
          if (day) navigate(`/jour/${day}`);
        }}
      >
        {monthLabels(weeks).map(({ column, label: month }) => (
          <span key={column} className="heatmap__month" style={{ gridColumn: column + 2 }}>
            {month}
          </span>
        ))}
        {WEEKDAY_LABELS.map((weekday, row) => (
          <span key={row} className="heatmap__weekday" style={{ gridColumn: 1, gridRow: row + 2 }}>
            {weekday}
          </span>
        ))}
        {weeks.map((week, column) =>
          week.map((day, row) => {
            if (!day) return null;
            const { fill, title } = cell(day);
            return (
              <span
                key={day}
                className="heatmap__cell"
                data-day={day}
                data-filled={fill !== undefined}
                title={`${formatDayTitle(day)} : ${title}`}
                style={{
                  gridColumn: column + 2,
                  gridRow: row + 2,
                  background: fill,
                }}
              />
            );
          }),
        )}
      </div>
    </div>
  );
}
