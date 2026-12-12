export interface NamedColor {
  name: string;
  value: string;
}

/** Couleurs proposées pour les sections : douces, et lisibles avec l'encre myrtille. */
export const SECTION_COLORS: NamedColor[] = [
  { name: 'Menthe', value: '#8ee3c8' },
  { name: 'Ciel', value: '#9fd3ff' },
  { name: 'Lavande', value: '#c8b8ff' },
  { name: 'Bonbon', value: '#ff9cc2' },
  { name: 'Pêche', value: '#ffb38a' },
  { name: 'Citron', value: '#ffe07a' },
  { name: 'Pistache', value: '#c5e99b' },
  { name: 'Lilas', value: '#e0b0ff' },
  { name: 'Corail', value: '#ff8a8a' },
  { name: 'Lagon', value: '#6fd6e0' },
  { name: 'Biscuit', value: '#e8cfa9' },
  { name: 'Nuage', value: '#d5dbe8' },
];

export function colorName(value: string): string {
  return (
    SECTION_COLORS.find((color) => color.value.toLowerCase() === value.toLowerCase())?.name ??
    'Couleur personnalisée'
  );
}
