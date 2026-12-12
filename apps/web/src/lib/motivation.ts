const phrases = [
  'Un petit pas aujourd’hui, c’est déjà un pas.',
  'Tu fais de ton mieux, et c’est largement suffisant.',
  'Bois un verre d’eau, étire-toi, souris : tu gères.',
  'Les jours gris font pousser les plus jolies fleurs.',
  'Sois aussi gentille avec toi qu’avec tes amies.',
  'Pas besoin d’être parfaite, juste régulière.',
  'Chaque case cochée est une petite victoire.',
  'Respire. Tu as le droit d’aller doucement.',
  'Aujourd’hui est une page blanche rien que pour toi.',
  'Tu es plus forte que tu ne le crois.',
  'Une pause n’est pas un abandon.',
  'Note une chose qui t’a fait sourire aujourd’hui.',
];

/** Une phrase par jour, toujours la même pour une date donnée. */
export function phraseOfTheDay(iso: string): string {
  let hash = 0;
  for (const char of iso) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return phrases[hash % phrases.length] ?? phrases[0]!;
}

/** Le message de Mochi selon l'avancée des cases du jour. */
export function progressMessage(iso: string, done: number, total: number): string {
  if (total === 0 || done === 0) {
    return phraseOfTheDay(iso);
  }
  if (done >= total) {
    return 'Toutes tes cases sont cochées, bravo ! Mochi est fier de toi 🎉';
  }
  const left = total - done;
  if (done * 2 >= total) {
    return `Plus que ${left} case${left > 1 ? 's' : ''}, tu y es presque !`;
  }
  return `${done} case${done > 1 ? 's' : ''} cochée${done > 1 ? 's' : ''}, c’est un bon début !`;
}
