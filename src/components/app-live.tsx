"use client";
import { useCallback, useEffect, useState } from "react";
import LiveRoom from "@/components/live-room";
import { useMe } from "@/components/me-client";
import { apiFetch } from "@/lib/app-api";
import {
  NAVY, GOLD, MUTED, LINE, SERIF, ecran, titreEcran, sectionTitre,
  vide, note, btnNavy, avatar, fmtDate,
} from "@/components/app-ecrans-style";

// Écran Live de l'application (maquette lot B) : Prochains lives,
// carte EN DIRECT avec Participer (salle WebRTC existante, dans l'app),
// Lives à venir avec S'inscrire (rappel local). Séances réelles
// /api/live?toutes=1 uniquement, aucun direct inventé.
type Seance = {
  id: string; titre: string; description?: string | null;
  debut: string; duree_min: number; statut: string;
  slug?: string | null; formation?: string | null;
};

export default function AppLive() {
  const moi = useMe();
  const [seances, setSeances] = useState<Seance[] | null>(null);
  const [indispo, setIndispo] = useState(false);
  const [direct, setDirect] = useState<Seance | null>(null);
  const [rappels, setRappels] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("hicfnd-rappels-live") || "[]"); }
    catch { return []; }
  });

  const charger = useCallback(async () => {
    try {
      const r = await apiFetch("/api/live?toutes=1");
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setIndispo(true); setSeances([]); return; }
      setIndispo(false); setSeances(d.seances ?? []);
    } catch { setIndispo(true); setSeances([]); }
  }, []);
  useEffect(() => {
    void charger();
    const t = setInterval(charger, 30000);
    return () => clearInterval(t);
  }, [charger]);

  const quand = (x: Seance) => {
    const jour = (d: Date) => d.toLocaleDateString("fr-FR", { timeZone: "Africa/Lome" });
    const d = new Date(x.debut);
    const prefixe = jour(d) === jour(new Date()) ? "Aujourd'hui"
      : jour(d) === jour(new Date(Date.now() + 86400000)) ? "Demain"
      : fmtDate(x.debut, { day: "numeric", month: "long" });
    return `${prefixe} · ${fmtDate(x.debut, { hour: "2-digit", minute: "2-digit" })}`;
  };
  const basculerRappel = (id: string) => {
    const suivants = rappels.includes(id)
      ? rappels.filter((x) => x !== id) : [...rappels, id];
    setRappels(suivants);
    try { localStorage.setItem("hicfnd-rappels-live", JSON.stringify(suivants)); }
    catch { /* stockage plein */ }
  };

  if (direct) {
    return (
      <main style={ecran}>
        <button type="button" onClick={() => setDirect(null)}
          style={{ background: "none", border: 0, color: NAVY, fontWeight: 800, fontSize: 15, padding: "6px 0" }}>
          ← Live</button>
        <h1 style={{ ...titreEcran, fontSize: 25 }}>{direct.titre}</h1>
        <LiveRoom sessionId={direct.id} titre={direct.titre}
          description={direct.description ?? undefined}
          admin={!!moi?.estAdmin} onQuitter={() => setDirect(null)} />
      </main>
    );
  }

  const directs = (seances ?? []).filter((x) => x.statut === "en_direct");
  const aVenir = (seances ?? []).filter((x) => x.statut === "programme")
    .sort((a, b) => a.debut.localeCompare(b.debut));

  return (
    <main style={ecran}>
      <h1 style={titreEcran}>Live</h1>
      {moi && !moi.connecte ? (
        <div style={vide}>
          <b style={{ fontFamily: SERIF, color: NAVY, fontSize: 18, display: "block", marginBottom: 8 }}>
            Séances live réservées aux membres</b>
          <p>Connectez-vous pour voir les prochains lives de vos formations et de
            toute l&apos;académie, et y participer directement dans l&apos;application.</p>
          <a href="/connexion" style={btnNavy}>Se connecter</a>
        </div>
      ) : seances === null ? (
        <p style={{ ...note, textAlign: "center", padding: "34px 0" }}>Chargement des séances…</p>
      ) : (
        <>
          <div style={{ ...sectionTitre, marginTop: 0 }}>
            <h2 style={{ fontFamily: SERIF, color: NAVY, fontSize: 20, margin: 0 }}>Prochains lives</h2>
            <button type="button" onClick={charger}
              style={{ background: "none", border: 0, color: "#b8912a", fontWeight: 800, fontSize: 13.5, cursor: "pointer" }}>
              Actualiser</button>
          </div>
          {directs.length ? directs.map((x) => (
            <div key={x.id} style={{
              background: "linear-gradient(140deg,#16306e,#071633 70%)", color: "#fff",
              borderRadius: 20, padding: 20, marginBottom: 16,
              boxShadow: "0 14px 30px rgba(7,22,51,.28)",
            }}>
              <span style={{
                display: "inline-flex", alignItems: "center", gap: 7, background: "#c0271b",
                color: "#fff", fontWeight: 800, fontSize: 12, letterSpacing: ".08em",
                borderRadius: 8, padding: "5px 11px",
              }}>● EN DIRECT</span>
              <h3 style={{ fontFamily: SERIF, color: "#fff", fontSize: 22, margin: "12px 0 6px", lineHeight: 1.3 }}>
                {x.titre}</h3>
              <p style={{ color: "#c3cdea", margin: "0 0 16px", fontSize: 14.5, lineHeight: 1.55 }}>
                {x.formation || "Toute l'académie"}
                {x.description ? ` — ${x.description}` : ""}
                <br />{quand(x)} · {x.duree_min} min</p>
              <button type="button" onClick={() => setDirect(x)} style={{
                background: `linear-gradient(135deg,#f0d98c,${GOLD})`, color: "#071633",
                border: 0, borderRadius: 12, padding: "13px 26px", fontWeight: 800,
                fontSize: 15.5, cursor: "pointer",
              }}>Participer</button>
            </div>
          )) : (
            <div style={vide}>
              <b style={{ fontFamily: SERIF, color: NAVY, fontSize: 18, display: "block", marginBottom: 8 }}>
                Aucun live en direct pour le moment</b>
              <p>{indispo
                ? "Les séances live sont en cours d'activation côté serveur."
                : "Quand un formateur lancera un direct, il apparaîtra ici avec le bouton Participer."}</p>
            </div>
          )}
          <div style={sectionTitre}>
            <h2 style={{ fontFamily: SERIF, color: NAVY, fontSize: 20, margin: 0 }}>Lives à venir</h2>
          </div>
          {aVenir.length ? aVenir.map((x) => {
            const inscrit = rappels.includes(x.id);
            return (
              <div key={x.id} style={{
                display: "flex", gap: 14, alignItems: "center", background: "#fffdf8",
                border: `1px solid ${LINE}`, borderRadius: 16, padding: 14, marginBottom: 12,
              }}>
                <span style={avatar} aria-hidden="true">
                  {(x.titre.trim().charAt(0) || "L").toUpperCase()}</span>
                <div style={{ minWidth: 0 }}>
                  <b style={{ color: NAVY, display: "block" }}>{x.titre}</b>
                  <small style={{ color: MUTED }}>
                    {x.formation || "Toute l'académie"} · {quand(x)} · {x.duree_min} min</small>
                  {x.description ? (
                    <small style={{ color: MUTED, display: "block" }}>{x.description}</small>
                  ) : null}
                </div>
                <button type="button" onClick={() => basculerRappel(x.id)} style={{
                  marginLeft: "auto", flex: "none",
                  background: inscrit ? "#f5ecd7" : "#fff",
                  border: `1.5px solid ${GOLD}`, color: "#b8912a", borderRadius: 10,
                  padding: "10px 16px", fontWeight: 800, fontSize: 14, cursor: "pointer",
                }}>{inscrit ? "Inscrit ✓" : "S'inscrire"}</button>
              </div>
            );
          }) : (
            <div style={vide}>
              <b style={{ fontFamily: SERIF, color: NAVY, fontSize: 18, display: "block", marginBottom: 8 }}>
                Aucune séance programmée</b>
              <p>Les prochaines séances live de vos formations seront annoncées ici.</p>
            </div>
          )}
          <p style={note}>Les lives se déroulent directement dans l&apos;application, avec votre
            caméra et votre micro si vous les autorisez. Aucun lien externe.</p>
        </>
      )}
    </main>
  );
}
