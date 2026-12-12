import { describe, expect, it } from 'vitest';
import { phraseOfTheDay, progressMessage } from './motivation';

describe('motivation', () => {
  it('garde la même phrase toute la journée', () => {
    expect(phraseOfTheDay('2026-12-12')).toBe(phraseOfTheDay('2026-12-12'));
  });

  it('change de phrase selon les jours', () => {
    const days = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14'];
    expect(new Set(days.map(phraseOfTheDay)).size).toBeGreaterThan(1);
  });

  it('encourage selon les cases cochées', () => {
    expect(progressMessage('2026-12-12', 0, 4)).toBe(phraseOfTheDay('2026-12-12'));
    expect(progressMessage('2026-12-12', 1, 4)).toBe('1 case cochée, c’est un bon début !');
    expect(progressMessage('2026-12-12', 3, 4)).toBe('Plus que 1 case, tu y es presque !');
    expect(progressMessage('2026-12-12', 4, 4)).toMatch(/bravo/);
  });
});
