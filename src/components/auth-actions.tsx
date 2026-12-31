"use client";
import { useMe, deconnexion } from "@/components/me-client";

// Header public discret : aucun gros bouton connexion/inscription.
// Connecté : Mon espace + Déconnexion (Gestion en plus pour le
// propriétaire seul, jamais visible publiquement).
export function AuthActions() {
  const moi = useMe();
  if (!moi?.connecte) return null;
  return (
    <div className="header-actions header-actions-discret">
      {moi.vip ? <span className="vip-badge">♛ VIP certifié</span> : null}
      <a className="login-link" href="/mon-espace">Mon espace</a>
      {moi.estAdmin ? <a className="login-link" href="/gestion">Gestion</a> : null}
      <button type="button" className="login-link btn-link" onClick={deconnexion}>
        Déconnexion
      </button>
    </div>
  );
}
