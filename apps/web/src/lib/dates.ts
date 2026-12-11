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
