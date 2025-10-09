import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Génère un token court et déterministe pour déverrouiller un étage suivant
// Note: ce n'est pas cryptographiquement sécurisé, destiné à la démo/POC
export function generateFloorToken(gameCode: string, floor: number): string {
  const seed = `${gameCode}|${floor}|PYRAMIDE`;
  let sum = 0;
  for (let i = 0; i < seed.length; i++) {
    sum = (sum + seed.charCodeAt(i) * (i + 1)) >>> 0;
  }
  const hex = sum.toString(16).toUpperCase().padStart(8, '0');
  return `F${floor}-${hex.slice(0, 6)}`;
}
