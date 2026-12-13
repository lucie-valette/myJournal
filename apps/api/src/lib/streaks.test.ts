import { describe, expect, it } from 'vitest';
import { addDays } from './dates.js';
import { computeStreaks } from './streaks.js';

describe('addDays', () => {
  it('passe les fins de mois et d’année', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });
});

describe('computeStreaks', () => {
  it('renvoie zéro sans aucune coche', () => {
    expect(computeStreaks([], '2026-12-13')).toEqual({ current: 0, best: 0 });
  });

  it('compte la série en cours jusqu’à aujourd’hui', () => {
    const dates = ['2026-12-11', '2026-12-12', '2026-12-13'];

    expect(computeStreaks(dates, '2026-12-13')).toEqual({ current: 3, best: 3 });
  });

  it('ne casse pas la série si aujourd’hui n’est pas encore coché', () => {
    const dates = ['2026-12-10', '2026-12-11', '2026-12-12'];

    expect(computeStreaks(dates, '2026-12-13').current).toBe(3);
  });

  it('casse la série après un jour manqué', () => {
    const dates = ['2026-12-09', '2026-12-10', '2026-12-12'];

    expect(computeStreaks(dates, '2026-12-14').current).toBe(0);
  });

  it('retient la plus longue série', () => {
    const dates = [
      '2026-11-28',
      '2026-11-29',
      '2026-11-30',
      '2026-12-01',
      '2026-12-05',
      '2026-12-12',
      '2026-12-13',
    ];

    expect(computeStreaks(dates, '2026-12-13')).toEqual({ current: 2, best: 4 });
  });
});
