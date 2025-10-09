"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import QrCode from "@/components/qr-code"
import { enigmasData } from "@/lib/enigmas-data"
import { generateFloorToken } from "@/lib/utils"

export default function QrPage() {
  const router = useRouter()
  const [code, setCode] = useState("")
  const [player, setPlayer] = useState("")
  const [floor, setFloor] = useState(1)
  const [enigmaId, setEnigmaId] = useState<number | null>(null)
  const [baseUrl, setBaseUrl] = useState<string>(typeof window !== 'undefined' ? window.location.origin : 'http://pyramide.local')

  const token = code && floor ? generateFloorToken(code, floor) : ""
  const url = code
    ? enigmaId
      ? `${baseUrl}/game/${code}/floor/${floor}/enigma/${enigmaId}?player=${encodeURIComponent(player || 'Joueur')}`
      : `${baseUrl}/game/${code}?player=${encodeURIComponent(player || 'Joueur')}&token=${token}`
    : ""

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sand-texture">
      <div className="max-w-2xl w-full space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-[#D4AF37]">📱 Générateur de QR</h1>
          <p className="text-[#C2B280] text-sm">Partagez l’accès à un étage via URL + token</p>
        </div>

        <Card className="egyptian-border bg-gradient-to-b from-[#2D2416] to-[#1A1A1A] p-6 space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-[#C2B280] text-sm" htmlFor="code">Code de partie</label>
              <Input id="code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3] font-mono" />
            </div>
            <div className="space-y-2">
              <label className="text-[#C2B280] text-sm" htmlFor="player">Nom joueur</label>
              <Input id="player" value={player} onChange={(e) => setPlayer(e.target.value)} className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3]" />
            </div>
            <div className="space-y-2">
              <label className="text-[#C2B280] text-sm" htmlFor="floor">Étage</label>
              <Input id="floor" type="number" min={1} max={3} value={floor} onChange={(e) => setFloor(Number(e.target.value))} className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3]" />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[#C2B280] text-sm" htmlFor="base">Base URL (local)</label>
              <Input id="base" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3]" />
            </div>
            <div className="space-y-2">
              <label className="text-[#C2B280] text-sm" htmlFor="enigma">Énigme (optionnel)</label>
              <select
                id="enigma"
                className="w-full bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3] rounded-md p-2"
                value={enigmaId ?? ''}
                onChange={(e) => setEnigmaId(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">(Aucune - QR Accueil/Token)</option>
                {Object.entries(enigmasData).map(([f, list]) => (
                  <optgroup key={f} label={`Étage ${f}`}>
                    {list.map((e) => (
                      <option key={e.id} value={e.id}>
                        #{e.id} - {e.question.slice(0, 40)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>

          {url && (
            <div className="flex flex-col items-center gap-3 pt-4" aria-live="polite">
              <QrCode data={url} alt={`QR vers l'étage ${floor}`} />
              <div className="text-xs text-[#8B7355] break-all text-center max-w-full">{url}</div>
              <Button onClick={() => navigator.clipboard.writeText(url)} className="bg-[#4A90E2] hover:bg-[#3A7BC8] text-white">Copier l’URL</Button>
            </div>
          )}
        </Card>

        <div className="text-center">
          <Button variant="ghost" onClick={() => router.push("/")} className="text-[#8B7355] hover:text-[#D4AF37]">
            ← Retour à l'accueil
          </Button>
        </div>
      </div>
    </div>
  )
}


