import { Card } from "@/components/ui/card"

interface Player {
  id: string
  name: string
  score: number
  online: boolean
}

interface PlayerListProps {
  players: Player[]
}

export default function PlayerList({ players }: PlayerListProps) {
  return (
    <Card className="bg-[#2D2416] border-[#8B7355] p-4 space-y-3">
      <h3 className="text-lg font-bold text-[#D4AF37] flex items-center gap-2">👥 Équipe ({players.length})</h3>
      <div className="space-y-2">
        {players.map((player) => (
          <div key={player.id} className="flex items-center justify-between p-3 bg-[#1A1A1A] rounded-lg">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${player.online ? "bg-green-500" : "bg-gray-500"}`} />
              <span className="text-[#F5E6D3]">{player.name}</span>
            </div>
            <span className="text-[#D4AF37] font-bold">{player.score} pts</span>
          </div>
        ))}
      </div>
    </Card>
  )
}
