"use client";

import { useEffect, useState } from "react";

// Application mobile SIMPLE : pas de landing. 3 écrans visuels,
// puis s'inscrire / se connecter, puis tableau de bord.
const ECRANS = [
  {
    titre: "Apprenez aujourd'hui",
    texte: "Des formations numériques, de l'IA et du commerce, directement dans votre poche.",
    image: "/campus-hicfnd.webp",
  },
  {
    titre: "Vos salles, vos lives",
    texte: "Retrouvez vos formations, vos salles et vos séances live en direct sur l'application.",
    image: null,
    icone: "▶",
  },
  {
    titre: "Une communauté",
    texte: "Discutez avec tous les élèves dans le chat universel et avancez ensemble.",
    image: null,
    icone: "✦",
  },
];

export default function AppOnboarding() {
  const [etape, setEtape] = useState(0);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    sessionStorage.setItem("hicfnd-mode-app", "1");
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.connecte) window.location.replace("/mon-espace");
        else setPret(true);
      })
      .catch(() => setPret(true));
  }, []);

  const ecran = ECRANS[Math.min(etape, ECRANS.length - 1)];
  const dernier = etape >= ECRANS.length - 1;

  return (
    <main
      style={{
        minHeight: "100dvh",
        background: "linear-gradient(180deg,#0d2150,#071633 70%)",
        color: "#fbf6ea",
        display: "flex",
        flexDirection: "column",
        padding: "28px 22px calc(22px + env(safe-area-inset-bottom))",
        fontFamily: "-apple-system,'Segoe UI',Roboto,Arial,sans-serif",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/192" alt="HICFND ACADEMIA" width={52} height={52} style={{ borderRadius: 14 }} />
        <div>
          <strong style={{ display: "block", letterSpacing: ".08em" }}>HICFND</strong>
          <span style={{ fontSize: 12, letterSpacing: ".32em", color: "#d9b64a" }}>ACADEMIA</span>
        </div>
        {!dernier && (
          <button
            type="button"
            onClick={() => setEtape(ECRANS.length - 1)}
            style={{ marginLeft: "auto", background: "none", border: "none", color: "#e7dcbf", fontSize: 15, cursor: "pointer" }}
          >
            Passer
          </button>
        )}
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22, maxWidth: 480, width: "100%", margin: "0 auto" }}>
        {ecran.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={ecran.image}
            alt=""
            style={{ width: "100%", borderRadius: 24, border: "2px solid #d9b64a", aspectRatio: "16/10", objectFit: "cover" }}
          />
        ) : (
          <div
            aria-hidden="true"
            style={{
              height: 210,
              borderRadius: 24,
              border: "2px solid #d9b64a",
              background: "radial-gradient(circle at 50% 35%,#16306e,#071633 75%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 84,
              color: "#f0d98c",
            }}
          >
            {ecran.icone}
          </div>
        )}
        <div style={{ textAlign: "center" }}>
          <h1 style={{ margin: "0 0 10px", fontSize: 30, lineHeight: 1.2 }}>{ecran.titre}</h1>
          <p style={{ margin: 0, color: "#e7dcbf", fontSize: 16, lineHeight: 1.6 }}>{ecran.texte}</p>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 8 }} aria-hidden="true">
          {ECRANS.map((_, i) => (
            <span
              key={i}
              style={{
                width: i === etape ? 26 : 9,
                height: 9,
                borderRadius: 999,
                background: i === etape ? "#d9b64a" : "rgba(251,246,234,.35)",
                transition: "width .25s",
              }}
            />
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gap: 12, maxWidth: 480, width: "100%", margin: "0 auto" }}>
        {!dernier ? (
          <button
            type="button"
            onClick={() => setEtape(etape + 1)}
            style={{
              background: "linear-gradient(135deg,#f0d98c,#d9b64a 55%,#b8912a)",
              color: "#071633",
              border: "none",
              fontWeight: 800,
              fontSize: 17,
              padding: "17px 20px",
              borderRadius: 12,
              cursor: "pointer",
            }}
          >
            Continuer
          </button>
        ) : (
          <>
            <a
              href="/inscription"
              style={{
                background: "linear-gradient(135deg,#f0d98c,#d9b64a 55%,#b8912a)",
                color: "#071633",
                fontWeight: 800,
                fontSize: 17,
                padding: "17px 20px",
                borderRadius: 12,
                textAlign: "center",
                textDecoration: "none",
                opacity: pret ? 1 : 0.6,
              }}
            >
              S&apos;inscrire
            </a>
            <a
              href="/connexion"
              style={{
                background: "#fbf6ea",
                color: "#071633",
                fontWeight: 800,
                fontSize: 17,
                padding: "17px 20px",
                borderRadius: 12,
                textAlign: "center",
                textDecoration: "none",
                opacity: pret ? 1 : 0.6,
              }}
            >
              Se connecter
            </a>
            <p style={{ margin: 0, textAlign: "center", fontSize: 13.5, color: "#e7dcbf", lineHeight: 1.55 }}>
              Google, e-mail ou code d&apos;accès — au choix sur l&apos;écran suivant.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
