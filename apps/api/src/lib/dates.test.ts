import { describe, expect, it } from 'vitest';
import { isIsoDate } from './dates.js';

describe('isIsoDate', () => {
  it.each(['2026-12-10', '2024-02-29', '2000-01-01'])('accepte %s', (value) => {
    expect(isIsoDate(value)).toBe(true);
  });

  it.each(['2026-02-29', '2026-12-32', '2026-1-1', '', '2026-12-10T00:00'])(
    'refuse « %s »',
    (value) => {
      expect(isIsoDate(value)).toBe(false);
    },
  );
});
