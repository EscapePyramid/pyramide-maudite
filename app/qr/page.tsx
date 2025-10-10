"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import QrCode from "@/components/qr-code"
import { STATIC_FLOOR_TOKENS } from "@/lib/utils"

const DEFAULT_BASE_URL = typeof window !== "undefined" ? window.location.origin : "https://pyramide.local"

export const dynamic = "force-dynamic"

export default function QrGeneratorPage() {
  const router = useRouter()
  const [mode, setMode] = useState<"players" | "hosts">("players")
  const [code, setCode] = useState("")
  const [player, setPlayer] = useState("")
  const [floor, setFloor] = useState(1)
  const [baseUrl, setBaseUrl] = useState(DEFAULT_BASE_URL)

  const computedPlayer = player.trim() || "Joueur"
  const qrUrlPlayers = code
    ? `${baseUrl.replace(/\/$/, "")}/game/${code}?player=${encodeURIComponent(computedPlayer)}`
    : ""

  const hostLinks = useMemo(() => {
    if (!code) return []
    return [1, 2, 3].map((f) => {
      const token = STATIC_FLOOR_TOKENS[f] ?? `ETAGE-${f}`
      const link = `${baseUrl.replace(/\/$/, "")}/qr/access?token=${token}&floor=${f}`
      return { floor: f, token, link }
    })
  }, [code, baseUrl])

  const selectedHostLink = hostLinks.find((item) => item.floor === floor)
  const hostQrUrl = selectedHostLink?.link ?? ""

  const exportLinks = () => {
    if (!code) return
    const lines = [
      `Code partie: ${code}`,
      `Base: ${baseUrl}`,
      "",
      "Tokens physiques:",
      ...hostLinks.map((item) => `Étape ${item.floor}\t${item.token}\t${item.link}`),
    ]
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `hyperliens-${code}.txt`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen p-6 sand-texture">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-[#D4AF37]">📱 Générateur de QR</h1>
          <Link href="/" className="text-sm text-[#8B7355] hover:text-[#D4AF37]">
            ← Retour à l'accueil
          </Link>
        </div>

        <div className="flex gap-2">
          <Button
            variant={mode === "players" ? "default" : "outline"}
            feedback
            className={mode === "players" ? "bg-[#D4AF37] text-[#1A1A1A]" : "border-[#D4AF37] text-[#D4AF37]"}
            onClick={() => setMode("players")}
          >
            Mode joueurs
          </Button>
          <Button
            variant={mode === "hosts" ? "default" : "outline"}
            feedback
            className={mode === "hosts" ? "bg-[#4A90E2]" : "border-[#4A90E2] text-[#4A90E2]"}
            onClick={() => setMode("hosts")}
          >
            Mode animateur
          </Button>
        </div>

        <Card className="egyptian-border bg-gradient-to-b from-[#2D2416] to-[#1A1A1A] p-6 space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm text-[#C2B280]" htmlFor="code">
                Code de partie
              </label>
              <Input
                id="code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3] font-mono text-lg"
                maxLength={6}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-[#C2B280]" htmlFor="player">
                Nom joueur (QR joueurs)
              </label>
              <Input
                id="player"
                value={player}
                onChange={(e) => setPlayer(e.target.value)}
                className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3]"
                placeholder="Ex: Louis"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-[#C2B280]" htmlFor="base">
                Base URL
              </label>
              <Input
                id="base"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3]"
                placeholder="https://pyramide.local"
              />
            </div>
            {mode === "hosts" && (
              <div className="space-y-2">
                <label className="text-sm text-[#C2B280]" htmlFor="floor">
                  Étape (mode animateur)
                </label>
                <Input
                  id="floor"
                  type="number"
                  min={1}
                  max={3}
                  value={floor}
                  onChange={(e) => setFloor(Number(e.target.value) || 1)}
                  className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3]"
                />
              </div>
            )}
          </div>

          {mode === "players" ? (
            qrUrlPlayers ? (
              <div className="flex flex-col items-center gap-3 pt-4">
                <QrCode data={qrUrlPlayers} alt="QR joueurs" />
                <div className="text-xs text-[#8B7355] break-all text-center max-w-full">{qrUrlPlayers}</div>
                <Button
                  feedback
                  onClick={() => navigator.clipboard.writeText(qrUrlPlayers)}
                  className="bg-[#4A90E2] hover:bg-[#3A7BC8] text-white"
                >
                  Copier l’URL
                </Button>
              </div>
            ) : (
              <p className="text-sm text-[#8B7355] text-center">Saisissez un code de partie pour générer le QR joueurs.</p>
            )
          ) : hostQrUrl ? (
            <div className="flex flex-col items-center gap-3 pt-4">
              <QrCode data={hostQrUrl} alt={`QR animateur étage ${floor}`} />
              <div className="text-xs text-[#8B7355] break-all text-center max-w-full">{hostQrUrl}</div>
              <Button
                feedback
                onClick={() => navigator.clipboard.writeText(hostQrUrl)}
                className="bg-[#4A90E2] hover:bg-[#3A7BC8] text-white"
              >
                Copier le lien gravure
              </Button>
            </div>
          ) : (
            <p className="text-sm text-[#8B7355] text-center">Saisissez un code de partie pour afficher le QR animateur.</p>
          )}
        </Card>

        {mode === "hosts" && hostLinks.length > 0 && (
          <Card className="bg-[#1A1A1A] border-[#8B7355] p-6 space-y-3">
            <h2 className="text-sm font-semibold text-[#D4AF37] uppercase tracking-wide">Hyperliens animateur</h2>
            <div className="space-y-2">
              {hostLinks.map((item) => (
                <div key={item.floor} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="text-xs text-[#F5E6D3]">
                    Étape {item.floor} · Token <span className="font-mono text-[#D4AF37]">{item.token}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(item.link)}
                    className="text-xs text-left break-all text-[#8B7355] hover:text-[#4A90E2]"
                  >
                    {item.link}
                  </button>
                </div>
              ))}
            </div>
            <Button feedback onClick={exportLinks} className="w-full bg-[#D4AF37] hover:bg-[#B8941F] text-[#1A1A1A] font-bold">
              Télécharger tous les liens (.txt)
            </Button>
          </Card>
        )}

        <div className="text-center text-xs text-[#8B7355]">
          Les QR animateur redirigent vers `/qr/access?token=TOKEN&floor=N`. Les joueurs n’ont plus qu’à saisir le code.
        </div>

        <div className="text-center">
          <Button variant="ghost" feedback onClick={() => router.push("/")} className="text-[#8B7355] hover:text-[#D4AF37]">
            ← Retour à l'accueil
          </Button>
        </div>
      </div>
    </div>
  )
}
