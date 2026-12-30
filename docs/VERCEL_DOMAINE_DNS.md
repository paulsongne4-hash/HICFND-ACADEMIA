# Vercel, domaine et DNS — étapes

## Ce soir : hébergement de test

1. Utilisateur sélectionne les dépôts dans l'installation GitHub
   (autorisation déjà réussie, lien fourni dans le chat).
2. Code production poussé dans le dépôt choisi (jamais `.env`, jamais
   base de données, jamais clé). `package.json` contient `dev`, `build`,
   `start` ; Vercel détecte Next.js et lance `npm run build` lui-même.
   `npm run dev` sert au développement local, pas à Vercel.
3. Projet Vercel créé depuis le dépôt ; variables d'environnement
   saisies dans Vercel (voir `.env.example`, valeurs par l'utilisateur
   ou page sécurisée, jamais dans le chat ni le code).
4. Supabase créé par l'utilisateur ; migrations + RLS appliquées ;
   URL et clés saisies dans Vercel.
5. SasPay : nouvelle clé principale régénérée par l'utilisateur,
   saisie via page sécurisée puis dans Vercel ; webhook déclaré dans le
   dashboard SasPay vers `https://<url-vercel>/api/webhooks/saspay`,
   secret webhook copié une fois dans Vercel.
6. Déploiement URL de test Vercel ; parcours complet vérifié ; vrai
   petit paiement seulement avec confirmation explicite de l'utilisateur.

## Demain : domaine officiel

1. Utilisateur achète le domaine (chez Vercel ou autre registrar).
2. Ajout du domaine au projet Vercel ; DNS selon les valeurs exactes
   affichées par Vercel (A/AAAA ou CNAME), jamais de valeur inventée.
3. HTTPS automatique Vercel ; redirection www ↔ racine choisie.
4. Mise à jour : `NEXT_PUBLIC_SITE_URL`, URL webhook SasPay, QR des
   certificats, liens de retour paiement.
5. Re-test complet sur le domaine avant annonce publique.
