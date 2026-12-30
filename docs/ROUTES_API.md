# Routes API — HICFND ACADEMIA (Next.js, serveur Vercel)

Toutes les routes sensibles vérifient la session côté serveur.
Aucun secret ne descend vers le navigateur.

## Public / membre

- `GET /api/public` — formations, packs, FAQ, compteurs réels.
- `POST /api/auth/inscription` — compte + photo profil ; ou activation
  par code d'accès admin (sélection incluse sans paiement).
- `POST /api/auth/connexion` — email/mot de passe ou code d'accès ;
  œil afficher/masquer côté interface ; blocage après échecs répétés.
- `GET /api/me` — profil, formations, salles, VIP, certificats.
- `POST /api/commandes` — commande invité pending, sans session préalable :
  formulaire acheteur (nom, e-mail, WhatsApp, pays/ville, mot de passe
  optionnel), compte créé ou relié par e-mail sans doublon, montant
  recalculé serveur aux prix exacts, aucun accès ouvert.
- `POST /api/paiement/saspay/checkout` — même paiement invité + session
  checkout hébergée SasPay (mobile money + carte, XOF, TG), renvoie l'URL.
  Sans clé SasPay serveur : commande pending enregistrée et message
  honnête, aucune réussite simulée. Tout le monde peut payer, aucune
  reconnexion membre imposée.
- `GET /api/paiement/statut?commande=` — vérification serveur SasPay,
  activation si succès confirmé (filet si webhook absent).
- `POST /api/webhooks/saspay` — signature HMAC SHA256 sur
  `timestamp.corps_brut`, tolérance ±5 min, déduplication, réponse
  rapide, activation idempotente des salles/chat/VIP.
- `GET /api/salles/[slug]` — contenu si inscription active, sinon refus.
- `GET/POST /api/chat` — canaux autorisés, messages, signalement.
- `POST /api/assistant` — réponse depuis contenu publié uniquement.
- `POST /api/examen` — 5 questions IA de la formation, correction,
  seuil 4/5, réessai ; certificat seulement si réussi + leçons finies.
- `GET /api/certificats/verifier?numero=` — existe ou fraude, sans liste.

## Administration (invisible, propriétaire seul)

Garde commune : session du compte `paulsongne4@gmail.com` vérifiée
côté serveur OU session courte par code administrateur secret haché.
Toute autre identité : refus journalisé.

- `POST /api/admin/code/generer` — génère/régénère le code secret,
  affiché une seule fois, hash stocké, ancien invalidé.
- `POST /api/admin/code/connexion` — entrée discrète, tentatives
  limitées, blocage temporaire, session 2 h.
- `GET /api/admin/abonnes-paiements` — abonnés et payeurs, totaux réels.
- `POST /api/admin/inscrire-personne` — email/téléphone + sélection
  incluse, génère le code d'accès unique révocable.
- `POST /api/admin/membres` — certifier/décertifier/signaler/bannir.
- `POST /api/admin/formations` — créer/modifier/publier formations,
  modules, leçons, ressources, annonces épinglées, vider une salle.
- `POST /api/admin/directs` — sessions live, liens réservés aux inscrits.
- `GET /api/admin/journal` — audit complet.
