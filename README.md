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

## Phase 3 — packs d'avatars
Six mascottes vectorielles originales et transparentes : Pixel, renard, raton laveur, fiole bleue, fiole pourpre et dragon. Chacune représente neuf états : repos, heureux, faim, sommeil, jeu, sale, malade, fatigué et évolution. Les actions de jeu et changements de niveau déclenchent leur état animé temporaire. Le mode « mouvement réduit » est respecté.
```html
<game-pet floating site-id="mon-site" avatar-pack="fox"
  avatar-states='{"idle":"/avatars/renard.webp","sleeping":"/avatars/renard-dort.webp"}'></game-pet>
```
Pour une image personnalisée, priorité à l'état exact, ensuite l'image `idle`, puis l'ancien attribut `avatar-url`, puis la mascotte intégrée. Une image introuvable déclenche le même repli. Les images sont affichées comme raster/image passive, jamais injectées dans le HTML. Les données PNG/WebP/JPEG intégrées sont limitées à 180 Ko par état ; les fichiers hébergés sont recommandés. Le paramètre `preview-mood` permet de visualiser un état sans modifier les statistiques.

## Phase 4 — administration et configuration
`npm run dev` ouvre un panneau de configuration avec aperçu isolé, sélection des packs et états, import de PNG/WebP/JPEG, thème, couleur, identité par site, largeur, superposition, coin initial, visibilité, actions, jauges et règles de progression. Enregistrement dans le navigateur, import/export JSON de version 1. La page de test utilise uniquement les réglages enregistrés ; les changements en aperçu n'affectent pas la progression du joueur.

`npm run build` produit le module autonome `dist/gamepet.js` et le panneau statique `dist/admin/`. L'administration **n'est pas un back-office authentifié** : elle peut être utilisée hors production, ou hébergée derrière une protection assurée par ton CMS/serveur. Exporter le JSON, puis héberger le fichier et le module sur le site (pas de données personnelles ni de progression dans cette configuration). Pour installer sur toutes les pages, placer ce code dans le layout global / footer une seule fois :

```html
<script type="module">
  import { mountGamePetFromFile } from '/assets/gamepet.js';
  mountGamePetFromFile('/assets/gamepet-mon-site.json').catch(console.error);
</script>
```
Le JSON est chargé depuis la même origine et validé. Chaque site peut utiliser sa configuration propre. Aucun serveur n'est nécessaire pour faire évoluer l'animal ; les réglages initiaux ne remplacent pas un état joueur déjà sauvegardé. Le stockage IndexedDB, le vrai back-office WordPress et le wrapper Next.js restent des phases futures.

## Phase 5 — quatre directions artistiques
Choisir un personnage et son style de manière indépendante : **Original**, **Hyperréaliste**, **Manga**, **Dessin animé** (24 combinaisons). Le style original conserve ses 54 dessins vectoriels par état ; les trois nouveaux univers utilisent 18 illustrations transparentes WebP originales et des indicateurs/animations adaptés aux neuf états. Une image personnalisée par état reste prioritaire. Si une image est absente, repli sur la mascotte vectorielle.
```html
<game-pet floating avatar-pack="raccoon" avatar-style="manga"></game-pet>
```
Le JSON exporté inclut `avatarStyle`; un ancien fichier sans ce champ conserve le style original. Lors de l'installation, copier le dossier `dist/gamepet-avatars/` à côté de `dist/gamepet.js`. Les images restent externes au module : seule la mascotte choisie est chargée par le widget. Le panneau d'administration inclut son propre dossier d'images et affiche les quatre styles, puis les six créatures du style actif.

## Phase 6 — une pose par émotion
Chaque créature dispose d'une pose et d'une expression adaptées aux neuf états. Le style vectoriel utilise des postures et expressions statiques distinctes, les trois styles bitmap utilisent une planche transparente 3×3 par personnage, avec des poses illustrées. L'image d'état importée par l'administrateur reste prioritaire ; en cas d'échec, repli sur la mascotte de base puis vectorielle.
Le joueur télécharge au plus une planche par mascotte sélectionnée, pas l'intégralité des packs. La planche est ensuite affichée cellule par cellule sans nouvelle requête à chaque émotion. L'aperçu des réglages permet d'inspecter chaque état ; les animations respectent les préférences de mouvement réduit.

## Phase 7 — petites animations naturelles (renard dessin animé)
Le renard animé possède six images d'attente alignées : yeux ouverts, mi-clos et fermés, trois positions de la queue. Deux clignements brefs et un remuement de queue s'alternent durant un cycle de 14 secondes, avec de longues pauses ; durant le sommeil, quatre poses de respiration sur un cycle de 3,6 secondes sont interpolées géométriquement dans le dos et le flanc visibles ; la tête, les pattes et la queue restent fixes. Dans le widget, l'état heureux passif utilise également l'attente souriante, puis les actions affichent les poses dédiées. L'aperçu Repos permet de tester l'animation et Sommeil la respiration.

## Extension du catalogue — neuf nouvelles mascottes

Capybara, chat, chien, cheval, tortue, requin, vélociraptor, licorne et perroquet : 15 créatures et 60 combinaisons au total. Chacune existe en Original (vectoriel), Dessin animé, Manga et Hyperréaliste. Les nouvelles créatures vectorielles disposent de neuf postures et expressions. Les nouveaux packs WebP partagent trois illustrations originales (repos, joyeux, sommeil) dans un atlas horizontal léger ; les six autres états restent distincts par pose, transformation et indicateur visuel. Les anciens atlas 3×3 restent inchangés. Le renard dessin animé est pour le moment le seul doté du clignement, du mouvement de queue et de la respiration localisée. WordPress 0.3.0 inclut les 15 mascottes dans le studio et la validation serveur. L'aperçu reste privé.
Le sprite est chargé uniquement pour le renard dessin animé ; une image personnalisée demeure prioritaire, et tous les autres avatars restent inchangés. La préférence de mouvement réduit désactive les mouvements et l'onglet masqué les met en pause. Le canvas de respiration (256 px, 30 images/s maximum) ne fonctionne que pour ce renard endormi lorsque le mouvement est autorisé ; aucun téléchargement supplémentaire.

Si Windows ou le navigateur utilise « Mouvement réduit », les animations normales sont volontairement arrêtées. Dans l'administration, le bouton **Tester les animations** permet de les observer temporairement dans l'aperçu du renard dessin animé. Le test s'arrête sur demande, au changement vers un avatar non concerné ou au rechargement. Il ne modifie ni Windows ni le JSON exporté, ne s'applique pas au widget public et n'est jamais activé par défaut.

## Pilote WordPress — aperçu administrateur uniquement

WordPress 6.5+ / PHP 7.4+. Construire avec `npm run build`, puis `python scripts/package-wordpress.py`. Installer `dist/gamepet-private-preview.zip` dans Extensions, puis activer. Dans **Outils → GamePet — aperçu privé**, choisir les réglages (60 combinaisons, neuf émotions, couleur, personnalisation par état, dimensions et règles), puis « Enregistrer dans WordPress ». Les réglages sont validés côté serveur et stockés dans une option WordPress non-autoloadée ; seul un administrateur avec nonce valide peut les modifier. Le studio passe par une route WordPress authentifiée, sans effet sur la progression. « Tester GamePet sur l’accueil » utilise la configuration enregistrée. L'URL signée ne charge le module que pour un administrateur connecté ; aucun visiteur anonyme, ni aucune page ordinaire, ne le reçoit. Les ressources sont hébergées sur la même origine et partagées entre le studio et le widget. Le test utilise un identifiant de stockage distinct. Aucune publication ou modification de thème. Désactiver l'extension pour retirer le parcours de test.

## Animation complète du renard dessin animé
Le renard dessin animé est animé dans les neuf états (repos, joie, faim, sommeil, jeu, sale, malade, fatigue, évolution), plus le repas. Les cinq nouvelles séquences comprennent six images chacune, avec mouvements ponctuels et longues pauses pour les besoins. Voir [les animations](docs/fox-action-sprites.md). Le studio permet de sélectionner chaque état. Le mouvement réduit et le repli vers une image statique restent pris en charge.

## Animations des animaux de la maison
Le chat, le chien, le hamster, la souris et le rat ont maintenant chacun dix séquences de trois images dans le style Dessin animé (neuf états + repas), sur deux atlas transparents par animal. Voir [les séquences et le fonctionnement](docs/home-animations.md).
Version 0.4.5 : les dix séquences sont disponibles dans les quatre styles pour les cinq animaux de la maison, soit 200 séquences au total (600 cadres).

## Animations des animaux de la ferme
Version 0.4.6 : le cheval et le cochon disposent de dix animations (neuf états et repas) dans les quatre styles, soit 80 séquences, 240 cadres et 16 atlas transparents. Les animaux de la maison et le renard conservent leurs animations.

## Animaux sauvages animés
Version 0.4.7 : les onze animaux sauvages sont animés dans les quatre styles (440 séquences, dont les dix animations détaillées déjà présentes du renard Dessin animé). Pour les 430 nouvelles séquences, le moteur réutilise les poses illustrées existantes et anime les régions anatomiques, les expressions vectorielles et les accessoires. La respiration des animaux au repos déforme localement le buste sans déplacer le sprite entier.

## Oiseaux animés
Version 0.4.8 : aigle, chouette, harfang des neiges, perroquet, paon, dix mouvements dans les quatre styles (200 séquences). Les ailes ont des mouvements propres et les animaux endormis ne changent pas globalement de taille.

## Animaux marins animés
Version 0.4.9 : le requin dispose des dix mouvements dans les quatre styles (40 séquences), avec mouvement des nageoires, de la queue et du flanc au repos.

## Reptiles et amphibiens (0.4.10)
Alligator, axolotl, python et tortue : mouvements du corps, des membres, des branchies et des parties souples, sans gonfler la carapace. 160 séquences dans les quatre styles. Les catégories précédentes restent disponibles.

## Animaux préhistoriques (0.4.11)
Ankylosaure, diplodocus, stégosaure, T-Rex et vélociraptor : mouvements de tête, de pattes, du corps et des accessoires, avec repos adapté aux formes de chacun. 200 séquences dans les quatre styles. Les catégories précédentes restent disponibles.

## Petites créatures (0.4.12)
Araignée, escargot, fourmi, coccinelle, papillon et tardigrade : mouvements localisés des ailes, antennes, pattes et parties souples. 240 séquences dans les quatre styles. Les catégories précédentes restent disponibles.

## Créatures fantastiques (0.4.13)
Dragon et licorne : mouvements du corps, des ailes du dragon et des expressions ; les poses détaillées du dragon sont conservées. 80 séquences dans les quatre styles. Les catégories précédentes restent disponibles.

## Mascottes originales (0.4.14)
Pixel, Fiole bleue et Fiole pourpre : mouvements des oreilles, expressions et liquide à l'intérieur des fioles, dans les limites des formes illustrées. 120 séquences dans les quatre styles. Les catégories précédentes restent disponibles.

### Couverture complète
44 compagnons × 4 styles × 10 mouvements = 1 760 séquences, réparties en dix catégories. Les séquences d'origine du renard Dessin animé restent intactes. Les atlas sont chargés à la demande ; le mode mouvement réduit reste respecté.

## Amplitude et aperçu animé (0.4.15)
Le widget compact affiche la mascotte à 84 px : les petites déformations étaient parfois imperceptibles. Les mouvements éveillés sont renforcés en respectant les profils, les ailes, les nageoires et les pattes. Les actions comportent un déplacement propre (saut, vol, nage ou déplacement au sol), pas le simple balancement de repos. La respiration reste une déformation locale sans translation du personnage, ni déformation de la carapace ou du verre. Les illustrations détaillées des animaux domestiques et de ferme dans les trois styles raster sont conservées, avec un renforcement local de la respiration du cochon hyperréaliste. Le studio présente un aperçu agrandi et les neuf vignettes animées, avec possibilité de les mettre en pause. Le visiteur conserve le respect de `prefers-reduced-motion`.

L’archive WordPress ne duplique pas les anciennes planches statiques désormais remplacées par les atlas animés ; les images d’origine restent dans GitHub. Le renard Dessin animé conserve sa planche dédiée au sommeil.

## Fioles redessinées (0.4.16)
La Fiole bleue adopte une forme ronde, la Fiole pourpre une silhouette facettée. Les 18 poses de chaque style illustré, les deux mascottes vectorielles et leurs animations sont renouvelées. Le verre et le bouchon suivent une transformation rigide pendant les actions ; pendant le sommeil seules les bulles et le liquide bougent, sans déformer le verre. Les réglages, identifiants des packs et la progression ne changent pas.

## Animations illustrées (0.4.17)

L'inventaire `artwork/illustrated-motion.json` distingue les véritables poses
dessinées (`existing-illustrated`, `redrawn`) des séquences à remplacer
(`pending-redraw`). Le studio affiche cette distinction. Une différence de
pixels ne suffit pas à valider un dessin indépendant.

Pour ajouter une planche de 30 images (6 colonnes × 5 lignes), utiliser
`scripts/slice-illustrated-motion.py`, inspecter les deux atlas et enregistrer
la provenance avec `scripts/audit-illustrated-motion.py --approve PET STYLE SHEET`.
Les atlas gardent le format du moteur existant, sans déformation des images.

La respiration cartoon du renard utilise désormais six illustrations originales
montées dans `fox-breathing.webp`, avec tête, pattes et queue verrouillées
(pixel visible identique hors de la zone du dos). Le canvas de déformation
a été retiré ; le studio et le widget parcourent les images du nouvel atlas.

## Panda géant et panda roux (0.4.18)

Deux nouveaux compagnons sauvages dans les quatre styles : huit planches originales et 80 séquences (240 images clés), portant le catalogue à 46 compagnons et 1 840 séquences. Les poses sont dessinées image par image : clignement, joie, repas de bambou, jeu, sommeil, faim, saleté, maladie, fatigue et évolution.

### Aperçu WordPress séparé des pandas

Lorsque le ZIP complet est trop lourd pour le téléversement, le test autonome
des pandas conserve leurs 80 séquences localement, sans remplacer le GamePet
principal ni enregistrer de progression. Après `npm run build`, lancer
`python scripts/package-wordpress-pandas-test.py`. Le menu WordPress Outils →
GamePet — test des pandas est réservé aux administrateurs et l'extension ne
charge aucune ressource sur les pages publiques.

## Suricate (0.4.19)

Le suricate rejoint les animaux sauvages dans les quatre styles (original, hyperréaliste, manga, dessin animé). Quatre planches de 30 images originales, soit 40 séquences avec trois images clés chacune. La sentinelle se redresse, observe, attrape un ver de farine, joue avec une balle et se repose en boule. Le catalogue comporte 47 compagnons et 1 880 séquences.

Pour tester le nouveau compagnon indépendamment du GamePet principal, compiler `npm run build` puis lancer `python scripts/package-wordpress-meerkat-test.py`. Le ZIP privé permet aux administrateurs de tester les quatre styles et dix séquences sans afficher le compagnon aux visiteurs.

### 0.4.20 — animations enrichies

- 47 compagnons, 10 familles, quatre styles et 1 880 animations. Les 5 670 images sources (384 planches) restent intactes ; 11 958 images intermédiaires RGBA sont rendues en 192 × 192 px, pour 17 628 images au total. Ce sont des images calculées entre les poses illustrées, et non de nouveaux dessins manuels ni une déformation CSS d'une pose unique.
- Les mouvements conservent leurs poses d'origine, leurs durées, et les temps de repos. Les transitions insèrent trois images supplémentaires par changement de pose, y compris les séquences spécifiques du renard. Les atlas enrichis sont chargés à la demande ; repli sur la version originale si l'atlas enrichi est indisponible. Le réglage système de mouvement réduit est respecté.
- Comparaison hors ligne : ouvrir `public/comparatif-fluidite.html` après avoir décompressé le dossier. Sélection des 47 compagnons, des 4 styles et des 10 mouvements ; aperçu synchronisé 180 et 84 px. Dans le studio Vite, choisir « Comparer la fluidité » pour passer de l'ancien au nouveau rendu.
- Régénération des atlas : `python -m pip install numpy pillow opencv-python-headless`, puis `python scripts/render-smooth-motion.py`. `python scripts/audit-smooth-motion.py` contrôle l'intégrité, la transparence et les changements à taille réelle. Le manifeste `artwork/smooth-motion.json` enregistre les empreintes des planches sources et du rendu intermédiaire.

## GamePet hybride (prototype privé)

Voir [architecture, étapes, tests et démarrage local](docs/hybrid-roadmap.md).

### Disponibilité du catalogue

Depuis la collection, chaque joueur peut masquer/réafficher des animaux ou familles ; ce filtre est enregistré dans son profil. Il n'affecte ni ses compagnons acquis, ni les tirages, ni la boutique.

L'administration (onglet Administration) contrôle les nouvelles éclosions et les offres disponibles. Pour le serveur de production, appliquer la migration Supabase `002_catalog_settings.sql` après la migration des profils, et configurer `GAMEPET_ADMIN_IDS` avec les UUID Supabase des administrateurs autorisés. Pour une démo locale uniquement, `GAMEPET_DEMO_ADMIN=1` autorise les comptes de test à gérer le catalogue. Le serveur vérifie les droits à chaque modification. Les animaux déjà acquis et les paiements de test déjà engagés sont honorés ; Pixel reste le compagnon initial. Un pack contenant un animal désactivé n'est pas proposé, et un œuf sans animal disponible ne dépense aucune pièce ni le droit quotidien.

### Transitions naturelles

La lecture normale ne déforme plus la silhouette pour calculer des images entre deux poses. Le lecteur garde le dernier dessin visible jusqu'au chargement du suivant, utilise des cellules complètes des planches originales et fait passer les changements d'action par des dessins intermédiaires compatibles. Les 188 variantes (47 animaux × 4 styles) sont couvertes par le plan généré dans `natural-bridge-data.ts` ; lorsqu'aucune pose compatible n'est disponible, le lecteur préfère une coupe nette à un morphing artificiel. Pixel dispose en plus de 48 nouveaux dessins de transition, douze par style, pour les repas, le jeu, le sommeil et la joie. Les anciennes planches d'interpolation restent inchangées pour comparaison explicite dans le studio uniquement. Les actions temporaires durent un cycle illustré après chargement ; les réglages de mouvement réduit restent respectés.

### Extension marine et studio administrateur

Le catalogue comprend désormais 51 compagnons (5 marins : requin, poisson-clown, poisson-perroquet, rascasse, dauphin). Les quatre nouvelles espèces disposent chacune des quatre styles et de dix mouvements, avec 30 illustrations originales par style (480 nouvelles cellules au total). Les planches sont découpées avec un seul facteur d'échelle par variante et sans déformation ; les routes de transition naturelles ont été recalculées pour les 204 variantes. Le studio de test de l'administration permet de choisir n'importe quel compagnon, style et animation sans consommer de PetCoins ou modifier la collection. Le mode automatique permet de tester les vrais boutons et les transitions. URL directe du tableau de bord : `?studio=1` (compte administrateur).

### Extension terrestre : corgi, léopard, éléphant et tarentule

55 compagnons, 10 familles et 2 200 séquences d'animation. Le corgi rejoint les animaux de la maison, le léopard et l'éléphant les animaux sauvages, et la tarentule les petites créatures. Chaque nouvelle espèce possède quatre styles, dix mouvements et trois poses dessinées par mouvement (480 nouveaux dessins). Les atlas RGBA sont issus de planches indépendantes et conservent une échelle uniforme par style, sans interpolation ni étirement. Le registre de provenance est dans \`artwork/illustrated-motion.json\` ; le lecteur naturel utilise les poses entières pour les transitions.

### Tanuki et pangolin

57 compagnons, 10 familles, quatre styles et 2 280 séquences d'animation. Les deux animaux sauvages disposent de 240 nouvelles poses indépendantes, 80 séquences, sans déformation interpolée. Le tanuki est un chien viverrin sans queue annelée ; le pangolin a des écailles superposées et se roule en boule pour dormir.

### Accessoires et transitions (branche dédiée)
Les 57 compagnons disposent d'un repas et d'un jouet adaptés à leur espèce. Les
accessoires SVG sont indépendants du canvas animal : entrée à 340 ms, mouvement
rigide et sortie à 340 ms. Les dessins de repas existants restent intacts pour
préserver les prises et la mastication. Pour le jeu, les anciens objets isolés
validés sont masqués uniquement au rendu ; les contacts inséparables utilisent
un dessin intact heureux du même animal et du même style. Aucune interpolation
du corps, aucun changement de progression ni de boutique. Le studio présente
les intitulés ; les titres des boutons du widget les complètent.

### Calendrier de fidélité (30 jours)
Le compte partagé valide une seule connexion par journée serveur (UTC), via `GamePetClient.checkIn()`. Les jours ne doivent pas être consécutifs. Le compteur est stocké dans le profil serveur et protégé par les transactions existantes. Chaque journée rapporte 10 PetCoins ; bonus +50 (J1), +200 (J14), +300 (J21), œufs communs (J7 et J21), œuf doré épique (J30). Le cycle suivant commence à la prochaine journée éligible. Les œufs gagnés sont conservés dans la réserve du profil, sans expiration, et s'ouvrent gratuitement avec les chances de leur rareté. La simulation administrateur utilise exclusivement le profil de test. L'ancien compteur de jours consécutifs est préservé mais ses anciens bonus sont remplacés par ces paliers. Les anciens profils commencent leur premier calendrier sans perdre leur solde, collection ni récompenses déjà obtenues. Les œufs rares obtenus dans les anciens cycles restent utilisables. Aucune migration SQL nécessaire : le profil JSON est rétrocompatible.

### Dressing
Trois accessoires cosmétiques gratuits : bonnet de Noël, serre-tête à nœud (emplacement tête), collier étoilé (emplacement cou). Le profil JSON conserve un équipement indépendant par compagnon ; le serveur contrôle la possession et la compatibilité anatomique. Tous les compagnons disposent d'un ajustement de tête au repos dans les quatre styles, le collier est limité aux anatomies compatibles. La couche d'accessoires suit la véritable pose avec des points d'ancrage calculés à partir des illustrations, sans transformer le corps ni le jouet. Les accessoires sont mis de côté pour le sommeil, la toilette ou les séquences dont les poses ne sont pas toutes suffisamment ajustées, puis réapparaissent au repos. Le studio permet de tester les vêtements sans modifier le compte. Aucun paiement, aucun effet sur les statistiques.

Les accessoires du dressing portent des dessins distincts pour chacun des quatre rendus. Le style original conserve son tracé vectoriel ; les styles manga, hyperréaliste et dessin animé utilisent des sprites WebP transparents illustrés, embarqués dans le composant (également disponibles hors ligne). Chaque sprite garde le cadre et les points d'attache du modèle d'origine. Le même visuel est utilisé dans le dressing, le studio et sur le compagnon.

Le dressing utilise désormais des ombres de contact calculées à chaque pose et découpées sur le canal alpha du compagnon. Le collier est rendu avec sa partie supérieure enveloppée et ombrée sur la silhouette, tandis que sa médaille demeure libre au premier plan. La lumière dépend du style, avec un ombrage plus fin en vectoriel/manga et une occlusion plus douce en hyperréaliste/dessin animé. Les dessins d'origine, leurs points d'attache et les animations restent inchangés.

### Administration — équilibrage des compagnons
L'onglet **Équilibrage** (accès administrateur, `?balance=1`) définit les points initiaux, plafonds, pertes horaires, récupération de sommeil, limite hors ligne, gains/coûts de toutes les actions et XP. Une valeur héritée peut être remplacée au niveau global, catégorie ou animal (priorité animal > catégorie > global > défaut). Un champ vide rétablit l'héritage. Le simulateur permet de modifier les valeurs actuelles et tester les actions sans toucher au profil.
Les besoins restent normalisés en interne pour conserver les seuils d'humeur et les anciens profils ; les points effectifs sont calculés selon leur maximum. Les modifications de plafonds conservent le pourcentage courant. Le serveur applique la configuration versionnée aux profils et aux commandes, sans autoriser les joueurs à l'écrire. Chaque animal possède désormais sa propre progression ; l'ancien état partagé est conservé sur l'animal actif lors de la migration, les autres commencent avec leurs propres valeurs à leur première sélection et sont en pause lorsqu'ils sont inactifs.
API : GET/POST `/v1/admin/balance`, administrateur seulement. Appliquer la migration Supabase `004_balance_settings.sql` avant tout déploiement du serveur de production. Aucun changement de monnaie, d'œufs ou de paiements.

### Administration — disponibilité des accessoires
L’onglet Administration (`?accessoires=1`) propose deux commandes globales, des cases groupées par emplacement (tête, cou) et une case par vêtement. La disponibilité est enregistrée avec les réglages versionnés du catalogue. Un accessoire désactivé ne peut plus être équipé et disparaît de l’affichage, mais le choix déjà mémorisé n’est pas supprimé ; il revient automatiquement si l’objet est réactivé. L’utilisateur peut retirer un objet désactivé explicitement. Les jouets/nourritures d’animation et les statistiques ne sont pas modifiés. Le rendu web, le studio et le client d’extension utilisent les réglages de visibilité. Appliquer la migration Supabase `005_accessory_availability.sql` avant tout déploiement de l’API ; les anciens clients de configuration conservent les réglages d’accessoires s’ils ne les envoient pas.

### Espaces web et potions
Les routes joueur sont /compagnon, /collection, /dressing, /potions, /oeufs,
/calendrier, /quetes et /boutique. /widget est un aperçu flottant indépendant.
Le back-office (/admin, /admin/equilibrage, /admin/studio) est réservé aux admins;
l'API applique les permissions côté serveur. Les paramètres historiques
?studio=1, ?balance=1, ?admin=1 redirigent depuis l'accueil.
Les 18 potions restaurent 20, 50 ou 100 % du maximum d'une des six statistiques,
coûtent 30, 75 ou 150 PetCoins et sont stockées dans l'inventaire. La disponibilité
et la vente sont configurables séparément. La migration Supabase 006 est requise
avant le déploiement avec la base réelle. L'achat test reste isolé.
Les quêtes hebdomadaires, les validations réelles sur les sites partenaires
et la vente de packs d'œufs ne sont pas encore connectées.

### Recyclage des doublons
À partir de cette version, tout doublon obtenu par éclosion est conservé dans
`profile.duplicates`, sans compensation automatique en PetCoins. Les anciens
reçus restent inchangés. L'exemplaire original, ses stats et sa tenue sont protégés.
Les sprays sont achetés uniquement avec des PetCoins, à 40 % du prix d'un œuf :
blanc 60, multicolore 200, doré 600, shiny 2 000. Chaque utilisation consomme un
spray de la rareté correspondante et un doublon, puis crée un œuf de cette rareté
dans une réserve distincte (`profile.recycledEggs`). Réouverture gratuite avec
les probabilités du catalogue actif ; un même animal peut ressortir. Si aucun
autre animal de la rareté n'est disponible, le recyclage est bloqué avant de
consommer le spray. Les contrôles d'administration permettent de désactiver
l'utilisation ou la vente séparément. `/recyclage` donne accès à l'inventaire,
aux chances d'obtenir un animal différent ou encore non possédé, et aux œufs.
La migration Supabase 007 est nécessaire lors du déploiement réel.
