# HICFND ACADEMIA — Production Vercel

Préparé le 2026-12-30. Rien n'est déployé, rien n'est acheté, aucun secret
en clair dans ce dossier. L'artefact `hicfnd-academia` reste la référence
fonctionnelle et visuelle à reconstruire fidèlement en production.

## Réponse directe : régénérer le code administrateur

Non, régénérer ne casse rien d'autre : cela **invalide l'ancien code**
et en crée un nouveau affiché une seule fois. Le code déjà généré et copié
reste valable tant qu'il n'est pas régénéré ni révoqué. À ne régénérer
qu'en cas de perte ou de soupçon de fuite, puis copier immédiatement le
nouveau.

## État actuel vérifié

- Artefact fonctionnel : landing sur modèle officiel (bleu nuit/or/blanc),
  hero 3D animé, inscription avant choix des formations, Pack essentiel
  60 000 FCFA, Pack intégral 150 000 FCFA = VIP certifié avec formations
  actuelles et futures gratuites, une salle par formation achetée, chat
  membre complet, discussion directe avec l'admin dans chaque salle,
  assistant IA répondant uniquement depuis le contenu publié (blason IA
  officiel), administration invisible réservée au propriétaire
  `paulsongne4@gmail.com` + code administrateur secret haché affiché une
  fois, inscription directe par l'admin via code d'accès (formation/pack
  inclus sans repayer, reste payable), certificats sur modèle officiel
  avec numéro unique aléatoire vérifiable + examen IA de 5 questions
  (réussite 4/5), œil mot de passe, photo de profil.
- SasPay vérifié : Togo XOF, Mixx/Moov/Togocel + carte, minimum 200 XOF,
  checkout hébergé réel créé puis annulé par l'utilisateur (flux OK).
  Dans l'artefact, le paiement reste simulé et étiqueté comme tel.
- Vercel connecté. GitHub autorisé, dépôts encore à sélectionner par
  l'utilisateur dans l'installation de l'app.

## Ce que contient ce dossier

- `PLAN_EXPORT_RECONSTRUCTION.md` — arborescence Next.js/React/TypeScript
  fidèle, correspondance artefact → production, ordre de reconstruction.
- `package.json` — scripts `dev` / `build` / `start` (Vercel détecte
  Next.js automatiquement ; `npm run dev` sert au développement local).
- `.env.example` — noms des variables serveur uniquement, aucune valeur.
- `supabase/SCHEMA_RLS.md` — tables, relations, politiques RLS.
- `docs/ROUTES_API.md` — routes API complètes.
- `docs/VERCEL_DOMAINE_DNS.md` — étapes Vercel ce soir, domaine demain.
- `docs/CHECKLIST_SECURITE_TESTS.md` — sécurité et tests avant ouverture.

## Prochain pas exact ce soir

1. Utilisateur : sélectionner les dépôts dans l'installation GitHub
   (lien déjà fourni), créer le projet Supabase, régénérer la clé SasPay
   principale et la saisir via la page sécurisée (jamais dans le chat).
2. Muse : reconstruire le code production dans un dépôt, brancher
   Supabase + SasPay (checkout + webhook signé), déployer sur Vercel en
   URL de test, vérifier le parcours complet avec un vrai petit paiement
   confirmé par l'utilisateur.
3. Demain : achat du domaine par l'utilisateur, branchement DNS,
   URL officielle dans SasPay (webhook) et dans les certificats (QR).
