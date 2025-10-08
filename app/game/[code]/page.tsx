"use client"

import { useState, useEffect, use } from "react"
import { useSearchParams } from "next/navigation"
import GameTimer from "@/components/game-timer"
import FloorSelector from "@/components/floor-selector"
import EnigmaDisplay from "@/components/enigma-display"
import PlayerList from "@/components/player-list"
import ProgressTracker from "@/components/progress-tracker"

export default function GamePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params)
  const searchParams = useSearchParams()
  const playerName = searchParams.get("player") || "Joueur"

  const [currentFloor, setCurrentFloor] = useState(0)
  const [unlockedFloors, setUnlockedFloors] = useState([1])
  const [timeRemaining, setTimeRemaining] = useState(40 * 60) // 40 minutes en secondes
  const [gameStarted, setGameStarted] = useState(false)
  const [players, setPlayers] = useState([{ id: "1", name: playerName, score: 0, online: true }])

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
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
