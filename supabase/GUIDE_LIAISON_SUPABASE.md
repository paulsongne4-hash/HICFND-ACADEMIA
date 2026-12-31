# HICFND ACADEMIA — Liaison Supabase (guide court)

Site actuel : https://hifnd-academia.vercel.app
Dépôt : paulsongne4-hash/HIFND-ACADEMIA- (branche main)

Aucun connecteur Supabase n'existe dans Muse : la liaison se fera dans le navigateur
sécurisé, l'utilisateur se connecte lui-même à Supabase, Muse configure ensuite.
Ne jamais mettre une clé ou un mot de passe dans le chat ou dans GitHub.

## Étapes
1. Créer le projet Supabase (région la plus proche, mot de passe base de données
   gardé par l'utilisateur seul).
2. SQL Editor : exécuter `migrations/0001_schema.sql` (schéma + RLS).
3. Authentication > Providers : activer Email (code OTP) et Google.
   - Google : écran de consentement Google Cloud au nom HICFND ACADEMIA,
     client OAuth Web, secret saisi uniquement dans Supabase.
4. Authentication > URL Configuration :
   - Site URL : https://hifnd-academia.vercel.app
   - Redirect URL : https://hifnd-academia.vercel.app/auth/callback
   - (plus tard, ajouter le domaine acheté de la même façon)
5. Email templates : modèle français avec le code `{{ .Token }}`.
   Expéditeur personnalisé HICFND ACADEMIA quand le domaine sera vérifié
   (SPF/DKIM/DMARC) ; en attendant, envoi par défaut Supabase.
6. Vercel > projet hifnd-academia > Settings > Environment Variables :
   créer les variables ci-dessous (valeurs saisies dans Vercel uniquement),
   puis redéployer.

## Variables Vercel à créer (noms seulement)
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY (serveur uniquement, jamais navigateur)
- SASPAY_API_KEY (serveur uniquement, nouvelle clé principale régénérée)
- SASPAY_WEBHOOK_SECRET (serveur uniquement, depuis le dashboard SasPay)
- SASPAY_BASE_URL
- ADMIN_EMAIL
- ADMIN_CODE_PEPPER (serveur uniquement)
- AI_API_KEY (serveur uniquement)
- NEXT_PUBLIC_SITE_URL (= https://hifnd-academia.vercel.app, puis le domaine)

## Après liaison
Tester : inscription par code e-mail, connexion Google (nom HICFND ACADEMIA),
une salle par formation achetée, chat membres, admin invisible propriétaire seul.
