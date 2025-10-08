import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function RulesPage() {
  return (
    <div className="min-h-screen p-4 sand-texture">
      <div className="max-w-4xl mx-auto space-y-6 py-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-[#D4AF37]">📜 RÈGLES DU JEU</h1>
          <p className="text-[#C2B280]">Comment jouer à La Pyramide Maudite</p>
        </div>

        <Card className="egyptian-border bg-gradient-to-b from-[#2D2416] to-[#1A1A1A] p-8 space-y-6">
          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#D4AF37] flex items-center gap-2">🎯 Objectif</h2>
            <p className="text-[#F5E6D3] leading-relaxed">
              Vous êtes piégés dans une pyramide égyptienne maudite. Vous avez <strong>30 à 40 minutes</strong> pour
              résoudre toutes les énigmes des trois étages et vous échapper avant que la malédiction ne vous rattrape.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#D4AF37] flex items-center gap-2">👥 Mode de jeu</h2>
            <ul className="space-y-2 text-[#F5E6D3]">
              <li className="flex items-start gap-2">
                <span className="text-[#D4AF37]">•</span>
                <span>Jeu coopératif pour 2 à 5 joueurs</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#D4AF37]">•</span>
                <span>Travaillez en équipe pour résoudre les énigmes</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#D4AF37]">•</span>
                <span>Communiquez et partagez vos découvertes</span>
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#D4AF37] flex items-center gap-2">🏛️ Les trois étages</h2>
            <div className="space-y-4">
              <div className="bg-[#1A1A1A] p-4 rounded-lg border border-[#8B7355]">
                <h3 className="text-lg font-bold text-[#D4AF37] mb-2">👑 Étage 1 : Le Royaume des Pharaons</h3>
                <p className="text-[#C2B280] text-sm">
                  Découvrez les secrets des rois d'Égypte, leur vie quotidienne et leurs symboles de pouvoir.
                  <br />
                  <strong>QR Code :</strong> Trône Royal
                </p>
              </div>

              <div className="bg-[#1A1A1A] p-4 rounded-lg border border-[#8B7355]">
                <h3 className="text-lg font-bold text-[#D4AF37] mb-2">🔱 Étage 2 : Les Mystères des Dieux</h3>
                <p className="text-[#C2B280] text-sm">
                  Plongez dans la mythologie égyptienne et apprenez les légendes des dieux et déesses.
                  <br />
                  <strong>QR Code :</strong> Œil d'Horus
                </p>
              </div>

              <div className="bg-[#1A1A1A] p-4 rounded-lg border border-[#8B7355]">
                <h3 className="text-lg font-bold text-[#D4AF37] mb-2">📜 Étage 3 : La Chambre du Savoir</h3>
                <p className="text-[#C2B280] text-sm">
                  Explorez les sciences, l'écriture et les innovations de l'Égypte antique.
                  <br />
                  <strong>QR Code :</strong> Pierre de Rosette
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#D4AF37] flex items-center gap-2">🔓 Débloquer les étages</h2>
            <ul className="space-y-2 text-[#F5E6D3]">
              <li className="flex items-start gap-2">
                <span className="text-[#D4AF37]">1.</span>
                <span>L'étage 1 est débloqué au début du jeu</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#D4AF37]">2.</span>
                <span>Pour accéder aux étages suivants, scannez le QR code correspondant</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#D4AF37]">3.</span>
                <span>Chaque étage contient 10 énigmes à résoudre</span>
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#D4AF37] flex items-center gap-2">💡 Résoudre les énigmes</h2>
            <ul className="space-y-2 text-[#F5E6D3]">
              <li className="flex items-start gap-2">
                <span className="text-[#D4AF37]">•</span>
                <span>Lisez attentivement chaque énigme</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#D4AF37]">•</span>
                <span>Utilisez le bouton "Indice" si vous êtes bloqués</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#D4AF37]">•</span>
                <span>Après chaque bonne réponse, lisez l'explication éducative</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#D4AF37]">•</span>
                <span>Les réponses ne sont pas sensibles à la casse ou aux accents</span>
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#D4AF37] flex items-center gap-2">⏱️ Gestion du temps</h2>
            <ul className="space-y-2 text-[#F5E6D3]">
              <li className="flex items-start gap-2">
                <span className="text-[#D4AF37]">•</span>
                <span>Le timer est affiché en permanence en haut de l'écran</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#D4AF37]">•</span>
                <span>Quand il reste moins de 5 minutes, le timer devient orange</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#D4AF37]">•</span>
                <span>Quand il reste moins de 1 minute, le timer devient rouge et clignote</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#D4AF37]">•</span>
                <span>Si le temps s'écoule, la partie est perdue</span>
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#D4AF37] flex items-center gap-2">🎓 Aspect éducatif</h2>
            <p className="text-[#F5E6D3] leading-relaxed">
              Chaque énigme est conçue pour vous apprendre quelque chose sur l'Égypte antique. Prenez le temps de lire
              les explications et les notes éducatives après chaque réponse correcte. À la fin du jeu, vous aurez
              découvert 30 faits fascinants sur cette civilisation millénaire !
            </p>
          </section>
        </Card>

        <div className="text-center space-y-4">
          <Link href="/lobby">
            <Button className="bg-[#D4AF37] hover:bg-[#B8941F] text-[#1A1A1A] font-bold h-12 px-8">
              🎮 Commencer à jouer
            </Button>
          </Link>
          <div>
            <Link href="/">
              <Button variant="ghost" className="text-[#8B7355] hover:text-[#D4AF37]">
                ← Retour à l'accueil
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
