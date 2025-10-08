"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function LobbyPage() {
  const router = useRouter()
  const [gameCode, setGameCode] = useState("")
  const [playerName, setPlayerName] = useState("")
  const [isCreating, setIsCreating] = useState(false)

  const createGame = async () => {
    setIsCreating(true)
    // TODO: API call to Django backend to create game
    const newGameCode = Math.random().toString(36).substring(2, 8).toUpperCase()

    // Simulate API call
    setTimeout(() => {
      router.push(`/game/${newGameCode}?player=${encodeURIComponent(playerName)}`)
    }, 1000)
  }

  const joinGame = () => {
    if (gameCode && playerName) {
      router.push(`/game/${gameCode}?player=${encodeURIComponent(playerName)}`)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sand-texture">
      <div className="max-w-2xl w-full space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-[#D4AF37]">🏛️ SALLE D'ATTENTE</h1>
          <p className="text-[#C2B280]">Créez une nouvelle partie ou rejoignez vos coéquipiers</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Créer une partie */}
          <Card className="egyptian-border bg-gradient-to-b from-[#2D2416] to-[#1A1A1A] p-6 space-y-4">
            <div className="text-center space-y-2">
              <div className="text-4xl">✨</div>
              <h2 className="text-2xl font-bold text-[#D4AF37]">Créer une partie</h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="create-name" className="text-[#C2B280]">
                  Votre nom
                </Label>
                <Input
                  id="create-name"
                  placeholder="Entrez votre nom"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3]"
                />
              </div>

              <Button
                onClick={createGame}
                disabled={!playerName || isCreating}
                className="w-full bg-[#D4AF37] hover:bg-[#B8941F] text-[#1A1A1A] font-bold"
              >
                {isCreating ? "⏳ Création..." : "🎮 Créer la partie"}
              </Button>
            </div>
          </Card>

          {/* Rejoindre une partie */}
          <Card className="egyptian-border bg-gradient-to-b from-[#2D2416] to-[#1A1A1A] p-6 space-y-4">
            <div className="text-center space-y-2">
              <div className="text-4xl">🤝</div>
              <h2 className="text-2xl font-bold text-[#D4AF37]">Rejoindre une partie</h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="join-name" className="text-[#C2B280]">
                  Votre nom
                </Label>
                <Input
                  id="join-name"
                  placeholder="Entrez votre nom"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="game-code" className="text-[#C2B280]">
                  Code de la partie
                </Label>
                <Input
                  id="game-code"
                  placeholder="Ex: ABC123"
                  value={gameCode}
                  onChange={(e) => setGameCode(e.target.value.toUpperCase())}
                  className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3] font-mono text-lg"
                  maxLength={6}
                />
              </div>

              <Button
                onClick={joinGame}
                disabled={!gameCode || !playerName}
                className="w-full bg-[#4A90E2] hover:bg-[#3A7BC8] text-white font-bold"
              >
                🚪 Rejoindre
              </Button>
            </div>
          </Card>
        </div>

        <div className="text-center">
          <Button variant="ghost" onClick={() => router.push("/")} className="text-[#8B7355] hover:text-[#D4AF37]">
            ← Retour à l'accueil
          </Button>
        </div>
      </div>
    </div>
  )
}
