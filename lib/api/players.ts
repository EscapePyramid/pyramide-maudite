export interface PlayerRecord {
  id: string
  name: string
  score: number
  online: boolean
}

export function normalizePlayer(raw: unknown): PlayerRecord {
  const record = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {}
  return {
    id: String(record.id ?? ""),
    name: typeof record.name === "string" ? record.name : "Joueur",
    score: typeof record.score === "number" ? record.score : 0,
    online: Boolean(record.online ?? record.is_online ?? true),
  }
}

export function ensurePlayerInList(players: PlayerRecord[], playerName: string): PlayerRecord[] {
  const trimmed = playerName.trim()
  if (!trimmed) return players
  if (players.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) return players
  return [
    ...players,
    {
      id: String(Date.now()),
      name: trimmed,
      score: 0,
      online: true,
    },
  ]
}
