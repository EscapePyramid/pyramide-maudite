"use client"

import { useState, useEffect, use } from "react"
import { useSearchParams } from "next/navigation"
import { generateFloorToken } from "@/lib/utils"
import GameTimer from "@/components/game-timer"
import FloorSelector from "@/components/floor-selector"
import EnigmaDisplay from "@/components/enigma-display"
import PlayerList from "@/components/player-list"
import ProgressTracker from "@/components/progress-tracker"
import MetricsDashboard from "@/components/metrics-dashboard"

export default function GamePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params)
  const searchParams = useSearchParams()
  const playerName = searchParams.get("player") || "Joueur"
  const tokenParam = searchParams.get("token") || ""

  const [currentFloor, setCurrentFloor] = useState(0)
  const [unlockedFloors, setUnlockedFloors] = useState([1])
  const [timeRemaining, setTimeRemaining] = useState(40 * 60) // 40 minutes en secondes
  const [gameStarted, setGameStarted] = useState(false)
  const [players, setPlayers] = useState([{ id: "1", name: playerName, score: 0, online: true }])
  const [metrics, setMetrics] = useState<any[]>([])

  // Clé de stockage locale par code de partie
  const storageKey = `pyramide-game-${code}`

  // Chargement initial de l'état depuis localStorage (reprise après incident)
  useEffect(() => {
    if (!code) return
    try {
      const raw = localStorage.getItem(storageKey)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (typeof parsed !== "object" || parsed === null) return

      if (typeof parsed.currentFloor === "number") setCurrentFloor(parsed.currentFloor)
      if (Array.isArray(parsed.unlockedFloors)) setUnlockedFloors(parsed.unlockedFloors)
      if (typeof parsed.timeRemaining === "number") setTimeRemaining(parsed.timeRemaining)
      if (typeof parsed.gameStarted === "boolean") setGameStarted(parsed.gameStarted)
      if (Array.isArray(parsed.players)) setPlayers(parsed.players)
    } catch (e) {
      // Ignore erreurs de parsing/accès
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  // S'assurer que le joueur courant est présent dans la liste des joueurs
  useEffect(() => {
    setPlayers((prev) => {
      const exists = prev.some((p) => p.name === playerName)
      if (exists) return prev
      const newPlayer = { id: String(Date.now()), name: playerName, score: 0, online: true }
      return [...prev, newPlayer]
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerName])

  // Sauvegarde automatique de l'état de la partie
  useEffect(() => {
    if (!code) return
    const stateToSave = {
      currentFloor,
      unlockedFloors,
      timeRemaining,
      gameStarted,
      players,
      metrics,
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify(stateToSave))
    } catch (e) {
      // Ignore quotas/erreurs d'écriture
    }
  }, [code, currentFloor, unlockedFloors, timeRemaining, gameStarted, players, metrics])

  // Déverrouillage automatique via token d'URL (ex: ?token=F2-ABCDEF pour l'étage 2)
  useEffect(() => {
    if (!tokenParam) return
    const match = tokenParam.match(/^F(\d+)-([A-Z0-9]{6})$/)
    if (!match) return
    const floor = Number(match[1])
    const expected = generateFloorToken(code, floor)
    if (tokenParam === expected) {
      if (!unlockedFloors.includes(floor)) {
        setUnlockedFloors((prev) => [...prev, floor])
      }
      setCurrentFloor(floor)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokenParam, code])

  // Charger métriques si présentes
  useEffect(() => {
    if (!code) return
    try {
      const raw = localStorage.getItem(storageKey)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed?.metrics)) setMetrics(parsed.metrics)
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  // Ecoute stockage local pour mises à jour metrics faites par enfants
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== storageKey) return
      try {
        const parsed = e.newValue ? JSON.parse(e.newValue) : null
        if (Array.isArray(parsed?.metrics)) setMetrics(parsed.metrics)
      } catch {}
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey])

  useEffect(() => {
    if (!gameStarted) return

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 0) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [gameStarted])

  const handleFloorUnlock = (floorNumber: number) => {
    if (!unlockedFloors.includes(floorNumber)) {
      setUnlockedFloors([...unlockedFloors, floorNumber])
    }
  }

  const handleEnigmaComplete = (enigmaId: number) => {
    console.log("[v0] Enigma completed:", enigmaId)
    // TODO: Update score and progress via Django API
  }

  return (
    <div className="min-h-screen p-4 sand-texture">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header avec Timer et Code */}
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
          {/* Sidebar gauche */}
          <div className="lg:col-span-1 space-y-4">
            <PlayerList players={players} />
            <ProgressTracker currentFloor={currentFloor} unlockedFloors={unlockedFloors} />
          </div>

          {/* Zone de jeu principale */}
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
                  unlockedFloors={unlockedFloors}
                  onFloorChange={setCurrentFloor}
                  onFloorUnlock={handleFloorUnlock}
                />

                <EnigmaDisplay floor={currentFloor} onEnigmaComplete={handleEnigmaComplete} />
                <MetricsDashboard metrics={metrics} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
