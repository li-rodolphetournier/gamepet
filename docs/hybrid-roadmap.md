# GamePet hybride
Base : 0.4.20 (47 compagnons, 4 styles, 10 actions chacun). Dépôt unique ; les sites existants restent indépendants. Aucun changement de production.
 
## Architecture
- `packages/core` moteur TypeScript et catalogue (aucun DOM).
- `packages/animations` poses et résolution des atlas, sprites partagés dans `public/gamepet-avatars` ; `packages/assets` décrit leur distribution.
- `packages/widget` composant universel HTML / WordPress / React / extension. Les entrées historiques dans `src/` restent compatibles.
- `integrations/wordpress` plugin de test existant, générateur ZIP maintenu.
- Prochaines briques : `apps/api` (Fastify), `apps/web` (Next), `apps/extension` (WXT), `packages/economy`, `packages/collection`, `packages/sdk`. Une branche distincte pour chaque étape.
 
## Priorités
1. Préserver les animations historiques ; aucune interpolation supplémentaire imposée. Corriger les sauts avant la version publique.
2. Compte unique Supabase Auth et PostgreSQL, sauvegarde autoritaire côté serveur, consentement et export/suppression. Le mode sans compte reste local.
3. PetCoins gratuits : connexion 10/jour, visite Game.fr 10/jour, lecture 10/article max 3/jour, vote 25, outil 15, mission 20. Plafonds, événements signés par les serveurs partenaires, réémission idempotente et quotas serveur ; jamais de récompense pour clic publicitaire/affilié. Oeuf blanc gratuit/jour, fidélité 3/7/30 jours, doublons compensés. Œufs 150/500/1500/5000 coins ; probabilités publiques, raretés initiales à équilibrer.
4. SDK : Game.fr, OneGame, GamerToolLab, BattlerGame (les événements de combat à concevoir avec le jeu). Ne pas collecter l'historique de navigation.
5. Extension : opt-in, permission de site, liste d'exclusion, un seul widget par page, priorité à l'extension ; vérifier Chrome, Edge, Firefox.
6. Catalogue achats garantis : 0,99–4,99 € animal, 4,99–9,99 € famille, 9,99–14,99 € thème, 24,99 € collection. Aucune conversion argent réel -> monnaie pour oeufs. Paiement test Stripe, webhook vérifié, droits idempotents, politique remboursements, pas de paiement réel avant validation.
7. Accessoires et GamePet+ (2,99 €/mois ou 29,99 €/an) ensuite ; B2B WordPress Pro 29 €/an, intégration 99 €/an, marque blanche sur devis : hypothèses, pas tarifs définitifs.
 
## Exploitation et sécurité
Redis pour quotas distribués si nécessaire, R2 pour médias versionnés (hash, cache, titre/licence des assets). Gestion secrets hors Git ; APIs en HTTPS, CORS par origine autorisée, RLS restrictive, validation serveur, politiques CSP et confidentialité, contrôle des abus. Tester en environnement privé avant toute publication.

## État du prototype privé — 25 décembre 2026

- Migration : moteur, catalogue, animations et widget extraits sans changer les 47 animaux ni les 1 880 séquences de 0.4.20. Les outils de rendu, le studio et le plugin de prévisualisation historiques restent compatibles.
- Économie : 4 raretés, probabilités équiprobables publiées par pool, 4 prix en coins, œuf commun quotidien, compensation des doublons, fidélité 3/7/30. Le plafond de trois utilisations d’outil et la récompense BattlerGame (20 coins, max. 3 combats validés/jour) sont des hypothèses à équilibrer.
- API : Fastify, stockage de démonstration isolé et persistant sur fichier, authentification Supabase et adaptateur PostgREST par comparaison de version préparés. Le serveur fixe les récompenses ; preuve HMAC signée par le serveur partenaire, identifiant de requête unique et plafonds. Le modèle JSON et les reçus restent à normaliser en tables PostgreSQL/ledger avant une montée en charge. La limitation distribuée Redis reste à mettre en place ; aucun client ne peut créditer directement son compte.
- Next.js : tableau de bord mobile, collection illustrée, œufs, missions, boutique, widget connecté. Authentification réelle préparée mais nécessite un projet Supabase et la configuration de son e-mail/renouvellement de session. Le mode de test utilise ses comptes fictifs locaux ; aucun compte réel créé.
- Extension WXT : script embarqué, pas de code distant, permissions de sites facultatives, désactivation, mode invité partagé entre pages et mode authentifié. Chrome/Edge/Firefox MV3 compilés, installation réelle et consentement de la boutique Firefox à tester. Les illustrations proviennent de l'URL configurée (serveur local ou futur CDN), pas de collecte de l'historique. Prévoir repli si CSP interdit les images ; aucune publication en boutique.
- Intégrations : SDK TypeScript, composant React, shortcode WordPress [gamepet], et helper de signature côté serveur. Les quatre sites réels n'ont pas été modifiés ; chaque dépôt devra vérifier une identité commune et signer seulement son propre événement validé. Le plugin WP actuel de test est conservé.
- Stripe : catalogue de contenu garanti, adaptateur en mode test uniquement, signature webhook sur octets bruts, validation du prix et livraison idempotente. Aucun paiement activé ni appel à un compte Stripe. L'intégration en environnement Stripe réel exige encore clés test, webhook, vérification des remboursements, provenance des droits et règles de facturation ; puis validation spécifique avant publication.
- Accessoires, habitats, GamePet+, B2B, migration production R2/CDN : phases futures.

### Démarrer localement

Node 22.12+ (testé 24), pnpm 11.25.0. Depuis la racine :

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm --filter @gamepet/economy test
pnpm --filter @gamepet/api test
GAMEPET_DEMO=1 pnpm --filter @gamepet/api dev
```

Dans un autre terminal Git Bash :

```bash
NEXT_PUBLIC_GAMEPET_DEMO=1 pnpm --filter @gamepet/web dev
```

Ouvrir http://127.0.0.1:3000 ; API http://127.0.0.1:4400. Les données fictives restent dans .gamepet-data, ignoré par Git. Utiliser uniquement en local ; le mode demo écoute loopback. La page et le widget partagent l'API ; les boutons « simuler » ne sont visibles qu'en démo. Le code de production authentifiée refuse le mode de simulation.

Extensions (avec web et API en cours) :

```bash
GAMEPET_DEMO=1 pnpm --filter @gamepet/extension build
GAMEPET_DEMO=1 pnpm --filter @gamepet/extension build:edge
GAMEPET_DEMO=1 pnpm --filter @gamepet/extension build:firefox
```

Charger les dossiers .output/chrome-mv3, .output/edge-mv3, .output/firefox-mv3 comme extensions non empaquetées/temporaires. Activer explicitement un site. Le compte fictif de l’extension est distinct d’un compte fictif créé sur le web ; la synchronisation du même compte entre plateformes utilisera Supabase. Ne pas exposer les clés de service ni les consommateurs de preuve HMAC au client. Les clés Stripe seront des clés de test uniquement.

Vérifications : 55 tests historiques, 7 tests économie, 5 tests API/Stripe, compilation TypeScript et builds Vite/Next/WXT. Parcours Chromium mobile : compte fictif, crédits quotidiens, œuf gratuit, collection, action du widget vers API, sauvegarde et rechargement, bouton d'achat désactivé.
