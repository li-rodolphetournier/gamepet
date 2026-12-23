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

## Phase 2 — démonstration jouable
```sh
npm ci
npm test
npm run dev
npm run build
```
Ouvrir l'URL locale imprimée par Vite. Le build produit `dist/gamepet.js` (module ES, sans runtime de framework).
```html
<script type="module" src="/assets/gamepet.js"></script>
<game-pet site-id="mon-site" pet-name="Pixel" theme="dark" avatar-url="/images/mascotte.webp"></game-pet>
```
Attributs : `site-id` (identifiant de sauvegarde sur l'origine), `pet-name` (nom initial), `theme` (light, dark, auto), `avatar-url` (HTTP(S), repli sur la mascotte intégrée), `accent` (#RRGGBB), `rules` (JSON, par exemple `{"decay":{"satiety":2},"maxOfflineHours":12}`). Le Shadow DOM isole le style. La sauvegarde du prototype utilise localStorage avec repli en mémoire si indisponible. Les réglages de l'avatar ne sont pas encore enregistrés par le widget. IndexedDB, packs d'avatars complets, administration, traduction EN et intégrations CMS sont des phases suivantes, pas des fonctionnalités livrées.
