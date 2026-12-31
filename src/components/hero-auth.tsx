"use client";
import { useEffect, useState } from "react";

// Ligne discrète sous les boutons du hero, comme le design approuvé :
// connecté = « Vous êtes connecté · Mon espace », sinon petit lien
// connexion/inscription. Aucun gros bouton dans le header.
export function HeroAuthLine() {
  const [connecte, setConnecte] = useState<boolean | null>(null);
  useEffect(() => {
    let vivant = true;
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json().catch(() => ({})))
      .then((d) => { if (vivant) setConnecte(!!d.connecte); })
      .catch(() => { if (vivant) setConnecte(false); });
    return () => { vivant = false; };
  }, []);
  if (connecte) {
    return (
      <p className="hero-auth-discret">
        Vous êtes connecté · <a href="/mon-espace">Mon espace</a>
      </p>
    );
  }
  return (
    <p className="hero-auth-discret">
      Déjà membre ? <a href="/connexion">Se connecter</a>
      {" · "}<a href="/inscription">S&apos;inscrire</a>
    </p>
  );
}
