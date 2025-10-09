"use client"

import { Card } from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts"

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
  const totalSolved = metrics.length
  const avgDuration = totalSolved
    ? Math.round(metrics.reduce((s, m) => s + m.durationSec, 0) / totalSolved)
    : 0
  const avgAttempts = totalSolved
    ? (metrics.reduce((s, m) => s + m.attempts, 0) / totalSolved).toFixed(1)
    : "0.0"

  const lastItems = metrics.slice(-5)
  const chartData = lastItems.map((m) => ({
    name: `#${m.enigmaId}`,
    duration: m.durationSec,
    attempts: m.attempts,
  }))

  return (
    <Card className="bg-[#2D2416] border-[#8B7355] p-4 space-y-3">
      <h3 className="text-lg font-bold text-[#D4AF37]">📈 Métriques</h3>

      <div className="grid grid-cols-3 gap-2">
        <div className="p-3 bg-[#1A1A1A] rounded-lg text-center">
          <div className="text-[#8B7355] text-xs">Énigmes résolues</div>
          <div className="text-[#D4AF37] text-2xl font-bold">{totalSolved}</div>
        </div>
        <div className="p-3 bg-[#1A1A1A] rounded-lg text-center">
          <div className="text-[#8B7355] text-xs">Durée moyenne (s)</div>
          <div className="text-[#D4AF37] text-2xl font-bold">{avgDuration}</div>
        </div>
        <div className="p-3 bg-[#1A1A1A] rounded-lg text-center">
          <div className="text-[#8B7355] text-xs">Tentatives moy.</div>
          <div className="text-[#D4AF37] text-2xl font-bold">{avgAttempts}</div>
        </div>
      </div>

      <ChartContainer
        config={{ duration: { label: "Durée (s)", color: "#D4AF37" } }}
        className="h-40"
      >
        <ResponsiveContainer>
          <BarChart data={chartData} margin={{ left: 8, right: 8 }}>
            <XAxis dataKey="name" stroke="#8B7355" tickLine={false} axisLine={false} />
            <YAxis stroke="#8B7355" width={30} tickLine={false} axisLine={false} />
            <ChartTooltip cursor={{ fill: "#ffffff10" }} content={<ChartTooltipContent />} />
            <Bar dataKey="duration" fill="#D4AF37" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <ChartLegend content={<ChartLegendContent />} />
      </ChartContainer>
    </Card>
  )
}


