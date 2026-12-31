"use client";
import { useEffect, useState } from "react";

/**
 * Bascule mode sombre / mode clair (maquettes utilisateur 2026-12-30).
 * Le thème initial est posé avant le premier rendu par le script inline
 * du layout (préférence mémorisée, sinon thème système) : aucun flash.
 * Ici on ne fait que lire/écrire data-theme sur <html> et mémoriser.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const actuel =
      document.documentElement.dataset.theme === "light" ? "light" : "dark";
    setTheme(actuel);
  }, []);

  function basculer() {
    const suivant = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = suivant;
    try {
      localStorage.setItem("hicfnd-theme", suivant);
    } catch {
      /* stockage indisponible : le thème reste actif pour la session */
    }
    setTheme(suivant);
  }

  const sombre = theme === "dark";
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={basculer}
      aria-pressed={sombre}
      aria-label={
        sombre ? "Passer en mode clair" : "Passer en mode sombre"
      }
      title={sombre ? "Mode clair" : "Mode sombre"}
    >
      {sombre ? (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
          aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5 5l1.7 1.7M17.3 17.3L19 19M19 5l-1.7 1.7M6.7 17.3L5 19" />
        </svg>
      ) : (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
          strokeLinejoin="round" aria-hidden="true">
          <path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z" />
        </svg>
      )}
    </button>
  );
}
