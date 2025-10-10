"use client"

import { use, useMemo } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import MetricsDashboard, { type EnigmaMetric } from "@/components/metrics-dashboard"

type SummaryParams = Promise<{ code: string }>

const STORAGE_PREFIX = "pyramide-game-"

export default function GameSummaryPage({ params }: { params: SummaryParams }) {
  const { code } = use(params)
  const searchParams = useSearchParams()
  const playerName = searchParams.get("player") || "Joueur"

  const storageKey = `${STORAGE_PREFIX}${code}`

  const storedState = useMemo(() => {
    if (typeof window === "undefined") return null
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (!raw) return null
      const parsed = JSON.parse(raw)
      return typeof parsed === "object" && parsed !== null ? parsed : null
    } catch {
      return null
    }
  }, [storageKey])

  const metrics: EnigmaMetric[] = Array.isArray(storedState?.metrics) ? storedState.metrics : []
  const playerList: Array<{ name: string; score: number }> = Array.isArray(storedState?.players)
    ? storedState.players.map((p: unknown) => {
        const record = typeof p === "object" && p !== null ? (p as Record<string, unknown>) : {}
        return {
          name: typeof record.name === "string" ? record.name : playerName,
          score: typeof record.score === "number" ? record.score : 0,
        }
      })
    : [{ name: playerName, score: 0 }]

  const totalSolved = metrics.length
  const totalDuration = metrics.reduce((sum, metric) => sum + metric.durationSec, 0)
  const avgDuration = totalSolved ? Math.round(totalDuration / totalSolved) : 0

  const exportSummary = () => {
    const data = {
      code,
      playerName,
      totalSolved,
      avgDuration,
      metrics,
      players: playerList,
      exportedAt: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `resume-${code}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen p-4 sand-texture">
      <div className="max-w-5xl mx-auto space-y-6">
        <Card className="egyptian-border bg-gradient-to-b from-[#2D2416] to-[#1A1A1A] p-6 space-y-4">
          <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
            <div>
              <h1 className="text-3xl font-bold text-[#D4AF37]">🎉 Partie terminée</h1>
              <p className="text-sm text-[#C2B280]">
                Code partie&nbsp;: <span className="font-mono">{code}</span>
              </p>
              <p className="text-sm text-[#C2B280]">Chef d’équipe : {playerName}</p>
            </div>

            <div className="flex gap-2">
              <Button onClick={exportSummary} className="bg-[#4A90E2] hover:bg-[#3A7BC8] text-white">
                Télécharger le récapitulatif (.json)
              </Button>
              <Link href={`/game/${code}?player=${encodeURIComponent(playerName)}`}>
                <Button variant="outline" className="border-[#D4AF37] text-[#D4AF37]">
                  Retourner à la partie
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 text-center">
            <Card className="bg-[#1A1A1A] border-[#8B7355] p-4 space-y-1">
              <div className="text-xs text-[#8B7355] uppercase tracking-wide">Énigmes résolues</div>
              <div className="text-3xl font-bold text-[#D4AF37]">{totalSolved}</div>
            </Card>
            <Card className="bg-[#1A1A1A] border-[#8B7355] p-4 space-y-1">
              <div className="text-xs text-[#8B7355] uppercase tracking-wide">Durée moyenne</div>
              <div className="text-3xl font-bold text-[#D4AF37]">{avgDuration}s</div>
            </Card>
            <Card className="bg-[#1A1A1A] border-[#8B7355] p-4 space-y-1">
              <div className="text-xs text-[#8B7355] uppercase tracking-wide">Nombre de joueurs</div>
              <div className="text-3xl font-bold text-[#D4AF37]">{playerList.length}</div>
            </Card>
          </div>
        </Card>

        <Card className="bg-[#2D2416] border-[#8B7355] p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#D4AF37]">📊 Tableau des scores</h2>
          <div className="divide-y divide-[#8B7355]/40">
            {playerList.map((player) => (
              <div key={player.name} className="flex justify-between py-2 text-[#F5E6D3]">
                <span>{player.name}</span>
                <span className="font-mono text-[#D4AF37]">{player.score} pts</span>
              </div>
            ))}
          </div>
        </Card>

        <MetricsDashboard metrics={metrics} />
      </div>
    </div>
  )
}
