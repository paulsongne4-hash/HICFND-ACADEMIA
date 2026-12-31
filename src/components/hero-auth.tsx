"use client";
import { useMe } from "@/components/me-client";

// Boutons du hero, exactement comme l'artefact approuvé :
// visiteur = « S'inscrire » (or, texte noir-brun, icône UserPlus),
// « Se connecter » (bleu nuit, icône KeyRound), puis
// « Découvrir nos formations » (blanc bordé), coins 9px.
// Connecté = Mon espace (+ Gestion propriétaire si admin) puis
// Découvrir, jamais un retour à l'inscription.

function UserPlusIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      <path d="M2 21a8 8 0 0 1 13.292-6" />
      <circle cx="10" cy="8" r="5" />
      <path d="M19 16v6" />
      <path d="M22 19h-6" />
    </svg>
  );
}

function KeyRoundIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4" />
    </svg>
  );
}

export function HeroAuthLine() {
  const moi = useMe();
  if (!moi) {
    // Session en cours de vérification : on réserve la place des
    // boutons, sans afficher une inscription à un membre connecté.
    return <div className="hero-auth-big hero-auth-loading" aria-hidden="true" />;
  }
  if (moi.connecte) {
    return (
      <div className="hero-auth-big">
        <div className="hero-auth-row">
          <a className="hero-auth-btn hero-auth-or" href="/mon-espace">
            <UserPlusIcon /> Mon espace
          </a>
          {moi.estAdmin ? (
            <a className="hero-auth-btn hero-auth-navy" href="/gestion">
              <KeyRoundIcon /> Gestion propriétaire
            </a>
          ) : null}
        </div>
        <a className="hero-auth-btn hero-auth-blanc" href="/formations">
          Découvrir nos formations
        </a>
      </div>
    );
  }
  return (
    <div className="hero-auth-big">
      <div className="hero-auth-row">
        <a className="hero-auth-btn hero-auth-or" href="/inscription">
          <UserPlusIcon /> S&apos;inscrire
        </a>
        <a className="hero-auth-btn hero-auth-navy" href="/connexion">
          <KeyRoundIcon /> Se connecter
        </a>
      </div>
      <a className="hero-auth-btn hero-auth-blanc" href="/formations">
        Découvrir nos formations
      </a>
    </div>
  );
}
