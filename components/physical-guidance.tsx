"use client"

import { Card } from "@/components/ui/card"

interface PhysicalGuidanceProps {
  currentFloor: number
  unlockedFloors: number[]
  tokenProvided: boolean
}

const FLOOR_MESSAGES: Record<number, { title: string; description: string; tip: string }> = {
  1: {
    title: "Placer la dalle de l'étage 1",
    description:
      "Positionnez le premier module de la pyramide et scannez le QR gravé pour dévoiler les hiéroglyphes d'accueil.",
    tip: "Le token se trouve au pied de la pyramide, à côté du scarabée doré.",
  },
  2: {
    title: "Étage 2 – Mystères des dieux",
    description: "La dalle centrale doit être emboîtée et le QR bleu scanné pour que les portes se soulèvent.",
    tip: "Gardez la tablette inclinée vers les joueurs pour faciliter le scan.",
  },
  3: {
    title: "Étage 3 – Chambre du savoir",
    description:
      "Fixez le sommet de la pyramide et scannez le QR orné de l'Œil d'Horus pour accéder à la chambre secrète.",
    tip: "Le token final est gravé sous la pointe dorée.",
  },
}

export default function PhysicalGuidance({ currentFloor, unlockedFloors, tokenProvided }: PhysicalGuidanceProps) {
  const message = FLOOR_MESSAGES[currentFloor] ?? {
    title: "Préparez la pyramide",
    description: "Assemblez la structure et scannez les QR gravés pour déverrouiller les salles.",
    tip: "L'onglet QR en mode animateur fournit tous les hyperliens.",
  }

  const stageUnlocked = unlockedFloors.includes(currentFloor)
  const statusLabel = stageUnlocked ? (tokenProvided ? "Token reconnu" : "Token demandé") : "Étage verrouillé"
  const statusColor = stageUnlocked ? (tokenProvided ? "text-green-400" : "text-[#8B7355]") : "text-red-400"

  return (
    <Card className="bg-[#1A1A1A] border border-[#3A3A3A] p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#D4AF37]">{message.title}</h3>
        <span className={`text-xs font-mono ${statusColor}`}>{statusLabel}</span>
      </div>
      <p className="text-xs text-[#C2B280] leading-relaxed">{message.description}</p>
      <div className="bg-[#2D2416] border border-[#4A90E2]/40 rounded-md p-3">
        <p className="text-xs text-[#4A90E2]">
          💡 <strong>Indice plateau :</strong> {message.tip}
        </p>
      </div>
      <p className="text-[10px] text-[#8B7355] uppercase tracking-wide">
        Flashez la dalle gravée pour continuer. Si la pyramide physique n’est pas en place, l’étage restera verrouillé.
      </p>
    </Card>
  )
}
