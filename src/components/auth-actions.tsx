"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

// Header : « Se connecter » toujours visible quand non connecté,
// « Mon espace » + Déconnexion quand connecté (session Supabase ou code).
export function AuthActions() {
  const [connecte, setConnecte] = useState<boolean | null>(null);
  useEffect(() => {
    let vivant = true;
    const verifier = async () => {
      try {
        const r = await fetch("/api/me", { cache: "no-store" });
        const d = await r.json().catch(() => ({}));
        if (vivant) setConnecte(!!d.connecte);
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

  if (connecte) {
    return (
      <div className="header-actions">
        <a className="login-link" href="/mon-espace">Mon espace</a>
        <button type="button" className="btn btn-navy btn-sm" onClick={deconnexion}>
          Déconnexion
        </button>
      </div>
    );
  }
  return (
    <div className="header-actions">
      <a className="login-link" href="/connexion">Se connecter</a>
      <a className="btn btn-navy btn-sm" href="/inscription">Rejoindre l&apos;académie</a>
    </div>
  );
}
