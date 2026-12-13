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

  const flush = useCallback(
    async (options: { keepalive?: boolean } = {}) => {
      window.clearTimeout(timer.current);
      const changes = pending.current;
      if (Object.keys(changes).length === 0) {
        return;
      }
      pending.current = {};
      setStatus('saving');
      try {
        await api.saveEntry(date, changes, options);
        // D'autres modifications ont pu arriver pendant l'envoi : on n'annonce
        // « Enregistré » que lorsque plus rien n'attend.
        setStatus(Object.keys(pending.current).length > 0 ? 'saving' : 'saved');
      } catch {
        // On garde les modifications pour le prochain envoi, sans écraser les plus récentes.
        pending.current = { ...changes, ...pending.current };
        setStatus('error');
      }
    },
    [date],
  );

  // Fermeture ou rechargement de l'onglet : on envoie ce qui reste sans attendre.
  useEffect(() => {
    const onPageHide = () => void flush({ keepalive: true });
    window.addEventListener('pagehide', onPageHide);
    return () => window.removeEventListener('pagehide', onPageHide);
  }, [flush]);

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
      void flush({ keepalive: true });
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
