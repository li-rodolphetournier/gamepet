# GamePet

Compagnon virtuel autonome, léger, destiné à être intégré dans différents sites web.

## Phase 1 — moteur
`npm install` puis `npm test` (Node.js 22.12+).
Le moteur TypeScript ne dépend pas du DOM. Il gère six besoins, les interactions, le sommeil, les niveaux, la validation des sauvegardes et le rattrapage des absences (24 heures par défaut). Aucun animal ne meurt. Les paramètres de décroissance sont bornés et modifiables.

## Feuille de route
1. Moteur testable (cette phase).
2. Web Component et démonstration responsive.
3. Sauvegardes IndexedDB, migrations et coordination des onglets.
4. Packs d'avatars et états visuels.
5. Configuration site et préférences joueur.
6. Plugin WordPress (shortcode).
7. Intégration Next.js.
8. Tests d'accessibilité, performance, validation des thèmes.
9. Activités et accessoires optionnels.
10. Synchronisation facultative entre appareils (avec consentement).

Les phases ne nécessitent aucune modification des sites existants tant que l'intégration n'est pas validée.
