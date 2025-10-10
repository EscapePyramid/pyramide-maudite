import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const STATIC_FLOOR_TOKENS: Record<number, string> = {
  1: "TRONE",
  2: "HORUS",
  3: "ROSETTE",
}

export function generateFloorToken(_gameCode: string, floor: number): string {
  const suffix = STATIC_FLOOR_TOKENS[floor] ?? `ETAGE-${floor}`
  return `F${floor}-${suffix.toUpperCase()}`
}
