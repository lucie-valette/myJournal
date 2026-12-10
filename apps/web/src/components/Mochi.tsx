export type MochiMood = 'content' | 'ravi' | 'calme' | 'dodo';

interface MochiProps {
  mood?: MochiMood;
  size?: number;
  className?: string;
}

/**
 * Mochi, la petite mascotte de myJournal : une boule de riz toute douce
 * avec une pousse sur la tête, qui grandit avec nos habitudes.
 */
export function Mochi({ mood = 'content', size = 64, className }: MochiProps) {
  return (
    <svg
      className={['mochi', className].filter(Boolean).join(' ')}
      width={size}
      height={size * 0.9}
      viewBox="0 0 120 108"
      role="img"
      aria-label={`Mochi a l'air ${mood}`}
    >
      <g className="mochi__sprout">
        <path d="M60 24 C60 16 60 12 60 8" stroke="var(--encre)" strokeWidth="3.5" fill="none" />
        <path
          d="M60 12 C52 2 40 4 40 10 C46 16 56 16 60 12 Z"
          fill="var(--menthe)"
          stroke="var(--encre)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M60 10 C66 -1 80 1 80 8 C74 15 64 15 60 10 Z"
          fill="var(--menthe)"
          stroke="var(--encre)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </g>
      <path
        className="mochi__body"
        d="M60 26 C92 26 112 50 112 72 C112 94 92 102 60 102 C28 102 8 94 8 72 C8 50 28 26 60 26 Z"
        fill="var(--mochi-peau)"
        stroke="var(--encre)"
        strokeWidth="4"
      />
      <ellipse cx="34" cy="78" rx="8" ry="5" fill="var(--bonbon)" opacity="0.45" />
      <ellipse cx="86" cy="78" rx="8" ry="5" fill="var(--bonbon)" opacity="0.45" />
      <MochiFace mood={mood} />
    </svg>
  );
}

function MochiFace({ mood }: { mood: MochiMood }) {
  const ink = { stroke: 'var(--encre)', strokeWidth: 3.5, strokeLinecap: 'round' as const };

  if (mood === 'dodo') {
    return (
      <g fill="none" {...ink}>
        <path d="M38 66 Q44 71 50 66" />
        <path d="M70 66 Q76 71 82 66" />
        <path d="M56 80 Q60 82 64 80" />
      </g>
    );
  }

  return (
    <g>
      <circle cx="44" cy="66" r="5" fill="var(--encre)" />
      <circle cx="76" cy="66" r="5" fill="var(--encre)" />
      <circle cx="45.5" cy="64.5" r="1.6" fill="#fff" />
      <circle cx="77.5" cy="64.5" r="1.6" fill="#fff" />
      {mood === 'ravi' && (
        <path
          d="M51 76 Q60 90 69 76 Z"
          fill="var(--encre)"
          stroke="var(--encre)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {mood === 'content' && <path d="M53 77 Q60 84 67 77" fill="none" {...ink} />}
      {mood === 'calme' && <path d="M55 79 L65 79" fill="none" {...ink} />}
    </g>
  );
}
