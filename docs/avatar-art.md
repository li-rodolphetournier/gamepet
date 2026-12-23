# Direction artistique GamePet
Les 18 illustrations bitmap sont des créations originales générées avec l'outil d'image ChatGPT, sous forme de trois planches transparentes 3×2. Le pack Original reste le dessin vectoriel du projet. Chaque planche est découpée et redimensionnée sans suppression de fond (alpha conservé) avec `scripts/slice-avatar-sheet.py`. Les fichiers finaux sont dans `public/gamepet-avatars/{realistic,manga,cartoon}/` en WebP RGBA 320×320.

## Consigne commune
Six créatures intégrales isolées sur un fond réellement transparent, grille fixe 3 colonnes × 2 lignes, marge autour de chaque silhouette. Ordre : Pixel (petit lapin bleu pervenche, étoile dorée sur le torse), renard roux, raton laveur gris, fiole anthropomorphe bleue en verre avec bouchon, fiole pourpre, petit dragon vert émeraude aux cornes dorées. Pas de logo, texte, décor, cadre ou ombre débordante.

## Variations
- Hyperréaliste : photographie animalière et bestiaire fantastique crédible, yeux et proportions réalistes, fourrure détaillée, écailles, verre avec réfraction et bouchon réel ; pas de sourire exagéré ni de visage de cartoon.
- Manga : chibi japonais, lignes d'encre expressives, couleurs vives, cel shading.
- Dessin animé : animation occidentale 3D, formes souples et exagérées, expressions joyeuses, silhouettes lisibles.

Les neuf états en style bitmap utilisent une illustration de base, un indicateur graphique et les animations du widget (une image spécifique importée par état peut les remplacer). Ils ne sont pas neuf sprites séparément illustrés ; le style Original conserve ses variations SVG.
