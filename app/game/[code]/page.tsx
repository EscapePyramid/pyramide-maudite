"use client"

import { use, useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { generateFloorToken } from "@/lib/utils"
import GameTimer from "@/components/game-timer"
import FloorSelector from "@/components/floor-selector"
import EnigmaDisplay from "@/components/enigma-display"
import PlayerList from "@/components/player-list"
import ProgressTracker from "@/components/progress-tracker"
import MetricsDashboard, { type EnigmaMetric } from "@/components/metrics-dashboard"
import PhysicalGuidance from "@/components/physical-guidance"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { loadMetrics, persistMetrics } from "@/lib/api/enigmas"

type StoredPlayer = {
  id: string
  name: string
  score: number
  online: boolean
}

const mergeFloors = (...lists: number[][]): number[] => {
  const flat = lists
    .flat()
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value) && value > 0)
  return Array.from(new Set(flat)).sort((a, b) => a - b)
}

export default function GamePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params)
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const playerName = searchParams.get("player") || "Joueur"
  const tokenParam = searchParams.get("token") || ""
  const floorParam = searchParams.get("floor")

  const [currentFloor, setCurrentFloor] = useState(1)
  const [unlockedFloors, setUnlockedFloors] = useState<number[]>([1])
  const [tokenUnlockedFloors, setTokenUnlockedFloors] = useState<number[]>([])
  const [timeRemaining, setTimeRemaining] = useState(40 * 60)
  const [gameStarted, setGameStarted] = useState(false)
  const [players, setPlayers] = useState<StoredPlayer[]>([
    { id: "1", name: playerName, score: 0, online: true },
  ])
  const [metrics, setMetrics] = useState<EnigmaMetric[]>([])

  const storageKey = `pyramide-game-${code}`
  const tokenProvided = tokenUnlockedFloors.includes(currentFloor)

  const registerTokenForFloor = useCallback((floorNumber: number) => {
    setTokenUnlockedFloors((prev) => mergeFloors(prev, [floorNumber]))
    setUnlockedFloors((prev) => mergeFloors(prev, [floorNumber]))
  }, [])

  useEffect(() => {
    if (!code) return
    try {
      const raw = localStorage.getItem(storageKey)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (typeof parsed !== "object" || parsed === null) return

      if (typeof parsed.currentFloor === "number") setCurrentFloor(parsed.currentFloor)
      if (Array.isArray(parsed.unlockedFloors)) setUnlockedFloors(mergeFloors(parsed.unlockedFloors, [1]))
      if (Array.isArray(parsed.tokenUnlockedFloors)) {
        setTokenUnlockedFloors(mergeFloors(parsed.tokenUnlockedFloors))
      }
      if (typeof parsed.timeRemaining === "number") setTimeRemaining(parsed.timeRemaining)
      if (typeof parsed.gameStarted === "boolean") setGameStarted(parsed.gameStarted)
      if (Array.isArray(parsed.players)) setPlayers(parsed.players)
    } catch {
      // ignore parsing errors
    }
  }, [code, storageKey])

  useEffect(() => {
    setPlayers((prev) => {
      if (prev.some((p) => p.name === playerName)) return prev
      return [...prev, { id: String(Date.now()), name: playerName, score: 0, online: true }]
    })
  }, [playerName])

  useEffect(() => {
    if (!code) return
    const stateToSave = {
      currentFloor,
      unlockedFloors,
      tokenUnlockedFloors,
      timeRemaining,
      gameStarted,
      players,
      metrics,
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify(stateToSave))
      persistMetrics(code, metrics)
    } catch {
      // ignore quota issues
    }
  }, [
    code,
    storageKey,
    currentFloor,
    unlockedFloors,
    tokenUnlockedFloors,
    timeRemaining,
    gameStarted,
    players,
    metrics,
  ])

  useEffect(() => {
    if (!tokenParam) return
    const match = tokenParam.match(/^F(\d+)-([A-Z0-9]+)/)
    if (!match) return
    const floor = Number(match[1])
    const expected = generateFloorToken(code, floor)
    if (tokenParam.toUpperCase() === expected.toUpperCase()) {
      registerTokenForFloor(floor)
      setCurrentFloor(floor)
    }
  }, [tokenParam, code, registerTokenForFloor])

  useEffect(() => {
    if (!floorParam) return
    const parsed = Number(floorParam)
    if (!Number.isInteger(parsed)) return
    if (unlockedFloors.includes(parsed)) {
      setCurrentFloor(parsed)
    }
  }, [floorParam, unlockedFloors])

  useEffect(() => {
    if (!code) return
    const stored = loadMetrics(code)
    if (Array.isArray(stored)) {
      setMetrics(stored)
    }
  }, [code])

  useEffect(() => {
    const handler = (event: StorageEvent) => {
      if (event.key !== storageKey) return
      try {
        const parsed = event.newValue ? JSON.parse(event.newValue) : null
        if (Array.isArray(parsed?.metrics)) setMetrics(parsed.metrics)
      } catch {
        // ignore
      }
    }
    window.addEventListener("storage", handler)
    return () => window.removeEventListener("storage", handler)
  }, [storageKey])

  useEffect(() => {
    if (!gameStarted) return
    const timer = setInterval(() => {
      setTimeRemaining((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [gameStarted])

  const handleFloorUnlock = (floorNumber: number) => {
    registerTokenForFloor(floorNumber)
  }

  const handleMetricRecorded = (metric: EnigmaMetric) => {
    setMetrics((prev) => {
      const next = [...prev, metric]
      persistMetrics(code, next)
      return next
    })
  }

  const progressFloors = useMemo(() => mergeFloors(unlockedFloors, [1]), [unlockedFloors])

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    if (params.get("floor") !== String(currentFloor)) {
      params.set("floor", String(currentFloor))
      if (!params.has("player")) params.set("player", playerName)
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    }
  }, [currentFloor, playerName, pathname, router, searchParams])

  return (
    <div className="min-h-screen p-4 sand-texture">
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-[#1A1A1A]/80 p-4 rounded-lg egyptian-border">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-[#D4AF37]">🏛️ LA PYRAMIDE MAUDITE</h1>
            <div className="text-sm text-[#C2B280]">
              Code: <span className="font-mono text-[#D4AF37] text-lg">{code}</span>
            </div>
          </div>
          <GameTimer timeRemaining={timeRemaining} totalTime={40 * 60} />
        </div>

        <div className="grid lg:grid-cols-4 gap-4">
          <div className="lg:col-span-1 space-y-4">
            <PlayerList players={players} />
            <ProgressTracker currentFloor={currentFloor} unlockedFloors={progressFloors} />
          </div>

          <div className="lg:col-span-3 space-y-4">
            {!gameStarted ? (
              <div className="bg-[#2D2416] p-8 rounded-lg egyptian-border text-center space-y-6">
                <h2 className="text-3xl font-bold text-[#D4AF37]">Prêt à entrer dans la pyramide ?</h2>
                <p className="text-[#C2B280] max-w-2xl mx-auto">
                  Vous avez 40 minutes pour résoudre les énigmes des trois étages. Travaillez en équipe, scannez les QR
                  codes pour débloquer les étages, et découvrez les secrets de l'Égypte antique.
                </p>
                <button
                  onClick={() => setGameStarted(true)}
                  className="px-8 py-4 bg-[#D4AF37] hover:bg-[#B8941F] text-[#1A1A1A] font-bold text-xl rounded-lg transition-colors"
                >
                  🚪 ENTRER DANS LA PYRAMIDE
                </button>
              </div>
            ) : (
              <>
                <FloorSelector
                  currentFloor={currentFloor}
                  unlockedFloors={progressFloors}
                  onFloorChange={setCurrentFloor}
                  onFloorUnlock={handleFloorUnlock}
                />

                <PhysicalGuidance
                  currentFloor={currentFloor}
                  unlockedFloors={progressFloors}
                  tokenProvided={tokenProvided}
                />

                {tokenProvided ? (
                  <EnigmaDisplay code={code} floor={currentFloor} onMetricRecorded={handleMetricRecorded} />
                ) : (
                  <Card className="bg-[#2D2416] border-[#8B7355] p-6 text-center space-y-3">
                    <div className="text-3xl">🔒</div>
                    <h3 className="text-xl font-bold text-[#D4AF37]">Étape verrouillée</h3>
                    <p className="text-sm text-[#C2B280] max-w-xl mx-auto">
                      Scannez la dalle gravée pour révéler l'énigme de cet étage. Tant que le token n’a pas été validé,
                      la chambre reste scellée.
                    </p>
                  </Card>
                )}

                <MetricsDashboard metrics={metrics} />

                {tokenUnlockedFloors.length >= 3 && (
                  <div className="flex justify-end">
                    <Link
                      href={`/game/${code}/summary?player=${encodeURIComponent(playerName)}`}
                      className="inline-flex"
                    >
                      <Button variant="outline" feedback className="border-[#D4AF37] text-[#D4AF37]">
                        📄 Voir le récapitulatif
                      </Button>
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
