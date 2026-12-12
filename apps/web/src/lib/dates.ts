/**
 * Utilitaires de dates. Les jours sont manipulés au format ISO « AAAA-MM-JJ »
 * dans le fuseau local, pour éviter les surprises de décalage horaire.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function toIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseIso(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number) as [number, number, number];
  return new Date(year, month - 1, day);
}

export function isIsoDate(value: string | undefined): value is string {
  return value !== undefined && ISO_DATE.test(value) && toIso(parseIso(value)) === value;
}

export function todayIso(now: Date = new Date()): string {
  return toIso(now);
}

export function addDays(iso: string, days: number): string {
  const date = parseIso(iso);
  date.setDate(date.getDate() + days);
  return toIso(date);
}

const dayTitleFormat = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

const yearFormat = new Intl.DateTimeFormat('fr-FR', { year: 'numeric' });

/** « jeudi 10 décembre » */
export function formatDayTitle(iso: string): string {
  return dayTitleFormat.format(parseIso(iso));
}

export function formatYear(iso: string): string {
  return yearFormat.format(parseIso(iso));
}

/** « 2026-12 » pour décembre 2026. */
export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function isMonthKey(value: string | null): value is string {
  return value !== null && /^\d{4}-\d{2}$/.test(value) && isIsoDate(`${value}-01`);
}

export function addMonths(month: string, months: number): string {
  const date = parseIso(`${month}-01`);
  date.setMonth(date.getMonth() + months);
  return monthKey(toIso(date));
}

export function monthBounds(month: string): { from: string; to: string } {
  const first = parseIso(`${month}-01`);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  return { from: toIso(first), to: toIso(last) };
}

/**
 * Grille d'un mois, semaine par semaine, du lundi au dimanche.
 * Les cases hors du mois valent `null`.
 */
export function monthGrid(month: string): (string | null)[][] {
  const { from, to } = monthBounds(month);
  const first = parseIso(from);
  const offset = (first.getDay() + 6) % 7; // lundi = 0
  const days: (string | null)[] = Array.from({ length: offset }, () => null);

  for (let day = from; day <= to; day = addDays(day, 1)) {
    days.push(day);
  }
  while (days.length % 7 !== 0) {
    days.push(null);
  }

  const weeks: (string | null)[][] = [];
  for (let index = 0; index < days.length; index += 7) {
    weeks.push(days.slice(index, index + 7));
  }
  return weeks;
}

const monthTitleFormat = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });

/** « décembre 2026 » */
export function formatMonthTitle(month: string): string {
  return monthTitleFormat.format(parseIso(`${month}-01`));
}

export const WEEKDAYS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
