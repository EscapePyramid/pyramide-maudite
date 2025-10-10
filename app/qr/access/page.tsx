"use client"

import { Suspense, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { generateFloorToken } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export const dynamic = "force-dynamic"

function QrAccessContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawFloor = Number(searchParams.get("floor") ?? "1")
  const floor = Number.isFinite(rawFloor) && rawFloor > 0 ? Math.floor(rawFloor) : 1
  const canonicalToken = generateFloorToken("", floor)
  const [code, setCode] = useState("")
  const [player, setPlayer] = useState("")

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmedCode = code.trim().toUpperCase()
    if (!trimmedCode) return
    const trimmedPlayer = player.trim() || "Joueur"
    router.push(
      `/game/${trimmedCode}?player=${encodeURIComponent(trimmedPlayer)}&floor=${floor}&token=${canonicalToken}`,
    )
  }

  return (
    <div className="min-h-screen p-4 sand-texture flex items-center justify-center">
      <Card className="max-w-md w-full egyptian-border bg-gradient-to-b from-[#2D2416] to-[#1A1A1A] p-6 space-y-4">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-[#D4AF37]">🔓 Déblocage par QR</h1>
          <p className="text-sm text-[#C2B280]">
            Vous scannez la dalle de l’étage {floor}. Renseignez le code de partie pour y accéder.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs text-[#C2B280] uppercase tracking-wide">Code de partie</label>
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Ex: ABC123"
              maxLength={6}
              className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3] font-mono text-lg"
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs text-[#C2B280] uppercase tracking-wide">Nom joueur (optionnel)</label>
            <Input
              value={player}
              onChange={(e) => setPlayer(e.target.value)}
              placeholder="Votre pseudonyme"
              className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3]"
            />
          </div>
          <Button
            type="submit"
            feedback
            className="w-full bg-[#D4AF37] hover:bg-[#B8941F] text-[#1A1A1A] font-bold"
          >
            Accéder à l’étage {floor}
          </Button>
        </form>
        <div className="text-center">
          <Link href="/" className="text-[#8B7355] text-xs hover:text-[#D4AF37]">
            ← Retour à l'accueil
          </Link>
        </div>
      </Card>
    </div>
  )
}

export default function QrAccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-[#C2B280]">Chargement…</div>}>
      <QrAccessContent />
    </Suspense>
  )
}
