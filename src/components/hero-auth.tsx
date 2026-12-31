"use client";
import { useMe } from "@/components/me-client";

// Ligne discrète sous les boutons du hero, comme le design approuvé.
export function HeroAuthLine() {
  const moi = useMe();
  if (moi?.connecte) {
    return (
      <p className="hero-auth-discret">
        Vous êtes connecté · <a href="/mon-espace">Mon espace</a>
        {moi.estAdmin ? <> · <a href="/gestion">Gestion de l&apos;académie</a></> : null}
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
