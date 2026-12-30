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

Le nom et le logo affichés par Google viennent de l'écran de consentement
Google Cloud, pas du site. À configurer une fois :

1. console.cloud.google.com → créer un projet `HICFND ACADEMIA`.
2. APIs & Services → OAuth consent screen : type External, App name
   **HICFND ACADEMIA**, logo de l'académie, e-mail de support du
   propriétaire, domaine autorisé = domaine officiel (et domaine Supabase
   si demandé), liens conditions/confidentialité du site. Publier l'écran.
3. Credentials → Create OAuth client ID → Web application :
   - Authorized JavaScript origins : `https://hifnd-academia.vercel.app`
     et le futur domaine officiel.
   - Authorized redirect URI : l'URL de callback Supabase affichée dans
     Supabase → Authentication → Providers → Google
     (`https://<projet>.supabase.co/auth/v1/callback`).
4. Copier Client ID et Client Secret dans Supabase → Authentication →
   Providers → Google, activer le provider. Le secret ne va que dans
   Supabase.
5. Supabase → Authentication → URL Configuration :
   - Site URL : `https://hifnd-academia.vercel.app` puis domaine officiel.
   - Redirect URLs : `https://hifnd-academia.vercel.app/auth/callback`,
     le futur domaine `https://votre-domaine/auth/callback`, et pour les
     tests locaux `http://localhost:3000/auth/callback`.

## 6. Vérification finale

1. Inscription avec un vrai e-mail : le code arrive, expéditeur
   HICFND ACADEMIA, saisie du code → arrivée sur « Choisir mes formations ».
2. Bouton Google : l'écran Google affiche HICFND ACADEMIA + logo, retour
   sur le site connecté.
3. Un compte Google ou e-mail ordinaire n'a jamais accès à
   l'administration : seul le propriétaire la voit.
