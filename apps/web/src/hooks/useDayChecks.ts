import { useCallback, useEffect, useState } from 'react';
import { api, type Section } from '../lib/api';

/** Sections et cases cochées d'un jour, avec une bascule optimiste. */
export function useDayChecks(date: string) {
  const [sections, setSections] = useState<Section[] | null>(null);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.listSections(), api.listChecks(date, date)])
      .then(([loadedSections, checks]) => {
        if (cancelled) return;
        setSections(loadedSections);
        setChecked(new Set(checks.map((check) => check.habitId)));
      })
      .catch(() => {
        if (!cancelled) setError('Impossible de charger tes cases.');
      });
    return () => {
      cancelled = true;
    };
  }, [date]);

  const toggle = useCallback(
    async (habitId: number) => {
      const willCheck = !checked.has(habitId);
      const update = (check: boolean) =>
        setChecked((current) => {
          const next = new Set(current);
          if (check) next.add(habitId);
          else next.delete(habitId);
          return next;
        });

      update(willCheck);
      try {
        await api.setCheck(date, habitId, willCheck);
        setError(null);
      } catch {
        update(!willCheck);
        setError('La case n’a pas pu être enregistrée, réessaie.');
      }
    },
    [checked, date],
  );

  const total = sections?.reduce((sum, section) => sum + section.habits.length, 0) ?? 0;

  return { sections, checked, toggle, error, total, done: checked.size };
}
