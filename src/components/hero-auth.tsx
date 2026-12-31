"use client";
import { useMe } from "@/components/me-client";

// Gros boutons d'accès du hero (version approuvée, sans dilution) :
// visiteur = S'inscrire (or) puis Se connecter (bleu nuit), pleine
// largeur et bien visibles. Connecté = Mon espace (+ Gestion
// propriétaire si admin), jamais un retour à l'inscription.
export function HeroAuthLine() {
  const moi = useMe();
  if (!moi) {
    // Session en cours de vérification : on réserve la place des deux
    // boutons, sans afficher une inscription à un membre connecté.
    return <div className="hero-auth-big hero-auth-loading" aria-hidden="true" />;
  }
  if (moi.connecte) {
    return (
      <div className="hero-auth-big">
        <a className="hero-auth-btn hero-auth-or" href="/mon-espace">Mon espace</a>
        {moi.estAdmin ? (
          <a className="hero-auth-btn hero-auth-navy" href="/gestion">Gestion propriétaire</a>
        ) : null}
      </div>
    );
  }
  return (
    <div className="hero-auth-big">
      <a className="hero-auth-btn hero-auth-or" href="/inscription">S&apos;inscrire</a>
      <a className="hero-auth-btn hero-auth-navy" href="/connexion">Se connecter</a>
    </div>
  );
}
