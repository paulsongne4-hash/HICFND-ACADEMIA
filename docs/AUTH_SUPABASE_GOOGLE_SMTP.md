# Authentification HICFND ACADEMIA — code e-mail, Google, SMTP au nom du site

Objectif : l'inscription envoie un **code de vérification par e-mail au nom de
HICFND ACADEMIA**, et la connexion Google affiche **HICFND ACADEMIA** (nom +
logo), pas un nom générique. Tant que Supabase n'est pas branché, le site
affiche un message clair et n'envoie rien : aucune fausse réussite.

Le code est déjà prêt : `src/components/auth-panel.tsx` (code OTP e-mail +
bouton Google), `src/lib/supabase-browser.ts`, page retour
`/auth/callback`. Il ne reste que la configuration ci-dessous, dans cet ordre.

## 1. Créer le projet Supabase

1. supabase.com → New project, nom `hicfnd-academia`, région proche
   (Europe), mot de passe de base fort gardé en lieu sûr.
2. SQL Editor : exécuter `supabase/migrations/0001_schema.sql`.
3. Project Settings → API : relever l'URL du projet, la clé `anon` publique
   et la clé `service_role` secrète.

## 2. Variables Vercel (jamais dans GitHub ni dans le chat)

Vercel → projet → Settings → Environment Variables (Production + Preview) :

- `NEXT_PUBLIC_SUPABASE_URL` = URL du projet Supabase
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = clé anon (publique, protégée par RLS)
- `SUPABASE_SERVICE_ROLE_KEY` = clé secrète, serveur uniquement
- `NEXT_PUBLIC_SITE_URL` = `https://hifnd-academia.vercel.app`
  puis le domaine officiel quand il sera acheté

Redéployer après l'ajout des variables.

## 3. Code de vérification par e-mail (OTP)

Supabase → Authentication → Providers → Email : activer.
Authentication → Email Templates : personnaliser en français, expéditeur
affiché **HICFND ACADEMIA**, par exemple :

- Objet : `Votre code de vérification HICFND ACADEMIA`
- Corps : « Bienvenue chez HICFND ACADEMIA. Votre code de vérification est
  **{{ .Token }}**. Il expire bientôt. Si vous n'avez rien demandé, ignorez
  cet e-mail. »

Le modèle « Magic Link » contient `{{ .Token }}` : c'est ce code que
l'élève saisit sur le site. Ne pas mettre seulement le lien.

## 4. SMTP personnalisé : e-mails envoyés depuis votre domaine

Sans SMTP personnalisé, Supabase envoie depuis son adresse générique avec
des limites basses. Pour envoyer au nom du site :

1. Choisir un fournisseur SMTP (Resend, Brevo, Amazon SES…) et vérifier le
   domaine de l'académie chez lui (enregistrements DNS SPF, DKIM, DMARC
   fournis par le fournisseur, à ajouter chez le registrar du domaine).
2. Supabase → Authentication → SMTP Settings : activer le SMTP
   personnalisé, hôte/port/utilisateur/mot de passe du fournisseur.
3. Sender email : une adresse du domaine, par exemple
   `ne-pas-repondre@votre-domaine` ; Sender name : `HICFND ACADEMIA`.
4. Envoyer un e-mail de test et vérifier l'expéditeur affiché.

Le mot de passe SMTP ne va que dans Supabase, jamais dans le code.

## 5. Connexion Google au nom HICFND ACADEMIA

Constat du 30 décembre 2026 : l'écran Google affiche « Accéder à
l'application `naovuojrkmujwljhmsuz.supabase.co` » au lieu du nom
HICFND ACADEMIA. Ce n'est ni l'ID client ni un bug du site : Google
affiche le **domaine de redirection OAuth**, qui est le domaine
d'authentification Supabase (`<projet>.supabase.co/auth/v1/callback`),
parce que c'est Supabase qui reçoit le retour de Google. Le code du site
ne peut pas renommer ce domaine. Deux niveaux de correction :

### 5.1 Nom, logo et page d'accueil sur l'écran de consentement (à faire)

Le nom et le logo affichés par Google viennent de l'écran de consentement
Google Cloud (projet `hicfnd-academia`), pas du site :

1. console.cloud.google.com → projet `hicfnd-academia` → Google Auth
   Platform → Branding (écran de consentement OAuth).
2. App name : **HICFND ACADEMIA** exactement. User support email :
   l'e-mail du propriétaire. App logo : le logo officiel de l'académie
   (celui du site, carré, fond clair).
3. Application home page : `https://hifnd-academia.vercel.app`
   (puis le domaine officiel quand il sera acheté). Liens Privacy policy
   et Terms of service : pages du site dès qu'elles existent.
4. Authorized domains : le domaine officiel quand il existera
   (`vercel.app` est refusé par Google, domaine public partagé ; en
   attendant ne rien mettre plutôt qu'un domaine faux).
5. Audience : External, puis **Publish app** (sortir du mode test, sinon
   seuls les test users peuvent se connecter) et, si Google le demande,
   lancer la vérification de l'application avec le logo et la home page.
6. Clients → client Web « HICFND ACADEMIA Web » :
   - Authorized JavaScript origins : `https://hifnd-academia.vercel.app`
     et le futur domaine officiel.
   - Authorized redirect URI : l'URL de callback Supabase affichée dans
     Supabase → Authentication → Providers → Google
     (`https://naovuojrkmujwljhmsuz.supabase.co/auth/v1/callback`).
7. Client ID et Client Secret uniquement dans Supabase → Authentication →
   Providers → Google (jamais dans le chat ni GitHub), provider activé.
8. Supabase → Authentication → URL Configuration :
   - Site URL : `https://hifnd-academia.vercel.app` puis domaine officiel.
   - Redirect URLs : `https://hifnd-academia.vercel.app/auth/callback`,
     le futur domaine `https://votre-domaine/auth/callback`, et pour les
     tests locaux `http://localhost:3000/auth/callback`.
   Le code envoie `redirectTo = <domaine visité>/auth/callback` : tout
   domaine utilisé doit figurer dans cette liste.

Après 5.1, l'écran de consentement complet affiche HICFND ACADEMIA +
logo, mais l'écran de choix de compte peut encore montrer
« Accéder à l'application `<projet>.supabase.co` » : c'est le domaine
d'authentification, voir 5.2.

### 5.2 Remplacer le domaine supabase.co affiché (domaine personnalisé)

Pour que Google affiche le domaine de l'académie au lieu de
`<projet>.supabase.co`, il faut un **domaine personnalisé Supabase**
(add-on payant Supabase, ex. `auth.votre-domaine`) :

1. Acheter le domaine officiel de l'académie, le brancher sur Vercel.
2. Supabase → Project Settings → Custom Domains : ajouter
   `auth.votre-domaine`, créer l'enregistrement DNS demandé, activer.
3. Google Cloud → client Web : ajouter la nouvelle Authorized redirect
   URI `https://auth.votre-domaine/auth/v1/callback` (garder l'ancienne
   le temps de la bascule), origins = domaine officiel.
4. Supabase → Authentication → URL Configuration : Site URL = domaine
   officiel, Redirect URLs = `https://votre-domaine/auth/callback`.
5. Vercel : `NEXT_PUBLIC_SITE_URL=https://votre-domaine`, redéployer.
6. Retester « Continuer avec Google » : Google affiche alors le domaine
   de l'académie. Sans cette étape, l'affichage `supabase.co` est le
   comportement normal de Supabase et ne peut pas être masqué par le code.

## 6. Vérification finale

1. Inscription avec un vrai e-mail : le code arrive, expéditeur
   HICFND ACADEMIA, saisie du code → arrivée sur « Choisir mes formations ».
2. Bouton Google : l'écran Google affiche HICFND ACADEMIA + logo, retour
   sur le site connecté.
3. Un compte Google ou e-mail ordinaire n'a jamais accès à
   l'administration : seul le propriétaire la voit.
