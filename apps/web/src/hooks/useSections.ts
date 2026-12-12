import { useCallback, useEffect, useState } from 'react';
import { api, type Section } from '../lib/api';

/** Charge les sections et leurs cases, avec une fonction pour recharger après une modification. */
export function useSections() {
  const [sections, setSections] = useState<Section[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setSections(await api.listSections());
      setError(null);
    } catch {
      setError('Impossible de charger tes sections.');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .listSections()
      .then((loaded) => {
        if (!cancelled) setSections(loaded);
      })
      .catch(() => {
        if (!cancelled) setError('Impossible de charger tes sections.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /** Exécute une action puis recharge, en affichant l'erreur éventuelle. */
  const run = useCallback(
    async (action: () => Promise<unknown>) => {
      try {
        await action();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Une erreur est survenue.');
      }
      await reload();
    },
    [reload],
  );

  return { sections, error, run, setSections };
}
