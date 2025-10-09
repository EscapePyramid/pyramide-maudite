"use client"

import { use, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import GameTimer from "@/components/game-timer"
import EnigmaDisplay from "@/components/enigma-display"
import PlayerList from "@/components/player-list"
import ProgressTracker from "@/components/progress-tracker"

export default function EnigmaDeepLinkPage({
  params,
}: {
  params: Promise<{ code: string; floor: string; enigmaId: string }>
}) {
  const { code, floor, enigmaId } = use(params)
  const searchParams = useSearchParams()
  const playerName = searchParams.get("player") || "Joueur"

  const [timeRemaining, setTimeRemaining] = useState(40 * 60)
  const [players, setPlayers] = useState([{ id: "1", name: playerName, score: 0, online: true }])
  const [unlockedFloors, setUnlockedFloors] = useState<number[]>([1])

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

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
            <ProgressTracker currentFloor={Number(floor)} unlockedFloors={unlockedFloors} />
          </div>

          <div className="lg:col-span-3 space-y-4">
            {/* Enigma display utilise l'URL pour se positionner */}
            <EnigmaDisplay floor={Number(floor)} onEnigmaComplete={() => {}} />
          </div>
        </div>
      </div>
    </div>
  )
}


