"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/hooks/use-toast"
import { createGame, joinGame } from "@/lib/api/sessions"

export default function LobbyPage() {
  const router = useRouter()
  const [gameCode, setGameCode] = useState("")
  const [playerName, setPlayerName] = useState("")
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return
    const stored = window.localStorage.getItem("pyramide-player-name")
    if (stored) setPlayerName(stored)
  }, [])

  const updatePlayerName = (value: string) => {
    setPlayerName(value)
    if (typeof window !== "undefined") {
      window.localStorage.setItem("pyramide-player-name", value)
    }
  }

  const offlineFallback = (code: string, name: string, message: string) => {
    toast({ title: "Mode local", description: message })
    if (typeof window !== "undefined") {
      window.localStorage.setItem(`pyramide-joined-${code}-${name.toLowerCase()}`, "1")
    }
    router.push(`/game/${code}?player=${encodeURIComponent(name)}`)
  }

  const handleCreateGame = async () => {
    const trimmed = playerName.trim()
    if (!trimmed) return
    setIsCreating(true)
    const pending = toast({
      title: "Connexion au serveur…",
      description: "Nous préparons la pyramide pour votre équipe.",
    })
    try {
      const { gameCode } = await createGame(40 * 60)
      await joinGame(gameCode, trimmed)
      pending.dismiss()
      toast({
        title: "Partie créée",
        description: `Code ${gameCode} partagé avec l'équipe.`,
      })
      if (typeof window !== "undefined") {
        window.localStorage.setItem(`pyramide-joined-${gameCode}-${trimmed.toLowerCase()}`, "1")
      }
      router.push(`/game/${gameCode}?player=${encodeURIComponent(trimmed)}`)
    } catch (error: unknown) {
      pending.dismiss()
      const message = error instanceof Error ? error.message : "Serveur injoignable."
      const fallbackCode = Math.random().toString(36).substring(2, 8).toUpperCase()
      offlineFallback(
        fallbackCode,
        trimmed,
        `${message} — partie locale ${fallbackCode} initialisée.`,
      )
    } finally {
      setIsCreating(false)
    }
  }

  const handleJoinGame = async () => {
    const trimmed = playerName.trim()
    const code = gameCode.trim()
    if (!code || !trimmed) return

    const pending = toast({
      title: "Connexion à la partie…",
      description: `Nous tentons d'ouvrir le salon ${code}.`,
    })
    try {
      await joinGame(code, trimmed)
      if (typeof window !== "undefined") {
        window.localStorage.setItem(`pyramide-joined-${code}-${trimmed.toLowerCase()}`, "1")
      }
      pending.dismiss()
      router.push(`/game/${code}?player=${encodeURIComponent(trimmed)}`)
    } catch (error: unknown) {
      pending.dismiss()
      const message = error instanceof Error ? error.message : "Serveur injoignable."
      offlineFallback(code, trimmed, `${message} — passage en mode local.`)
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
                  onChange={(e) => updatePlayerName(e.target.value)}
                  className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3]"
                />
              </div>

              <Button feedback onClick={handleCreateGame} disabled={!playerName.trim() || isCreating} className="w-full bg-[#D4AF37] hover:bg-[#B8941F] text-[#1A1A1A] font-bold">
                {isCreating ? "⏳ Création..." : "🎮 Créer la partie"}
              </Button>
            </div>
          </Card>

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
                  onChange={(e) => updatePlayerName(e.target.value)}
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
                feedback
                onClick={handleJoinGame}
                disabled={!gameCode.trim() || !playerName.trim()}
                className="w-full bg-[#4A90E2] hover:bg-[#3A7BC8] text-white font-bold"
              >
                🚪 Rejoindre
              </Button>
            </div>
          </Card>
        </div>

        <div className="text-center">
          <Button feedback variant="ghost" onClick={() => router.push("/")} className="text-[#8B7355] hover:text-[#D4AF37]">
            ← Retour à l'accueil
          </Button>
        </div>
      </div>
    </div>
  )
}
