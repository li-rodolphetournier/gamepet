# Direction artistique GamePet
Les 18 illustrations bitmap sont des créations originales générées avec l'outil d'image ChatGPT, sous forme de trois planches transparentes 3×2. Le pack Original reste le dessin vectoriel du projet. Chaque planche est découpée et redimensionnée sans suppression de fond (alpha conservé) avec `scripts/slice-avatar-sheet.py`. Les fichiers finaux sont dans `public/gamepet-avatars/{realistic,manga,cartoon}/` en WebP RGBA 320×320.

## Consigne commune
Six créatures intégrales isolées sur un fond réellement transparent, grille fixe 3 colonnes × 2 lignes, marge autour de chaque silhouette. Ordre : Pixel (petit lapin bleu pervenche, étoile dorée sur le torse), renard roux, raton laveur gris, fiole anthropomorphe bleue en verre avec bouchon, fiole pourpre, petit dragon vert émeraude aux cornes dorées. Pas de logo, texte, décor, cadre ou ombre débordante.

## Variations
- Hyperréaliste : photographie animalière et bestiaire fantastique crédible, yeux et proportions réalistes, fourrure détaillée, écailles, verre avec réfraction et bouchon réel ; pas de sourire exagéré ni de visage de cartoon.
- Manga : chibi japonais, lignes d'encre expressives, couleurs vives, cel shading.
- Dessin animé : animation occidentale 3D, formes souples et exagérées, expressions joyeuses, silhouettes lisibles.

Les neuf états en style bitmap utilisent une illustration de base, un indicateur graphique et les animations du widget (une image spécifique importée par état peut les remplacer). Ils ne sont pas neuf sprites séparément illustrés ; le style Original conserve ses variations SVG.

## Planches d'émotions
18 nouvelles planches transparentes originales, une par combinaison créature/style bitmap. Génération via l'outil d'image ChatGPT avec la planche d'identité existante comme référence. Une grille 3×3 représente le même personnage, dans cet ordre : calme, heureux (membres/pattes ouverts), faim (penché vers un aliment), sommeil (yeux fermés, couché), jeu (saut et ballon), sale (traces de boue), malade (posture basse et pansement), fatigué (bâillement), évolution (attitude fière et étoiles). Les fioles conservent leur bouchon et leur couleur. Le réalisme conserve les textures naturelles ; le manga l'encrage ; le dessin animé les proportions 3D.

Les planches sont normalisées par `scripts/slice-pose-sheet.py`: neuf cellules de 256 px, atlas WebP avec alpha 768×768. Les dessins vectoriels reposent sur neuf transformations de posture et plusieurs expressions faciales distinctes, sans dépendance bitmap. Le widget utilise le même atlas en changeant uniquement la cellule ; galerie des neuf états dans l'administration.

## Micro-animation du renard dessin animé
Une planche 3×2 générée à partir de la pose Repos du renard dessin animé, avec le même cadrage, échelle, posture et lumière. Trois images pour le clignement (ouvert/mi-clos/fermé), trois variations de la queue (gauche, milieu, droite). Le script `scripts/slice-fox-idle.py` garde un recadrage identique sur chaque image afin d'éviter les sauts de position. Atlas WebP transparent 768×512 dans `public/gamepet-avatars/animations/cartoon/fox-idle.webp`. L'attente alterne les images en CSS et la respiration du renard couché utilise une légère dilatation CSS.
