# GamePet — authentification facultative (V33)
 
## Fonctionnement
Le joueur peut jouer en invité, sans fournir d'identité personnelle. Supabase
crée un utilisateur anonyme avec UUID ; les profils GamePet sont déjà stockés
par UUID côté API (exclusivement accessibles au serveur), et le navigateur
conserve la session avec renouvellement automatique. Il ne faut jamais
importer un inventaire client arbitraire dans le compte réel.
 
Pour conserver l'inventaire et retrouver la progression sur un autre appareil,
le joueur lie Google ou Facebook à l'identité anonyme par `linkIdentity`.
Ce flux OAuth PKCE conserve le même UUID et donc les PetCoins, XP, animaux,
vêtements, objets, potions, sprays, doublons et fidélité. Une personne revenant
sans session peut utiliser `signInWithOAuth` avec le même fournisseur.
Un compte social déjà lié à un autre UUID n'est pas fusionné automatiquement :
les données existantes sont conservées et le joueur est informé. Une fusion
éventuelle devra être une opération serveur explicitement conçue et auditée.
 
Les comptes de démonstration ChatGPT et WordPress OneGame restent séparés de
la véritable base. Ils ne sont pas importés dans les comptes de joueurs.
L'inscription email/mot de passe reste disponible lorsque Supabase est configuré.
 
## Préparation de la véritable configuration (aucune clé secrète dans Git)
1. Vérifier le projet Supabase existant et ses migrations (001 à 007).
   Ne pas employer la clé service_role dans le navigateur. Les tables
   GamePet restent inaccessibles directement aux rôles anon/authenticated.
2. Dans Auth, activer les connexions anonymes et le lien manuel d'identité.
   Examiner les limites de débit et l'anti-abus avant ouverture publique.
   Ne pas activer un CAPTCHA côté Auth sans fournir l'intégration frontend
   correspondante ; l'ajouter si nécessaire avant l'ouverture publique.
3. Créer/configurer un client OAuth Google de type web dans Google Auth
   Platform et une application Meta avec Facebook Login. Configurer leurs
   URI de retour exactes indiquées par Supabase : auth/v1/callback.
   Entrer le Client ID/App ID et le secret uniquement dans les paramètres
   de Supabase. Selon leur configuration, vérifier les écrans de consentement,
   les utilisateurs de test et les demandes de validation des fournisseurs.
4. Dans Supabase Auth URL Configuration, autoriser exactement la route
   HTTPS /compagnon sur l'origine de l'application GamePet à déployer.
   Chaque intégration de site disposera de son URL de retour propre, pas de
   wildcard général. L'origine finale n'est pas encore décidée.
5. API : même projet Supabase, SUPABASE_URL, SUPABASE_ANON_KEY,
   SUPABASE_SERVICE_ROLE_KEY (serveur uniquement), origines autorisées.
   Web : NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY
   (clé publique/publishable). Désactiver NEXT_PUBLIC_GAMEPET_DEMO et
   activer les trois options NEXT_PUBLIC_GAMEPET_GUEST_ENABLED,
   NEXT_PUBLIC_GAMEPET_GOOGLE_ENABLED, NEXT_PUBLIC_GAMEPET_FACEBOOK_ENABLED
   seulement quand les fonctions correspondantes sont prêtes.
6. Tester sur une base de préproduction : invité, progression, liaison
   Google, retour avec le même UUID, nouveau navigateur même Google ;
   répéter pour Facebook. Vérifier échec/annulation, compte déjà lié,
   expiration, rechargement et séparation test/normal. L'API refuse les
   privilèges administrateur et le checkout Stripe aux invités anonymes.
   La configuration publique n'est pas activée par ce changement.
 
Sources officielles :
- https://supabase.com/docs/guides/auth/auth-anonymous
- https://supabase.com/docs/guides/auth/auth-anonymous/convert
- https://supabase.com/docs/reference/javascript/auth-linkidentity
- https://supabase.com/docs/guides/auth/social-sign-in/auth-google
- https://supabase.com/docs/guides/auth/social-sign-in/auth-facebook
- https://supabase.com/docs/guides/auth/redirect-urls
