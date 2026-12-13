import { addDays } from './dates.js';

export interface Streaks {
  /** Série en cours : jours consécutifs cochés jusqu'à la date de référence. */
  current: number;
  /** Plus longue série de jours consécutifs. */
  best: number;
}

/**
 * Calcule les séries à partir des jours cochés. Si la date de référence n'est
 * pas (encore) cochée, la série en cours s'arrête la veille : la journée
 * n'est pas finie, rien n'est perdu.
 */
export function computeStreaks(dates: Iterable<string>, reference: string): Streaks {
  const checked = new Set(dates);

  let current = 0;
  let day = checked.has(reference) ? reference : addDays(reference, -1);
  while (checked.has(day)) {
    current += 1;
    day = addDays(day, -1);
  }

  let best = 0;
  for (const date of checked) {
    // On ne compte qu'à partir du début de chaque série.
    if (checked.has(addDays(date, -1))) continue;
    let length = 1;
    while (checked.has(addDays(date, length))) {
      length += 1;
    }
    best = Math.max(best, length);
  }

  return { current, best };
}
