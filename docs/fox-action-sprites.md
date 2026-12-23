# Animations du renard dessin animé

Trois nouvelles planches transparentes 3 × 2, chacune composée de 6 images indépendantes : `fox-eat.webp` (repas), `fox-play.webp` (ballon), `fox-happy.webp` (joie / patte levée). Elles sont chargées uniquement lorsqu'une action pertinente est active, puis le renard revient à son état normal. Le clignement/remuement de queue et la respiration localisée existants sont conservés. Les images personnalisées restent prioritaires.

Prompts ImageGen : identité verrouillée sur le renard existant (fourrure orange, museau et queue crème, pattes brunes, yeux marron). Repas : sourire, tête vers la pomme, croc, mastication, déglutition, sourire. Jeu : accroupi, patte levée, touche le ballon, petit saut, retombée, calme. Joie : sourire, yeux adoucis, patte levée, signe de la patte, pose reposée, sourire. Même cadrage et échelle par séquence, fond alpha transparent, aucun texte ; extraction WebP avec une transformation commune pour les six images.

Dans le studio, choisissez « Manger (animation) », « Jeu » ou « Heureux ». Si le système demande moins de mouvement, les animations restent statiques, sauf en cliquant volontairement sur « Tester les animations » dans le studio. Les actions réelles sont testées depuis le widget hors mode aperçu.

## Tous les états (0.4.2)

Cinq nouvelles séquences de six images : faim (bol vide, regard suppliant), sale (patte boueuse), malade (attitude affaiblie), fatigue (bâillement) et évolution (lueurs dorées). Les quatre états de besoin sont animés de manière ponctuelle, avec des pauses de plusieurs secondes. Chaque séquence revient à sa première image. Le studio permet de choisir les neuf états, ainsi que l'animation de repas. Les atlas sont des WebP transparents de 768 × 512 ; le widget charge uniquement l'atlas de l'état actif et conserve la priorité aux avatars personnalisés. Les autres animaux et styles ne sont pas modifiés.
