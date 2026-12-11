import type { MochiMood } from '../components/Mochi';

// prettier-ignore
export const MOOD_PALETTE = [
  '😊', '🥰', '😌', '🤩', '🥳', '😎',
  '😴', '🥱', '😐', '🤔', '😕', '🤒',
  '😢', '😭', '😰', '🤯', '😤', '😡',
  '💪', '🧘', '📚', '🍀', '☀️', '🌧️',
];

const happy = new Set(['😊', '🥰', '🤩', '🥳', '😎', '💪', '☀️', '🍀']);
const tired = new Set(['😴', '🥱', '🤒']);

/** Mochi imite un peu l'humeur du jour. */
export function mochiMood(moods: string[]): MochiMood {
  if (moods.some((mood) => happy.has(mood))) return 'ravi';
  if (moods.some((mood) => tired.has(mood))) return 'dodo';
  if (moods.length > 0) return 'calme';
  return 'content';
}
