"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { enigmasData } from "@/lib/enigmas-data"
import { generateFloorToken } from "@/lib/utils"
import { useRouter, useSearchParams } from "next/navigation"
import QrCode from "@/components/qr-code"

interface EnigmaDisplayProps {
  floor: number
  onEnigmaComplete: (enigmaId: number) => void
}

export default function EnigmaDisplay({ floor, onEnigmaComplete }: EnigmaDisplayProps) {
  const router = useRouter()
  const [currentEnigmaIndex, setCurrentEnigmaIndex] = useState(0)
  const [userAnswer, setUserAnswer] = useState("")
  const [showHint, setShowHint] = useState(false)
  const [completedEnigmas, setCompletedEnigmas] = useState<number[]>([])
  const searchParams = useSearchParams()
  const gameCode = searchParams.get("code") || ""
  const urlEnigmaId = searchParams.get("enigmaId")
  const [attempts, setAttempts] = useState<Record<number, number>>({})
  const [startTimes, setStartTimes] = useState<Record<number, number>>({})

  const floorEnigmas = enigmasData[floor] || []
  const currentEnigma = floorEnigmas[currentEnigmaIndex]

  // Si enigmaId est fourni via l'URL, positionner l'index sur cette énigme
  // Note: on utilise id exact (pas l'index) pour robustesse
  if (urlEnigmaId && floorEnigmas.length > 0) {
    const idx = floorEnigmas.findIndex((e) => String(e.id) === urlEnigmaId)
    if (idx >= 0 && idx !== currentEnigmaIndex) {
      setCurrentEnigmaIndex(idx)
    }
  }

  if (!currentEnigma) {
    const nextFloor = floor + 1
    const token = nextFloor <= 3 && gameCode ? generateFloorToken(gameCode, nextFloor) : ""
    return (
      <Card className="egyptian-border bg-gradient-to-b from-[#2D2416] to-[#1A1A1A] p-8 text-center">
        <div className="space-y-4">
          <div className="text-6xl">🎉</div>
          <h2 className="text-3xl font-bold text-[#D4AF37]">Étage {floor} terminé !</h2>
          <p className="text-[#C2B280]">Passez à l'étage suivant en scannant le QR code correspondant.</p>
          {token && (
            <div className="space-y-2">
              <div className="text-sm text-[#8B7355]">Token d'accès étage {nextFloor}</div>
              <div className="font-mono text-lg text-[#D4AF37]">{token}</div>
              <Button
                onClick={() => navigator.clipboard.writeText(token)}
                className="bg-[#4A90E2] hover:bg-[#3A7BC8] text-white"
              >
                Copier le token
              </Button>
              {gameCode && (
                <div className="pt-2 flex flex-col items-center gap-2">
                  <QrCode
                    data={`${typeof window !== 'undefined' ? window.location.origin : ''}/game/${gameCode}?token=${token}`}
                    alt={`QR étage ${nextFloor}`}
                  />
                  <div className="text-xs text-[#8B7355]">Scannez pour ouvrir l’étage {nextFloor}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
    )
  }

  const handleSubmit = () => {
    const normalizedAnswer = userAnswer.toLowerCase().trim()
    const normalizedCorrect = currentEnigma.answer.toLowerCase().trim()

    if (normalizedAnswer === normalizedCorrect) {
      setCompletedEnigmas([...completedEnigmas, currentEnigma.id])
      onEnigmaComplete(currentEnigma.id)

      // Show success message
      alert(`✅ Correct ! ${currentEnigma.explanation}`)

      // Metrics: enregistrer durée et tentatives
      try {
        const storageKey = `pyramide-game-${gameCode}`
        const raw = localStorage.getItem(storageKey)
        const state = raw ? JSON.parse(raw) : {}
        const st = startTimes[currentEnigma.id] || Date.now()
        const durationSec = Math.max(0, Math.round((Date.now() - st) / 1000))
        const attemptsCount = (attempts[currentEnigma.id] || 0) + 1
        const entry = {
          enigmaId: currentEnigma.id,
          floor,
          attempts: attemptsCount,
          durationSec,
          timestamp: Date.now(),
        }
        const nextMetrics = Array.isArray(state.metrics) ? [...state.metrics, entry] : [entry]
        localStorage.setItem(
          storageKey,
          JSON.stringify({ ...state, metrics: nextMetrics })
        )
      } catch {}

      // Move to next enigma (navigue via URL si possible)
      if (currentEnigmaIndex < floorEnigmas.length - 1) {
        const next = floorEnigmas[currentEnigmaIndex + 1]
        if (gameCode) {
          const base = typeof window !== 'undefined' ? window.location.origin : ''
          router.push(`${base}/game/${gameCode}/floor/${floor}/enigma/${next.id}?player=${encodeURIComponent(searchParams.get("player") || "Joueur")}`)
        } else {
          setCurrentEnigmaIndex(currentEnigmaIndex + 1)
        }
        setUserAnswer("")
        setShowHint(false)
      }
    } else {
      alert("❌ Réponse incorrecte. Réessayez !")
      setAttempts((prev) => ({ ...prev, [currentEnigma.id]: (prev[currentEnigma.id] || 0) + 1 }))
    }
  }

  const progress = ((currentEnigmaIndex + 1) / floorEnigmas.length) * 100

  return (
    <div className="space-y-4">
      {/* Progress Bar */}
      <Card className="bg-[#2D2416] border-[#8B7355] p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-[#C2B280]">
            Énigme {currentEnigmaIndex + 1} / {floorEnigmas.length}
          </span>
          <span className="text-sm text-[#D4AF37] font-bold">{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </Card>

      {/* Enigma Card */}
      <Card className="egyptian-border bg-gradient-to-b from-[#2D2416] to-[#1A1A1A] p-8 space-y-6">
        <div className="text-center space-y-4">
          <div className="text-6xl">{currentEnigma.icon}</div>
          <h3 className="text-2xl font-bold text-[#D4AF37]">Énigme #{currentEnigma.id}</h3>
        </div>

        <div className="bg-[#1A1A1A] p-6 rounded-lg border border-[#8B7355]">
          <p className="text-xl text-[#F5E6D3] leading-relaxed text-center">{currentEnigma.question}</p>
        </div>

        <div className="space-y-4">
          <Input
            placeholder="Votre réponse..."
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3] text-lg h-12"
          />

          <div className="flex gap-3">
            <Button
              onClick={handleSubmit}
              disabled={!userAnswer}
              className="flex-1 h-12 bg-[#D4AF37] hover:bg-[#B8941F] text-[#1A1A1A] font-bold text-lg"
            >
              ✓ Valider
            </Button>

            <Button
              onClick={() => setShowHint(!showHint)}
              variant="outline"
              className="h-12 border-[#4A90E2] text-[#4A90E2] hover:bg-[#4A90E2]/10"
            >
              💡 Indice
            </Button>
          </div>
        </div>

        {showHint && currentEnigma.hint && (
          <div className="bg-[#4A90E2]/10 border border-[#4A90E2] p-4 rounded-lg">
            <p className="text-[#4A90E2] text-sm">
              💡 <strong>Indice :</strong> {currentEnigma.hint}
            </p>
          </div>
        )}

        {currentEnigma.educationalNote && (
          <div className="bg-[#8B7355]/10 border border-[#8B7355] p-4 rounded-lg">
            <p className="text-[#C2B280] text-sm">
              📚 <strong>Le saviez-vous ?</strong> {currentEnigma.educationalNote}
            </p>
          </div>
        )}
      </Card>
    </div>
  )
}
