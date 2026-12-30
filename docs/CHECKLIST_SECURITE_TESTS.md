# Checklist sécurité et tests avant ouverture

## Sécurité

- [ ] Aucun secret dans le code, le dépôt, le navigateur ou les logs ;
      clés uniquement en variables serveur Vercel / coffre.
- [ ] Clé SasPay exposée dans le chat régénérée ; nouvelle clé saisie
      par page sécurisée ; secret webhook copié une fois du dashboard.
- [ ] Administration invisible publiquement ; propriétaire
      `paulsongne4@gmail.com` ou code admin secret haché uniquement ;
      régénération du code = ancien invalidé, nouveau affiché une fois.
- [ ] RLS Supabase activée partout, refus par défaut, buckets privés.
- [ ] Webhook SasPay : HMAC corps brut, ±5 min, déduplication.
- [ ] Accès jamais accordé sur retour navigateur/capture/déclaration.
- [ ] Codes d'accès hachés, liés, révocables, journalisés.
- [ ] Blocages après échecs répétés (connexion, code admin), sessions
      révocables, journal d'audit, sauvegardes base activées.
- [ ] Assistant IA : contenu publié uniquement, aucune invention.

## Tests avant ouverture

- [ ] Landing modèle officiel, mobile sans débordement, hero 3D +
      fallback téléphone modeste / reduced-motion.
- [ ] Inscription (photo, œil mot de passe) puis choix ; packs
      60 000 / 150 000 VIP ; à la carte.
- [ ] Paiement SasPay réel petit montant confirmé par l'utilisateur :
      checkout, webhook, activation une seule fois, échec/annulation
      sans accès, remboursement/retrait depuis SasPay compris.
- [ ] Une salle par formation ; autre salle refusée côté serveur ;
      chat membre ; discussion admin dans la salle.
- [ ] Inscription directe admin par code : inclus sans payer, reste
      payable ; personne inscrite sans aucun accès admin.
- [ ] Code admin : génération une fois, connexion, régénération
      invalide l'ancien, faux codes bloqués.
- [ ] Certificat : examen IA 5 questions, 4/5 requis, numéro unique,
      vérification publique, faux numéro = fraude, QR domaine officiel.
- [ ] Admin : abonnés & payeurs, certifier/bannir, édition des salles.
- [ ] Domaine + HTTPS + webhook + QR re-testés sur l'URL officielle.
