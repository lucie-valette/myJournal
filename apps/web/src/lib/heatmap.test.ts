import { describe, expect, it } from 'vitest';
import {
  buildWeeks,
  cellSizeFor,
  isPeriod,
  level,
  monthLabels,
  periodStart,
  shade,
} from './heatmap';

describe('grille de suivi', () => {
  it('calcule le début de la période', () => {
    expect(periodStart('2026-12-13', '1m')).toBe('2026-11-14');
    expect(periodStart('2026-12-13', '1a')).toBe('2025-12-14');
  });

  it('reconnaît les périodes valides', () => {
    expect(isPeriod('3m')).toBe(true);
    expect(isPeriod('2a')).toBe(false);
    expect(isPeriod(null)).toBe(false);
  });

  it('agrandit les cases pour les périodes courtes', () => {
    expect(cellSizeFor('1m')).toBeGreaterThan(cellSizeFor('1a'));
  });

  it('découpe la période en semaines du lundi au dimanche', () => {
    // Du mercredi 2 au lundi 14 décembre 2026.
    const weeks = buildWeeks('2026-12-02', '2026-12-14');

    expect(weeks).toHaveLength(3);
    expect(weeks[0]).toEqual([
      null,
      null,
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
    ]);
    expect(weeks[2]).toEqual(['2026-12-14', null, null, null, null, null, null]);
    expect(weeks.flat().filter(Boolean)).toHaveLength(13);
  });

  it('place une étiquette au début de chaque mois', () => {
    const weeks = buildWeeks('2026-10-05', '2026-12-13');

    expect(monthLabels(weeks)).toEqual([
      { column: 0, label: 'oct' },
      { column: 4, label: 'nov' },
      { column: 9, label: 'déc' },
    ]);
  });

  it('retire une étiquette de mois trop proche de la suivante', () => {
    const weeks = buildWeeks('2026-10-30', '2026-11-30');

    expect(monthLabels(weeks).map(({ label }) => label)).toEqual(['nov']);
  });

  it('transforme un taux en niveau de 0 à 4', () => {
    expect([0, 0.1, 0.25, 0.5, 0.74, 1].map(level)).toEqual([0, 1, 1, 2, 3, 4]);
  });

  it('éclaircit la couleur de la section selon le niveau', () => {
    expect(shade('#8ee3c8', 0)).toBeUndefined();
    expect(shade('#8ee3c8', 2)).toBe('color-mix(in srgb, #8ee3c8 60%, white)');
    expect(shade('#8ee3c8', 4)).toBe('color-mix(in srgb, #8ee3c8 100%, white)');
  });
});
