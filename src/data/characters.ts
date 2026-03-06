import type { Character } from '../types';

export const CHARACTERS: Character[] = [
  { id: 'sword', name: 'Blade', weapon: 'sword', color: '#64b5f6' },
  { id: 'staff', name: 'Stick', weapon: 'staff', color: '#81c784' },
  { id: 'nunchucks', name: 'Spin', weapon: 'nunchucks', color: '#ffb74d' },
  { id: 'axe', name: 'Chop', weapon: 'axe', color: '#e57373' },
  { id: 'spear', name: 'Poke', weapon: 'spear', color: '#ba68c8' },
];

export function pickRandomOpponent(excludeId: string): Character {
  const others = CHARACTERS.filter((c) => c.id !== excludeId);
  return others[Math.floor(Math.random() * others.length)];
}
