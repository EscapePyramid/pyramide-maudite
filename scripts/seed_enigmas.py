"""
Script Python pour générer et insérer les énigmes dans la base de données Django
Exécutez ce script après avoir configuré votre base de données
"""

import json

# Données des énigmes organisées par étage
enigmas_data = {
    "floor_1": {
        "name": "Le Royaume des Pharaons",
        "qr_code": "TRONE",
        "enigmas": [
            {
                "order": 1,
                "question": "Je suis un pharaon dont la pyramide domine Gizeh. Qui suis-je ?",
                "answer": "Khéops",
                "hint": "Ma pyramide est la plus grande des trois pyramides de Gizeh",
                "explanation": "Khéops (ou Khufu) a régné vers 2560 av. J.-C. et a fait construire la Grande Pyramide.",
                "educational_note": "La pyramide de Khéops est l'une des Sept Merveilles du monde antique et la seule encore debout aujourd'hui."
            },
            {
                "order": 2,
                "question": "Quelle reine régna seule en Égypte ?",
                "answer": "Hatshepsout",
                "hint": "Elle porta la barbe postiche des pharaons",
                "explanation": "Hatshepsout fut l'une des rares femmes pharaons et régna pendant environ 22 ans.",
                "educational_note": "Hatshepsout développa le commerce et fit construire de nombreux monuments, dont son temple funéraire à Deir el-Bahari."
            },
            {
                "order": 3,
                "question": "Qui fut le dernier souverain avant la conquête romaine ?",
                "answer": "Cléopâtre",
                "hint": "Elle eut des relations avec Jules César et Marc Antoine",
                "explanation": "Cléopâtre VII fut la dernière reine d'Égypte avant l'annexion romaine en 30 av. J.-C.",
                "educational_note": "Cléopâtre parlait plusieurs langues et était une dirigeante cultivée et stratège."
            },
            {
                "order": 4,
                "question": "Quel fleuve fertilise les terres d'Égypte ?",
                "answer": "Le Nil",
                "hint": "C'est le plus long fleuve d'Afrique",
                "explanation": "Le Nil était essentiel à la civilisation égyptienne, apportant eau et limon fertile.",
                "educational_note": "Les crues annuelles du Nil déposaient un limon riche qui rendait les terres agricoles très fertiles."
            },
            {
                "order": 5,
                "question": "Sur quel matériau les scribes écrivaient-ils ?",
                "answer": "Le papyrus",
                "hint": "C'est une plante aquatique",
                "explanation": "Le papyrus était fabriqué à partir de tiges de plantes pressées et séchées.",
                "educational_note": "Le mot 'papier' vient du mot 'papyrus'. Cette invention égyptienne a révolutionné l'écriture."
            },
            {
                "order": 6,
                "question": "Combien de grandes pyramides à Gizeh ?",
                "answer": "Trois",
                "hint": "Khéops, Khéphren et Mykérinos",
                "explanation": "Les trois pyramides de Gizeh sont celles de Khéops, Khéphren et Mykérinos.",
                "educational_note": "Ces pyramides ont été construites sur une période d'environ 85 ans."
            },
            {
                "order": 7,
                "question": "De quoi étaient faites les pyramides ?",
                "answer": "Pierre calcaire",
                "hint": "Une roche sédimentaire blanche",
                "explanation": "Les pyramides étaient construites en blocs de calcaire, avec un revêtement de calcaire blanc poli.",
                "educational_note": "Il fallait environ 2,3 millions de blocs de pierre pour construire la Grande Pyramide."
            },
            {
                "order": 8,
                "question": "Que signifie 'Pharaon' ?",
                "answer": "Grande Maison",
                "hint": "Cela désignait d'abord le palais royal",
                "explanation": "Le mot 'pharaon' vient de l'égyptien 'per-aa' qui signifie 'grande maison'.",
                "educational_note": "Le terme désignait initialement le palais royal avant de désigner le roi lui-même."
            },
            {
                "order": 9,
                "question": "Pourquoi les Égyptiens se maquillaient-ils les yeux ?",
                "answer": "Protection solaire et spirituelle",
                "hint": "Raisons pratiques et religieuses",
                "explanation": "Le khôl protégeait des infections et du soleil, et avait une signification spirituelle.",
                "educational_note": "Le maquillage des yeux était porté par les hommes et les femmes de toutes classes sociales."
            },
            {
                "order": 10,
                "question": "Qui construisait les pyramides ?",
                "answer": "Ouvriers rémunérés",
                "hint": "Pas des esclaves !",
                "explanation": "Les pyramides étaient construites par des ouvriers payés, souvent des paysans pendant la saison des crues.",
                "educational_note": "Les ouvriers recevaient de la nourriture, un logement et des soins médicaux."
            }
        ]
    },
    "floor_2": {
        "name": "Les Mystères des Dieux",
        "qr_code": "HORUS",
        "enigmas": [
            {
                "order": 1,
                "question": "Dieu du soleil, créateur du monde.",
                "answer": "Rê",
                "hint": "Aussi appelé Râ",
                "explanation": "Rê (ou Râ) était le dieu solaire suprême, créateur de l'univers.",
                "educational_note": "Rê traversait le ciel chaque jour dans sa barque solaire et combattait le serpent Apophis chaque nuit."
            },
            {
                "order": 2,
                "question": "Dieu à tête de faucon, fils d'Isis et Osiris.",
                "answer": "Horus",
                "hint": "Son œil est un symbole de protection",
                "explanation": "Horus était le dieu du ciel et protecteur des pharaons.",
                "educational_note": "L'Œil d'Horus était un puissant symbole de protection et de guérison."
            },
            {
                "order": 3,
                "question": "Dieu à tête de chacal, gardien des morts.",
                "answer": "Anubis",
                "hint": "Il présidait à la momification",
                "explanation": "Anubis guidait les âmes dans l'au-delà et pesait les cœurs lors du jugement.",
                "educational_note": "Anubis était invoqué pour protéger les tombes et les momies."
            },
            {
                "order": 4,
                "question": "Déesse à tête de chat.",
                "answer": "Bastet",
                "hint": "Déesse de la joie et de la protection du foyer",
                "explanation": "Bastet était la déesse de la maison, de la fertilité et protectrice contre les maladies.",
                "educational_note": "Les chats étaient sacrés en Égypte et tuer un chat était un crime grave."
            },
            {
                "order": 5,
                "question": "Dieu du Nil et des crocodiles.",
                "answer": "Sobek",
                "hint": "Il a une tête de crocodile",
                "explanation": "Sobek était le dieu de la fertilité et protecteur du Nil.",
                "educational_note": "Des crocodiles sacrés étaient élevés dans certains temples en l'honneur de Sobek."
            },
            {
                "order": 6,
                "question": "Plume servant à peser le cœur du défunt.",
                "answer": "Plume de Maât",
                "hint": "Déesse de la vérité et de la justice",
                "explanation": "Le cœur du défunt était pesé contre la plume de Maât pour juger sa vie.",
                "educational_note": "Si le cœur était plus lourd que la plume, il était dévoré par Ammit, empêchant l'accès à l'au-delà."
            },
            {
                "order": 7,
                "question": "Créature du chaos vaincue par Rê.",
                "answer": "Apophis",
                "hint": "Un serpent géant",
                "explanation": "Apophis était le serpent du chaos que Rê devait combattre chaque nuit.",
                "educational_note": "Le combat entre Rê et Apophis symbolisait la lutte éternelle entre l'ordre et le chaos."
            },
            {
                "order": 8,
                "question": "Œil symbolisant la protection divine.",
                "answer": "Œil d'Horus",
                "hint": "Aussi appelé Oudjat",
                "explanation": "L'Œil d'Horus était un symbole de protection, de santé et de pouvoir royal.",
                "educational_note": "Les parties de l'Œil d'Horus représentaient des fractions utilisées en mathématiques."
            },
            {
                "order": 9,
                "question": "Déesse de la magie et de la maternité.",
                "answer": "Isis",
                "hint": "Épouse d'Osiris et mère d'Horus",
                "explanation": "Isis était l'une des déesses les plus importantes, protectrice des enfants et des défunts.",
                "educational_note": "Le culte d'Isis s'est répandu dans tout le monde méditerranéen, même après la chute de l'Égypte."
            },
            {
                "order": 10,
                "question": "Croix de vie des dieux égyptiens.",
                "answer": "Ankh",
                "hint": "Symbole de la vie éternelle",
                "explanation": "L'ankh représentait la vie et l'immortalité, souvent tenu par les dieux.",
                "educational_note": "L'ankh combinait les symboles masculin et féminin, représentant l'union et la création."
            }
        ]
    },
    "floor_3": {
        "name": "La Chambre du Savoir",
        "qr_code": "ROSETTE",
        "enigmas": [
            {
                "order": 1,
                "question": "Écriture sacrée des temples.",
                "answer": "Hiéroglyphes",
                "hint": "Des dessins symboliques",
                "explanation": "Les hiéroglyphes étaient l'écriture sacrée utilisée pour les textes religieux et monumentaux.",
                "educational_note": "Il existait plus de 700 signes hiéroglyphiques différents."
            },
            {
                "order": 2,
                "question": "Pierre ayant permis de déchiffrer les hiéroglyphes.",
                "answer": "Pierre de Rosette",
                "hint": "Découverte en 1799",
                "explanation": "La Pierre de Rosette contenait le même texte en trois écritures différentes.",
                "educational_note": "Elle est actuellement conservée au British Museum de Londres."
            },
            {
                "order": 3,
                "question": "Qui déchiffra les hiéroglyphes ?",
                "answer": "Champollion",
                "hint": "Un égyptologue français",
                "explanation": "Jean-François Champollion déchiffra les hiéroglyphes en 1822.",
                "educational_note": "Champollion avait appris de nombreuses langues anciennes dès son plus jeune âge."
            },
            {
                "order": 4,
                "question": "Combien de types d'écriture sur la Pierre de Rosette ?",
                "answer": "Trois",
                "hint": "Hiéroglyphes, démotique et...",
                "explanation": "La pierre contenait des hiéroglyphes, du démotique et du grec ancien.",
                "educational_note": "C'est grâce au grec ancien, que les savants connaissaient, qu'ils ont pu déchiffrer les autres écritures."
            },
            {
                "order": 5,
                "question": "Quelle invention inspira notre calendrier ?",
                "answer": "Calendrier solaire",
                "hint": "Basé sur le cycle du soleil",
                "explanation": "Les Égyptiens ont créé un calendrier de 365 jours divisé en 12 mois.",
                "educational_note": "Leur année commençait avec la crue du Nil et était divisée en trois saisons."
            },
            {
                "order": 6,
                "question": "Instrument de mesure du Nil.",
                "answer": "Nilomètre",
                "hint": "Mesurait le niveau des crues",
                "explanation": "Le nilomètre permettait de prédire la qualité des récoltes selon le niveau de la crue.",
                "educational_note": "Les taxes étaient calculées en fonction des mesures du nilomètre."
            },
            {
                "order": 7,
                "question": "À quoi servaient les obélisques ?",
                "answer": "Symboles solaires et mesures",
                "hint": "Ils projetaient des ombres",
                "explanation": "Les obélisques honoraient le dieu solaire et servaient de cadrans solaires.",
                "educational_note": "De nombreux obélisques égyptiens ont été transportés à Rome, Paris, Londres et New York."
            },
            {
                "order": 8,
                "question": "Pourquoi les scribes étaient-ils respectés ?",
                "answer": "Ils détenaient le savoir",
                "hint": "Peu de gens savaient lire et écrire",
                "explanation": "Les scribes étaient essentiels à l'administration et à la transmission du savoir.",
                "educational_note": "Devenir scribe nécessitait de longues années d'études et offrait une ascension sociale."
            },
            {
                "order": 9,
                "question": "Poudre de sel conservant les corps.",
                "answer": "Natron",
                "hint": "Utilisé pour la momification",
                "explanation": "Le natron déshydratait les corps et empêchait la décomposition.",
                "educational_note": "Le natron était extrait de lacs salés et contenait du carbonate de sodium."
            },
            {
                "order": 10,
                "question": "Unité de mesure architecturale.",
                "answer": "Coudée",
                "hint": "Basée sur la longueur de l'avant-bras",
                "explanation": "La coudée royale égyptienne mesurait environ 52,4 cm.",
                "educational_note": "Cette unité standardisée permettait une grande précision dans la construction des monuments."
            }
        ]
    }
}

# Sauvegarder en JSON pour import facile
with open('enigmas_seed_data.json', 'w', encoding='utf-8') as f:
    json.dump(enigmas_data, f, ensure_ascii=False, indent=2)

print("✅ Données des énigmes générées dans enigmas_seed_data.json")
print(f"📊 Total: {sum(len(floor['enigmas']) for floor in enigmas_data.values())} énigmes")
