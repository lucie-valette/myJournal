import { useCallback, useEffect, useRef, useState } from 'react';
import { api, type Entry, type EntryChanges } from '../lib/api';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const TEXT_DEBOUNCE_MS = 700;

/**
 * Charge la page d'un jour et l'enregistre automatiquement :
 * tout de suite pour les humeurs, après une courte pause pour le texte.
 * Le composant appelant est remonté à chaque changement de jour (prop `key`).
 */
export function useEntry(date: string) {
  const [entry, setEntry] = useState<Entry | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [status, setStatus] = useState<SaveStatus>('idle');
  const pending = useRef<EntryChanges>({});
  const timer = useRef<number | undefined>(undefined);

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current);
    const changes = pending.current;
    if (Object.keys(changes).length === 0) {
      return;
    }
    pending.current = {};
    setStatus('saving');
    try {
      await api.saveEntry(date, changes);
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  }, [date]);

  useEffect(() => {
    let cancelled = false;
    api
      .getEntry(date)
      .then((loaded) => {
        if (!cancelled) setEntry(loaded);
      })
      .catch(() => {
        if (!cancelled) setLoadError('Impossible de charger cette journée.');
      });
    return () => {
      cancelled = true;
      void flush();
    };
  }, [date, flush]);

  const update = useCallback(
    (changes: EntryChanges, options: { immediate?: boolean } = {}) => {
      setEntry((current) => (current ? { ...current, ...changes } : current));
      pending.current = { ...pending.current, ...changes };
      setStatus('saving');
      window.clearTimeout(timer.current);
      if (options.immediate) {
        void flush();
      } else {
        timer.current = window.setTimeout(() => void flush(), TEXT_DEBOUNCE_MS);
      }
    },
    [flush],
  );

  return { entry, loadError, status, update, flush };
}
