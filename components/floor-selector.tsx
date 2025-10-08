"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface FloorSelectorProps {
  currentFloor: number
  unlockedFloors: number[]
  onFloorChange: (floor: number) => void
  onFloorUnlock: (floor: number) => void
}

const floors = [
  {
    id: 1,
    name: "Le Royaume des Pharaons",
    icon: "👑",
    qrCode: "TRONE",
    color: "#D4AF37",
  },
  {
    id: 2,
    name: "Les Mystères des Dieux",
    icon: "🔱",
    qrCode: "HORUS",
    color: "#4A90E2",
  },
  {
    id: 3,
    name: "La Chambre du Savoir",
    icon: "📜",
    qrCode: "ROSETTE",
    color: "#8B7355",
  },
]

export default function FloorSelector({
  currentFloor,
  unlockedFloors,
  onFloorChange,
  onFloorUnlock,
}: FloorSelectorProps) {
  const [showQRDialog, setShowQRDialog] = useState(false)
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null)
  const [qrInput, setQrInput] = useState("")

  const handleFloorClick = (floorId: number) => {
    if (unlockedFloors.includes(floorId)) {
      onFloorChange(floorId)
    } else {
      setSelectedFloor(floorId)
      setShowQRDialog(true)
    }
  }

  const handleQRSubmit = () => {
    const floor = floors.find((f) => f.id === selectedFloor)
    if (floor && qrInput.toUpperCase() === floor.qrCode) {
      onFloorUnlock(selectedFloor!)
      onFloorChange(selectedFloor!)
      setShowQRDialog(false)
      setQrInput("")
    } else {
      alert("❌ Code QR incorrect ! Réessayez.")
    }
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-4">
        {floors.map((floor) => {
          const isUnlocked = unlockedFloors.includes(floor.id)
          const isCurrent = currentFloor === floor.id

          return (
            <Card
              key={floor.id}
              onClick={() => handleFloorClick(floor.id)}
              className={`p-6 cursor-pointer transition-all ${
                isCurrent
                  ? "egyptian-border bg-gradient-to-b from-[#D4AF37]/20 to-[#2D2416]"
                  : isUnlocked
                    ? "bg-[#2D2416] border-[#8B7355] hover:border-[#D4AF37]"
                    : "bg-[#1A1A1A] border-[#3A3A3A] opacity-50"
              }`}
            >
              <div className="text-center space-y-3">
                <div className="text-5xl">{isUnlocked ? floor.icon : "🔒"}</div>
                <div>
                  <div className="text-sm text-[#8B7355]">Étage {floor.id}</div>
                  <h3 className="text-lg font-bold text-[#D4AF37]">{floor.name}</h3>
                </div>
                {!isUnlocked && <div className="text-xs text-[#8B7355]">📱 Scanner le QR code</div>}
                {isCurrent && <div className="text-xs text-[#D4AF37] font-bold">✓ Étage actuel</div>}
              </div>
            </Card>
          )
        })}
      </div>

      <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
        <DialogContent className="bg-[#2D2416] border-[#D4AF37]">
          <DialogHeader>
            <DialogTitle className="text-2xl text-[#D4AF37] text-center">
              🔓 Débloquer l'étage {selectedFloor}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-center text-[#C2B280]">Scannez le QR code ou entrez le code manuellement</p>
            <Input
              placeholder="Entrez le code QR"
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              className="bg-[#1A1A1A] border-[#8B7355] text-[#F5E6D3] text-center text-lg font-mono"
              onKeyDown={(e) => e.key === "Enter" && handleQRSubmit()}
            />
            <Button
              onClick={handleQRSubmit}
              className="w-full bg-[#D4AF37] hover:bg-[#B8941F] text-[#1A1A1A] font-bold"
            >
              Valider
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
