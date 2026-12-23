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

## Phase 2b — compagnon flottant
Le mode `floating` est indépendant de la mise en page. Sans cet attribut, le widget intégré classique reste disponible. Le fond est transparent ; seules les petites commandes et jauges ont un support contrasté.
```html
<!-- Insérer une seule fois dans le layout global / footer, directement sous body si possible. -->
<script type="module" src="/assets/gamepet.js"></script>
<game-pet floating site-id="mon-site" pet-name="Pixel" theme="auto" avatar-url="/images/mascotte.webp"></game-pet>
```
- Poignée ⠿ : glisser à la souris ou au doigt, ou déplacer avec les flèches du clavier. La position reste dans les limites de l'écran.
- Boutons − et + : réduire le panneau ou l'afficher ; la mascotte demeure visible. `start-minimized` permet de démarrer réduit lors de la première visite.
- La position, le mode réduit et les statistiques sont enregistrés sous le même `site-id` sur une même origine. Une seule instance globale par page est recommandée ; installer le composant sur toutes les pages du site. Éviter les conteneurs transformés ou avec overflow qui pourraient piéger un élément fixe. Les domaines différents restent indépendants.
- La variable CSS `--gamepet-z-index` permet de placer le compagnon sous les menus et modales critiques du site.
- Tester la navigation entre Options et Page de test via `npm run dev`. Les préférences d'apparence de cette démo sont également conservées localement. Les options de la démo ne sont pas un back-office WordPress ou Next.js.
