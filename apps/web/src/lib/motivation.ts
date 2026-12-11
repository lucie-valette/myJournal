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
