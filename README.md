# La Pyramide Maudite – état courant (oct. 2025)

Ce dépôt contient la dernière version jouable du « figiciel » La Pyramide Maudite.  
Cette mise à jour consolide tout le travail réalisé depuis `ff7328f` (branche `feat/qr-metrics-a11y`), puis fusionné dans `1558ae4`.

## 🎯 Objectifs atteints

### Verrouillage physique des étages
- QR tokens désormais **figés** (`TRONE`, `HORUS`, `ROSETTE`) pour graver sur les jetons bois.
- Nouveau suivi `tokenUnlockedFloors` : impossible d’afficher une énigme tant que la dalle correspondante n’a pas été scannée.
- Composant `PhysicalGuidance` pour guider les joueurs/animateurs avec un message plateau dynamique (étage verrouillé, token demandé, token reconnu).

### Expérience joueur
- Rendu doré conservé, mais l’énigme est masquée tant que le token n’a pas été flashé.
- Barre de progression basée sur le nombre d’énigmes résolues (0/10 → 10/10), pas sur la position dans la liste.
- `EnigmaDisplay` réinitialise correctement les tentatives/chrono à chaque changement d’étage.
- Sauvegarde locale enrichie : état complet + cache des tokens scannés + métriques pour reprise à chaud.

### Outils animateurs
- `/qr` possède un mode « Animateur » avec :
  - Liens fixes pour chaque étage.
  - Liens directs pour chaque énigme.
  - Export `.txt` regroupant tous les hyperliens à graver ou partager.

### Lobby & retour utilisateur
- Toaster global (`<Toaster />` dans `app/layout.tsx`).
- Boutons « Créer/Rejoindre » bloqués tant que le nom n’est pas saisi ; toasts de statut/remontée d’erreur.
- Mémoire automatique du nom du joueur (`localStorage`).

### API / clients
- Petit SDK (`lib/api/*`) pour `createGame`, `joinGame`, `fetchGameState`, `updateGameState`.
- `backend/game/views.py` accepte maintenant `OPTIONS`/`PATCH` et désactive CSRF pour ces endpoints (usage tablette/QR).
- Ajout de la migration initiale + `django-cors-headers` dans `backend/requirements.txt`.

## 🛠️ Installation & lancement

### Frontend (Next.js 15 / Tailwind 4)
```bash
npm install
npm run dev
# http://localhost:3000
```

### Backend (Django 4.2)
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

## 🔑 QR tokens à graver
| Étape | Token fixe | Hyperlien type (remplacer `CODE`) |
|-------|------------|-----------------------------------|
| 1     | `TRONE`    | `https://<host>/game/CODE?player=&floor=1&token=TRONE` |
| 2     | `HORUS`    | `https://<host>/game/CODE?player=&floor=2&token=HORUS` |
| 3     | `ROSETTE`  | `https://<host>/game/CODE?player=&floor=3&token=ROSETTE` |

Le mode Animateur dans `/qr` permet d’exporter toutes ces URL (ainsi que celles des énigmes).

## ✅ Tests rapides
```bash
npm run lint
npm run build
```

## 📦 Commit référence
```text
feat(game): enforce physical token gating and qr tooling
SHA: 1558ae4b5c5b5bda54fd6b866adf83bc04b04085
```

Cette base est prête pour repartir sur une branche propre (`feat/...`) sans le lot d’historique intermédiaire. Bon build pour la démo « figicielle » ! 🎲
