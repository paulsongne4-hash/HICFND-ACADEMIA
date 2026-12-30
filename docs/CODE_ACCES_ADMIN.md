# Codes d'accès et administration — format exact

## Code d'accès membre (inscription directe)
- Généré par l'administration dans Gestion → « Inscrire directement une personne »,
  affiché une seule fois, format `HICFND-XXXXXXXXXXXX`.
- Stocké uniquement haché dans `access_codes.code_hash` :
  `sha256( (ADMIN_CODE_PEPPER ou "") + ":" + CODE_EN_MAJUSCULES )`
  (même fonction `hacherCode` à la génération et à la vérification).
- Connexion avec le code SEUL (onglet « J'ai un code d'accès ») : si le code
  existe et n'est pas révoqué, le profil est créé/relié, seule la sélection
  incluse (`selection` = `{courses:[slugs], pack:slug|null, nom, email,
  telephone}`) est ouverte en `enrollments` source `admin`, puis session
  membre 30 jours en cookie httpOnly signé (`hicfnd_session`).
- Code faux ou révoqué : aucun accès, message propre en français.

## Administration (propriétaire unique)
- Compte `ADMIN_EMAIL` (paulsongne4@gmail.com) connecté avec e-mail vérifié :
  entrée « Gestion de l'académie » dans Mon espace, visible pour lui seul.
- Ou code administrateur secret (entrée discrète sur la page connexion),
  hash dans `admin_code`, blocage 15 min après 5 échecs, session 2 h.
- Toute autre personne : entrée invisible, API admin refusées en 403 serveur.
- Régénérer le code administrateur invalide immédiatement l'ancien.
