# Animations des animaux de la maison (0.4.4)

Le chat, le chien, le hamster, la souris et le rat sont animés dans le style Dessin animé. Pour chaque compagnon : repos, joie, repas, jeu, sommeil, faim, saleté, maladie, fatigue et évolution, soit dix séquences de trois images. Les autres styles conservent leurs poses d'origine ; le renard conserve ses animations existantes.

Deux atlas WebP à fond transparent par animal : `*-care.webp` (repos/joie/repas/jeu/sommeil) et `*-needs.webp` (faim/saleté/maladie/fatigue/évolution). Chaque atlas est de taille 768 × 1280 (3 colonnes, 5 rangées), une rangée par état. Le widget ne charge que l'atlas correspondant à la créature et au groupe actif, en gardant la priorité aux images personnalisées. Les clignements sont courts et ponctuels, les besoins comportent de longues pauses et les cycles reviennent à la première pose. La préférence de mouvement réduit fige la bonne pose, sans déplacer l'avatar vers une autre rangée. Les animations sont mises en pause lorsque l'onglet n'est pas visible.

Les planches ont été générées à partir des mascottes déjà présentes, en gardant les couleurs et les proportions de chaque espèce. Le script `scripts/slice-home-animations.py` extrait les rangées, aligne horizontalement les cadres et applique une échelle commune à chaque séquence.

Dans le studio privé WordPress, sélectionner le style Dessin animé et un animal de la catégorie Animaux de la maison, puis choisir un état ou « Manger (animation) ». Le bouton de test n'annule la réduction de mouvement que dans cet aperçu.

## Tous les styles (0.4.5)

Les cinq animaux utilisent désormais les mêmes dix séquences dans les quatre styles : Original, Hyperréaliste, Manga, Dessin animé. Au total, 200 séquences et 600 cadres (40 atlas). Les styles manga et hyperréaliste sont de nouvelles illustrations de référence, chaque espèce conserve ses traits. Les images du style Original sont rendues depuis les formes vectorielles existantes ; les yeux, la bouche, une patte, la respiration du buste et les accessoires sont animés séparément. Le générateur des atlas vectoriels est `scripts/render-home-vector.ts`.
Les atlases sélectionnés sont chargés à la demande ; les animaux en dehors de cette famille et les animations du renard sont inchangés.

## Extension aux animaux de la ferme (0.4.6)
Le cheval et le cochon réutilisent le moteur d'animations à trois cadres pour les quatre styles. Les atlas de la ferme utilisent des mangeoires adaptées, des mouvements d'oreilles, des clignements, le jeu et les poses de sommeil. Le style original anime également les queues et les sabots des formes vectorielles existantes ; les atlas restent chargés à la demande. Les 80 séquences sont indépendantes des 200 séquences domestiques.

## Extension aux animaux sauvages (0.4.7)
Onze espèces : ours, sanglier, capybara, hermine, renard, girafe, gorille, lemming, lion, panthère et raton laveur. Les quatre styles disposent des dix mouvements. Les séquences détaillées du renard Dessin animé restent prioritaires et inchangées. Les 43 nouvelles combinaisons (430 séquences / 1 290 cadres / 86 atlas) réutilisent les illustrations existantes et animent les zones anatomiques localement ; les accessoires sont générés par code, et les animaux historiques à neuf poses conservent leurs accessoires illustrés. Le script reproductible de rendu raster est `scripts/render-wild-animations.py` (Pillow, NumPy et SciPy). Une déformation à support compact du buste conserve les pixels hors de sa zone pendant la respiration, avant compression WebP. Les images du style Original utilisent les formes SVG existantes. Pas de nouvelle planche IA pour chaque état, ni de remplacement des designs d'animaux.

## Oiseaux (0.4.8)
Cinq espèces, 20 combinaisons, 200 séquences et 600 cadres. Les planches sont rendues à partir des illustrations existantes, avec mouvement local des ailes et du bec. Les scripts de rendu et de validation acceptent désormais une catégorie en argument.

## Animal marin (0.4.9)
Requin : 40 séquences, 120 cadres. Animation locale de nage et nourriture adaptée. Les scripts de rendu des formes vectorielles et des poses raster acceptent une catégorie.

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

## Contrôle de lisibilité (0.4.15)
Le script `scripts/audit-visible-motion.py` compare les pixels de chaque paire de cadres après réduction à 84×84, sur fond clair. Il s'agit d'une mesure d'amplitude visuelle, pas d'une note artistique. La première animation arrive plus tôt, les actions sont plus marquées, le studio permet de rejouer et les vignettes montrent directement les mouvements. Les poses détaillées du renard Dessin animé ne sont pas modifiées. Le sommeil reste plus lent et plus discret que le jeu.

## Fioles (0.4.16)
Nouveaux dessins originaux en quatre styles : ronde bleue et facettée violette, avec verre, liquide, bouchon et visage. Les six planches raster ont neuf poses illustrées chacune. Les 80 séquences réutilisent ces nouvelles poses et les mouvements rigides du récipient ; les bulles sont animées dans le liquide, sans déplacement des contours du verre au repos. Les 240 cadres sont transparents.
