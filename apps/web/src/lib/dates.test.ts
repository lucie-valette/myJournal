import { describe, expect, it } from 'vitest';
import {
  addDays,
  addMonths,
  formatDayTitle,
  formatMonthTitle,
  isIsoDate,
  isMonthKey,
  monthBounds,
  monthGrid,
  todayIso,
} from './dates';

describe('dates', () => {
  it('formate la date du jour en ISO', () => {
    expect(todayIso(new Date(2026, 11, 10, 23, 59))).toBe('2026-12-10');
  });

  it('ajoute des jours en changeant de mois et d’année', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('valide les dates et les mois', () => {
    expect(isIsoDate('2024-02-29')).toBe(true);
    expect(isIsoDate('2026-02-29')).toBe(false);
    expect(isIsoDate(undefined)).toBe(false);
    expect(isMonthKey('2026-12')).toBe(true);
    expect(isMonthKey('2026-13')).toBe(false);
    expect(isMonthKey(null)).toBe(false);
  });

  it('navigue de mois en mois', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
  });

  it('donne les bornes d’un mois', () => {
    expect(monthBounds('2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
  });

  it('construit la grille d’un mois du lundi au dimanche', () => {
    const grid = monthGrid('2026-12');

    expect(grid).toHaveLength(5);
    // Le 1er décembre 2026 est un mardi.
    expect(grid[0]).toEqual([
      null,
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
    ]);
    expect(grid.flat().filter(Boolean)).toHaveLength(31);
    expect(grid.every((week) => week.length === 7)).toBe(true);
  });

  it('écrit les dates en français', () => {
    expect(formatDayTitle('2026-12-10')).toBe('jeudi 10 décembre');
    expect(formatMonthTitle('2026-12')).toBe('décembre 2026');
  });
});
