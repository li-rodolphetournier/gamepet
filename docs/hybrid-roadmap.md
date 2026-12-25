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
