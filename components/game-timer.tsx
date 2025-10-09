"use client"

interface GameTimerProps {
  timeRemaining: number
  totalTime: number
}

export default function GameTimer({ timeRemaining, totalTime }: GameTimerProps) {
  const minutes = Math.floor(timeRemaining / 60)
  const seconds = timeRemaining % 60
  const percentage = (timeRemaining / totalTime) * 100

  const isUrgent = timeRemaining < 300 // Moins de 5 minutes
  const isCritical = timeRemaining < 60 // Moins de 1 minute

  return (
    <div
      className={`flex items-center gap-4 ${isCritical ? "danger-pulse" : ""}`}
      role="timer"
      aria-live="polite"
      aria-atomic="true"
      aria-label="Temps restant"
    >
      <div className="text-right" aria-hidden>
        <div
          className={`text-3xl font-mono font-bold ${
            isCritical ? "text-red-500" : isUrgent ? "text-orange-500" : "text-[#D4AF37]"
          }`}
        >
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </div>
        <div className="text-xs text-[#8B7355]">Temps restant</div>
      </div>

      <div className="w-32 h-2 bg-[#1A1A1A] rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-1000 ${
            isCritical ? "bg-red-500" : isUrgent ? "bg-orange-500" : "bg-[#D4AF37]"
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
