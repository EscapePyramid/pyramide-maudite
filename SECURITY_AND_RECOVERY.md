# Sécurité et Plan de Secours

## Chiffrement en transit
- Utiliser HTTPS partout (certificats valides).
- Pour le backend Django: `SECURE_SSL_REDIRECT=True`, `CSRF_COOKIE_SECURE=True`, `SESSION_COOKIE_SECURE=True`.
- WebSocket wss:// si temps réel.

## Données personnelles minimales (PII)
- Ne stocker que des pseudos (pas d’email, pas de téléphone).
- Identifiants de partie aléatoires (ex: 6–8 chars), pas de données sensibles.
- Logs: anonymiser et purger régulièrement.

## AuthN/AuthZ simple
- Jeton de partie côté serveur associé au code de partie.
- Rôles: host, player. Droits restreints par rôle.

## Reprise après incident
- Front: persistance `localStorage` (étage, temps, joueurs, métriques).
- Back: stocker snapshots (code partie, joueurs, étage courant, temps restant) en base (SQLite/Firebase).
- En cas de reload: resynchroniser l’état depuis backend; fallback local si indisponible.

## Plan de secours (runbook)
1. Panne réseau: afficher bannière hors-ligne, basculer en mode local jusqu’au retour réseau.
2. Panne serveur: conserver l’état local, proposer export JSON + lien de reprise à poster quand serveur revient.
3. Perte de device: rejoindre via QR/URL; backend restitue l’état de la partie.
4. Fin du temps: verrouiller entrées, écran débrief + métriques.

## IoT
- Canal chiffré (TLS) entre Raspberry et backend.
- Tokens d’accès éphémères pour déclencheurs IoT (portes/LEDs).

## QR/Token
- Tokens d’étage non sensibles; éviter d’y inclure PII.
- En prod, préférer des JWT courts côté serveur (signature HMAC) plutôt que tokens déterministes.

## Conformité
- RGPD: minimisation, base légale (mission éducative), droit d’accès/suppression.
- Cookies: seulement nécessaires au fonctionnement.

## Checklist déploiement
- HTTPS, HSTS, CSP, no sniff, X-Frame-Options.
- Migrations db, sauvegardes quotidiennes, monitoring (uptime, erreurs).
- Journaliser sans PII.
