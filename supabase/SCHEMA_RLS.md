# Schéma Supabase + RLS — HICFND ACADEMIA

PostgreSQL via Supabase. Auth Supabase pour les comptes ; la clé
`service_role` uniquement côté serveur Vercel.

## Tables

- `profiles` : id (auth), nom, email, téléphone, photo_url, statut
  (actif/banni), certifie (bool), vip (bool), created_at.
- `courses` : id, slug, titre, description, prix_normal, prix_promo,
  domaine, publie, ordre. (10 formations du cahier, prix exacts.)
- `packs` : id, nom, prix (60000 / 150000), vip (bool).
- `pack_courses` : pack_id, course_id.
- `modules` / `lessons` / `resources` : course_id, titre, contenu,
  epingle, ordre, publie. Édition admin seul.
- `enrollments` : profile_id, course_id, source
  (achat/pack/vip/admin), statut. Unique (profile, course).
- `orders` : id, profile_id, sélection (jsonb), montant, statut
  (pending/paid/failed/cancelled), saspay_session_id, référence,
  charged, net_amount, created_at.
- `payments` : order_id, statut vérifié, référence SasPay, montants,
  webhook_event_id (déduplication).
- `access_codes` : code haché, email/téléphone cible, sélection incluse,
  profile_id lié après activation, révoqué, created_by admin, journal.
- `admin_code` : une ligne, hash du code secret + sel, jamais en clair,
  tentatives, blocage jusqu'à, régénération invalide l'ancien.
- `chat_channels` / `chat_messages` : canal général membre + un canal
  par salle ; auteur, contenu, épinglé, signalé.
- `live_sessions` : course_id, date, lien Meet (jamais public).
- `certificates` : numéro unique aléatoire (index unique), profile_id,
  course_id, date, statut (valide/révoqué).
- `certificate_exams` : profile_id, course_id, questions, réponses,
  score, réussi, tentatives.
- `assistant_knowledge` : informations publiées par l'admin pour l'IA.
- `announcements`, `faqs`, `site_settings`, `audit_logs`,
  `member_reports`, `notifications`.

## RLS (principes)

- RLS activée partout ; refus par défaut.
- Public : lecture des formations/packs/FAQ publiés, vérification de
  certificat par numéro exact (fonction dédiée, pas de liste).
- Membre : ses propres profil/commandes/inscriptions ; salles et
  ressources uniquement si `enrollments` actif pour la formation ;
  chat si membre actif ; jamais les droits d'autrui.
- VIP : inscription automatique à toute nouvelle formation publiée
  (déclencheur serveur).
- Admin : aucune politique client ; toutes les actions de gestion
  passent par les routes serveur vérifiant email propriétaire ou code
  admin, avec `service_role` côté serveur uniquement.
- Fichiers : buckets privés, URLs signées temporaires, accès par
  inscription vérifiée.
- Sauvegardes automatiques Supabase activées avant ouverture.
