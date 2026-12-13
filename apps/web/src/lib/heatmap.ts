import { addDays, parseIso, toIso } from './dates';

export type Period = '1m' | '3m' | '6m' | '1a';

export const PERIODS: { value: Period; label: string; months: number; cellSize: number }[] = [
  { value: '1m', label: '1 mois', months: 1, cellSize: 26 },
  { value: '3m', label: '3 mois', months: 3, cellSize: 18 },
  { value: '6m', label: '6 mois', months: 6, cellSize: 15 },
  { value: '1a', label: '1 an', months: 12, cellSize: 13 },
];

export function isPeriod(value: string | null): value is Period {
  return PERIODS.some((period) => period.value === value);
}

export function cellSizeFor(period: Period): number {
  return PERIODS.find((item) => item.value === period)?.cellSize ?? 15;
}

/** Premier jour d'une période qui se termine à `to` (inclus). */
export function periodStart(to: string, period: Period): string {
  const months = PERIODS.find((item) => item.value === period)?.months ?? 3;
  const end = parseIso(to);
  return toIso(new Date(end.getFullYear(), end.getMonth() - months, end.getDate() + 1));
}

/**
 * Colonnes de la grille façon « contributions » : une colonne par semaine,
 * du lundi au dimanche. Les jours hors période valent `null`.
 */
export function buildWeeks(from: string, to: string): (string | null)[][] {
  const start = parseIso(from);
  const monday = addDays(from, -((start.getDay() + 6) % 7));
  const weeks: (string | null)[][] = [];

  for (let weekStart = monday; weekStart <= to; weekStart = addDays(weekStart, 7)) {
    weeks.push(
      Array.from({ length: 7 }, (_, index) => {
        const day = addDays(weekStart, index);
        return day >= from && day <= to ? day : null;
      }),
    );
  }
  return weeks;
}

const shortMonth = new Intl.DateTimeFormat('fr-FR', { month: 'short' });

/** Étiquettes de mois à placer au-dessus des colonnes où un mois commence. */
export function monthLabels(weeks: (string | null)[][]): { column: number; label: string }[] {
  const labels: { column: number; label: string }[] = [];
  let previous = '';
  weeks.forEach((week, column) => {
    const first = week.find((day) => day !== null);
    if (!first) return;
    const month = first.slice(0, 7);
    if (month !== previous) {
      labels.push({ column, label: shortMonth.format(parseIso(first)).replace('.', '') });
      previous = month;
    }
  });
  // Évite deux étiquettes collées quand la période commence en fin de mois.
  if (labels.length > 1 && labels[1]!.column - labels[0]!.column < 2) {
    labels.shift();
  }
  return labels;
}

/** Niveau d'intensité de 0 à 4, comme sur GitHub. */
export function level(ratio: number): 0 | 1 | 2 | 3 | 4 {
  if (ratio <= 0) return 0;
  return Math.min(4, Math.max(1, Math.ceil(ratio * 4))) as 1 | 2 | 3 | 4;
}

const MIX = [0, 35, 60, 80, 100];

/** Teinte d'une case selon son niveau, à partir de la couleur de la section. */
export function shade(color: string, value: 0 | 1 | 2 | 3 | 4): string | undefined {
  if (value === 0) return undefined;
  return `color-mix(in srgb, ${color} ${MIX[value]}%, white)`;
}
