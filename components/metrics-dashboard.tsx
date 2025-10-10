"use client"

import { Card } from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts"

export interface EnigmaMetric {
  enigmaId: number
  floor: number
  attempts: number
  durationSec: number
  timestamp: number
}

interface MetricsDashboardProps {
  metrics: EnigmaMetric[]
}

export default function MetricsDashboard({ metrics }: MetricsDashboardProps) {
  if (!metrics.length) {
    return (
      <Card className="bg-[#2D2416] border-[#8B7355] p-6 text-center space-y-3">
        <h3 className="text-lg font-bold text-[#D4AF37]">📈 Métriques</h3>
        <p className="text-sm text-[#C2B280]">Résolvez une première énigme pour alimenter le tableau de bord.</p>
      </Card>
    )
  }

  const totalSolved = metrics.length
  const avgDuration = Math.round(metrics.reduce((sum, item) => sum + item.durationSec, 0) / totalSolved)
  const avgAttempts = (metrics.reduce((sum, item) => sum + item.attempts, 0) / totalSolved).toFixed(1)

  const lastMetrics = metrics.slice(-7)
  const chartData = lastMetrics.map((metric) => ({
    name: `#${metric.enigmaId}`,
    duration: metric.durationSec,
    attempts: metric.attempts,
  }))

  return (
    <Card className="bg-[#2D2416] border-[#8B7355] p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-[#D4AF37]">📈 Métriques</h3>
        <span className="text-xs text-[#8B7355] font-mono">{totalSolved} énigmes</span>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <StatCard label="Durée moyenne" value={`${avgDuration}s`} helper="Par énigme résolue" />
        <StatCard label="Tentatives moyennes" value={avgAttempts} helper="Par énigme" />
        <StatCard
          label="Dernière activité"
          value={new Date(metrics[metrics.length - 1].timestamp).toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit",
          })}
          helper="Heure de la dernière validation"
        />
      </div>

      <ChartContainer
        config={{
          duration: { label: "Durée (s)", color: "#D4AF37" },
          attempts: { label: "Tentatives", color: "#4A90E2" },
        }}
        className="h-48"
      >
        <ResponsiveContainer>
          <BarChart data={chartData} margin={{ left: 8, right: 16 }}>
            <XAxis dataKey="name" stroke="#8B7355" tickLine={false} axisLine={false} />
            <YAxis
              yAxisId="duration"
              stroke="#8B7355"
              width={38}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}s`}
            />
            <YAxis yAxisId="attempts" orientation="right" stroke="#4A90E2" width={28} tickLine={false} axisLine={false} />
            <ChartTooltip cursor={{ fill: "#ffffff10" }} content={<ChartTooltipContent />} />
            <Bar yAxisId="duration" dataKey="duration" fill="#D4AF37" radius={[4, 4, 0, 0]} />
            <Bar yAxisId="attempts" dataKey="attempts" fill="#4A90E2" radius={[4, 4, 0, 0]} />
            <ChartLegend content={<ChartLegendContent />} />
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>
    </Card>
  )
}

function StatCard({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <Card className="bg-[#1A1A1A] border-[#8B7355] p-4 space-y-1">
      <div className="text-xs text-[#8B7355] uppercase tracking-wide">{label}</div>
      <div className="text-2xl font-bold text-[#D4AF37]">{value}</div>
      <div className="text-xs text-[#C2B280]">{helper}</div>
    </Card>
  )
}
