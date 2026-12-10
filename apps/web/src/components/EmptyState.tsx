import type { ReactNode } from 'react';
import { Mochi, type MochiMood } from './Mochi';

interface EmptyStateProps {
  title: string;
  children?: ReactNode;
  mood?: MochiMood;
}

export function EmptyState({ title, children, mood = 'calme' }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <Mochi mood={mood} size={96} />
      <p className="empty-state__title">{title}</p>
      {children && <div className="empty-state__body">{children}</div>}
    </div>
  );
}
