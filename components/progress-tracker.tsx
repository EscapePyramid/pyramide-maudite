import { Card } from "@/components/ui/card"

interface ProgressTrackerProps {
  currentFloor: number
  unlockedFloors: number[]
}

export default function ProgressTracker({ currentFloor, unlockedFloors }: ProgressTrackerProps) {
  const floors = [
    { id: 1, name: "Pharaons", icon: "👑" },
    { id: 2, name: "Dieux", icon: "🔱" },
    { id: 3, name: "Savoir", icon: "📜" },
  ]

  return (
    <Card className="bg-[#2D2416] border-[#8B7355] p-4 space-y-3">
      <h3 className="text-lg font-bold text-[#D4AF37]">📊 Progression</h3>
      <div className="space-y-2">
        {floors.map((floor) => {
          const isUnlocked = unlockedFloors.includes(floor.id)
          const isCurrent = currentFloor === floor.id

          return (
            <div
              key={floor.id}
              className={`p-3 rounded-lg flex items-center gap-3 ${
                isCurrent
                  ? "bg-[#D4AF37]/20 border border-[#D4AF37]"
                  : isUnlocked
                    ? "bg-[#1A1A1A]"
                    : "bg-[#1A1A1A] opacity-50"
              }`}
            >
              <div className="text-2xl">{isUnlocked ? floor.icon : "🔒"}</div>
              <div className="flex-1">
                <div className="text-sm text-[#C2B280]">Étage {floor.id}</div>
                <div className="text-[#F5E6D3] font-medium">{floor.name}</div>
              </div>
              {isCurrent && <div className="text-[#D4AF37] text-xs font-bold">EN COURS</div>}
              {isUnlocked && !isCurrent && <div className="text-green-500 text-xs">✓</div>}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
