import { describe, expect, it } from 'vitest';
import { mochiMood } from './moods';

describe('mochiMood', () => {
  it('rend Mochi ravi les jours heureux', () => {
    expect(mochiMood(['😢', '🥰'])).toBe('ravi');
  });

  it('endort Mochi les jours de fatigue', () => {
    expect(mochiMood(['😴'])).toBe('dodo');
  });

  it('garde Mochi calme pour les autres humeurs', () => {
    expect(mochiMood(['🤔'])).toBe('calme');
    expect(mochiMood([])).toBe('content');
  });
});
