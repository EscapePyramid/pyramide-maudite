import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Page() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sand-texture">
      <div className="max-w-4xl w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-6xl md:text-8xl font-bold text-[#D4AF37] glow-text font-serif">ⲡⲩⲣⲁⲙⲓⲇⲉ</h1>
          <h2 className="text-4xl md:text-5xl font-bold text-[#D4AF37]">LA PYRAMIDE MAUDITE</h2>
          <p className="text-xl text-[#C2B280] max-w-2xl mx-auto leading-relaxed">
            Vous êtes piégés dans une pyramide ancestrale. Résolvez les énigmes des trois étages pour échapper à la
            malédiction et découvrir les secrets de l'Égypte antique.
          </p>
        </div>

        {/* Main Card */}
        <Card className="egyptian-border bg-gradient-to-b from-[#2D2416] to-[#1A1A1A] p-8 space-y-6">
          <div className="grid md:grid-cols-3 gap-4 text-center">
            <div className="space-y-2">
              <div className="text-4xl">⏱️</div>
              <div className="text-2xl font-bold text-[#D4AF37]">30-40 min</div>
              <div className="text-sm text-[#C2B280]">Durée du jeu</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl">👥</div>
              <div className="text-2xl font-bold text-[#D4AF37]">2-5 joueurs</div>
              <div className="text-sm text-[#C2B280]">Mode coopératif</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl">🏛️</div>
              <div className="text-2xl font-bold text-[#D4AF37]">3 étages</div>
              <div className="text-sm text-[#C2B280]">30 énigmes</div>
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <Link href="/lobby" className="block">
              <Button className="w-full h-14 text-xl bg-[#D4AF37] hover:bg-[#B8941F] text-[#1A1A1A] font-bold">
                🎮 COMMENCER L'AVENTURE
              </Button>
            </Link>

            <Link href="/rules" className="block">
              <Button
                variant="outline"
                className="w-full h-12 border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37]/10 bg-transparent"
              >
                📜 Règles du jeu
              </Button>
            </Link>
          </div>
        </Card>

        {/* Les 3 Étages */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="bg-[#2D2416] border-[#8B7355] p-6 text-center space-y-3 hover:border-[#D4AF37] transition-colors">
            <div className="text-5xl">👑</div>
            <h3 className="text-xl font-bold text-[#D4AF37]">Étage 1</h3>
            <p className="text-sm text-[#C2B280]">Le Royaume des Pharaons</p>
            <div className="text-xs text-[#8B7355]">QR Code: Trône Royal</div>
          </Card>

          <Card className="bg-[#2D2416] border-[#8B7355] p-6 text-center space-y-3 hover:border-[#D4AF37] transition-colors">
            <div className="text-5xl">🔱</div>
            <h3 className="text-xl font-bold text-[#D4AF37]">Étage 2</h3>
            <p className="text-sm text-[#C2B280]">Les Mystères des Dieux</p>
            <div className="text-xs text-[#8B7355]">QR Code: Œil d'Horus</div>
          </Card>

          <Card className="bg-[#2D2416] border-[#8B7355] p-6 text-center space-y-3 hover:border-[#D4AF37] transition-colors">
            <div className="text-5xl">📜</div>
            <h3 className="text-xl font-bold text-[#D4AF37]">Étage 3</h3>
            <p className="text-sm text-[#C2B280]">La Chambre du Savoir</p>
            <div className="text-xs text-[#8B7355]">QR Code: Pierre de Rosette</div>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-[#8B7355] space-y-2">
          <p>Un escape game éducatif sur l'Égypte antique</p>
          <p>Conçu pour les collégiens et lycéens (15-18 ans)</p>
        </div>
      </div>
    </div>
  )
}
