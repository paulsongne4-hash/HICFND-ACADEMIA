"use client";
import { useState } from "react";

// Menu mobile identique au design approuvé ici : bouton hamburger à
// droite, panneau blanc avec les liens et la connexion discrète.
export function MobileMenu() {
  const [ouvert, setOuvert] = useState(false);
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
          <a href="/#accueil" onClick={() => setOuvert(false)}>Accueil</a>
          <a href="/formations" onClick={() => setOuvert(false)}>Formations</a>
          <a href="/#programmes" onClick={() => setOuvert(false)}>Programmes</a>
          <a href="/#academie" onClick={() => setOuvert(false)}>Académie</a>
          <a href="/#fonctionnement" onClick={() => setOuvert(false)}>Comment ça marche</a>
          <a href="/#contact" onClick={() => setOuvert(false)}>Contact</a>
          <p className="mobile-nav-auth">Déjà membre ? <a href="/connexion">Se connecter</a> · <a href="/inscription">S&apos;inscrire</a></p>
        </nav>
      )}
    </div>
  );
}
