"use client";
import { useState } from "react";
import { useMe, deconnexion } from "@/components/me-client";

// Menu mobile du design approuvé ; connecté : Mon espace / Chat /
// Gestion (propriétaire) / Déconnexion, jamais inscription.
export function MobileMenu() {
  const [ouvert, setOuvert] = useState(false);
  const moi = useMe();
  const fermer = () => setOuvert(false);
  return (
    <div className="mobile-menu">
      <button type="button" className="burger" aria-expanded={ouvert}
        aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
        onClick={() => setOuvert((o) => !o)}>
        {ouvert ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        )}
      </button>
      {ouvert && (
        <nav className="mobile-nav" aria-label="Menu">
          <a href="/#accueil" onClick={fermer}>Accueil</a>
          <a href="/formations" onClick={fermer}>Formations</a>
          <a href="/#programmes" onClick={fermer}>Programmes</a>
          <a href="/#academie" onClick={fermer}>Académie</a>
          <a href="/#fonctionnement" onClick={fermer}>Comment ça marche</a>
          <a href="/#contact" onClick={fermer}>Contact</a>
          <p className="mobile-nav-auth">
            {moi?.connecte ? (
              <>
                <a href="/mon-espace">Mon espace</a>
                {" · "}<a href="/chat">Chat de l&apos;académie</a>
                {moi.estAdmin ? <>{" · "}<a href="/gestion">Gestion de l&apos;académie</a></> : null}
                {" · "}<button type="button" className="btn-link mobile-nav-logout" onClick={deconnexion}>Déconnexion</button>
              </>
            ) : (
              <>Déjà membre ? <a href="/connexion">Se connecter</a> · <a href="/inscription">S&apos;inscrire</a></>
            )}
          </p>
        </nav>
      )}
    </div>
  );
}
