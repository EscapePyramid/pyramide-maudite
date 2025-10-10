import { apiFetch } from "./http"
import { ensurePlayerInList, normalizePlayer, type PlayerRecord } from "./players"

export interface CreateGameResponse {
  gameCode: string
}

export interface JoinGameResponse {
  playerId: string
}

export interface GameState {
  code: string
  currentFloor: number
  timeRemaining: number
  players: PlayerRecord[]
  unlockedFloors: number[]
}

type RawGameState = {
  code: string
  current_floor: number
  time_remaining: number
  players: Array<unknown>
  unlocked_floors: number[]
}

export async function createGame(durationSec: number): Promise<CreateGameResponse> {
  return apiFetch<CreateGameResponse>("/api/v1/games/", {
    method: "POST",
    json: { duration_sec: durationSec },
  })
}

export async function joinGame(code: string, playerName: string): Promise<JoinGameResponse> {
  return apiFetch<JoinGameResponse>(`/api/v1/games/${code}/join`, {
    method: "POST",
    json: { player_name: playerName },
  })
}

export async function fetchGameState(code: string): Promise<GameState> {
  const data = await apiFetch<RawGameState>(`/api/v1/games/${code}/state`)
  return {
    code: data.code,
    currentFloor: data.current_floor ?? 1,
    timeRemaining: data.time_remaining ?? 40 * 60,
    unlockedFloors: Array.isArray(data.unlocked_floors) ? data.unlocked_floors : [1],
    players: ensurePlayerInList(
      Array.isArray(data.players) ? data.players.map(normalizePlayer) : [],
      "Joueur",
    ),
  }
}

export interface UpdateGameStateInput {
  currentFloor?: number
  unlockedFloors?: number[]
  players?: PlayerRecord[]
}

export async function updateGameState(code: string, input: UpdateGameStateInput): Promise<GameState> {
  const payload: Record<string, unknown> = {}
  if (typeof input.currentFloor === "number") {
    payload.current_floor = input.currentFloor
  }
  if (input.unlockedFloors) {
    payload.unlocked_floors = input.unlockedFloors
  }
  if (input.players) {
    payload.players = input.players.map((player) => ({
      id: Number.isFinite(Number(player.id)) ? Number(player.id) : undefined,
      name: player.name,
      score: player.score,
      online: player.online,
    }))
  }

  const data = await apiFetch<RawGameState>(`/api/v1/games/${code}/state`, {
    method: "PATCH",
    json: payload,
  })

  return {
    code: data.code,
    currentFloor: data.current_floor ?? 1,
    timeRemaining: data.time_remaining ?? 40 * 60,
    unlockedFloors: Array.isArray(data.unlocked_floors) ? data.unlocked_floors : [1],
    players: ensurePlayerInList(
      Array.isArray(data.players) ? data.players.map(normalizePlayer) : [],
      "Joueur",
    ),
  }
}
