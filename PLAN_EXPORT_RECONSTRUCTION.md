# Plan d'export / reconstruction production — HICFND ACADEMIA

Principe : l'artefact `hicfnd-academia` est la spécification vivante
(design modèle officiel, parcours, règles). La production est une
reconstruction fidèle en Next.js, pas une copie de fichiers internes de
l'artefact. Aucun contenu inventé : formations, prix, packs et textes
repris du cahier des charges et de l'artefact validé.

## Arborescence cible

```text
hicfnd-academia/
  package.json            # scripts dev/build/start (voir ce dossier)
  next.config.ts
  tsconfig.json
  .env.example            # noms uniquement
  public/
    logo-hicfnd.png  logo-ia.png  certificat-modele.png
  src/
    app/
      page.tsx                    # landing modèle officiel, hero 3D
      formations/page.tsx         # catalogue 10 formations, prix exacts
      formations/[slug]/page.tsx  # détail
      inscription/page.tsx        # inscription d'abord, photo, œil mdp,
                                  #   ou code d'accès admin
      connexion/page.tsx          # email/mdp, code d'accès, entrée
                                  #   discrète code administrateur
      choisir/page.tsx            # à la carte / 60 000 / 150 000 VIP
      mon-espace/                 # dashboard, mes formations, profil
      salles/[slug]/page.tsx      # une salle par formation achetée
      chat/page.tsx               # chat membre complet
      certificats/verifier/page.tsx  # vérification par numéro public
      gestion/                    # admin invisible, propriétaire seul
      api/                        # voir docs/ROUTES_API.md
    components/
      hero-3d.tsx  assistant-ia.tsx  header.tsx  footer.tsx
      cartes-formations.tsx  packs.tsx  certificat.tsx
    lib/
      supabase-server.ts  supabase-browser.ts
      saspay.ts            # checkout, vérification, webhook HMAC
      auth-admin.ts        # email propriétaire + code admin haché
      assistant.ts         # réponses depuis contenu publié uniquement
      examen.ts            # 5 questions IA, seuil 4/5
  supabase/
    migrations/            # schéma + RLS (voir SCHEMA_RLS.md)
```

## Correspondance règles → production

- Landing d'abord pour tous, aucun compte pré-créé, aucune mention
  d'administration publique.
- Inscription avant choix ; Pack essentiel 60 000 FCFA ; Pack intégral
  150 000 FCFA = VIP certifié, formations actuelles et futures gratuites
  (ouverture automatique à la publication d'une nouvelle formation).
- Une salle par formation achetée, contrôle serveur + RLS, jamais par
  simple masquage de bouton ; chat complet pour tout membre actif ;
  discussion directe avec l'admin dans chaque salle.
- Admin propriétaire seul (`paulsongne4@gmail.com`) ou code admin secret
  haché affiché une fois ; certifier/décertifier/signaler/bannir ;
  inscription directe email/téléphone + code d'accès, seule la sélection
  incluse est réglée ; liste abonnés & payeurs ; édition complète des
  salles (publier/épingler/supprimer/vider).
- Certificats : modèle officiel inchangé, numéro aléatoire unique en
  base, vérification publique par numéro, QR vers l'URL officielle ;
  examen IA 5 questions depuis le contenu publié, réussite 4/5, réessai.
- Assistant IA : blason officiel, répond uniquement depuis informations
  et formations publiées, refuse d'inventer prix/contacts/dates.
- SasPay : checkout hébergé mobile money + carte, commande `pending`,
  activation après webhook signé ou vérification serveur, jamais sur
  retour navigateur ; retraits depuis le solde marchand SasPay.
- Jamais mélanger avec JOY COMMANDE ; jamais « Alibaba » ; aucun avis,
  statistique, formateur ou contact inventé.

## Ordre de reconstruction vérifiable

1. Squelette Next.js + design tokens bleu nuit/or/blanc + landing fidèle.
2. Supabase : schéma, RLS, auth, profils, photo de profil.
3. Catalogue, packs, choix, commandes.
4. SasPay checkout + webhook + activation idempotente.
5. Salles, chat, assistant IA.
6. Admin invisible, codes d'accès, code admin, abonnés & paiements.
7. Certificats + examen IA + vérification publique.
8. Tests complets (checklist), déploiement Vercel URL de test, vrai
   petit paiement confirmé, puis domaine.
