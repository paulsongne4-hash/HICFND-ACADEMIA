"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

// Header discret (règle 2026-12-31) : pas de bouton connexion/inscription
// bien visible ; petit « Mon espace » uniquement quand connecté.
export function AuthActions() {
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [vip, setVip] = useState(false);
  useEffect(() => {
    let vivant = true;
    const verifier = async () => {
      try {
        const r = await fetch("/api/me", { cache: "no-store" });
        const d = await r.json().catch(() => ({}));
        if (vivant) { setConnecte(!!d.connecte); setVip(!!d.vip); }
      } catch { if (vivant) setConnecte(false); }
    };
    verifier();
    const sb = supabaseBrowser();
    const sub = sb?.auth.onAuthStateChange(() => verifier());
    return () => { vivant = false; sub?.data.subscription.unsubscribe(); };
  }, []);

  async function deconnexion() {
    try { await supabaseBrowser()?.auth.signOut(); } catch { /* déjà fermée */ }
    await fetch("/api/auth/deconnexion", { method: "POST" }).catch(() => undefined);
    window.location.href = "/";
  }

  // Header professionnel : aucun gros bouton connexion/inscription.
  // Non connecté : rien dans le header (liens discrets sous les CTA du
  // hero et dans le footer). Connecté : petit accès Mon espace.
  if (connecte) {
    return (
      <div className="header-actions header-actions-discret">
        {vip ? <span className="vip-badge">♛ VIP certifié</span> : null}
        <a className="login-link" href="/mon-espace">Mon espace</a>
        <button type="button" className="login-link btn-link" onClick={deconnexion}>
          Déconnexion
        </button>
      </div>
    );
  }
  return null;
}
