import type { SaveStatus } from '../hooks/useEntry';

const labels: Record<SaveStatus, string> = {
  idle: '',
  saving: 'Enregistrement…',
  saved: 'Enregistré',
  error: 'Échec de l’enregistrement, réessaie dans un instant',
};

export function SaveIndicator({ status }: { status: SaveStatus }) {
  return (
    <p className={`save-indicator save-indicator--${status}`} role="status" aria-live="polite">
      {labels[status]}
    </p>
  );
}
